import { put, head } from '@vercel/blob';
import { createHash } from 'node:crypto';

// Short-lived, per-instance burst protection. No personal details in logs or filenames.
const bursts = new Map();
function limited(ip) {
  const now = Date.now();
  const bucket = bursts.get(ip);
  if (bucket && bucket.until > now) return ++bucket.n > 6;
  if (bursts.size >= 2000) bursts.delete(bursts.keys().next().value);
  bursts.set(ip, { n: 1, until: now + 60000 });
  return false;
}

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const fail = status => res.status(status).json({ ok: false });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405);
  }
  const live = process.env.VERCEL_ENV === 'production';
  const preview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'preview/amplified-studio';
  const storeId = live ? process.env.LIVE_ENQUIRY_STORE_ID : preview ? process.env.ENQUIRY_STORE_ID : undefined;
  if (!storeId) return fail(503);
  if (req.headers.origin !== 'https://' + req.headers.host) return fail(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415);
  if (Number(req.headers['content-length']) > 32000) return fail(413);
  if (limited(req.headers['x-real-ip'] || 'unknown')) return fail(429);
  let input;
  try { input = req.body; } catch { return fail(400); }
  if (!input || input.website || !/^[a-f0-9-]{36}$/i.test(input.requestId)) return fail(400);
  const data = {};
  for (const [key, max] of Object.entries({ name:100, email:254, organisation:150, about:300, message:4000 })) {
    const value = input[key] ?? '';
    if (typeof value !== 'string' || value.length > max || value.includes('\0') ||
      (key !== 'message' && /[\r\n]/.test(value))) return fail(400);
    data[key] = value.trim();
  }
  if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail(400);
  const key = createHash('sha256').update(input.requestId + JSON.stringify(data)).digest('hex');
  const reference = 'AMP-' + key.slice(0,12).toUpperCase();
  const path = 'enquiries/' + reference + '-' + key.slice(12) + '.json';
  try {
    await put(path,
      JSON.stringify({ reference, received: new Date().toISOString(), ...data }, null, 2),
      { access:'private', storeId, contentType:'application/json',
        addRandomSuffix:false, allowOverwrite:false, abortSignal:AbortSignal.timeout(12000) });
  } catch (err) {
    // A retry after a lost response is safe only if the identical record exists.
    try { await head(path, {storeId, abortSignal:AbortSignal.timeout(3500)}); } catch {
      console.error('Enquiry storage unavailable', err?.name);
      return fail(503);
    }
  }
  return res.status(201).json({ ok:true, reference });
}
