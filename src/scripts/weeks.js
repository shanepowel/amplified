// Scrolling walks you along one service's block, week by week.
import { film, follow, writer, clamp } from './frames.js';
const ALL = 100; // frames in each walk; matches WEEKS in scripts/film.py
export async function startWeeks(root) {
  const canvas = root.querySelector('canvas'), steps = [...root.querySelectorAll('[data-from]')].map((el) => ({ el, a: +el.dataset.from, b: +el.dataset.to })), rail = [...root.querySelectorAll('[data-go]')], n = steps.at(-1).b, stop = new AbortController(), o = { signal: stop.signal, passive: true }, { put } = writer(); let on = false;
  const near = new Promise((y) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); y(); } }, { rootMargin: '700px' }); io.observe(root); });
  const quit = () => { move.stop(); io.disconnect(); stop.abort(); delete root.dataset.live; };
  const read = () => { const r = root.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const reel = await film(canvas, root.dataset.weeks, stop.signal, near);
  const move = follow(read, (q) => { reel.show(Math.round(q * (ALL - 1))); const at = q * n;
    steps.forEach(({ el, a, b }, i) => { const now = at >= a && (at < b || i === steps.length - 1); put(el, 'now', now, (v) => el.toggleAttribute('data-now', v)); put(rail[i], 'on', now, (v) => rail[i].setAttribute('aria-pressed', String(v))); put(rail[i], 'f', clamp((at - a) / (b - a)).toFixed(3), (v) => rail[i].style.setProperty('--f', v)); }); }, 8);
  rail.forEach((b, i) => b.addEventListener('click', () => { const r = root.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + ((steps[i].a + 0.35) / n) * (r.height - innerHeight), behavior: 'smooth' }); }, o));
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) move.wake(); }); io.observe(root); addEventListener('scroll', () => on && move.wake(), o); addEventListener('resize', () => move.wake(), o); move.wake();
  canvas.addEventListener('filmfail', quit, o); reel.ready.catch(quit); root.reel = reel; return quit;
}
