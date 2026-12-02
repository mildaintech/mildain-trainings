export interface IpGeoResult {
  ip: string;
  city: string;
  region: string;
  country: string;
  formatted: string;
}

function normalizeClientIp(rawIp?: string): string {
  if (!rawIp) return '';
  const firstIp = rawIp.split(',')[0].trim();
  return firstIp.replace(/^::ffff:/i, '');
}

function isPrivateOrLocalIp(ip: string): boolean {
  if (!ip || ip === 'unknown') return true;
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.')) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) return true;
  return false;
}

export async function resolveIpLocation(rawIp?: string): Promise<IpGeoResult | null> {
  const ip = normalizeClientIp(rawIp);
  if (!ip) return null;

  if (isPrivateOrLocalIp(ip)) {
    return {
      ip,
      city: '',
      region: '',
      country: '',
      formatted: '',
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data && data.success !== false) {
        const city = (data.city || '').trim();
        const region = (data.region || '').trim();
        const country = (data.country || '').trim();
        const formatted = [city, region, country].filter(Boolean).join(', ');
        return { ip, city, region, country, formatted };
      }
    }
  } catch {}

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data && !data.error) {
        const city = (data.city || '').trim();
        const region = (data.region || '').trim();
        const country = (data.country_name || '').trim();
        const formatted = [city, region, country].filter(Boolean).join(', ');
        return { ip, city, region, country, formatted };
      }
    }
  } catch {}

  return {
    ip,
    city: '',
    region: '',
    country: '',
    formatted: '',
  };
}