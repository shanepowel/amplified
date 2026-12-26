// The Play button on a scroll-driven walk. It moves the page for you: glide to a step, hold while you read, glide on. Any scroll, touch or key hands control back.
import { clamp } from './frames.js';
// stops: [{ q: how far through, go: seconds for the glide, hold: seconds to read }]
export function player(button, root, stops, signal) {
  const o = { signal, passive: true }, word = button.querySelector('span'), room = () => root.getBoundingClientRect().height - innerHeight, at = () => clamp(-root.getBoundingClientRect().top / Math.max(1, room()));
  const to = (q) => scrollTo({ top: scrollY + root.getBoundingClientRect().top + q * room(), behavior: 'instant' });
  let raf = 0; const say = (on) => { word.textContent = on ? 'Pause' : 'Play'; button.toggleAttribute('data-playing', on); }, stop = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; say(false); };
  function start() {
    let q = at(), i = stops.findIndex((s) => s.q > q + 0.01); if (i < 0) { i = 0; q = 0; to(0); } // finished, so begin again
    let from = q, begun = performance.now(), go = 0; const aim = () => { const s = stops[i], gap = s.q - (i ? stops[i - 1].q : 0); go = Math.max(0.5, s.go * Math.min(1, (s.q - from) / gap)); }; aim(); say(true);
    const step = (now) => { const t = (now - begun) / 1000, s = stops[i]; if (t <= go + 0.1) to(from + (s.q - from) * clamp(t / go)); if (t > go + s.hold) { if (++i >= stops.length) return stop(); from = s.q; begun = now; aim(); } raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  }
  button.addEventListener('click', () => (raf ? stop() : start()), o);
  for (const e of ['wheel', 'touchstart', 'pointerdown']) addEventListener(e, (x) => { if (e === 'wheel' || !button.contains(x.target)) stop(); }, o);
  addEventListener('keydown', (e) => { if (!(button.contains(e.target) && ['Enter', ' '].includes(e.key))) stop(); }, o);
  document.addEventListener('visibilitychange', stop, o); addEventListener('resize', stop, o); signal.addEventListener('abort', stop); return stop;
}
