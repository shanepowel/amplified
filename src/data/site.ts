import { getEntry, getCollection } from 'astro:content';
export const settings = (await getEntry('settings', 'settings'))!.data;
export const home = (await getEntry('home', 'home'))!.data;
export const about = (await getEntry('about', 'about'))!.data;
export const how = (await getEntry('how', 'how'))!.data;
const by = (a: any, b: any) => a.data.order - b.data.order;
export const products = (await getCollection('products')).sort(by);
export const engagements = (await getCollection('engagements')).sort(by);
export const cases = (await getCollection('cases')).sort(by);
export const articles = (await getCollection('articles')).sort(by);
const s = await getCollection('sectors');
export const sectors = ['infrastructure', 'energy', 'finance', 'public', 'technology'].map((id) => s.find((x) => x.id === id)!.data);
export const shelves = [
  { id: 'build', name: 'Build software', line: 'For teams using AI to write code.', bg: '#5E2369' },
  { id: 'run', name: 'Run operations', line: 'For work that happens on site and in the field.', bg: '#E94A60' },
  { id: 'answer', name: 'Answer people', line: 'For questions from customers and colleagues.', bg: '#EFE6F2' },
] as const;
export const logo = { light: `/brand/logo-${settings.logo.onLight}.svg`, dark: `/brand/logo-${settings.logo.onDark}.svg`, icon: `/brand/mark-${settings.logo.tabIcon}.svg` };
// A page's own picture if it has one, otherwise the modelled scene for its sector
export const pic = (d: { image?: string; sector: string }) => (d.image ? { src: d.image, small: d.image, set: undefined } : { src: `/media/${d.sector}.webp`, small: `/media/${d.sector}-900.webp`, set: `/media/${d.sector}-900.webp 900w, /media/${d.sector}.webp 1800w` });
export const nav = [['Products', '/store/'], ['How we work', '/how-we-work/'], ['Results', '/work/'], ['Thinking', '/thinking/'], ['About', '/about/']];
