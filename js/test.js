const C = window.CHRONOS; const out = []; const log = (...a) => { out.push(a.join(' ')); console.log('T:', ...a); };
const wait = ms => new Promise(r => setTimeout(r, ms));
window.addEventListener('error', e => log('ERROR', e.message, e.filename + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => log('REJECT', e.reason && e.reason.stack || e.reason));
const q = new URLSearchParams(location.search);
const SH = {
  lab_spawn: () => { },
  probe: async () => { C.enterWorld("egypte"); C.tele(12, 24, -Math.PI / 2); C.look(-Math.PI / 2, 0); await wait(500); C.camera.updateMatrixWorld(); const rc = new C.THREE.Raycaster(); rc.setFromCamera(new C.THREE.Vector2(0, 0), C.camera); log("cam", C.camera.position.toArray().map(v => v.toFixed(1)).join(","), "pl", C.pl.x, C.pl.y, C.pl.z, "inScene", C.camera.parent === C.W.scene); const hs = rc.intersectObjects(C.W.scene.children, true).slice(0, 4); for (const h of hs) { const o = h.object; log("hit", h.distance.toFixed(1), "pt", h.point.toArray().map(v => v.toFixed(1)).join(","), "wp", o.getWorldPosition(new C.THREE.Vector3()).toArray().map(v => v.toFixed(1)).join(","), "scale", o.scale.toArray().map(v => v.toFixed(2)).join(","), o.type, o.geometry.type, o.position.toArray().map(v => v.toFixed(1)).join(","), JSON.stringify(o.geometry.parameters || {}).slice(0, 80), o.material.map ? "map" : "nomap"); } },
  dbg: async () => { await wait(800); const r = C.renderer, gl = r.getContext(); const px = new Uint8Array(4); gl.readPixels(640, 360, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); log("calls", r.info.render.calls, "tris", r.info.render.triangles, "progs", r.info.programs.length, "px", Array.from(px).join(","), "err", gl.getError()); log("cam", C.camera.position.toArray().map(v => v.toFixed(1)).join(","), "rot", C.camera.rotation.toArray().slice(0,3).map(v => (+v).toFixed(2)).join(","), "parent", C.camera.parent === C.W.scene, "fov", C.camera.fov, "aspect", C.camera.aspect);
    log("lights", C.W.scene.children.filter(c => c.isLight).length, "hemi", C.W.rig.hemi.intensity, "sun", C.W.rig.sun.intensity);
    const sz = C.renderer.getSize(new (C.camera.position.constructor.prototype.constructor === Object ? Object : C.camera.position.constructor)()); log("size", JSON.stringify(sz), "pr", C.renderer.getPixelRatio()); },
  lab_hall: () => { C.tele(0, 10, 0); C.look(0, .05); },
  lab_hall2: () => { C.tele(-8, 8, -.6); C.look(-.6, .1); },
  lab_library: () => { C.tele(-15, -6, Math.PI / 2); C.look(Math.PI / 2, 0); },
  lab_control: () => { C.tele(15, -4, -Math.PI / 2 - .3); C.look(-Math.PI / 2 - .3, 0); },
  lab_labo: () => { C.tele(14, 10, -Math.PI / 2 + .5); C.look(-Math.PI / 2 + .5, 0); },
  lab_gallery: () => { C.tele(-3, 14, Math.PI / 2 + .4); C.look(Math.PI / 2 + .4, 0); },
  lab_terrace: () => { C.tele(0, -14, 0); C.look(0, .1); },
  lab_active: () => { C.tele(0, 6, 0); C.look(0, .1); C.W.setPower(1); },
  eg_arrive: () => { C.enterWorld('egypte'); },
  eg_village: () => { C.enterWorld('egypte'); C.tele(0, 36, 0); C.look(0, 0.02); },
  eg_market: () => { C.enterWorld('egypte'); C.tele(12, 24, -Math.PI / 2); C.look(-Math.PI / 2, 0); },
  eg_nile: () => { C.enterWorld('egypte'); C.tele(55, 26, -Math.PI / 2); C.look(-Math.PI / 2, 0); },
  eg_avenue: () => { C.enterWorld('egypte'); C.tele(0, -6, 0); C.look(0, .1); },
  eg_gate: () => { C.enterWorld('egypte'); C.tele(0, -38, 0); C.look(0, .12); },
  eg_court: () => { C.story.setF('gate_open'); C.enterWorld('egypte'); C.tele(0, -53, 0); C.look(0, .02); },
  eg_hall: () => { C.story.setF('gate_open'); C.story.setF('pharaoh_met'); C.story.setF('guards_aside'); C.enterWorld('egypte'); C.tele(0, -78, 0); C.look(0, .02); },
  eg_sanct: () => { C.story.setF('gate_open'); C.story.setF('sanct_open'); C.enterWorld('egypte'); C.tele(0, -99, 0); C.look(0, .1); },
  eg_tomb: () => { C.story.setF('tomb_open'); C.story.give('lamp'); C.enterWorld('egypte'); C.tele(-85, -14, Math.PI / 2); C.look(Math.PI / 2, 0); },
  eg_night: () => { C.enterWorld('egypte'); C.S.tod = .82; C.tele(0, 36, 0); C.look(0, .05); },
  eg_house: () => { C.enterWorld('egypte'); C.tele(-17, 11, Math.PI / 2 + .3); C.look(Math.PI / 2 + .3, 0); C.W.ups; },
};
(async () => { if (q.get("run")) return;
  try {
    C.startGame(false); await wait(300);
    const s = q.get("shot"); if (s) { await SH[s](); C.renderNow(); await wait(1200); C.renderNow(); }
    if (!s) log('boot ok');
  } catch (e) { log('FATAL', e.stack); }
  const pre = document.createElement('pre'); pre.id = 'testout'; pre.textContent = out.join('\n'); document.body.appendChild(pre); document.title = 'TESTDONE';
})();


// ======== SCÉNARIO COMPLET (index.html?test=1&run=full) ========
if (q.get('run') === 'full') (async () => {
  const f = C.story.f, has = C.story.has, ever = C.story.ever, S = C.S; let pass = 0, fail = 0;
  const ok = (c, m) => { if (c) pass++; else fail++; log(c ? 'PASS' : 'FAIL', m); };
  const until = async (fn, ms = 8000) => { let n = 0; while (!fn() && n * 50 < Math.min(ms, 12000)) { C.tick(1, .05); await wait(25); n++; } return !!fn(); };
  const btns = () => [...document.querySelectorAll('#dlg .c button')];
  async function talk(npcId, ...frags) {
    if (npcId === 'helia') C.ctx.talkId('helia'); else { const npc = C.W.npcs.find(n => n.id === npcId); if (!npc) { ok(false, 'npc ' + npcId); return; } C.startDialog(npc); }
    for (const fr of frags) { if (!(await until(() => btns().length, 20000))) { log('no buttons for', fr); break; } const b = typeof fr === 'number' ? btns()[fr] : btns().find(x => x.textContent.includes(fr)); if (!b) { log('choice missing:', fr, '| have:', btns().map(x => x.textContent).join(' / ')); break; } b.click(); await wait(30); if (C.state !== 'dialog') break; }
    if (C.state === 'dialog') C.endDialog(); await wait(50);
  }
  const I = id => { const r = C.interact(id); if (r !== 'ok') log('interact', id, '->', r); if (C.state === 'panel') C.closeUI(); return r; };
  const mis = id => (S.missions[id] || {}).status; const press = (id, n) => { for (let i = 0; i < n; i++) I(id); };
  const move = async (dir, secs, run = true) => { const t0 = C.pl.x; for (let i = 0; i < secs * 30; i++) { C.step(1 / 30, { x: dir.x || 0, z: dir.z || 0, run, jump: false }); } };
  try {
    C.startGame(false); await wait(300);
    ok(C.state === 'play' && C.W.id === 'lab', 'démarrage dans le labo'); ok(mis('L1') === 'active', 'mission L1 active (Éveil)');
    // --- Collisions labo : on fonce dans le mur est depuis le hall
    C.tele(8, 4, -Math.PI / 2); await move({ z: 1 }, 2); ok(C.pl.x < 11.9 + .01 && C.pl.x > 10, 'collision : mur est du hall (x=' + C.pl.x.toFixed(2) + ')');
    // porte coulissante automatique : bibliothèque (x=-12, z=-6)
    C.tele(-8, -6, Math.PI / 2); C.W.updateBlocks(.016, C.pl); for (let i = 0; i < 60; i++) { C.W.updateBlocks(1 / 30, C.pl); } await move({ z: 1 }, 3, false); ok(C.pl.x < -13, 'porte auto : on entre dans la bibliothèque (x=' + C.pl.x.toFixed(2) + ')');
    // porte fermée quand on est loin
    C.tele(8, 8, 0); for (let i = 0; i < 90; i++) C.W.updateBlocks(1 / 30, C.pl); ok(C.W.blocks.some(b => b.t === 0), 'portes refermées à distance');
    // saut sur marche (plateforme de la machine h=.3) : marche
    C.tele(2.2, 8, 0); await move({ z: 1 }, 3, false); ok(C.pl.y > .25 && C.pl.y < .4, 'marche sur la plate-forme de la machine (y=' + C.pl.y.toFixed(2) + ')');
    // saut
    C.tele(15, 15, 0); C.step(1 / 30, { x: 0, z: 0, jump: true }); for (let i = 0; i < 6; i++) C.step(1 / 30, { x: 0, z: 0 }); ok(C.pl.y > .3, 'saut (y=' + C.pl.y.toFixed(2) + ')'); for (let i = 0; i < 40; i++) C.step(1 / 30, { x: 0, z: 0 }); ok(C.pl.y === 0, 'retombe au sol');
    // visée : le joueur regarde la console
    C.tele(0, 5, 0); C.look(0, -.15); ok(/console temporelle/.test(C.targetNow() || ''), 'visée : console temporelle -> ' + C.targetNow());
    C.tele(15.8, -3.2, -Math.PI / 2 + .45); C.look(-Math.PI / 2 + .45, 0);
    // --- Briefing
    await talk('helia', 'Pourquoi moi', 'Que dois-je faire', 'Compris'); ok(f('helia_briefed'), 'HÉLIA a briefé');
    I('board'); ok(f('board_seen'), 'tableau des missions consulté');
    // tentative de voyage sans équipement
    C.beginTravel('egypte'); ok(C.state === 'play', 'voyage refusé sans équipement');
    I('locker_lamp'); I('locker_stabilizer'); ok(has('lamp') && has('stabilizer'), 'équipement pris (casiers)');
    // lire un livre
    I('book_b_glyph'); ok(true, 'livre lu sans erreur');
    // sauvegarde/chargement
    C.tele(3, 3, 1.2); C.save(); const snap = JSON.stringify(S); C.resetState(); ok(S.items.length === 0, 'reset'); C.load(); ok(JSON.stringify(S) === snap && S.pos.x === 3, 'sauvegarde/chargement identiques'); C.tele(0, 8, 0);
    // --- Voyage
    C.beginTravel('egypte'); ok(C.state === 'travel', 'voyage lancé');
    ok(await until(() => C.W.id === 'egypte' && C.state === 'play', 60000), 'arrivée en Égypte'); ok(f('traveled_egypt') && mis('L1') === 'done', 'mission Éveil terminée'); ok(mis('E1') === 'active', 'mission E1 débloquée');
    ok(Math.abs(C.pl.z - 52) < 1, 'spawn à la balise');
    // --- Collisions Égypte : puits
    C.tele(0, 30, 0); await move({ z: 1 }, 3, false); ok(Math.hypot(C.pl.x, C.pl.z - 22) >= 1.4, 'collision : puits (d=' + Math.hypot(C.pl.x, C.pl.z - 22).toFixed(2) + ')');
    // maison de Nakht : porte fermée bloque
    C.tele(-6, 13, Math.PI / 2); await move({ z: 1 }, 2.5, false); ok(C.pl.x > -12.2, 'porte fermée de Nakht bloque (x=' + C.pl.x.toFixed(2) + ')');
    C.tele(-10.5, 13, Math.PI / 2); C.look(Math.PI / 2, 0); ok(/Ouvrir la porte/.test(C.targetNow() || ''), 'visée : porte (' + C.targetNow() + ')'); C.interactNow(); for (let i = 0; i < 40; i++) C.W.updateBlocks(1 / 30, C.pl);
    await move({ z: 1 }, 2.5, false); ok(C.pl.x < -14, 'porte ouverte : on entre chez Nakht (x=' + C.pl.x.toFixed(2) + ')');
    // --- Nakht
    C.tele(-9.5, 12.5, -Math.PI / 2); await talk('nakht', 'Quelles choses', 'Je vais chercher', 'Merci', 'À bientôt'); ok(f('nakht_met'), 'Nakht rencontré'); ok(['E2', 'E3', 'E4'].every(m => mis(m) === 'active'), 'missions E2/E3/E4 actives');
    // --- Anomalies
    I('pick_bottle'); I('pick_watch'); ok(!f('anomalies_cleared'), 'anomalies : 2/3'); I('pick_usb'); ok(f('anomalies_cleared') && mis('E2') === 'done', 'anomalies : mission E2 terminée'); ok(C.W.npcs.find(n => n.id === 'tahia').frozen === false, 'Tahia libérée');
    await talk('tahia', 'Merci, Tahia'); 
    // analyse au labo plus tard
    // --- Meryt / Khay
    await talk('meryt', 'Qui t\'a parlé', 'Je dois quand même', 'J\'enquête sur Khay', 'Merci, Meryt'); ok(has('ledger'), 'registre obtenu');
    await talk('khay', 'D\'où vient', 'Je crois que tu mens', '[Présenter', 'Merci, Khay'); ok(has('fragA') && f('khay_exposed') && S.choices.khay === 'preuve', 'Khay confondu : éclat I obtenu'); ok(mis('E3') === 'done', 'mission E3 terminée');
    // --- Tablettes + anneaux
    I('tab_sun'); I('tab_water'); I('tab_life'); ok(mis('E4') === 'done' && mis('E5') === 'active', 'tablettes lues : E5 active');
    C.tele(0, -40, 0); press('ring0', 3); press('ring1', 2); press('ring2', 3); ok(!f('gate_open'), 'mauvaise combinaison : porte fermée'); press('ring2', 1);
    ok(await until(() => f('gate_open'), 5000), 'bonne combinaison : la porte s\'ouvre'); ok(mis('E5') === 'done', 'mission E5 terminée');
    for (let i = 0; i < 400; i++) C.W.updateBlocks(.05, C.pl); C.tele(0, -44, Math.PI); await move({ z: -1 }, 3, true); ok(C.pl.z < -53, 'on traverse la porte du temple (z=' + C.pl.z.toFixed(1) + ')');
    // --- Pharaon + statues
    C.tele(0, -62, Math.PI); await talk('ramses', 'Où est le grand prêtre', 'Que Maât'); ok(f('pharaoh_met') && f('guards_aside'), 'pharaon rencontré, gardes écartés');
    press('statue0', 3); press('statue1', 3); press('statue2', 1); ok(!f('statues_ok'), 'statues : pas encore'); press('statue3', 1);
    ok(await until(() => f('statues_ok'), 5000), 'statues alignées : passage secret'); ok(mis('E6') === 'done', 'mission E6 terminée');
    for (let i = 0; i < 200; i++) C.W.updateBlocks(.05, C.pl); C.tele(-12, -60, Math.PI / 2); await move({ z: 1 }, 3, true); ok(C.pl.x < -20, 'on entre dans la chambre secrète (x=' + C.pl.x.toFixed(1) + ')'); C.tick(3); ok(f("chamber_entered"), 'chambre secrète détectée');
    // --- Ankhaf
    await talk('ankhaf', 'Tiens bon'); ok(!f('ankhaf_saved'), 'Ankhaf sans eau : rien'); I('pick_jar'); ok(has('jar_empty'), 'cruche ramassée'); I('well'); ok(has('jar_full') && !has('jar_empty'), 'cruche remplie au puits');
    await talk('ankhaf', 'Donner', 'Comment fermer', 'Je m\'en charge'); ok(f('ankhaf_saved') && has('fragB') && has('amulet'), 'Ankhaf sauvé : éclat II + amulette'); ok(mis('E7') === 'done' && mis('E8') === 'active', 'E7 terminée, E8 active');
    // --- Tombeau
    C.tele(-76, -14, Math.PI / 2); ok(/sceau|Poser/.test(C.targetNow() || ''), 'visée : dalle du tombeau (' + C.targetNow() + ')'); I('tombdoor'); ok(f('tomb_open'), 'tombeau ouvert');
    for (let i = 0; i < 200; i++) C.W.updateBlocks(.05, C.pl); C.tele(-76, -14, Math.PI / 2); await move({ z: 1 }, 3, false); ok(C.pl.x < -82, 'on entre dans le tombeau (x=' + C.pl.x.toFixed(1) + ')');
    I("lever_scarabee"); I("lever_oeil"); ok(!f("levers_ok"), "mauvais ordre des leviers : reset"); I("lever_scarabee"); I('lever_oiseau'); ok(f('levers_ok'), 'leviers dans le bon ordre');
    for (let i = 0; i < 200; i++) C.W.updateBlocks(.05, C.pl); I('pick_fragC'); ok(has('fragC'), 'éclat III récupéré'); ok(mis('E8') === 'done', 'E8 terminée');
    // --- Œil
    ok(mis('E9') === 'active', 'E9 active'); C.tele(0, -81, Math.PI); C.look(Math.PI, -.4); I('eyepedestal'); ok(f('eye_made') && has('eye'), 'Œil d\'Horus reconstitué'); ok(mis('E9') === 'done' && mis('E10') === 'active', 'E9 terminée');
    C.tele(0, -92, Math.PI); await move({ z: -1 }, 2, false); ok(C.pl.z > -99.2, 'sanctuaire fermé : mur (z=' + C.pl.z.toFixed(1) + ')'); I('sancdoor'); ok(f('sanct_open'), 'sanctuaire ouvert'); for (let i = 0; i < 300; i++) C.W.updateBlocks(.05, C.pl);
    C.tele(0, -96, Math.PI); await move({ z: -1 }, 2.5, false); ok(C.pl.z < -101, 'on entre dans le sanctuaire (z=' + C.pl.z.toFixed(1) + ')'); C.tick(3); ok(f("sanct_entered"), 'sanctuaire visité');
    // --- Faille
    I('fracture'); ok(f('fracture_started'), 'fermeture de la faille lancée'); ok(await until(() => f('fracture_closed'), 60000), 'faille refermée'); ok(await until(() => C.state === 'dialog', 60000), 'l\'homme au masque apparaît et parle');
    for (const fr of ['Qui es-tu', 'Pourquoi détraquer', 'Je t\'arrête', '(Il disparaît']) { if (!(await until(() => btns().length, 20000))) break; const b = btns().find(x => x.textContent.includes(fr)) || btns()[0]; b.click(); await wait(40); }
    await wait(100); if (C.state === 'dialog') C.endDialog(); ok(f('masked_met') && has('silver'), 'message d\'argent obtenu');
    // --- Retour
    C.tele(0, 55.6, Math.PI); C.look(Math.PI, 0); ok(/balise/i.test(C.targetNow() || ''), 'visée : balise (' + C.targetNow() + ')'); C.interactNow(); await wait(200); const cy = document.getElementById('cy'); ok(!!cy, 'confirmation de retour affichée'); if (cy) cy.click();
    ok(await until(() => C.W.id === 'lab' && C.state === 'play', 60000), 'retour au labo'); ok(f('back_lab'), 'retour enregistré');
    await talk('helia', 'C\'est impossible', 'J\'y vais'); ok(f('final_note'), 'message d\'argent analysé par HÉLIA'); I('eyestand'); ok(f('eye_exhibited'), 'Œil exposé dans la galerie'); I('analyzer');
    ok(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'L2'].every(m => mis(m) === 'done'), 'TOUTES les missions principales terminées : ' + Object.entries(S.missions).map(([k, v]) => k + ':' + v.status[0]).join(' '));
    // secret : scarabées
    ok(!S.missions.S1, 'mission secrète non encore révélée');
    C.enterWorld('egypte'); I('pick_scar1'); ok(mis('S1') === 'active', 'mission secrète révélée'); I('pick_scar2'); I('pick_scar3'); ok(mis('S1') === 'done', 'mission secrète terminée');
    ok(S.discovered.length >= 4, 'lieux découverts : ' + S.discovered.length); ok(S.met.length >= 6, 'personnages rencontrés : ' + S.met.join(','));
    C.save(); ok(true, 'sauvegarde finale');
  } catch (e) { log('FATAL', e.stack); fail++; }
  log('RÉSULTAT', pass, 'réussis,', fail, 'échecs');
  const pre = document.createElement('pre'); pre.id = 'testout'; pre.textContent = out.join('\n'); document.body.appendChild(pre); document.title = 'TESTDONE';
})();
if (q.get('run') === 'travel') (async () => {
  C.startGame(false); await wait(200); C.story.give('lamp'); C.story.give('stabilizer');
  C.beginTravel("egypte"); for (let k = 0; k < 8; k++) { C.tick(20, .05); log('t', k, 'state', C.state, 'world', C.W.id, 'trav', C.trav && C.trav.t.toFixed(2), 'T', C.T.toFixed(2)); }
  const pre = document.createElement('pre'); pre.id = 'testout'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
})();
