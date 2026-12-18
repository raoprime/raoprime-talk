import { IncomingCallData, IncomingCallRequest, Persona, CallLogItem } from '../types';
import { PERSONAS } from '../constants';
import { ringtoneService } from './ringtoneService';
import { notificationService } from './notificationService';

type IncomingCallListener = (call: IncomingCallData | null) => void;
type CallActionCallback = (action: 'accept' | 'decline' | 'missed', call: IncomingCallData) => void;

class IncomingCallManager {
  private currentIncomingCall: IncomingCallData | null = null;
  private timeoutId: number | null = null;
  private listeners: Set<IncomingCallListener> = new Set();
  private actionCallback: CallActionCallback | null = null;
  private isLiveSessionActiveChecker: (() => boolean) | null = null;
  private customPersonasGetter: (() => Persona[]) | null = null;

  public setLiveSessionActiveChecker(checker: () => boolean): void {
    this.isLiveSessionActiveChecker = checker;
  }

  public setCustomPersonasGetter(getter: () => Persona[]): void {
    this.customPersonasGetter = getter;
  }

  public setActionCallback(callback: CallActionCallback | null): void {
    this.actionCallback = callback;
  }

  public subscribe(listener: IncomingCallListener): () => void {
    this.listeners.add(listener);
    listener(this.currentIncomingCall);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(l => {
      try {
        l(this.currentIncomingCall);
      } catch (e) {
        console.error('[IncomingCallManager] Error in listener:', e);
      }
    });
  }

  public getCurrentIncoming(): IncomingCallData | null {
    return this.currentIncomingCall;
  }

  public hasActiveIncoming(): boolean {
    return this.currentIncomingCall !== null;
  }

  /**
   * Main entry point for triggering an AI-initiated incoming call.
   * Returns true if incoming call was successfully initiated, false if busy or rejected.
   */
  public triggerIncomingCall(request: IncomingCallRequest): boolean {
    // 1. Guard against busy state: active ringing OR live session currently active
    if (this.currentIncomingCall !== null) {
      console.warn('[IncomingCallManager] Cannot trigger incoming call: An incoming call is already ringing.');
      return false;
    }

    if (this.isLiveSessionActiveChecker && this.isLiveSessionActiveChecker()) {
      console.warn('[IncomingCallManager] Cannot trigger incoming call: A live call is currently active.');
      return false;
    }

    // 2. Resolve persona
    const allAvailable = [
      ...PERSONAS,
      ...(this.customPersonasGetter ? this.customPersonasGetter() : [])
    ];
    const persona = allAvailable.find(p => p.id === request.personaId);
    if (!persona) {
      console.error(`[IncomingCallManager] Persona with id "${request.personaId}" not found.`);
      return false;
    }

    const incomingData: IncomingCallData = {
      id: `inc_${Date.now()}`,
      personaId: persona.id,
      persona,
      type: request.type,
      reason: request.reason,
      timestamp: Date.now()
    };

    this.currentIncomingCall = incomingData;
    this.notifyListeners();

    // 3. Start ringtone and vibration immediately
    ringtoneService.start();

    // 4. If in background, show OS/Android notification
    if (typeof document !== 'undefined' && document.hidden) {
      notificationService.showIncomingCallNotification({
        personaName: persona.name,
        personaAvatar: persona.avatar,
        type: request.type,
        reason: request.reason,
        onAnswer: () => this.acceptCall(),
        onDecline: () => this.declineCall()
      });
    }

    // 5. 30-Second Timeout for Missed Call
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
    }
    this.timeoutId = window.setTimeout(() => {
      this.handleMissedCall();
    }, 30000);

    return true;
  }

  public acceptCall(): void {
    if (!this.currentIncomingCall) return;

    const call = this.currentIncomingCall;
    this.cleanup();

    if (this.actionCallback) {
      this.actionCallback('accept', call);
    }
  }

  public declineCall(): void {
    if (!this.currentIncomingCall) return;

    const call = this.currentIncomingCall;
    this.cleanup();

    if (this.actionCallback) {
      this.actionCallback('decline', call);
    }
  }

  public handleMissedCall(): void {
    if (!this.currentIncomingCall) return;

    const call = this.currentIncomingCall;
    this.cleanup();

    if (this.actionCallback) {
      this.actionCallback('missed', call);
    }
  }

  public cancel(): void {
    this.cleanup();
  }

  private cleanup(): void {
    // 1. Stop ringtone & vibration immediately
    ringtoneService.stop();

    // 2. Clear background notification
    notificationService.clearNotification();

    // 3. Clear timeout timer
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    // 4. Reset state
    this.currentIncomingCall = null;
    this.notifyListeners();
  }
}

export const incomingCallManager = new IncomingCallManager();

// Expose globally for testing / developer console inspection
if (typeof window !== 'undefined') {
  (window as any).triggerIncomingCall = (req: IncomingCallRequest) => {
    return incomingCallManager.triggerIncomingCall(req);
  };
  (window as any).incomingCallManager = incomingCallManager;
}
