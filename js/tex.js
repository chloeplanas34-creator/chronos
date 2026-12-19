// Textures procédurales (canvas) + glyphes hiéroglyphiques
import * as THREE from '../lib/three.module.js';

export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
function speck(g, w, h, n, cols, sz, r) { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(r() * w, r() * h, sz * (.5 + r()), sz * (.5 + r())); } }
function blocks(g, w, h, bw, bh, base, jc, r, vary = 18) {
  for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) {
    const d = (r() - .5) * vary; g.fillStyle = `rgb(${base[0] + d},${base[1] + d},${base[2] + d * .8})`; g.fillRect(x, y, bw, bh);
    g.strokeStyle = jc; g.lineWidth = 2; g.strokeRect(x, y, bw, bh);
  }
}

// ---------- Glyphes (boîte unité centrée) ----------
export const GLYPHS = {
  soleil: 'Soleil (Rê)', eau: 'Eau (Hâpy)', vie: 'Vie (Ânkh)', oeil: 'Œil (Oudjat)', scarabee: 'Scarabée (Khépri)', oiseau: 'Oiseau (Bénou)'
};
export function drawGlyph(g, name, cx, cy, s, col) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = .085; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  switch (name) {
    case 'soleil': g.arc(0, 0, .34, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, .08, 0, 7); g.fill(); break;
    case 'eau': for (let i = -1; i <= 1; i++) { g.moveTo(-.36, i * .22); for (let k = 0; k < 4; k++) g.lineTo(-.36 + (k + .5) * .18, i * .22 + (k % 2 ? .1 : -.1)); g.lineTo(.36, i * .22); } g.stroke(); break;
    case 'vie': g.ellipse(0, -.22, .14, .2, 0, 0, 7); g.moveTo(0, -.02); g.lineTo(0, .42); g.moveTo(-.26, .12); g.lineTo(.26, .12); g.stroke(); break;
    case 'oeil': g.moveTo(-.4, 0); g.quadraticCurveTo(0, -.34, .4, 0); g.quadraticCurveTo(0, .22, -.4, 0); g.stroke(); g.beginPath(); g.arc(0, -.02, .1, 0, 7); g.fill(); g.beginPath(); g.moveTo(-.05, .12); g.lineTo(-.1, .4); g.moveTo(.18, .1); g.quadraticCurveTo(.3, .3, .1, .4); g.stroke(); break;
    case 'scarabee': g.ellipse(0, .05, .22, .3, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(0, -.32, .09, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, -.2); g.lineTo(0, .35); for (const y of [-.05, .1, .25]) { g.moveTo(-.22, y); g.lineTo(-.4, y + .08); g.moveTo(.22, y); g.lineTo(.4, y + .08); } g.stroke(); break;
    case 'oiseau': g.ellipse(-.04, .08, .3, .16, -.2, 0, 7); g.stroke(); g.beginPath(); g.arc(.28, -.12, .09, 0, 7); g.fill(); g.beginPath(); g.moveTo(.36, -.12); g.lineTo(.46, -.06); g.moveTo(-.3, .02); g.lineTo(-.46, -.18); g.moveTo(-.05, .24); g.lineTo(-.05, .42); g.moveTo(.06, .24); g.lineTo(.08, .42); g.stroke(); break;
  }
  g.restore();
}
const urlCache = {};
export function glyphURL(name, size = 96, col = '#3a2410', bg = null) {
  const k = name + size + col + bg; if (urlCache[k]) return urlCache[k];
  const c = cv(size, size, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, size, size); } drawGlyph(g, name, size / 2, size / 2, size * .8, col); });
  return urlCache[k] = c.toDataURL();
}

// ---------- Générateurs ----------
const GEN = {
  sand(g, w, h, r) {
    g.fillStyle = '#d8b673'; g.fillRect(0, 0, w, h); speck(g, w, h, 14000, ['#e8cc8c', '#c9a45e', '#bf9a55', '#efd9a0'], 2, r);
    g.globalAlpha = .1; for (let y = 0; y < h; y += 10) { g.strokeStyle = r() > .5 ? '#fff' : '#6b4a1a'; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .04 + y) * 4); g.stroke(); } g.globalAlpha = 1;
  },
  earth(g, w, h, r) { g.fillStyle = '#a98558'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#b8946a', '#8f6e44', '#c4a477', '#7d5e3a'], 2, r); },
  field(g, w, h, r) { g.fillStyle = '#5e8a3c'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#6fa047', '#4b7430', '#82b455', '#3f6628'], 2, r); g.globalAlpha = .25; g.fillStyle = '#2d4a1a'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h); g.globalAlpha = 1; },
  sandstone(g, w, h, r) { blocks(g, w, h, 128, 64, [204, 170, 112], '#7a5d33', r, 22); speck(g, w, h, 6000, ['#e0c58c', '#a98550', '#b99863'], 2, r); },
  limestone(g, w, h, r) { blocks(g, w, h, 128, 64, [232, 220, 190], '#a89a78', r, 14); speck(g, w, h, 5000, ['#fff6dc', '#c9bb98'], 2, r); },
  brick(g, w, h, r) { blocks(g, w, h, 64, 32, [170, 124, 82], '#6e4a2a', r, 26); speck(g, w, h, 5000, ['#c29669', '#8a6038', '#4f3a22'], 2, r); },
  plaster(g, w, h, r) { g.fillStyle = '#e8d6ac'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#f4e6c2', '#d6c196', '#c9b284'], 2, r); },
  wood(g, w, h, r) { g.fillStyle = '#6b4423'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(${30 + r() * 40},${15 + r() * 20},5,.35)`; g.fillRect(x, 0, 1 + r() * 2, h); } g.strokeStyle = '#2f1c0c'; g.lineWidth = 3; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } },
  rock(g, w, h, r) { g.fillStyle = '#8a7a66'; g.fillRect(0, 0, w, h); speck(g, w, h, 12000, ['#9d8d78', '#6f6252', '#b3a38c', '#5a4f42'], 3, r); },
  labfloor(g, w, h, r) { g.fillStyle = '#222b37'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0c1118'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); g.strokeStyle = '#2d6f8f'; g.lineWidth = 2; g.strokeRect(10, 10, w - 20, h - 20); speck(g, w, h, 2500, ['#2d3846', '#1a222d'], 2, r); g.fillStyle = '#5ad7ff'; g.globalAlpha = .6; g.fillRect(w / 2 - 20, h - 8, 40, 3); g.globalAlpha = 1; },
  labwall(g, w, h, r) { g.fillStyle = '#d7dfe8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a97a6'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.fillStyle = '#9aa7b5'; for (let i = 0; i < 6; i++) g.fillRect(24 + i * 12, 40, 7, 40); g.fillStyle = '#5ad7ff'; g.fillRect(0, h - 24, w, 4); speck(g, w, h, 2000, ['#c7d0da', '#e8eef5'], 2, r); },
  metal(g, w, h, r) { g.fillStyle = '#5a6572'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y++) { g.fillStyle = `rgba(${150 + r() * 80},${160 + r() * 80},${170 + r() * 80},.12)`; g.fillRect(0, y, w, 1); } g.strokeStyle = '#2b333c'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); },
  water(g, w, h, r) { g.fillStyle = '#2f7a96'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,240,255,.35)'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10, y - 4, x + 20, y + 4, x + 32, y); g.stroke(); } },
  cloth(g, w, h, r) { g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < w; i += 2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } },
  stripes(g, w, h) { const cols = ['#b8352b', '#f2ece0', '#2f5da8', '#f2ece0']; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 4]; g.fillRect(i * w / 8, 0, w / 8, h); } },
  glyphwall(g, w, h, r) {
    blocks(g, w, h, 256, 128, [208, 176, 120], '#7a5d33', r, 16); speck(g, w, h, 4000, ['#e0c58c', '#a98550'], 2, r);
    g.fillStyle = '#2d5da8'; g.fillRect(0, 0, w, 14); g.fillStyle = '#b8352b'; g.fillRect(0, 14, w, 6);
    const names = Object.keys(GLYPHS); let i = 0;
    for (let y = 44; y < h - 20; y += 52) for (let x = 24; x < w - 20; x += 46) drawGlyph(g, names[(r() * 6) | 0], x, y, 30, 'rgba(70,45,20,.85)');
  },
  banner(g, w, h) { g.fillStyle = '#7a1f1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c26a'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); drawGlyph(g, 'oeil', w / 2, h / 2, w * .55, '#e8c26a'); },
  carpet(g, w, h, r) { g.fillStyle = '#6b1f2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c26a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); speck(g, w, h, 3000, ['#7d2a36', '#5a1822'], 2, r); },
  star(g, w, h, r) { g.fillStyle = '#050810'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, ['#fff', '#9cf', '#fda'], 1.5, r); }
};
const base = {};
export function tex(name, size = 256) {
  if (!base[name]) {
    const r = rng(hash(name));
    const s = (name === 'sand' || name === 'sandstone' || name === 'glyphwall') ? 512 : size;
    const c = cv(s, s, (g, w, h) => GEN[name](g, w, h, r));
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; base[name] = t;
  }
  return base[name];
}
// Texture de plaque avec un glyphe (anneaux, tablettes...)
export function glyphTex(name, bg = '#c9a45e', fg = '#3a2410') {
  const k = 'gt' + name + bg; if (base[k]) return base[k];
  const c = cv(128, 128, g => { g.fillStyle = bg; g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 800, ['#00000018', '#ffffff18'], 2, rng(5)); drawGlyph(g, name, 64, 64, 96, fg); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return base[k] = t;
}
export function textTex(lines, w = 512, h = 256, bg = '#06121c', fg = '#5ad7ff', size = 26) {
  const c = cv(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${size}px monospace`; lines.forEach((l, i) => g.fillText(l, 16, 36 + i * (size + 6))); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function radialTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = cv(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
