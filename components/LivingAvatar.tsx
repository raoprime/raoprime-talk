import React, { useEffect, useRef, useState } from 'react';
import { Persona } from '../types';

interface LivingAvatarProps {
  persona: Persona;
  analyser: AnalyserNode | null;
  remoteAudioVolume: number;
  isMicMuted: boolean;
  hideStatusBadge?: boolean;
  className?: string;
}

export const LivingAvatar: React.FC<LivingAvatarProps> = ({
  persona,
  analyser,
  remoteAudioVolume,
  isMicMuted,
  hideStatusBadge = false,
  className = ""
}) => {
  const [userSpeaking, setUserSpeaking] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [lastUserSpeechTime, setLastUserSpeechTime] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);

  // Irregular blinking effect
  useEffect(() => {
    let blinkTimeout: NodeJS.Timeout;
    
    const scheduleNextBlink = () => {
      // Irregular interval between 3.5s and 7.5s
      const delay = Math.random() * 4000 + 3500;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 150); // Blink duration 150ms
      }, delay);
    };

    scheduleNextBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);

  // VAD loop for user speech detection
  useEffect(() => {
    if (!analyser || isMicMuted) {
      setUserSpeaking(false);
      return;
    }
    
    let animationFrameId: number;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    
    const checkAudio = () => {
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
      const avg = sum / dataArray.length;
      
      const isSpeakingNow = avg > 12; // Adjusted sensitivity threshold for user speech
      setUserSpeaking(isSpeakingNow);
      
      if (isSpeakingNow) {
        setLastUserSpeechTime(Date.now());
      }
      
      animationFrameId = requestAnimationFrame(checkAudio);
    };
    
    checkAudio();
    return () => cancelAnimationFrame(animationFrameId);
  }, [analyser, isMicMuted]);

  // AI Speaking detection
  useEffect(() => {
    const isAiSpeakingNow = remoteAudioVolume > 5;
    setAiSpeaking(isAiSpeakingNow);
  }, [remoteAudioVolume]);

  // Thinking state heuristic:
  // After user stops speaking, before AI responds (between 0.4s and 5.0s)
  useEffect(() => {
    if (userSpeaking) {
      setIsThinking(false);
    } else if (!aiSpeaking && lastUserSpeechTime > 0) {
      const timeSinceUserSpoke = Date.now() - lastUserSpeechTime;
      if (timeSinceUserSpoke > 400 && timeSinceUserSpoke < 5000) {
        setIsThinking(true);
      } else {
        setIsThinking(false);
      }
    } else if (aiSpeaking) {
      setIsThinking(false);
      setLastUserSpeechTime(0);
    }
  }, [userSpeaking, aiSpeaking, lastUserSpeechTime]);

  // Determine active state
  let state: 'speaking' | 'listening' | 'thinking' | 'idle' = 'idle';
  if (aiSpeaking) state = 'speaking';
  else if (userSpeaking) state = 'listening';
  else if (isThinking) state = 'thinking';

  // Persona motion tuning
  const isDoctor = persona.id.includes('mira') || persona.id.includes('ruhi');
  const isTara = persona.id.includes('tara');
  const isPrime = persona.id.includes('prime') || persona.id.includes('finance');

  const imageRef = useRef<HTMLImageElement>(null);

  // Main animation frame loop (bypasses React renders for 60fps GPU performance)
  useEffect(() => {
    // Check reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    let startTime = Date.now();
    
    const animate = () => {
      // Pause visual loop when page is hidden to save battery & heat
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }

      if (imageRef.current) {
        let scale = 1;
        let translateY = 0;
        let rotate = 0;
        
        const elapsed = Date.now() - startTime;

        if (state === 'idle') {
          // Slow organic breathing oscillation
          const breathSpeed = isPrime ? 2200 : isTara ? 1400 : 1800;
          const breathAmp = isPrime ? 0.008 : isTara ? 0.016 : 0.012;
          scale = 1 + Math.sin(elapsed / breathSpeed) * breathAmp;
          translateY = Math.cos(elapsed / breathSpeed) * (isTara ? 1.5 : 1);
          imageRef.current.style.transition = 'transform 0.15s linear';
        } else if (state === 'listening') {
          // Attentive slight tilt & forward scale
          scale = 1.025;
          translateY = isTara ? 3 : 1.5;
          rotate = isTara ? 1.2 : (isDoctor ? -0.5 : 0.5);
          imageRef.current.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
        } else if (state === 'thinking') {
          // Focus posture shift
          scale = 0.992;
          translateY = -1;
          rotate = isDoctor ? 0.3 : -0.5;
          imageRef.current.style.transition = 'transform 0.8s ease-out';
        } else if (state === 'speaking') {
          // Dynamic amplitude-based audio movement
          const volumeFactor = Math.min(remoteAudioVolume / 255, 1);
          const motionMultiplier = isTara ? 0.035 : isDoctor ? 0.015 : 0.025;
          scale = 1.01 + (volumeFactor * motionMultiplier);
          translateY = volumeFactor * (isTara ? 2.5 : 1.2);
          imageRef.current.style.transition = 'transform 0.08s ease-out';
        }

        imageRef.current.style.transform = `scale(${scale}) translate(0px, ${translateY}px) rotate(${rotate}deg)`;
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, [state, remoteAudioVolume, isTara, isDoctor, isPrime]);

  return (
    <div className={`absolute inset-0 rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black/90 ${className}`}>
      {/* Subtle vignette layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/70 z-10 pointer-events-none" />
      
      {/* Living Portrait Wrapper */}
      <div className="w-full h-full relative origin-bottom overflow-hidden">
        <img 
          ref={imageRef}
          src={persona.avatar} 
          onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
          alt={persona.name} 
          className={`w-full h-full object-cover origin-bottom transform-gpu will-change-transform transition-opacity duration-150 ${
            isBlinking ? 'opacity-95 filter brightness-95' : 'opacity-100'
          }`} 
        />
      </div>
      
      {/* Micro Status Indicator (Soft Glass Badge) */}
      {!hideStatusBadge && (
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
          <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
            state === 'listening' ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]' :
            state === 'thinking' ? 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.6)] animate-pulse' :
            state === 'speaking' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse' :
            'bg-white/30'
          }`} />
          <span className="text-[12px] font-medium uppercase tracking-wider text-white/70 capitalize select-none">
            {state}
          </span>
        </div>
      )}
    </div>
  );
};
