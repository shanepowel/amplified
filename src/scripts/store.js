// The stage, the shortlist and the problem finder. The list lives in the visitor's own browser.
const KEY = 'amplified-shortlist';
const still = matchMedia('(prefers-reduced-motion: reduce)');
export function startStore(on) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const names = {}; $$('[data-add]').forEach((b) => (names[b.dataset.add] = b.dataset.name)); const known = Object.keys(names);
  const page = $('[data-compare]'), url = new URL(location.href), given = page && url.searchParams.get('p');
  const tidy = (a) => known.length === 1 ? [...new Set(a)] : known.filter((x) => a.includes(x)); // store order
  const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []; } catch { return mem; } };
  let mem = [], list = given ? tidy(given.split(',')) : tidy(read()), shared = !!given;
  const say = (t) => { const s = $('[data-said]'); if (s) s.textContent = t; };
  const save = () => { mem = list; if (shared) url.searchParams.set('p', list.join(',')), history.replaceState(null, '', url); else try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private window: the list lasts as long as the page */ } };
  const listing = (a) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;

  const draw = () => {
    const has = (x) => list.includes(x), n = list.length;
    $$('[data-add]').forEach((b) => { const yes = has(b.dataset.add); b.setAttribute('aria-pressed', String(yes)); const w = $('[data-word]', b); if (w) w.textContent = yes ? 'On your shortlist' : 'Add to shortlist'; });
    const bar = $('[data-bar]'); if (bar) { bar.hidden = !n; $('[data-n]', bar).textContent = n; $('[data-nw]', bar).textContent = n === 1 ? 'product' : 'products'; $$('[data-in]', bar).forEach((e) => (e.hidden = !has(e.dataset.in))); }
    $$('[data-addall]').forEach((b) => { b.dataset.was ??= b.textContent; b.textContent = b.dataset.addall.split(' ').every(has) ? 'On your shortlist' : b.dataset.was; });
    if (!page) return;
    $$('[data-col]', page).forEach((e) => (e.hidden = !has(e.dataset.col))); page.style.setProperty('--n', n || 1); $('table', page).style.minWidth = n > 2 ? `${184 + n * 210}px` : '';
    $$('[data-full]', page).forEach((e) => (e.hidden = !n)); $('[data-none]', page).hidden = !!n; $('[data-shared]', page).hidden = !shared; $('[data-more]', page).textContent = n ? 'Add another' : 'Choose your products';
    $('[data-workspace]', page).href = '/workspace/?p=' + encodeURIComponent(list.join(','));
    $('[data-ask]', page).href = `/contact/?about=${encodeURIComponent('My shortlist')}&products=${list.join(',')}`;
  };
  const set = (next, words) => { list = tidy(next); save(); draw(); say(words); };
  const toggle = (id, name) => { const was = list.includes(id); set(was ? list.filter((x) => x !== id) : [...list, id], `${name} ${was ? 'removed from' : 'added to'} your shortlist. ${list.length + (was ? -1 : 1)} on it.`); };

  $$('[data-add]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.add, b.dataset.name), on));
  $$('[data-addall]').forEach((b) => b.addEventListener('click', () => { const ids = b.dataset.addall.split(' '), all = ids.every((x) => list.includes(x)); set(all ? list.filter((x) => !ids.includes(x)) : [...list, ...ids], `${listing(ids.map((x) => names[x]))} ${all ? 'removed from' : 'added to'} your shortlist.`); }, on));
  $('[data-clear]')?.addEventListener('click', () => { set([], 'Your shortlist is empty.'); $('#main').focus({ preventScroll: true }); }, on);
  addEventListener('storage', (e) => { if (e.key === KEY && !shared) { list = tidy(read()); draw(); } }, on);
  addEventListener('pageshow', (e) => { if (e.persisted && !shared) { list = tidy(read()); draw(); } }, on);

  if (page) {
    $$('[data-remove]', page).forEach((b) => b.addEventListener('click', () => { toggle(b.dataset.remove, names[b.dataset.remove]); ($$('[data-remove]', page).find((x) => x.offsetParent) || $('.gs button', page)).focus(); }, on));
    $('[data-link]', page).addEventListener('click', async (e) => { const b = e.currentTarget, l = `${location.origin}/store/shortlist/?p=${list.join(',')}`; try { await navigator.clipboard.writeText(l); b.textContent = 'Link copied'; say('Link copied'); setTimeout(() => (b.textContent = 'Copy a link to share'), 2200); } catch { prompt2(b, l); } }, on);
    $('[data-print]', page).addEventListener('click', () => print(), on);
  }
  // If the browser won't let us copy, show the link to copy by hand
  function prompt2(b, l) { const i = Object.assign(document.createElement('input'), { value: l, readOnly: true, className: 'lk' }); i.setAttribute('aria-label', 'Link to this shortlist'); b.replaceWith(i); i.select(); }

  // Tabs. Click, or use the arrow keys, Home and End.
  const tabs = (row, done = () => {}) => {
    const t = $$('[role=tab]', row), go = (b, focus) => { t.forEach((x) => { const yes = x === b; x.setAttribute('aria-selected', String(yes)); x.tabIndex = yes ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !yes; }); if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.offsetLeft - 20, behavior: still.matches ? 'auto' : 'smooth' }); if (focus) b.focus({ preventScroll: true }); done(b); };
    t.forEach((x, i) => { x.addEventListener('click', () => go(x), on); x.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = k ? (i + k + t.length) % t.length : e.key === 'Home' ? 0 : e.key === 'End' ? t.length - 1 : -1; if (n >= 0) { e.preventDefault(); go(t[n], true); } }, on); });
    return go;
  };
  // The stage: a shelf, then a product. The address follows, so any product can be linked to, such as /store/#jobs
  const stage = $('[data-stage]');
  if (stage) {
    let quiet = true; const mark = (id) => { if (!quiet) history.replaceState(null, '', `${location.pathname}${location.search}#${id}`); };
    const warm = (id) => $$(`#${id} .ob img`).forEach((i) => (i.loading = 'eager')); // about 12 KB a picture
    const shelf = tabs($('.shelves', stage), (b) => { warm(b.dataset.shelf); mark(b.dataset.shelf); });
    const pick = {}; $$('.rail [role=tablist]', stage).forEach((r) => { const go = tabs(r, (b) => mark(b.dataset.prod)); $$('[data-prod]', r).forEach((b) => (pick[b.dataset.prod] = () => { shelf($(`[data-shelf="${b.closest('.shelf').id}"]`, stage)); go(b); })); });
    const open = () => { const id = location.hash.slice(1), b = $$('[data-shelf]', stage).find((x) => x.dataset.shelf === id); quiet = true; if (b) shelf(b); else if (pick[id]) { pick[id](); stage.scrollIntoView({ block: 'center' }); } quiet = false; };
    addEventListener('hashchange', open, on); open();
    const look = $$('[data-look]', stage); look.forEach((b) => b.addEventListener('click', () => { const yes = stage.toggleAttribute('data-inside'); look.forEach((x) => { x.setAttribute('aria-pressed', String(yes)); x.textContent = yes ? 'View model' : 'View screen'; }); if (yes && matchMedia('(max-width:860px)').matches) $('.in', b.closest('.one')).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); }, on));
    (window.requestIdleCallback || setTimeout)(() => warm($('.shelf:not([hidden])', stage)?.id || 'build'));
  }
  // Start from the problem. Old links such as /store/?for=on-site still open on the right answer.
  const start = $('[data-start]');
  if (start) {
    let quiet = true; const go = tabs($('[role=tablist]', start), (b) => { if (quiet) return; const u = new URL(location.href); u.searchParams.set('for', b.dataset.need); u.hash = ''; history.replaceState(null, '', u); });
    const first = $$('[data-need]', start).find((x) => x.dataset.need === new URL(location.href).searchParams.get('for')); if (first) { go(first); start.scrollIntoView(); } quiet = false;
  }
  draw(); page?.setAttribute('data-ready', '');
}
