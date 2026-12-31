export const APP_VERSION = '1.6.0';

export const REMOTE_VERSION_URL =
  'https://raw.githubusercontent.com/agnussaputra/datapath-android/main/public/version.json';

export interface UpdateInfo {
  version: string;
  releaseNotes: string[];
  downloadUrl: string;
}

export type UpdateCheckResult =
  | { status: 'update_available'; info: UpdateInfo }
  | { status: 'up_to_date'; info: UpdateInfo }
  | { status: 'offline' };

function parseSemver(v: string): [number, number, number] {
  const clean = v.trim().replace(/^v/i, '').split('-')[0];
  const parts = clean.split('.').map((n) => {
    const parsed = parseInt(n, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  });
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

export function isNewerVersion(remoteVersion: string, currentVersion = APP_VERSION): boolean {
  const [rMaj, rMin, rPat] = parseSemver(remoteVersion);
  const [cMaj, cMin, cPat] = parseSemver(currentVersion);
  if (rMaj !== cMaj) return rMaj > cMaj;
  if (rMin !== cMin) return rMin > cMin;
  return rPat > cPat;
}

export async function checkAppUpdate(timeoutMs = 4500): Promise<UpdateCheckResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(REMOTE_VERSION_URL, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) return { status: 'offline' };
    const raw = (await res.json()) as Partial<UpdateInfo>;
    if (!raw || typeof raw.version !== 'string' || !raw.version.trim()) {
      return { status: 'offline' };
    }
    const info: UpdateInfo = {
      version: raw.version.trim(),
      releaseNotes: Array.isArray(raw.releaseNotes)
        ? raw.releaseNotes.filter((x): x is string => typeof x === 'string')
        : [],
      downloadUrl:
        typeof raw.downloadUrl === 'string' && raw.downloadUrl.trim()
          ? raw.downloadUrl.trim()
          : 'https://github.com/agnussaputra/datapath-android/releases/latest',
    };

    if (isNewerVersion(info.version, APP_VERSION)) {
      return { status: 'update_available', info };
    }
    return { status: 'up_to_date', info };
  } catch {
    return { status: 'offline' };
  } finally {
    window.clearTimeout(timer);
  }
}
