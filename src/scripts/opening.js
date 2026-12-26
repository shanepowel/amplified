// The opening scene: the purple half rises, then scrolling flies you through the mark.
import { film, follow, writer, smooth, clamp } from './frames.js';
const RISE = 40, FLY = 170;
export async function startHero(root) {
  const canvas = root.querySelector('canvas'), beats = [...root.querySelectorAll('[data-beat]')], stop = new AbortController(), o = { signal: stop.signal, passive: true }, { see } = writer(), quit = () => { move.stop(); io.disconnect(); stop.abort(); };
  let rise = 0, begun = 0, before = 0, on = true;
  const read = () => { const r = root.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight * ('hold' in root.dataset ? 1.7 : 1))); };
  const reel = await film(canvas, 'hero', stop.signal, document.readyState === 'complete' ? undefined : new Promise((y) => addEventListener('load', y, { once: true })));
  const move = follow(read, (p, now) => {
    const dt = Math.min(0.05, (now - before) / 1000 || 0); before = now; if (begun) rise = Math.min(1, rise + (p > 0.01 ? dt * 3 : now - begun > 300 ? dt / 2.3 : 0)); // someone who scrolls early isn't kept waiting
    reel.show(rise < 1 ? Math.round(rise * (RISE - 1)) : RISE + Math.round(p * (FLY - 1)));
    see(beats[0], 1 - smooth(0.05, 0.12, p), -60 * smooth(0.05, 0.12, p)); see(beats[1], smooth(0.22, 0.29, p) * (1 - smooth(0.58, 0.63, p)), 36 * (1 - smooth(0.22, 0.29, p)) - 36 * smooth(0.58, 0.63, p)); see(beats[2], smooth(0.78, 0.85, p), 36 * (1 - smooth(0.78, 0.85, p)));
    return on && begun && rise < 1;
  }, 9);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) move.wake(); }); io.observe(root); addEventListener('scroll', () => on && move.wake(), o); addEventListener('resize', () => move.wake(), o);
  canvas.addEventListener('filmfail', () => { delete root.dataset.live; root.dataset.still = ''; quit(); }, o); reel.show(0);
  try { await reel.ready; } catch (e) { quit(); throw e; }
  root.dataset.live = ''; begun = performance.now(); root.reel = reel; move.wake(); return quit;
}
