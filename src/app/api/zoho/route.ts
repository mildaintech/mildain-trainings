import { NextResponse } from 'next/server';
import { verifyLeadRequest } from '@/lib/leadGuard';
import { pushLeadToZoho } from '@/lib/zohoLead';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const guard = await verifyLeadRequest(request, body);
    if (!guard.ok) {
      if (guard.silentBlock) {
        return NextResponse.json({ success: true }, { status: 200 });
      }
      return NextResponse.json(
        { success: false, message: guard.message || 'Invalid request' },
        { status: guard.status || 400 }
      );
    }

    const ok = await pushLeadToZoho(body);
    if (ok) {
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false }, { status: 500 });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}