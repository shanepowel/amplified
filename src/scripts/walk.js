// The mark unrolls into the three pieces of work, and scrolling walks you along each one.
import { film, follow, writer, smooth, clamp } from './frames.js'; import { player } from './play.js';
const ALL = 300, F = [[0.56, 0.71], [0.71, 0.86], [0.86, 1.01]]; // where each piece has its turn; matches src/film/world.js
export async function startWorld(root) {
  const canvas = root.querySelector('canvas'), panels = [...root.querySelectorAll('[data-say]')], head = root.querySelector('[data-head]'), rail = [...root.querySelectorAll('[data-go]')], stop = new AbortController(), o = { signal: stop.signal, passive: true }, { put, see } = writer();
  let on = false; const quit = () => { move.stop(); io.disconnect(); stop.abort(); };
  const read = () => { const r = root.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  // Fetched at the first scroll: nobody who leaves from the opening pays for it
  const reel = await film(canvas, 'world', stop.signal, scrollY > 0 ? undefined : new Promise((y) => addEventListener('scroll', y, { once: true, ...o }))); root.dataset.live = '';
  const move = follow(read, (q) => {
    reel.show(Math.round(q * (ALL - 1))); put(canvas, 'o', smooth(0.005, 0.075, q).toFixed(2), (v) => (canvas.style.opacity = v)); put(root, 'on', q > 0.08, (v) => root.toggleAttribute('data-on', v));
    const near = F.map(([a, b], i) => smooth(a - 0.03, a + 0.03, q) * (i < 2 ? 1 - smooth(b - 0.03, b + 0.03, q) : 1));
    see(head, smooth(0.43, 0.49, q) * (1 - smooth(0.51, 0.55, q)), 24 * (1 - smooth(0.43, 0.49, q))); panels.forEach((p, i) => { const k = smooth(0.62, 1, near[i]); see(p, k, 14 * (1 - k)); }); see(rail[0].parentElement, smooth(0.45, 0.5, q));
    rail.forEach((b, i) => { put(b, 'on', near[i] > 0.5, (v) => b.setAttribute('aria-pressed', String(v))); put(b, 'f', clamp((q - F[i][0]) / (F[i][1] - F[i][0])).toFixed(3), (v) => b.style.setProperty('--f', v)); });
  }, 8);
  rail.forEach((b, i) => b.addEventListener('click', () => { const r = root.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (F[i][0] + 0.05) * (r.height - innerHeight), behavior: 'smooth' }); }, o));
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) move.wake(); }); io.observe(root); addEventListener('scroll', () => on && move.wake(), o); addEventListener('resize', () => move.wake(), o);
  canvas.addEventListener('filmfail', () => { quit(); delete root.dataset.live; root.dataset.still = ''; }, o); reel.show(0); reel.ready.catch(() => canvas.dispatchEvent(new CustomEvent('filmfail'))); root.reel = reel;
  // Each piece: arrive, read the card, then walk on to the end of the block
  player(root.querySelector('[data-walk-play]'), root, F.flatMap(([a, b], i) => [{ q: a + 0.045, go: 1.8, hold: 5 }, { q: Math.min(1, b - 0.035), go: 1.6, hold: i < 2 ? 2 : 3 }]), stop.signal); return quit;
}
