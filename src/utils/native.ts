import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { LocalNotifications } from '@capacitor/local-notifications';
import confetti from 'canvas-confetti';

export const isNative = () => Capacitor.isNativePlatform();

let effectsEnabledFlag = true;

export function setEffectsEnabled(enabled: boolean) {
  effectsEnabledFlag = enabled;
}

export function isEffectsEnabled(): boolean {
  return effectsEnabledFlag;
}

export async function initNativeStatusBar(dark = false) {
  if (!isNative()) return;
  try {
    await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: dark ? '#0B1120' : '#F8FAFC' });
  } catch {}
}

export async function hapticTap() {
  if (!effectsEnabledFlag || !isNative()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {}
}

export async function hapticSuccess() {
  if (!effectsEnabledFlag || !isNative()) return;
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {}
  }
}

export async function hapticError() {
  if (!effectsEnabledFlag || !isNative()) return;
  try {
    await Haptics.notification({ type: NotificationType.Error });
  } catch {}
}

export function fireConfetti(intensity: 'small' | 'big' = 'small') {
  if (!effectsEnabledFlag) return;
  try {
    confetti({
      particleCount: intensity === 'big' ? 70 : 42,
      spread: intensity === 'big' ? 78 : 58,
      startVelocity: intensity === 'big' ? 36 : 28,
      origin: { y: 0.72 },
      colors: ['#4F46E5', '#10B981', '#F59E0B', '#F43F5E', '#38BDF8'],
      disableForReducedMotion: true,
    });
  } catch {
    // Safe fallback if canvas/confetti is unavailable
  }
}

export async function scheduleDailyReminder(hour: number, minute: number): Promise<string> {
  if (isNative()) {
    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') return 'Izin notifikasi belum diberikan.';
      await LocalNotifications.cancel({ notifications: [{ id: 101 }] });
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 101,
            title: 'Waktunya Belajar DataPath',
            body: 'Tuntaskan 1 langkah misi Data Analyst hari ini agar streak tetap aman!',
            schedule: { on: { hour, minute }, repeats: true },
          },
        ],
      });
      return `Pengingat harian Android dipasang jam ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} WIB.`;
    } catch {
      return 'Gagal menjadwalkan notifikasi Android.';
    }
  }
  if ('Notification' in window) {
    const p = await Notification.requestPermission();
    return p === 'granted' ? 'Notifikasi browser diaktifkan.' : 'Izin notifikasi ditolak.';
  }
  return 'Notifikasi aktif otomatis saat diinstal sebagai APK Android.';
}

export function playChime() {
  if (!effectsEnabledFlag) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.1;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  } catch {}
}
