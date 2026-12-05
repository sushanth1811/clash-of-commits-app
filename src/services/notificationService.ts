/**
 * Browser & PWA OS Notification + Alert Chime Service.
 * Sends real system notifications via Service Worker when a leak or burst is detected.
 */

export type NotificationPermState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotificationPermState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function registerServiceWorker(onOpenAlerts?: () => void) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('[PWA] Service Worker registration failed:', err);
    });
  });

  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'OPEN_ALERTS_TAB') {
      onOpenAlerts?.();
    }
  });
}

export function playAlertChime(critical = false) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = critical ? 'square' : 'sine';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(critical ? 880 : 660, now);
    osc.frequency.setValueAtTime(critical ? 660 : 880, now + 0.14);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.start(now);
    osc.stop(now + 0.36);
  } catch {
    // Ignore autoplay restriction before user gesture
  }
}

export async function sendLeakSystemNotification(params: {
  title: string;
  body: string;
  tag: string;
  critical?: boolean;
  soundEnabled?: boolean;
}) {
  if (params.soundEnabled) {
    playAlertChime(params.critical);
  }

  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const options: NotificationOptions & { vibrate?: number[] } = {
    body: params.body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: params.tag,
    requireInteraction: Boolean(params.critical),
    vibrate: params.critical ? [300, 100, 300, 100, 300] : [200, 100, 200],
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(params.title, options);
        return true;
      }
    }
    new Notification(params.title, options);
    return true;
  } catch {
    return false;
  }
}
