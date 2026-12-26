// Scrolling walks you along one service's block, week by week.
import { film, follow, writer, clamp, smooth } from './frames.js'; import { player } from './play.js';
const ALL = 100; // frames in each walk; matches WEEKS in scripts/film.py
export async function startWeeks(root) {
  const canvas = root.querySelector('canvas'), steps = [...root.querySelectorAll('[data-from]')].map((el) => ({ el, a: +el.dataset.from, b: +el.dataset.to })), rail = [...root.querySelectorAll('[data-go]')], n = steps.at(-1).b, stop = new AbortController(), o = { signal: stop.signal, passive: true }, { put } = writer(); let on = false, lead = 0, begun = 0;
  const LEAD = 0.07; // as it comes into view it moves off by itself, so people can see that it moves
  const near = new Promise((y) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); y(); } }, { rootMargin: '700px' }); io.observe(root); });
  const quit = () => { move.stop(); io.disconnect(); off.disconnect(); stop.abort(); delete root.dataset.live; };
  const read = () => { const r = root.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const reel = await film(canvas, root.dataset.weeks, stop.signal, near);
  const move = follow(read, (raw, now) => { if (begun && lead < LEAD) lead = LEAD * smooth(0, 1.1, (now - begun) / 1000); const q = lead + (1 - lead) * raw; reel.show(Math.round(q * (ALL - 1))); const at = q * n;
    steps.forEach(({ el, a, b }, i) => { const now = at >= a && (at < b || i === steps.length - 1); put(el, 'now', now, (v) => el.toggleAttribute('data-now', v)); put(rail[i], 'on', now, (v) => rail[i].setAttribute('aria-pressed', String(v))); put(rail[i], 'f', clamp((at - a) / (b - a)).toFixed(3), (v) => rail[i].style.setProperty('--f', v)); }); return begun && lead < LEAD; }, 8);
  const place = (q) => clamp((q - LEAD) / (1 - LEAD)); // where to scroll for a moment in the walk
  const off = new IntersectionObserver(([e]) => { if (e.isIntersecting) { off.disconnect(); reel.ready.then(() => { begun = performance.now(); move.wake(); }).catch(() => {}); } }, { threshold: 0.6 }); off.observe(root.querySelector('.stage'));
  rail.forEach((b, i) => b.addEventListener('click', () => { const r = root.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + place((steps[i].a + 0.35) / n) * (r.height - innerHeight), behavior: 'smooth' }); }, o));
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) move.wake(); }); io.observe(root); addEventListener('scroll', () => on && move.wake(), o); addEventListener('resize', () => move.wake(), o); move.wake();
  canvas.addEventListener('filmfail', quit, o); reel.ready.catch(quit); root.reel = reel;
  player(root.querySelector('[data-walk-play]'), root, steps.map(({ a, b }, i) => ({ q: i === steps.length - 1 ? 1 : place((a + (b - a) * 0.6) / n), go: 0.9 * (b - a), hold: 3.2 })), stop.signal); return quit;
}
