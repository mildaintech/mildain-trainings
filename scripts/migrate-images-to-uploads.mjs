import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';
import sharp from 'sharp';

function loadEnvFiles() {
  const envFiles = ['.env.local', '.env'];
  for (const file of envFiles) {
    const fullPath = path.join(process.cwd(), file);
    if (!fs.existsSync(fullPath)) continue;
    const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      let val = trimmed.slice(eqIndex + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function sanitizeSlug(input) {
  const clean = String(input || 'asset')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return clean || 'asset';
}

function isPlainObject(val) {
  if (val === null || typeof val !== 'object') return false;
  if (Array.isArray(val) || val instanceof Date || val instanceof RegExp) return false;
  if (val._bsontype) return false;
  return Object.getPrototypeOf(val) === Object.prototype || Object.getPrototypeOf(val) === null;
}

function isTargetImageString(val) {
  if (typeof val !== 'string' || val.length < 30) return false;
  if (val.startsWith('data:image/')) return true;
  if (
    (val.startsWith('http://') || val.startsWith('https://')) &&
    val.includes('blob.vercel-storage.com')
  ) {
    return true;
  }
  return false;
}

async function runMigration() {
  loadEnvFiles();

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI not found in environment files.');
    process.exit(1);
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  fs.mkdirSync(uploadDir, { recursive: true });

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const urlCache = new Map();
  const hashCache = new Map();
  const backupRecords = {};

  let totalFilesCreated = 0;
  let totalFieldsUpdated = 0;
  let totalDocsUpdated = 0;
  let totalBytesSavedInDb = 0;

  async function convertAndSave(source, hintName, isLogo) {
    if (urlCache.has(source)) {
      return urlCache.get(source);
    }

    let rawBuffer = null;
    let isSvg = false;
    let derivedName = sanitizeSlug(hintName);

    if (source.startsWith('data:image/')) {
      const commaIndex = source.indexOf(',');
      if (commaIndex === -1) return source;
      const meta = source.slice(5, commaIndex).toLowerCase();
      const base64Payload = source.slice(commaIndex + 1);
      isSvg = meta.includes('svg');
      rawBuffer = Buffer.from(base64Payload, 'base64');
    } else {
      try {
        const res = await fetch(source);
        if (!res.ok) {
          console.warn(`Skipped unreachable URL (${res.status}): ${source}`);
          return source;
        }
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        const urlPath = new URL(source).pathname;
        const baseName = path.basename(urlPath, path.extname(urlPath)).replace(/^\d+-/, '');
        if (baseName) {
          derivedName = sanitizeSlug(baseName);
        }
        isSvg = contentType.includes('svg') || urlPath.toLowerCase().endsWith('.svg');
        rawBuffer = Buffer.from(await res.arrayBuffer());
      } catch {
        console.warn(`Failed to download URL: ${source}`);
        return source;
      }
    }

    if (!rawBuffer || rawBuffer.length === 0) {
      return source;
    }

    const contentHash = crypto.createHash('sha256').update(rawBuffer).digest('hex');
    if (hashCache.has(contentHash)) {
      const existingUrl = hashCache.get(contentHash);
      urlCache.set(source, existingUrl);
      return existingUrl;
    }

    const uniquePrefix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    let finalFileName = '';
    let finalBuffer = rawBuffer;

    if (isSvg) {
      finalFileName = `${uniquePrefix}-${derivedName}.svg`;
    } else {
      try {
        finalBuffer = await sharp(rawBuffer)
          .rotate()
          .resize({
            width: isLogo ? 400 : 1400,
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toBuffer();
        finalFileName = `${uniquePrefix}-${derivedName}.webp`;
      } catch {
        const ext = source.startsWith('data:image/png') ? 'png' : 'webp';
        finalFileName = `${uniquePrefix}-${derivedName}.${ext}`;
      }
    }

    const outputPath = path.join(uploadDir, finalFileName);
    fs.writeFileSync(outputPath, finalBuffer);

    const publicUrl = `/uploads/${finalFileName}`;
    urlCache.set(source, publicUrl);
    hashCache.set(contentHash, publicUrl);
    totalFilesCreated += 1;

    return publicUrl;
  }

  async function transformNode(node, hintName, keyName) {
    if (typeof node === 'string') {
      if (!isTargetImageString(node)) {
        return { value: node, changed: false };
      }
      const isLogo = String(keyName || '').toLowerCase().includes('logo');
      const nextUrl = await convertAndSave(node, hintName, isLogo);
      if (nextUrl !== node) {
        totalFieldsUpdated += 1;
        totalBytesSavedInDb += Math.max(0, node.length - nextUrl.length);
        return { value: nextUrl, changed: true };
      }
      return { value: node, changed: false };
    }

    if (Array.isArray(node)) {
      let anyChanged = false;
      const nextArr = [];
      for (let i = 0; i < node.length; i++) {
        const res = await transformNode(node[i], `${hintName}-${i + 1}`, keyName);
        if (res.changed) anyChanged = true;
        nextArr.push(res.value);
      }
      return { value: nextArr, changed: anyChanged };
    }

    if (isPlainObject(node)) {
      let anyChanged = false;
      const nextObj = {};
      for (const [k, v] of Object.entries(node)) {
        if (k === '_id') {
          nextObj[k] = v;
          continue;
        }
        const res = await transformNode(v, hintName, k);
        if (res.changed) anyChanged = true;
        nextObj[k] = res.value;
      }
      return { value: nextObj, changed: anyChanged };
    }

    return { value: node, changed: false };
  }

  for (const colInfo of collections) {
    const colName = colInfo.name;
    if (colName.startsWith('system.')) continue;

    const collection = db.collection(colName);
    const docs = await collection.find({}).toArray();
    const colBackups = [];

    for (const doc of docs) {
      const hint = doc.slug || doc.title || doc.name || doc.pageUrl || colName;
      const { value: updatedDoc, changed } = await transformNode(doc, hint, '');
      if (changed) {
        colBackups.push(doc);
        const { _id, ...updatePayload } = updatedDoc;
        await collection.updateOne({ _id }, { $set: updatePayload });
        totalDocsUpdated += 1;
      }
    }

    if (colBackups.length > 0) {
      backupRecords[colName] = colBackups;
      console.log(`Updated ${colBackups.length} document(s) in collection: ${colName}`);
    }
  }

  if (totalDocsUpdated > 0) {
    const backupFile = path.join(
      process.cwd(),
      `migration-backup-${Date.now()}.json`
    );
    fs.writeFileSync(backupFile, JSON.stringify(backupRecords, null, 2), 'utf8');
    console.log(`Backup saved to: ${backupFile}`);
  }

  console.log('Migration complete.');
  console.log(`Documents updated: ${totalDocsUpdated}`);
  console.log(`Image fields converted: ${totalFieldsUpdated}`);
  console.log(`Unique files written to public/uploads: ${totalFilesCreated}`);
  console.log(`Database payload reduced by: ${(totalBytesSavedInDb / (1024 * 1024)).toFixed(2)} MB`);

  await mongoose.disconnect();
}

runMigration().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});