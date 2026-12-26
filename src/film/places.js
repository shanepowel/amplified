// Scenes for the other pages, in the same world as world.js. Not sent to visitors: scripts/film.py draws them.
import { InstancedMesh, Mesh, MeshStandardMaterial, BoxGeometry, Object3D, Color } from 'three';
const clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export function places(scene, parts, skin, strokes) {
  const o = new Object3D(), folk = (n) => { const ms = [parts[0], parts[1], parts[2], parts[2]].map((g) => { const m = new InstancedMesh(g, skin, n); m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
    return { tint: (i, c) => ms.forEach((m, j) => m.setColorAt(i, new Color(j === 1 ? '#e9c9bd' : c))), show: (on = true) => ms.forEach((m) => (m.visible = on)), done: () => ms.forEach((m) => { m.instanceMatrix.needsUpdate = true; }),
      at(i, x, y, z, a, step, s = 1.25) { const sw = step === null ? 0 : Math.sin(step) * 0.5, bob = step === null ? 0 : Math.abs(Math.cos(step)) * 0.012, put = (m, h, ry, side) => { o.rotation.order = 'ZYX'; o.position.set(x - Math.sin(a) * side * s, y + Math.cos(a) * side * s, z + (h + bob) * s); o.rotation.set(0, ry, a); o.scale.setScalar(Math.max(s, 1e-4)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }; put(ms[0], 0.38, step === null ? 0 : 0.06, 0); put(ms[1], 0.62, 0, 0); put(ms[2], 0.24, sw, 0.035); put(ms[3], 0.24, -sw, -0.035); } }; };
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), box = (w, d, h, c) => { const m = new Mesh(new BoxGeometry(w, d, h), new MeshStandardMaterial({ color: c, roughness: 0.82 })); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; };
  // About: people come from all sides and make the mark between them
  const spots = strokes.flatMap(({ c, L, pts, th }) => { const n = Math.round(L / 0.52), N = th.length; return Array.from({ length: n }, (_, i) => { const k = Math.min(N - 1, Math.floor(((i + 0.5) / n) * N)), [x, y] = pts[k], a = th[k]; return [-0.36, 0.36].map((w) => ({ x: x - Math.sin(a) * w + (rnd() - 0.5) * 0.12, y: y + Math.cos(a) * w + (rnd() - 0.5) * 0.12, c })); }).flat(); });
  const many = folk(spots.length); spots.forEach((p, i) => { many.tint(i, p.c); const a = Math.atan2(p.y, p.x) + (rnd() - 0.5) * 1.5, r = 9 + rnd() * 9; p.fx = p.x + Math.cos(a) * r; p.fy = p.y + Math.sin(a) * r; p.go = rnd() * 0.36; p.for = 0.4 + r / 80; p.end = -Math.PI / 2 + (rnd() - 0.5) * 0.9; p.o = rnd() * 6; });
  // How we build: nothing crosses the line until a person has approved it
  const cubes = Array.from({ length: 8 }, () => box(1.5, 1.5, 1.5, '#6a2a76')), few = folk(6), purple = new Color('#6a2a76'), coral = new Color('#f4536a'); few.tint(0, '#F4536A'); for (let i = 1; i < 6; i++) few.tint(i, '#2A1030');
  // Contact: two sides, one middle
  const halves = [box(11, 2.4, 1.1, '#f4536a'), box(11, 2.4, 1.1, '#6a2a76')], pair = folk(10); pair.tint(0, '#4a1b55'); pair.tint(1, '#F4536A'); for (let i = 2; i < 10; i++) pair.tint(i, i % 4 ? '#2A1030' : '#F4536A');
  const clear = () => { [many, few, pair].forEach((f) => f.show(false)); [...cubes, ...halves].forEach((b) => (b.visible = false)); };
  return {
    clear,
    gather(u, wide) { clear(); many.show(); spots.forEach((p, i) => { const k = clamp((u - p.go) / p.for), e = 1 - (1 - k) ** 1.6; many.at(i, mix(p.fx, p.x, e), mix(p.fy, p.y, e), 0, k < 1 ? Math.atan2(p.y - p.fy, p.x - p.fx) : p.end, k > 0 && k < 1 ? e * 22 + p.o : null, 1.7); }); many.done(); return wide ? [mix(-5, -2.5, smooth(0, 1, u)), -19, 21, 0, -0.5, 0, 47] : [-2.5, -20, 23, 0, -0.4, 0, 25]; },
    queue(u, wide, goal) { clear(); few.show(); const steps = 3, t = Math.min(u * steps, steps), n = Math.min(steps - 1, Math.floor(t)), f = t - n, moved = n + smooth(0.45, 1, f), S = 3; goal.visible = true; goal.scale.y = 1; goal.position.set(2.4, 0, 0.025);
      cubes.forEach((c, i) => { c.visible = true; c.position.set(0.6 + (moved - i) * S, 0, 0.75); c.material.color.copy(purple).lerp(coral, i < n ? 1 : i === n ? smooth(0.12, 0.36, f) : 0); });
      few.at(0, 0.6, -1.7, 0, Math.PI / 2, null, 1.7); [[-7, 3.4, 0], [4, 4.2, Math.PI], [-3, -4.6, 0], [8, -3.8, Math.PI], [-12, 5, 0]].forEach(([x, y, a], i) => few.at(i + 1, x + u * (3.2 + i * 0.3) * (a ? -1 : 1), y, 0, a, u * 34 + i, 1.5)); few.done(); return wide ? [-6.5, -16.5, 9.5, 0.4, 0, 0.5, 47] : [-6, -15, 11, 0.6, 0, 0.6, 33]; },
    meet(u, wide) { clear(); pair.show(); const gap = mix(5.5, 0, smooth(0, 0.62, u)); halves.forEach((b, i) => { b.visible = true; b.position.set((i ? 1 : -1) * (5.5 + gap), 0, 0.55); }); const w = clamp((u - 0.1) / 0.85), e = 1 - (1 - w) ** 1.4;
      [-1, 1].forEach((s, i) => pair.at(i, s * mix(12, 0.55, e), 0, 1.1, s < 0 ? 0 : Math.PI, w < 1 ? e * 26 : null, 1.7)); for (let i = 2; i < 10; i++) { const s = i % 2 ? 1 : -1; pair.at(i, s * (13 - i * 0.9 - u * 4), [2.6, 3.4, 4.4, -2.6, -3.4, 5.4, 2.9, -2.9][i - 2], 0, s > 0 ? Math.PI : 0, u * 36 + i, 1.45); } pair.done(); return wide ? [-3, -18, 9.5, 0, 0, 0.7, 46] : [-3, -17, 12, 0, 0, 0.7, 31]; },
  };
}
