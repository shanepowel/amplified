import { articles, cases, engagements, products } from './site';

export const opening: Record<string,string> = {
  alerts: 'What would you want to know about before a customer calls?',
  answers: 'Which question do your customers keep coming back with?',
  connect: 'Which system would you like an assistant to use, and who should set the limits?',
  control: 'If a customer challenged a change today, how would you show who approved it?',
  desk: 'Which requests keep landing with the wrong team?',
  jobs: 'When did the final invoice last fall short of the work your team did?',
  knowledge: 'Where do new colleagues look for an answer they can trust?',
  members: 'What should your team know when a member arrives?',
  safety: 'What does your site lead need to check before work begins?',
  spend: 'How would you explain your last supplier decision to an auditor?',
  standards: 'Which of your standards is hardest to check in practice?',
  status: 'What do customers need to know when a service slows down?',
  style: 'Where do customers notice a change of style between your products?',
  survey: 'What happens to an inspection report when the signal drops?',
  training: 'Which conversation would you like your team to practise in private?',
  workbench: 'What does a new engineer need to know before their first change?',
  'map-your-ai': 'What was the last question about AI that your team struggled to answer?',
  'shape-your-teams': 'Where did work last get stuck between teams?',
  'launch-your-programme': 'Which decision needs to be made before the programme can start?',
};

export const stories = [
  ...cases.map(c => ({ path: '/work/' + c.id, title: 'Client story · ' + c.data.client })),
  ...articles.filter(a => !a.data.draft).map(a => ({ path: '/thinking/' + a.id, title: a.data.title })),
];
export const procurement = 'A tender or G-Cloud question';

export function conversation(pathname: string) {
  const path = pathname.replace(/\/$/, '');
  if (path === '/contact') return '#enquiry';
  const product = products.find(p => path === '/store/' + p.id);
  const subject = product ? 'Amplified ' + product.data.name
    : path === '/public-sector' ? procurement
    : engagements.find(e => path === '/how-we-work/' + e.id)?.data.name
      || stories.find(s => s.path === path)?.title;
  return subject ? '/contact/?about=' + encodeURIComponent(subject) : '/contact/';
}
