import crypto from 'node:crypto';
import { get, put } from '@vercel/blob';

export const ALLOWED_TAGS = new Set(['Blessings', 'Congratulations', 'With Love', 'See You There']);
export const WISHES_PATH = 'wishes.json';

const SEED_WISHES = [
  {
    id: 'wish-host-welcome',
    name: 'Akash & Lakshmi',
    relation: 'Family',
    tag: 'Blessings',
    message:
      'With heartfelt joy, we welcome all our dear family and friends to bless Sankar & Aparna as they begin their beautiful journey together. Please leave your wishes and love below!',
    hearts: 1,
    createdAt: '2026-12-21T09:00:00.000Z'
  }
];

function ensureBlobConfigured() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    const err = new Error('BLOB_NOT_CONFIGURED');
    err.statusCode = 503;
    throw err;
  }
}

export async function getWishes() {
  ensureBlobConfigured();

  let result = null;
  try {
    result = await get(WISHES_PATH, { access: 'private', useCache: false });
  } catch (err) {
    if (err && (err.name === 'BlobNotFoundError' || err.statusCode === 404)) {
      await saveWishes(SEED_WISHES);
      return [...SEED_WISHES];
    }
    throw err;
  }

  if (!result || result.statusCode !== 200 || !result.stream) {
    await saveWishes(SEED_WISHES);
    return [...SEED_WISHES];
  }

  const text = await new Response(result.stream).text();
  if (!text.trim()) {
    await saveWishes(SEED_WISHES);
    return [...SEED_WISHES];
  }

  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : [];
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function saveWishes(list) {
  ensureBlobConfigured();
  await put(WISHES_PATH, JSON.stringify(list, null, 2), {
    access: 'private',
    contentType: 'application/json; charset=utf-8',
    addRandomSuffix: false,
    allowOverwrite: true
  });
}

export function verifyHostPin(candidate) {
  const configuredPin = (process.env.HOST_PIN || '').trim();
  if (!configuredPin || typeof candidate !== 'string' || !candidate.trim()) return false;
  const a = crypto.createHash('sha256').update(candidate.trim()).digest();
  const b = crypto.createHash('sha256').update(configuredPin).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {};
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 16 * 1024) {
      const err = new Error('PAYLOAD_TOO_LARGE');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

export function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function handleStoreError(res, err) {
  if (err && err.message === 'BLOB_NOT_CONFIGURED') {
    sendJson(res, 503, {
      error: 'Wishes storage is not connected yet. Connect a Vercel Blob store in Vercel Storage.'
    });
    return;
  }
  console.error('Wishes API error:', err);
  const code = err && err.statusCode ? err.statusCode : 500;
  sendJson(res, code, { error: 'Something went wrong. Please try again.' });
}
