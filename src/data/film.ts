// What the drawn scenes were made from, and whether they still match the words on the site
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import { engagements } from './site';
// A short fingerprint of each scene, added to its address so browsers never keep an old one
export const print = (scene: string) => { const h = createHash('sha1'); for (const f of [...['wide', 'mid', 'pad', 'tall'].map((s) => `${s}.h264`), 'strip.mp4', 'square.mp4'].map((s) => `public/film/${scene}-${s}`)) if (fs.existsSync(f)) h.update(fs.readFileSync(f)); return h.digest('hex').slice(0, 8); };
// Longest first: the order the pieces stand in
export const list = [...engagements].sort((a, b) => b.data.weeks - a.data.weeks);
export const words = JSON.stringify(list.map(({ data: d }) => ({ name: d.name, length: d.length, weeks: d.weeks, plan: d.plan.map(({ start, end, when, title }) => ({ start, end, when, title })) })));
export const filming = !!import.meta.env.PUBLIC_FILM; const from = 'public/film/made-from.json';
// The names and weeks are drawn into the frames. If they have changed since, the pages show their drawn versions, which are always right.
export const stale = !filming && (!fs.existsSync(from) || fs.readFileSync(from, 'utf8').trim() !== words);
if (stale) console.warn('[film] The services have changed since the scenes were drawn, so the site shows the plain versions. Run scripts/film.py to update them.');
