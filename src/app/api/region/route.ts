import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { resolveServerRegion } from '@/lib/region';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
    const region = await resolveServerRegion(cookieStore, headerStore);
    return NextResponse.json({ region }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ region: 'IN' }, { headers: { 'Cache-Control': 'no-store' } });
  }
}