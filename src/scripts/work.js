// The assistant, the board, and the films
const still = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function films(on, clean) {
  const all = $$('[data-film]'); if (!all.length) return; const KEY = 'amplified-still';
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  let off = saved() ? saved() === '1' : still.matches || !!navigator.connection?.saveData; const seen = new Set();
  const apply = () => all.forEach((f) => { const v = $('video', f), b = $('[data-film-toggle]', f); b.hidden = false; b.toggleAttribute('data-paused', off); b.setAttribute('aria-label', off ? 'Play the moving pictures' : 'Pause the moving pictures'); if (off || !seen.has(f)) v.pause(); else { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } });
  const io = new IntersectionObserver((es) => { es.forEach((e) => { const v = $('video', e.target); if (e.isIntersecting) { if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; } } e.intersectionRatio > 0.15 ? seen.add(e.target) : seen.delete(e.target); }); apply(); }, { threshold: [0, 0.16], rootMargin: '200px 0px' });
  all.forEach((f) => { io.observe(f); $('[data-film-toggle]', f).addEventListener('click', () => { off = !off; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch { /* fine */ } apply(); }, on); }); clean.push(() => io.disconnect());
}
export function ask(on, clean) {
  $$('[data-chat]').forEach((r) => {
    const q = $$('[data-ask-q]', r), a = $$('[data-ask-a]', r); let t = []; const halt = () => { t.forEach(clearTimeout); t = []; }; clean.push(halt);
    const go = (i) => { halt(); q.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j))); a.forEach((x, j) => (x.hidden = i !== j)); $('[data-ask-do]', a[i]).hidden = false; $('[data-ask-done]', a[i]).hidden = true; const bits = $$('[data-bit]', a[i]); if (still.matches) return bits.forEach((b) => b.removeAttribute('data-wait')); bits.forEach((b, k) => { b.setAttribute('data-wait', ''); t.push(setTimeout(() => b.removeAttribute('data-wait'), 350 + k * 520)); }); };
    q.forEach((b, i) => b.addEventListener('click', () => go(i), on));
    $$('[data-ask-do]', r).forEach((b) => b.addEventListener('click', () => { const d = b.nextElementSibling; b.hidden = true; d.hidden = false; d.tabIndex = -1; d.focus({ preventScroll: true }); }, on));
    if (!still.matches) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(0); } }, { threshold: 0.35 }); io.observe(r); clean.push(() => io.disconnect()); }
  });
}
export function board(on, clean) {
  $$('[data-board]').forEach((r) => {
    const lane = (n) => $(`[data-lane=${n}]`, r), says = $('[data-board-says]', r), pause = $('[data-board-pause]', r), next = { agreed: 'building', building: 'testing', testing: 'you' }, max = { building: 3, testing: 2, you: 3 };
    const more = [['Check certificates each night', '£4.10'], ['Tidy the returns page', '£1.95'], ['Match supplier names', '£7.60'], ['Explain errors in plain English', '£2.35'], ['Lock down the test account', '£3.05'], ['Remember the last search', '£1.40']]; let made = 0, done = 0, timer, paused = false, seen = false;
    const move = (li, to, top) => { const a = li.getBoundingClientRect(); lane(to)[top ? 'prepend' : 'append'](li); if (!still.matches) { const b = li.getBoundingClientRect(); if (a.width && b.width) li.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' }); } };
    const tell = () => { $$('section', r).forEach((s) => ($('[data-count]', s).textContent = s.classList.contains('live') ? done : $$('[data-job]', s).length)); const n = lane('you').children.length, w = ['Nothing needs you yet. The agents are busy.', 'One is waiting for you.', 'Two are waiting for you.', 'Three are waiting. The agents have stopped until you decide.'][n]; if (says.textContent !== w) says.textContent = w; };
    const step = () => { for (const from of ['testing', 'building', 'agreed']) { const to = next[from], li = lane(from).firstElementChild; if (li && lane(to).children.length < max[to]) { move(li, to); break; } }
      if (lane('agreed').children.length < 2 && lane('you').children.length < 3) { const [n, c] = more[made++ % more.length], li = lane('live').firstElementChild?.cloneNode(true) || $('[data-job]', r).cloneNode(true); $('b', li).textContent = n; $('small', li).textContent = `AI cost so far ${c}`; $('[data-yes]', li).setAttribute('aria-label', `Approve: ${n}`); lane('agreed').append(li); } tell(); };
    const run = () => { clearInterval(timer); if (!paused && seen && !still.matches) timer = setInterval(step, 1500); };
    r.addEventListener('click', (e) => { const b = e.target.closest('[data-yes]'); if (!b) return; const li = b.closest('[data-job]'), after = li.nextElementSibling || li.previousElementSibling; $('small', li).textContent = 'Approved by you, just now'; done++; move(li, 'live', true); while (lane('live').children.length > 4) lane('live').lastElementChild.remove(); if (still.matches) { step(); step(); } tell(); const f = after && $('[data-yes]', after); if (f) f.focus({ preventScroll: true }); else { pause.focus({ preventScroll: true }); } }, on);
    pause.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? 'Carry on' : 'Pause'; run(); }, on); if (still.matches) pause.hidden = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.3 }); io.observe(r); clean.push(() => { io.disconnect(); clearInterval(timer); }); tell();
  });
}
