import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';

const ALLOWED_FIELDS = new Set(['bannerImage', 'logoImage', 'image', 'overviewImage']);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; field: string }> }
) {
  try {
    const { id, field } = await params;

    if (!ALLOWED_FIELDS.has(field) || !mongoose.Types.ObjectId.isValid(id)) {
      return new NextResponse('Invalid image request', { status: 400 });
    }

    await connectToDatabase();
    const doc = (await Course.findById(id).select(field).lean()) as Record<string, any> | null;
    const rawValue = doc?.[field];

    if (!rawValue || typeof rawValue !== 'string') {
      return new NextResponse('Image not found', { status: 404 });
    }

    if (rawValue.startsWith('data:')) {
      const commaIndex = rawValue.indexOf(',');
      if (commaIndex === -1) {
        return new NextResponse('Invalid data URL', { status: 400 });
      }
      const meta = rawValue.slice(5, commaIndex);
      const base64Data = rawValue.slice(commaIndex + 1);
      const mimeType = meta.split(';')[0] || 'image/png';
      const inputBuffer = Buffer.from(base64Data, 'base64');

      try {
        const sharpMod = await import('sharp');
        const sharp = sharpMod.default;
        const maxWidth = field === 'logoImage' ? 320 : 720;
        const optimized = await sharp(inputBuffer)
          .resize({ width: maxWidth, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();

        return new NextResponse(new Uint8Array(optimized), {
          status: 200,
          headers: {
            'Content-Type': 'image/webp',
            'Content-Length': String(optimized.length),
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      } catch {
        return new NextResponse(new Uint8Array(inputBuffer), {
          status: 200,
          headers: {
            'Content-Type': mimeType,
            'Content-Length': String(inputBuffer.length),
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    }

    if (rawValue.startsWith('http://') || rawValue.startsWith('https://') || rawValue.startsWith('/')) {
      return NextResponse.redirect(rawValue, 302);
    }

    return new NextResponse('Unsupported image format', { status: 400 });
  } catch {
    return new NextResponse('Failed to load image', { status: 500 });
  }
}