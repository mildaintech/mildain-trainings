import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import ContactInquiry from '@/models/ContactInquiry';
import { verifyLeadRequest } from '@/lib/leadGuard';
import { pushLeadToZoho } from '@/lib/zohoLead';
import { sendLeadEmails } from '@/lib/leadMailer';
import { resolveIpLocation } from '@/lib/ipGeo';

export async function GET() {
  try {
    await connectToDatabase();
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(inquiries, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch contact inquiries' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const guard = await verifyLeadRequest(req, body);
    if (!guard.ok) {
      return NextResponse.json(
        { success: false, message: guard.message || 'Invalid request' },
        { status: guard.status || 400 }
      );
    }

    const pageUrl =
      typeof body.pageUrl === 'string' && body.pageUrl.trim()
        ? body.pageUrl.trim()
        : req.headers.get('referer') || '';

    const landingUrl =
      typeof body.landingUrl === 'string' && body.landingUrl.trim()
        ? body.landingUrl.trim()
        : pageUrl;

    const referrer = typeof body.referrer === 'string' ? body.referrer.trim() : '';

    await connectToDatabase();

    const newInquiry = await ContactInquiry.create({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      country: body.country,
      subject: body.subject || 'General Inquiry',
      message: body.message || '',
      inquiryType: body.inquiryType || body.subject || 'Contact Inquiry',
      source: body.source || 'Contact Us Page',
    });

    let geo: Awaited<ReturnType<typeof resolveIpLocation>> = null;
    try {
      geo = await resolveIpLocation(guard.ip);
    } catch {}

    const resolvedCountry = (body.country || '').trim() || geo?.country || '';

    let zohoSynced = false;
    try {
      zohoSynced = await pushLeadToZoho({
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        country: resolvedCountry,
        message: body.message || '',
        inquiryType: body.subject || body.inquiryType || 'Contact Inquiry',
        source: body.source || 'Contact Us Page',
        landingUrl,
        pageUrl,
        referrer,
        ip: geo?.ip || guard.ip,
        location: geo?.formatted || '',
      });
      if (!zohoSynced) {
        console.error('Zoho sync returned false for contact inquiry:', body.email);
      }
    } catch (err) {
      console.error('Zoho contact sync error:', err);
    }

    try {
      await sendLeadEmails({
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        country: resolvedCountry,
        subject: body.subject || 'General Inquiry',
        inquiryType: body.inquiryType || body.subject || 'Contact Inquiry',
        source: body.source || 'Contact Us Page',
        landingUrl,
        pageUrl,
        referrer,
        message: body.message || '',
        ip: geo?.ip || guard.ip,
        location: geo?.formatted || '',
        zohoSynced,
      });
    } catch (err) {
      console.error('Contact lead email error:', err);
    }

    return NextResponse.json({ success: true, zohoSynced, data: newInquiry }, { status: 201 });
  } catch (err) {
    console.error('Contact inquiry API error:', err);
    return NextResponse.json({ success: false, message: 'Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Inquiry ID is required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    await ContactInquiry.findByIdAndDelete(id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to delete inquiry' },
      { status: 500 }
    );
  }
}