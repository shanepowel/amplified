// Lists every [[placeholder]] left in the content. With --strict it fails, which the build uses for amplified.co.uk.
import fs from 'node:fs'; import path from 'node:path';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let n = 0; for (const f of walk('src/content')) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { for (const m of l.matchAll(/\[\[(.+?)\]\]/g)) { n++; if (!process.argv.includes('--quiet')) console.log(`${f}:${i + 1}  ${m[1]}`); } if (/^draft: true/.test(l)) { n++; console.log(`${f}:${i + 1}  draft article`); } });
console.log(`${n} placeholders left`);
if (process.argv.includes('--strict') && n && /(^|\.)amplified\.co\.uk$/.test(process.env.VERCEL_PROJECT_PRODUCTION_URL || '')) { console.error('Stopping: amplified.co.uk cannot be published while placeholders remain.'); process.exit(1); }
