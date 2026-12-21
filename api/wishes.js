import crypto from 'node:crypto';
import {
  ALLOWED_TAGS,
  getWishes,
  saveWishes,
  verifyHostPin,
  readJsonBody,
  sendJson,
  handleStoreError
} from './_lib/store.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const wishes = await getWishes();
      sendJson(res, 200, { wishes });
      return;
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);

      // Honeypot anti-spam field
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        const wishes = await getWishes();
        sendJson(res, 201, { wishes });
        return;
      }

      const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
      const relation = typeof body.relation === 'string' ? body.relation.trim().replace(/\s+/g, ' ') : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const tag = typeof body.tag === 'string' && ALLOWED_TAGS.has(body.tag) ? body.tag : 'Blessings';

      if (name.length < 1 || name.length > 60) {
        sendJson(res, 400, { error: 'Please enter your name (up to 60 characters).' });
        return;
      }
      if (message.length < 2 || message.length > 500) {
        sendJson(res, 400, { error: 'Please write a wish between 2 and 500 characters.' });
        return;
      }
      if (relation.length > 50) {
        sendJson(res, 400, { error: 'Relation / city should be under 50 characters.' });
        return;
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

      const wishes = await getWishes();
      wishes.unshift(newWish);
      await saveWishes(wishes);

      sendJson(res, 201, { wish: newWish, wishes });
      return;
    }

    if (req.method === 'DELETE') {
      if (!verifyHostPin(String(req.headers['x-host-pin'] || ''))) {
        sendJson(res, 401, { error: 'Host PIN required to clear comments.' });
        return;
      }
      await saveWishes([]);
      sendJson(res, 200, { wishes: [] });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (err) {
    handleStoreError(res, err);
  }
}
