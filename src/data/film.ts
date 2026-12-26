// A short fingerprint of each drawn film, added to its address so browsers never keep an old one
import fs from 'node:fs'; import { createHash } from 'node:crypto';
export const print = (scene: string) => { const h = createHash('sha1'); for (const s of ['wide', 'mid', 'pad', 'tall']) { const f = `public/film/${scene}-${s}.h264`; if (fs.existsSync(f)) h.update(fs.readFileSync(f)); } return h.digest('hex').slice(0, 8); };
