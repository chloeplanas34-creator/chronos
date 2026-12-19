// ÉGYPTE ANTIQUE (≈ -1250, règne de Ramsès II) : village, marché, Nil, temple d'Horus, tombeau d'Anubis
import * as THREE from '../lib/three.module.js';
import { World, mat, merge, MX, boxGeo, cylGeo, planeGeo } from './world.js';
import { tex, glyphTex, drawGlyph, rng } from './tex.js';
import { itemMesh, halo, riftMaterial } from './props.js';
import { makeHuman, makeAnimal, NPC } from './npc.js';
import { S } from './state.js';
import { f, has, ever, give, take, setF, note, ITEMS, TABLETS } from './story.js';

const GL = ['soleil', 'eau', 'vie', 'oeil', 'scarabee', 'oiseau'];
const FACE = ['le sud', 'l\'est', 'le nord', 'l\'ouest'];

export function buildEgypt() {
  const W = new World('egypte', 'Égypte antique'); W.bounds = { x0: -112, x1: 71, z0: -123, z1: 71 }; W.spawn = { x: 0, y: 0, z: 52, yaw: 0 }; W.shadowSize = 60;
  const sc = W.scene, R = rng(1234), rr = (a, b) => a + R() * (b - a);
  const sandM = mat('sand', 0xffffff, { rough: 1 }), stoneM = mat('sandstone', 0xffffff, { rough: .9, bump: 1.4 }), limeM = mat('limestone', 0xffffff, { rough: .85, bump: 1 }), brickM = mat('brick', 0xffffff, { rough: 1, bump: 1.2 }), plasterM = mat('plaster', 0xffffff, { rough: 1 }), woodM = mat('wood', 0xffffff, { rough: .8 }), earthM = mat('earth', 0xffffff, { rough: 1 }), glyphM = mat('glyphwall', 0xffffff, { rough: .9, bump: 1.6 }), rockM = mat('rock', 0xffffff, { rough: 1, bump: 1.5 }), clothM = mat('cloth', 0xffffff, { rough: 1, side: true });
  const goldM = mat('none', 0xe8c26a, { rough: .3, metal: .9 }), darkM = mat('none', 0x1a140e, { rough: 1 });
  const nb = (x, y, z, w, h, d, m, o = {}) => W.box(x, y, z, w, h, d, m, { col: false, ...o });
  const flame = []; const torch = (x, y, z, o = {}) => { W.cyl(x, 0, z, .07, .1, y, woodM, { col: true, cast: true }); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.2, .1, .15, 8), goldM); bowl.position.set(x, y, z); sc.add(bowl); const fl = new THREE.Mesh(new THREE.ConeGeometry(.12, .35, 6), new THREE.MeshBasicMaterial({ color: 0xffa030 })); fl.position.set(x, y + .1, z); sc.add(fl); flame.push(fl); W.spot(x, y + .4, z, 0xffa550, o.i ?? 2.4, o.d ?? 12, { fl: true, on: o.on }); };
  const night = () => W.night;
  W.night = 0;

  // ================= Sol, eau, relief =================
  const ground = new THREE.Mesh(planeGeo(900, 900, 6), sandM); ground.position.set(-250, 0, -100); ground.receiveShadow = true; sc.add(ground);
  // sentiers de terre battue
  const path = (x, z, w, d, m = earthM) => { const p = new THREE.Mesh(planeGeo(w, d, 3), m); p.position.set(x, .015, z); p.receiveShadow = true; p.material = m; sc.add(p); return p; };
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(13, 40), earthM); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .02, 22); plaza.receiveShadow = true; sc.add(plaza);
  path(0, 40, 6, 30); path(0, -22, 8, 52, limeM); path(24, 24, 28, 22); path(-24, 24, 22, 4); path(0, -2, 8, 20, earthM);
  const field = new THREE.Mesh(planeGeo(16, 56, 3), mat('field', 0xffffff, { rough: 1 })); field.position.set(61, .02, 14); field.receiveShadow = true; sc.add(field);
  // berge + lit du Nil
  { const g = new THREE.BufferGeometry(); const v = new Float32Array([72, 0, -300, 84, -1.2, -300, 72, 0, 300, 84, -1.2, 300]); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex([0, 2, 1, 1, 2, 3]); g.computeVertexNormals(); const b = new THREE.Mesh(g, sandM); sc.add(b); const bed = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat('sand', 0x8a7a50)); bed.rotation.x = -Math.PI / 2; bed.position.set(380, -1.2, 0); sc.add(bed); }
  const waterTex = tex('water').clone(); waterTex.needsUpdate = true; waterTex.repeat.set(60, 100);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: waterTex, color: 0x9fd8e8, roughness: .08, metalness: .25, transparent: true, opacity: .88 })); water.rotation.x = -Math.PI / 2; water.position.set(375, -.3, 0); sc.add(water);
  W.col(72.5, 120, -300, 300, -5, 5);
  // dunes lointaines (décor)
  { const dm = new THREE.MeshStandardMaterial({ map: tex('sand'), roughness: 1 }); for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, r = rr(150, 420); const x = -20 + Math.cos(a) * r * 1.3 - 30, z = -60 + Math.sin(a) * r; if (x > 100) continue; const d = new THREE.Mesh(new THREE.SphereGeometry(rr(20, 55), 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), dm); d.scale.set(1.8, rr(.25, .5), 1); d.position.set(x, -.5, z); d.rotation.y = R() * 3; sc.add(d); } }
  // pyramides & sphinx (décor lointain, hors limites)
  for (const [x, z, s] of [[-40, -230, 1], [60, -300, .8], [-130, -340, .7]]) { const p = new THREE.Mesh(new THREE.ConeGeometry(s * 105, s * 120, 4, 1), mat('limestone', 0xe6d3a0, { rough: 1 })); p.rotation.y = Math.PI / 4; p.position.set(x, s * 60 - 1, z); p.castShadow = true; sc.add(p); const t = new THREE.Mesh(new THREE.ConeGeometry(s * 4, s * 7, 4), goldM); t.rotation.y = Math.PI / 4; t.position.set(x, s * 120 - 1, z); sc.add(t); }
  { const sx = 64, sz = -110; const body = new THREE.Mesh(boxGeo(14, 6, 30, 4), stoneM); body.position.set(-90, 3, -190); body.castShadow = true; sc.add(body); const head = new THREE.Mesh(boxGeo(7, 8, 7, 4), stoneM); head.position.set(-90, 10, -178); sc.add(head); const nm = new THREE.Mesh(boxGeo(10, 7, 3, 4), mat('none', 0x2f5da8)); nm.position.set(-90, 10, -181); sc.add(nm); }

  // ================= Palmiers & roseaux (instanciés) =================
  const palmParts = []; for (let i = 0; i < 6; i++) palmParts.push({ geo: new THREE.CylinderGeometry(.22 - i * .018, .26 - i * .018, 1.4, 7), m: MX(Math.sin(i * .35) * .35, .7 + i * 1.35, 0, 0, 1), color: 0x8a6a46 });
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; palmParts.push({ geo: new THREE.BoxGeometry(2.6, .05, .5), m: new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * 1.1 + .6, 8.5 - .3, Math.sin(a) * 1.1), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, -.5, 'YXZ')), new THREE.Vector3(1, 1, 1)), color: 0x4f8a2e }); }
  const palmMesh = new THREE.InstancedMesh(merge(palmParts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), 90); palmMesh.castShadow = true; let pi = 0;
  const palm = (x, z, s = 1) => { if (pi >= 90) return; palmMesh.setMatrixAt(pi++, MX(x, 0, z, R() * 6.28, s * rr(.8, 1.1))); W.col(x - .3 * s, x + .3 * s, z - .3 * s, z + .3 * s, 0, 6); };
  const palms = [[-8, 52], [8, 50], [-14, 46], [16, 56], [-30, 52], [-44, 30], [-46, 46], [48, 44], [44, 52], [30, 52], [-6, 2], [8, 4], [-16, 0], [16, -2], [60, 50], [64, 2], [66, 26], [50, -2], [-50, 4], [-60, 24], [-58, 50], [-34, 8], [38, 8], [42, 38], [-24, 48], [4, -30], [-12, -34], [12, -38], [-50, -50], [50, -50], [26, -60], [-26, -55], [20, 70 - 14], [-70, 30], [-74, 52], [-80, 8], [-60, -10], [56, -30], [62, -60], [-70, -60], [-80, -90], [40, -90], [30, -112]];
  for (const [x, z] of palms) { if (Math.abs(x) < 3 && z > -48) continue; palm(x, z, rr(.9, 1.3)); } palmMesh.count = pi; sc.add(palmMesh);
  { const rg = new THREE.ConeGeometry(.08, 2.2, 4); const rm = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: 0x6a8a3a, roughness: 1 }), 160); for (let i = 0; i < 160; i++) rm.setMatrixAt(i, MX(rr(69, 74.5), .9, -60 + (i % 40) * 3.2 + rr(-1.5, 1.5) + (i > 80 ? 100 : 0), 0, 1, rr(.7, 1.3), 1, rr(-.15, .15), rr(-.15, .15))); sc.add(rm); }
  // jarres, caisses, sacs (décor semé)
  const jarGeo = new THREE.LatheGeometry([[0, 0], [.18, .03], [.28, .25], [.26, .5], [.15, .68], [.17, .74], [.2, .76]].map(p => new THREE.Vector2(p[0], p[1])), 12);
  const jarMat = new THREE.MeshStandardMaterial({ color: 0xa3643a, roughness: .9, side: THREE.DoubleSide });
  const jar = (x, z, s = 1, y = 0) => { const m = new THREE.Mesh(jarGeo, jarMat); m.position.set(x, y, z); m.scale.setScalar(s); m.castShadow = true; sc.add(m); if (y === 0) W.col(x - .25 * s, x + .25 * s, z - .25 * s, z + .25 * s, 0, .7 * s); return m; };
  const crate = (x, z, s = 1) => W.box(x, 0, z, .8 * s, .6 * s, .8 * s, woodM, { tile: 1 });

  // ================= Maisons =================
  const doors = {};
  function swingDoor(id, x1, zc, w, h, side, label) { // porte battante dans mur 'e'/'w' (x=x1)
    const out = side === 'e' ? 1 : -1; const d = W.block(x1, 0, zc - w / 2, .12, h, w, woodM, { swing: out * 1.5, hx: 0, hz: w / 2, tile: 1 }); doors[id] = d;
    W.interact({ id: 'door_' + id, x: x1 + out * .3, y: 1.1, z: zc, reach: 2.6, aim: .9, label: () => d.isOpen ? 'Fermer la porte' : 'Ouvrir la porte', run: c => { const p = c.player; if (d.isOpen && Math.abs(p.x - x1) < .9 && Math.abs(p.z - zc) < w) { c.sub('Porte', 'Quelqu\'un se tient dans l\'embrasure.'); return; } d.isOpen ? d.close() : d.open(); c.sfx.door(); } });
    return d;
  }
  function house(x0, z0, x1, z1, h, o = {}) {
    const m = o.mat || brickM;
    if (o.enter) {
      W.walls(x0, z0, x1, z1, h, .5, m, { tile: 2, door: o.door });
      const fl = new THREE.Mesh(planeGeo(x1 - x0, z1 - z0, 3), earthM); fl.position.set((x0 + x1) / 2, .03, (z0 + z1) / 2); fl.receiveShadow = true; sc.add(fl);
    } else {
      W.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, m, { tile: 2 });
      if (o.door) { const d = o.door; const dw = 1.2; const dx = d.side === 'e' ? x1 : d.side === 'w' ? x0 : d.pos, dz = d.side === 'n' ? z0 : d.side === 's' ? z1 : d.pos; const horiz = d.side === 'n' || d.side === 's'; nb(horiz ? dx : dx + (d.side === 'e' ? .02 : -.02), 0, horiz ? dz + (d.side === 'n' ? -.02 : .02) : dz, horiz ? dw : .08, 2.1, horiz ? .08 : dw, darkM, { cast: false }); }
    }
    W.box((x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + .4, .35, z1 - z0 + .4, plasterM, { col: false, tile: 2 });
    for (const [cx, cz, w, d] of [[(x0 + x1) / 2, z0 - .1, x1 - x0 + .5, .2], [(x0 + x1) / 2, z1 + .1, x1 - x0 + .5, .2], [x0 - .1, (z0 + z1) / 2, .2, z1 - z0], [x1 + .1, (z0 + z1) / 2, .2, z1 - z0]]) nb(cx, h + .35, cz, w, .35, d, plasterM, { tile: 2 });
    if (o.roofProps) { jar((x0 + x1) / 2 + 1, (z0 + z1) / 2 + 1, 1, h + .35).castShadow = true; nb((x0 + x1) / 2 - 1.5, h + .35, (z0 + z1) / 2, 2.5, .08, 1.6, clothM); }
  }
  // Maison de Nakht (accessible)
  house(-22, 8, -12, 18, 3.3, { enter: true, door: { side: 'e', pos: 13, w: 1.5, h: 2.4 }, roofProps: true }); swingDoor('nakht', -12, 13, 1.5, 2.4, 'e');
  W.box(-19, 0, 10.2, 2.6, .5, 1.4, woodM, { tile: 1 }); W.box(-16, 0, 15.5, 1.8, .8, 1.8, woodM, { tile: 1 }); nb(-16, .8, 15.5, 1.9, .05, 1.9, glyphTex('vie', '#9a6a3a') && mat('cloth', 0xcfae7a)); jar(-20.6, 16.8); jar(-20.2, 17.3, .8); crate(-13.2, 9.2);
  nb(-17, 0, 8.4, 3, 2.4, .08, mat('banner', 0xffffff, { rough: 1 }), { cast: false }); W.spot(-17, 2.7, 13, 0xffb860, 2.6, 11, { fl: true }); W.place('nakht', 'Maison de Nakht', -22, 8, -12, 18);
  // Maison de Meryt, la scribe (accessible)
  house(-36, 28, -26, 38, 3.3, { enter: true, door: { side: 'e', pos: 33, w: 1.5, h: 2.4 } }); swingDoor('meryt', -26, 33, 1.5, 2.4, 'e');
  W.box(-30.5, 0, 36.6, 3.2, .9, 1.2, woodM, { tile: 1 }); for (let i = 0; i < 3; i++) nb(-31.2 + i * .8, .9, 36.6, .6, .04, .4, mat('cloth', 0xe6d6a8));
  W.box(-35.2, 0, 33, .7, 2.2, 7, woodM, { tile: 1 }); { const sp = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) sp.push({ geo: new THREE.CylinderGeometry(.06, .06, .5, 6), m: MX(-34.75, .35 + r * .5, 30.2 + k * .42, 0, 1, 1, 1, 1.5707, 0), color: [0xe6d6a8, 0xd9c28a, 0xcfae7a][k % 3] }); sc.add(new THREE.Mesh(merge(sp), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); }
  W.box(-28, 0, 29.6, 1.4, .5, .8, woodM, { tile: 1 }); jar(-28, 36.6); jar(-27.4, 36.9, .8);
  W.spot(-31, 2.7, 33, 0xffb860, 2.8, 11, { fl: true }); W.place('meryt', 'Maison de Meryt', -36, 28, -26, 38);
  // Maisons du village (décor, fermées)
  const hs = [[-46, 36, -38, 44, 'e'], [-16, 40, -8, 48, 'n'], [6, 42, 14, 50, 'n'], [30, 40, 38, 48, 'n'], [-46, 6, -38, 14, 'e'], [40, 8, 48, 16, 'w'], [-46, -4, -38, 4, 'e'], [-8, 54 - 14, 0, 40 - 0, null]];
  for (const [a, b, c, d, side] of hs.slice(0, 7)) house(a, b, c, d, rr(3, 3.8), { door: side ? { side, pos: side === 'n' || side === 's' ? (a + c) / 2 : (b + d) / 2 } : null, roofProps: R() < .5 });
  // Grenier à grains (cylindre + dôme)
  W.cyl(-40, 0, 26, 3.6, 3.8, 4.2, brickM, { col: true, seg: 20 }); { const dm = new THREE.Mesh(new THREE.SphereGeometry(3.7, 18, 8, 0, 6.3, 0, Math.PI / 2), plasterM); dm.position.set(-40, 4.2, 26); dm.castShadow = true; sc.add(dm); } nb(-37.7, 0, 26, .08, 1.8, 1.1, darkM);
  // Puits
  W.cyl(0, 0, 22, 1.15, 1.2, .95, limeM, { col: true }); nb(0, .8, 22, 1.7, .05, 1.7, mat('none', 0x1a5a78, { rough: .05 })); for (const s of [-1, 1]) nb(s * 1.0, .9, 22, .12, 1.9, .12, woodM, { cast: true }); nb(0, 2.7, 22, 2.3, .12, .14, woodM);
  W.interact({ id: 'well', x: 0, y: .9, z: 22, reach: 3.2, aim: 1.4, accepts: ['jar_empty'], label: () => has('jar_empty') ? 'Remplir la cruche au puits' : 'Le puits : l\'eau est limpide', run: c => { if (has('jar_empty')) { take('jar_empty'); give('jar_full'); c.sfx.pick(); } else c.sub('Puits', 'Une eau fraîche et profonde. Il faudrait un récipient.'); } });
  for (const [tx, tz] of [[-7, 16], [7, 16], [-7, 29], [7, 29]]) torch(tx, 2.4, tz, { on: night, i: 2.2 });
  W.place('plaza', 'Place du village', -13, 9, 13, 35);

  // ================= Marché =================
  const stall = (x, z, awn, goods) => {
    W.box(x, 0, z, 2.6, 1, 1.2, woodM, { tile: 1 }); for (const s of [-1, 1]) for (const t of [-1, 1]) nb(x + s * 1.3, 0, z + t * .8, .12, 2.5, .12, woodM, { tile: 1 });
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), mat(awn, 0xffffff, { rough: 1, side: true })); aw.position.set(x, 2.45, z); aw.rotation.x = -Math.PI / 2 + .25; aw.castShadow = true; sc.add(aw);
    const gp = []; for (let i = 0; i < goods.n; i++) gp.push({ geo: goods.geo, m: MX(x - 1 + (i % 5) * .5, 1.0 + (goods.geo.parameters?.height || .2) / 2, z - .3 + Math.floor(i / 5) * .4, R() * 6, 1), color: goods.cols[i % goods.cols.length] }); sc.add(new THREE.Mesh(merge(gp), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })));
  };
  stall(18, 20, 'stripes', { geo: new THREE.SphereGeometry(.11, 8, 6), cols: [0xc23a2a, 0xd9a02a, 0x8a3a2a], n: 15 }); stall(18, 29, 'cloth', { geo: new THREE.BoxGeometry(.3, .12, .25), cols: [0xf2ece0, 0x2f5da8, 0xb8352b], n: 15 });
  stall(34, 20, 'banner', { geo: new THREE.CylinderGeometry(.08, .1, .3, 8), cols: [0xa3643a, 0x8a5030], n: 15 }); stall(31, 30, 'stripes', { geo: new THREE.TorusGeometry(.1, .03, 6, 10), cols: [0xe8c26a, 0x2f7ad9, 0xc23a2a], n: 15 });
  stall(26, 24, 'stripes', { geo: new THREE.BoxGeometry(.25, .18, .25), cols: [0xe8c26a, 0xb8352b], n: 10 }); // étal de Khay
  jar(12.5, 17); jar(13.2, 17.4, .8); crate(14, 33); crate(14.9, 33.2, .8); crate(37, 26); jar(38, 17, 1.2);
  W.place('market', 'Marché', 14, 14, 38, 34);
  // Stèles gravées
  function stele(x, z, key) {
    const T = TABLETS[key]; W.box(x, 0, z, 1.2, 2, .35, limeM, { tile: 2 }); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ map: glyphTex(T.glyph, '#d8c590'), roughness: .9 })); p.position.set(x, 1.3, z + s * .18); if (s < 0) p.rotation.y = Math.PI; sc.add(p); }
    nb(x, 2, z, 1.4, .15, .5, stoneM);
    W.interact({ id: 'tab_' + key, x, y: 1.3, z, reach: 3, aim: 1.1, label: () => f(T.flag) ? 'Relire la tablette gravée' : 'Examiner la tablette gravée', run: c => { setF(T.flag); note('t_' + key, T.title, T.text + ' (signe : ' + T.glyph + ')'); c.read(T.title, T.text, { glyphs: [T.glyph], big: true }); } });
  }
  stele(22, 34, 'sun'); stele(62, 22, 'water'); stele(-17, 20, 'life');

  // ================= Nil : ponton, bateau =================
  { for (let i = 0; i < 11; i++) nb(58 + i, .22, 30, 1.02, .08, 3, woodM, { tile: 1 }); for (const x of [58, 62, 66, 70]) for (const z of [28.6, 31.4]) nb(x, -1, z, .18, 1.5, .18, woodM, { tile: 1 });
    const boat = new THREE.Group(); const hull = new THREE.Mesh(boxGeo(7, .9, 2, 1), woodM); hull.position.y = .2; boat.add(hull); for (const s of [-1, 1]) { const bow = new THREE.Mesh(new THREE.ConeGeometry(1, 1.6, 4), woodM); bow.rotation.z = -Math.PI / 2 * s; bow.rotation.x = Math.PI / 4; bow.position.set(s * 3.9, .55, 0); boat.add(bow); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 5.5, 6), woodM); mast.position.set(.3, 3, 0); boat.add(mast); const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), mat('cloth', 0xf0e6cc, { side: true })); sail.position.set(.3, 3.2, .05); boat.add(sail); boat.position.set(66.5, -.1, 24.2); boat.rotation.y = .1; sc.add(boat); W.boat = boat; W.col(63, 70, 23, 25.4, -1, 3); }
  W.place('dock', 'Ponton sur le Nil', 54, 18, 72, 36);

  // ================= Balise de rappel (arrivée) =================
  W.cyl(0, 0, 58, 1.2, 1.4, .3, mat('metal', 0xffffff, { rough: .4, metal: .8 }), { col: true });
  const bcn = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 3.4, 12), new THREE.MeshStandardMaterial({ color: 0x9ae8ff, emissive: 0x3ac8ff, emissiveIntensity: 1.8, transparent: true, opacity: .85 })); bcn.position.set(0, 2, 58); sc.add(bcn); W.col(-.4, .4, 57.6, 58.4, 0, 4);
  const bring = new THREE.Mesh(new THREE.TorusGeometry(.9, .04, 8, 36), new THREE.MeshBasicMaterial({ color: 0x5ad7ff })); bring.position.set(0, 2, 58); bring.rotation.x = Math.PI / 2; sc.add(bring); const bh = halo(0x5ad7ff, 4); bh.position.set(0, 2.2, 58); sc.add(bh);
  W.spot(0, 3, 56, 0x5ad7ff, 2, 12);
  W.interact({ id: 'beacon', x: 0, y: 1.6, z: 58, reach: 3.6, aim: 1.4, label: () => 'Balise de rappel Chronos', run: c => c.confirmReturn() }); W.place('beacon', 'Point d\'arrivée', -6, 50, 6, 64);

  // ================= Temple d'Horus =================
  // avenue de béliers
  for (let z = -4; z > -46; z -= 7) for (const s of [-1, 1]) { const x = s * 5.2; W.box(x, 0, z, 1.2, .5, 2.4, limeM); W.box(x, .5, z, .7, .8, 1.6, stoneM, { col: false }); const hd = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), stoneM); hd.position.set(x, 1.4, z + .6 * (-1)); hd.castShadow = true; sc.add(hd); W.col(x - .6, x + .6, z - 1.2, z + 1.2, 0, 1.4); }
  // pylône d'entrée
  const pylon = (cx) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 6.4, 14, 4, 1), stoneM); g.rotation.y = Math.PI / 4; g.scale.set(1.15, 1, .52); g.position.set(cx, 7, -49); g.castShadow = true; g.receiveShadow = true; sc.add(g); W.col(cx - 5, cx + 5, -51, -47, 0, 14); const rel = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), new THREE.MeshStandardMaterial({ map: tex('glyphwall'), roughness: 1, bumpMap: tex('glyphwall'), bumpScale: 2 })); rel.position.set(cx, 6, -46.7); sc.add(rel); };
  pylon(-10); pylon(10); W.box(0, 9, -49, 12, 5, 3.2, stoneM, { col: true }); nb(0, 14, -49, 12.6, .6, 3.8, goldM);
  for (const s of [-1, 1]) { const ob = new THREE.Mesh(new THREE.CylinderGeometry(.55, 1, 13, 4), mat('limestone', 0xf0d9a8, { rough: .8 })); ob.rotation.y = Math.PI / 4; ob.position.set(s * 15.5, 6.5, -45); ob.castShadow = true; sc.add(ob); const tp = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.4, 4), goldM); tp.rotation.y = Math.PI / 4; tp.position.set(s * 15.5, 13.7, -45); sc.add(tp); W.col(s * 15.5 - 1, s * 15.5 + 1, -46, -44, 0, 13); }
  for (const s of [-1, 1]) { torch(s * 6.5, 2.2, -44); }
  // porte de pierre scellée
  const gateDoor = W.block(0, 0, -49, 10, 9, 1.6, glyphM, { move: [0, 9.2, 0], speed: .35, tile: 3 }); gateDoor.snd = 'stone';
  // anneaux de la porte
  const strip = document.createElement('canvas'); strip.width = 768; strip.height = 128; { const g = strip.getContext('2d'); g.fillStyle = '#c9a45e'; g.fillRect(0, 0, 768, 128); for (let i = 0; i < 6; i++) { g.strokeStyle = '#6b4a1a'; g.lineWidth = 4; g.strokeRect(i * 128 + 3, 3, 122, 122); drawGlyph(g, GL[i], i * 128 + 64, 64, 96, '#2a1808'); } }
  const stripT = new THREE.CanvasTexture(strip); stripT.colorSpace = THREE.SRGBColorSpace; const ringMat = new THREE.MeshStandardMaterial({ map: stripT, roughness: .7, bumpMap: stripT, bumpScale: 1.5 });
  const ringTop = new THREE.MeshStandardMaterial({ color: 0x9a8760, roughness: .9 });
  const rings = []; const RING_TARGET = [0, 1, 2]; S.puzzles.rings = S.puzzles.rings || [3, 5, 4];
  for (let i = 0; i < 3; i++) {
    const x = -2.6 + i * 2.6, z = -43.5; W.box(x, 0, z, 1.2, .8, 1.2, stoneM); const m = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .85, 6), [ringMat, ringTop, ringTop]); m.position.set(x, 1.22, z); m.castShadow = true; sc.add(m); W.col(x - .6, x + .6, z - .6, z + .6, .8, 1.65);
    const r = { m, idx: S.puzzles.rings[i], rot: 0, target: 0, light: halo(0xffd060, 1.4) }; r.light.position.set(x, 2, z); r.light.visible = false; sc.add(r.light); r.rot = r.target = -(r.idx + .5) * Math.PI / 3; m.rotation.y = r.rot; rings.push(r);
    W.interact({ id: 'ring' + i, x, y: 1.3, z, reach: 3, aim: .9, label: () => f('gate_open') ? 'Anneau de pierre (la porte est ouverte)' : `Tourner l'anneau ${i + 1} (gravé : ${['Soleil', 'Eau', 'Vie', 'Œil', 'Scarabée', 'Oiseau'][r.idx]})`, run: c => {
      if (f('gate_open')) return; r.idx = (r.idx + 1) % 6; r.target -= Math.PI / 3; S.puzzles.rings[i] = r.idx; c.sfx.click();
      if (rings.every((q, k) => q.idx === RING_TARGET[k])) { setTimeout(() => { setF('gate_open'); gateDoor.open(); c.sfx.stone(); c.shake(.25, 2.5); c.toast('Les anneaux se verrouillent… la porte s\'ouvre !', 'done'); c.sfx.ok(); refresh(); }, 600); }
    } });
  }
  W.place('gate', 'Porte du temple', -16, -54, 16, -40);
  // cour à colonnes
  const courtFloor = new THREE.Mesh(planeGeo(32, 26, 4), limeM); courtFloor.position.set(0, .03, -63); courtFloor.receiveShadow = true; sc.add(courtFloor);
  const hallFloor = new THREE.Mesh(planeGeo(32, 24, 4), limeM); hallFloor.position.set(0, .03, -88); hallFloor.receiveShadow = true; sc.add(hallFloor);
  const sancFloor = new THREE.Mesh(planeGeo(16, 14, 4), mat('carpet', 0xffffff, { rough: .9 })); sancFloor.position.set(0, .03, -107); sancFloor.receiveShadow = true; sc.add(sancFloor);
  W.box(-16, 0, -68.3, 1.2, 7, 13.4, glyphM, { tile: 3 }); W.box(-16, 0, -54.7, 1.2, 7, 6.6, glyphM, { tile: 3 }); W.box(-16, 3.6, -60, 1.2, 3.4, 3.2, glyphM, { tile: 3 }); W.box(16, 0, -63, 1.2, 7, 24, glyphM, { tile: 3 });
  // mur sud de la cour (de chaque côté de la porte)
  W.box(-10.2, 0, -51.4, 11.6, 7, 1.2, glyphM, { tile: 3 }); W.box(10.2, 0, -51.4, 11.6, 7, 1.2, glyphM, { tile: 3 });
  // colonnes instanciées
  const colParts = (h, r) => [{ geo: new THREE.BoxGeometry(r * 2.3, .4, r * 2.3), m: MX(0, .2, 0), color: 0xd8c8a0 }, { geo: new THREE.CylinderGeometry(r * .88, r, h - 1.6, 14), m: MX(0, .4 + (h - 1.6) / 2, 0), color: 0xffffff }, { geo: new THREE.CylinderGeometry(r * 1.5, r * .8, 1, 12), m: MX(0, h - .7, 0), color: 0xe6d3a0 }, { geo: new THREE.BoxGeometry(r * 2.8, .4, r * 2.8), m: MX(0, h - .2, 0), color: 0xd8c8a0 }];
  const colMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex('sandstone'), roughness: .9, bumpMap: tex('sandstone'), bumpScale: 1 });
  const courtCols = [], hallCols = []; for (let z = -57; z >= -73; z -= 4) for (const s of [-1, 1]) courtCols.push([s * 12, z]);
  for (const x of [-10, -4, 4, 10]) for (const z of [-81, -87, -93]) hallCols.push([x, z]);
  { const a = new THREE.InstancedMesh(merge(colParts(6, .6)), colMat, courtCols.length), b = new THREE.InstancedMesh(merge(colParts(8, .95)), colMat, hallCols.length); a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = true; courtCols.forEach(([x, z], i) => { a.setMatrixAt(i, MX(x, 0, z)); W.col(x - .6, x + .6, z - .6, z + .6, 0, 6); }); hallCols.forEach(([x, z], i) => { b.setMatrixAt(i, MX(x, 0, z)); W.col(x - .95, x + .95, z - .95, z + .95, 0, 8); }); sc.add(a, b); }
  // architraves de la colonnade (cour) + toit
  for (const s of [-1, 1]) { nb(s * 14, 6, -63, 4.4, .8, 24, stoneM, { cast: true }); }
  // statues-gardiennes
  function statue(kind) {
    const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0xcdb689, roughness: .85 }), au = goldM; const add = (geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; g.add(o); return o; };
    add(new THREE.BoxGeometry(.8, 1.1, .6), st, 0, .55, 0); add(new THREE.BoxGeometry(.9, .9, .5), st, 0, 1.55, 0); add(new THREE.BoxGeometry(.25, .8, .25), st, -.55, 1.5, .1); add(new THREE.BoxGeometry(.25, .8, .25), st, .55, 1.5, .1);
    add(new THREE.BoxGeometry(.9, .14, .3), au, 0, 1.95, .1); add(new THREE.SphereGeometry(.25, 12, 10), st, 0, 2.25, 0);
    if (kind === 'horus') { add(new THREE.ConeGeometry(.09, .3, 6), au, 0, 2.2, .3, Math.PI / 2); add(new THREE.CylinderGeometry(.34, .34, .05, 14), au, 0, 2.55, 0); }
    if (kind === 'anubis') { add(new THREE.BoxGeometry(.18, .16, .4), darkM, 0, 2.2, .3); for (const s of [-1, 1]) add(new THREE.ConeGeometry(.07, .35, 4), darkM, s * .13, 2.6, -.05); }
    if (kind === 'isis') { add(new THREE.BoxGeometry(.2, .3, .2), au, 0, 2.6, 0); for (const s of [-1, 1]) add(new THREE.ConeGeometry(.08, .35, 5), au, s * .18, 2.65, 0, 0, -s * .5); }
    if (kind === 'thot') { add(new THREE.ConeGeometry(.07, .55, 6), darkM, 0, 2.15, .38, Math.PI / 2 + .5); }
    return g;
  }
  const GODS = [['horus', 'Horus (faucon)', -7, -58, 1], ['anubis', 'Anubis (chacal)', 7, -58, 3], ['isis', 'Isis', -7, -70, 0], ['thot', 'Thot (ibis)', 7, -70, 2]]; // indice cible : 1=est 3=ouest 0=sud 2=nord
  S.puzzles.statues = S.puzzles.statues || [2, 0, 3, 1];
  const statues = GODS.map(([k, nm, x, z, tg], i) => {
    W.box(x, 0, z, 1.8, .8, 1.8, limeM); const g = statue(k); g.position.set(x, .8, z); sc.add(g); W.col(x - .9, x + .9, z - .9, z + .9, .8, 3.5);
    const s = { g, idx: S.puzzles.statues[i], tg, rot: 0, target: 0 }; s.rot = s.target = s.idx * Math.PI / 2; g.rotation.y = s.rot;
    W.interact({ id: 'statue' + i, x, y: 2, z, reach: 3.6, aim: 1.3, label: () => f('statues_ok') ? `Statue de ${nm} (en place)` : `Faire pivoter la statue de ${nm} — regarde vers ${FACE[s.idx]}`, run: c => {
      if (f('statues_ok')) return; s.idx = (s.idx + 1) % 4; s.target += Math.PI / 2; S.puzzles.statues[i] = s.idx; c.sfx.stone();
      if (statues.every(q => q.idx === q.tg)) setTimeout(() => { setF('statues_ok'); secret.open(); c.sfx.stone(); c.shake(.3, 3); c.toast('Un grondement : un passage secret s\'ouvre à l\'ouest !', 'done'); c.sfx.ok(); }, 1000);
    } }); return s;
  });
  nb(0, 0, -64, 3, .5, 3, stoneM); W.col(-1.5, 1.5, -65.5, -62.5, 0, .5); nb(0, .5, -64, 1.6, .12, 1.6, goldM);
  // plaques : points cardinaux gravés
  W.place('court', 'Cour du temple', -16, -76, 16, -52);
  for (const [x, z] of [[-14, -54], [14, -54], [-14, -74], [14, -74]]) torch(x, 3, z, { on: () => 1 });
  // porte secrète (mur ouest de la cour) + chambre
  const secret = W.block(-16, 0, -60, 1.2, 3.6, 3.2, glyphM, { move: [0, -3.8, 0], speed: .4, tile: 2 }); secret.snd = 'stone';
  // (le mur ouest de la cour est plein ; on retire un tronçon via la dalle qui s'escamote)
  W.walls(-30, -68, -17, -52, 4.2, .6, plasterM, { tile: 2, door: { side: "e", pos: -60, w: 3.2, h: 3.6 } }); nb(-23.5, 4.2, -60, 14, .35, 17, stoneM, { cast: true });
  { const fl = new THREE.Mesh(planeGeo(13, 16, 3), earthM); fl.position.set(-23.5, .04, -60); sc.add(fl); }
  W.box(-26, 0, -60, 2.6, .35, 1.1, mat('cloth', 0xcdb68a), { tile: 1 }); jar(-22, -54.5); jar(-21.4, -54.8, .8); crate(-28, -66.4); W.spot(-23.5, 3, -60, 0xffb860, 2.6, 12, { fl: true }); W.place('chamber', 'Chambre secrète', -30, -68, -17, -52);
  // hall hypostyle
  W.box(-16, 0, -88, 1.2, 9, 24, glyphM, { tile: 3 }); W.box(16, 0, -88, 1.2, 9, 24, glyphM, { tile: 3 });
  W.box(-9, 0, -100, 14, 9, 1.2, glyphM, { tile: 3 }); W.box(9, 0, -100, 14, 9, 1.2, glyphM, { tile: 3 }); W.box(0, 4.5, -100, 4, 4.5, 1.2, glyphM, { tile: 3 });
  W.box(-9.6, 0, -76, 12.8, 9, 1.2, stoneM, { tile: 3 }); W.box(9.6, 0, -76, 12.8, 9, 1.2, stoneM, { tile: 3 }); W.box(0, 5, -76, 6.4, 4, 1.2, stoneM, { tile: 3 });
  nb(0, 9, -88, 33, .8, 25, stoneM, { cast: true });
  for (const x of [-12, 12]) for (const z of [-80, -90, -97]) torch(x, 3.2, z, { on: () => 1 });
  W.spot(0, 5, -88, 0xffb070, 2.2, 22);
  const guardBlock = W.col(-3.3, 3.3, -77, -75.4, 0, 5, "guard");
  W.place('hall', 'Salle hypostyle', -16, -100, 16, -76);
  // piédestal de l'Œil
  W.box(0, 0, -84, 1.4, 1, 1.4, limeM); const eyeBig = itemMesh('eye'); eyeBig.position.set(0, 1.05, -84); eyeBig.scale.setScalar(2.4); eyeBig.visible = false; sc.add(eyeBig); const slots = ['fragA', 'fragB', 'fragC'].map((id, i) => { const m = itemMesh(id); m.position.set(-.35 + i * .35, 1.02, -84); m.scale.setScalar(1.2); m.visible = false; sc.add(m); return { id, m }; });
  W.interact({ id: 'eyepedestal', x: 0, y: 1.2, z: -84, reach: 3.4, aim: 1.2, accepts: ['fragA', 'fragB', 'fragC'], label: () => f('eye_made') ? 'Piédestal : l\'Œil d\'Horus' : `Reconstituer l\'Œil d\'Horus (${['fragA', 'fragB', 'fragC'].filter(has).length}/3 éclats)`, run: c => {
    if (f('eye_made')) { c.sub('Piédestal', 'L\'Œil d\'Horus est complet. Il vibre en cadence avec la faille du sanctuaire.'); return; }
    const miss = ['fragA', 'fragB', 'fragC'].filter(i => !has(i)); if (miss.length) { c.sub('Piédestal', `Trois empreintes attendent des éclats. Il vous manque encore ${miss.length} éclat(s).`); return; }
    ['fragA', 'fragB', 'fragC'].forEach(take); give('eye'); setF('eye_made'); c.sfx.ok(); c.flash(); c.toast('Les éclats s\'assemblent : l\'Œil d\'Horus est reconstitué !', 'done'); refresh();
  } });
  // porte du sanctuaire + sanctuaire
  const sancDoor = W.block(0, 0, -100, 6, 6, 1.2, glyphM, { move: [0, 6.2, 0], speed: .4, tile: 2 }); sancDoor.snd = 'stone';
  W.interact({ id: 'sancdoor', x: 0, y: 1.6, z: -98.8, reach: 3.2, aim: 2, accepts: ['eye'], label: () => f('sanct_open') ? null : has('eye') ? 'Poser l\'Œil d\'Horus sur le sceau' : 'Une porte scellée : une empreinte d\'œil y est creusée', run: c => { if (has('eye')) { setF('sanct_open'); sancDoor.open(); c.sfx.stone(); c.shake(.3, 3); c.toast('Le sceau s\'illumine : le sanctuaire s\'ouvre.', 'done'); } else c.sub('Porte du sanctuaire', 'Une empreinte en forme d\'œil. Il faut l\'Œil d\'Horus complet pour ouvrir.'); } });
  W.walls(-8, -114, 8, -100, 7, 1, glyphM, { tile: 3, door: { side: 's', pos: 0, w: 4, h: 4.5 } }); nb(0, 7, -107, 17, .8, 15, stoneM, { cast: true });
  W.box(0, 0, -110, 3.6, 1, 1.6, limeM); nb(0, 1, -110, 3.8, .15, 1.8, goldM);
  const rift = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.2), riftMaterial()); rift.position.set(0, 3.8, -108.2); sc.add(rift); const rift2 = rift.clone(); rift2.material = rift.material; rift2.rotation.y = Math.PI / 2; rift2.position.copy(rift.position); sc.add(rift2);
  const riftLight = new THREE.PointLight(0x6aa8ff, 6, 22, 1.5); riftLight.position.set(0, 3.5, -106.5); sc.add(riftLight);
  const riftHalo = halo(0x9a7aff, 9); riftHalo.position.copy(rift.position); sc.add(riftHalo);
  W.interact({ id: 'fracture', x: 0, y: 2, z: -108.4, reach: 4.6, aim: 2.4, accepts: ['eye', 'stabilizer'], label: () => f('fracture_closed') ? null : (has('eye') && has('stabilizer')) ? 'Refermer la faille (Œil d\'Horus + stabilisateur)' : 'Examiner la faille temporelle', run: c => {
    if (!(has('eye') && has('stabilizer'))) { c.sub('Faille', 'Une déchirure verticale, dans laquelle on aperçoit des tours de verre et des véhicules volants. Il faut l\'Œil d\'Horus et le stabilisateur pour la sceller.'); return; }
    closing = 1; c.sfx.warp(3.2); c.shake(.35, 3.2); setF('fracture_started');
  } });
  W.place('sanct', 'Sanctuaire d\'Horus', -8, -114, 8, -100);
  let closing = 0; const masked = new NPC(W, 'masked', 'L\'homme au masque d\'argent', 'masked', (() => { const g = makeHuman({ skin: 0x9a7048, cloth: 0x2a2a38, trim: 0xdfe6ee, hair: 'none', top: 'cloth' }); const mk = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10, 0, 6.3, 0, 2.6), new THREE.MeshStandardMaterial({ color: 0xe6edf5, metalness: 1, roughness: .15 })); mk.position.set(0, .03, .02); mk.scale.set(1, 1.15, 1.05); g.userData.parts.head.add(mk); g.userData.mk = mk; return g; })(), 0, -105, { solid: false, yaw: 0 }); masked.setVisible(false); masked.short = 'l\'homme au masque d\'argent';
  // ================= Tombeau d'Anubis =================
  const tomb = { x0: -100, x1: -80, z0: -19, z1: -9 }; // salle principale
  W.walls(tomb.x0, tomb.z0, tomb.x1, tomb.z1, 4.4, .8, rockM, { tile: 3, door: { side: 'e', pos: -14, w: 3, h: 3.2 } }); nb(-90, 4.4, -14, 21, .8, 11, rockM, { cast: true });
  { const fl = new THREE.Mesh(planeGeo(20, 10, 3), mat('limestone', 0x887a60)); fl.position.set(-90, .04, -14); fl.receiveShadow = true; sc.add(fl); }
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(rr(2, 5), 0), rockM); b.position.set(rr(-110, -74), rr(.5, 4), rr(-30, 6)); if ((b.position.x > -79.5 && Math.abs(b.position.z + 14) < 6) || (b.position.x > -104 && b.position.x < -76 && b.position.z > -22 && b.position.z < -6)) continue; b.scale.y = rr(.5, 1); b.castShadow = true; sc.add(b); }
  const tombDoor = W.block(-80, 0, -14, 1.2, 3.4, 3, glyphM, { move: [0, -3.6, 0], speed: .35, tile: 2 }); tombDoor.snd = 'stone';
  W.interact({ id: 'tombdoor', x: -79, y: 1.6, z: -14, reach: 3.6, aim: 1.8, accepts: ['amulet'], label: () => f('tomb_open') ? null : has('amulet') ? 'Poser l\'amulette d\'Anubis sur le sceau' : 'Dalle scellée : un sceau en forme de chacal', run: c => { if (has('amulet')) { setF('tomb_open'); tombDoor.open(); c.sfx.stone(); c.shake(.3, 2.5); c.toast('La dalle s\'enfonce dans le sol : le tombeau est ouvert.', 'done'); } else c.sub('Dalle scellée', 'Le sceau représente Anubis. Une amulette de chacal pourrait s\'y loger.'); } });
  nb(-79.4, 2.4, -14, .06, 1.4, 1.4, goldM); W.place('tomb', 'Tombeau d\'Anubis', -100, -19, -79, -9); W.place('tombfront', 'Colline du tombeau', -112, -32, -78, 6);
  // fresques + indices
  nb(-90, 0, -9.45, 14, 3.6, .08, glyphM, { cast: false, tile: 3 });
  W.interact({ id: 'plaque', x: -90, y: 1.8, z: -9.7, reach: 3.5, aim: 3, label: () => 'Lire la fresque murale', run: c => c.read('Fresque du tombeau', '« Pour réveiller le gardien, il faut que l\'œil s\'ouvre, que le scarabée avance, puis que l\'oiseau s\'envole. »\n\nTrois leviers de pierre sont alignés sur le mur ouest, chacun surmonté d\'un signe.', { glyphs: ['oeil', 'scarabee', 'oiseau'] }) });
  W.box(-95.5, 0, -14, 4, 1.1, 1.8, limeM); const lid = W.block(-95.5, 1.1, -14, 4.1, .35, 1.9, stoneM, { move: [0, 0, 2.4], speed: .5, tile: 2 }); lid.snd = 'stone'; nb(-95.5, 1.1, -14, 3.6, .02, 1.5, mat('none', 0x1a140e));
  const levers = []; let seq = 0; const order = ['oeil', 'scarabee', 'oiseau']; const LZ = { oiseau: -17.2, oeil: -14, scarabee: -11 };
  for (const [k, z] of Object.entries(LZ)) {
    nb(-99.5, 1.2, z, .15, 1.4, .8, mat('none', 0x3a3126)); const p = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshStandardMaterial({ map: glyphTex(k, '#c9a45e'), roughness: .9 })); p.position.set(-99.4, 2.2, z); p.rotation.y = Math.PI / 2; sc.add(p);
    const lv = new THREE.Group(); lv.position.set(-99.3, 1.0, z); const stick = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .7, 6), goldM); stick.position.y = .35; const kn = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), goldM); kn.position.y = .72; lv.add(stick, kn); lv.rotation.x = -.7; sc.add(lv); levers.push({ k, lv });
    W.interact({ id: 'lever_' + k, x: -99, y: 1.4, z, reach: 2.8, aim: .7, label: () => f('levers_ok') ? null : `Tirer le levier (${{ oeil: 'Œil', scarabee: 'Scarabée', oiseau: 'Oiseau' }[k]})`, run: c => {
      if (f('levers_ok')) return; const L = levers.find(l => l.k === k); L.lv.rotation.x = .7; c.sfx.click();
      if (k === order[seq]) { seq++; if (seq === 3) { setF('levers_ok'); lid.open(); c.sfx.stone(); c.shake(.3, 3); c.toast('Le couvercle du sarcophage coulisse…', 'done'); } else c.sfx.ok(); }
      else { seq = 0; c.sfx.bad(); c.sub('Mécanisme', 'Un déclic sourd. Les leviers se remettent en place : ce n\'était pas le bon ordre.'); setTimeout(() => levers.forEach(l => l.lv.rotation.x = -.7), 500); }
    } });
  }
  W.spot(-98, 2.2, -14, 0x9a7aff, .9, 8); W.spot(-84, 3, -14, 0xffa550, .8, 9);

  // ================= Objets à ramasser =================
  const pick = []; function pickup(key, itemId, x, y, z, o = {}) {
    const m = itemMesh(itemId); m.position.set(x, y, z); if (o.scale) m.scale.setScalar(o.scale); sc.add(m); const h = halo(o.glitch ? 0x5ad7ff : 0xffe08a, o.glitch ? 1.1 : .8); h.position.set(x, y + .12, z); sc.add(h);
    const p = { key, itemId, m, h, y, glitch: o.glitch }; pick.push(p);
    W.interact({ id: 'pick_' + key, x, y: y + .1, z, reach: 3, aim: .55, label: () => (S.collected[key] || (o.need && !o.need())) ? null : `Ramasser : ${ITEMS[itemId].n}`, run: c => { S.collected[key] = true; give(itemId); c.sfx.pick(); if (['bottle', 'watch', 'usb'].includes(itemId)) { c.sub('Anomalie', o.msg || 'Cet objet n\'a rien à faire ici. L\'air autour de lui vibre légèrement.'); if (['bottle', 'watch', 'usb'].every(i => ever(i)) && !f('anomalies_cleared')) { setF('anomalies_cleared'); c.toast('Le temps reprend son cours autour du puits !', 'done'); } } refresh(); } }); return p;
  }
  pickup('bottle', 'bottle', 34.2, 1.0, 20.2, { glitch: 1, scale: 1.4, msg: 'Une bouteille en plastique, posée parmi les jarres d\'argile. Son étiquette est rongée comme par des siècles… ou par quelques secondes.' });
  pickup('watch', 'watch', .9, .96, 22.7, { glitch: 1, scale: 1.8, msg: 'Une montre numérique, abandonnée sur la margelle du puits. Les chiffres défilent à l\'envers.' });
  pickup('usb', 'usb', -30.4, .97, 36.55, { glitch: 1, scale: 1.8, msg: 'Une clé USB entre deux papyrus. Elle porte les initiales « C.H.R. ».' });
  pickup('jar', 'jar_empty', 19.0, 1.05, 29.4, { scale: 1 });
  pickup('scar1', 'scar1', -46.2, .08, 25, { scale: 1.6 }); pickup('scar2', 'scar2', 67.5, .08, 32.6, { scale: 1.6 }); pickup('scar3', 'scar3', -11.1, .08, -93.9, { scale: 1.6 });
  pickup("fragC", "fragC", -95.5, 1.5, -14, { scale: 1.6, need: () => f("levers_ok") });
  // anomalies décoratives : lampadaire moderne, porte entre époques
  const lampPost = new THREE.Group(); { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, 5.5, 8), mat('metal', 0xffffff, { rough: .4, metal: .8 })); pole.position.y = 2.75; const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, .1, .1), pole.material); arm.position.set(.6, 5.4, 0); const lh = new THREE.Mesh(new THREE.BoxGeometry(.6, .15, .3), new THREE.MeshBasicMaterial({ color: 0xcff6ff })); lh.position.set(1.2, 5.3, 0); lampPost.add(pole, arm, lh); lampPost.position.set(11.5, 0, 38); sc.add(lampPost); W.col(11.3, 11.7, 37.8, 38.2, 0, 5); lampPost.userData.lh = lh; }
  W.interact({ id: 'lamppost', x: 11.5, y: 1.6, z: 38, reach: 3.2, aim: 1.2, label: () => f('fracture_closed') ? null : 'Examiner le lampadaire', run: c => c.sub('Anomalie', 'Un lampadaire en acier du XXIe siècle, allumé en plein jour, planté au milieu du village. Sa moitié gauche rouille à vue d\'œil. HÉLIA : « Trop massif pour être extrait. Il disparaîtra avec la faille. »') });
  const doorRift = new THREE.Group(); { for (const [x, y, w, h] of [[-1.1, 1.5, .2, 3.1], [1.1, 1.5, .2, 3.1], [0, 3.1, 2.4, .2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), mat('metal', 0xffffff, { metal: .8, rough: .3 })); b.position.set(x, y, 0); doorRift.add(b); } const pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 3), riftMaterial()); pl.position.y = 1.5; doorRift.add(pl); doorRift.position.set(45, 0, 34); doorRift.rotation.y = -.7; sc.add(doorRift); doorRift.userData.pl = pl; W.col(43.8, 46.2, 33, 35, 0, 3.2); }
  W.interact({ id: 'doorrift', x: 45, y: 1.5, z: 34, reach: 3.4, aim: 1.6, label: () => f('fracture_closed') ? null : 'Examiner la porte flottante', run: c => c.sub('Anomalie', 'Un encadrement de métal flotte sans mur ni charnière. De l\'autre côté, on devine un couloir de verre et de néon : une porte vers une autre période. Elle est instable.') });

  // ================= PNJ =================
  const skinA = 0xb98558, skinB = 0xa5714a, skinC = 0xc99a6a;
  const kilt = (c, o = {}) => makeHuman({ skin: o.skin ?? skinA, cloth: c, hair: o.hair ?? 'wig', ...o });
  const nakht = new NPC(W, 'nakht', 'Nakht — ancien du village', 'nakht', kilt(0xf2ece0, { hair: 'bald', scale: 1.0, top: 'cloth', skin: skinB }), -9.8, 14.5, { yaw: 1.5 }); nakht.short = 'Nakht';
  const meryt = new NPC(W, 'meryt', 'Meryt — scribe', 'meryt', kilt(0xf2ece0, { dress: true, hair: 'wig', skin: skinC }), -31, 33, { yaw: -1.5 }); meryt.short = 'Meryt';
  const khay = new NPC(W, 'khay', 'Khay — marchand', 'khay', kilt(0x2f5da8, { top: 'cloth', skin: skinA, scale: 1.02 }), 26, 25.3, { yaw: 3.14 }); khay.short = 'Khay';
  const tahia = new NPC(W, 'tahia', 'Tahia — enfant', 'tahia', kilt(0xd9a02a, { dress: true, scale: .72, skin: skinC }), 2.1, 24, { frozen: true, yaw: 3.6 }); tahia.short = 'Tahia'; tahia.col && (tahia.col.on = true);
  const dropG = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x9ad8ff, emissive: 0x3ac8ff, emissiveIntensity: 1, transparent: true, opacity: .8 })); dropG.position.set(1.4, 1.35, 23.2); sc.add(dropG); const frozenHalo = halo(0x5ad7ff, 3); frozenHalo.position.set(2, 1, 24); sc.add(frozenHalo);
  const ramses = new NPC(W, 'ramses', 'Ramsès II — pharaon', 'ramses', makeHuman({ skin: skinB, cloth: 0xf5f0e4, hair: 'nemes', nemes: 0x2f5da8, top: 'cloth', scale: 1.04 }), 0, -67, { yaw: 0 }); ramses.short = 'le pharaon Ramsès II'; ramses.setVisible(false);
  const guardM = () => { const g = makeHuman({ skin: skinA, cloth: 0xf2ece0, hair: 'wig', top: 'cloth' }); const sp = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 2.2, 6), woodM); sp.position.set(.33, 1.0, .1); g.add(sp); const tip = new THREE.Mesh(new THREE.ConeGeometry(.05, .2, 6), goldM); tip.position.set(.33, 2.15, .1); g.add(tip); const sh = new THREE.Mesh(new THREE.BoxGeometry(.5, .8, .05), mat('none', 0x7a1f1f)); sh.position.set(-.35, 1.1, .1); g.add(sh); return g; };
  const guards = [new NPC(W, 'guardL', 'Garde royal', 'guard', guardM(), -1.7, -74.6, { yaw: 3.14, facePlayer: false }), new NPC(W, 'guardR', 'Garde royal', 'guard', guardM(), 1.7, -74.6, { yaw: 3.14, facePlayer: false })]; guards.forEach(g => g.short = 'le garde');
  const gp = [new NPC(W, 'gp1', 'Garde royal', 'guard', guardM(), -3.6, -66, { yaw: 1.57, facePlayer: false }), new NPC(W, 'gp2', 'Garde royal', 'guard', guardM(), 3.6, -66, { yaw: -1.57, facePlayer: false })]; gp.forEach(g => { g.short = 'le garde'; g.setVisible(false); });
  const ankhaf = new NPC(W, 'ankhaf', 'Ankhaf — grand prêtre', 'ankhaf', kilt(0xf2ece0, { dress: true, hair: 'bald', skin: skinB }), -25.2, -60, { yaw: -1.57, facePlayer: false }); ankhaf.short = 'Ankhaf'; ankhaf.g.rotation.order = "YXZ"; ankhaf.x = -27.2; ankhaf.apply(); ankhaf.g.userData.parts.arms[0].rotation.z = .2;
  // villageois qui marchent
  const ring = (cx, cz, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.283) * r, cz + Math.sin(i / n * 6.283) * r, .5 + R() * 2]);
  const v1 = new NPC(W, 'v1', 'Villageois', 'villager', kilt(0xe8dcc0, { hair: 'wig', top: 'cloth' }), 8, 22, { path: ring(0, 22, 8, 8), speed: 1.0 });
  const v2 = new NPC(W, 'v2', 'Villageoise', 'villager', kilt(0xb8352b, { dress: true, skin: skinC }), 18, 26, { path: [[15, 25, 3], [4, 30, 2], [-6, 27, 3], [10, 17, 2]], speed: .9 });
  const v3 = new NPC(W, 'v3', 'Paysan', 'villager', kilt(0xf2ece0, { hair: 'bald', skin: skinB }), 56, 8, { path: [[56, 6, 3], [60, 28, 3], [54, 30, 2], [52, 10, 1]], speed: 1.1 });
  const v4 = new NPC(W, 'v4', 'Enfant', 'villager', kilt(0xf2ece0, { scale: .65, hair: 'wig' }), -6, 28, { path: [[-6, 28, .2], [6, 31, .2], [3, 18, .2], [-8, 18, .2]], speed: 2.4 });
  const v5 = new NPC(W, 'v5', 'Prêtre', 'villager', kilt(0xf2ece0, { hair: "bald", skin: skinB }), 0, -20, { path: [[-1.5, -8, 3], [-1.5, -38, 3]], speed: .9 }); v5.top = 0;
  [v1, v2, v3, v4, v5].forEach(v => v.short = v.name);
  for (const [x, z, p] of [[-30, 14, [[-30, 14, 2], [-26, 20, 3], [-32, 22, 2]]], [-27, 12, [[-27, 12, 3], [-24, 8, 2], [-31, 6, 2]]], [44, 24, [[44, 24, 3], [48, 30, 2], [46, 20, 2]]]]) { const a = new NPC(W, 'an' + x, 'Animal', null, makeAnimal({ color: x > 0 ? 0x7a6a5a : 0xc9b8a0, scale: x > 0 ? 1.15 : .8 }), x, z, { path: p, speed: .6, solid: false, animal: true, facePlayer: false }); }
  // l'homme au masque d'argent, entrevu au loin
  const phantom = makeHuman({ skin: 0x9a7048, cloth: 0x2a2a38, trim: 0xdfe6ee, hair: 'none', top: 'cloth' }); { const mk = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10, 0, 6.3, 0, 2.6), new THREE.MeshStandardMaterial({ color: 0xe6edf5, metalness: 1, roughness: .15 })); mk.position.set(0, .03, .02); mk.scale.set(1, 1.15, 1.05); phantom.userData.parts.head.add(mk); phantom.add(halo(0xdfe6ee, 2.5)); } sc.add(phantom); phantom.visible = false;
  const spots = [[-72, 44], [60, 46], [57, 27]]; let ph = { i: 0, fade: 0 };
  // oiseaux
  const birds = []; for (let i = 0; i < 7; i++) { const b = new THREE.Group(); const w1 = new THREE.Mesh(new THREE.PlaneGeometry(.9, .25), new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.DoubleSide })); w1.position.x = -.45; const w2 = w1.clone(); w2.position.x = .45; b.add(w1, w2); b.userData = { w1, w2, a: R() * 6, r: rr(25, 60), h: rr(18, 32), s: rr(.15, .3) }; sc.add(b); birds.push(b); }

  // ================= Ciel, soleil, vent =================
  const skyU = { top: { value: new THREE.Color(0x3f78c8) }, hor: { value: new THREE.Color(0xcfe0f0) }, sunDir: { value: new THREE.Vector3(1, 0, 0) }, sunCol: { value: new THREE.Color(0xfff2c0) } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP; void main(){ float h=clamp(vP.y,0.,1.); vec3 c=mix(hor,top,pow(h,.55)); float s=max(dot(vP,normalize(sunDir)),0.); c+=sunCol*(pow(s,600.)*3.+pow(s,12.)*.35); gl_FragColor=linearToOutputTexel(vec4(c,1.)); }' })); sc.add(sky);
  const starN = 900, sp = new Float32Array(starN * 3); for (let i = 0; i < starN; i++) { const a = R() * 6.283, e = Math.acos(R()) * .98; sp[i * 3] = Math.sin(e) * Math.cos(a) * 800; sp[i * 3 + 1] = Math.cos(e) * 800; sp[i * 3 + 2] = Math.sin(e) * Math.sin(a) * 800; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); sc.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 12), new THREE.MeshBasicMaterial({ color: 0xeef2ff, fog: false })); sc.add(moon);
  // grains de sable portés par le vent
  const dN = 500, dp = new Float32Array(dN * 3); for (let i = 0; i < dN; i++) { dp[i * 3] = rr(-25, 25); dp[i * 3 + 1] = rr(0, 12); dp[i * 3 + 2] = rr(-25, 25); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xe8cc9a, size: .09, transparent: true, opacity: .5, depthWrite: false })); dust.frustumCulled = false; sc.add(dust);
  W.zones = [
    { x0: -100, x1: -79.5, z0: -19, z1: -9, amb: .06, fog: 0x070605, fogD: .05, music: 'tomb' },
    { x0: -16, x1: 16, z0: -100, z1: -76, amb: .35, music: 'egypt' }, { x0: -8, x1: 8, z0: -114, z1: -100, amb: .3, music: 'egypt' },
    { x0: -30, x1: -17, z0: -68, z1: -52, amb: .32 }, { x0: -22, x1: -12, z0: 8, z1: 18, amb: .45 }, { x0: -36, x1: -26, z0: 28, z1: 38, amb: .45 }
  ];
  W.ambience = 'egypt'; W.light = { hemi: [0xbfd8ff, 0xc9a96e, .9], sun: 3, env: .35 };
  const sunLight = { dir: new THREE.Vector3(1, 1, 0), elev: 1, fogColor: new THREE.Color(), fogD: .004, hemi: .9, sunI: 3, sunCol: new THREE.Color(0xfff2d8), hemiSky: new THREE.Color(), hemiGnd: new THREE.Color(), env: .4, bg: new THREE.Color() }; W.sunLight = sunLight;
  const PAL = { day: { top: 0x3f78c8, hor: 0xd9d6c0, fog: 0xd9cfae, sky: 0xbcd6ff, gnd: 0xc9a96e, sun: 0xfff2d8, hemi: 1.0, sunI: 3.2 }, dusk: { top: 0x4a5a9a, hor: 0xff9a5a, fog: 0xd89a70, sky: 0xe0a888, gnd: 0x9a6a4a, sun: 0xffa860, hemi: .7, sunI: 1.8 }, night: { top: 0x040818, hor: 0x1a2646, fog: 0x0e1426, sky: 0x4a6aa0, gnd: 0x1a2030, sun: 0x7a9aff, hemi: .42, sunI: .35 } };
  const lerpC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  function applyTime() {
    const tod = S.tod, a = (tod - .25) * Math.PI * 2, e = Math.sin(a); const dir = new THREE.Vector3(Math.cos(a), e, -.28).normalize(); sunLight.dir.copy(dir); sunLight.elev = e;
    let A, B, k; if (e > .25) { A = PAL.day; B = PAL.day; k = 0; } else if (e > 0) { A = PAL.dusk; B = PAL.day; k = (e) / .25; } else if (e > -.2) { A = PAL.night; B = PAL.dusk; k = (e + .2) / .2; } else { A = PAL.night; B = PAL.night; k = 0; }
    const mix = key => lerpC(A[key], B[key], k), mixn = key => A[key] + (B[key] - A[key]) * k;
    skyU.top.value.copy(mix('top')); skyU.hor.value.copy(mix('hor')); sunLight.fogColor.copy(mix('fog')); sunLight.hemiSky.copy(mix('sky')); sunLight.hemiGnd.copy(mix('gnd')); sunLight.sunCol.copy(mix('sun')); sunLight.hemi = mixn('hemi'); sunLight.sunI = e > -.05 ? mixn('sunI') : .35;
    skyU.sunDir.value.copy(e > -.05 ? dir : dir.clone().negate()); skyU.sunCol.value.set(e > -.05 ? 0xffe6b0 : 0xaabbff); stars.material.opacity = Math.max(0, Math.min(1, -e * 5)); W.night = Math.max(0, Math.min(1, -e * 5 + .35)); sunLight.moon = e < -.05;
    moon.position.copy(dir.clone().multiplyScalar(-700)); moon.visible = e < 0.12;
  }
  W.applyTime = applyTime;

  // ================= États & rafraîchissement =================
  function refresh() {
    for (const p of pick) { const got = !!S.collected[p.key] || (p.key === 'jar' ? (ever('jar_empty') || ever('jar_full')) : false); p.m.visible = p.h.visible = !got; }
    ramses.setVisible(f('gate_open')); gp.forEach(g => g.setVisible(f('gate_open')));
    if (f('guards_aside')) { guardBlock.on = false; guards[0].tx = -6.4; guards[1].tx = 6.4; }
    if (f('gate_open') && gateDoor.t < 1 && !gateDoor.isOpen) { gateDoor.open(); }
    if (f('statues_ok') && !secret.isOpen) secret.open(); if (f('tomb_open') && !tombDoor.isOpen) tombDoor.open(); if (f('levers_ok') && !lid.isOpen) lid.open(); if (f('sanct_open') && !sancDoor.isOpen) sancDoor.open();
    ankhaf.g.rotation.x = f('ankhaf_saved') ? 0 : -1.45; ankhaf.g.position.y = f('ankhaf_saved') ? 0 : .5; ankhaf.y = ankhaf.g.position.y; ankhaf.facePlayerOverride = f('ankhaf_saved');
    ankhaf.o.facePlayer = f('ankhaf_saved'); tahia.frozen = !f('anomalies_cleared') && !f('fracture_closed');
    tahia.o.path = tahia.frozen ? null : ring(2, 24, 2.2, 6); tahia.path = tahia.o.path; frozenHalo.visible = dropG.visible = tahia.frozen;
    lampPost.visible = !f('fracture_closed'); doorRift.visible = !f('fracture_closed');
    rift.visible = rift2.visible = riftHalo.visible = !f('fracture_closed'); riftLight.visible = !f('fracture_closed');
    for (const s of statues) { s.rot = s.target = s.idx * Math.PI / 2; s.g.rotation.y = s.rot; }
    eyeBig.visible = f('eye_made'); slots.forEach(s => { s.m.visible = !f('eye_made') && ever(s.id) && false; });
    if (f('fracture_closed') && !f('masked_met')) { masked.setVisible(true); } else masked.setVisible(false);
    if (f('gate_open')) rings.forEach(r => { r.light.visible = true; });
  }
  W.refresh = refresh; W.onEnter = () => { applyTime(); refresh(); phantom.visible = false; };
  W.sanctuaryIn = (p) => p.z < -100 && Math.abs(p.x) < 8;

  let waterT = 0, windPh = 0, maskTimer = 0, phTimer = 0;
  W.update = (dt, t, p) => {
    const ctx = W.ctx;
    // temps
    S.tod = (S.tod + dt / 1100) % 1; applyTime();
    // anneaux/statues animés
    for (const r of rings) { r.rot += (r.target - r.rot) * Math.min(1, dt * 8); r.m.rotation.y = r.rot; r.light.visible = f('gate_open'); }
    for (const s of statues) { s.rot += (s.target - s.rot) * Math.min(1, dt * 4); s.g.rotation.y = s.rot; }
    for (const g of guards) if (g.tx !== undefined) { const d = g.tx - g.x; if (Math.abs(d) > .02) { g.x += Math.sign(d) * Math.min(Math.abs(d), dt * 1.4); g.yaw = d > 0 ? 1.57 : -1.57; g.apply(); animateGuard(g, t, 1.4); } else { g.yaw = 3.14; g.apply(); } }
    // eau, drapeaux, braises
    waterT += dt; waterTex.offset.set(waterT * .004, waterT * .01); if (W.boat) { W.boat.position.y = -.1 + Math.sin(t * .9) * .05; W.boat.rotation.z = Math.sin(t * .7) * .015; }
    for (const fl of flame) { fl.scale.set(1, 1 + Math.sin(t * 13 + fl.position.x) * .15, 1); }
    bring.rotation.z = t; bring.position.y = 2 + Math.sin(t * 1.5) * .15; bh.material.opacity = .5 + Math.sin(t * 2) * .2;
    for (const q of pick) { q.m.rotation.y = t * 1.2; const y = q.y + Math.sin(t * 2 + q.m.position.x) * .03; q.m.position.y = y; q.h.position.y = y + .12; if (q.glitch) { q.h.material.opacity = .4 + Math.abs(Math.sin(t * 9)) * .5; q.m.position.x += (Math.random() - .5) * .004; } else q.h.material.opacity = .55 + Math.sin(t * 3) * .2; }
    rift.material.uniforms.time.value = t; if (doorRift.userData.pl) doorRift.userData.pl.material.uniforms.time.value = t; riftHalo.material.opacity = .5 + Math.sin(t * 3) * .15; riftLight.intensity = 5 + Math.sin(t * 7) * 1.5;
    lampPost.userData.lh.visible = Math.sin(t * 17) > -.7;
    if (tahia.frozen) { dropG.position.y = 1.35 + Math.sin(t * 2) * .01; frozenHalo.material.opacity = .45 + Math.sin(t * 5) * .2; }
    // oiseaux
    for (const b of birds) { const u = b.userData; u.a += dt * u.s; b.position.set(Math.cos(u.a) * u.r - 10, u.h + Math.sin(u.a * 3) * 1.2, Math.sin(u.a) * u.r + 10); b.rotation.y = -u.a; const fl = Math.sin(t * 9 + u.r) * .5; u.w1.rotation.z = fl; u.w2.rotation.z = -fl; }
    // sable porté par le vent
    windPh += dt * .1; const gust = Math.max(0, Math.sin(windPh) * .8 + Math.sin(windPh * 2.7) * .5 - .1); W.wind = gust; dust.position.set(p.x, 0, p.z); const a = dust.geometry.attributes.position.array; for (let i = 0; i < dN; i++) { a[i * 3] += dt * (1.2 + gust * 7); a[i * 3 + 1] += Math.sin(t + i) * dt * .2; if (a[i * 3] > 25) a[i * 3] -= 50; } dust.geometry.attributes.position.needsUpdate = true; dust.material.opacity = .25 + gust * .5; dust.material.size = .07 + gust * .08;
    // l'homme au masque : apparitions au loin
    if (f('meryt_met') && !f('fracture_closed') && ph.i < spots.length) {
      const s = spots[ph.i], d = Math.hypot(p.x - s[0], p.z - s[1]); phantom.position.set(s[0], 0, s[1]); phantom.visible = true; phantom.rotation.y = Math.atan2(p.x - s[0], p.z - s[1]); phantom.scale.setScalar(1 + (Math.random() - .5) * .02 * (d < 40 ? 3 : 0)); phantom.userData.parts.arms.forEach(a2 => a2.rotation.x = 0);
      if (d < 16) { ph.i++; phantom.visible = false; ctx && ctx.sfx.bad(); ctx && ctx.sub('Vision', 'Une silhouette au masque d\'argent… elle se dissout comme un reflet.'); if (ph.i >= 3) note('n_ph', 'Apparitions', 'L\'homme au masque d\'argent est apparu trois fois au loin avant de se dissoudre. Il semble vouloir que je le voie.'); }
    } else phantom.visible = false;
    // fermeture de la faille
    if (closing) {
      closing += dt; const k = Math.min(1, (closing - 1) / 3.2); const s = 1 - Math.max(0, k); rift.scale.set(s, s, s); rift2.scale.set(s, s, s); riftHalo.scale.setScalar(9 * (.2 + s)); riftLight.intensity = 5 + (1 - s) * 16;
      if (closing > 4.4) { closing = 0; setF('fracture_closed'); ctx.flash(); ctx.sfx.ok(); ctx.toast('La faille est refermée.', 'done'); S.choices.faille = 'fermee'; refresh(); rift.scale.set(1, 1, 1); rift2.scale.set(1, 1, 1); setTimeout(() => { if (!f('masked_met')) { masked.setVisible(true); masked.yaw = Math.PI; masked.apply(); ctx.sub('???', 'Tu as refermé la faille, Voyageur.'); ctx.sfx.arrive(); setTimeout(() => { if (!f('masked_met')) ctx.talk(masked); }, 1800); } }, 1200); }
    }
    if (f('fracture_closed') && masked.visible && f('masked_met')) { masked.setVisible(false); ctx && ctx.flash(); }
    if (f('fracture_closed') && !f('masked_met')) masked.yaw = Math.atan2(p.x - masked.x, p.z - masked.z), masked.apply();
    if (W.sanctuaryIn(p) && f('sanct_open') && !f('sanct_entered')) { setF('sanct_entered'); }
    if (p.x > -80 && f('tomb_open')) { /* nothing */ }
    if (!f('chamber_entered') && p.x < -19 && p.x > -30 && p.z < -53 && p.z > -68 && f('statues_ok')) { setF('chamber_entered'); }
  };
  function animateGuard(g, t, sp) { const P = g.g.userData.parts; P.legs[0].rotation.x = Math.sin(t * 7) * .5; P.legs[1].rotation.x = -Math.sin(t * 7) * .5; }
  W.sanctPos = { x: 0, z: -104 };
  return W;
}
