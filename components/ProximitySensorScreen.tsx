import React, { useEffect, useState, useRef } from 'react';

interface ProximitySensorScreenProps {
  isActive: boolean; // only enabled when an active call is ongoing
}

/**
 * In-Call Proximity & Ear Detection Screen
 * Simulates native phone call behavior:
 * 1. Native Android: Uses PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK via AndroidProximity bridge.
 *    The physical phone screen hardware actually turns off when brought to the ear, just like standard phone calls!
 * 2. Web/PWA fallback: Uses Generic Proximity Sensors, Ambient Light Sensors, and DeviceOrientation heuristics
 *    to turn the screen 100% OLED black and prevent accidental ear/face touches.
 */
export const ProximitySensorScreen: React.FC<ProximitySensorScreenProps> = ({ isActive }) => {
  const [isNearEar, setIsNearEar] = useState(false);
  const isUprightRef = useRef(false);
  const isCoveredRef = useRef(false);

  useEffect(() => {
    if (!isActive) {
      setIsNearEar(false);
      // Disable Android native proximity if active
      if (typeof (window as any).AndroidProximity?.disableProximity === 'function') {
        try {
          (window as any).AndroidProximity.disableProximity();
        } catch (e) {}
      }
      return;
    }

    // 1. Enable Android Native Proximity Screen Off
    if (typeof (window as any).AndroidProximity?.enableProximity === 'function') {
      try {
        (window as any).AndroidProximity.enableProximity();
      } catch (e) {}
    }

    let proximitySensor: any = null;
    let lightSensor: any = null;

    const updateNearState = () => {
      // If covered and held upright, or proximity sensor triggered
      if (isCoveredRef.current && isUprightRef.current) {
        setIsNearEar(true);
      } else if (!isCoveredRef.current) {
        setIsNearEar(false);
      }
    };

    // 2. Hardware Proximity Sensor API (W3C Generic Sensors)
    if ('ProximitySensor' in window) {
      try {
        proximitySensor = new (window as any).ProximitySensor();
        proximitySensor.addEventListener('reading', () => {
          const isNear = proximitySensor.distance !== undefined 
            ? proximitySensor.distance < 3.0 
            : proximitySensor.near === true;
          isCoveredRef.current = isNear;
          updateNearState();
        });
        proximitySensor.addEventListener('error', () => {});
        proximitySensor.start();
      } catch (e) {
        // Fallback to light sensor / orientation
      }
    }

    // 3. Legacy Web Proximity events (UserProximity / DeviceProximity)
    const handleUserProximity = (event: any) => {
      if (event && typeof event.near === 'boolean') {
        isCoveredRef.current = event.near;
        updateNearState();
      }
    };

    const handleDeviceProximity = (event: any) => {
      if (event && typeof event.value === 'number') {
        const max = event.max || 5;
        isCoveredRef.current = event.value < max * 0.5;
        updateNearState();
      }
    };

    window.addEventListener('userproximity', handleUserProximity);
    window.addEventListener('deviceproximity', handleDeviceProximity);

    // 4. Hardware Ambient Light Sensor API
    if ('AmbientLightSensor' in window) {
      try {
        lightSensor = new (window as any).AmbientLightSensor();
        lightSensor.addEventListener('reading', () => {
          // When pressed to ear/face, ambient lux drops significantly (< 6 lux)
          if (lightSensor.illuminance !== undefined) {
            isCoveredRef.current = lightSensor.illuminance < 6;
            updateNearState();
          }
        });
        lightSensor.addEventListener('error', () => {});
        lightSensor.start();
      } catch (e) {
        // Handled by orientation fallback
      }
    }

    // 5. Device Orientation (Gyroscope / Accelerometer)
    // Ear position: Phone held upright against ear (beta between 55° and 130°, gamma between -50° and 50°)
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const beta = e.beta; // Front to back tilt (-180 to 180)
      const gamma = e.gamma; // Left to right tilt (-90 to 90)

      if (beta !== null && gamma !== null) {
        const isUpright = (beta >= 55 && beta <= 130) && Math.abs(gamma) <= 50;
        isUprightRef.current = isUpright;
        
        // If dedicated proximity/light hardware sensor isn't available in browser:
        if (!proximitySensor && !lightSensor) {
          // Heuristic: When phone is held vertically against the ear (angle 70°-115° and near-vertical gamma)
          const isLikelyAtEar = (beta >= 70 && beta <= 115) && Math.abs(gamma) <= 30;
          setIsNearEar(isLikelyAtEar);
        } else {
          updateNearState();
        }
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    return () => {
      if (typeof (window as any).AndroidProximity?.disableProximity === 'function') {
        try {
          (window as any).AndroidProximity.disableProximity();
        } catch (e) {}
      }
      if (proximitySensor) {
        try { proximitySensor.stop(); } catch(e) {}
      }
      if (lightSensor) {
        try { lightSensor.stop(); } catch(e) {}
      }
      window.removeEventListener('userproximity', handleUserProximity);
      window.removeEventListener('deviceproximity', handleDeviceProximity);
      if (window.DeviceOrientationEvent) {
        window.removeEventListener('deviceorientation', handleOrientation, true);
      }
      setIsNearEar(false);
    };
  }, [isActive]);

  if (!isActive || !isNearEar) return null;

  return (
    <div 
      className="fixed inset-0 z-[999999] bg-black cursor-none select-none flex flex-col items-center justify-center transition-opacity duration-150"
      aria-hidden="true"
      onClick={() => {
        // Tapping screen acts as manual override to wake display if needed
        setIsNearEar(false);
      }}
    >
      {/* 100% OLED black to turn off screen backlight and reject ear/cheek touches */}
      <div className="absolute inset-0 bg-black" />
    </div>
  );
};
