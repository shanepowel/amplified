// Lists every [[placeholder]] left in the content. With --strict it fails, which the build uses for amplified.co.uk.
import fs from 'node:fs'; import path from 'node:path';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let n = 0; for (const f of walk('src/content')) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { for (const m of l.matchAll(/\[\[(.+?)\]\]/g)) { n++; if (!process.argv.includes('--quiet')) console.log(`${f}:${i + 1}  ${m[1]}`); } if (/^draft: true/.test(l)) { n++; console.log(`${f}:${i + 1}  draft article`); } });
console.log(`${n} placeholders in the files`);
// Some gaps are filled in Sanity, so the finished pages decide what is really missing
if (process.argv.includes('--built')) { n = 0; for (const f of walk('dist').filter((x) => x.endsWith('.html') && !/dist.(brand|admin)/.test(x))) n += (fs.readFileSync(f, 'utf8').match(/<mark class="ph"/g) || []).length; console.log(`${n} placeholders on the built pages`); }
if (process.argv.includes('--strict') && n && /(^|\.)amplified\.co\.uk$/.test(process.env.VERCEL_PROJECT_PRODUCTION_URL || '')) { console.error('Stopping: amplified.co.uk cannot be published while placeholders remain.'); process.exit(1); }
