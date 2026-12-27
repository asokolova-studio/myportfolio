// One small helper so the API files work with either kind of Redis store Vercel can connect:
// Upstash (KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_*) or a plain Redis store (REDIS_URL).
// Files starting with _ in api/ are not pages, so this can't be visited on its own.
import { createClient } from 'redis';

let client = null;
export function redisConfigured() {
  return !!(process.env.REDIS_URL || ((process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL) && (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN)));
}
export async function redis(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: JSON.stringify(cmd.map(String)) });
    const j = await r.json();
    if (j.error) throw new Error(j.error);
    return j.result;
  }
  if (!client) {
    client = createClient({ url: process.env.REDIS_URL });
    client.on('error', () => {});
    await client.connect();
  }
  return client.sendCommand(cmd.map(String));
}
