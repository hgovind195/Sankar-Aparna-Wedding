import {
  getWishes,
  saveWishes,
  verifyHostPin,
  sendJson,
  handleStoreError
} from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    if (!verifyHostPin(String(req.headers['x-host-pin'] || ''))) {
      sendJson(res, 401, { error: 'Host PIN required to delete comments.' });
      return;
    }

    const wishId = Array.isArray(req.query?.id) ? req.query.id[0] : String(req.query?.id || '');
    if (!wishId) {
      sendJson(res, 400, { error: 'Wish ID missing.' });
      return;
    }

    const wishes = await getWishes();
    const nextWishes = wishes.filter((w) => w.id !== wishId);
    if (nextWishes.length === wishes.length) {
      sendJson(res, 404, { error: 'Wish not found.' });
      return;
    }

    await saveWishes(nextWishes);
    sendJson(res, 200, { deletedId: wishId, wishes: nextWishes });
  } catch (err) {
    handleStoreError(res, err);
  }
}
