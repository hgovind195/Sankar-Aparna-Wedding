import {
  verifyHostPin,
  readJsonBody,
  sendJson
} from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    if (verifyHostPin(String(body.pin || ''))) {
      sendJson(res, 200, { ok: true });
    } else if (!process.env.HOST_PIN) {
      sendJson(res, 503, { ok: false, error: 'HOST_PIN environment variable is not set on Vercel.' });
    } else {
      sendJson(res, 401, { ok: false, error: 'Incorrect Host PIN.' });
    }
  } catch {
    sendJson(res, 400, { ok: false, error: 'Invalid request.' });
  }
}
