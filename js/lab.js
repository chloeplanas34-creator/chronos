// LA BASE TEMPORELLE — hub 3D : hall de la machine, bibliothèque, archives, contrôle, laboratoire, galerie, préparation, terrasse
import * as THREE from '../lib/three.module.js';
import { World, mat, merge, MX, boxGeo } from './world.js';
import { tex, textTex, radialTex } from './tex.js';
import { itemMesh, halo } from './props.js';
import { S } from './state.js';
import { f, has, ever, give, setF, BOOKS, ANALYSIS, ITEMS, MISSIONS, objText } from './story.js';

export function buildLab() {
  const W = new World('lab', 'Base temporelle'); W.bounds = { x0: -25.5, x1: 25.5, z0: -23.5, z1: 23.5 }; W.spawn = { x: 17, y: 0, z: 20.5, yaw: Math.PI / 4 }; W.shadowSize = 30;
  const sc = W.scene; sc.background = new THREE.Color(0x05080f);
  const floorM = mat('labfloor', 0xffffff, { rough: .3, metal: .5, bump: .4 }), wallM = mat('labwall', 0xffffff, { rough: .55, metal: .15 }), metalM = mat('metal', 0xffffff, { rough: .35, metal: .85 }), darkM = mat('none', 0x1a2029, { rough: .4, metal: .7 });
  const cyan = mat('none', 0x5ad7ff, { emissive: 0x2ab7ff, ei: 1.6 }), amber = mat('none', 0xffb050, { emissive: 0xff9020, ei: 1.4 }), white = mat('none', 0xffffff, { emissive: 0xeaf6ff, ei: 1.3 }), glassM = mat('none', 0x9ad8ff, { opacity: .22, rough: .05, metal: .2 });
  const woodM = mat('wood', 0xffffff, { rough: .7 }), cloth = mat('none', 0x2c3a52, { rough: 1 });
  const P = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); sc.add(m); return m; };
  const nb = (x, y, z, w, h, d, m, o = {}) => W.box(x, y, z, w, h, d, m, { col: false, cast: false, ...o });

  // ---- Sols / plafonds ----
  const fl = (x0, z0, x1, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 4, uv.getY(i) * (z1 - z0) / 4); const m = new THREE.Mesh(g, floorM); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; sc.add(m); };
  fl(-26, -12, 26, 24); fl(-14, -24, 14, -12);
  const ceilM = mat('metal', 0xbfc8d4, { rough: .6, metal: .1, emissive: 0x2a3442, ei: 1 });
  const ceil = (x0, z0, x1, z1, y) => { nb((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, .3, z1 - z0, ceilM, { tile: 4 }); for (let x = x0 + 3; x < x1 - 1; x += 6) for (let z = z0 + 3; z < z1 - 1; z += 6) nb(x, y - .02, z, 3, .05, 1, white); };
  ceil(-26, -12, -12, 12, 5); ceil(12, -12, 26, 12, 5); ceil(-26, 12, 26, 24, 5);
  ceil(-12, -12, 12, 12, 9);

  // ---- Murs ----
  function wall(axis, k, a0, a1, h, gaps = []) {
    gaps = [...gaps].sort((p, q) => p.c - q.c); let cur = a0;
    const piece = (s, e, y0, hh) => { if (e - s < .01) return; const m = (s + e) / 2, l = e - s; if (axis === 'x') W.box(k, y0, m, .4, hh, l, wallM, { tile: 4 }); else W.box(m, y0, k, l, hh, .4, wallM, { tile: 4 }); };
    for (const g of gaps) { piece(cur, g.c - g.w / 2, 0, h); piece(g.c - g.w / 2, g.c + g.w / 2, 3.2, h - 3.2); cur = g.c + g.w / 2; } piece(cur, a1, 0, h);
    for (const g of gaps) {
      const w = g.w, dm = mat('metal', 0xaab7c6, { rough: .3, metal: .9 });
      if (axis === 'x') { for (const s of [-1, 1]) W.block(k, 0, g.c + s * w / 4, .16, 3.2, w / 2, dm, { move: [0, 0, s * w / 2], auto: w + 1.8, speed: 2.2 }); nb(k, 3.2, g.c, .5, .08, w + .3, cyan); }
      else { for (const s of [-1, 1]) W.block(g.c + s * w / 4, 0, k, w / 2, 3.2, .16, dm, { move: [s * w / 2, 0, 0], auto: w + 1.8, speed: 2.2 }); nb(g.c, 3.2, k, w + .3, .08, .5, cyan); }
    }
    // bande lumineuse
    if (axis === 'x') nb(k, 0, (a0 + a1) / 2, .45, .08, a1 - a0, cyan); else nb((a0 + a1) / 2, 0, k, a1 - a0, .08, .45, cyan);
  }
  wall('x', -26, -12, 24, 5); wall('x', 26, -12, 24, 5); wall('z', 24, -26, 26, 5);
  wall('z', -12, -26, -12, 5); wall('z', -12, -12, 12, 9, [{ c: 0, w: 3.6 }]); wall('z', -12, 12, 26, 5);
  wall('z', 12, -26, -12, 5); wall('z', 12, -12, 12, 9, [{ c: 0, w: 6 }]); wall('z', 12, 12, 26, 5);
  wall('x', -12, -12, 12, 9, [{ c: -6, w: 3 }, { c: 6, w: 3 }]); wall('x', 12, -12, 12, 9, [{ c: -6, w: 3 }, { c: 6, w: 3 }]);
  wall('z', 0, -26, -12, 5); wall('z', 0, 12, 26, 5);

  // ---- Terrasse d'observation (extérieur) ----
  W.col(-30, -14.2, -26, -11.8, 0, 6); W.col(14.2, 30, -26, -11.8, 0, 6); W.col(-14.2, 14.2, -26, -24.4, 0, 6);
  nb(0, 0, -24.3, 28.4, 1.1, .1, glassM); nb(-14.2, 0, -18, .1, 1.1, 12, glassM); nb(14.2, 0, -18, .1, 1.1, 12, glassM); nb(0, 1.1, -24.3, 28.4, .06, .14, cyan);
  for (const sx of [-1, 1]) { nb(sx * 14.2, 1.1, -18, .14, .06, 12, cyan); }
  { // ciel étoilé, lune, ville lointaine
    const N = 1600, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.45, r = 400; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r * .8 - 40; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sc.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfe2ff, size: 1.6, sizeAttenuation: false, fog: false })));
    const moon = new THREE.Mesh(new THREE.SphereGeometry(28, 24, 16), new THREE.MeshBasicMaterial({ color: 0xe6eeff, fog: false })); moon.position.set(120, 110, -330); sc.add(moon); const mh = halo(0x8aaaff, 190); mh.position.copy(moon.position); mh.material.fog = false; sc.add(mh);
    const cityM = mat('none', 0x0b1422, { rough: .5, metal: .4 }), lit = mat('none', 0x7ad8ff, { emissive: 0x4ac8ff, ei: 1.5, fog: false });
    const parts = [], lp = []; const R = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 90; i++) { const a = -Math.PI * .95 + Math.random() * Math.PI * .9, r = R(70, 240), h = R(30, 140), w = R(5, 12); const x = Math.sin(a) * r, z = -Math.cos(a) * r - 40; parts.push({ geo: new THREE.BoxGeometry(w, h, w), m: MX(x, -90 + h / 2, z), color: 0xffffff }); for (let k = 0; k < 6; k++) lp.push({ geo: new THREE.BoxGeometry(w * .7, .8, w * 1.02), m: MX(x, -90 + R(2, h), z), color: k % 3 ? 0xffd9a0 : 0x7ad8ff }); }
    sc.add(new THREE.Mesh(merge(parts), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x1a2840, roughness: .5, metalness: .5 })));
    sc.add(new THREE.Mesh(merge(lp), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ color: 0x0a1830 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -92; sc.add(sea);
  }
  // télescope
  W.box(7, 0, -19, .9, .9, .9, metalM); { const t = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 1.8, 12), metalM); t.position.set(7, 1.7, -19); t.rotation.z = .5; t.rotation.x = -.35; sc.add(t); }
  W.interact({ id: 'telescope', x: 7, y: 1.4, z: -19, label: () => 'Observer le ciel au télescope', run: c => c.read('Télescope d\'observation', 'Dans l\'oculaire, la ville du Conservatoire s\'étend jusqu\'à l\'horizon : tours de verre, trains suspendus, la mer de nuages en dessous.\n\nUne étoile clignote étrangement près de la Lune. HÉLIA dit que c\'est un artefact de l\'Anomalie : la lumière de cette étoile… arrive en avance.') });
  W.box(-8, 0, -19, 3, .5, .8, metalM); nb(-8, .5, -19, 3, .06, .8, cyan);
  W.spot(0, 3, -18, 0x7aa8ff, 1.2, 22); W.place('terrace', 'Terrasse d\'observation', -14, -24, 14, -12);

  // ---- Machine temporelle ----
  const MC = { x: 0, z: -5 };
  W.box(0, 0, MC.z, 7.6, .3, 7.6, metalM, { tile: 2 });
  const inlay = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ color: 0x0a2a3a, emissive: 0x1a8ab0, emissiveIntensity: 1.2, roughness: .3 })); inlay.rotation.x = -Math.PI / 2; inlay.position.set(0, .31, MC.z); sc.add(inlay);
  for (const [dx, dz] of [[-3.8, -3.8], [3.8, -3.8], [3.8, 3.8], [-3.8, 3.8]]) nb(dx, .3, MC.z + dz, .2, .02, .2, cyan);
  const pylons = [];
  for (const sx of [-1, 1]) {
    W.box(sx * 4.4, 0, MC.z, .9, 7.2, 1.3, metalM); nb(sx * 3.93, 1, MC.z, .06, 5, .5, cyan);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 3.5, 12), cyan); core.position.set(sx * 3.9, 3.5, MC.z + .7); sc.add(core); pylons.push(core);
  }
  W.col(-3.4, 3.4, MC.z - .35, MC.z + .35, 0, 7);
  const ringO = new THREE.Mesh(new THREE.TorusGeometry(3.15, .28, 14, 64), metalM), ringI = new THREE.Mesh(new THREE.TorusGeometry(2.7, .12, 10, 64), cyan);
  ringO.position.set(0, 3.5, MC.z); ringI.position.copy(ringO.position); ringO.castShadow = true; sc.add(ringO, ringI);
  const ticks = new THREE.Group(); for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.18, .5, .5), i % 3 ? darkM : amber); const a = i / 24 * Math.PI * 2; b.position.set(Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0); b.rotation.z = a; ticks.add(b); } ticks.position.copy(ringO.position); sc.add(ticks);
  const portalMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time: { value: 0 }, power: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float time; uniform float power; varying vec2 vUv; void main(){ vec2 p=vUv-.5; float r=length(p)*2.; float a=atan(p.y,p.x); float s=sin(a*5.+time*2.-r*10.)*.5+.5; float s2=sin(a*3.-time*3.+r*6.)*.5+.5; vec3 c=mix(vec3(.05,.2,.5),vec3(.4,.9,1.),s*s2); c+=vec3(1.,.8,.4)*smoothstep(.7,1.,s)*.6*power; float edge=smoothstep(1.,.86,r); float core=exp(-r*3.)*power; gl_FragColor=vec4(c*(.25+.9*power)+core, edge*(.12+.8*power)); }'
  });
  const portal = new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), portalMat); portal.position.copy(ringO.position); sc.add(portal);
  const pLight = new THREE.PointLight(0x5ad7ff, 0, 18, 1.6); pLight.position.set(0, 3.5, MC.z + 1.2); sc.add(pLight);
  // console de voyage
  W.box(0, 0, 2.3, 2.6, 1, 1.1, metalM); nb(0, 1.0, 2.3, 2.62, .05, 1.12, cyan);
  const holo = new THREE.Mesh(new THREE.TorusKnotGeometry(.25, .06, 60, 8), new THREE.MeshBasicMaterial({ color: 0x5ad7ff, wireframe: true, transparent: true, opacity: .7 })); holo.position.set(0, 1.7, 2.3); sc.add(holo);
  const slope = new THREE.Mesh(new THREE.BoxGeometry(2.2, .06, .8), new THREE.MeshStandardMaterial({ color: 0x06121c, emissive: 0x0a4a6a, emissiveIntensity: 1 })); slope.position.set(0, 1.07, 2.4); slope.rotation.x = -.3; sc.add(slope);
  W.interact({ id: 'console', x: 0, y: 1.2, z: 2.3, reach: 3.2, aim: 1.1, label: () => 'Utiliser la console temporelle', run: c => c.openTravel() });
  for (const sx of [-1, 1]) { W.cyl(sx * 8.5, 0, -9.5, .35, .45, 2.2, metalM, { col: true }); nb(sx * 8.5, 2.2, -9.5, .3, .8, .3, cyan); const c = new THREE.Mesh(new THREE.SphereGeometry(.28, 14, 10), cyan); c.position.set(sx * 8.5, 3.2, -9.5); sc.add(c); pylons.push(c); }
  // câbles au sol
  for (const sx of [-1, 1]) { nb(sx * .6, .01, -1.2, .12, .03, 6.4, darkM); }
  nb(0, .02, -1.2, 1.6, .02, .1, cyan);
  // écrans muraux du hall
  const screens = [];
  function screen(x, y, z, w, h, ry, draw, W2 = 512, H2 = 256) {
    const cvs = document.createElement('canvas'); cvs.width = W2; cvs.height = H2; const t = new THREE.CanvasTexture(cvs); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; sc.add(m);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + .2, h + .2, .08), darkM); fr.position.set(x, y, z); fr.rotation.y = ry; fr.translateZ(-.06); sc.add(fr);
    const s = { cvs, g: cvs.getContext('2d'), t, draw, w: W2, h: H2, last: -9 }; screens.push(s); return s;
  }
  const mach = { power: 0, spin: 0, coords: '' };
  const hallDraw = (g, w, h, t, side) => {
    g.fillStyle = '#04101a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2d9fc0'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#5ad7ff'; g.font = 'bold 26px monospace';
    if (mach.power < .05) { g.fillText(side ? 'CHRONOS // VEILLE' : 'COORDONNÉES', 20, 44); g.font = '20px monospace'; g.fillStyle = '#8fb6c6'; g.fillText(side ? 'Machine inactive' : 'En attente de destination', 20, 84); g.fillText('Anomalie : ACTIVE', 20, 120); g.fillText('Voyageur : ' + (S.flags.traveled_egypt ? 'EN MISSION' : 'PRÉSENT'), 20, 150); g.fillStyle = '#ffb050'; g.fillText('Flux temporel instable ▲▲▲', 20, 200); }
    else { g.fillText(side ? 'SÉQUENCE ACTIVE' : mach.coords, 20, 44); g.font = '20px monospace'; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#5ad7ff' : '#ffb050'; g.fillText((Math.random() * 1e6 | 0).toString(16).toUpperCase().padStart(6, '0') + ' ' + (Math.random() * 99999 | 0) + ' T+' + (t % 99 | 0), 20, 84 + i * 26); } g.fillStyle = '#5ad7ff'; g.fillRect(20, h - 40, (w - 40) * mach.power, 14); }
  };
  screen(-6.5, 4.2, -11.7, 4, 2, 0, (g, w, h, t) => hallDraw(g, w, h, t, 0)); screen(6.5, 4.2, -11.7, 4, 2, 0, (g, w, h, t) => hallDraw(g, w, h, t, 1));
  W.spot(0, 5.5, -3, 0x6ad8ff, 3.2, 20); W.spot(-8, 6, 6, 0xdfeeff, 2.2, 20); W.spot(8, 6, 6, 0xdfeeff, 2.2, 20); W.spot(0, 6, 8.5, 0xdfeeff, 2, 18);
  W.place('hall', 'Salle de la machine', -12, -12, 12, 12);
  // lettres au sol & logo
  { const lg = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.4, 64), new THREE.MeshBasicMaterial({ color: 0x5ad7ff, transparent: true, opacity: .6 })); lg.rotation.x = -Math.PI / 2; lg.position.set(0, .02, MC.z); sc.add(lg); }

  // ---- utilitaires de mobilier ----
  const desk = (x, z, w, d, h = .9, m = metalM) => { W.box(x, 0, z, w, h, d, m); nb(x, h, z, w + .04, .05, d + .04, darkM); };
  const chair = (x, z) => { W.box(x, 0, z, .5, .5, .5, cloth, { col: true }); nb(x, .5, z + .22, .5, .6, .08, cloth); };
  function bookshelf(cx, cz, len, h, face) { // face: +x -x +z -z
    const alongZ = face === '+x' || face === '-x'; const W2 = alongZ ? .5 : len, D2 = alongZ ? len : .5; W.box(cx, 0, cz, W2, h, D2, woodM, { tile: 1 });
    const rows = Math.floor(h / .5), parts = [], pal = [0x8a2f2f, 0x2f4f8a, 0x2f7a4f, 0xc9a45e, 0x5a3a7a, 0x7a5a3a, 0x3a3a3a, 0xa8553a], sg = face[0] === '+' ? 1 : -1;
    for (let r = 0; r < rows; r++) for (let p = -len / 2 + .15; p < len / 2 - .15; p += .09 + Math.random() * .05) { const bw = .06 + Math.random() * .06, bh = .3 + Math.random() * .12, off = .26 * sg;
      const m = alongZ ? MX(cx + off, .1 + r * .5 + bh / 2, cz + p) : MX(cx + p, .1 + r * .5 + bh / 2, cz + off); parts.push({ geo: alongZ ? new THREE.BoxGeometry(.3, bh, bw) : new THREE.BoxGeometry(bw, bh, .3), m, color: pal[(Math.random() * pal.length) | 0] }); }
    const mm = new THREE.Mesh(merge(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); sc.add(mm);
  }
  function lectern(x, z, id, label) {
    W.box(x, 0, z, .7, 1, .7, woodM, { tile: 1 }); const b = new THREE.Mesh(new THREE.BoxGeometry(.6, .05, .45), mat('cloth', 0xffffff)); b.position.set(x, 1.12, z); b.rotation.x = -.35; sc.add(b);
    const g = new THREE.Mesh(new THREE.BoxGeometry(.5, .01, .35), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); g.position.set(x, 1.15, z); g.rotation.x = -.35; sc.add(g);
    W.interact({ id: 'book_' + id, x, y: 1.1, z, label: () => `Lire : ${BOOKS[id].title}`, run: c => c.read(BOOKS[id].title, BOOKS[id].text, { glyphs: BOOKS[id].glyphs ? ['soleil', 'eau', 'vie', 'oeil', 'scarabee', 'oiseau'] : null }) });
  }

  // ---- Bibliothèque ----
  bookshelf(-25.4, -8, 8, 3.6, '+x'); bookshelf(-25.4, -2.2, 3.6, 3.6, '+x'); bookshelf(-19, -11.5, 12, 3.6, '+z');
  desk(-19.5, -6, 3.2, 1.4, .8, woodM); chair(-19.5, -7.3); chair(-18.2, -4.6); chair(-20.8, -4.6);
  lectern(-23, -3, 'b_ramses'); lectern(-16, -3, 'b_nil'); lectern(-23, -9.5, 'b_glyph'); lectern(-16, -9.5, 'b_dieux');
  W.box(-14, 0, -6, 1.2, .9, 1.2, cloth); nb(-14, .9, -6, 1.2, .05, 1.2, amber);
  W.spot(-19, 4, -6, 0xffd9a0, 2.6, 16); W.place('library', 'Bibliothèque historique', -26, -12, -12, 0);

  // ---- Archives ----
  const cab = (x, z, ry) => { W.box(x, 0, z, ry ? 1.6 : .9, 2.2, ry ? .9 : 1.6, metalM); for (let i = 0; i < 4; i++) nb(x + (ry ? 0 : .46), .3 + i * .5, z + (ry ? .46 : 0), ry ? 1.2 : .04, .1, ry ? .04 : 1.2, darkM), nb(x + (ry ? 0 : .5), .55 + i * .5, z + (ry ? .5 : 0), ry ? .5 : .04, .04, ry ? .04 : .5, i % 2 ? cyan : amber); };
  for (const z of [1.8, 4.1, 6.4, 8.7, 11]) cab(-25.4, z, 0); for (const x of [-22, -19.8, -17.6, -15.4]) cab(x, 11.2, 1);
  W.cyl(-19, 0, 5, 1.2, 1.3, .9, metalM, { col: true }); nb(-19, .9, 5, 2.4, .05, 2.4, cyan, { tile: 1 });
  const holoEarth = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 2), new THREE.MeshBasicMaterial({ color: 0x5ad7ff, wireframe: true, transparent: true, opacity: .6 })); holoEarth.position.set(-19, 1.9, 5); sc.add(holoEarth);
  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(.95, .015, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffb050 })); holoRing.position.copy(holoEarth.position); holoRing.rotation.x = 1.2; sc.add(holoRing);
  const folder = (x, z, id, label) => { nb(x, 1.0, z, .5, .04, .35, amber); W.interact({ id: 'doc_' + id, x, y: 1.1, z, label: () => label, run: c => c.read(BOOKS[id].title, BOOKS[id].text) }); };
  folder(-24.9, 3.1, 'a_anom', 'Consulter : Dossier ANOMALIE-001'); folder(-24.9, 7.5, 'a_found', 'Consulter : Fondation du Conservatoire'); folder(-24.9, 11 - .1, 'a_voy', 'Consulter : Dossier VOYAGEUR (niveau 0)');
  // les cabinets font ~1,6 de large : ajuster hauteur d'interaction à ~1,0
  W.spot(-19, 4, 6, 0x9ad8ff, 2.4, 16); W.place('archives', 'Salle des archives', -26, 0, -12, 12);

  // ---- Salle de contrôle ----
  for (let i = 0; i < 4; i++) { const x = 14.5 + i * 3; desk(x, -11, 2.4, 1, .9); screen(x, 1.8, -11.55, 2.2, 1.1, 0, (g, w, h, t) => { g.fillStyle = '#04101a'; g.fillRect(0, 0, w, h); g.strokeStyle = i % 2 ? '#ffb050' : '#5ad7ff'; g.lineWidth = 3; g.beginPath(); for (let x2 = 0; x2 < w; x2 += 8) g.lineTo(x2, h / 2 + Math.sin(x2 * .04 + t * (1 + i)) * 40 + Math.sin(x2 * .13 + t) * 14); g.stroke(); g.fillStyle = '#8fb6c6'; g.font = '16px monospace'; g.fillText('CANAL ' + (i + 1) + ' // ' + ['TEMPO', 'MÉMOIRE', 'FLUX', 'NOYAU'][i], 10, 22); }, 512, 256); chair(x, -9.6); }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.35, 24, 16), new THREE.MeshStandardMaterial({ color: 0x9ae8ff, emissive: 0x3ac8ff, emissiveIntensity: 1.6, roughness: .2 })); orb.position.set(19, 1.7, -5); sc.add(orb);
  const orbRing = new THREE.Mesh(new THREE.TorusGeometry(.55, .02, 8, 40), cyan); orbRing.position.copy(orb.position); sc.add(orbRing);
  W.cyl(19, 0, -5, .55, .7, 1.1, metalM, { col: true }); const orbHalo = halo(0x5ad7ff, 2.6); orbHalo.position.copy(orb.position); sc.add(orbHalo);
  W.interact({ id: 'helia', x: 19, y: 1.6, z: -5, reach: 3.4, aim: 1.1, label: () => 'Parler à HÉLIA', run: c => c.talkId('helia') });
  const board = screen(25.7, 2.2, -6, 5, 2.6, -Math.PI / 2, (g, w, h, t) => {
    g.fillStyle = '#04101a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5ad7ff'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#5ad7ff'; g.font = 'bold 30px monospace'; g.fillText('TABLEAU DES MISSIONS', 24, 46); g.font = '21px monospace';
    let y = 90; const act = MISSIONS.filter(m => S.missions[m.id] && !m.secret || (m.secret && S.missions[m.id])).slice(-6);
    if (!act.length) { g.fillStyle = '#8fb6c6'; g.fillText('Aucune mission en cours.', 24, y); }
    for (const m of act) { const d = S.missions[m.id].status === 'done'; g.fillStyle = d ? '#6f8f9f' : (m.era === S.era ? '#ffb050' : '#5ad7ff'); g.fillText((d ? '[✓] ' : '[ ] ') + m.title.slice(0, 34), 24, y); y += 34; }
    g.fillStyle = '#8fb6c6'; g.font = '17px monospace'; g.fillText('Interagir pour ouvrir le journal', 24, h - 22);
  }, 640, 336);
  W.interact({ id: 'board', x: 25.2, y: 2, z: -6, reach: 3.6, aim: 2.2, label: () => 'Consulter le tableau des missions', run: c => { setF('board_seen'); c.openJournal(); } });
  W.box(23, 0, -2, 2, .8, 1, cloth); W.spot(19, 4, -5, 0x9ae8ff, 2.6, 16); W.place('control', 'Salle de contrôle', 12, -12, 26, 0);

  // ---- Laboratoire ----
  desk(24.5, 6, 1.4, 9, .95); for (let i = 0; i < 5; i++) { const z = 2.5 + i * 1.8; const fl2 = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, .3, 10), new THREE.MeshStandardMaterial({ color: [0x5ad7ff, 0xffb050, 0x80ff90, 0xff6a9a, 0xb090ff][i], emissive: [0x2ab7ff, 0xff9020, 0x40ff60, 0xff3070, 0x8060ff][i], emissiveIntensity: .8, transparent: true, opacity: .8 })); fl2.position.set(24.5, 1.1, z); sc.add(fl2); }
  const an = W.box(19, 0, 8.5, 2, 1.1, 1.4, metalM); const anR = new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 8, 32), amber); anR.rotation.x = Math.PI / 2; anR.position.set(19, 1.7, 8.5); sc.add(anR); W.cyl(19, 1.1, 8.5, .3, .3, .5, mat('none', 0x9ad8ff, { opacity: .3 }));
  W.interact({ id: 'analyzer', x: 19, y: 1.5, z: 8.5, reach: 3.2, aim: 1.2, label: () => 'Utiliser l\'analyseur temporel', run: c => {
    const lines = ['bottle', 'watch', 'usb'].filter(i => has(i)).map(i => `▶ ${ITEMS[i].n}\n${ANALYSIS[i]}`);
    c.read('Analyseur temporel', lines.length ? lines.join('\n\n') : 'Aucun objet à analyser. Rapportez ici les objets anachroniques trouvés dans les époques visitées.');
  } });
  const arm = new THREE.Group(); arm.position.set(15, 0, 3); sc.add(arm); const a1 = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 1, 10), metalM); a1.position.y = .5; arm.add(a1);
  const a2 = new THREE.Group(); a2.position.y = 1; arm.add(a2); const a2m = new THREE.Mesh(new THREE.BoxGeometry(.2, 1.5, .2), metalM); a2m.position.y = .75; a2.add(a2m); const a3 = new THREE.Group(); a3.position.y = 1.5; a2.add(a3); const a3m = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.2, .16), darkM); a3m.position.y = .6; a3.add(a3m); const tip = new THREE.Mesh(new THREE.SphereGeometry(.12), amber); tip.position.y = 1.25; a3.add(tip);
  W.col(14.6, 15.4, 2.6, 3.4, 0, 3);
  for (let i = 0; i < 3; i++) { W.cyl(14 + i * 1.6, 0, 10.2, .45, .45, 2.3, glassM, { col: true }); const l = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.6, 12), new THREE.MeshBasicMaterial({ color: [0x80ff90, 0x5ad7ff, 0xff6a9a][i], transparent: true, opacity: .55 })); l.position.set(14 + i * 1.6, 1.2, 10.2); sc.add(l); }
  W.spot(19, 4, 6, 0xcfe8ff, 2.4, 16); W.place('lab', 'Laboratoire', 12, 0, 26, 12);

  // ---- Galerie des objets récupérés ----
  const slots = [['bottle', -22, 22], ['watch', -19, 22], ['usb', -16, 22], ['scar1', -13, 22], ['scar2', -10, 22], ['scar3', -7, 22], ['silver', -4, 22]];
  const cases = slots.map(([id, x, z]) => { W.box(x, 0, z, 1, .95, 1, metalM); nb(x, .95, z, 1.02, .04, 1.02, cyan); W.box(x, .99, z, .9, .8, .9, glassM, { col: false, cast: false }); const m = itemMesh(id); m.position.set(x, 1.15, z); m.scale.setScalar(1.6); m.visible = false; sc.add(m); const em = new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .5), mat('none', 0x2a3a4a, { emissive: 0x112233 })); em.position.set(x, 1.0, z); sc.add(em); return { id, m, em }; });
  W.box(-12, 0, 17, 2.2, 1.1, 2.2, metalM); nb(-12, 1.1, 17, 2.3, .05, 2.3, amber); const eyeGlass = W.box(-12, 1.15, 17, 1.9, 1.4, 1.9, glassM, { col: false, cast: false });
  const eyeM = itemMesh('eye'); eyeM.position.set(-12, 1.5, 17); eyeM.scale.setScalar(2); eyeM.visible = false; sc.add(eyeM);
  W.interact({ id: 'eyestand', x: -12, y: 1.5, z: 17, reach: 3.2, aim: 1.2, label: () => f('eye_exhibited') ? 'Piédestal : l\'Œil d\'Horus (exposé)' : has('eye') ? 'Exposer l\'Œil d\'Horus' : 'Piédestal vide — réservé à un artefact majeur', run: c => { if (f('eye_exhibited')) c.sub('Plaque', '« Œil d\'Horus — Égypte, Nouvel Empire (≈ -1250). Récupéré en mission par le Voyageur. »'); else if (has('eye')) { setF('eye_exhibited'); c.toast('Œil d\'Horus exposé dans la galerie', 'done'); c.sfx.ok(); } else c.sub('Piédestal', 'Il manque l\'artefact principal de la première faille…'); } });
  W.interact({ id: 'gallery_sign', x: -24.5, y: 1.4, z: 17, reach: 3, label: () => 'Lire la plaque de la galerie', run: c => c.read('Galerie des objets récupérés', 'Chaque objet ramené d\'une époque est exposé ici : anachronismes, reliques, trouvailles secrètes.\n\nUne vitrine vide attend d\'être remplie.') }); nb(-25.6, 1.4, 17, .1, .8, 1.6, cyan);
  W.spot(-12, 4, 18, 0xffe0a0, 2.4, 18); W.spot(-14, 4, 20, 0xffe0a0, 1.8, 14); W.place('gallery', 'Galerie des objets récupérés', -26, 12, 0, 24);

  // ---- Zone de préparation ----
  W.spot(13, 4, 19, 0xdfeeff, 2.2, 18); W.place('prep', 'Zone de préparation', 0, 12, 26, 24);
  for (let i = 0; i < 6; i++) { W.box(8 + i * 2, 0, 23.4, 1.7, 2.4, .8, metalM); nb(8 + i * 2, 1.7, 23, 1.2, .08, .04, i % 2 ? cyan : amber); }
  const lockerItem = (id, x, label) => { const m = itemMesh(id); m.position.set(x, 1.15, 22.6); m.scale.setScalar(2); sc.add(m); W.interact({ id: 'locker_' + id, x, y: 1.5, z: 22.9, reach: 3, aim: .8, label: () => ever(id) ? 'Casier vide' : label, run: c => { if (ever(id)) { c.sub('Casier', 'Il est vide : vous avez déjà pris cet équipement.'); return; } give(id); m.visible = false; c.sfx.pick(); } }); return m; };
  const lk1 = lockerItem('lamp', 12, 'Prendre : Lampe Chronos'), lk2 = lockerItem('stabilizer', 14, 'Prendre : Stabilisateur temporel'); W.box(12, 1, 22.8, 1.5, .08, .6, metalM, { col: false }); W.box(14, 1, 22.8, 1.5, .08, .6, metalM, { col: false });
  W.box(5, 0, 18, 2.4, .9, 1.2, woodM); nb(5, .9, 18, 2.4, .02, 1.2, mat('cloth', 0xffffff));
  const pod = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 14), glassM); pod.scale.set(1.4, .8, .8); pod.position.set(22, 1.05, 20); sc.add(pod); W.box(22, 0, 20, 3.2, .55, 1.6, metalM); nb(22, .55, 20, 2.9, .05, 1.3, cyan); W.col(20.4, 23.6, 19.2, 20.8, 0, 1.8);
  W.interact({ id: 'pod', x: 22, y: 1, z: 20, reach: 3, aim: 1.2, label: () => 'Examiner la capsule de réveil', run: c => c.sub('Capsule de réveil', 'Un lit de cryo-sommeil. L\'historique affiche : « Dernier occupant : VOYAGEUR — endormi depuis 412 jours ». Le couvercle porte une inscription gravée au scalpel : « NE FAIS PAS CONFIANCE À HÉLIA. »') });
  W.interact({ id: 'poster', x: 25.5, y: 1.8, z: 16, reach: 3.2, label: () => 'Lire la liste de contrôle du voyageur', run: c => c.read('Liste de contrôle du voyageur', '1. Lampe Chronos (touche F pour l\'allumer).\n2. Stabilisateur temporel : sans lui, impossible de fermer une faille.\n3. Observer avant d\'agir : l\'histoire ne pardonne pas les traces.\n4. Ne jamais emporter d\'objet de ton époque.\n5. Toujours revenir par la balise de rappel.\n\n— Règlement du Conservatoire') }); nb(25.7, 1.4, 16, .1, 1, .8, white);

  // ---- Lumières d'ambiance (couloirs)
  W.spot(0, 4, 18, 0xdfeeff, 2, 16);

  // ---- API ----
  W.mach = mach;
  W.setPower = p => { mach.power = p; };
  W.refresh = () => { for (const c of cases) { const v = ever(c.id); c.m.visible = v; c.em.visible = !v; } eyeM.visible = f('eye_exhibited'); lk1.visible = !ever('lamp'); lk2.visible = !ever('stabilizer'); board.last = -9; };
  W.ambience = 'lab'; W.sky = { bg: 0x05080f, fog: 0x070c16, fogD: .0035 }; W.light = { hemi: [0xbfd8ff, 0x182030, 1.1], sun: 0, env: .5 };
  let st = 0;
  W.update = (dt, t, pl) => {
    mach.spin += dt * (.3 + mach.power * 6); ringO.rotation.z = mach.spin * .4; ringI.rotation.z = -mach.spin * .8; ticks.rotation.z = mach.spin; portalMat.uniforms.time.value = t; portalMat.uniforms.power.value = mach.power;
    pLight.intensity = mach.power * 8 + Math.sin(t * 2) * .2 + .2; for (const p of pylons) p.scale.y = 1 + Math.sin(t * 3 + p.position.x) * .03 + mach.power * .2;
    holo.rotation.x = t * .6; holo.rotation.y = t * .9; holoEarth.rotation.y = t * .4; holoRing.rotation.z = t * .3; orb.position.y = 1.7 + Math.sin(t * 1.6) * .08; orbRing.position.y = orb.position.y; orbRing.rotation.x = t; orbRing.rotation.y = t * .7; orbHalo.position.y = orb.position.y; orbHalo.material.opacity = .55 + Math.sin(t * 2) * .2;
    anR.rotation.z = t; a2.rotation.z = Math.sin(t * .6) * .5; a3.rotation.z = Math.sin(t * .9 + 1) * .9; arm.rotation.y = t * .25;
    st += dt; if (st > .22) { st = 0; for (const s of screens) { s.draw(s.g, s.w, s.h, t); s.t.needsUpdate = true; } }
  };
  W.onEnter = () => { W.refresh(); for (const s of screens) { s.draw(s.g, s.w, s.h, 0); s.t.needsUpdate = true; } };
  return W;
}
