import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import mongoose from 'mongoose';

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
  const clean = String(input || 'image')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 75);
  return clean || 'image';
}

function isPlainObject(val) {
  if (val === null || typeof val !== 'object') return false;
  if (Array.isArray(val) || val instanceof Date || val instanceof RegExp) return false;
  if (val._bsontype) return false;
  return Object.getPrototypeOf(val) === Object.prototype || Object.getPrototypeOf(val) === null;
}

function parseUploadUrl(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (trimmed.startsWith('/uploads/')) {
    return { prefix: '', relPath: trimmed };
  }
  const match = trimmed.match(/^(https?:\/\/[^/]+)(\/uploads\/.+)$/i);
  if (match) {
    return { prefix: match[1], relPath: match[2] };
  }
  return null;
}

function resolveAltName(obj, keyName, fallbackHint) {
  if (obj && typeof obj === 'object') {
    const baseKey = String(keyName || '').replace(/Image$/, '');
    const altCandidates = [
      `${keyName}Alt`,
      `${baseKey}Alt`,
      'alt',
      'altText',
      'imageAlt',
      'logoAlt',
      'ogImageAlt',
    ];
    for (const candidateKey of altCandidates) {
      const val = obj[candidateKey];
      if (typeof val === 'string' && val.trim().length > 0) {
        return val.trim();
      }
    }
    const isLogo = String(keyName || '').toLowerCase().includes('logo');
    if (isLogo && typeof obj.provider === 'string' && obj.provider.trim().length > 0) {
      return `${obj.provider.trim()}-logo`;
    }
    if (typeof obj.title === 'string' && obj.title.trim().length > 0) {
      return isLogo ? `${obj.title.trim()}-logo` : obj.title.trim();
    }
    if (typeof obj.name === 'string' && obj.name.trim().length > 0) {
      return isLogo ? `${obj.name.trim()}-logo` : obj.name.trim();
    }
  }
  return fallbackHint;
}

async function runRename() {
  loadEnvFiles();

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI not found in environment files.');
    process.exit(1);
  }

  const publicDir = path.join(process.cwd(), 'public');
  const uploadDir = path.join(publicDir, 'uploads');
  fs.mkdirSync(uploadDir, { recursive: true });

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();

  const relUrlMap = new Map();
  const hashToRelUrl = new Map();
  const assignedFileNames = new Set();
  const oldFilesToRemove = new Set();
  const backupRecords = {};

  let totalDocsUpdated = 0;
  let totalFieldsUpdated = 0;

  function renameUploadFile(relPath, altLabel) {
    if (relUrlMap.has(relPath)) {
      return relUrlMap.get(relPath);
    }

    const cleanRel = relPath.split('?')[0];
    const oldFileName = path.basename(cleanRel);
    const oldDiskPath = path.join(uploadDir, oldFileName);

    if (!fs.existsSync(oldDiskPath)) {
      relUrlMap.set(relPath, relPath);
      return relPath;
    }

    const fileBuffer = fs.readFileSync(oldDiskPath);
    const contentHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    if (hashToRelUrl.has(contentHash)) {
      const existingRel = hashToRelUrl.get(contentHash);
      relUrlMap.set(relPath, existingRel);
      if (oldFileName !== path.basename(existingRel)) {
        oldFilesToRemove.add(oldDiskPath);
      }
      return existingRel;
    }

    const ext = path.extname(oldFileName).toLowerCase() || '.webp';
    const strippedOldName = path.basename(oldFileName, ext).replace(/^\d+(-\d+)*-/, '');
    const desiredSlug = sanitizeSlug(altLabel || strippedOldName);

    let candidateName = `${desiredSlug}${ext}`;
    let counter = 2;
    while (assignedFileNames.has(candidateName.toLowerCase())) {
      candidateName = `${desiredSlug}-${counter}${ext}`;
      counter += 1;
    }

    assignedFileNames.add(candidateName.toLowerCase());
    const newDiskPath = path.join(uploadDir, candidateName);
    const newRelUrl = `/uploads/${candidateName}`;

    if (oldDiskPath !== newDiskPath) {
      fs.writeFileSync(newDiskPath, fileBuffer);
      oldFilesToRemove.add(oldDiskPath);
    }

    relUrlMap.set(relPath, newRelUrl);
    hashToRelUrl.set(contentHash, newRelUrl);
    return newRelUrl;
  }

  function transformNode(node, parentObj, keyName, fallbackHint) {
    if (typeof node === 'string') {
      const parsed = parseUploadUrl(node);
      if (!parsed) {
        return { value: node, changed: false };
      }
      const altLabel = resolveAltName(parentObj, keyName, fallbackHint);
      const nextRel = renameUploadFile(parsed.relPath, altLabel);
      const nextFull = `${parsed.prefix}${nextRel}`;
      if (nextFull !== node) {
        totalFieldsUpdated += 1;
        return { value: nextFull, changed: true };
      }
      return { value: node, changed: false };
    }

    if (Array.isArray(node)) {
      let anyChanged = false;
      const nextArr = [];
      for (let i = 0; i < node.length; i++) {
        const res = transformNode(node[i], parentObj, keyName, `${fallbackHint}-${i + 1}`);
        if (res.changed) anyChanged = true;
        nextArr.push(res.value);
      }
      return { value: nextArr, changed: anyChanged };
    }

    if (isPlainObject(node)) {
      let anyChanged = false;
      const nextObj = {};
      const localHint = node.title || node.name || node.slug || fallbackHint;
      for (const [k, v] of Object.entries(node)) {
        if (k === '_id') {
          nextObj[k] = v;
          continue;
        }
        const res = transformNode(v, node, k, localHint);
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
      const hint = doc.title || doc.name || doc.slug || doc.pageUrl || colName;
      const { value: updatedDoc, changed } = transformNode(doc, doc, '', hint);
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
      `rename-backup-${Date.now()}.json`
    );
    fs.writeFileSync(backupFile, JSON.stringify(backupRecords, null, 2), 'utf8');
    console.log(`Backup saved to: ${backupFile}`);
  }

  let removedCount = 0;
  for (const oldPath of oldFilesToRemove) {
    const base = path.basename(oldPath).toLowerCase();
    if (!assignedFileNames.has(base) && fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
      removedCount += 1;
    }
  }

  console.log('Rename complete.');
  console.log(`Documents updated: ${totalDocsUpdated}`);
  console.log(`Image URLs updated: ${totalFieldsUpdated}`);
  console.log(`Clean files in public/uploads: ${assignedFileNames.size}`);
  console.log(`Old timestamped files removed: ${removedCount}`);

  await mongoose.disconnect();
}

runRename().catch((err) => {
  console.error('Rename failed:', err);
  process.exit(1);
});