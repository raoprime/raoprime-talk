package com.raoprime.talk;

import android.os.Bundle;
import android.os.PowerManager;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private PowerManager.WakeLock proximityWakeLock;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        try {
            PowerManager powerManager = (PowerManager) getSystemService(POWER_SERVICE);
            if (powerManager != null && powerManager.isWakeLockLevelSupported(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK)) {
                proximityWakeLock = powerManager.newWakeLock(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK, "raoprime:proximity_screen_off");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        try {
            if (this.bridge != null && this.bridge.getWebView() != null) {
                this.bridge.getWebView().addJavascriptInterface(new Object() {
                    @JavascriptInterface
                    public void enableProximity() {
                        runOnUiThread(() -> {
                            try {
                                if (proximityWakeLock != null && !proximityWakeLock.isHeld()) {
                                    proximityWakeLock.acquire();
                                }
                            } catch (Exception ignored) {}
                        });
                    }

                    @JavascriptInterface
                    public void disableProximity() {
                        runOnUiThread(() -> {
                            try {
                                if (proximityWakeLock != null && proximityWakeLock.isHeld()) {
                                    proximityWakeLock.release();
                                }
                            } catch (Exception ignored) {}
                        });
                    }
                }, "AndroidProximity");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        try {
            if (proximityWakeLock != null && proximityWakeLock.isHeld()) {
                proximityWakeLock.release();
            }
        } catch (Exception ignored) {}
    }
}
