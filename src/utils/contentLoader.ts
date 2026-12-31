export interface SqlChallenge {
  id: string;
  level: 'Mudah' | 'Menengah';
  title: string;
  prompt: string;
  hint: string;
  starterSql: string;
  solutionSql: string;
  xp: number;
  orderMatters: boolean;
}

export type ContentSource = 'remote' | 'cache' | 'local' | 'fallback';

export interface LoadedContent<T> {
  data: T;
  source: ContentSource;
  updatedAt?: string;
}

const CACHE_PREFIX = 'datapath_json_cache_v1_';

interface CacheEnvelope<T> {
  data: T;
  updatedAt: string;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

function readCache<T>(key: string): CacheEnvelope<T> | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (!parsed || !Array.isArray(parsed.data) || parsed.data.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): string {
  const updatedAt = new Date().toISOString();
  try {
    const envelope: CacheEnvelope<T> = { data, updatedAt };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(envelope));
  } catch {
    // Ignore storage quota errors
  }
  return updatedAt;
}

/**
 * Loads JSON dataset with priority:
 * 1. Remote JSON URL (if configured in settings or VITE_REMOTE_DATA_URL) -> updates localStorage cache
 * 2. localStorage cache (offline fallback for previously fetched remote data)
 * 3. Local bundled JSON in public/data/<fileName> (works offline on Vercel & Capacitor APK)
 * 4. Static TypeScript fallback
 */
export async function loadDatasetJson<T extends unknown[]>(
  cacheKey: string,
  fileName: string,
  fallback: T,
  remoteBaseUrl?: string
): Promise<LoadedContent<T>> {
  const envBase = (import.meta.env.VITE_REMOTE_DATA_URL as string | undefined)?.trim() || '';
  const base = (remoteBaseUrl?.trim() || envBase).replace(/\/+$/, '');

  // 1. Try Remote JSON first when configured
  if (base) {
    try {
      const remoteData = await fetchJsonWithTimeout<T>(`${base}/${fileName}`, 5000);
      if (Array.isArray(remoteData) && remoteData.length > 0) {
        const updatedAt = writeCache(cacheKey, remoteData);
        return { data: remoteData, source: 'remote', updatedAt };
      }
    } catch {
      // Offline or remote error -> fall back to localStorage cache
      const cached = readCache<T>(cacheKey);
      if (cached) {
        return { data: cached.data, source: 'cache', updatedAt: cached.updatedAt };
      }
    }
  }

  // 2. Try local bundled JSON in public/data/
  try {
    const localData = await fetchJsonWithTimeout<T>(`./data/${fileName}`, 4000);
    if (Array.isArray(localData) && localData.length > 0) {
      const updatedAt = writeCache(cacheKey, localData);
      return { data: localData, source: 'local', updatedAt };
    }
  } catch {
    // Fall back to localStorage cache if available
    const cached = readCache<T>(cacheKey);
    if (cached) {
      return { data: cached.data, source: 'cache', updatedAt: cached.updatedAt };
    }
  }

  // 3. Last resort fallback
  return { data: fallback, source: 'fallback' };
}
