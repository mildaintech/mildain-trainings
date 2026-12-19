export interface LeadGuardResult {
  ok: boolean;
  silentBlock?: boolean;
  status?: number;
  message?: string;
  ip?: string;
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

export async function verifyLeadRequest(req: Request, body: any): Promise<LeadGuardResult> {
  const ip = getClientIp(req);
  const cleanName = String(body?.fullName || '').trim();
  const cleanEmail = String(body?.email || '').trim();
  const phoneDigits = String(body?.phone || '').replace(/\D/g, '');

  if (cleanName.length < 1 || cleanName.length > 120) {
    return {
      ok: false,
      status: 400,
      message: 'Please enter a valid name.',
      ip,
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      status: 400,
      message: 'Please enter a valid email address.',
      ip,
    };
  }

  if (phoneDigits.length < 6 || phoneDigits.length > 16) {
    return {
      ok: false,
      status: 400,
      message: 'Please enter a valid phone number.',
      ip,
    };
  }

  return { ok: true, ip };
}