// Counts visits for the Contact page, in the Redis store connected to this Vercel project (Storage tab).
import { redis, redisConfigured } from './_redis.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!redisConfigured()) { res.status(404).json({}); return; }
  try {
    const n = req.method === 'POST' ? await redis('INCR', 'visits') : await redis('GET', 'visits');
    res.status(200).json({ n: Number(n) || 0 });
  } catch (e) { res.status(500).json({}); }
}
