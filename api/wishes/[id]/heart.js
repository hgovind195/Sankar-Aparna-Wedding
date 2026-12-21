import {
  getWishes,
  saveWishes,
  sendJson,
  handleStoreError
} from '../../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const wishId = Array.isArray(req.query?.id) ? req.query.id[0] : String(req.query?.id || '');
    if (!wishId) {
      sendJson(res, 400, { error: 'Wish ID missing.' });
      return;
    }

    const wishes = await getWishes();
    const target = wishes.find((w) => w.id === wishId);
    if (!target) {
      sendJson(res, 404, { error: 'Wish not found.' });
      return;
    }

    target.hearts = Number(target.hearts || 0) + 1;
    await saveWishes(wishes);
    sendJson(res, 200, { wish: target });
  } catch (err) {
    handleStoreError(res, err);
  }
}
