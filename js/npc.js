// Personnages 3D animés (procéduraux) et animaux
import * as THREE from '../lib/three.module.js';
import { mat } from './world.js';

const M = (c, r = .85, m = 0, o = {}) => mat('none', c, { rough: r, metal: m, ...o });
const sph = (r, mt, w = 14, h = 10) => new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mt);
const bx = (w, h, d, mt) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt);
const cy = (rt, rb, h, mt, s = 12) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), mt);

// o: {skin, cloth, trim, hair:'wig'|'bald'|'nemes'|'none', dress, scale, top, jewel, hat}
export function makeHuman(o = {}) {
  const g = new THREE.Group(), skin = M(o.skin ?? 0xb98558), cloth = M(o.cloth ?? 0xf2ece0, .9), trim = M(o.trim ?? 0xe8c26a, .4, .7), dark = M(0x15100c, .6);
  const P = g.userData.parts = {};
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const lg = new THREE.Group(); lg.position.set(s * .11, .86, 0); const l = cy(.07, .055, .8, skin, 8); l.position.y = -.4; lg.add(l); const ft = bx(.11, .06, .24, M(0x6b4423)); ft.position.set(0, -.8, .05); lg.add(ft); g.add(lg); legs.push(lg);
    const ag = new THREE.Group(); ag.position.set(s * .27, 1.4, 0); const a = cy(.05, .04, .6, skin, 8); a.position.y = -.3; ag.add(a); const hd = sph(.05, skin, 8, 6); hd.position.y = -.62; ag.add(hd); g.add(ag); arms.push(ag);
  }
  P.legs = legs; P.arms = arms;
  const torso = o.top === false ? new THREE.Group() : bx(.44, .55, .24, o.top === 'cloth' ? cloth : skin); torso.position.y = 1.12; g.add(torso); P.torso = torso;
  if (o.top === undefined || o.top === 'cloth') { /* torse nu / vêtu */ }
  const skirt = o.dress ? cy(.26, .34, 1.05, cloth, 14) : cy(.24, .3, .5, cloth, 14); skirt.position.y = o.dress ? .55 : .72; g.add(skirt); P.skirt = skirt;
  if (!o.dress) { const belt = cy(.245, .245, .06, trim, 14); belt.position.y = .95; g.add(belt); }
  if (o.jewel !== false) { const col = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 6, 16), trim); col.rotation.x = Math.PI / 2 - .3; col.position.set(0, 1.37, .04); g.add(col); }
  const head = new THREE.Group(); head.position.y = 1.58; g.add(head); P.head = head;
  const skull = sph(.125, skin, 14, 12); skull.scale.set(.95, 1.1, 1); head.add(skull);
  const nose = bx(.03, .05, .04, skin); nose.position.set(0, -.01, .125); head.add(nose);
  for (const s of [-1, 1]) { const e = bx(.032, .016, .01, dark); e.position.set(s * .05, .03, .118); head.add(e); const k = bx(.05, .008, .01, dark); k.position.set(s * .052 + s * .02, .028, .117); head.add(k); }
  const hair = M(o.hairColor ?? 0x0c0a08, .6);
  if (o.hair === 'wig') { const w = sph(.145, hair, 14, 8, 0, 6.3, 0, 1.9); w.geometry = new THREE.SphereGeometry(.145, 14, 10, 0, Math.PI * 2, 0, 1.9); w.position.y = .01; w.scale.set(1.05, 1.1, 1.05); head.add(w); for (const s of [-1, 1]) { const b = bx(.04, .22, .13, hair); b.position.set(s * .14, -.08, -.02); head.add(b); } const b2 = bx(.26, .24, .05, hair); b2.position.set(0, -.07, -.12); head.add(b2); }
  else if (o.hair === 'nemes') { const nm = M(o.nemes ?? 0x2f5da8, .5, .3); const w = new THREE.Mesh(new THREE.SphereGeometry(.15, 14, 10, 0, Math.PI * 2, 0, 1.9), nm); w.scale.set(1.05, 1.1, 1.1); w.position.y = .01; head.add(w); for (const s of [-1, 1]) { const b = bx(.06, .3, .16, nm); b.position.set(s * .15, -.12, .0); head.add(b); } const cr = cy(.02, .03, .1, trim, 6); cr.position.set(0, .17, .1); head.add(cr); }
  else if (o.hair === 'bald') { /* crâne rasé */ }
  else if (o.hair !== 'none') { const w = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8, 0, Math.PI * 2, 0, 1.5), hair); w.position.y = .02; head.add(w); }
  if (o.hat) { const h = cy(.14, .16, .08, cloth, 12); h.position.y = .13; head.add(h); }
  g.scale.setScalar(o.scale ?? 1); g.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return g;
}
export function animateHuman(g, t, speed, talk, look) {
  const P = g.userData.parts, ph = t * 7; const sw = Math.min(speed / 1.4, 1) * .7;
  P.legs[0].rotation.x = Math.sin(ph) * sw; P.legs[1].rotation.x = -Math.sin(ph) * sw;
  P.arms[0].rotation.x = -Math.sin(ph) * sw * .8; P.arms[1].rotation.x = Math.sin(ph) * sw * .8;
  const br = Math.sin(t * 1.8) * .012; P.torso.position.y = 1.12 + br; P.head.position.y = 1.58 + br;
  if (talk) { P.arms[1].rotation.x = -.9 + Math.sin(t * 5) * .35; P.arms[1].rotation.z = -.2; P.head.rotation.x = Math.sin(t * 6) * .04; } else { P.arms[1].rotation.z = 0; P.head.rotation.x = 0; }
  if (look !== undefined) P.head.rotation.y += (look - P.head.rotation.y) * .15;
}
export function makeAnimal(o = {}) {
  const g = new THREE.Group(), c = M(o.color ?? 0x8a6a4a), d = M(o.dark ?? 0x3a2a1a), s = o.scale ?? 1;
  const body = bx(.9, .5, .4, c); body.position.y = .75; g.add(body); const neck = bx(.18, .4, .2, c); neck.position.set(.5, .95, 0); neck.rotation.z = -.5; g.add(neck);
  const head = bx(.3, .2, .2, c); head.position.set(.7, 1.1, 0); g.add(head); for (const z of [-.06, .06]) { const e = cy(.02, .03, .16, d, 4); e.position.set(.64, 1.28, z * 2); e.rotation.z = .3; g.add(e); }
  const legs = []; for (const [x, z] of [[.32, .14], [.32, -.14], [-.32, .14], [-.32, -.14]]) { const l = new THREE.Group(); l.position.set(x, .55, z); const lm = bx(.07, .55, .07, d); lm.position.y = -.27; l.add(lm); g.add(l); legs.push(l); }
  g.userData.legs = legs; g.userData.head = head; g.scale.setScalar(s); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}

// PNJ : modèle + dialogue + déplacements
export class NPC {
  constructor(world, id, name, dlg, model, x, z, o = {}) {
    this.world = world; this.id = id; this.name = name; this.dlg = dlg; this.o = o; this.g = model; this.x = x; this.z = z; this.y = o.y || 0; this.yaw = o.yaw || 0; this.speed = 0; this.talking = false; this.path = o.path; this.wp = 0; this.wait = 0; this.barked = false; this.frozen = !!o.frozen; this.visible = true; this.off = o.animal ? -Math.PI / 2 : 0;
    world.scene.add(model); this.col = o.solid === false ? null : world.col(x - .28, x + .28, z - .28, z + .28, this.y, this.y + 1.8, 'npc'); this.apply();
    this.it = world.interact({ id: 'npc_' + id, x, y: this.y + 1.2, z, reach: 3.2, aim: .9, label: () => this.visible && this.dlg ? `Parler à ${this.short || name.split(' — ')[0]}` : null, run: ctx => ctx.talk(this) });
    world.npcs.push(this);
  }
  apply() { this.g.position.set(this.x, this.y, this.z); this.g.rotation.y = this.yaw + this.off; if (this.col) { this.col.x0 = this.x - .28; this.col.x1 = this.x + .28; this.col.z0 = this.z - .28; this.col.z1 = this.z + .28; this.col.on = this.visible; } if (this.it) { this.it.x = this.x; this.it.z = this.z; } this.g.visible = this.visible; }
  setVisible(v) { this.visible = v; this.apply(); }
  update(dt, t, p) {
    if (!this.visible) return; const dx = p.x - this.x, dz = p.z - this.z, dist = Math.hypot(dx, dz); const want = Math.atan2(dx, dz);
    let target = null, moving = false;
    if (this.frozen) { this.speed = 0; if (this.g.userData.parts) this.g.userData.parts.head.rotation.y = 0; return; }
    if (this.talking || (dist < 3.6 && this.o.facePlayer !== false)) target = want;
    else if (this.path && this.path.length > 1) {
      if (this.wait > 0) this.wait -= dt; else {
        const w = this.path[this.wp], ex = w[0] - this.x, ez = w[1] - this.z, d = Math.hypot(ex, ez);
        if (d < .25) { this.wp = (this.wp + 1) % this.path.length; this.wait = w[2] ?? 1 + Math.random() * 2; } else { const sp = this.o.speed ?? 1.1, st = Math.min(d, sp * dt); this.x += ex / d * st; this.z += ez / d * st; target = Math.atan2(ex, ez); moving = true; this.apply(); }
      }
    }
    if (target !== null) { let d = target - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * 6); this.g.rotation.y = this.yaw + this.off; }
    this.speed = moving ? (this.o.speed ?? 1.1) : 0;
    if (this.g.userData.parts) { let rel = 0; if (dist < 7) { rel = want - this.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); rel = Math.max(-.9, Math.min(.9, rel)); } animateHuman(this.g, t + this.x, this.speed, this.talking, rel); }
    else if (this.g.userData.legs) { const L = this.g.userData.legs, ph = t * 8, s = this.speed ? .5 : 0; L[0].rotation.z = Math.sin(ph) * s; L[3].rotation.z = Math.sin(ph) * s; L[1].rotation.z = -Math.sin(ph) * s; L[2].rotation.z = -Math.sin(ph) * s }
  }
}
