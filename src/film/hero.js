// Not sent to visitors. scripts/film.py runs this to draw the frames in public/film.
// The Amplified mark as a place. Light and shadow are baked into the textures, so the page only has to move a camera.
import { WebGLRenderer, Scene, PerspectiveCamera, TextureLoader, ShaderMaterial, Vector3, Color, LinearFilter, LinearMipmapLinearFilter, PlaneGeometry, BoxGeometry, Mesh, Matrix4 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const H = 2.2;
// progress, camera position, look-at point, horizontal field of view
const WIDE = [
  [0, [-10.4, -20, 23.4], [-4.5, 0.1, 0], 43.5], [0.06, [-10, -19.7, 22.6], [-4.3, 0.1, 0], 43.5], [0.15, [4.5, -15.5, 8.6], [0.8, -1.6, 1.2], 46], [0.23, [10.8, -5.2, 1.5], [2, -3.1, 0.95], 56],
  [0.31, [6.6, -3.36, 0.62], [-1, -3.24, 0.72], 60], [0.41, [4.9, -3.5, 0.57], [0, -3.12, 0.66], 62], [0.53, [2.9, -3.52, 0.56], [-2, -3.12, 0.66], 64], [0.62, [-0.6, -3.4, 0.58], [-4.7, -2.9, 0.9], 68], [0.67, [-2.7, -2.8, 0.66], [-3.6, 1, 1.05], 72],
  [0.71, [-3.05, -0.5, 1.2], [-2.5, 4.4, 1.0], 68], [0.75, [-3.1, -0.9, 6.5], [-1.6, 2.2, 0], 58], [0.79, [-4.2, -1.6, 17], [-3.4, 0.8, 0], 46], [0.87, [-5.5, -1.05, 29.4], [-5.5, 0.05, 0], 45.5], [1, [-5.5, -1.0, 30], [-5.5, 0.05, 0], 45.5],
];
const TALL = WIDE.map(([p, pos, look, f]) => {
  if (p < 0.1) return [p, [-10.5, -27, 32], [-0.1, 0.1, 0], 21.5];
  if (p > 0.85) return [p, [0, -1.1, 34 + p], [0, 0, 0], 21.5];
  return [p, p === 0.15 ? [5.5, -21, 14] : p === 0.79 ? [-0.6, 0.6, 18] : pos, p === 0.79 ? [-0.3, 2.4, 0] : look, p === 0.15 ? 26 : p === 0.79 ? 27 : f * 0.62];
});
// Product screens on the corridor wall: x, angle from the wall in degrees, picture
const WALL = [[3.75, 30, 'jobs'], [2.35, 30, 'control'], [0.95, 30, 'answers'], [-0.45, 30, 'safety']];
const row = (k) => [...k[1], ...k[2], k[3]];
function path(keys) { // smooth, never overshooting between keys
  const n = keys.length, t = keys.map((k) => k[0]), v = keys.map(row), m = v.map((r) => r.map(() => 0));
  for (let c = 0; c < 7; c++) {
    const d = []; for (let i = 0; i < n - 1; i++) d.push((v[i + 1][c] - v[i][c]) / (t[i + 1] - t[i]));
    for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) continue; const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], a = 2 * h1 + h0, b = h1 + 2 * h0; m[i][c] = (a + b) / (a / d[i - 1] + b / d[i]); }
  }
  return (p, out) => {
    let i = 0; while (i < n - 2 && p > t[i + 1]) i++;
    const h = t[i + 1] - t[i], s = Math.min(1, Math.max(0, (p - t[i]) / h)), s2 = s * s, s3 = s2 * s;
    for (let c = 0; c < 7; c++) out[c] = (2 * s3 - 3 * s2 + 1) * v[i][c] + (s3 - 2 * s2 + s) * h * m[i][c] + (3 * s2 - 2 * s3) * v[i + 1][c] + (s3 - s2) * h * m[i + 1][c];
    return out;
  };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function startHero(root) {
  const canvas = root.querySelector('canvas'), beats = [...root.querySelectorAll('[data-beat]')], base = root.dataset.media, stop = new AbortController();
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const bg = new Color().setRGB(0xf1 / 255, 0xe5 / 255, 0xf3 / 255); // written as-is: the bakes are display colours, stored at a power of 0.6 so dark walls keep their detail
  gl.outputColorSpace = 'srgb-linear'; gl.setClearColor(bg, 1);
  const tl = new TextureLoader(), tex = (n) => tl.loadAsync(base + n + '.webp').then((t) => { t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 16; return t; });
  const file = root.dataset.model, model = file.endsWith('.json') ? fetch(file).then((r) => r.json()).then(([b]) => new GLTFLoader().parseAsync(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer, '')) : new GLTFLoader().loadAsync(file);
  const [glb, f0, f1, t0, t1, l1, ...wall] = await Promise.all([model, ...['floor0', 'floor1', 'top0', 'top1', 'low1', ...WALL.map((w) => 'wall-' + w[2])].map(tex)]);
  const u = { value: 0 }, g = { value: 1 }, B = { value: bg };
  const mk = (a, b, floor) => new ShaderMaterial({ uniforms: { a: { value: a }, b: { value: b }, u, g, B },
    vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform sampler2D a,b;uniform float u,g;uniform vec3 B;varying vec2 v;varying vec3 w;void main(){vec3 c=pow(mix(pow(texture2D(a,v).rgb,vec3(1.6667)),pow(texture2D(b,v).rgb,vec3(1.6667)),u),vec3(g));${floor ? 'c=mix(c,B,smoothstep(8.5,14.,length(w.xy)));' : ''}c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/160.;gl_FragColor=vec4(c,1.);}` });
  const folk = new ShaderMaterial({ uniforms: { g: { value: 1 } }, vertexColors: true, vertexShader: 'varying vec3 c;void main(){c=color.rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float g;varying vec3 c;void main(){gl_FragColor=vec4(pow(mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c)),vec3(g)),1.);}' });
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.03, 120); cam.up.set(0, 0, 1); scene.add(glb.scene);
  let low; glb.scene.traverse((o) => { if (!o.isMesh) return; const n = (o.name || o.parent.name); o.material = n.startsWith('floor') ? mk(f0, f1, true) : n.startsWith('top') ? mk(t0, t1) : n.startsWith('low') ? mk(l1, l1) : folk; if (n.startsWith('low')) low = o; });
  const signs = [];
  wall.forEach((t, i) => {
    const [x, deg] = WALL[i], r = (deg * Math.PI) / 180, w = 0.68, h = w / 1.55; t.flipY = false; t.anisotropy = 8;
    const m = new Matrix4().set(Math.cos(r), 0, Math.sin(r), x, Math.sin(r), 0, -Math.cos(r), -2.86 - (w / 2) * Math.sin(r), 0, 1, 0, 0.62, 0, 0, 0, 1);
    const flat = (frag, uniforms = {}) => new ShaderMaterial({ uniforms, vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: frag });
    const back = new Mesh(new BoxGeometry(w + 0.018, h + 0.018, 0.016), flat('varying vec2 v;void main(){gl_FragColor=vec4(.13,.045,.155,1.);}')), face = new Mesh(new PlaneGeometry(w, h), flat('uniform sampler2D m;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(m,v).rgb*vec3(.97,.955,.975),1.);}', { m: { value: t } }));
    for (const [o, d] of [[back, -0.009], [face, 0.001]]) { o.matrixAutoUpdate = false; o.matrix.copy(m).multiply(new Matrix4().makeTranslation(0, 0, d)); scene.add(o); signs.push(o); }
  });
  const z1 = low.position.z, wide = path(WIDE), tall = path(TALL), k = new Array(7), look = new Vector3();
  let W = 0, Hh = 0, p = -1, target = 0, raised = 0, t00 = 0, px = 0, py = 0, sx = 0, sy = 0, visible = true, raf = 0, last = 0;
  const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; Hh = r.height; gl.setPixelRatio(devicePixelRatio); gl.setSize(W, Hh, false); scroll(); if (p < 0) p = target; };
  const scroll = () => { const r = root.getBoundingClientRect(); target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight * ('hold' in root.dataset ? 1.7 : 1)))); };
  const show = (el, o, y) => { el.style.opacity = o.toFixed(3); el.style.transform = `translateY(${y.toFixed(1)}px)`; el.style.visibility = o < 0.02 ? 'hidden' : 'visible'; };
  function frame(now) {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (!t00) t00 = now;
    p += (target - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(target - p) < 1e-5) p = target;
    raised = Math.max(raised, smooth(0.35, 2.75, (now - t00) / 1000)); if (p > 0.08) raised = Math.max(raised, smooth(0.08, 0.15, p));
    sx += (px - sx) * (1 - Math.exp(-dt * 4)); sy += (py - sy) * (1 - Math.exp(-dt * 4));
    draw();
  }
  function draw() {
    const T = W / Hh < 0.8; (T ? tall : wide)(p, k); u.value = raised; g.value = 1 - 0.36 * smooth(0.22, 0.33, p) * (1 - smooth(0.7, 0.79, p)); // eyes adjusting to the shade
    low.position.z = z1 - (H - 0.03) * (1 - raised);
    const near = p > 0.13 && p < 0.72; for (const o of signs) o.visible = near;
    const amt = T ? 0 : 1 - smooth(0.08, 0.22, p) * 0.95;
    cam.position.set(k[0] + sx * 1.1 * amt, k[1] + sy * 0.7 * amt, k[2]); look.set(k[3], k[4], k[5]);
    cam.aspect = W / Hh; const hf = (k[6] * Math.PI) / 360, asp = T ? cam.aspect : Math.min(cam.aspect, 2.0);
    cam.fov = (Math.atan(Math.tan(hf) / asp) * 360) / Math.PI; if (!T && cam.aspect < 1.5) cam.fov *= 1 + 0.12 * (1 - smooth(0.06, 0.18, p) + smooth(0.77, 0.88, p));
    const dy = T ? 0.3 * (1 - smooth(0.05, 0.15, p)) + 0.2 * smooth(0.78, 0.88, p) - 0.17 * smooth(0.25, 0.34, p) * (1 - smooth(0.6, 0.68, p)) : 0.045 * (1 - smooth(0.05, 0.15, p)), dx = T ? 0 : 0.024 * (1 - smooth(0.05, 0.15, p)); cam.setViewOffset(W, Hh, -dx * W, -dy * Hh, W, Hh); // keeps the model clear of the words and the menu
    cam.lookAt(look); gl.render(scene, cam);
    show(beats[0], 1 - smooth(0.05, 0.12, p), -60 * smooth(0.05, 0.12, p));
    show(beats[1], smooth(0.22, 0.29, p) * (1 - smooth(0.58, 0.63, p)), 36 * (1 - smooth(0.22, 0.29, p)) - 36 * smooth(0.58, 0.63, p));
    show(beats[2], smooth(0.78, 0.85, p), 36 * (1 - smooth(0.78, 0.85, p)));
  }
  const o = { signal: stop.signal, passive: true };
  addEventListener('scroll', scroll, o); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth - 0.5; py = 0.5 - e.clientY / innerHeight; } }, o);
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }); io.observe(root);
  root.hero = { set(v, up = 1) { cancelAnimationFrame(raf); visible = false; io.disconnect(); raised = up; p = target = v; sx = sy = 0; draw(); }, still(key, w, h, up = 1, gm = 1, dy = 0, dx = 0) { this.set(0.5, up); gl.setPixelRatio(1); gl.setSize(w, h, false); g.value = gm; cam.aspect = w / h; cam.fov = (Math.atan(Math.tan((key[2] * Math.PI) / 360) / cam.aspect) * 360) / Math.PI; cam.setViewOffset(w, h, -dx * w, -dy * h, w, h); cam.position.set(...key[0]); cam.lookAt(...key[1]); for (const o of signs) o.visible = key[0][2] < 2; gl.render(scene, cam); return canvas.toDataURL('image/png'); }, get p() { return p; } };
  root.dataset.live = ''; raf = requestAnimationFrame(frame);
  canvas.addEventListener('webglcontextlost', () => { delete root.dataset.live; root.dataset.still = ''; quit(); }, o);
  function quit() { stop.abort(); ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); visible = false; }
  return () => { quit(); gl.dispose(); };
}
