import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import CorporateInquiry from '@/models/CorporateInquiry';
import { verifyLeadRequest } from '@/lib/leadGuard';
import { pushLeadToZoho } from '@/lib/zohoLead';
import { sendLeadEmails } from '@/lib/leadMailer';
import { resolveIpLocation } from '@/lib/ipGeo';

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

    const newInquiry = await CorporateInquiry.create({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      country: body.country,
      message: body.message || '',
      inquiryType: body.inquiryType || 'Corporate Training',
      source: body.source || 'Corporate Page',
    });

    let geo: Awaited<ReturnType<typeof resolveIpLocation>> = null;
    try {
      geo = await resolveIpLocation(guard.ip);
    } catch {}

    const resolvedCountry = (body.country || '').trim() || geo?.country || '';
    const resolvedCompany = (body.company || body.companyName || '').trim();

    let zohoSynced = false;
    try {
      zohoSynced = await pushLeadToZoho({
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        country: resolvedCountry,
        company: resolvedCompany,
        participants: body.participants,
        course: (body.course || body.courseName || '').trim(),
        message: body.message || '',
        inquiryType: body.inquiryType || 'Corporate Training',
        source: body.source || 'Corporate Page',
        landingUrl,
        pageUrl,
        referrer,
        ip: geo?.ip || guard.ip,
        location: geo?.formatted || '',
      });
      if (!zohoSynced) {
        console.error('Zoho sync returned false for corporate inquiry:', body.email);
      }
    } catch (err) {
      console.error('Zoho corporate sync error:', err);
    }

    try {
      await sendLeadEmails({
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        country: resolvedCountry,
        company: resolvedCompany,
        participants: body.participants,
        inquiryType: (body.course || body.courseName || body.inquiryType || 'Corporate Training').trim(),
        source: body.source || 'Corporate Page',
        landingUrl,
        pageUrl,
        referrer,
        message: body.message || '',
        ip: geo?.ip || guard.ip,
        location: geo?.formatted || '',
        zohoSynced,
      });
    } catch (err) {
      console.error('Corporate lead email error:', err);
    }

    return NextResponse.json({ success: true, zohoSynced, data: newInquiry }, { status: 201 });
  } catch (err) {
    console.error('Corporate inquiry API error:', err);
    return NextResponse.json({ success: false, message: 'Server Error' }, { status: 500 });
  }
}