// Words edited in Sanity, laid over the files in src/content while the site builds.
// Published and filled in: Sanity wins. Left empty: the file's words stay. Editing screen: https://amplified-site.sanity.studio
import type { Loader, LoaderContext } from 'astro/loaders';
import { toHTML } from '@portabletext/to-html';
const query = `{
  "details": *[_type == "siteDetails"][0]{openingLine, openingText, phone, email, bookingUrl, cyberEssentials},
  "people": *[_type == "person"] | order(order asc){_id, name, role, line, "photo": photo.asset->url, "crop": photo.hotspot{x, y}},
  "cases": *[_type == "customer"]{"id": key, client, summary, quote, quoteBy},
  "engagements": *[_type == "service"]{"id": key, name, question, line, price},
  "products": *[_type == "product"]{"id": key, name, line, tag, price, status},
  "articles": *[_type == "article" && defined(slug.current)] | order(date desc){"id": slug.current, title, "short": shortTitle, standfirst, date, sector, body, "sources": sources[]{label, url}, "words": length(string::split(pt::text(body), " "))}
}`;
type Row = Record<string, any>; type Answer = { details: Row | null; people: Row[]; cases: Row[]; engagements: Row[]; products: Row[]; articles: Row[] };
const none: Answer = { details: null, people: [], cases: [], engagements: [], products: [], articles: [] };
let once: Promise<Answer> | undefined;
const ask = () => (once ??= (async () => {
  if (process.env.SANITY === 'off') return none;
  try {
    // The live API, not the cached one: a build often starts seconds after someone presses Publish
    const r = await fetch(`https://h88io5yf.api.sanity.io/v2025-02-19/data/query/production?perspective=published&query=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`Sanity answered ${r.status}`);
    return { ...none, ...(await r.json()).result };
  } catch (e) {
    // On the live build, stop. The site already up stays up, which beats publishing it with old words.
    if (process.env.VERCEL) throw new Error(`Could not read Sanity, so nothing was published. ${(e as Error).message}`);
    console.warn(`[sanity] not reachable, using the files: ${(e as Error).message}`); return none;
  }
})());
const filled = (o: Row) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));
const put = async (c: LoaderContext, id: string, data: Row, more: Row = {}) => { const old = c.store.get(id); c.store.set({ ...old, ...more, id, data: await c.parseData({ id, data }), digest: c.generateDigest({ data, more }) }); };

/** Fills in or adds entries by id. `shape` turns a Sanity record into the fields the site uses. */
export const withSanity = (base: Loader, type: 'cases' | 'engagements' | 'products' | 'articles'): Loader => ({ ...base, name: `${base.name}+sanity`, load: async (c) => {
  await base.load(c); const rows = (await ask())[type]; let extra = 0;
  for (const row of rows) {
    const { id, status, body, words, ...rest } = row; const old = c.store.get(id); const data = filled(rest);
    // Keep the revised introduction until the previous CMS text is replaced.
    if (type === 'articles' && old && id === 'ai-governance-gap-infrastructure' && String(data.standfirst).includes('why most AI consultancies will not tell you that')) delete data.standfirst;
    if (type === 'products' && status) data.available = status === 'available';
    if (type !== 'articles' || old) { if (!old) { c.logger.warn(`Sanity has a ${type} record for "${id}", which has no page. Skipped.`); continue; } }
    // A new article goes to the top of the list, newest first
    else { data.order = 1 - rows.length + extra++; }
    const html = body?.length ? toHTML(body, { onMissingComponent: false }) : ''; if (!old && !html) { c.logger.warn(`"${data.title}" has no words yet, so it isn't on the site.`); continue; }
    if (html) data.minutes = Math.max(1, Math.round(words / 220));
    await put(c, id, { ...old?.data, ...data }, html ? { body: undefined, rendered: { html, metadata: { headings: [], frontmatter: {}, imagePaths: [] } } } : {});
  }
} });
/** The team is exactly the people in Sanity, in that order. */
export const peopleFromSanity = (base: Loader): Loader => ({ ...base, name: 'people+sanity', load: async (c) => {
  c.store.clear(); await base.load(c); const { people } = await ask(); if (!people.length) return; c.store.clear();
  for (const p of people) await put(c, p._id, { id: p._id, name: p.name || '[[Name Surname]]', role: p.role, line: p.line || '[[One sentence about them.]]', ...(p.photo && { image: `${p.photo}?w=900&h=1125&fit=crop&crop=${p.crop ? `focalpoint&fp-x=${p.crop.x}&fp-y=${p.crop.y}` : 'entropy'}&fm=webp&q=78` }) });
} });
/** The few site-wide details people change: contact, booking link, the opening words and the Cyber Essentials number. */
export const detailsFromSanity = (base: Loader, apply: (d: Row, file: any) => Row): Loader => ({ ...base, name: `${base.name}+details`, load: async (c) => {
  await base.load(c); const { details } = await ask(); if (!details) return; const d = filled(details);
  for (const e of [...c.store.values()]) await put(c, e.id, apply(d, structuredClone(e.data)));
} });

