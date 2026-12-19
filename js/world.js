// Base des mondes : matériaux, géométries, colliders, interactions, portes
import * as THREE from '../lib/three.module.js';
import { tex } from './tex.js';

const matCache = new Map();
export function mat(name, color = 0xffffff, o = {}) {
  const k = name + '|' + color + '|' + JSON.stringify(o); if (matCache.has(k)) return matCache.get(k);
  const p = { color, roughness: o.rough ?? .9, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .5 };
  if (name && name !== 'none') { p.map = tex(name); if (o.bump) { p.bumpMap = p.map; p.bumpScale = o.bump; } }
  if (o.emissive !== undefined) { p.emissive = o.emissive; p.emissiveIntensity = o.ei ?? 1; }
  if (o.opacity !== undefined) { p.transparent = true; p.opacity = o.opacity; p.depthWrite = o.opacity > .9; }
  if (o.side) p.side = THREE.DoubleSide; if (o.vc) p.vertexColors = true; if (o.flat) p.flatShading = true;
  const m = new THREE.MeshStandardMaterial(p); matCache.set(k, m); return m;
}
const geoCache = new Map();
export function boxGeo(w, h, d, t = 2) {
  const k = `b${w}|${h}|${d}|${t}`; let g = geoCache.get(k); if (g) return g;
  g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const sz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * sz[f][0] / t, uv.getY(i) * sz[f][1] / t); }
  geoCache.set(k, g); return g;
}
export function cylGeo(rt, rb, h, seg = 16, t = 2) {
  const k = `c${rt}|${rb}|${h}|${seg}|${t}`; let g = geoCache.get(k); if (g) return g;
  g = new THREE.CylinderGeometry(rt, rb, h, seg); const uv = g.attributes.uv, n = (seg + 1) * 2, circ = Math.PI * (rt + rb);
  for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * circ / t, uv.getY(i) * h / t);
  geoCache.set(k, g); return g;
}
export function planeGeo(w, d, t = 4) {
  const k = `p${w}|${d}|${t}`; let g = geoCache.get(k); if (g) return g;
  g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / t, uv.getY(i) * d / t);
  geoCache.set(k, g); return g;
}
// fusion de géométries (couleur par sommet)
export function merge(parts) {
  const pos = [], nor = [], uvs = [], col = [], tmpC = new THREE.Color();
  for (const p of parts) {
    let g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone(); g.applyMatrix4(p.m || new THREE.Matrix4());
    const n = g.attributes.position.count; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    uvs.push(...(g.attributes.uv ? g.attributes.uv.array : new Float32Array(n * 2))); tmpC.set(p.color ?? 0xffffff); for (let i = 0; i < n; i++) col.push(tmpC.r, tmpC.g, tmpC.b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
export const MX = (x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

export class World {
  constructor(id, name) {
    this.id = id; this.name = name; this.scene = new THREE.Scene(); this.cols = []; this.inter = []; this.npcs = []; this.ups = []; this.spots = []; this.places = []; this.blocks = [];
    this.bounds = { x0: -50, x1: 50, z0: -50, z1: 50 }; this.spawn = { x: 0, y: 0, z: 0, yaw: 0 }; this.zones = []; this.shadowSize = 50;
  }
  add(o) { this.scene.add(o); return o; }
  col(x0, x1, z0, z1, y0 = 0, y1 = 3, tag) { const c = { x0, x1, z0, z1, y0, y1, on: true, tag }; this.cols.push(c); return c; }
  // boîte : x,z centre ; y = bas
  box(x, y, z, w, h, d, m, o = {}) {
    const mesh = new THREE.Mesh(boxGeo(w, h, d, o.tile ?? 2), m); mesh.position.set(x, y + h / 2, z); mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true; this.scene.add(mesh);
    if (o.col !== false) mesh.userData.col = this.col(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y + h, o.tag); return mesh;
  }
  cyl(x, y, z, rt, rb, h, m, o = {}) {
    const mesh = new THREE.Mesh(cylGeo(rt, rb, h, o.seg ?? 20, o.tile ?? 2), m); mesh.position.set(x, y + h / 2, z); mesh.castShadow = o.cast ?? true; mesh.receiveShadow = true; this.scene.add(mesh);
    if (o.col) { const r = Math.max(rt, rb); mesh.userData.col = this.col(x - r, x + r, z - r, z + r, y, y + h, o.tag); } return mesh;
  }
  // murs d'un rectangle avec une ouverture (porte) optionnelle sur un côté : side 'n','s','e','w'
  walls(x0, z0, x1, z1, h, th, m, o = {}) {
    const y = o.y || 0, dr = o.door; const parts = [];
    const seg = (ax, az, bx, bz, side) => {
      const horiz = side === 'n' || side === 's';
      if (dr && dr.side === side) {
        const c = dr.pos, hw = dr.w / 2, dh = dr.h;
        if (horiz) { const za = (az + bz) / 2; this.box((ax + (c - hw)) / 2, y, za, (c - hw) - ax, h, th, m, o); this.box(((c + hw) + bx) / 2, y, za, bx - (c + hw), h, th, m, o); this.box(c, y + dh, za, dr.w, h - dh, th, m, o); }
        else { const xa = (ax + bx) / 2; this.box(xa, y, (az + (c - hw)) / 2, th, h, (c - hw) - az, m, o); this.box(xa, y, ((c + hw) + bz) / 2, th, h, bz - (c + hw), m, o); this.box(xa, y + dh, c, th, h - dh, dr.w, m, o); }
      } else if (horiz) this.box((ax + bx) / 2, y, (az + bz) / 2, bx - ax, h, th, m, o); else this.box((ax + bx) / 2, y, (az + bz) / 2, th, h, bz - az, m, o);
    };
    seg(x0, z0, x1, z0, 'n'); seg(x0, z1, x1, z1, 's'); seg(x0, z0 + th / 2, x0, z1 - th / 2, 'w'); seg(x1, z0 + th / 2, x1, z1 - th / 2, 'e');
  }
  spot(x, y, z, color, intensity, dist, o = {}) { const s = { x, y, z, color, i: intensity, d: dist, ...o }; this.spots.push(s); return s; }
  interact(o) { o.reach = o.reach ?? 2.8; o.aim = o.aim ?? .7; this.inter.push(o); return o; }
  place(id, name, x0, z0, x1, z1) { this.places.push({ id, name, x0, z0, x1, z1 }); }
  // Bloc mobile (porte coulissante / dalle / pivotante). o: {move:[dx,dy,dz]} ou {swing:angle, hinge:[x,z]}
  block(x, y, z, w, h, d, m, o = {}) {
    const mesh = new THREE.Mesh(boxGeo(w, h, d, o.tile ?? 2), m); mesh.castShadow = true; mesh.receiveShadow = true;
    const grp = new THREE.Group(); grp.add(mesh); mesh.position.set(0, h / 2, 0);
    if (o.swing !== undefined) { mesh.position.x = o.hx ?? w / 2; mesh.position.z = o.hz ?? 0; grp.position.set(x, y, z); } else grp.position.set(x, y, z);
    this.scene.add(grp); const col = this.col(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y + h, o.tag);
    if (o.swing !== undefined) { const cx = x + (o.hx ?? w / 2), cz = z + (o.hz ?? 0); col.x0 = cx - w / 2; col.x1 = cx + w / 2; col.z0 = cz - d / 2; col.z1 = cz + d / 2; }
    const b = { grp, col, base: { x: col.x0, x1: col.x1, z0: col.z0, z1: col.z1, y0: col.y0, y1: col.y1 }, pos: [x, y, z], t: 0, target: 0, move: o.move, swing: o.swing, speed: o.speed ?? 1.2, auto: o.auto, snd: o.snd, open() { this.target = 1; }, close() { this.target = 0; }, get isOpen() { return this.target === 1; } };
    this.blocks.push(b); return b;
  }
  updateBlocks(dt, player) {
    for (const b of this.blocks) {
      if (b.auto) { const c = b.col, cx = b.pos[0], cz = b.pos[2]; const near = Math.hypot(player.x - cx, player.z - cz) < (b.auto === true ? 3.2 : b.auto); b.target = near ? 1 : 0; }
      if (b.t === b.target) continue;
      const was = b.t; b.t += Math.sign(b.target - b.t) * Math.min(Math.abs(b.target - b.t), dt * b.speed);
      if (b.move) { const [dx, dy, dz] = b.move, e = b.t; b.grp.position.set(b.pos[0] + dx * e, b.pos[1] + dy * e, b.pos[2] + dz * e); const c = b.col, s = b.base; c.x0 = s.x + dx * e; c.x1 = s.x1 + dx * e; c.z0 = s.z0 + dz * e; c.z1 = s.z1 + dz * e; c.y0 = s.y0 + dy * e; c.y1 = s.y1 + dy * e; }
      if (b.swing !== undefined) b.grp.rotation.y = b.swing * b.t;
      b.col.on = b.t < .45; if (b.onMove) b.onMove(b.t, was);
    }
  }
}
