// One small script for the whole site. start() can run again if a page is swapped in without a reload.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let clean = [];
export function start() {
  clean.forEach((f) => f()); clean = [];
  const stop = new AbortController(), on = { signal: stop.signal }; clean.push(() => stop.abort());
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header: stays put, and turns white once the page moves
  const hd = $('[data-header]'), hero = $('[data-hero]');
  const bar = () => hd.toggleAttribute('data-solid', scrollY > 24);
  addEventListener('scroll', bar, { ...on, passive: true }); bar();
  // Header menus: click or keyboard opens them; a mouse resting on the word does too
  const tabs = $$('[data-panel]', hd); let wait, open = null;
  const show = (b) => {
    if (b === open) return; hd.toggleAttribute('data-swap', !!(b && open)); open = b; hd.toggleAttribute('data-open', !!b);
    tabs.forEach((t) => { const p = document.getElementById(t.dataset.panel), yes = t === b; t.setAttribute('aria-expanded', String(yes)); p.toggleAttribute('data-on', yes); p.inert = !yes; });
  };
  const soon = (f, ms) => { clearTimeout(wait); wait = setTimeout(f, ms); }; let pinned = false; // a menu opened by click or key stays until it is dismissed; one opened by hover closes when the mouse leaves
  tabs.forEach((t) => {
    t.addEventListener('click', () => { clearTimeout(wait); const shut = open === t && pinned; pinned = !shut; show(shut ? null : t); }, on);
    t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') soon(() => { pinned = false; show(t); }, open ? 60 : 130); }, on);
  });
  $$('.logo, .desk > ul > li > a', hd).forEach((a) => a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && open) soon(() => pinned || show(null), 160); }, on));
  hd.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') soon(() => pinned || show(null), 220); }, on);
  hd.addEventListener('pointerenter', () => { if (open) clearTimeout(wait); }, on);
  $$('[data-pane]', hd).forEach((p) => p.addEventListener('pointerenter', () => clearTimeout(wait), on));
  $('[data-scrim]', hd).addEventListener('pointerenter', () => soon(() => pinned || show(null), 160), on);
  $('[data-scrim]', hd).addEventListener('click', () => show(null), on);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { const b = open; if (hd.contains(document.activeElement)) b.focus(); show(null); } }, on);
  hd.addEventListener('focusout', (e) => { if (open && e.relatedTarget && !hd.contains(e.relatedTarget)) show(null); }, on);
  // Shelf panes, in the menu and on the home page: the object and the line follow whichever product you are on
  $$('[data-shelfpane]').forEach((pane) => {
    const pic = $('[data-peek-img]', pane), line = $('[data-peek-line]', pane), src = (id) => `/media/s-${id}${'big' in pic.dataset ? '' : '-400'}.webp`; let ready = false, want;
    const wake = () => { if (ready) return; ready = true; $$('[data-peek]', pane).forEach((a) => { new Image().src = src(a.dataset.peek); }); }; // about 5 KB each, fetched once someone shows interest
    pane.addEventListener('pointerenter', wake, on);
    $$('[data-peek]', pane).forEach((a) => ['pointerenter', 'focus'].forEach((ev) => a.addEventListener(ev, async () => { wake(); want = a; const n = new Image(); n.src = src(a.dataset.peek); await n.decode().catch(() => {}); if (want !== a) return; pic.src = n.src; line.textContent = a.dataset.line; }, on)));
  });

  // Search: by name, by problem or by the words people actually use. Opens with / or Ctrl K
  const find = $('#find'), q = $('#fq'), out = $('#fr'); let all = null, hits = [], sel = 0;
  const draw = () => {
    const words = q.value.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !/^(the|and|our|we|is|to|of|in|for|my|it|are|do|how|what|who|can|with|on)$/.test(x));
    hits = !words.length ? all.filter((r) => ['Service', 'Buying'].includes(r.k) || ['control', 'jobs', 'answers'].includes(r.i))
      : all.map((r) => { let n = 0; for (const x of words) { const st = x.length > 4 ? x.replace(/(ing|ed|es|s)$/, '') : x, T = r.t.toLowerCase(), D = r.d.toLowerCase(), W = ` ${r.w.toLowerCase()}`; n += T.includes(st) ? 8 : D.includes(st) ? 4 : W.includes(' ' + st) ? 2 : -0.8; } return [n + (r.k === 'Product' ? 0.6 : r.k === 'Article' ? -1 : 0), r]; }).filter((x) => x[0] > 0.6).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 7);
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
    let end; const flat = () => { hero.dataset.still = ''; $$('source', hero).forEach((s) => (s.srcset = s.srcset.replace('hero0', 'hero'))); $$('.poster', hero).forEach((i) => (i.src = i.getAttribute('src').replace('hero0', 'hero'))); };
    if (still.matches) flat();
    else import('./hero.js').then((m) => m.startHero(hero)).then((f) => { if (stop.signal.aborted) f(); else end = f; }).catch((e) => { console.info('3D view unavailable, showing stills.', e.message); flat(); });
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
    $$('[data-bill]', r).forEach((b) => b.addEventListener('click', () => { const li = b.closest('li'), i = rows.indexOf($('[data-row]', li)); sum += +b.dataset.bill; $('[data-sum]', r).textContent = '£' + sum.toLocaleString('en-GB'); li.classList.replace('late', 'done'); $('.ov', li).textContent = 'Invoice ready'; b.replaceWith(Object.assign(document.createElement('p'), { textContent: 'Invoice ready to send.', className: 'ok' })); const n = rows.find((x) => x.closest('.late')); rows[i].setAttribute('aria-expanded', 'false'); (n || rows[i]).focus({ preventScroll: true }); if (n) n.setAttribute('aria-expanded', 'true'); }, on));
  });

  // Answers: choose a question
  $$('[data-answers]').forEach((r) => { const q = $$('[data-q]', r), a = $$('[data-a]', r); q.forEach((b, i) => b.addEventListener('click', () => { q.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j))); a.forEach((x, j) => (x.hidden = i !== j)); }, on)); });

  // The Control record
  $$('[data-record]').forEach((r) => {
    let i = 5, timer; const set = (k) => { i = k; r.dataset.step = k; $$('[data-step]', r).forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); $$('[data-from]', r).forEach((e) => (e.hidden = k < +e.dataset.from)); $$('[data-until]', r).forEach((e) => (e.hidden = k >= +e.dataset.until)); };
    const halt = () => clearInterval(timer);
    $$('[data-step]', r).forEach((b, j) => b.addEventListener('click', () => { halt(); set(j); }, on));
    if (still.matches) set(5);
    else { set(0); const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); timer = setInterval(() => (i < 5 ? set(i + 1) : halt()), 1700); }, { threshold: 0.45 }); io.observe(r); clean.push(() => { io.disconnect(); halt(); }); }
  });

  // Is this you?
  $$('[data-checks]').forEach((r) => { const out = $('output', r), say = JSON.parse(r.dataset.checks); r.addEventListener('change', () => (out.textContent = say[$$('input:checked', r).length]), on); });

  // Contact: the form writes the email, the person sends it
  $$('[data-contact]').forEach((r) => {
    const form = $('form', r), mail = r.dataset.contact, pick = new URLSearchParams(location.search).get('about'); if (pick) { const o = $$('option', form).find((x) => x.value === pick); if (o) o.selected = true; }
    const picked = (new URLSearchParams(location.search).get('products') || '').split(',').map((x) => $(`option[data-id="${CSS.escape(x)}"]`, form)?.value).filter(Boolean); // from the shortlist page
    if (picked.length) $('textarea', form).value = `We’re interested in ${picked.length > 1 ? `${picked.slice(0, -1).join(', ')} and ${picked.at(-1)}` : picked[0]}.\n\n`;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      // Errors the GOV.UK way: a summary at the top that links to each field, and the message beside the field
      const need = $$('[data-need]', form), bad = need.filter((x) => !x.value.trim()), sum = $('[data-errors]', r); need.forEach((x) => { const b = bad.includes(x); $(`#${x.id}-e`, form).hidden = !b; x.setAttribute('aria-invalid', String(b)); });
      sum.hidden = !bad.length; if (bad.length) { $('ul', sum).replaceChildren(...bad.map((x) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = `#${x.id}`; a.textContent = x.dataset.need; a.addEventListener('click', (ev) => { ev.preventDefault(); x.focus(); }); li.append(a); return li; })); sum.focus(); return; }
      const d = new FormData(form), g = (k) => (d.get(k) || '').toString().trim();
      const body = [g('message'), '', g('name'), g('organisation'), g('route') && `Buying route: ${g('route')}`].filter((x, i) => x || i === 1).join('\n');
      location.href = `mailto:${mail}?subject=${encodeURIComponent(g('about') || 'Hello from the website')}&body=${encodeURIComponent(body)}`; $('[data-sent]', r).hidden = false;
    }, on);
    $('[data-copy]', r).addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(mail); b.textContent = 'Copied'; } catch { b.textContent = mail; } setTimeout(() => (b.textContent = 'Copy the address'), 2200); }, on);
  });
}
start();
window.amplified = { start };
