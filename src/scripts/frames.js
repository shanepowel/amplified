// Shows frames that were drawn ahead of time (scripts/film.py). The device's video chip decodes them, only when the page scrolls.
const GOP = 10; // every tenth frame stands alone, so any frame is at most ten steps away
const shapeFor = (a) => (a >= 1.32 ? 'wide' : a >= 0.82 ? 'mid' : a >= 0.6 ? 'pad' : 'tall');
const KINDS = [['h264', 'avc1.640032'], ['vp9', 'vp09.00.50.08']];
let kind; const pick = () => (kind ??= (async () => { if (!('VideoDecoder' in window)) return null; for (const [ext, codec] of KINDS) { const config = { codec, optimizeForLatency: true }; if ((await VideoDecoder.isConfigSupported(config).catch(() => 0))?.supported) return { ext, config }; } return null; })());

export async function film(canvas, scene, signal, begin = Promise.resolve()) { // `begin` holds the download until it is wanted
  if (navigator.connection?.saveData) throw new Error('This visitor asked to save data');
  const how = await pick(); if (!how) throw new Error('This browser can’t play the frames');
  const pen = canvas.getContext('2d', { alpha: false }); let W = 0, H = 0, shape = '', data, at = [], have = 0, want = 0, fed = -1, last = -1, waiting = 0, shown = -1, late, fresh = true, dec, load, first, fail, picture;
  const ready = new Promise((y, n) => { first = y; fail = n; });
  const paint = (f) => { // fill the space, keeping the middle
    const w = f.displayWidth ?? f.width, h = f.displayHeight ?? f.height, k = Math.max(W / w, H / h); pen.drawImage(f, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k); };
  const open = () => { dec = new VideoDecoder({ output(f) { waiting--; if (f.timestamp === last || last - f.timestamp < 3) { paint(f); shown = f.timestamp; if (shown === last) { picture?.close(); picture = f.clone(); } } f.close(); first(); if (!waiting) { clearTimeout(late); pump(); } }, error: (e) => { fail(e); canvas.dispatchEvent(new CustomEvent('filmfail')); } }); dec.configure(how.config); };
  function pump() {
    if (waiting || signal.aborted || dec?.state !== 'configured') return; const to = Math.min(want, have - 1); if (to < 0 || to === fed) return;
    const key = to - (to % GOP), from = !fresh && to > fed && fed >= key ? fed + 1 : key; fresh = false; last = to; waiting = to - from + 1;
    for (let i = from; i <= to; i++) dec.decode(new EncodedVideoChunk({ type: i % GOP ? 'delta' : 'key', timestamp: i, data: data.subarray(at[i], at[i + 1]) })); fed = to;
    late = setTimeout(() => { if (waiting && dec.state === 'configured') { fresh = true; dec.flush().catch(() => {}); } }, 150); // some decoders hold the last frame back until asked. After asking, the next one must stand alone
  }
  async function fetchShape(name) {
    load?.abort(); load = new AbortController(); const mine = load; signal.addEventListener('abort', () => mine.abort(), { once: true }); shape = name; have = 0; at = []; data = null; fed = last = shown = -1; waiting = 0; fresh = true; clearTimeout(late); if (dec && dec.state !== 'closed') dec.close(); open();
    const r = await fetch(`/film/${scene}-${name}.${how.ext}?v=${canvas.dataset.v ?? ''}`, { signal: mine.signal }); if (!r.ok) throw new Error(`Frames missing (${r.status})`);
    const rd = r.body.getReader(); let head = new Uint8Array(0), off = 0;
    for (;;) { const { done, value } = await rd.read(); if (done || mine.signal.aborted) break;
      if (!data) { const j = new Uint8Array(head.length + value.length); j.set(head); j.set(value, head.length); head = j; if (head.length < 4) continue; const v = new DataView(head.buffer), n = v.getUint32(0, true), s = 4 + 4 * n; if (head.length < s) continue; at = [0]; for (let i = 0; i < n; i++) at.push(at[i] + v.getUint32(4 + 4 * i, true)); data = new Uint8Array(at[n]); data.set(head.subarray(s)); off = head.length - s; }
      else { data.set(value, off); off += value.length; }
      while (have < at.length - 1 && at[have + 1] <= off) have++; pump(); }
  }
  const size = () => { const r = canvas.getBoundingClientRect(); if (!r.width) return; const k = Math.min(devicePixelRatio || 1, 2); W = canvas.width = Math.round(r.width * k); H = canvas.height = Math.round(r.height * k); pen.imageSmoothingQuality = 'high'; pen.fillStyle = '#F1E5F3'; pen.fillRect(0, 0, W, H); if (picture) paint(picture); const s = shapeFor(r.width / r.height); if (s !== shape) fetchShape(s).catch((e) => { if (e.name !== 'AbortError') fail(e); }); };
  const ro = new ResizeObserver(size); begin.then(() => { if (!signal.aborted) { ro.observe(canvas); size(); } }); signal.addEventListener('abort', () => { ro.disconnect(); if (dec && dec.state !== 'closed') dec.close(); picture?.close(); });
  return { ready, show(n) { if (n !== want || fed !== n) { want = n; pump(); } }, get state() { return { shown, have, all: at.length - 1, shape, kind: how.ext }; } };
}
export const clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Follows the scroll with a little weight, then stops. Nothing runs while the page is still.
export function follow(read, tell, pace) { let raf = 0, last = 0, v = -1; const step = (now) => { const dt = Math.min(0.05, (now - last) / 1000 || 0.016), goal = read(); last = now; v = v < 0 ? goal : v + (goal - v) * (1 - Math.exp(-dt * pace)); if (Math.abs(goal - v) < 2e-4) v = goal; const more = tell(v, now); raf = v !== goal || more ? requestAnimationFrame(step) : 0; }; return { wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }, stop() { cancelAnimationFrame(raf); raf = 0; } }; }
// Touch the page only when something has changed
export function writer() { const was = new Map(), put = (el, key, v, set) => { const m = was.get(el) ?? was.set(el, {}).get(el); if (m[key] !== v) { m[key] = v; set(v); } }; return { put, see(el, on, y = 0) { const off = on < 0.02; put(el, 'o', on.toFixed(2), (v) => (el.style.opacity = v)); put(el, 'y', off ? '0' : y.toFixed(1), (v) => (el.style.transform = `translateY(${v}px)`)); put(el, 'v', off ? 'hidden' : 'visible', (v) => (el.style.visibility = v)); } }; }
