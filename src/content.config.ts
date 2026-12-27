// Every piece of copy on the site is checked against these shapes when the site builds.
// If a field is missing or a link points at a page that does not exist, the build stops and says where.
import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { withSanity, peopleFromSanity, detailsFromSanity } from './data/sanity';

const logo = z.enum(['coral-purple', 'coral-white', 'coral', 'purple', 'ink', 'white', 'navy']);
const picture = z.string().optional(); // a file in public/, such as /library/workshop.webp, to use in place of the modelled scene
const block = z.object({ title: z.string(), text: z.string() });
const md = (name: string) => glob({ pattern: '**/*.md', base: `./src/content/${name}` });
const one = (name: string) => glob({ pattern: `${name}.yaml`, base: './src/content/site' });
export const sectorIds = ['infrastructure', 'energy', 'finance', 'public', 'technology'] as const;

export const collections = {
  products: defineCollection({ loader: withSanity(md('products'), 'products'), schema: z.object({
    name: z.string(), order: z.number(), price: z.string().optional(), /* leave out until it is agreed; nothing shows while it is empty */ screenshot: picture, shelf: z.enum(['build', 'run', 'answer']), line: z.string().max(70), tag: z.string().max(24),
    available: z.boolean(), headline: z.string(), intro: z.string(), does: z.array(block).min(3).max(5),
    fits: z.array(z.string()).min(2), needs: z.string(), instead: z.object({ when: z.string(), product: reference('products') }), ask: z.string().optional(), /* a question someone could ask it through their own AI assistant; leave out if it isn't reachable that way */ related: z.array(reference('products')).min(2).max(3), platformName: z.string() }) }),
  engagements: defineCollection({ loader: withSanity(md('engagements'), 'engagements'), schema: z.object({
    name: z.string(), method: z.string(), phase: z.string(), first: z.string(), order: z.number(), question: z.string(), price: z.string().optional(), lot: z.string(), weeks: z.number(), length: z.string(), after: z.string(), line: z.string(),
    headline: z.string(), who: z.string(), checks: z.array(z.string()).length(3), problem: z.string(),
    deliverables: z.array(z.string()), plan: z.array(z.object({ start: z.number(), end: z.number(), when: z.string(), title: z.string(), text: z.string() })),
    handover: z.string(), notFor: z.array(z.string()), case: reference('cases'),
    leaves: z.array(reference('products')).min(1), leavesText: z.string() }) }),
  cases: defineCollection({ loader: withSanity(md('cases'), 'cases'), schema: z.object({
    client: z.string(), order: z.number(), sector: z.enum(sectorIds), image: picture, figure: z.string(), title: z.string(), summary: z.string(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })), challenge: z.string(), did: z.string(),
    results: z.array(z.string()), close: z.string(), engagement: reference('engagements').optional(), quote: z.string().optional(), quoteBy: z.string().optional(), team: z.string().optional(), industry: z.string().optional(), product: reference('products').optional(), steps: z.array(block).min(2), stayed: z.string(), page: z.boolean().default(true) }) }),
  articles: defineCollection({ loader: withSanity(md('articles'), 'articles'), schema: z.object({
    title: z.string(), short: z.string().max(60).optional(), order: z.number(), standfirst: z.string(), minutes: z.number(), sector: z.enum(sectorIds), image: picture, date: z.coerce.date(),
    draft: z.boolean().default(false), author: z.string().optional(), /* kept, not shown on the page */ takeaways: z.array(z.string()).default([]), faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    updated: z.coerce.date().optional(), sources: z.array(z.object({ label: z.string().min(3), url: z.string().url() })).default([]) /* no link, no listing */ }) }),
  legal: defineCollection({ loader: md('legal'), schema: z.object({ title: z.string(), updated: z.string() }) }),
  sectors: defineCollection({ loader: file('src/content/site/sectors.yaml'), schema: z.object({ id: z.enum(sectorIds), image: picture, name: z.string(), line: z.string(), product: reference('products'), article: reference('articles'), result: reference('cases').optional() }) }),
  people: defineCollection({ loader: peopleFromSanity(file('src/content/site/people.yaml')), schema: z.object({ id: z.string(), name: z.string(), role: z.string(), line: z.string(), image: picture }) }),
  publicSector: defineCollection({ loader: detailsFromSanity(one('public-sector'), (d, f) => (d.cyberEssentials ? { ...f, facts: f.facts.map((x: any) => (x.label === 'Cyber Essentials' ? { ...x, value: d.cyberEssentials } : x)) } : f)), schema: z.object({ headline: z.string(), intro: z.string(), facts: z.array(z.object({ label: z.string(), value: z.string(), href: z.string().url().optional() })), tenders: z.string().email(), services: block, products: block, routes: z.array(z.object({ title: z.string(), text: z.string(), help: z.string() })), gca: z.string().url(), questions: z.array(z.object({ question: z.string(), answer: z.string() })), social: z.object({ title: z.string(), text: z.string(), items: z.array(z.string()) }), documents: z.array(z.string()) }) }),
  settings: defineCollection({ loader: detailsFromSanity(one('settings'), (d, f) => ({ ...f, phone: d.phone ?? f.phone, email: d.email ?? f.email, bookingUrl: d.bookingUrl ?? f.bookingUrl })), schema: z.object({ name: z.string(), description: z.string(), email: z.string().email(),
    offices: z.array(z.object({ city: z.string(), address: z.string() })), platform: z.object({ name: z.string(), url: z.union([z.string().url(), z.literal('')]) }), bookingUrl: z.union([z.string().url(), z.literal('')]), phone: z.string(),
    logo: z.object({ onLight: logo, onDark: logo, tabIcon: z.enum(['coral', 'coral-purple', 'white']) }) }) }),
  home: defineCollection({ loader: detailsFromSanity(one('home'), (d, f) => process.env.VERCEL_GIT_COMMIT_REF === 'preview/amplified-studio' ? f : ({ ...f, hero: [{ ...f.hero[0], title: d.openingLine ?? f.hero[0].title, text: d.openingText ?? f.hero[0].text }, ...f.hero.slice(1)] })), schema: z.object({
    hero: z.array(z.object({ title: z.string(), text: z.string(), link: z.string(), href: z.string() })).length(3),
    shift: z.object({ title: z.string(), paragraphs: z.array(z.string()) }),
    products: z.object({ title: z.string(), text: z.string(), items: z.array(z.object({ id: z.enum(['control', 'jobs', 'answers']), question: z.string(), text: z.string() })).length(3) }),
    store: block, assistant: z.object({ question: z.string(), title: z.string(), text: z.string() }), gcloud: block, engagements: block, people: block, close: block, sectors: z.object({ title: z.string() }), work: z.object({ title: z.string() }), thinking: z.object({ title: z.string() }) }) }),
  store: defineCollection({ loader: one('store'), schema: z.object({ text: z.string(), ask: z.string(), next: z.string(),
    needs: z.array(z.object({ id: z.string(), says: z.string().max(46), answer: z.string(), products: z.array(reference('products')).min(1) })),
    included: z.object({ title: z.string(), items: z.array(block) }) }) }),
  how: defineCollection({ loader: one('how'), schema: z.object({ headline: z.string(), intro: z.string(), steps: z.array(z.object({ title: z.string(), text: z.string(), ai: z.string() })).length(3), honest: block, pace: z.object({ title: z.string(), text: z.string(), items: z.array(z.object({ when: z.string(), title: z.string(), text: z.string() })) }) }) }),
  build: defineCollection({ loader: one('build'), schema: z.object({ headline: z.string(), intro: z.string(), board: block, habits: z.object({ title: z.string(), text: z.string(), items: z.array(block) }), ways: z.object({ title: z.string(), text: z.string(), items: z.array(z.object({ title: z.string(), text: z.string() })) }), mcp: z.object({ title: z.string(), text: z.string(), points: z.array(block) }) }) }),
  about: defineCollection({ loader: one('about'), schema: z.object({ headline: z.string(), intro: z.string(), origin: z.string(), name: z.string(), values: z.array(block) }) }),
};

