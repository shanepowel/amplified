import { demoKey as key, readLocal as read } from './demo-state';
// This adapter owns only the preview state. Never read identity or production workspace data.
export function startWorkspace(amounts: number[]) {
  const el = (id:string) => document.getElementById(id)!;
  const all = (selector:string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
  const text = (id:string, s:string|number) => el(id).textContent = String(s);
  const money = (n:number) => '£' + n.toLocaleString('en-GB');
  const data = read(key);
  const valid = (items:unknown, max:number) => new Set<number>(Array.isArray(items) ? items.filter(i=>Number.isInteger(i)&&i>=0&&i<max) : []);
  const bills = valid(data?.bills, amounts.length);
  const questions = valid(data?.questions, all('[data-question]').length);
  let decision = ['approved','revision'].includes(data?.decision) ? data.decision : '';
  const url = new URL(location.href);
  const pages = all('[data-page]');
  const page = pages.find(p=>p.dataset.page===url.searchParams.get('product')) || pages[0];
  const talk = document.querySelector<HTMLAnchorElement>('[data-talk]');
  if (talk) talk.href = page.querySelector<HTMLAnchorElement>('[data-product-talk]')?.href || '/contact/';
  const id = page.dataset.page!;
  const label = page.dataset.name || 'Overview';
  const ids = pages.slice(1).map(p=>p.dataset.page!);
  const incoming = url.searchParams.get('p')?.split(',');
  const local = read('amplified-shortlist');
  const list = ids.filter(i=>(incoming || (Array.isArray(local) ? local : [])).includes(i));
  if(incoming) {
    url.searchParams.set('p',list.join(','));
    all('a[href^="?product="],nav a[href="/workspace/"]').forEach(a=>{
      const dest = new URL(a.getAttribute('href')!,url);
      dest.searchParams.set('p',list.join(','));
      a.setAttribute('href',dest.pathname+dest.search+dest.hash);
    });
  }
  el('saved').hidden = !list.length;
  all('[data-saved]').forEach(a=>a.hidden=!list.includes(a.dataset.saved!));
  pages.forEach(p=>p.hidden=p!==page);
  all('[data-route]').forEach(a=>{
    const current = a.dataset.route===id;
    if(current) a.setAttribute('aria-current','page');
    if(current||list.includes(a.dataset.route!)) a.hidden=false;
    if(current && matchMedia('(max-width:1050px)').matches) {
      const nav=a.parentElement!;
      nav.scrollLeft=Math.max(0,a.offsetLeft-nav.clientWidth+a.offsetWidth);
    }
  });
  document.title=label+' | Amplified workspace preview';
  text('current',label);
  let filter = 'All';
  function render() {
    const prepared = amounts.reduce((total,price,i)=>total+(bills.has(i)?price:0),0);
    text('prepared',money(prepared));
    text('unbilled',money(amounts.reduce((a,b)=>a+b,0)-prepared));
    text('reviews',decision?0:1);
    text('explored',questions.size);
    const approved=decision==='approved';
    text('decision',approved?'Approved in demo':decision?'Revision requested':'Awaiting your review');
    text('result',approved?'Sample approval recorded. Both reviews are complete.':decision?'The sample change is back with delivery for revision.':'');
    text('approve',decision?'Change to approved':'Approve sample change');
    el('approve').hidden=approved;
    el('revise').hidden=decision==='revision';
    all('[data-invoice]').forEach((b,i)=>{
      const done=bills.has(i);
      b.textContent=done?'Discard draft':'Prepare invoice';
      const state=b.closest('details')!.querySelector<HTMLElement>('[data-state]')!;
      state.dataset.original ||= state.textContent!;
      state.textContent=done?'Draft ready':state.dataset.original;
    });
    let visible=0, open=0;
    all('[data-task]').forEach(a=>{
      const name=a.dataset.task!;
      const state = name==='control' ? approved?'Approved':decision?'Revision requested':''
        : name==='answers' ? questions.has(0)?'Reviewed':''
        : bills.has(Number(name.slice(3)))?'Draft ready':'';
      const tag=a.querySelector('b')!;
      tag.dataset.original ||= tag.textContent!;
      tag.textContent=state||tag.dataset.original;
      a.classList.toggle('done',!!state);
      if(!state) open++;
      a.hidden=filter!=='All' && (filter==='Open'?!!state:!state);
      if(!a.hidden) visible++;
    });
    text('summary',open ? open+' open '+(open===1?'task':'tasks')+' across your workspace.' : 'All sample tasks reviewed.');
    el('empty').hidden=!!visible;
  }
  function save(){
    try {localStorage.setItem(key,JSON.stringify({decision,bills:[...bills],questions:[...questions]}))}
    catch {text('notice','Browser storage unavailable. Changes last until you leave this page.')}
    render();
  }
  el('approve').onclick=()=>{decision='approved';save()};
  el('revise').onclick=()=>{decision='revision';save()};
  all('[data-invoice]').forEach((b,i)=>b.onclick=()=>{if(bills.has(i))bills.delete(i);else bills.add(i);save()});
  const prompts=all('[data-question]');
  prompts.forEach((b,i)=>b.onclick=()=>{
    el('prompt').hidden=true;
    prompts.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    all('[data-answer]').forEach((a,j)=>a.hidden=i!==j);
    questions.add(i);save();
  });
  all('[data-filter]').forEach(b=>b.onclick=()=>{
    filter=b.dataset.filter!;
    all('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    render();
  });
  const dialog=(name:string)=>el(name) as HTMLDialogElement;
  const search=el('search') as HTMLInputElement;
  function find(){
    const term=search.value.trim().toLowerCase();
    const choices=all('[data-choice]');
    choices.forEach(a=>a.hidden=!a.textContent!.toLowerCase().includes(term));
    all('#catalogue section').forEach(s=>s.hidden=!s.querySelector('a:not([hidden])'));
    el('none').hidden=choices.some(a=>!a.hidden);
  }
  search.oninput=find;
  el('switch').onclick=()=>{search.value='';find();dialog('catalogue').showModal();search.focus()};
  el('reset').onclick=()=>dialog('confirm').showModal();
  el('clear').onclick=()=>{
    bills.clear();questions.clear();decision='';save();
    location.replace(url.pathname+url.search);
  };
  render();
  const target=document.getElementById(url.hash.slice(1));
  if(!target && id==='answers' && questions.size) prompts[[...questions].at(-1)!].click();
  if(target && page.contains(target)){
    if(target instanceof HTMLDetailsElement)target.open=true;
    if(prompts.includes(target))target.click();
  }
  document.body.dataset.ready='';
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
