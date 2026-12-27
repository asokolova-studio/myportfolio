// Visitor pins on the desk map, shared with everyone.
// Uses the Redis store connected to this Vercel project (Storage tab), the same one api/visits.js counts with.
// Each device keeps a random id in its own browser and sends it in the x-pin-id header.
// The server only stores a hash of that id, so nobody can read someone else's id or change their pin.
// One pin per device: saving again replaces the old one. All pins live in one Redis hash called "pins";
// to delete a pin by hand, open the store from Vercel's Storage tab and remove its field.
import { createHash } from 'node:crypto';
import { redis, redisConfigured } from './_redis.js';

const MAX_PINS = 500;
const words = (x, max) => typeof x === 'string'
  ? x.replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max)
  : '';
const COLORS = ['#ee6469', '#f58b45', '#ffd550', '#93b84a', '#4fa8cf', '#7a84e2', '#c873c4'];

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!redisConfigured()) { res.status(404).json({}); return; }

  const id = String(req.headers['x-pin-id'] || '');
  const key = /^[A-Za-z0-9-]{16,64}$/.test(id) ? createHash('sha256').update(id).digest('hex').slice(0, 32) : null;

  try {
    if (req.method === 'GET') {
      let flat = (await redis('HGETALL', 'pins')) || [];
      if (!Array.isArray(flat)) flat = Object.entries(flat).flat();
      const pins = [];
      for (let i = 0; i < flat.length; i += 2) {
        try {
          const p = JSON.parse(flat[i + 1]);
          pins.push({ la: p.la, lo: p.lo, c: p.c, n: p.n || '', t: p.t || '', mine: flat[i] === key });
        } catch (e) {}
      }
      res.status(200).json({ pins });
      return;
    }
    if (!key) { res.status(400).json({ error: 'no id' }); return; }

    if (req.method === 'DELETE') {
      await redis('HDEL', 'pins', key);
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const la = Number(b.la), lo = Number(b.lo);
      if (!Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 85 || Math.abs(lo) > 180) {
        res.status(400).json({ error: 'bad spot' }); return;
      }
      const isNew = !Number(await redis('HEXISTS', 'pins', key));
      if (isNew && Number(await redis('HLEN', 'pins')) >= MAX_PINS) { res.status(429).json({ error: 'full' }); return; }
      const pin = {
        la: Math.round(la * 100) / 100,
        lo: Math.round(lo * 100) / 100,
        c: COLORS.includes(b.c) ? b.c : COLORS[0],
        n: words(b.n, 30),
        t: words(b.t, 120),
        at: Date.now()
      };
      await redis('HSET', 'pins', key, JSON.stringify(pin));
      res.status(200).json({ ok: true });
      return;
    }
    res.status(405).json({});
  } catch (e) {
    res.status(500).json({ error: 'store' });
  }
}
