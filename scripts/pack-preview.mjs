// Packs the built site into one shareable page (preview/), with every route kept behind a #name. Not used for the live site.
import fs from 'node:fs'; import path from 'node:path';
const D = 'dist', P = 'preview'; fs.rmSync(P, { recursive: true, force: true }); fs.cpSync(D + '/_astro', P + '/app', { recursive: true }); fs.cpSync(D + '/media', P + '/media', { recursive: true });
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const slug = (p) => p.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
const pages = walk(D).filter((f) => f.endsWith('index.html') && !f.includes('admin')); const css = new Set(), inline = new Set(), out = []; let script;
const local = (s) => s.replace(/(["'(,=]\s*)\/(media|_astro)\//g, '$1$2/').replace(/, \/media\//g, ', media/').replace(/href="(\/[a-z0-9/-]*)(#[a-z-]+)?"/g, (_, p) => `href="#${slug(p)}"`).replace(/<a href="https/g, '<a target="_blank" rel="noopener" href="https');
for (const f of pages) {
  const h = fs.readFileSync(f, 'utf8'); for (const m of h.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)) css.add(m[1].slice(1).replace('_astro', 'app')); for (const m of h.matchAll(/<style>([\s\S]*?)<\/style>/g)) inline.add(m[1]);
  script = h.match(/<script type="module" src="([^"]+)">/)[1].slice(1).replace('_astro', 'app');
  const body = h.match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
  out.push({ id: slug('/' + path.relative(D, path.dirname(f)).replace(/^\.$/, '')), title: h.match(/<title>([^<]*)/)[1], body: local(body).replace('mark.glb', 'mark.json') });
}
for (const f of walk(P + '/app')) if (/\.(css|js)$/.test(f)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/url\((["']?)\/_astro\//g, 'url($1').replace(/(["'`])\/_astro\//g, '$1app/'));
fs.writeFileSync(P + '/media/mark.json', JSON.stringify([fs.readFileSync(D + '/media/mark.glb').toString('base64')])); fs.rmSync(P + '/media/mark.glb');
const home = out.find((p) => p.id === 'home');
fs.writeFileSync(P + '/index.html', `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>Amplified website preview</title>
<meta name="claude:search" content="Preview of the Amplified website, an AI product and consultancy firm. The homepage flies through a 3D model of the logo as you scroll. Includes the Amp Store with twelve products, how we work, results, thinking, about and contact pages. Purple and coral on pale lilac.">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
${[...css].map((c) => `<link rel="stylesheet" href="${c}">`).join('\n')}
<style>${[...inline].join('\n')}</style></head><body><div id="page">${home.body}</div>
${out.map((p) => `<template data-page="${p.id}" data-title="${p.title}">${p.body}</template>`).join('\n')}
<script type="module" src="${script}"></script>
<script type="module">
const at = () => document.querySelector('template[data-page="' + (location.hash.slice(1) || 'home') + '"]');
let now = 'home';
function show(first) {
  const t = at(); if (!t || t.dataset.page === now) return; now = t.dataset.page;
  const swap = () => { document.querySelector('#page').replaceChildren(t.content.cloneNode(true)); document.title = t.dataset.title; scrollTo(0, 0); window.amplified.start(); if (!first) document.querySelector('#main').focus({ preventScroll: true }); };
  document.startViewTransition && !first ? document.startViewTransition(swap) : swap();
}
addEventListener('hashchange', () => show()); show(true);
addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').slice(1) === now) { e.preventDefault(); scrollTo({ top: 0 }); } });
</script></body></html>`);
console.log(out.length, 'pages packed');
