// Not sent to visitors. scripts/film.py runs this to draw the frames in public/film.
// The mark is three strokes and there are three pieces of work. Here the strokes unroll into the work, drawn to scale.
import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Mesh, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial, PlaneGeometry, BoxGeometry, SphereGeometry, CapsuleGeometry, InstancedMesh, Object3D, HemisphereLight, DirectionalLight, VSMShadowMap, CanvasTexture, SRGBColorSpace, Color, Vector3, Raycaster, Vector2 } from 'three';
import { places } from './places.js';
const N = 150, WEEK = 2.6, FIN = 9, clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// Straight from public/brand/mark-*.svg. `hold` is the end that stays put while the rest unrolls.
const STROKES = [
  { d: 'M405 326H1054C1170 326 1228 384 1228 500V983H1152C1030 983 984 930 984 810V738C984 615 920 562 790 562H648', c: '#f4536a', y: -3.9, hold: 0, lift: 3.4, ink: '#2A1030' },
  { d: 'M335 396V1046C335 1160 394 1219 508 1219H1298', c: '#6a2a76', y: 0, hold: 1, lift: 0.6, ink: '#fff' },
  { d: 'M578 632V810C578 924 637 983 751 983H914', c: '#4a1b55', y: 3.9, hold: 1, lift: 1.8, ink: '#fff' }];
function line(d) { // the stroke's middle, as evenly spaced turning angles
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), at = (s) => { const q = p.getPointAtLength(s); return [(q.x - 782) / 100, (772 - q.y) / 100]; };
  const pts = Array.from({ length: N + 1 }, (_, i) => at((L * i) / N)), th = []; let last = 0;
  for (let i = 0; i < N; i++) { let a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); if (i) { while (a - last > Math.PI) a -= 2 * Math.PI; while (a - last < -Math.PI) a += 2 * Math.PI; } th.push((last = a)); }
  const soft = th.map((_, i) => { let a = 0, n = 0; for (let k = -7; k <= 7; k++) { a += th[Math.min(N - 1, Math.max(0, i + k))]; n++; } return a / n; }); // a square corner can't unroll, so ease it
  return { L: L / 100, pts, th: soft };
}
function piece(def, weeks) {
  const s = line(def.d), len = weeks * WEEK, g = new BufferGeometry(), V = (N + 1) * 8, idx = [];
  // top, right side, bottom-less, left side: four strips of two, plus end caps
  for (let i = 0; i < N; i++) for (const [a, b] of [[0, 1], [2, 3], [4, 5]]) { const p = i * 8 + a, q = i * 8 + b, r = p + 8, t = q + 8; idx.push(p, q, r, q, t, r); }
  const capB = V, P = new Float32Array((V + 8) * 3), M = new Float32Array((V + 8) * 3);
  idx.push(capB, capB + 1, capB + 2, capB + 2, capB + 1, capB + 3, capB + 6, capB + 7, capB + 5, capB + 6, capB + 5, capB + 4);
  g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(M, 3)); g.setIndex(idx);
  const X = new Float32Array(N + 1), Y = new Float32Array(N + 1), A = new Float32Array(N + 1), H = def.hold ? N : 0;
  const shape = (t) => {
    const e = (i) => { const d = Math.abs(i - H) / N; const x = clamp(t * 1.7 - 0.7 * d); return x * x * x * (x * (6 * x - 15) + 10); }, all = smooth(0, 1, t), step = mix(s.L, len, all) / N;
    X[0] = Y[0] = 0; for (let i = 0; i < N; i++) { const a = s.th[i] * (1 - e(i)); A[i] = a; X[i + 1] = X[i] + Math.cos(a) * step; Y[i + 1] = Y[i] + Math.sin(a) * step; } A[N] = A[N - 1];
    const tx = def.hold ? FIN : FIN - len, ox = mix(s.pts[H][0], tx, all) - X[H], oy = mix(s.pts[H][1], def.y, all) - Y[H], w = mix(0.7, 1.12, all), z0 = def.lift * Math.sin(Math.PI * t) ** 2, z1 = z0 + mix(2.2, 1.05, all);
    const put = (k, x, y, z, nx, ny, nz) => { P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; M[k * 3] = nx; M[k * 3 + 1] = ny; M[k * 3 + 2] = nz; };
    for (let i = 0; i <= N; i++) { const a = i && i < N ? (A[i - 1] + A[i]) / 2 : A[i], nx = -Math.sin(a), ny = Math.cos(a), x = X[i] + ox, y = Y[i] + oy, k = i * 8, lx = x + nx * w, ly = y + ny * w, rx = x - nx * w, ry = y - ny * w;
      put(k, lx, ly, z1, 0, 0, 1); put(k + 1, rx, ry, z1, 0, 0, 1); put(k + 2, rx, ry, z1, -nx, -ny, 0); put(k + 3, rx, ry, z0, -nx, -ny, 0); put(k + 4, lx, ly, z0, nx, ny, 0); put(k + 5, lx, ly, z1, nx, ny, 0); put(k + 6, x, y, z0, 0, 0, 1); put(k + 7, x, y, z0, 0, 0, 1);
      if (i === 0 || i === N) { const c = capB + (i ? 4 : 0), f = i ? 1 : -1, tx2 = Math.cos(a) * f, ty2 = Math.sin(a) * f; put(c, lx, ly, z1, tx2, ty2, 0); put(c + 1, lx, ly, z0, tx2, ty2, 0); put(c + 2, rx, ry, z1, tx2, ty2, 0); put(c + 3, rx, ry, z0, tx2, ty2, 0); } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  const m = new Mesh(g, new MeshStandardMaterial({ color: def.c, roughness: 0.82 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; shape(0);
  return { m, shape, len, x0: FIN - len, y: def.y, aside: 0 };
}
function paint(w, h, draw) { const c = document.createElement('canvas'), k = 150; c.width = Math.min(4096, Math.round(w * k)); c.height = Math.round((c.width / w) * h); const x = c.getContext('2d'); x.scale(c.width / w, c.width / w); draw(x); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 2; return m; }

export async function startWorld(root) {
  const canvas = root.querySelector('canvas'), work = JSON.parse(root.querySelector('[data-work]').textContent), panels = [...root.querySelectorAll('[data-say]')], head = root.querySelector('[data-head]'), rail = [...root.querySelectorAll('[data-go]')], stop = new AbortController();
  await document.fonts.load('400 40px "Kumbh Sans Variable"');
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.setClearColor(new Color('#F1E5F3'), 1); gl.shadowMap.enabled = true; gl.shadowMap.type = VSMShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 200); cam.up.set(0, 0, 1);
  scene.add(new HemisphereLight('#fff6ff', '#c79fd0', 2.05)); const sun = new DirectionalLight('#fff3ec', 2.1); sun.position.set(-13, -9, 21); sun.castShadow = true; Object.assign(sun.shadow, { radius: 5, blurSamples: 14, bias: -0.0006, normalBias: 0.03 }); sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 13, bottom: -13, near: 4, far: 60 }); scene.add(sun);
  const floor = new Mesh(new PlaneGeometry(140, 140), new ShadowMaterial({ color: '#4b2a5c', opacity: 0.34 })); floor.receiveShadow = true; scene.add(floor);
  const bars = STROKES.map((d, i) => piece(d, work[i].weeks)); bars.forEach((b) => scene.add(b.m));
  // The line they all finish on
  const goal = new Mesh(new BoxGeometry(0.5, 180, 0.05), new MeshStandardMaterial({ color: '#2A1030', roughness: 0.9 })); goal.position.set(FIN + 0.34, 0, 0.025); goal.receiveShadow = true; scene.add(goal);
  const yours = paint(7.4, 1.5, (x) => { x.fillStyle = '#2A1030'; x.textBaseline = 'middle'; x.font = '400 1.2px "Kumbh Sans Variable"'; x.fillText('Yours to run', 0.1, 0.8); }); yours.rotation.z = -Math.PI / 2; yours.position.set(FIN + 1.6, 1.4, 0.012); scene.add(yours);
  // Words set into the blocks: the name along the front, the plan week by week on top
  const face = (px, w = 400) => `${w} ${px}px "Kumbh Sans Variable"`, decals = [];
  bars.forEach((b, i) => {
    const d = work[i], ink = STROKES[i].ink;
    const front = paint(b.len, 1.05, (x) => { x.fillStyle = ink; x.textBaseline = 'middle'; x.letterSpacing = '-0.02px'; x.font = face(0.62); x.fillText(d.name, 0.45, 0.55); x.font = face(0.42); x.textAlign = 'right'; x.fillText(d.length, b.len - 0.45, 0.56); });
    front.rotation.x = Math.PI / 2; front.position.set(b.x0 + b.len / 2, b.y - 1.12 - 0.012, 0.525);
    const top = paint(b.len, 2.24, (x) => { x.fillStyle = ink; x.globalAlpha = 0.34; for (let k = 1; k < d.weeks; k++) x.fillRect(k * WEEK - 0.012, 0, 0.024, 2.24); x.globalAlpha = 1; d.plan.forEach((p) => { const a = (p.start - 1) * WEEK + 0.22, room = (p.end - p.start + 1) * WEEK - 0.4; x.font = face(0.27); x.fillText(p.when, a, 1.3); let z = 0.52; do x.font = face((z -= 0.02)); while (x.measureText(p.title).width > room); x.fillText(p.title, a, 1.86); }); });
    // On a phone you look along the work, so its words turn to face you
    const tall = paint(b.len, 2.24, (x) => { x.fillStyle = ink; x.globalAlpha = 0.34; for (let k = 1; k < d.weeks; k++) x.fillRect(k * WEEK - 0.012, 0, 0.024, 2.24); x.globalAlpha = 1; d.plan.forEach((p) => { x.save(); x.translate((p.start - 0.5) * WEEK, 0.6); x.rotate(Math.PI / 2); x.font = face(0.25); x.fillText(p.when, 0, -0.34); let z = 0.44; do x.font = face((z -= 0.02)); while (x.measureText(p.title).width > 1.52); x.fillText(p.title, 0, 0.16); x.restore(); }); });
    for (const m of [top, tall]) m.position.set(b.x0 + b.len / 2, b.y, 1.062); scene.add(front, top, tall); decals.push([front, top, tall]);
  });
  // People. Most cross the floor; some walk the work from the first week to the line.
  const parts = [new CapsuleGeometry(0.075, 0.2, 3, 8), new SphereGeometry(0.066, 10, 8), new BoxGeometry(0.05, 0.05, 0.22)]; parts[0].rotateX(Math.PI / 2); parts[2].translate(0, 0, -0.11);
  const total = 34, skin = new MeshStandardMaterial({ roughness: 0.9 }), crowd = [parts[0], parts[1], parts[2], parts[2]].map((g) => { const m = new InstancedMesh(g, skin, total); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); const people = Array.from({ length: total }, (_, i) => ({ bar: i < 15 ? i % 3 : -1, o: rnd(), lane: 0.3 + rnd() * 0.65, v: 0.5 + rnd() * 0.3, y: [6.2, 7.2, 8.2, 9.4, 10.6][i % 5] + rnd() * 0.8, back: rnd() > 0.6 }));
  const tint = ['#2A1030', '#3a1a44', '#2A1030', '#F4536A']; crowd.forEach((m, j) => people.forEach((_, i) => m.setColorAt(i, new Color(j === 1 ? '#e9c9bd' : tint[i % 9 === 0 ? 3 : i % 3]))));
  const extra = places(scene, parts, skin, STROKES.map((d) => ({ c: d.c, ...line(d.d) })));
  const o3 = new Object3D(), v3 = new Vector3();
  const walk = (now, on, T) => { people.forEach((p, i) => {
    let x, y = p.y, z = 0, s = on, dir = p.back && p.bar < 0 ? -1 : 1; const run = now * 0.001 * p.v;
    if (p.bar >= 0) { const b = bars[p.bar], L = b.len + 2.4, k = (p.o * L + run) % L; x = b.x0 + k; y = b.y + p.lane + b.aside; z = k < b.len ? 1.06 : mix(1.06, 0, clamp((k - b.len) / 0.4)); s *= smooth(0, 0.6, k) * (1 - smooth(L - 0.7, L, k)); } else { const L = 23, k = (p.o * L + run) % L; x = dir > 0 ? -6 + k : 17 - k; s *= smooth(0, 1, k) * (1 - smooth(L - 1, L, k)); if (T) s *= 1 - smooth(FIN - 3, FIN - 2, x); }
    const st = now * 0.001 * p.v * 11 + i, sw = Math.sin(st) * 0.5; s = Math.max(s, 0.0001) * 1.25;
    const set = (m, dz, ry, dy = 0) => { o3.position.set(x, y + dy * s, z + (dz + Math.abs(Math.cos(st)) * 0.012) * s); o3.rotation.set(0, ry, 0); o3.scale.setScalar(s); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); };
    set(crowd[0], 0.38, 0.06 * dir); set(crowd[1], 0.62, 0); set(crowd[2], 0.24, sw, 0.035); set(crowd[3], 0.24, -sw, -0.035); }); crowd.forEach((m) => (m.instanceMatrix.needsUpdate = true)); };
  let W = 1, Hh = 1, q = -1, target = 0, raf = 0, last = 0, visible = false, px = 0, py = 0, sx = 0, sy = 0, shaped = -1, hot = -1;
  const pose = (T) => { // camera for the mark, the overview, and a glide along each piece
    const start = T ? [0, -1.1, 35, 0, 0, 0, 21.5] : [-5.5, -1, 30, -5.5, 0.05, 0, 45.5], all = T ? [-21, 0, 21, 1, 0, 0, 30] : [-6, -21.5, 18.5, -1.6, 0.9, 0, 51];
    const along = (i, v) => { const b = bars[i], x = mix(b.x0 + (T ? 1 : -0.1), FIN - (T ? 6 : 5.2), v); return T ? [x - 8, b.y - 1.6, 8.5, x + 1.5, b.y - 0.2, 0.6, 26] : [x - 2.6, b.y - 8.2, 5.7, x - 0.4, b.y + 0.5, 0.5, 54]; };
    const f = F.map(([a, b], i) => along(i, smooth(a, b, q))), un = smooth(0.12, 0.45, q); let c = start.map((s, j) => mix(s, all[j], un)); const S = 0.045;
    f.forEach((p, i) => { const k = smooth(F[i][0] - S, F[i][0] + S, q); c = c.map((s, j) => mix(s, p[j], k)); }); return c;
  };
  const F = [[0.56, 0.71], [0.71, 0.86], [0.86, 1.01]];
  const size = () => { const r = canvas.getBoundingClientRect(); W = r.width || 1; Hh = r.height || 1; gl.setPixelRatio(devicePixelRatio); gl.setSize(W, Hh, false); scroll(); if (q < 0) q = target; };
  const scroll = () => { const r = root.getBoundingClientRect(); target = clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  // Touch the page only when something has changed, so the browser isn't repainting words that are standing still
  const was = new Map(), put = (el, key, v, set) => { const m = was.get(el) ?? was.set(el, {}).get(el); if (m[key] !== v) { m[key] = v; set(v); } };
  const see = (el, on, y = 0) => { put(el, 'o', on.toFixed(2), (v) => (el.style.opacity = v)); put(el, 'y', on < 0.02 ? '0' : y.toFixed(1), (v) => (el.style.transform = `translateY(${v}px)`)); put(el, 'v', on < 0.02 ? 'hidden' : 'visible', (v) => (el.style.visibility = v)); };
  function draw(now) {
    const T = W / Hh < 0.8, un = smooth(0.12, 0.45, q), t = clamp((q - 0.12) / 0.33); if (t !== shaped) { shaped = t; bars.forEach((b, i) => b.shape(clamp(t * 1.24 - [0.1, 0.24, 0][i]))); }
    const words = smooth(0.43, 0.49, q), near = F.map(([a, b], i) => smooth(a - 0.03, a + 0.03, q) * (i < 2 ? 1 - smooth(b - 0.03, b + 0.03, q) : 1)), any = Math.max(...near);
    decals.forEach((d, i) => [T ? 0 : words, T ? 0 : words * near[i], T ? words * near[i] : 0].forEach((v, j) => { d[j].material.opacity = v; d[j].visible = v > 0.01; }));
    // Once a piece has had its turn it slides out of the way of the next
    bars.forEach((b, i) => { b.aside = i < 2 ? -13 * smooth(F[i][1] - 0.05, F[i][1] + 0.05, q) : 0; b.m.position.y = b.aside; decals[i][0].position.y = b.y - 1.132 + b.aside; decals[i][1].position.y = decals[i][2].position.y = b.y + b.aside; });
    yours.material.opacity = smooth(0.47, 0.52, q) * (T ? 0 : 1); yours.visible = yours.material.opacity > 0.01;
    goal.scale.y = Math.max(0.0001, smooth(0.38, 0.5, q)); goal.visible = q > 0.38; walk(now, smooth(0.4, 0.5, q), T);
    const c = pose(T), calm = un; cam.position.set(c[0] + sx * 1.6 * calm, c[1] + sy * calm, c[2] + sy * 1.2 * calm); v3.set(c[3], c[4], c[5]); cam.aspect = W / Hh; const asp = T ? cam.aspect : Math.min(cam.aspect, 2); cam.fov = (Math.atan(Math.tan((c[6] * Math.PI) / 360) / asp) * 360) / Math.PI; if (!T && cam.aspect < 1.5) cam.fov *= 1.12;
    const dy = T ? 0.2 * (1 - un) - 0.02 * un - 0.13 * any : 0.05 * un - 0.03 * any, dx = T ? 0 : 0.15 * any; cam.setViewOffset(W, Hh, -dx * W, -dy * Hh, W, Hh); cam.lookAt(v3); gl.render(scene, cam);
    put(canvas, 'o', smooth(0.005, 0.075, q).toFixed(3), (v) => (canvas.style.opacity = v));
    put(root, 'on', q > 0.08, (v) => root.toggleAttribute('data-on', v)); const h = smooth(0.43, 0.49, q) * (1 - smooth(0.51, 0.55, q)); see(head, h, 24 * (1 - smooth(0.43, 0.49, q))); panels.forEach((p, i) => see(p, smooth(0.62, 1, near[i]), 14 * (1 - smooth(0.62, 1, near[i]))));
    see(rail[0].parentElement, smooth(0.45, 0.5, q)); rail.forEach((b, i) => { const on = near[i] > 0.5; put(b, 'on', on, (v) => b.setAttribute('aria-pressed', String(v))); put(b, 'f', clamp((q - F[i][0]) / (F[i][1] - F[i][0])).toFixed(3), (v) => b.style.setProperty('--f', v)); });
  }
  function frame(now) { raf = visible ? requestAnimationFrame(frame) : 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; q += (target - q) * (1 - Math.exp(-dt * 8)); if (Math.abs(target - q) < 1e-5) q = target; sx += (px - sx) * (1 - Math.exp(-dt * 4)); sy += (py - sy) * (1 - Math.exp(-dt * 4)); draw(now); }
  const go = (i) => { const r = root.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (F[i][0] + 0.05) * (r.height - innerHeight), behavior: 'smooth' }); };
  const o = { signal: stop.signal, passive: true }, ray = new Raycaster(), at = new Vector2(), hit = (e) => { if (q < 0.45) return -1; const r = canvas.getBoundingClientRect(); at.set(((e.clientX - r.left) / W) * 2 - 1, 1 - ((e.clientY - r.top) / Hh) * 2); ray.setFromCamera(at, cam); bars.forEach((b) => b.m.geometry.computeBoundingSphere()); const h = ray.intersectObjects(bars.map((b) => b.m))[0]; return h ? bars.findIndex((b) => b.m === h.object) : -1; };
  addEventListener('scroll', scroll, o); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth - 0.5; py = 0.5 - e.clientY / innerHeight; } }, o);
  canvas.addEventListener('pointermove', (e) => { const i = hit(e); if (i !== hot) { hot = i; canvas.style.cursor = i < 0 ? '' : 'pointer'; bars.forEach((b, j) => b.m.material.emissive.set(j === i ? '#1c0820' : '#000')); } }, o); canvas.addEventListener('click', (e) => { const i = hit(e); if (i >= 0) go(i); }, o); rail.forEach((b, i) => b.addEventListener('click', () => go(i), o));
  const ro = new ResizeObserver(size); ro.observe(canvas); size(); const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { scroll(); raf = requestAnimationFrame(frame); } }); io.observe(root); root.dataset.live = '';
  root.world = { set(v, now = 9000) { cancelAnimationFrame(raf); visible = false; io.disconnect(); q = target = v; draw(now); }, F,
    place(name, u) { // one of the other pages' scenes, at a moment between 0 and 1
      this.set(name === 'row' ? 0.5 : 0.98, 9000 + u * 9000); cam.clearViewOffset(); extra.clear(); [...bars.map((b) => b.m), ...decals.flat(), ...crowd, yours, goal].forEach((m) => (m.visible = true)); bars.forEach((b, j) => { b.m.position.y = 0; const [f, t, l] = decals[j]; f.position.y = b.y - 1.132; t.position.y = l.position.y = b.y; }); const a = W / Hh, T = a < 0.8, i = +name.slice(4); let c;
      if (name.startsWith('walk')) { // one piece of work on its own, from its first week to the line
        const b = bars[i], x = mix(b.x0 + (T ? 1 : 0.2), FIN - (T ? 4.6 : 3.4), u);
        bars.forEach((v, j) => { v.aside = j < i ? -30 : 0; v.m.position.y = v.aside; const [f, t, l] = decals[j]; f.position.y = v.y - 1.132 + v.aside; t.position.y = l.position.y = v.y + v.aside; [[f, !T], [t, !T && j === i], [l, T && j === i]].forEach(([d, on]) => { d.visible = on; d.material.opacity = +on; }); });
        yours.visible = !T; yours.material.opacity = 1; walk(9000 + u * 14000, 1, T); c = T ? [x - 8, b.y - 1.6, 8.5, x + 1.5, b.y - 0.2, 0.6, 26] : [x - 2.6, b.y - 8.2, 5.7, x - 0.4, b.y + 0.5, 0.5, 54]; const dx = T ? 0 : 0.15; cam.setViewOffset(W, Hh, -dx * W, (T ? 0.15 : -0.02) * Hh, W, Hh);
      } else if (name === 'row') { yours.visible = false; c = a > 1.6 ? [-8.6, -23.5, 11.5, -1.5, 0.2, 0, 51] : [-13, -20, 21, -0.6, 0.6, 0, 46]; }
      else { [...bars.map((b) => b.m), ...decals.flat(), ...crowd, yours, goal].forEach((m) => (m.visible = false)); c = extra[name](u, a > 1.6, goal); }
      cam.position.set(c[0], c[1], c[2]); v3.set(c[3], c[4], c[5]); cam.aspect = a; cam.fov = (Math.atan(Math.tan((c[6] * Math.PI) / 360) / (T || !name.startsWith('walk') ? a : Math.min(a, 2))) * 360) / Math.PI; cam.updateProjectionMatrix(); cam.lookAt(v3); gl.render(scene, cam); } };
  const quit = () => { stop.abort(); ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); visible = false; }; canvas.addEventListener('webglcontextlost', () => { delete root.dataset.live; root.dataset.still = ''; quit(); }, o); return () => { quit(); gl.dispose(); };
}
