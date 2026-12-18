/**
 * Background / Android Notification Support for Incoming Calls
 * Handles system notification alerts when Raoprime Talk is in the background or screen is off.
 */

class NotificationService {
  private activeNotification: Notification | null = null;

  public async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission !== 'denied') {
      try {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      } catch (e) {
        console.warn('[NotificationService] Permission request failed:', e);
        return false;
      }
    }
    return false;
  }

  public showIncomingCallNotification(options: {
    personaName: string;
    personaAvatar?: string;
    type: 'audio' | 'video';
    reason?: string;
    onAnswer?: () => void;
    onDecline?: () => void;
  }): void {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    this.clearNotification();

    const title = `${options.personaName}`;
    const callTypeLabel = options.type === 'video' ? 'Incoming Video Call 📹' : 'Incoming Audio Call 📞';
    const body = options.reason ? `${callTypeLabel}\n"${options.reason}"` : callTypeLabel;

    try {
      const notif = new Notification(title, {
        body,
        icon: options.personaAvatar || '/icon.svg',
        tag: 'raoprime-incoming-call',
        requireInteraction: true,
        silent: false, // Let device chime if configured
        actions: [
          { action: 'answer', title: 'Answer' },
          { action: 'decline', title: 'Decline' }
        ]
      } as any);

      notif.onclick = (e: any) => {
        window.focus();
        if (e.action === 'decline') {
          options.onDecline?.();
        } else {
          options.onAnswer?.();
        }
        notif.close();
      };

      notif.onclose = () => {
        if (this.activeNotification === notif) {
          this.activeNotification = null;
        }
      };

      this.activeNotification = notif;
    } catch (err) {
      console.warn('[NotificationService] Failed to create Notification object:', err);
    }
  }

  public clearNotification(): void {
    if (this.activeNotification) {
      try {
        this.activeNotification.close();
      } catch (e) {}
      this.activeNotification = null;
    }
  }
}

export const notificationService = new NotificationService();
