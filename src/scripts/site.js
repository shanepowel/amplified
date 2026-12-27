import { demoKey, readLocal, rememberExample } from './demo-state';
// One small script for the whole site. start() can run again if a page is swapped in without a reload.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let clean = [];
export function start() {
  clean.forEach((f) => f()); clean = [];
  const stop = new AbortController(), on = { signal: stop.signal }; clean.push(() => stop.abort());
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header: steps out of the way going down the page, and comes straight back going up
  const hd = $('[data-header]'), hero = $('[data-hero]'); let lastY = scrollY;
  const bar = () => { const y = Math.max(0, scrollY), d = y - lastY; if (Math.abs(d) < 8) return; lastY = y; hd.toggleAttribute('data-away', d > 0 && y > 320 && !open); };
  addEventListener('scroll', bar, { ...on, passive: true });
  // The logo's two corners close around the word you point at, then return to the page you are on
  const row = $('[data-links]', hd), cn = $('[data-corners]', hd), words = $$(':scope > li > :is(a,button)', row);
  const frame = (w) => { cn.toggleAttribute('data-on', !!w); if (w) { cn.style.setProperty('--a', `${w.offsetLeft + 2}px`); cn.style.setProperty('--b', `${w.offsetLeft + w.offsetWidth - 13}px`); } };
  const home = () => frame(tabs.find((t) => t === open) || words.find((w) => w.matches('[aria-current],.on')));
  // Header menus: click or keyboard opens them; a mouse resting on the word does too
  const tabs = $$('[data-panel]', hd), tray = $('[data-tray]', hd); let wait, open = null;
  const show = (b) => {
    if (b === open) return; hd.toggleAttribute('data-swap', !!(b && open)); open = b; hd.toggleAttribute('data-open', !!b);
    tabs.forEach((t) => { const p = document.getElementById(t.dataset.panel), yes = t === b; t.setAttribute('aria-expanded', String(yes)); p.toggleAttribute('data-on', yes); p.inert = !yes; if (yes) { tray.style.setProperty('--full', `${p.offsetHeight}px`); tray.style.setProperty('--open', `${p.offsetHeight}px`); } });
    if (!b) tray.style.setProperty('--open', '0px'); home();
  };
  const soon = (f, ms) => { clearTimeout(wait); wait = setTimeout(f, ms); }; let pinned = false; // a menu opened by click or key stays until it is dismissed; one opened by hover closes when the mouse leaves
  tabs.forEach((t) => {
    t.addEventListener('click', () => { clearTimeout(wait); const shut = open === t && pinned; pinned = !shut; show(shut ? null : t); }, on);
    t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') soon(() => { pinned = false; show(t); }, open ? 60 : 130); }, on);
  });
  $$('.logo, .l > li > a, .find, .talk', hd).forEach((a) => a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && open) soon(() => pinned || show(null), 160); }, on));
  hd.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') soon(() => pinned || show(null), 220); }, on);
  hd.addEventListener('pointerenter', () => { if (open) clearTimeout(wait); }, on);
  $$('[data-pane]', hd).forEach((p) => p.addEventListener('pointerenter', () => clearTimeout(wait), on));
  $('[data-scrim]', hd).addEventListener('pointerenter', () => soon(() => pinned || show(null), 160), on);
  $('[data-scrim]', hd).addEventListener('click', () => show(null), on);
  // The menus sit after the links in the page, so Tab is led from the word into its menu, and out again to the next word
  hd.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !open) return; const now = document.activeElement, links = $$('a,button', document.getElementById(open.dataset.panel)), t = open, next = words[words.indexOf(t) + 1];
    const to = now === t && !e.shiftKey ? links[0] : now === links[0] && e.shiftKey ? t : now === links.at(-1) && !e.shiftKey ? next : null;
    if (to) { e.preventDefault(); if (to === next) show(null); to.focus(); }
  }, on);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { const b = open; if (hd.contains(document.activeElement)) b.focus(); show(null); } }, on);
  hd.addEventListener('focusout', (e) => { if (open && e.relatedTarget && !hd.contains(e.relatedTarget)) show(null); }, on);
  words.forEach((w) => ['pointerenter', 'focus'].forEach((ev) => w.addEventListener(ev, () => frame(w), on))); row.addEventListener('pointerleave', home, on); row.addEventListener('focusout', home, on); home(); document.fonts?.ready.then(home);
  // Shelf panes, in the menu and on the home page: the object follows whichever product you are on
  $$('[data-shelfpane]').forEach((pane) => {
    const pic = $('[data-peek-img]', pane), src = (id) => `/media/s-${id}${'big' in pic.dataset ? '' : '-400'}.webp`; let ready = false, want;
    if ('big' in pic.dataset) pane.addEventListener('click', (e) => { const id = e.target.closest('[data-peek]')?.dataset.peek; if (id && src(id) === pic.getAttribute('src')) pic.style.viewTransitionName = `p-${id}`; }, on); // it travels to the product's own page
    const wake = () => { if (ready) return; ready = true; $$('[data-peek]', pane).forEach((a) => { new Image().src = src(a.dataset.peek); }); }; // about 5 KB each, fetched once someone shows interest
    pane.addEventListener('pointerenter', wake, on);
    $$('[data-peek]', pane).forEach((a) => ['pointerenter', 'focus'].forEach((ev) => a.addEventListener(ev, async () => { wake(); want = a; const n = new Image(); n.src = src(a.dataset.peek); await n.decode().catch(() => {}); if (want !== a) return; pic.src = n.src; }, on)));
  });

  // Search: by name, by problem or by the words people actually use. Opens with / or Ctrl K
  const find = $('#find'), q = $('#fq'), out = $('#fr'); let all = null, hits = [], sel = 0;
  const draw = () => {
    const words = q.value.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !/^(the|and|our|we|is|to|of|in|for|my|it|are|do|how|what|who|can|with|on)$/.test(x));
    hits = !words.length ? all.filter((r) => ['Service', 'Buying'].includes(r.k) || ['control', 'jobs', 'answers'].includes(r.i))
      : all.map((r) => { let n = 0; for (const x of words) { const st = x.length > 4 ? x.replace(/(ing|ed|es|s)$/, '') : x, T = r.t.toLowerCase(), D = r.d.toLowerCase(), W = ` ${r.w.toLowerCase()}`; n += T.includes(st) ? 8 : D.includes(st) ? 4 : W.includes(' ' + st) ? 2 : -0.8; } return [n + (r.k === 'Product' ? 2.6 : r.k === 'Article' ? -1 : 0), r]; }).filter((x) => x[0] > (x[1].k === 'Product' ? 2.6 : 0.6)).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 7);
    sel = 0; out.replaceChildren(...hits.map((r, i) => { const li = document.createElement('li'), a = document.createElement('a'), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }; li.id = `f${i}`; li.setAttribute('role', 'option'); a.href = r.h; a.tabIndex = -1; const im = el('img', r.i ? '' : 'sy'); im.src = r.i ? `/media/g-${r.i}-450.webp` : '/brand/mark-coral-purple.svg'; im.alt = ''; a.append(im, el('b', '', r.t), el('span', 'd', r.d), el('span', 'k', r.k)); li.append(a); li.addEventListener('pointermove', () => { if (sel !== i) { sel = i; mark(); } }); return li; }));
    if (!hits.length) out.append(Object.assign(document.createElement('li'), { className: 'none', textContent: 'Nothing matches that. Try one word, such as invoices, audit or helpdesk.' }));
    $('[data-count]', find).textContent = hits.length ? `${hits.length} results` : 'No results'; mark();
  };
  const mark = () => { [...out.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === sel))); if (hits.length) q.setAttribute('aria-activedescendant', `f${sel}`); else q.removeAttribute('aria-activedescendant'); };
  const seek = async () => { show(null); find.showModal(); q.value = ''; q.focus(); try { all ??= await fetch('/find.json').then((r) => r.json()); draw(); } catch { out.textContent = ''; } };
  $$('[data-find]').forEach((b) => b.addEventListener('click', seek, on));
  q.addEventListener('input', () => all && draw(), on);
  q.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; mark(); out.children[sel].scrollIntoView({ block: 'nearest' }); } } else if (e.key === 'Enter') { e.preventDefault(); if (hits[sel]) { find.close(); location.href = hits[sel].h; } } }, on);
  find.addEventListener('click', (e) => { if (e.target === find || e.target.closest('a')) find.close(); }, on);
  addEventListener('keydown', (e) => { if ((e.key === '/' && !e.target.closest('input,textarea,select')) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); if (!find.open) seek(); } }, on);

  const menu = $('#menu');
  $('[data-menu]').addEventListener('click', (e) => { menu.showModal(); e.currentTarget.setAttribute('aria-expanded', 'true'); }, on);
  menu.addEventListener('close', () => $('[data-menu]').setAttribute('aria-expanded', 'false'), on);
  menu.addEventListener('click', (e) => { if (e.target.closest('a,[data-close]')) menu.close(); }, on);

  if (hero) {
    let end; const flat = () => { hero.dataset.still = ''; $$('source', hero).forEach((s) => (s.srcset = s.srcset.replace('/first-', '/risen-'))); $$('.poster', hero).forEach((i) => (i.src = i.getAttribute('src').replace('/first-', '/risen-'))); };
    if (still.matches) flat();
    else (import.meta.env.PUBLIC_FILM ? import('../film/hero.js') : import('./opening.js')).then((m) => m.startHero(hero)).then((f) => { if (stop.signal.aborted) f(); else end = f; }).catch((e) => { console.info('3D view unavailable, showing stills.', e.message); flat(); });
    clean.push(() => end?.());
  }

  // Tabs: arrow keys move, as people expect
  $$('[data-tabs]').forEach((r) => {
    const t = $$('[role=tab]', r), go = (i, focus) => { t.forEach((x, j) => { const yes = i === j; x.setAttribute('aria-selected', String(yes)); x.tabIndex = yes ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !yes; }); if (focus) t[i].focus(); };
    t.forEach((x, i) => { x.addEventListener('click', () => go(i), on); x.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; const n = k ? (i + k + t.length) % t.length : e.key === 'Home' ? 0 : e.key === 'End' ? t.length - 1 : -1; if (n >= 0) { e.preventDefault(); go(n, true); } }, on); });
  });

  if ($('[data-store],[data-compare]')) import('./store.js').then((m) => stop.signal.aborted || m.startStore(on));

  if ($('[data-film],[data-ask],[data-board]')) import('./work.js').then((m) => { if (stop.signal.aborted) return; m.films(on, clean); m.ask(on, clean); m.board(on, clean); });

  // Jobs: open a late hire and bill it
  $$('[data-jobs]').forEach((r) => {
    const rows = $$('[data-row]', r); let sum = 0;
    rows.forEach((b) => b.addEventListener('click', () => { const was = b.getAttribute('aria-expanded') === 'true'; rows.forEach((x) => x.setAttribute('aria-expanded', String(x === b && !was))); }, on));
    const previous=readLocal(demoKey)?.bills;
    $$('[data-bill]',r).forEach((button,i)=>{
      const prepare = (interactive) => {
        const li=button.closest('li');
        sum+=Number(button.dataset.bill);
        $('[data-sum]',r).textContent='£'+sum.toLocaleString('en-GB');
        li.classList.replace('late','done');
        $('.ov',li).textContent='Draft ready';
        button.replaceWith(Object.assign(document.createElement('p'),{textContent:'Draft saved in the sample workspace.',className:'ok'}));
        if(!interactive) return;
        rememberExample('bills',i);
        const next=rows.find(x=>x.closest('.late'));
        rows[i].setAttribute('aria-expanded','false');
        (next||rows[i]).focus({preventScroll:true});
        if(next) next.setAttribute('aria-expanded','true');
      };
      if(Array.isArray(previous)&&previous.includes(i)) prepare(false);
      else button.addEventListener('click',()=>prepare(true),on);
    });
  });

  // Answers: choose a question
  $$('[data-answers]').forEach((r) => { const q = $$('[data-q]', r), a = $$('[data-a]', r); q.forEach((b, i) => b.addEventListener('click', () => { rememberExample('questions',i); q.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j))); a.forEach((x, j) => (x.hidden = i !== j)); }, on)); });

  // The Control record
  $$('[data-record]').forEach((r) => {
    let i = 5, timer; const set = (k) => { i = k; r.dataset.step = k; $$('[data-step]', r).forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); $$('[data-from]', r).forEach((e) => (e.hidden = k < +e.dataset.from)); $$('[data-until]', r).forEach((e) => (e.hidden = k >= +e.dataset.until)); };
    const halt = () => clearInterval(timer);
    $$('[data-step]', r).forEach((b, j) => b.addEventListener('click', () => { halt(); set(j); }, on));
    if (still.matches) set(5);
    else { set(0); const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); timer = setInterval(() => (i < 5 ? set(i + 1) : halt()), 1700); }, { threshold: 0.45 }); io.observe(r); clean.push(() => { io.disconnect(); halt(); }); }
  });

  // Carry only checklist indices. Message text stays in the form.
  $$('[data-checks]').forEach((r) => {
    const link = $('[data-discuss]', r);
    const update = () => {
      const url = new URL(link.href);
      const selected = $$('input:checked', r).map(x => x.name.slice(1));
      if (selected.length) url.searchParams.set('topics', selected.join(','));
      else url.searchParams.delete('topics');
      link.href = url.href;
    };
    update();
    r.addEventListener('change', update, on);
  });

  $$('[data-contact]').forEach((r) => {
    const form = $('form', r), mail = r.dataset.contact, query = new URLSearchParams(location.search);
    const select = $('select', form), message = $('#message', form), hint = $('[data-prompt-text]', form);
    const initial = $$('option', form).find(o => o.value === query.get('about'));
    if (initial) { initial.hidden = false; initial.selected = true; }
    const topics = query.get('topics')?.split(',') || [];
    const checks = JSON.parse(initial?.dataset.topics || '[]').filter((_, i) => topics.includes(String(i)));
    const ids = query.get('products')?.split(',') || [];
    const picked = $$('option[data-id]', form).filter(o => ids.includes(o.dataset.id)).map(o => o.value);
    let generated = '';
    const draft = () => {
      const option = select.selectedOptions[0];
      hint.textContent = option.dataset.prompt || '';
      hint.hidden = !hint.textContent;
      const request = option.dataset.id && option === initial ? query.get('request') : '';
      const next = request === 'demo' ? 'I’d like to arrange a demonstration of ' + option.value + '.' :
        request === 'updates' ? 'Please let me know when ' + option.value + ' is available.' :
        option !== initial ? '' : checks.length ? 'I’d like to discuss the following.\n\n' + checks.join('\n') :
        picked.length && option.value === 'My shortlist' ? 'I’d like to explore ' + new Intl.ListFormat('en-GB').format(picked) + '.' : '';
      if (!message.value || message.value === generated) message.value = next;
      generated = next;
    };
    draft();
    select.addEventListener('change', draft, on);
    const notice = $('[data-sent]', r), fallback = $('[data-fallback]', r);
    const send = $('button[value=send]', form);
    let requestId, pending = false;
    form.addEventListener('input', () => {
      if (pending) return;
      notice.hidden = fallback.hidden = true;
      requestId = undefined;
      send.disabled = false;
      send.textContent = 'Send message';
    }, on);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (pending || (send.disabled && e.submitter?.value !== 'copy')) return;
      // Errors the GOV.UK way: a summary at the top that links to each field, and the message beside the field
      const need = $$('[data-need]', form), bad = need.filter(x => !x.value.trim() || (x.name === 'email' && (x.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.value.trim())))), sum = $('[data-errors]', r); need.forEach((x) => { const b = bad.includes(x); $(`#${x.id}-e`, form).hidden = !b; x.setAttribute('aria-invalid', String(b)); });
      sum.hidden = !bad.length; if (bad.length) { $('ul', sum).replaceChildren(...bad.map((x) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = `#${x.id}`; a.textContent = x.dataset.need; a.addEventListener('click', (ev) => { ev.preventDefault(); x.focus(); }); li.append(a); return li; })); sum.focus(); return; }
      const d = new FormData(form), g = (k) => (d.get(k) || '').toString().trim();
      const body = [g('message'), '', g('name'), g('email'), g('organisation')].join('\n').trim();
      const subject = g('about') || 'A first conversation';
      notice.hidden = false;
      fallback.hidden = true;
      if (e.submitter?.value === 'copy') {
        const copy = [subject, '', body].join('\n');
        try {
          await navigator.clipboard.writeText(copy);
          notice.textContent = 'Message copied. Send it to ' + mail + '.';
        } catch {
          notice.textContent = 'Select and copy the draft below, then email ' + mail + '.';
          fallback.hidden = false;
          fallback.value = copy;
          fallback.select();
        }
        return;
      }
      pending = true;
      requestId ||= crypto.randomUUID();
      const fields = [...form.elements].filter(x => !x.disabled);
      fields.forEach(x => { x.disabled = true; });
      form.setAttribute('aria-busy', 'true');
      send.textContent = 'Sending…';
      notice.textContent = '';
      let saved = false;
      try {
        const response = await fetch(form.action, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...Object.fromEntries(d), requestId }),
          signal: AbortSignal.timeout(22000)
        });
        if (response.status === 429) {
          notice.textContent = 'Please wait a minute before trying again. Your message is still here.';
          return;
        }
        const receipt = await response.json();
        if (!response.ok || !receipt.ok || !receipt.reference) throw new Error();
        saved = true;
        notice.textContent = 'Thank you. Your message is in the private preview inbox. Your reference is ' + receipt.reference + '.';
      } catch {
        notice.textContent = 'We couldn’t confirm receipt. Try again or copy your message and email ' + mail + '.';
      } finally {
        pending = false;
        fields.forEach(x => { x.disabled = false; });
        send.disabled = saved;
        send.textContent = saved ? 'Message received' : 'Try again';
        form.removeAttribute('aria-busy');
        notice.parentElement.focus();
      }
    }, on);
    $('[data-copy]', r).addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(mail); b.textContent = 'Copied'; } catch { b.textContent = mail; } setTimeout(() => (b.textContent = 'Copy the address'), 2200); }, on);
  });
}
start();
window.amplified = { start };

