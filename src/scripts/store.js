// The shortlist, and the "which sounds like you?" finder. The list lives in the visitor's own browser.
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

  // Which of these sounds like you?
  const told = $('[data-told]'), wall = $('[data-wall]');
  if (told) {
    const picks = $$('[data-need]'); let now = null;
    const show = (id) => {
      now = id; const b = picks.find((x) => x.dataset.need === id), ids = b ? b.dataset.for.split(' ') : null;
      picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); told.hidden = !b; $$('[data-answer]', told).forEach((a) => (a.hidden = a.dataset.answer !== id));
      $$('[data-item]', wall).forEach((li) => li.toggleAttribute('data-off', !!ids && !ids.includes(li.dataset.item)));
      $$('[data-shelf]', wall).forEach((s) => s.toggleAttribute('data-shut', !!ids && !$$('[data-item]:not([data-off])', s).length));
    };
    const go = (id) => { const u = new URL(location.href); id ? u.searchParams.set('for', id) : u.searchParams.delete('for'); history.replaceState(null, '', u); if (document.startViewTransition && !still.matches) document.startViewTransition(() => show(id)); else show(id); };
    picks.forEach((b) => b.addEventListener('click', () => { go(now === b.dataset.need ? null : b.dataset.need); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }, on));
    $$('[data-all]', told).forEach((b) => b.addEventListener('click', () => { const p = picks.find((x) => x.dataset.need === now); go(null); p?.focus({ preventScroll: true }); }, on));
    const first = new URL(location.href).searchParams.get('for'); if (picks.some((x) => x.dataset.need === first)) show(first);
  }
  draw();
}
