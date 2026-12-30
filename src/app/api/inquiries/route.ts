import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Inquiry from '@/models/Inquiry';
import { verifyLeadRequest } from '@/lib/leadGuard';
import { pushLeadToZoho } from '@/lib/zohoLead';
import { sendLeadEmails } from '@/lib/leadMailer';
import { resolveIpLocation } from '@/lib/ipGeo';

export async function GET() {
  try {
    await connectToDatabase();
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    return NextResponse.json(inquiries, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch inquiries' },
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

    let geo: Awaited<ReturnType<typeof resolveIpLocation>> = null;
    try {
      geo = await resolveIpLocation(guard.ip);
    } catch {}

    const resolvedCountry = (body.country || '').trim() || geo?.country || '';
    const resolvedCourse =
      typeof body.course === 'string' && body.course.trim()
        ? body.course.trim()
        : typeof body.inquiryType === 'string' && body.inquiryType.trim()
          ? body.inquiryType.trim()
          : 'Course Inquiry';

    const newInquiry = await Inquiry.create({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      country: resolvedCountry,
      company: body.company || '',
      participants: body.participants || '',
      batch: body.batch || '',
      course: resolvedCourse,
      inquiryType: resolvedCourse,
      source: body.source || 'Website',
      pageUrl,
      landingUrl,
      referrer,
      ip: geo?.ip || guard.ip || '',
      location: geo?.formatted || '',
      message: body.message || '',
    });

    let zohoSynced = false;
    try {
      zohoSynced = await pushLeadToZoho({
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        country: resolvedCountry,
        company: body.company,
        participants: body.participants,
        batch: body.batch,
        message: body.message || '',
        inquiryType: body.course || body.inquiryType || 'Course Inquiry',
        source: body.source || 'Website',
        landingUrl,
        pageUrl,
        referrer,
        ip: geo?.ip || guard.ip,
        location: geo?.formatted || '',
      });
      if (!zohoSynced) {
        console.error('Zoho sync returned false for inquiry:', body.email);
      }
    } catch (err) {
      console.error('Zoho lead sync error:', err);
    }

    try {
      await sendLeadEmails({
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        country: resolvedCountry,
        company: body.company,
        participants: body.participants,
        batch: body.batch,
        inquiryType: body.course || body.inquiryType || 'Course Inquiry',
        source: body.source || 'Website',
        landingUrl,
        pageUrl,
        referrer,
        message: body.message || '',
        ip: geo?.ip || guard.ip,
        location: geo?.formatted || '',
        zohoSynced,
      });
    } catch (err) {
      console.error('Lead email error:', err);
    }

    return NextResponse.json(
      { success: true, zohoSynced, data: newInquiry },
      { status: 201 }
    );
  } catch (err) {
    console.error('Inquiry API error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to save inquiry to database' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ success: false, message: "Missing id" }, { status: 400 });
    }
    await connectToDatabase();
    const deleted = await Inquiry.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}
