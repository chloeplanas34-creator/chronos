// Interface : HUD discret, inventaire, journal, carte, dialogues, pause, paramètres
import { S, settings, saveSettings } from './state.js';
import { ITEMS, MISSIONS, missionById, objText, curObjective } from './story.js';
import { glyphURL, GLYPHS } from './tex.js';
import { sfx, vol, setVol } from './audio.js';

export const $ = id => document.getElementById(id);
export const H = {}; // gestionnaires fournis par main.js
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
let overlay = null, curTab = 'inv', selItem = null, selMission = null, jsub = 'missions';

export const CHARS = {
  helia: ['HÉLIA', 'Intelligence du Conservatoire. Sa voix est calme, parfois trop.'], nakht: ['Nakht', 'Ancien du village. A oublié qui lui a fait sceller le temple.'], meryt: ['Meryt', 'Scribe du temple. Prétend m\'avoir déjà vu… demain.'], khay: ['Khay', 'Marchand de merveilles. Ne dit pas toujours la vérité.'], ramses: ['Ramsès II', 'Pharaon d\'Égypte (règne : -1279 à -1213). Père inquiet.'], ankhaf: ['Ankhaf', 'Grand prêtre d\'Horus, enfermé par l\'homme au masque.'], tahia: ['Tahia', 'Fillette figée par l\'anomalie près du puits.'], masked: ['L\'homme au masque d\'argent', 'Connaît mon nom. Écrit comme moi. Qui est-il ?']
};

// ---------- HUD ----------
export function toast(msg, kind = '') { const d = document.createElement('div'); d.className = 'toast ' + kind; d.textContent = msg; $('toasts').appendChild(d); while ($('toasts').children.length > 5) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), 4300); }
let subT = 0;
export function sub(who, text, ms = 5200) { const s = $('sub'); s.innerHTML = (who ? `<b>${esc(who)}</b>` : '') + esc(text); s.style.display = 'block'; clearTimeout(subT); subT = setTimeout(() => s.style.display = 'none', ms); }
export function prompt(text) { const p = $('prompt'), c = $('cross'); if (!text) { p.style.display = 'none'; c.classList.remove('on'); return; } p.innerHTML = `<b>E</b>${esc(text)}`; p.style.display = 'block'; c.classList.add('on'); }
let lastObj = '';
export function setObjective() {
  const m = S.track && missionById(S.track); const el = $('objective'); if (!m) { if (lastObj !== '') { el.innerHTML = ''; lastObj = ''; } return; }
  const o = curObjective(m); const h = `<div class="t">${esc(m.title)}</div><div class="o">${o ? esc(objText(o)) : '…'}</div>`; if (h !== lastObj) { el.innerHTML = h; lastObj = h; }
}
let placeT = 0; export function showPlace(name) { const e = $('place'); e.textContent = name; e.classList.add('on'); clearTimeout(placeT); placeT = setTimeout(() => e.classList.remove('on'), 3200); }
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function drawCompass(yaw, target) {
  const c = $('compass'), g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); const FOV = Math.PI * 1.1;
  g.font = 'bold 15px Segoe UI'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(.2, 'rgba(0,0,0,.45)'); grad.addColorStop(.8, 'rgba(0,0,0,.45)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grad; g.fillRect(0, 8, w, 26);
  const X = rel => w / 2 - rel / FOV * w;
  for (let d = 0; d < 360; d += 15) { const psi = d * Math.PI / 180; const rel = wrap(psi - yaw); const x = X(rel); if (x < 10 || x > w - 10) continue; const card = d % 90 === 0; g.fillStyle = card ? '#fff' : 'rgba(255,255,255,.45)'; if (card) { const t = { 0: 'N', 90: 'O', 180: 'S', 270: 'E' }[d]; g.fillStyle = d === 0 ? '#ff8a6a' : '#fff'; g.fillText(t, x, 21); } else g.fillRect(x - .5, 15, 1, 12); }
  // psi = 0 → N ; psi = 90° (gauche) → O ; 270° → E
  g.fillStyle = '#e8c26a'; g.beginPath(); g.moveTo(w / 2 - 5, 6); g.lineTo(w / 2 + 5, 6); g.lineTo(w / 2, 13); g.fill();
  if (target) { const rel = wrap(target.psi - yaw); const x = Math.max(16, Math.min(w - 16, X(rel))); g.fillStyle = '#e8c26a'; g.save(); g.translate(x, 21); g.rotate(Math.PI / 4); g.fillRect(-5, -5, 10, 10); g.restore(); g.fillStyle = '#fff'; g.font = '11px Segoe UI'; g.fillText('≈ ' + Math.max(10, Math.round(target.dist / 10) * 10) + ' m', x, 38); }
}
// ---------- Document ----------
export function doc(title, text, o = {}) {
  closeOverlay(); const ov = document.createElement('div'); ov.className = 'overlay'; ov.style.zIndex = 70;
  const gl = o.glyphs ? `<div class="gl ${o.big ? 'big' : ''}">${o.glyphs.map(g => `<figure><img src="${glyphURL(g, 128)}"><figcaption>${GLYPHS[g]}</figcaption></figure>`).join('')}</div>` : '';
  ov.innerHTML = `<div id="doc"><h3>${esc(title)}</h3>${gl}<p>${esc(text)}</p><button id="docx">Fermer</button></div>`; document.body.appendChild(ov); overlay = ov; ov.dataset.kind = 'doc';
  $('docx').onclick = () => H.closeUI(); ov.onclick = e => { if (e.target === ov) H.closeUI(); }; sfx.blip();
}
export function confirmBox(text, yes, no = 'Annuler') {
  closeOverlay(); const ov = document.createElement('div'); ov.className = 'overlay'; ov.style.zIndex = 70; ov.dataset.kind = 'confirm';
  ov.innerHTML = `<div class="panel" style="width:min(460px,92vw)"><div class="body" style="min-height:0;text-align:center"><p style="line-height:1.6">${esc(text)}</p><p><button class="gold" id="cy">${esc(yes)}</button> <button id="cn">${esc(no)}</button></p></div></div>`; document.body.appendChild(ov); overlay = ov;
  return new Promise(res => { $('cy').onclick = () => { closeOverlay(); res(true); }; $('cn').onclick = () => { closeOverlay(); res(false); }; });
}
export function closeOverlay() { if (overlay) { overlay.remove(); overlay = null; } }
export const overlayKind = () => overlay ? overlay.dataset.kind : null;

// ---------- Panneaux ----------
export function openPanel(tab) {
  closeOverlay(); curTab = tab || curTab; const ov = document.createElement('div'); ov.className = 'overlay'; overlay = ov; ov.dataset.kind = 'panel';
  const T = [['inv', 'Inventaire'], ['journal', 'Journal'], ['map', 'Carte']];
  ov.innerHTML = `<div class="panel"><div class="tabs">${T.map(([k, n]) => `<button data-k="${k}" class="${k === curTab ? 'on' : ''}">${n}</button>`).join('')}<span class="sp"></span><button class="x" id="px">✕ Fermer</button></div><div class="body" id="pbody"></div></div>`;
  document.body.appendChild(ov); ov.querySelectorAll('.tabs button[data-k]').forEach(b => b.onclick = () => openPanel(b.dataset.k)); $('px').onclick = () => H.closeUI(); ov.onclick = e => { if (e.target === ov) H.closeUI(); };
  ({ inv: renderInv, journal: renderJournal, map: renderMap, travel: renderTravel, pause: renderPause, settings: renderSettings, help: renderHelp })[curTab]($('pbody'));
}
export function openTravel() {
  closeOverlay(); const ov = document.createElement('div'); ov.className = 'overlay'; overlay = ov; ov.dataset.kind = 'panel';
  ov.innerHTML = `<div class="panel"><div class="tabs"><button class="on">Console temporelle — Chronologie</button><span class="sp"></span><button class="x" id="px">✕ Fermer</button></div><div class="body" id="pbody"></div></div>`; document.body.appendChild(ov); $('px').onclick = () => H.closeUI(); renderTravel($('pbody'));
}
export function openMenu(kind) {
  closeOverlay(); const ov = document.createElement('div'); ov.className = 'overlay'; overlay = ov; ov.dataset.kind = kind === 'pause' ? 'pause' : 'menu';
  const titles = { pause: 'Pause', settings: 'Paramètres', help: 'Commandes' };
  ov.innerHTML = `<div class="panel" style="width:min(640px,94vw)"><div class="tabs"><button class="on">${titles[kind]}</button><span class="sp"></span><button class="x" id="px">${kind === 'pause' ? '▶ Reprendre' : '✕ Fermer'}</button></div><div class="body" id="pbody"></div></div>`; document.body.appendChild(ov); $('px').onclick = () => H.closeUI();
  ({ pause: renderPause, settings: renderSettings, help: renderHelp })[kind]($('pbody'));
}
function renderInv(b) {
  const items = S.items; if (selItem && !items.includes(selItem)) selItem = null; selItem = selItem || items[0] || null;
  b.innerHTML = `<div class="two"><div><div class="grid">${items.map(i => `<div class="slot ${i === selItem ? 'sel' : ''}" data-i="${i}"><span class="i">${ITEMS[i].i}</span>${esc(ITEMS[i].n)}</div>`).join('') || '<p style="color:var(--dim)">Votre sac est vide. Explorez, ramassez, examinez.</p>'}</div></div><div class="detail" id="idet"></div></div>`;
  b.querySelectorAll('.slot').forEach(s => s.onclick = () => { selItem = s.dataset.i; sfx.blip(); renderInv(b); });
  const d = $('idet'); if (!selItem) { d.innerHTML = '<p style="color:var(--dim)">Sélectionnez un objet pour le lire, l\'examiner ou l\'utiliser.</p>'; return; }
  const it = ITEMS[selItem]; d.innerHTML = `<h3>${it.i} ${esc(it.n)}</h3><span class="tag">${esc(it.t)}</span><p>${esc(it.d)}</p><p><button id="bEx">Examiner</button> <button class="gold" id="bUse">Utiliser</button></p><p style="color:var(--dim);font-size:12px">« Utiliser » : l'objet agit sur ce que vous visez (porte, mécanisme…) — placez-vous devant avant de l'ouvrir. La lampe s'allume directement.</p>`;
  $('bEx').onclick = () => { if (it.doc) doc(it.doc, it.text); else doc(it.n, it.d + (['fragA', 'fragB', 'fragC', 'eye'].includes(selItem) ? '\n\nUn œil stylisé, serti de lapis et d\'or. Au dos, un signe : « Que l\'œil voie ce qui est caché. »' : '')); };
  $('bUse').onclick = () => H.useItem(selItem);
}
function renderJournal(b) {
  b.innerHTML = `<div class="sub-tabs">${[['missions', 'Missions'], ['notes', 'Notes & indices'], ['chars', 'Personnages']].map(([k, n]) => `<button data-s="${k}" class="${jsub === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="jb"></div>`;
  b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { jsub = x.dataset.s; renderJournal(b); }); const jb = $('jb');
  if (jsub === 'notes') { jb.innerHTML = S.notes.length ? S.notes.map(n => `<div class="detail" style="margin-bottom:14px"><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div>`).join('') : '<p style="color:var(--dim)">Aucune note. Les indices importants s\'inscrivent ici automatiquement.</p>'; return; }
  if (jsub === 'chars') { jb.innerHTML = S.met.length ? S.met.map(id => `<div class="detail" style="margin-bottom:12px"><h3>${esc((CHARS[id] || [id])[0])}</h3><p>${esc((CHARS[id] || ['', ''])[1])}</p></div>`).join('') : '<p style="color:var(--dim)">Vous n\'avez encore rencontré personne.</p>'; return; }
  const ms = MISSIONS.filter(m => S.missions[m.id]); ms.sort((a, c) => (S.missions[a.id].status === 'done') - (S.missions[c.id].status === 'done'));
  if (!selMission || !S.missions[selMission]) selMission = S.track || (ms[0] && ms[0].id);
  jb.innerHTML = `<div class="two"><div class="mlist">${ms.map(m => `<div class="mi ${m.id === selMission ? 'sel' : ''} ${S.missions[m.id].status}" data-m="${m.id}"><span>${S.track === m.id ? '◉ ' : ''}${m.secret ? '★ ' : ''}${esc(m.title)}</span><small>${S.missions[m.id].status === 'done' ? 'terminée' : m.era === 'lab' ? 'base' : 'Égypte'}</small></div>`).join('') || '<p style="color:var(--dim)">Aucune mission.</p>'}</div><div class="detail" id="mdet"></div></div>`;
  jb.querySelectorAll('.mi').forEach(x => x.onclick = () => { selMission = x.dataset.m; sfx.blip(); renderJournal(b); });
  const m = selMission && missionById(selMission); if (!m) return; const cur = curObjective(m), st = S.missions[m.id].status;
  $('mdet').innerHTML = `<h3>${esc(m.title)}</h3><span class="tag">${m.secret ? 'Mission secrète' : st === 'done' ? 'Terminée' : 'En cours'}</span><p>${esc(m.desc)}</p>${m.obj.map(o => `<div class="obj ${o.done() ? 'ok' : o === cur ? 'cur' : ''}">${esc(objText(o))}</div>`).join('')}${st === 'active' && m.era === S.era ? `<p><button class="gold" id="bTrack">${S.track === m.id ? 'Mission suivie' : 'Suivre cette mission'}</button></p>` : ''}`;
  const bt = $('bTrack'); if (bt) bt.onclick = () => { S.track = m.id; H.refreshHud(); renderJournal(b); };
}
function renderMap(b) {
  b.innerHTML = '<canvas id="mapc" width="900" height="560"></canvas><p style="color:var(--dim);font-size:12px;margin:8px 0 0">Seuls les lieux que vous avez découverts apparaissent. Le losange doré est la zone approximative de l\'objectif suivi.</p>'; H.drawMap($('mapc'));
}
const ERAS = [['-', 'Préhistoire', 'Signal brouillé : aucune faille localisée.', 0], ['-1250', 'Égypte antique', 'Faille détectée à proximité d\'un village du Nil, sous Ramsès II.', 1], ['-450', 'Grèce antique', 'Coordonnées instables.', 0], ['-50', 'Rome antique', 'Coordonnées instables.', 0], ['1200', 'Moyen Âge', 'Coordonnées instables.', 0], ['1500', 'Renaissance', 'Coordonnées instables.', 0], ['1850', 'XIXe siècle', 'Coordonnées instables.', 0], ['1920-1980', 'XXe siècle', 'Coordonnées instables.', 0], ['2487', 'Le Futur', 'Signal brouillé : accès niveau 0 requis.', 0]];
function renderTravel(b) {
  const ready = H.hasKit(); b.innerHTML = `<p style="color:var(--dim);margin-top:0">Chronologie du Conservatoire. Seules les époques dont une faille est localisée peuvent être rejointes ; les autres restent verrouillées (cette version contient la base et l'Égypte antique).</p><div class="tl">${ERAS.map(([y, n, d, ok]) => { const code = n === 'Égypte antique' ? 'egypte' : ''; const open = ok && S.unlocked.includes(code); return `<div class="era ${open ? '' : 'lock'}"><span class="y">${y}</span><span class="nm">${open ? '' : '🔒 '}${esc(n)}<small>${esc(open ? d + (S.flags.fracture_closed ? ' — faille refermée.' : '') : (ok ? d : 'Verrouillée — ' + d))}</small></span>${open ? `<button class="gold" data-e="${code}">Lancer le voyage</button>` : ''}</div>`; }).join('')}</div>${ready ? '' : '<p style="color:#ffb050">⚠ Équipement incomplet : récupérez la lampe Chronos et le stabilisateur dans la zone de préparation (sud-est) avant de partir.</p>'}`;
  b.querySelectorAll('[data-e]').forEach(x => x.onclick = () => H.travel(x.dataset.e));
}
function renderPause(b) {
  b.innerHTML = `<div style="display:flex;flex-direction:column;gap:10px"><button class="gold" id="p1">Reprendre</button><button id="p2">Sauvegarder maintenant</button><button id="p3">Paramètres</button><button id="p4">Commandes</button><button id="p5">Inventaire / Journal / Carte</button><button id="p6">Quitter vers le titre</button></div><p id="pinfo" style="color:var(--dim);font-size:12px;margin-top:14px">Sauvegarde automatique toutes les 20 secondes et à chaque événement important.</p>`;
  $('p1').onclick = () => H.closeUI(); $('p2').onclick = () => { H.save(); $('pinfo').textContent = 'Partie sauvegardée.'; }; $('p3').onclick = () => openMenu('settings'); $('p4').onclick = () => openMenu('help'); $('p5').onclick = () => openPanel('inv'); $('p6').onclick = () => H.toTitle();
}
function renderHelp(b) { b.innerHTML = `<div id="help"><b>Z Q S D</b> / <b>W A S D</b> ou flèches : se déplacer<br><b>Souris</b> : regarder (la souris est capturée)<br><b>Maj</b> : courir · <b>Ctrl</b> : marcher lentement · <b>Espace</b> : sauter<br><b>E</b> : interagir (parler, ramasser, ouvrir, tourner, tirer…)<br><b>I</b> : inventaire · <b>J</b> : journal · <b>M</b> : carte · <b>F</b> : lampe<br><b>Échap</b> : pause (libère la souris)<br>Dialogues : cliquez ou touches <b>1 – 4</b>.<br><br>Tactile : joystick à gauche, glisser à droite pour regarder, boutons E / saut / course, menus en haut à droite.</div>`; }
function renderSettings(b) {
  const row = (k, label, min, max, step, fmt = v => v) => `<div class="setrow"><label>${label}</label><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${settings[k]}"><span data-v="${k}" style="width:50px">${fmt(settings[k])}</span></div>`;
  b.innerHTML = row('sens', 'Sensibilité souris', .3, 2.5, .05) + row('fov', 'Champ de vision', 55, 100, 1) + row('music', 'Volume musique/ambiance', 0, 1, .05) + row('sfx', 'Volume effets', 0, 1, .05) +
    `<div class="setrow"><label>Ombres</label><input type="checkbox" data-c="shadows" ${settings.shadows ? 'checked' : ''}></div><div class="setrow"><label>Inverser l'axe vertical</label><input type="checkbox" data-c="invertY" ${settings.invertY ? 'checked' : ''}></div><div class="setrow"><label>Qualité d'image</label><select data-q><option value=".7">Économique</option><option value="1">Normale</option><option value="1.5">Haute</option></select></div><p><button id="sw">Effacer la sauvegarde</button></p>`;
  b.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { settings[i.dataset.k] = +i.value; b.querySelector(`[data-v=${i.dataset.k}]`).textContent = i.value; vol.music = settings.music; vol.sfx = settings.sfx; setVol(); saveSettings(); H.applySettings(); });
  b.querySelectorAll('input[type=checkbox]').forEach(i => i.onchange = () => { settings[i.dataset.c] = i.checked; saveSettings(); H.applySettings(); });
  const q = b.querySelector('[data-q]'); q.value = String(settings.quality); q.onchange = () => { settings.quality = +q.value; saveSettings(); H.applySettings(); };
  $('sw').onclick = async () => { if (await confirmBox('Effacer définitivement la sauvegarde ?', 'Effacer')) { H.wipe(); toast('Sauvegarde effacée'); } };
}
// ---------- Dialogue ----------
let typeT = 0;
export function dialogShow(name, text, choices, onPick) {
  const d = $('dlg'); d.classList.remove('hidden'); d.querySelector('.n').textContent = name; const t = d.querySelector('.t'); const c = d.querySelector('.c'); c.innerHTML = ''; clearInterval(typeT); let i = 0; t.textContent = '';
  const showC = () => { c.innerHTML = ''; choices.forEach((ch, k) => { const b = document.createElement('button'); b.innerHTML = `<i>${k + 1}</i>${esc(ch.t)}`; b.onclick = () => { sfx.blip(); onPick(ch); }; c.appendChild(b); }); };
  typeT = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i % 6 === 0) sfx.talk(); if (i >= text.length) { clearInterval(typeT); t.textContent = text; showC(); } }, 16);
  d.onclick = e => { if (i < text.length && !e.target.closest('button')) { i = text.length; } };
}
export function dialogHide() { clearInterval(typeT); $('dlg').classList.add('hidden'); }
export function dialogKey(n) { const b = $('dlg').querySelectorAll('.c button')[n]; if (b) b.click(); }
export const dialogOpen = () => !$('dlg').classList.contains('hidden');
