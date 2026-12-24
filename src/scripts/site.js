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
    form.addEventListener('submit', (e) => {
      e.preventDefault(); const d = new FormData(form), g = (k) => (d.get(k) || '').toString().trim();
      const body = [g('message'), '', g('name'), g('organisation'), g('route') && `Buying route: ${g('route')}`].filter((x, i) => x || i === 1).join('\n');
      location.href = `mailto:${mail}?subject=${encodeURIComponent(g('about') || 'Hello from the website')}&body=${encodeURIComponent(body)}`; $('[data-sent]', r).hidden = false;
    }, on);
    $('[data-copy]', r).addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(mail); b.textContent = 'Copied'; } catch { b.textContent = mail; } setTimeout(() => (b.textContent = 'Copy the address'), 2200); }, on);
  });
}
start();
window.amplified = { start };
