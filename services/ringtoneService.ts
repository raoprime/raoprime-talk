/**
 * Ringtone and Vibration Engine for Raoprime Talk
 * Provides isolated Web Audio synthesis for realistic, crisp phone ringing
 * and hardware vibration loops with zero overlap with Gemini Live audio pipeline.
 */

class RingtoneService {
  private audioCtx: AudioContext | null = null;
  private isRinging: boolean = false;
  private loopIntervalId: number | null = null;
  private vibrationIntervalId: number | null = null;
  private activeGainNodes: GainNode[] = [];
  private activeOscillators: OscillatorNode[] = [];

  public start(): void {
    if (this.isRinging) {
      this.stop();
    }

    this.isRinging = true;

    try {
      // 1. Initialize standalone Web Audio context
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume().catch(() => {});
        }
        this.playRingPattern();
        // Modern smartphone ring repeats every 3.2 seconds (2.0s ring + 1.2s silence)
        this.loopIntervalId = window.setInterval(() => {
          if (this.isRinging) {
            this.playRingPattern();
          }
        }, 3200);
      }
    } catch (err) {
      console.warn('[RingtoneService] AudioContext not available or blocked:', err);
    }

    // 2. Start hardware vibration loop on supported Android/mobile browsers
    this.startVibration();
  }

  private playRingPattern(): void {
    if (!this.audioCtx || !this.isRinging) return;

    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      // Create dual melodic chime burst (Modern Smartphone VIP ringtone)
      // Burst 1: at t = 0
      this.scheduleChimeBurst(now, [523.25, 659.25, 783.99, 1046.50]); // C5, E5, G5, C6
      // Burst 2: at t = 0.85
      this.scheduleChimeBurst(now + 0.85, [587.33, 739.99, 880.00, 1174.66]); // D5, F#5, A5, D6
      // Subtle low phone resonance tone for realism
      this.scheduleBasePhoneTone(now, 440, 480, 1.8);
    } catch (e) {
      console.warn('[RingtoneService] Error scheduling ringtone pulse:', e);
    }
  }

  private scheduleChimeBurst(startTime: number, frequencies: number[]): void {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;

    frequencies.forEach((freq, index) => {
      const noteTime = startTime + index * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      // Bell envelope
      gain.gain.setValueAtTime(0, noteTime);
      gain.gain.linearRampToValueAtTime(0.28, noteTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(noteTime);
      osc.stop(noteTime + 0.6);

      this.activeOscillators.push(osc);
      this.activeGainNodes.push(gain);
    });
  }

  private scheduleBasePhoneTone(startTime: number, freq1: number, freq2: number, duration: number): void {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;

    [freq1, freq2].forEach(freq => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // Pulse 1: 0 to 0.7s
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 0.05);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 0.65);
      gain.gain.linearRampToValueAtTime(0.001, startTime + 0.7);

      // Pulse 2: 0.85 to 1.55s
      gain.gain.setValueAtTime(0.001, startTime + 0.85);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 0.9);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 1.5);
      gain.gain.linearRampToValueAtTime(0.001, startTime + 1.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);

      this.activeOscillators.push(osc);
      this.activeGainNodes.push(gain);
    });
  }

  private startVibration(): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        // Pattern: Vibrate 400ms, pause 200ms, vibrate 400ms, pause 1000ms
        navigator.vibrate([400, 200, 400, 1000]);
        this.vibrationIntervalId = window.setInterval(() => {
          if (this.isRinging && navigator.vibrate) {
            navigator.vibrate([400, 200, 400, 1000]);
          }
        }, 2000);
      } catch (e) {
        console.warn('[RingtoneService] Vibration not supported or blocked:', e);
      }
    }
  }

  public stop(): void {
    this.isRinging = false;

    // Clear timers
    if (this.loopIntervalId !== null) {
      clearInterval(this.loopIntervalId);
      this.loopIntervalId = null;
    }

    if (this.vibrationIntervalId !== null) {
      clearInterval(this.vibrationIntervalId);
      this.vibrationIntervalId = null;
    }

    // Stop hardware vibration immediately
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(0);
      } catch (e) {}
    }

    // Stop all active oscillators immediately
    this.activeOscillators.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    this.activeOscillators = [];

    // Disconnect gain nodes
    this.activeGainNodes.forEach(gain => {
      try {
        gain.disconnect();
      } catch (e) {}
    });
    this.activeGainNodes = [];

    // Close and release audio context completely
    if (this.audioCtx) {
      try {
        this.audioCtx.close().catch(() => {});
      } catch (e) {}
      this.audioCtx = null;
    }
  }
}

export const ringtoneService = new RingtoneService();
