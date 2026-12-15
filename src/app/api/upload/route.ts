import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';

function sanitizeSlug(input: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 75);
  return clean || 'file';
}

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get('filename');
    const altName = searchParams.get('alt');

    if (!filename) {
      return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
    }

    const arrayBuffer = await request.arrayBuffer();
    const rawBuffer = Buffer.from(arrayBuffer);
    const contentType = (request.headers.get('content-type') || 'application/octet-stream').toLowerCase();

    const origExt = path.extname(filename).toLowerCase();
    const rawBase =
      altName && altName.trim().length > 0
        ? altName.trim()
        : path.basename(filename, origExt);
    const baseSlug = sanitizeSlug(rawBase);

    const isRasterImage =
      ['.png', '.jpg', '.jpeg', '.webp'].includes(origExt) ||
      (contentType.startsWith('image/') && !contentType.includes('svg'));

    let finalBuffer: Buffer = rawBuffer;
    let finalExt = origExt || '.bin';
    let finalContentType = contentType;

    if (isRasterImage) {
      try {
        const isLogo = baseSlug.includes('logo');
        finalBuffer = await sharp(rawBuffer)
          .rotate()
          .resize({
            width: isLogo ? 400 : 1400,
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toBuffer();
        finalExt = '.webp';
        finalContentType = 'image/webp';
      } catch {}
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const newHash = crypto.createHash('sha256').update(finalBuffer).digest('hex');
    const existingFiles = await fs.readdir(uploadDir);

    for (const existing of existingFiles) {
      if (path.extname(existing).toLowerCase() !== finalExt) continue;
      try {
        const existingBuf = await fs.readFile(path.join(uploadDir, existing));
        const existingHash = crypto.createHash('sha256').update(existingBuf).digest('hex');
        if (existingHash === newHash) {
          const existingUrl = `/uploads/${existing}`;
          return NextResponse.json({
            url: existingUrl,
            pathname: existingUrl,
            contentType: finalContentType,
          });
        }
      } catch {}
    }

    let finalFileName = `${baseSlug}${finalExt}`;
    let counter = 2;
    while (true) {
      try {
        await fs.access(path.join(uploadDir, finalFileName));
        finalFileName = `${baseSlug}-${counter}${finalExt}`;
        counter += 1;
      } catch {
        break;
      }
    }

    const filePath = path.join(uploadDir, finalFileName);
    await fs.writeFile(filePath, finalBuffer);

    const fileUrl = `/uploads/${finalFileName}`;
    return NextResponse.json({
      url: fileUrl,
      pathname: fileUrl,
      contentType: finalContentType,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}