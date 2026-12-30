import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { LocalNotifications } from '@capacitor/local-notifications';

export const isNative = () => Capacitor.isNativePlatform();

export async function initNativeStatusBar() {
  if (!isNative()) return;
  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: '#FAF9F6' });
  } catch {}
}

export async function hapticTap() {
  if (!isNative()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {}
}

export async function hapticSuccess() {
  if (!isNative()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch {}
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
