// Audio procédural (WebAudio) : ambiances par époque, effets
let ctx = null, master, musicG, sfxG, noiseBuf, cur = null, timers = [];
export const vol = { music: .5, sfx: .7 };
export function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
  musicG = ctx.createGain(); sfxG = ctx.createGain(); musicG.connect(master); sfxG.connect(master); setVol();
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function setVol() { if (!ctx) return; musicG.gain.value = vol.music * .5; sfxG.gain.value = vol.sfx; }
function osc(type, f, t0, dur, g0, dest, f1) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(g0, t0 + Math.min(.03, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g); g.connect(dest || sfxG); o.start(t0); o.stop(t0 + dur + .05); return o;
}
function noise(t0, dur, g0, fc, q, dest, fc1) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(fc, t0); if (fc1) f.frequency.exponentialRampToValueAtTime(fc1, t0 + dur); f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(g0, t0 + Math.min(.05, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(f); f.connect(g); g.connect(dest || sfxG); s.start(t0); s.stop(t0 + dur + .05);
}
export const sfx = {
  step(kind = 'sand') { if (!ctx) return; const t = ctx.currentTime; if (kind === 'metal') { noise(t, .09, .22, 1800, 3); osc('square', 140, t, .05, .05); } else if (kind === 'stone') noise(t, .1, .25, 900, 2); else noise(t, .12, .22, 500 + Math.random() * 150, 1.2); },
  blip() { if (!ctx) return; osc('sine', 880, ctx.currentTime, .12, .15); },
  pick() { if (!ctx) return; const t = ctx.currentTime; osc('triangle', 660, t, .12, .2); osc('triangle', 990, t + .08, .18, .2); osc('triangle', 1320, t + .16, .25, .15); },
  door() { if (!ctx) return; const t = ctx.currentTime; noise(t, .7, .3, 300, 1, null, 120); osc('sawtooth', 70, t, .6, .1, null, 45); },
  click() { if (!ctx) return; const t = ctx.currentTime; noise(t, .08, .3, 2500, 4); osc('square', 220, t, .06, .06); },
  stone() { if (!ctx) return; const t = ctx.currentTime; noise(t, 1.4, .35, 200, 1, null, 80); osc('sine', 55, t, 1.3, .25, null, 35); },
  ok() { if (!ctx) return; const t = ctx.currentTime;[523, 659, 784, 1046].forEach((f, i) => osc('triangle', f, t + i * .1, .5, .18)); },
  bad() { if (!ctx) return; const t = ctx.currentTime; osc('sawtooth', 150, t, .35, .15, null, 90); },
  talk() { if (!ctx) return; osc('triangle', 300 + Math.random() * 120, ctx.currentTime, .05, .05); },
  warp(dur = 4) { if (!ctx) return; const t = ctx.currentTime; osc('sawtooth', 60, t, dur, .22, null, 900); osc('sine', 120, t, dur, .2, null, 1800); noise(t, dur, .35, 300, .8, null, 6000); },
  arrive() { if (!ctx) return; const t = ctx.currentTime; noise(t, 1.6, .3, 4000, .8, null, 200); osc('sine', 900, t, 1.4, .18, null, 110); },
  jump() { if (!ctx) return; noise(ctx.currentTime, .12, .12, 700, 1); }
};
// ---- Ambiances ----
const SCALES = { egypt: [293.66, 311.13, 369.99, 392, 440, 466.16, 554.37, 587.33], tomb: [110, 116.54, 138.59, 164.81] };
function clear() { timers.forEach(clearInterval); timers = []; if (cur) { const c = cur; c.g.gain.cancelScheduledValues(ctx.currentTime); c.g.gain.setTargetAtTime(0, ctx.currentTime, .6); setTimeout(() => c.nodes.forEach(n => { try { n.stop(); } catch (e) { } }), 2500); } cur = null; }
export function ambience(kind) {
  if (!ctx || kind === (cur && cur.kind)) return; clear(); if (!kind) return;
  const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, 1.2); g.connect(musicG); const nodes = []; cur = { kind, g, nodes };
  const drone = (f, type, gv) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f; og.gain.value = gv; o.connect(og); og.connect(g); o.start(); nodes.push(o); return o; };
  const wind = (gv, fc) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fc; f.Q.value = .6; const og = ctx.createGain(); og.gain.value = gv; const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .13; lg.gain.value = gv * .7; l.connect(lg); lg.connect(og.gain); l.start(); nodes.push(l); s.connect(f); f.connect(og); og.connect(g); s.start(); nodes.push(s); };
  if (kind === 'lab') { drone(55, 'sine', .35); drone(55.4, 'sine', .3); drone(110.3, 'triangle', .06); wind(.04, 3000); const sc = [440, 523.25, 659.25, 783.99]; timers.push(setInterval(() => { if (Math.random() < .5) osc('sine', sc[(Math.random() * 4) | 0] * (Math.random() < .3 ? 2 : 1), ctx.currentTime, 2.5, .05, g); }, 2200)); }
  if (kind === 'egypt') { drone(73.4, 'sine', .22); drone(110, 'sine', .08); wind(.12, 700); const sc = SCALES.egypt; let i = 0; timers.push(setInterval(() => { if (Math.random() < .25) return; i = Math.max(0, Math.min(sc.length - 1, i + ((Math.random() * 5) | 0) - 2)); const f = sc[i]; osc('triangle', f, ctx.currentTime, 1.1, .16, g); osc('sine', f * 2, ctx.currentTime, .6, .04, g); }, 650)); }
  if (kind === 'tomb') { drone(41, 'sine', .5); drone(43.5, 'sine', .4); wind(.05, 250); timers.push(setInterval(() => { if (Math.random() < .5) osc('sine', 1400 + Math.random() * 400, ctx.currentTime, .25, .06, g, 700); else osc('triangle', SCALES.tomb[(Math.random() * 4) | 0], ctx.currentTime, 3, .08, g); }, 1800)); }
  if (kind === 'title') { drone(55, 'sine', .3); drone(82.4, 'sine', .15); wind(.05, 1500); }
}
