// Modèles 3D d'objets (inventaire, objets à ramasser, vitrines)
import * as THREE from '../lib/three.module.js';
import { mat } from './world.js';
import { radialTex } from './tex.js';

const M = (c, r = .6, m = 0, o = {}) => mat('none', c, { rough: r, metal: m, ...o });
const gold = () => M(0xe8c26a, .3, .9), lapis = () => M(0x2547a8, .35, .2), glass = () => M(0x7ab8ff, .1, 0, { opacity: .45 });
let haloTex;
export function halo(color = 0xffe08a, size = 1) {
  haloTex = haloTex || radialTex();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); s.scale.setScalar(size); return s;
}
export function itemMesh(id) {
  const g = new THREE.Group(); const add = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
  const C = (rt, rb, h, m, s = 12) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m), B = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  switch (id) {
    case 'bottle': add(C(.045, .05, .2, glass()), 0, .1); add(C(.02, .045, .06, glass()), 0, .23); add(C(.022, .022, .02, M(0x2a6fd8)), 0, .27); break;
    case 'watch': { const t = new THREE.Mesh(new THREE.TorusGeometry(.07, .018, 8, 20), M(0x222)); t.rotation.x = Math.PI / 2; add(t, 0, .02); add(B(.09, .02, .09, M(0x111, .3)), 0, .02); add(B(.07, .005, .05, M(0x80ff90, .3, 0, { emissive: 0x40ff60, ei: 1.5 })), 0, .035); break; }
    case 'usb': add(B(.1, .02, .035, M(0x222428, .4, .3)), 0, .02); add(B(.04, .016, .03, M(0xc0c8d0, .3, .9)), .07, .02); add(B(.02, .005, .01, M(0xff3030, .3, 0, { emissive: 0xff2020 })), -.02, .032); break;
    case 'jar_empty': case 'jar_full': { const pts = [[0, 0], [.09, .02], [.13, .12], [.12, .22], [.07, .3], [.08, .36], [.1, .38]].map(p => new THREE.Vector2(p[0], p[1])); const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), M(0xa3643a, .9, 0, { side: true })); add(m); if (id === 'jar_full') add(C(.07, .07, .01, M(0x3a9cc0, .1, 0, { emissive: 0x1a6a90, ei: .6 })), 0, .31); break; }
    case 'fragA': case 'fragB': case 'fragC': { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.1, 0), id === 'fragB' ? lapis() : id === 'fragC' ? gold() : M(0x1f6e7a, .35, .3)); m.scale.set(1, .5, 1.3); add(m, 0, .06); add(B(.12, .01, .03, gold()), 0, .1); break; }
    case 'amulet': { add(C(.1, .1, .03, M(0x15131a, .15, .5), 6)); add(new THREE.Mesh(new THREE.ConeGeometry(.04, .12, 4), M(0x15131a, .15, .5)), -.03, .12); add(new THREE.Mesh(new THREE.ConeGeometry(.04, .12, 4), M(0x15131a, .15, .5)), .03, .12); break; }
    case 'eye': { const t = new THREE.Mesh(new THREE.TorusGeometry(.16, .028, 8, 24), gold()); t.scale.set(1.5, .8, 1); add(t, 0, .18); add(new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), lapis()), 0, .18); const tail = B(.03, .2, .03, gold()); add(tail, -.05, .02); add(halo(0xffd060, .8), 0, .18); break; }
    case 'scar1': case 'scar2': case 'scar3': { const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), gold()); b.scale.set(.8, .45, 1.1); add(b, 0, .04); add(new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), gold()), 0, .05, .08); break; }
    case 'silver': case 'ledger': { const r = C(.04, .04, .24, M(0xe6d6a8, .9), 10); r.rotation.z = Math.PI / 2; add(r, 0, .05); add(C(.045, .045, .03, id === 'silver' ? M(0xdfe6ee, .2, 1) : M(0x8a1f1f), 10), 0, .05).rotation.z = Math.PI / 2; break; }
    case 'lamp': add(C(.03, .035, .2, M(0x2a3340, .3, .8)), 0, .1); add(C(.05, .035, .06, M(0xdfe6ee, .2, .9)), 0, .23); add(C(.04, .04, .005, M(0xcff6ff, .2, 0, { emissive: 0x8aeaff })), 0, .26); break;
    case 'stabilizer': add(B(.14, .04, .2, M(0x2a3340, .3, .8)), 0, .03); add(B(.1, .005, .12, M(0x5ad7ff, .2, 0, { emissive: 0x2ab7ff, ei: 1.2 })), 0, .055); add(C(.015, .015, .12, M(0xdfe6ee, .2, .9), 6), .05, .1); break;
    default: add(new THREE.Mesh(new THREE.OctahedronGeometry(.08), gold()), 0, .1);
  }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}

// Faille / portail vertical (shader) pour les anomalies
export function riftMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 }, power: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float time; uniform float power; varying vec2 vUv; void main(){ vec2 p=(vUv-.5)*2.; p.y*=.5; float r=length(p)*1.15; float a=atan(p.y,p.x); float s=sin(a*6.+time*2.4-r*12.)*.5+.5; float s2=sin(a*4.-time*3.1+r*7.)*.5+.5; vec3 c=mix(vec3(.3,.1,.8),vec3(.3,.95,1.),s*s2); c+=vec3(1.,.75,.3)*smoothstep(.75,1.,s)*.7; float edge=smoothstep(1.,.55,r); float core=exp(-r*2.2); gl_FragColor=vec4((c*.7+core*.8)*power, edge*power); }'
  });
}
