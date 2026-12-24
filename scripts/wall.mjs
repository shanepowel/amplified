// Retakes the pictures of the product screens that hang in the opening. Run after changing Screen.astro:
//   npm run build && npx astro preview --port 4400 & node scripts/wall.mjs   (needs Playwright)
import { chromium } from 'playwright'; import sharp from 'sharp';
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
for (const id of ['jobs', 'control', 'answers', 'safety']) { await pg.goto(`http://localhost:4400/store/${id}/`); const e = pg.locator('.sc .scr'); await e.evaluate((x) => (x.style.width = '1024px')); await sharp(await e.screenshot()).resize(1024, 661, { fit: 'fill' }).webp({ quality: 88 }).toFile(`public/media/wall-${id}.webp`); }
await b.close();
