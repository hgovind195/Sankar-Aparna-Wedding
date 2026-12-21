import crypto from 'node:crypto';

export const ALLOWED_TAGS = new Set(['Blessings', 'Congratulations', 'With Love', 'See You There']);
export const WISHES_KEY = 'sankar_aparna_wishes_v1';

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

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function redisCommand(commandArgs) {
  const cfg = getRedisConfig();
  if (!cfg) {
    const err = new Error('REDIS_NOT_CONFIGURED');
    err.statusCode = 503;
    throw err;
  }

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commandArgs)
  });

  if (!res.ok) {
    const err = new Error(`Redis error (${res.status})`);
    err.statusCode = 502;
    throw err;
  }

  const data = await res.json();
  return data.result;
}

export async function getWishes() {
  const raw = await redisCommand(['GET', WISHES_KEY]);
  if (!raw) {
    await saveWishes(SEED_WISHES);
    return [...SEED_WISHES];
  }
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const list = Array.isArray(parsed) ? parsed : [];
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function saveWishes(list) {
  await redisCommand(['SET', WISHES_KEY, JSON.stringify(list)]);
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
  if (err && err.message === 'REDIS_NOT_CONFIGURED') {
    sendJson(res, 503, {
      error: 'Wishes storage is not connected yet. Add Upstash Redis in Vercel Storage to enable live wishes.'
    });
    return;
  }
  const code = err && err.statusCode ? err.statusCode : 500;
  sendJson(res, code, { error: 'Something went wrong. Please try again.' });
}
