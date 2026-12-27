// What the search box looks through. Built once, with the site.
import { products, engagements, cases, articles, sectors, buying, full } from '../data/site';
const extra: Record<string, string> = { // words people use that the pages do not
  control: 'audit approval sign off governance who approved ai changes evidence tender', standards: 'code quality rules compliance architecture drift', style: 'design system brand consistent look colours components ui rebrand reskin theme figma', workbench: 'vs code ide editor developer legacy bug', alerts: 'monitoring outage silent failure integration down feed',
  connect: 'mcp agents legacy systems api security integrate permissions', jobs: 'crm invoice quote hire margin scaffolding construction trades sales pipeline cis', safety: 'health safety site construction hazards rams check in', survey: 'inspection forms offline mobile audit', members: 'loyalty membership benefits qr voucher canteen',
  spend: 'procurement supplier due diligence credit check invoice fraud audit', answers: 'chatbot assistant customer service faq bot policy', desk: 'helpdesk tickets support routing jira servicenow zendesk', knowledge: 'wiki documents intranet search confluence sharepoint', training: 'learning onboarding coaching roleplay compliance', status: 'uptime status page incidents' };
const rows = [
  { t: 'Amplified workspace', d: 'Try the platform with example data.', h: '/workspace/', k: 'Workspace', w: 'application app workspace demo platform dashboard' },
  ...products.map((p) => ({ t: `Amplified ${p.data.name}`, d: p.data.line, h: `/store/${p.id}/`, k: 'Product', i: p.id, w: [p.data.headline, p.data.intro, extra[p.id], ...p.data.does.flatMap((x) => [x.title, x.text]), ...p.data.fits].join(' ') })),
  ...engagements.map((e) => ({ t: e.data.name, d: e.data.question, h: `/how-we-work/${e.id}/`, k: 'Service', w: [e.data.method, e.data.phase, e.data.line, e.data.problem, e.data.who, ...e.data.checks].join(' ') })),
  ...cases.map((c) => ({ t: c.data.client, d: full(c.data), h: `/work/${c.id}/`, k: 'Customer', w: [c.data.challenge, c.data.industry, sectors.find((s) => s.id === c.data.sector)!.name].join(' ') })),
  { t: 'Consulting through G-Cloud 15', d: 'What public sector buyers can buy, with the facts an evaluator needs.', h: '/public-sector/', k: 'Buying', w: 'buying tender framework lot 3 cloud support supplier plwj-2865-xrqz procurement rm1557.15 government council nhs security hosting data social value ' + buying.questions.map((q) => q.question).join(' ') },
  { t: 'How we build', d: 'AI agents, MCP and the habits behind them.', h: '/how-we-build/', k: 'About', w: 'mcp model context protocol agents claude chatgpt copilot gemini assistant api command line cli modern ways of working tests cost models' },
  { t: 'Shared components', d: 'Buttons, forms, facts and the rest, with tokens to download.', h: '/brand/components/', k: 'About', w: 'design system tokens shadcn tailwind css library' },
  { t: 'Brand kit', d: 'Logos, product marks, colours and type.', h: '/brand/', k: 'About', w: 'logo download press svg png colour font' },
  { t: 'About Amplified', d: 'The people, and what we hold ourselves to.', h: '/about/', k: 'About', w: 'team founder london porto company' },
  { t: 'Talk to us', d: 'Start a conversation with the people who do the work.', h: '/contact/', k: 'Contact', w: 'contact email phone demo price cost talk' },
  ...articles.filter(a => !a.data.draft).map((a) => ({ t: a.data.title, d: a.data.standfirst, h: `/thinking/${a.id}/`, k: 'Article', w: a.data.takeaways.join(' ') })),
];
export const GET = () => new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
