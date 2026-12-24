// One small script for the whole site. start() can run again if a page is swapped in without a reload.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let clean = [];
export function start() {
  clean.forEach((f) => f()); clean = [];
  const stop = new AbortController(), on = { signal: stop.signal }; clean.push(() => stop.abort());
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header: hides on the way down, returns on the way up
  const hd = $('[data-header]'), hero = $('[data-hero]'); let y0 = scrollY;
  const bar = () => {
    const y = scrollY; hd.toggleAttribute('data-solid', y > 90);
    if (y < 90) hd.removeAttribute('data-hidden'); else if (Math.abs(y - y0) > 6 || !y0) hd.toggleAttribute('data-hidden', y > y0);
    y0 = y;
  };
  addEventListener('scroll', bar, { ...on, passive: true }); bar();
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

  // Questions
  $$('[data-asks]').forEach((r) => {
    const b = $$('[data-ask]', r), art = $$('[data-art]', r);
    b.forEach((x, i) => x.addEventListener('click', () => { const was = x.getAttribute('aria-expanded') === 'true' && innerWidth < 900; b.forEach((z, j) => z.setAttribute('aria-expanded', String(j === i && !was))); art.forEach((a, j) => a.toggleAttribute('data-on', j === i)); }, on));
  });

  // Sectors: the scene follows the scroll
  $$('[data-sectors]').forEach((r) => {
    const n = $$('[data-scene]', r).length, set = (i) => { if (+r.dataset.at === i) return; r.dataset.at = i; $$('[data-scene]', r).forEach((e, j) => e.toggleAttribute('data-on', j === i)); $$('[data-go]', r).forEach((e, j) => e.setAttribute('aria-current', String(j === i))); $$('[data-line]', r).forEach((e, j) => e.toggleAttribute('data-on', j === i)); };
    const span = () => r.offsetHeight - innerHeight, at = () => set(Math.min(n - 1, Math.max(0, Math.floor((-r.getBoundingClientRect().top / span()) * n * 0.999))));
    addEventListener('scroll', at, { ...on, passive: true }); at();
    $$('[data-go]', r).forEach((e, i) => e.addEventListener('click', () => scrollTo({ top: scrollY + r.getBoundingClientRect().top + ((i + 0.5) / n) * span(), behavior: still.matches ? 'auto' : 'smooth' }), on));
  });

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

  // Contact: the chosen subject goes into the email
  $$('[data-contact]').forEach((r) => {
    const a = $('[data-mail]', r), mail = a.dataset.mail;
    r.addEventListener('change', () => { const s = $('input:checked', r)?.value; a.href = `mailto:${mail}${s ? `?subject=${encodeURIComponent(s)}` : ''}`; }, on);
    $('[data-copy]', r).addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(mail); b.textContent = 'Copied'; } catch { b.textContent = mail; } setTimeout(() => (b.textContent = 'Copy the address'), 2200); }, on);
  });
}
start();
window.amplified = { start };
