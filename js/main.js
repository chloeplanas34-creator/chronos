// CHRONOS — cœur du jeu : rendu, joueur FPS, collisions, interactions, dialogues, voyage, sauvegarde
import * as THREE from '../lib/three.module.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { S, reset, save, load, hasSave, wipe, settings, loadSettings, saveSettings } from './state.js';
import * as story from './story.js';
import { f, has, ever, give, setF, take, meet, tick, hooks, DIALOGUES, ITEMS, missionById, curObjective } from './story.js';
import * as ui from './ui.js';
import { $, H } from './ui.js';
import * as A from './audio.js';
import { buildLab } from './lab.js';
import { buildEgypt } from './egypt.js';

loadSettings(); A.vol.music = settings.music; A.vol.sfx = settings.sfx;
const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!new URLSearchParams(location.search).get('test') });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const camera = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, .08, 1800); camera.rotation.order = 'YXZ';
const pmrem = new THREE.PMREMGenerator(renderer); const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * settings.quality * (touch ? .8 : 1)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); const w = $('warp'); w.width = innerWidth / 2; w.height = innerHeight / 2; }
addEventListener('resize', resize); resize();

// ---------------- Joueur ----------------
const pl = { x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, ground: true, r: .34, h: 1.75, eye: 1.62, camY: 0, bob: 0, step: 0, vx: 0, vz: 0, speed: 0, slow: false };
const STEP = .55, G = 22, JUMP = 7.2;
const worlds = {}; let W = null; let rig = null; let state = 'title'; // title | play | dialog | panel | travel | pause
let lockWanted = false; const keys = {}; const jp = {}; let lookDX = 0, lookDY = 0, joy = { x: 0, y: 0 }, touchRun = false;
const lamp = new THREE.SpotLight(0xdff6ff, 0, 38, .5, .55, 1.2); lamp.position.set(.15, -.1, 0); lamp.target.position.set(0, 0, -5); camera.add(lamp, lamp.target);
const clock = new THREE.Clock(); let T = 0, autosave = 0, zoneAmb = 1, zoneFog = null, flashAmt = 0, shakeAmt = 0, shakeT = 0, curTarget = null, lampOn = false, trav = null, lastPlace = '';

function getWorld(id) { if (!worlds[id]) worlds[id] = id === 'lab' ? buildLab() : buildEgypt(); return worlds[id]; }

// ---------------- Éclairage (rig par monde) ----------------
function makeRig(w) {
  const sc = w.scene; const L = w.light; const r = {};
  r.hemi = new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]); sc.add(r.hemi);
  r.sun = new THREE.DirectionalLight(0xffffff, 1); r.sun.castShadow = true; r.sun.shadow.bias = -.0004; r.sun.shadow.normalBias = .06; sc.add(r.sun, r.sun.target);
  r.pool = []; for (let i = 0; i < 6; i++) { const p = new THREE.PointLight(0xffffff, 0, 10, 1.6); sc.add(p); r.pool.push(p); }
  if (w.id === 'lab') { sc.environment = envTex; sc.fog = new THREE.FogExp2(w.sky.fog, w.sky.fogD); } else { sc.fog = new THREE.FogExp2(0xdccba6, .004); }
  w.rig = r; applyShadowQuality(w);
}
function applyShadowQuality(w) { const r = w.rig; if (!r) return; r.sun.castShadow = settings.shadows; const s = w.shadowSize, sh = r.sun.shadow; sh.mapSize.set(settings.quality < 1 ? 1024 : 2048, settings.quality < 1 ? 1024 : 2048); sh.camera.left = sh.camera.bottom = -s; sh.camera.right = sh.camera.top = s; sh.camera.near = 1; sh.camera.far = 220; sh.camera.updateProjectionMatrix(); if (sh.map) { sh.map.dispose(); sh.map = null; } }
function updateLighting(dt) {
  const w = W, r = w.rig, sl = w.sunLight; const ft = Math.min(1, dt * 2.5);
  // zones (intérieurs sombres, tombeau…)
  let tz = null; for (const z of w.zones) if (pl.x > z.x0 && pl.x < z.x1 && pl.z > z.z0 && pl.z < z.z1) { tz = z; break; }
  const tAmb = tz ? tz.amb : 1; zoneAmb += (tAmb - zoneAmb) * ft; zoneFog = tz && tz.fog ? tz : null;
  if (w.id === 'lab') { r.hemi.intensity = w.light.hemi[2]; r.sun.color.set(0xdfeeff); r.sun.intensity = .9; r.sun.position.set(pl.x + 8, 40, pl.z + 5); r.sun.target.position.set(pl.x, 0, pl.z); w.scene.fog.density = w.sky.fogD; w.scene.fog.color.set(w.sky.fog); w.scene.background.set(w.sky.bg); }
  else {
    const amb = zoneAmb; r.hemi.color.copy(sl.hemiSky); r.hemi.groundColor.copy(sl.hemiGnd); r.hemi.intensity = sl.hemi * (.15 + .85 * amb) * .95;
    r.sun.color.copy(sl.sunCol); r.sun.intensity = sl.sunI * (amb < .5 ? amb * 1.2 : 1); const d = sl.moon ? sl.dir.clone().negate() : sl.dir; r.sun.position.set(pl.x + d.x * 90, Math.max(8, d.y * 90 + (sl.moon ? 0 : 0)), pl.z + d.z * 90); if (sl.moon) { r.sun.position.y = Math.abs(sl.dir.y) * 90 + 20; } r.sun.target.position.set(pl.x, 0, pl.z);
    const fc = zoneFog ? new THREE.Color(zoneFog.fog) : sl.fogColor; w.scene.fog.color.lerp(fc, ft); const wd = (w.wind || 0) * .0045; const fd = zoneFog ? zoneFog.fogD : .0036 + wd; w.scene.fog.density += (fd - w.scene.fog.density) * ft;
  }
  // pool de lumières ponctuelles : les 6 plus proches
  const cand = []; for (const s of w.spots) { const k = s.on ? s.on() : 1; if (k <= .02) continue; const d = Math.hypot(s.x - pl.x, s.z - pl.z, (s.y - pl.y - 1.5) * .6); cand.push([d - s.d * .25, s, k]); }
  cand.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < 6; i++) { const p = r.pool[i], c = cand[i]; if (!c) { p.intensity = 0; continue; } const s = c[1]; p.position.set(s.x, s.y, s.z); p.color.set(s.color); p.distance = s.d; p.intensity = s.i * c[2] * (s.fl ? 1 + Math.sin(T * 11 + s.x) * .08 + (Math.random() - .5) * .08 : 1) * (w.id === 'lab' ? 1.2 : 1.5); }
  lamp.intensity = lampOn ? 26 : 0;
}

// ---------------- Collisions & déplacement ----------------
function groundAt(x, z, y) {
  let g = 0; const rr = .22;
  for (const c of W.cols) { if (!c.on) continue; if (x + rr > c.x0 && x - rr < c.x1 && z + rr > c.z0 && z - rr < c.z1 && c.y1 <= y + STEP + .001 && c.y1 > g && c.y0 < y + STEP) g = c.y1; }
  return g;
}
function resolve() {
  const r = pl.r;
  for (let it = 0; it < 2; it++) for (const c of W.cols) {
    if (!c.on || c.y1 <= pl.y + STEP + .001 || c.y0 >= pl.y + pl.h) continue;
    const cx = Math.max(c.x0, Math.min(pl.x, c.x1)), cz = Math.max(c.z0, Math.min(pl.z, c.z1)); const dx = pl.x - cx, dz = pl.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; pl.x += dx * k; pl.z += dz * k; }
    else { const l = pl.x - c.x0, rr2 = c.x1 - pl.x, t = pl.z - c.z0, b = c.z1 - pl.z, m = Math.min(l, rr2, t, b); if (m === l) pl.x = c.x0 - r; else if (m === rr2) pl.x = c.x1 + r; else if (m === t) pl.z = c.z0 - r; else pl.z = c.z1 + r; }
  }
  const b = W.bounds; pl.x = Math.max(b.x0, Math.min(b.x1, pl.x)); pl.z = Math.max(b.z0, Math.min(b.z1, pl.z));
}
let stepSurface = () => W.id === 'lab' ? 'metal' : (pl.z < -50 && Math.abs(pl.x) < 20) || (pl.x < -79 && pl.z > -22 && pl.z < -8) ? 'stone' : 'sand';
function updatePlayer(dt, inp) {
  const sp = pl.slow ? 1.7 : inp.run ? 6.2 : 3.4; let fx = 0, fz = 0;
  const ix = inp.x, iz = inp.z, len = Math.hypot(ix, iz) || 1, m = Math.min(1, len);
  const sy = Math.sin(pl.yaw), cy = Math.cos(pl.yaw); // avant = (-sin, -cos)
  fx = (-sy * iz + cy * ix) / len * m * sp; fz = (-cy * iz - sy * ix) / len * m * sp; if (len < .001) { fx = fz = 0; }
  const acc = pl.ground ? 14 : 3.5; pl.vx += (fx - pl.vx) * Math.min(1, dt * acc); pl.vz += (fz - pl.vz) * Math.min(1, dt * acc);
  const ox = pl.x, oz = pl.z; const n = Math.max(1, Math.ceil(Math.hypot(pl.vx, pl.vz) * dt / .25)); for (let i = 0; i < n; i++) { pl.x += pl.vx * dt / n; resolve(); pl.z += pl.vz * dt / n; resolve(); }
  pl.speed = dt > 1e-5 ? Math.hypot(pl.x - ox, pl.z - oz) / dt : 0;
  if (inp.jump && pl.ground) { pl.vy = JUMP; pl.ground = false; A.sfx.jump(); }
  pl.vy -= G * dt; pl.y += pl.vy * dt; const sup = groundAt(pl.x, pl.z, pl.y);
  if (pl.y <= sup + .001 && pl.vy <= 0) { pl.y = sup; pl.vy = 0; pl.ground = true; } else if (pl.ground && pl.vy <= 0 && pl.y - sup < STEP && pl.y - sup > 0 && !inp.jump) { pl.y = sup; pl.vy = 0; } else pl.ground = pl.y <= sup + .001;
  if (pl.y < -3 && W.id === 'egypte') { pl.y = 0; }
  if (pl.ground && pl.speed > .8) { pl.bob += dt * pl.speed * 1.9; pl.step += pl.speed * dt; if (pl.step > (inp.run ? 2.6 : 1.9)) { pl.step = 0; A.sfx.step(stepSurface()); } } else pl.bob *= .9;
  const upd = pl.y - pl.camY; pl.camY += upd * Math.min(1, dt * (upd > 0 ? 14 : 22));
}
function applyCamera(dt) {
  const bobY = Math.sin(pl.bob * 2) * .035 * Math.min(1, pl.speed / 3), bobX = Math.cos(pl.bob) * .02 * Math.min(1, pl.speed / 3);
  let sx = 0, sy = 0; if (shakeT > 0) { shakeT -= dt; const k = Math.min(1, shakeT) * shakeAmt; sx = (Math.random() - .5) * k * .5; sy = (Math.random() - .5) * k * .5; }
  camera.position.set(pl.x + Math.cos(pl.yaw) * bobX, pl.camY + pl.eye + bobY + sy * .3, pl.z - Math.sin(pl.yaw) * bobX);
  camera.rotation.set(pl.pitch + sy * .1, pl.yaw + sx * .1, 0); let fov = settings.fov; if (trav) fov += trav.fovBoost || 0; if (Math.abs(camera.fov - fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ---------------- Entrées ----------------
addEventListener('keydown', e => {
  if (e.repeat && !['KeyW'].includes(e.code)) { if (state === 'play') keys[e.code] = true; return; } keys[e.code] = true; A.init();
  if (state === 'dialog') { if (e.key >= '1' && e.key <= '9') ui.dialogKey(+e.key - 1); if (e.code === 'Escape') endDialog(); return; }
  if (state === 'play') {
    if (e.code === 'KeyE') jp.interact = true; if (e.code === 'Space') { jp.jump = true; e.preventDefault(); } if (e.code === 'KeyF') toggleLamp();
    if (e.code === 'KeyI') openUI('inv'); if (e.code === 'KeyJ') openUI('journal'); if (e.code === 'KeyM') openUI('map'); if (e.code === 'Escape' || e.code === 'KeyP') openPause();
    if (e.code.startsWith('Control') || e.code === 'KeyC') pl.slow = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  } else if (state === 'panel' || state === 'pause') { if (e.code === 'Escape' || (['KeyI', 'KeyJ', 'KeyM'].includes(e.code) && ui.overlayKind() === 'panel') || (e.code === 'KeyE' && ui.overlayKind() === 'doc')) closeUI(); if (ui.overlayKind() === 'panel' && state === 'panel') { if (e.code === 'KeyI') { } } }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code.startsWith('Control') || e.code === 'KeyC') pl.slow = false; });
document.addEventListener('mousemove', e => { if (state === 'play' && document.pointerLockElement === canvas) { lookDX += e.movementX; lookDY += e.movementY; } });
canvas.addEventListener('mousedown', () => { if (state === 'play' && !touch && document.pointerLockElement !== canvas) lock(); });
function lock() { if (!touch && canvas.requestPointerLock) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } } }
function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && !touch && !window.__test) openPause(); });
// tactile
if (touch) {
  $('touch').classList.remove('hidden'); const joyEl = $('joy'), knob = $('joyk'); let jid = null, lid = null, lx = 0, ly = 0;
  joyEl.addEventListener('touchstart', e => { jid = e.changedTouches[0].identifier; e.preventDefault(); }, { passive: false });
  joyEl.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === jid) { const r = joyEl.getBoundingClientRect(); let dx = (t.clientX - r.left - 65) / 50, dy = (t.clientY - r.top - 65) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; knob.style.transform = `translate(${dx * 35}px,${dy * 35}px)`; } e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === jid) { jid = null; joy.x = joy.y = 0; knob.style.transform = ''; } }; joyEl.addEventListener('touchend', end); joyEl.addEventListener('touchcancel', end);
  canvas.addEventListener('touchstart', e => { for (const t of e.changedTouches) if (lid === null && t.clientX > innerWidth * .3) { lid = t.identifier; lx = t.clientX; ly = t.clientY; } A.init(); }, { passive: true });
  canvas.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === lid && state === 'play') { lookDX += (t.clientX - lx) * 1.6; lookDY += (t.clientY - ly) * 1.6; lx = t.clientX; ly = t.clientY; } }, { passive: true });
  const le = e => { for (const t of e.changedTouches) if (t.identifier === lid) lid = null; }; canvas.addEventListener('touchend', le); canvas.addEventListener('touchcancel', le);
  const tb = (id, fn) => $(id).addEventListener('touchstart', e => { e.preventDefault(); A.init(); fn(); }, { passive: false });
  tb('tE', () => { if (state === 'play') jp.interact = true; }); tb('tJ', () => { if (state === 'play') jp.jump = true; }); tb('tR', () => { touchRun = !touchRun; $('tR').style.background = touchRun ? 'rgba(232,194,106,.5)' : ''; });
  tb('tI', () => state === 'play' && openUI('inv')); tb('tQ', () => state === 'play' && openUI('journal')); tb('tF', toggleLamp); tb('tM', () => state === 'play' ? openPause() : closeUI());
}
function gatherInput() {
  let x = 0, z = 0; if (keys.KeyW || keys.KeyZ || keys.ArrowUp) z += 1; if (keys.KeyS || keys.ArrowDown) z -= 1; if (keys.KeyA || keys.KeyQ || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1;
  if (touch) { x += joy.x; z -= joy.y; }
  const i = { x, z, run: keys.ShiftLeft || keys.ShiftRight || touchRun || (touch && Math.hypot(joy.x, joy.y) > .95), jump: jp.jump }; return i;
}

// ---------------- Interactions ----------------
function segBlocked(ex, ey, ez, px, py, pz) {
  const dx = px - ex, dz = pz - ez; const ym = (ey + py) / 2;
  for (const c of W.cols) {
    if (!c.on || c.y1 < ym - .2 || c.y0 > ym + .2) continue;
    if (px > c.x0 - .7 && px < c.x1 + .7 && pz > c.z0 - .7 && pz < c.z1 + .7) continue; if (ex > c.x0 && ex < c.x1 && ez > c.z0 && ez < c.z1) continue;
    let t0 = 0, t1 = .93; const chk = (p, q, lo, hi) => { if (Math.abs(q) < 1e-9) return p >= lo && p <= hi; let a = (lo - p) / q, b = (hi - p) / q; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); return t0 <= t1; };
    if (chk(ex, dx, c.x0, c.x1) && chk(ez, dz, c.z0, c.z1) && t0 <= t1) return true;
  }
  return false;
}
function findTarget() {
  const E = camera.position, F = new THREE.Vector3(); camera.getWorldDirection(F); let best = null, bs = 1e9;
  for (const it of W.inter) {
    const lab = it.label(); if (!lab) continue; const vx = it.x - E.x, vy = it.y - E.y, vz = it.z - E.z, d = Math.hypot(vx, vy, vz); if (d > it.reach) continue;
    const t = (vx * F.x + vy * F.y + vz * F.z); if (t < .15) continue; const perp = Math.sqrt(Math.max(0, d * d - t * t)); if (perp > it.aim) continue;
    const sc = perp / it.aim + d * .08; if (sc >= bs) continue; if (segBlocked(E.x, E.y, E.z, it.x, it.y, it.z)) continue; bs = sc; best = { it, lab };
  }
  return best;
}
const ctx = {
  player: pl, sfx: A.sfx, toast: (m, k) => ui.toast(m, k), sub: (w, t, ms) => ui.sub(w, t, ms), read: (t, x, o) => readDoc(t, x, o), talk: n => startDialog(n), talkId: id => startDialog({ id, dlg: id, name: DIALOGUES[id].name }),
  openJournal: () => openUI('journal'), openTravel: () => { state = 'panel'; unlock(); ui.openTravel(); }, confirmReturn, flash: () => { flashAmt = 1; }, shake: (a, t) => { shakeAmt = a * 3; shakeT = t; }
};
function readDoc(title, text, o) { state = 'panel'; unlock(); ui.doc(title, text, o); }
function doInteract() {
  if (!curTarget) return; const it = curTarget.it; A.sfx.blip(); try { it.run(ctx); } catch (e) { console.error(e); } afterChange();
}
function tryUse(id) {
  const E = camera.position; let best = null, bd = 1e9;
  for (const it of W.inter) { if (!it.accepts || !it.accepts.includes(id) || !it.label()) continue; const d = Math.hypot(it.x - pl.x, it.z - pl.z, (it.y - E.y) * .5); if (d < (it.reach + 1.2) && d < bd) { bd = d; best = it; } }
  if (!best) { ui.toast('Rien à faire ici avec cet objet.', ''); return; } closeUI(); setTimeout(() => { state = 'play'; best.run(ctx); afterChange(); }, 50);
}
function toggleLamp() { if (!has('lamp')) { ui.toast('Vous n\'avez pas de lampe.', ''); return; } lampOn = !lampOn; A.sfx.click(); }

// ---------------- Dialogues ----------------
let dnpc = null;
function startDialog(npc) {
  const d = DIALOGUES[npc.dlg]; if (!d) return; dnpc = npc; npc.talking = true; state = 'dialog'; unlock(); ui.prompt(null); { const mk = npc.id in ui.CHARS ? npc.id : npc.dlg in ui.CHARS ? npc.dlg : null; if (mk) meet(mk); }
  showNode(d, d.start()); A.sfx.blip();
}
function showNode(d, id) {
  const n = d.nodes[id]; if (!n) return endDialog(); if (n.do) n.do(); afterChange();
  const text = typeof n.t === 'function' ? n.t() : n.t; const ch = (n.c || []).filter(c => (!c.if || c.if()) && (!c.item || has(c.item)));
  ui.dialogShow(d.name, text, ch.length ? ch : [{ t: 'Continuer', end: true }], c => { if (c.do) c.do(); if (c.end || !c.go) { endDialog(); } else showNode(d, c.go); afterChange(); });
}
function endDialog() { if (dnpc) { dnpc.talking = false; } dnpc = null; ui.dialogHide(); state = 'play'; lock(); afterChange(); doSave(); }

// ---------------- Panneaux & pause ----------------
function openUI(tab) { if (state !== 'play') return; state = 'panel'; unlock(); ui.openPanel(tab); }
function openPause() { if (state !== 'play') return; state = 'pause'; unlock(); ui.openMenu('pause'); }
function closeUI() { ui.closeOverlay(); if (state === 'panel' || state === 'pause') { state = 'play'; lock(); } }
H.closeUI = closeUI; H.useItem = id => { const it = ITEMS[id]; if (id === 'lamp') { toggleLamp(); ui.toast(lampOn ? 'Lampe allumée' : 'Lampe éteinte'); } else if (it.doc) ui.doc(it.doc, it.text); else tryUse(id); };
H.hasKit = () => ever('lamp') && ever('stabilizer'); H.save = doSave; H.refreshHud = () => ui.setObjective();
H.toTitle = () => { doSave(); ui.closeOverlay(); state = 'title'; $('hud').classList.add('hidden'); $('title').classList.remove('hidden'); $('bContinue').disabled = !hasSave(); A.ambience('title'); };
H.applySettings = () => { camera.fov = settings.fov; camera.updateProjectionMatrix(); resize(); for (const k in worlds) applyShadowQuality(worlds[k]); };
H.wipe = () => { wipe(); $('bContinue').disabled = true; };
H.travel = id => beginTravel(id);
H.drawMap = drawMap;
async function confirmReturn() { state = 'panel'; unlock(); const ok = await ui.confirmBox('Activer la balise et retourner à la base temporelle ? Vous pourrez revenir en Égypte par la machine.', 'Retourner à la base'); state = 'play'; lock(); if (ok) { if (f('fracture_closed')) setF('back_lab'); beginReturn(); } }

// ---------------- Carte ----------------
function drawMap(c) {
  const g = c.getContext('2d'), b = W.bounds, w = c.width, h = c.height; g.fillStyle = '#050a12'; g.fillRect(0, 0, w, h);
  const pad = 30, sc = Math.min((w - pad * 2) / (b.x1 - b.x0), (h - pad * 2) / (b.z1 - b.z0)); const ox = (w - (b.x1 - b.x0) * sc) / 2, oz = (h - (b.z1 - b.z0) * sc) / 2; const X = x => ox + (x - b.x0) * sc, Z = z => oz + (z - b.z0) * sc;
  g.strokeStyle = 'rgba(90,215,255,.15)'; g.lineWidth = 1; for (let x = Math.ceil(b.x0 / 10) * 10; x < b.x1; x += 10) { g.beginPath(); g.moveTo(X(x), Z(b.z0)); g.lineTo(X(x), Z(b.z1)); g.stroke(); } for (let z = Math.ceil(b.z0 / 10) * 10; z < b.z1; z += 10) { g.beginPath(); g.moveTo(X(b.x0), Z(z)); g.lineTo(X(b.x1), Z(z)); g.stroke(); }
  g.font = '13px Segoe UI'; g.textAlign = 'center'; let n = 0;
  for (const p of W.places) if (S.discovered.includes(W.id + ':' + p.id)) { n++; g.fillStyle = 'rgba(232,194,106,.12)'; g.strokeStyle = 'rgba(232,194,106,.7)'; g.lineWidth = 2; g.fillRect(X(p.x0), Z(p.z0), (p.x1 - p.x0) * sc, (p.z1 - p.z0) * sc); g.strokeRect(X(p.x0), Z(p.z0), (p.x1 - p.x0) * sc, (p.z1 - p.z0) * sc); g.fillStyle = '#fff'; g.fillText(p.name, X((p.x0 + p.x1) / 2), Z((p.z0 + p.z1) / 2) + 4); }
  if (!n) { g.fillStyle = '#8fa3b5'; g.fillText('Explorez pour découvrir des lieux.', w / 2, h / 2); }
  const tg = targetInfo(); if (tg && tg.at) { g.strokeStyle = '#e8c26a'; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.arc(X(tg.at[0]), Z(tg.at[1]), tg.at[2] * sc, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#e8c26a'; g.save(); g.translate(X(tg.at[0]), Z(tg.at[1])); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); }
  g.save(); g.translate(X(pl.x), Z(pl.z)); g.rotate(-pl.yaw + Math.PI); g.fillStyle = '#5ad7ff'; g.beginPath(); g.moveTo(0, 10); g.lineTo(-7, -8); g.lineTo(0, -4); g.lineTo(7, -8); g.fill(); g.restore();
  g.fillStyle = '#ff8a6a'; g.font = 'bold 15px Segoe UI'; g.fillText('N ↑', w - 40, 28); g.fillStyle = '#e9eef5'; g.textAlign = 'left'; g.fillText(W.name, 14, 24);
}
function targetInfo() { const m = S.track && missionById(S.track); if (!m || m.era !== S.era) return null; const o = curObjective(m); return o && o.at ? { at: o.at } : null; }

// ---------------- Mondes ----------------
function enterWorld(id, pos) {
  W = getWorld(id); if (!W.rig) makeRig(W); W.ctx = ctx; S.era = id; renderer.shadowMap.needsUpdate = true;
  if (camera.parent) camera.parent.remove(camera); W.scene.add(camera);
  const sp = pos || W.spawn; pl.x = sp.x; pl.y = sp.y || 0; pl.z = sp.z; pl.camY = pl.y; pl.yaw = sp.yaw || 0; pl.pitch = 0; pl.vx = pl.vz = pl.vy = 0; pl.ground = true;
  if (W.onEnter) W.onEnter(); lampOn = lampOn && has('lamp'); W.scene.add(camera); zoneAmb = 1; lastPlace = ''; A.ambience(W.ambience); tick(); ui.setObjective();
  if (id === 'lab' && W.setPower) W.setPower(0);
}
function checkPlaces() {
  for (const p of W.places) if (pl.x > p.x0 && pl.x < p.x1 && pl.z > p.z0 && pl.z < p.z1) { const k = W.id + ':' + p.id; if (!S.discovered.includes(k)) { S.discovered.push(k); ui.toast('Lieu découvert : ' + p.name, 'note'); } if (lastPlace !== k) { lastPlace = k; ui.showPlace(p.name); } return; }
  lastPlace = '';
}

// ---------------- Voyage dans le temps ----------------
function beginTravel(eraId) {
  if (!H.hasKit()) { ui.toast('Équipement incomplet : lampe et stabilisateur requis.', ''); A.sfx.bad(); return; }
  closeUIKeep(); state = 'travel'; trav = { t: 0, era: eraId, fovBoost: 0, phase: 0, back: false }; ui.prompt(null); $('hud').style.opacity = .3; A.sfx.warp(5.2); ui.sub('HÉLIA', 'Séquence d\'activation lancée. Coordonnées : -1250 · Égypte · Delta du Nil. Tenez-vous prêt.', 4500);
  W.mach.coords = 'T-1250 / 30.04N 31.23E';
}
function closeUIKeep() { ui.closeOverlay(); }
function beginReturn() { state = 'travel'; trav = { t: 0, era: 'lab', fovBoost: 0, phase: 0, back: true }; ui.prompt(null); A.sfx.warp(3.5); $('hud').style.opacity = .3; }
function updateTravel(dt) {
  const tv = trav; tv.t += dt; const wc = $('warp'), g = wc.getContext('2d'); const D1 = tv.back ? 1.2 : 4.2, D2 = D1 + 2.8;
  if (!tv.back && W.id === "lab") { W.setPower(Math.min(1, tv.t / 3.5)); const dx = 0 - pl.x, dz = -5 - pl.z; let ty = Math.atan2(-dx, -dz), d = ty - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); pl.yaw += d * Math.min(1, dt * 2.5); pl.pitch += (.12 - pl.pitch) * Math.min(1, dt * 2.5); }
  if (tv.t < D1) { tv.fovBoost = tv.t * 2; shakeAmt = .4 + tv.t * .12; shakeT = .3; if (!tv.back) { const ang = Math.atan2(0 - pl.x, -5 - pl.z); } }
  else if (tv.t < D2) { // tunnel
    wc.style.opacity = Math.min(1, (tv.t - D1) * 2); const w = wc.width, h = wc.height, cx = w / 2, cy = h / 2; g.fillStyle = 'rgba(2,4,12,.35)'; g.fillRect(0, 0, w, h); const hue = tv.back ? 190 : 42;
    for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r0 = Math.random() * 40, r1 = r0 + 40 + Math.random() * Math.max(w, h) * .6 * Math.min(1, (tv.t - D1)); g.strokeStyle = `hsla(${hue + Math.random() * 60},90%,${60 + Math.random() * 30}%,${.3 + Math.random() * .6})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
    tv.fovBoost = 8 + (tv.t - D1) * 10; shakeAmt = .8; shakeT = .3; flashAmt = Math.max(flashAmt, Math.max(0, (tv.t - (D2 - .7)) / .7));
  }
  if (tv.t >= D2 && tv.phase === 0) {
    tv.phase = 1; if (!tv.back) { setF('traveled_egypt'); W.setPower(0); } else { setF('returned'); }
    enterWorld(tv.era, tv.back ? { x: 0, y: 0, z: 12 + 5, yaw: 0 } : null); if (!tv.back) { S.tod = .3; W.applyTime && W.applyTime(); } A.sfx.arrive(); flashAmt = 1; wc.style.opacity = 0; $('hud').style.opacity = 1; tv.fovBoost = 0; trav = null; state = 'play'; lock(); doSave();
    if (!tv.back) { ui.sub('HÉLIA', 'Arrivée confirmée : Égypte, an 22 de Ramsès II. Un village se trouve au nord. Observez avant d\'agir.', 7000); ui.showPlace('Égypte antique'); } else ui.sub('HÉLIA', 'Retour à la base. Bienvenue à la maison, Voyageur.', 5000);
  }
}

// ---------------- Sauvegarde ----------------
function doSave() { if (!W) return; S.pos = { x: +pl.x.toFixed(2), y: +pl.y.toFixed(2), z: +pl.z.toFixed(2), yaw: +pl.yaw.toFixed(3), pitch: +pl.pitch.toFixed(3) }; S.era = W.id; return save(); }
function afterChange() { if (!W) return; if (W.refresh) W.refresh(); ui.setObjective(); }
hooks.toast = (m, k) => ui.toast(m, k); hooks.changed = () => { if (W && W.refresh) W.refresh(); ui.setObjective(); autosave = Math.min(autosave, 15); };
hooks.done = m => { A.sfx.ok(); doSave(); if (m.id === 'E10') { setTimeout(() => ui.sub('HÉLIA', 'La première faille est refermée. Rejoignez la balise de rappel, au sud du village.', 7000), 1500); } };

// ---------------- Démarrage ----------------
function startGame(cont) {
  A.init(); A.ambience(null); for (const k in worlds) delete worlds[k]; reset(); W = null; lampOn = false;
  if (cont && load()) { /* état chargé */ } else { reset(); }
  $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('hint').style.opacity = 1; setTimeout(() => { $('hint').style.opacity = 0; }, 22000);
  const pos = cont && S.pos && (S.pos.x || S.pos.z) ? S.pos : null; enterWorld(S.era || 'lab', pos); if (pos) { pl.pitch = S.pos.pitch || 0; }
  state = 'play'; lock(); tick();
  if (!cont || !S.flags.helia_briefed) setTimeout(() => ui.sub('HÉLIA', 'Réveil confirmé, Voyageur. Rejoignez la salle de contrôle, à l\'est, je vous y attends.', 7500), 1200);
  doSave();
}
$('bNew').onclick = () => { if (hasSave() && !confirm('Une sauvegarde existe. La remplacer par une nouvelle partie ?')) return; wipe(); startGame(false); };
$('bContinue').onclick = () => startGame(true); $('bContinue').disabled = !hasSave(); $('bHelp').onclick = () => ui.openMenu('help'); $('bSet').onclick = () => ui.openMenu('settings');
H.closeUIOrig = closeUI; // sur le titre, fermer un menu ne doit pas lancer le jeu
H.closeUI = () => { if (state === 'title') ui.closeOverlay(); else closeUI(); };

// ---------------- Boucle ----------------
const _v = new THREE.Vector3();
function frame() { requestAnimationFrame(frame); tickFrame(Math.max(1e-4, Math.min(.05, clock.getDelta())), true); }
function tickFrame(dt, draw) {
  T += dt;
  if (!W) { renderer.setClearColor(0x02060b); renderer.clear(); return; }
  const inp = gatherInput();
  if (state === 'play') {
    pl.yaw -= lookDX * .0022 * settings.sens; pl.pitch -= lookDY * .0022 * settings.sens * (settings.invertY ? -1 : 1); pl.pitch = Math.max(-1.45, Math.min(1.45, pl.pitch)); lookDX = lookDY = 0;
    updatePlayer(dt, inp); S.playTime += dt;
    curTarget = findTarget(); ui.prompt(curTarget ? curTarget.lab : null); if (jp.interact) doInteract();
    S.tod = S.tod; checkPlaces(); autosave += dt; if (autosave > 20) { autosave = 0; doSave(); }
  } else { ui.prompt(null); if (state !== 'travel') { pl.vx *= .8; pl.vz *= .8; } lookDX = lookDY = 0; }
  jp.interact = jp.jump = false;
  if (state === 'travel') updateTravel(dt);
  W.updateBlocks(dt, pl); W.update(dt, T, pl); for (const n of W.npcs) n.update(dt, T, pl);
  // aboiements / réactions de PNJ
  if (state === 'play') for (const n of W.npcs) if (n.visible && !n.barked && n.dlg && !n.frozen && Math.hypot(n.x - pl.x, n.z - pl.z) < 5 && ['nakht', 'khay', 'meryt', 'guardL', 'ramses'].includes(n.id)) { n.barked = true; const lines = { nakht: 'Étranger ! Approche, ne crains rien.', khay: 'Des bijoux, du lin ! Approche, voyageur !', meryt: 'Te voilà, enfin…', guardL: 'Qui va là ? Reste à distance respectueuse.', ramses: 'Approche, Voyageur.' }; ui.sub(n.name.split(' — ')[0], lines[n.id], 3200); A.sfx.talk(); }
  updateLighting(dt); applyCamera(dt);
  if (flashAmt > 0) { flashAmt = Math.max(0, flashAmt - dt * 1.4); $('fade').style.transition = 'none'; $('fade').style.background = '#fff'; $('fade').style.opacity = flashAmt; } else if ($('fade').style.background === 'rgb(255, 255, 255)') { $('fade').style.background = '#000'; $('fade').style.opacity = 0; $('fade').style.transition = ''; }
  if (state === 'play' || state === 'travel') { const t = targetInfo2(); ui.drawCompass(pl.yaw, t); } ui.setObjective();
  if (draw) renderer.render(W.scene, camera);
}
function targetInfo2() { const m = S.track && missionById(S.track); if (!m || m.era !== S.era) return null; const o = curObjective(m); if (!o || !o.at) return null; const dx = o.at[0] - pl.x, dz = o.at[1] - pl.z; const dist = Math.hypot(dx, dz); if (dist < o.at[2]) return null; return { psi: Math.atan2(-dx, -dz), dist }; }
frame();
$('loading').style.display = 'none'; A.init; document.addEventListener('click', () => A.init(), { once: false });
A.ambience; document.addEventListener('pointerdown', function once() { A.init(); A.ambience('title'); document.removeEventListener('pointerdown', once); });

// ---------------- Accès de test / débogage ----------------
window.CHRONOS = { THREE, tick: (n, dt = .05, draw = false) => { for (let i = 0; i < n; i++) tickFrame(dt, draw && i === n - 1); }, get trav() { return trav; }, get T() { return T; }, renderNow: () => { W.update(.016, T, pl); updateLighting(.016); applyCamera(0); renderer.render(W.scene, camera); },
  S, pl, get W() { return W; }, get state() { return state; }, ctx, story, startGame, enterWorld, tryUse, doInteract, findTarget, openUI, closeUI, beginTravel, startDialog, showNode, endDialog, camera, renderer,
  setState: s => { state = s; }, tele: (x, z, yaw = 0, y = 0) => { pl.x = x; pl.z = z; pl.y = y; pl.camY = y; pl.yaw = yaw; pl.vx = pl.vz = pl.vy = 0; }, press: k => { jp[k] = true; }, step: (dt, i) => { updatePlayer(dt, i); },
  look: (yaw, pitch) => { pl.yaw = yaw; pl.pitch = pitch; }, targetNow: () => { applyCamera(0); camera.updateMatrixWorld(); const t = findTarget(); curTarget = t; return t && t.lab; }, interactNow: () => { applyCamera(0); camera.updateMatrixWorld(); curTarget = findTarget(); doInteract(); return curTarget && curTarget.lab; },
  save: doSave, load, resetState: reset, interact: id => { const it = W.inter.find(i => i.id === id); if (!it) return 'no:' + id; if (!it.label()) return 'nolabel:' + id; it.run(ctx); afterChange(); return 'ok'; }, world: id => getWorld(id)
};
if (new URLSearchParams(location.search).get('test')) { window.__test = true; import('./test.js').catch(e => { document.title = 'TESTLOAD_ERR ' + e.message; console.error('TESTLOAD', e); }); }
