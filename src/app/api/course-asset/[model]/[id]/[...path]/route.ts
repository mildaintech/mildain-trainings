import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';
import SubCategory from '@/models/SubCategory';

const ALLOWED_ROOT_FIELDS = new Set([
  'bannerImage',
  'logoImage',
  'image',
  'heroBannerImage',
  'heroProviderLogo',
  'overviewImage',
  'trainingCard1Image',
  'examCertificateImage',
  'successVideoImage',
  'careerSupportBgImage',
  'curriculumPdf',
  'careerSupportBrochurePdf',
  'advisors',
  'reviews',
  'toolsList',
  'careerSupportItems',
  'benefitsTabs',
]);

const ALLOWED_NESTED_KEYS = new Set(['image', 'logo', 'companies']);

function slugPart(val: unknown): string {
  return String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extFromMime(mime: string): string {
  const m = mime.toLowerCase();
  if (m === 'image/webp') return 'webp';
  if (m === 'image/jpeg' || m === 'image/jpg') return 'jpg';
  if (m === 'image/png') return 'png';
  if (m === 'image/gif') return 'gif';
  if (m === 'image/svg+xml') return 'svg';
  if (m === 'image/avif') return 'avif';
  return 'bin';
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ model: string; id: string; path: string[] }> }
) {
  try {
    const { model, id, path } = await params;

    if ((model !== 'course' && model !== 'subcategory') || !mongoose.Types.ObjectId.isValid(id)) {
      return new NextResponse('Invalid asset request', { status: 400 });
    }

    if (!Array.isArray(path) || path.length === 0 || path.length > 5) {
      return new NextResponse('Invalid asset path', { status: 400 });
    }

    const rootField = path[0];
    if (!ALLOWED_ROOT_FIELDS.has(rootField)) {
      return new NextResponse('Field not allowed', { status: 403 });
    }

    for (let i = 1; i < path.length; i++) {
      const seg = path[i];
      if (!/^\d+$/.test(seg) && !ALLOWED_NESTED_KEYS.has(seg)) {
        return new NextResponse('Nested path not allowed', { status: 403 });
      }
    }

    await connectToDatabase();

    const doc =
      model === 'course'
        ? ((await Course.findById(id).select(rootField).lean()) as Record<string, any> | null)
        : ((await SubCategory.findById(id).select(rootField).lean()) as Record<string, any> | null);

    if (!doc) {
      return new NextResponse('Asset not found', { status: 404 });
    }

    let current: any = doc;
    for (const seg of path) {
      if (current == null) break;
      current = /^\d+$/.test(seg) ? current[Number(seg)] : current[seg];
    }

    if (typeof current !== 'string' || !current) {
      return new NextResponse('Asset value not found', { status: 404 });
    }

    if (current.startsWith('data:')) {
      const commaIndex = current.indexOf(',');
      if (commaIndex === -1) {
        return new NextResponse('Invalid data URL', { status: 400 });
      }
      const meta = current.slice(5, commaIndex);
      const base64Data = current.slice(commaIndex + 1);
      const mimeType = meta.split(';')[0] || 'application/octet-stream';
      const inputBuffer = Buffer.from(base64Data, 'base64');

      if (mimeType.startsWith('image/') && mimeType !== 'image/svg+xml') {
        try {
          const sharpMod = await import('sharp');
          const sharp = sharpMod.default;
          const isLogo = rootField.toLowerCase().includes('logo') || path.includes('logo');
          const optimized = await sharp(inputBuffer)
            .resize({ width: isLogo ? 360 : 960, withoutEnlargement: true })
            .webp({ quality: 82 })
            .toBuffer();

          const docSlug = slugPart((doc as any)?.slug || (doc as any)?.title || (doc as any)?.name || id);
          const assetSlug = slugPart(path.filter((p) => !/^\d+$/.test(p) && p !== 'image').join('-')) || rootField.toLowerCase();
          const filename = `${docSlug || model}-${assetSlug}.webp`;
          return new NextResponse(new Uint8Array(optimized), {
            status: 200,
            headers: {
              'Content-Type': 'image/webp',
              'Content-Length': String(optimized.length),
              'Content-Disposition': `inline; filename="${filename}"`,
              'X-Content-Type-Options': 'nosniff',
              'Cache-Control': 'public, max-age=31536000, immutable',
            },
          });
        } catch {}
      }

      const docSlug = slugPart((doc as any)?.slug || (doc as any)?.title || (doc as any)?.name || id);
      const assetSlug = slugPart(path.filter((p) => !/^\d+$/.test(p) && p !== 'image').join('-')) || rootField.toLowerCase();
      const ext = extFromMime(mimeType);
      const filename = `${docSlug || model}-${assetSlug}.${ext}`;
      return new NextResponse(new Uint8Array(inputBuffer), {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(inputBuffer.length),
          'Content-Disposition': `inline; filename="${filename}"`,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    if (current.startsWith('http://') || current.startsWith('https://') || current.startsWith('/')) {
      return NextResponse.redirect(current, 302);
    }

    return new NextResponse('Unsupported asset format', { status: 400 });
  } catch {
    return new NextResponse('Failed to load asset', { status: 500 });
  }
}