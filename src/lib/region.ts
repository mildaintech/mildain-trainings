export type UserRegion = 'IN' | 'US';

interface CookieReader {
  get(name: string): { value: string } | undefined;
}

interface HeaderReader {
  get(name: string): string | null;
}

interface CacheEntry {
  region: UserRegion;
  expiresAt: number;
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const ERROR_CACHE_TTL_MS = 60 * 1000;
const MAX_CACHE_ENTRIES = 5000;
const regionCache = new Map<string, CacheEntry>();

function normalizeClientIp(rawIp: string): string {
  if (!rawIp) return '';
  const firstIp = rawIp.split(',')[0]?.trim() || '';
  return firstIp.replace(/^::ffff:/i, '');
}

function isPrivateOrLocalIp(ip: string): boolean {
  if (!ip || ip === 'unknown') return true;
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.')) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) return true;
  if (ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:')) return true;
  return false;
}

function setCachedRegion(ip: string, region: UserRegion, ttlMs: number) {
  if (regionCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = regionCache.keys().next().value;
    if (oldestKey) regionCache.delete(oldestKey);
  }
  regionCache.set(ip, { region, expiresAt: Date.now() + ttlMs });
}

async function detectRegionByIp(ip: string): Promise<UserRegion> {
  const cached = regionCache.get(ip);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.region;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    try {
      const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
        signal: controller.signal,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success !== false) {
          const code = String(data.country_code || '').trim().toUpperCase();
          const name = String(data.country || '').trim().toLowerCase();
          if (code === 'IN' || name === 'india') {
            setCachedRegion(ip, 'IN', CACHE_TTL_MS);
            return 'IN';
          }
          if (code || name) {
            setCachedRegion(ip, 'US', CACHE_TTL_MS);
            return 'US';
          }
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {}

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    try {
      const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
        signal: controller.signal,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error) {
          const code = String(data.country_code || data.country || '').trim().toUpperCase();
          const name = String(data.country_name || '').trim().toLowerCase();
          if (code === 'IN' || name === 'india') {
            setCachedRegion(ip, 'IN', CACHE_TTL_MS);
            return 'IN';
          }
          if (code || name) {
            setCachedRegion(ip, 'US', CACHE_TTL_MS);
            return 'US';
          }
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {}

  setCachedRegion(ip, 'IN', ERROR_CACHE_TTL_MS);
  return 'IN';
}

export async function resolveServerRegion(
  cookieStore: CookieReader,
  headerStore: HeaderReader
): Promise<UserRegion> {
  const cookieVal = cookieStore.get('userRegion')?.value?.trim().toUpperCase() || '';
  if (cookieVal === 'IN') {
    return 'IN';
  }
  if (/^[A-Z]{2}$/.test(cookieVal)) {
    return 'US';
  }

  const geoHeader =
    headerStore.get('cf-ipcountry') ||
    headerStore.get('x-country-code') ||
    headerStore.get('x-vercel-ip-country') ||
    '';
  const normalizedHeader = geoHeader.trim().toUpperCase();
  if (normalizedHeader && normalizedHeader !== 'XX' && normalizedHeader !== 'T1') {
    return normalizedHeader === 'IN' ? 'IN' : 'US';
  }

  const rawIp =
    headerStore.get('x-forwarded-for') || headerStore.get('x-real-ip') || '';
  const ip = normalizeClientIp(rawIp);

  if (isPrivateOrLocalIp(ip)) {
    return 'IN';
  }

  return detectRegionByIp(ip);
}