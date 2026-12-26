import { getEntry, getCollection } from 'astro:content';
export const settings = (await getEntry('settings', 'settings'))!.data;
export const home = (await getEntry('home', 'home'))!.data;
export const about = (await getEntry('about', 'about'))!.data;
export const how = (await getEntry('how', 'how'))!.data;
export const store = (await getEntry('store', 'store'))!.data;
export const build = (await getEntry('build', 'build'))!.data;
export const buying = (await getEntry('publicSector', 'public-sector'))!.data;
export const people = (await getCollection('people')).map((x) => x.data);
const by = (a: any, b: any) => a.data.order - b.data.order;
export const products = (await getCollection('products')).sort(by);
export const engagements = (await getCollection('engagements')).sort(by);
export const cases = (await getCollection('cases')).sort(by);
export const articles = (await getCollection('articles')).sort(by);
const s = await getCollection('sectors');
export const sectors = ['infrastructure', 'energy', 'finance', 'public', 'technology'].map((id) => s.find((x) => x.id === id)!.data);
export const shelves = [
  { id: 'build', name: 'Build with AI', line: 'For teams using AI to write code.', bg: '#5E2369' },
  { id: 'run', name: 'Run operations', line: 'For work that happens on site and in the field.', bg: '#E94A60' },
  { id: 'answer', name: 'Help people', line: 'For questions from customers and colleagues.', bg: '#EFE6F2' },
] as const;
export const logo = { light: `/brand/logo-${settings.logo.onLight}.svg`, dark: `/brand/logo-${settings.logo.onDark}.svg`, icon: `/brand/mark-${settings.logo.tabIcon}.svg` };
// A page's own picture if it has one, otherwise the modelled scene for its sector
export const pic = (d: { image?: string; sector: string }) => (d.image ? { src: d.image, small: d.image, set: undefined } : { src: `/media/${d.sector}.webp`, small: `/media/${d.sector}-900.webp`, set: `/media/${d.sector}-900.webp 900w, /media/${d.sector}.webp 1800w` });
export const nav = [['Public sector', '/public-sector/'], ['Customers', '/work/'], ['Thinking', '/thinking/'], ['About', '/about/']];
// [[Text in double brackets]] is a placeholder. It is highlighted on the page and listed by `npm run placeholders`.
export const plain = (t: string) => t.replace(/\[\[|\]\]/g, '');
export const isPlaceholder = (t: string) => t.includes('[[');
// "38%" beside "38% less time to delivery" reads as "less time to delivery"
export const after = (d: { figure: string; title: string }) => d.title.replace(new RegExp(`^(Over )?${d.figure} `), '');
// Questions for search engines and assistants. Unfinished answers are left out.
export const faq = (list: { question: string; answer: string }[]) => { const q = list.filter((x) => !isPlaceholder(x.answer) && !isPlaceholder(x.question)); return q.length ? [{ '@type': 'FAQPage', mainEntity: q.map((x) => ({ '@type': 'Question', name: x.question, acceptedAnswer: { '@type': 'Answer', text: x.answer } })) }] : []; };
// The whole headline for a customer, for use away from its figure
export const full = (d: { figure: string; title: string; product?: unknown }) => (d.product ? `${d.figure} ${d.title}` : d.title);
export const nameOf = (id: string) => products.find((p) => p.id === id)!.data.name;
