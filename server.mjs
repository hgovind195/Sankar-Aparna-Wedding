import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 5173);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data');
const WISHES_FILE = path.join(DATA_DIR, 'wishes.json');
const HOST_PIN_FILE = path.join(DATA_DIR, 'host-pin.txt');
const MAX_BODY_BYTES = 16 * 1024;
const ALLOWED_TAGS = new Set(['Blessings', 'Congratulations', 'With Love', 'See You There']);

function loadHostPin() {
  if (process.env.HOST_PIN && String(process.env.HOST_PIN).trim()) {
    return String(process.env.HOST_PIN).trim();
  }
  try {
    if (fs.existsSync(HOST_PIN_FILE)) {
      const saved = fs.readFileSync(HOST_PIN_FILE, 'utf8').trim();
      if (saved) return saved;
    }
  } catch {
    // Fall through to generate
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const generated = String(crypto.randomInt(100000, 999999));
  fs.writeFileSync(HOST_PIN_FILE, generated, 'utf8');
  return generated;
}

const HOST_PIN = loadHostPin();

function verifyHostPin(candidate) {
  if (typeof candidate !== 'string' || !candidate.trim()) return false;
  const a = crypto.createHash('sha256').update(candidate.trim()).digest();
  const b = crypto.createHash('sha256').update(HOST_PIN).digest();
  return crypto.timingSafeEqual(a, b);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ics': 'text/calendar; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2'
};

const ROUTE_ALIASES = {
  '/': '/index.html',
  '/invitation': '/invitation.html',
  '/schedule': '/schedule.html',
  '/wishes': '/wishes.html',
  '/comments': '/wishes.html',
  '/rsvp': '/wishes.html'
};

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const addrs of Object.values(nets)) {
    for (const addr of addrs || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        ips.push(addr.address);
      }
    }
  }
  return ips;
}

function readWishes() {
  try {
    if (!fs.existsSync(WISHES_FILE)) return [];
    const raw = fs.readFileSync(WISHES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWishes(list) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${WISHES_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmpFile, WISHES_FILE);
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, pathname) {
  // GET /api/wishes
  if (pathname === '/api/wishes' && req.method === 'GET') {
    const wishes = readWishes().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    sendJson(res, 200, { wishes });
    return true;
  }

  // POST /api/wishes
  if (pathname === '/api/wishes' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);

      // Honeypot anti-spam field
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        sendJson(res, 201, { wishes: readWishes() });
        return true;
      }

      const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
      const relation = typeof body.relation === 'string' ? body.relation.trim().replace(/\s+/g, ' ') : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const tag = typeof body.tag === 'string' && ALLOWED_TAGS.has(body.tag) ? body.tag : 'Blessings';

      if (name.length < 1 || name.length > 60) {
        sendJson(res, 400, { error: 'Please enter your name (up to 60 characters).' });
        return true;
      }
      if (message.length < 2 || message.length > 500) {
        sendJson(res, 400, { error: 'Please write a wish between 2 and 500 characters.' });
        return true;
      }
      if (relation.length > 50) {
        sendJson(res, 400, { error: 'Relation / city should be under 50 characters.' });
        return true;
      }

      const newWish = {
        id: `wish-${crypto.randomUUID()}`,
        name,
        relation,
        tag,
        message,
        hearts: 1,
        createdAt: new Date().toISOString()
      };

      const wishes = readWishes();
      wishes.unshift(newWish);
      writeWishes(wishes);

      sendJson(res, 201, { wish: newWish, wishes });
    } catch (err) {
      if (err && err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { error: 'Message is too large.' });
      } else {
        sendJson(res, 400, { error: 'Invalid request body.' });
      }
    }
    return true;
  }

  // POST /api/wishes/:id/heart
  const heartMatch = pathname.match(/^\/api\/wishes\/([a-zA-Z0-9-]+)\/heart$/);
  if (heartMatch && req.method === 'POST') {
    const wishId = heartMatch[1];
    const wishes = readWishes();
    const target = wishes.find((w) => w.id === wishId);
    if (!target) {
      sendJson(res, 404, { error: 'Wish not found.' });
      return true;
    }
    target.hearts = Number(target.hearts || 0) + 1;
    writeWishes(wishes);
    sendJson(res, 200, { wish: target });
    return true;
  }

  // POST /api/host/verify — check private Host PIN
  if (pathname === '/api/host/verify' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (verifyHostPin(String(body.pin || ''))) {
        sendJson(res, 200, { ok: true });
      } else {
        sendJson(res, 401, { ok: false, error: 'Incorrect Host PIN.' });
      }
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request.' });
    }
    return true;
  }

  // DELETE /api/wishes/:id — delete a single wish (Host PIN required)
  const deleteMatch = pathname.match(/^\/api\/wishes\/([a-zA-Z0-9-]+)$/);
  if (deleteMatch && req.method === 'DELETE') {
    if (!verifyHostPin(String(req.headers['x-host-pin'] || ''))) {
      sendJson(res, 401, { error: 'Host PIN required to delete comments.' });
      return true;
    }
    const wishId = deleteMatch[1];
    const wishes = readWishes();
    const nextWishes = wishes.filter((w) => w.id !== wishId);
    if (nextWishes.length === wishes.length) {
      sendJson(res, 404, { error: 'Wish not found.' });
      return true;
    }
    writeWishes(nextWishes);
    sendJson(res, 200, { deletedId: wishId, wishes: nextWishes });
    return true;
  }

  // DELETE /api/wishes — clear all wishes (Host PIN required)
  if (pathname === '/api/wishes' && req.method === 'DELETE') {
    if (!verifyHostPin(String(req.headers['x-host-pin'] || ''))) {
      sendJson(res, 401, { error: 'Host PIN required to clear comments.' });
      return true;
    }
    writeWishes([]);
    sendJson(res, 200, { wishes: [] });
    return true;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'API endpoint not found.' });
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(reqUrl.pathname);

  if (await handleApi(req, res, pathname)) {
    return;
  }

  if (ROUTE_ALIASES[pathname]) {
    pathname = ROUTE_ALIASES[pathname];
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(__dirname, safePath);

  if (!filePath.startsWith(__dirname) || safePath.startsWith(path.sep + 'data') || safePath.startsWith('data' + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Not Found</title></head><body style="font-family:sans-serif;text-align:center;padding:4rem;background:#FFF8F3;color:#221A0D;"><h1>Page Not Found</h1><p><a href="/" style="color:#532908;">Return to Sankar &amp; Aparna Wedding Invitation</a></p></body></html>');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' || ext === '.css' || ext === '.js' ? 'no-cache' : 'public, max-age=3600'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  const ips = getLanAddresses();
  console.log(`Sankar & Aparna Wedding server listening on ${HOST}:${PORT}`);
  console.log(`Local:   http://127.0.0.1:${PORT}`);
  for (const ip of ips) {
    console.log(`Mobile:  http://${ip}:${PORT}`);
  }
  console.log(`Routes:  / | /invitation.html | /schedule.html | /wishes.html`);
  console.log(`API:     GET/POST/DELETE /api/wishes | DELETE /api/wishes/:id | POST /api/wishes/:id/heart`);
});
