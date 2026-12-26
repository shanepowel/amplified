import { settings, products, shelves, engagements, cases, articles, buying, full, plain } from '../data/site';
// A plain summary for AI assistants, built from the same content as the pages
export const GET = ({ site }: { site: URL }) => {
  const at = (p: string) => new URL(p, site).href; const line = (n: string, p: string, t: string) => `- [${n}](${at(p)}): ${plain(t)}`;
  return new Response([`# ${settings.name}`, '', `> ${plain(settings.description)}`, '', `Contact: ${settings.email}`, '',
    '## Services', ...engagements.map((e) => line(e.data.name, `/how-we-work/${e.id}/`, `${e.data.line} ${e.data.length}.`)), line('Consulting through G-Cloud 15', '/public-sector/', buying.intro), '',
    '## Products', ...shelves.flatMap((s) => products.filter((p) => p.data.shelf === s.id).map((p) => line(`Amplified ${p.data.name}`, `/store/${p.id}/`, `${p.data.line}${p.data.available ? '' : ' Coming soon.'}`))), '',
    '## Customers', ...cases.map((c) => line(c.data.client, `/work/${c.id}/`, full(c.data))), '',
    '## Thinking', ...articles.filter((a) => !a.data.draft).map((a) => line(a.data.title, `/thinking/${a.id}/`, a.data.standfirst)), ''].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
