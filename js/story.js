// Histoire : objets, missions, dialogues, textes lisibles
import { S } from './state.js';

export const hooks = { toast: () => { }, changed: () => { } };
export const f = n => !!S.flags[n];
export const has = id => S.items.includes(id);
export const ever = id => !!S.everHad[id];
export function setF(n, v = true) { if (!!S.flags[n] === v) return; S.flags[n] = v; tick(); }
export function give(id, silent) { if (has(id)) return; S.items.push(id); S.everHad[id] = true; if (!silent) hooks.toast(`Objet obtenu : ${ITEMS[id].n}`, 'item'); tick(); }
export function take(id) { const i = S.items.indexOf(id); if (i >= 0) { S.items.splice(i, 1); tick(); } }
export function note(id, title, text) { if (S.notes.find(n => n.id === id)) return; S.notes.push({ id, title, text }); hooks.toast('Note ajoutée au journal', 'note'); }
export function meet(id) { if (!S.met.includes(id)) { S.met.push(id); hooks.changed(); } }
const cnt = (...ids) => ids.filter(i => ever(i)).length;

export const ITEMS = {
  lamp: { n: 'Lampe Chronos', i: '🔦', t: 'Outil', d: 'Lampe-torche à lumière froide du Conservatoire. Touche F pour l\'allumer ou l\'éteindre. Indispensable dans les lieux sombres.' },
  stabilizer: { n: 'Stabilisateur temporel', i: '📟', t: 'Outil', d: 'Appareil capable de verrouiller localement une faille temporelle. À utiliser à proximité immédiate d\'une anomalie majeure.' },
  bottle: { n: 'Bouteille en plastique', i: '🧴', t: 'Anachronisme', d: 'Une bouteille en PET, vide. Elle n\'a rien à faire sous le soleil du Nouvel Empire. Étiquette illisible, mais un code de lot : 2031.' },
  watch: { n: 'Montre-bracelet numérique', i: '⌚', t: 'Anachronisme', d: 'Une montre à cristaux liquides. L\'écran affiche une heure qui n\'a aucun sens ici… et elle avance à l\'envers.' },
  usb: { n: 'Clé USB', i: '💾', t: 'Anachronisme', d: 'Une clé mémoire de 64 Go. Sur l\'étiquette, trois lettres gravées à la main : « C.H.R ». Quelqu\'un du Conservatoire l\'a laissée ici.' },
  ledger: { n: 'Registre du marché', i: '📜', t: 'Document', d: 'Copie des échanges de la semaine tenue par la scribe Meryt.', doc: 'Registre du marché de Meryt, scribe', text: '« 3e jour de la crue — Ptahmès, 2 paniers de dattes contre 1 pièce de lin.\n4e jour — Henet, 1 collier de fayence contre 5 mesures d\'orge.\n5e jour — Khay le marchand reçoit d\'un étranger au visage couvert d\'argent un éclat de pierre sculptée (un morceau d\'œil, dit-on), en échange de trois jarres de grain. L\'étranger lui demande de le garder jusqu\'à l\'arrivée du « Voyageur » et de ne rien lui dire.\n6e jour — Kenamon, 1 chèvre contre un filet de pêche. »' },
  jar_empty: { n: 'Cruche vide', i: '🏺', t: 'Objet', d: 'Une cruche d\'argile pour transporter l\'eau. Il suffit de la remplir au puits ou au fleuve.' },
  jar_full: { n: 'Cruche d\'eau', i: '🫗', t: 'Objet', d: 'Une cruche pleine d\'eau fraîche du Nil, pour qui en a un besoin urgent.' },
  fragA: { n: 'Éclat de l\'Œil (I)', i: '🔶', t: 'Artefact', d: 'Premier éclat d\'une amulette brisée en forme d\'œil d\'Horus, en lapis-lazuli et en or. Obtenu chez Khay.' },
  fragB: { n: 'Éclat de l\'Œil (II)', i: '🔷', t: 'Artefact', d: 'Deuxième éclat de l\'Œil d\'Horus. Il vibre légèrement près du premier. Don du prêtre Ankhaf.' },
  fragC: { n: 'Éclat de l\'Œil (III)', i: '🔸', t: 'Artefact', d: 'Troisième et dernier éclat, pris dans le tombeau d\'Anubis. Les trois pièces semblent s\'attirer.' },
  amulet: { n: 'Amulette d\'Anubis', i: '🐺', t: 'Clé', d: 'Une amulette de chacal en obsidienne. Elle porte le sceau qui ouvre la dalle du tombeau d\'Anubis.' },
  eye: { n: 'Œil d\'Horus', i: '👁️', t: 'Artefact', d: 'L\'amulette reconstituée. Une lueur dorée pulse en son centre, en rythme avec la faille temporelle.' },
  scar1: { n: 'Scarabée d\'or I', i: '🪲', t: 'Secret', d: 'Un petit scarabée d\'or massif, caché derrière le grenier. Symbole de renaissance.' },
  scar2: { n: 'Scarabée d\'or II', i: '🪲', t: 'Secret', d: 'Un scarabée d\'or retrouvé sous le ponton, que le Nil avait presque emporté.' },
  scar3: { n: 'Scarabée d\'or III', i: '🪲', t: 'Secret', d: 'Un scarabée d\'or glissé derrière une colonne du temple.' },
  silver: { n: 'Message d\'argent', i: '✉️', t: 'Document', d: 'Un papyrus scellé laissé par l\'homme au masque d\'argent.', doc: 'Message d\'argent', text: '« Tu me poses les mêmes questions que moi, autrefois.\nNe cherche pas l\'origine de Chronos dans le passé : elle t\'attend dans le futur.\nRejoins-moi en l\'an 2487, quand tu seras prêt à tout perdre.\n\n— C. »\n\n(L\'écriture est penchée vers la gauche, avec un « t » barré en spirale. C\'est exactement la tienne.)' }
};

// Textes lisibles (bibliothèque, archives, tablettes)
export const BOOKS = {
  b_ramses: { title: 'L\'Égypte au temps de Ramsès II', text: 'Ramsès II règne de -1279 à -1213, soit 66 ans : l\'un des plus longs règnes de l\'Antiquité. Il fonde la capitale Pi-Ramsès dans le Delta, bâtit le Ramesseum et les temples d\'Abou Simbel, et affronte les Hittites à Qadesh vers -1274. Après la bataille, il signe avec eux le plus ancien traité de paix connu.\n\nLe peuple vit au rythme de la crue : villages de briques crues, champs sur le limon, marchés où l\'on troque lin, grain, dattes et bijoux — la monnaie n\'existe pas encore.' },
  b_nil: { title: 'Le Nil, don du ciel', text: 'Chaque été, le Nil déborde et dépose un limon noir fertile : c\'est la crue (Akhet). Puis viennent les semailles (Peret) et la moisson (Chemou). Les Égyptiens appellent le dieu de la crue Hâpy. Le fleuve coule du sud vers le nord, vers la mer : le « haut » pays est donc au sud, le « bas » pays au nord.\n\nLe Nil est aussi la grande route : on y navigue à la voile en descendant avec le courant et à la voile en remontant, grâce au vent du nord.' },
  b_glyph: { title: 'Écrire les dieux : lexique des hiéroglyphes', glyphs: true, text: 'Les hiéroglyphes (« gravures sacrées ») mêlent signes-images et signes-sons. Quelques signes courants :\n\n• Soleil — Rê, la lumière, le jour qui renaît.\n• Eau — le Nil, Hâpy, ce qui coule et nourrit.\n• Vie — l\'ânkh, le souffle que donnent les dieux.\n• Œil — l\'Oudjat, l\'œil d\'Horus, protection et guérison.\n• Scarabée — Khépri, le soleil qui renaît, la transformation.\n• Oiseau — le Bénou, oiseau de la renaissance.\n\nOn les lit face à la direction vers laquelle les figures regardent.' },
  b_dieux: { title: 'Dieux et gardiens', text: 'Horus, le faucon, est le dieu du ciel : il accueille le soleil levant à l\'EST, côté de la vie. Anubis, le chacal, veille sur les embaumeurs et les morts : il garde l\'OUEST, où le soleil se couche et où l\'on enterre les défunts. Isis, la grande magicienne, regarde vers le SUD d\'où vient la crue du Nil. Thot, l\'ibis, scribe des dieux et maître du calendrier, veille sur le NORD, vers les étoiles circumpolaires « qui ne meurent jamais ».\n\nLes temples respectent cette orientation : les statues des gardiens regardent leur horizon.' },
  a_anom: { title: 'Dossier ANOMALIE-001', text: 'RAPPORT CONSERVATOIRE DU TEMPS — CONFIDENTIEL\n\nObjet : propagation d\'une onde de « décohérence » depuis la Salle des Machines, suite à l\'expérience du 12 du mois.\nEffets constatés : objets hors période, mémoires effacées, zones figées (temps nul), portes entre époques.\nSeule la signature temporelle du dossier « VOYAGEUR » reste stable dans l\'onde.\n\nNote manuscrite en marge : « Qui a autorisé le test ? L\'ordre portait un accès de niveau 0. Il n\'existe que deux personnes de niveau 0. »' },
  a_found: { title: 'Fondation du Conservatoire du Temps', text: 'Le Conservatoire a été fondé « pour veiller sans jamais intervenir ». La machine CHRONOS a été achevée il y a ████ ans.\n\nLe nom de son concepteur a été supprimé de toutes les archives. Une seule mention subsiste, en bas de page, d\'une écriture penchée : « Le concepteur n\'est pas encore né. »' },
  a_voy: { title: 'Dossier VOYAGEUR (niveau 0)', text: 'Sujet : VOYAGEUR.\nÂge : inconnu. Origine : inconnue. Première apparition dans les archives : -1213, Égypte. Dernière apparition : 2487.\nObservation : le sujet est mentionné dans des documents antérieurs à sa propre naissance.\n\nConclusion provisoire : …\n\n(La suite du dossier est verrouillée.)' }
};
export const TABLETS = {
  sun: { glyph: 'soleil', flag: 'tab_sun', title: 'Tablette gravée (marché)', text: '« Au premier souffle du jour, celui qui se lève à l\'orient ouvre la voie. »' },
  water: { glyph: 'eau', flag: 'tab_water', title: 'Tablette gravée (rive du fleuve)', text: '« Après lui vient ce qui coule vers la grande mer et nourrit les deux rives. »' },
  life: { glyph: 'vie', flag: 'tab_life', title: 'Tablette gravée (maison de Nakht)', text: '« Enfin le don des dieux, qui scelle l\'ouverture et chasse la mort. »' }
};
export const ANALYSIS = {
  bottle: 'Bouteille PET — polyéthylène téréphtalate. Date de fabrication estimée : 2031. Anomalie locale : faible.',
  watch: 'Montre numérique — modèle de 1994. Le mouvement interne tourne à rebours : source d\'une micro-faille de 3 m de rayon.',
  usb: 'Clé USB — 64 Go. Contenu chiffré. Une seule ligne lisible : « SI TU LIS CECI, JE T\'AI DÉJÀ PERDU ». Signature : C.H.R.'
};

// ---------- Missions ----------
const eg = () => S.era === 'egypte';
export const MISSIONS = [
  {
    id: 'L1', era: 'lab', title: 'Éveil au Conservatoire', desc: 'Vous vous réveillez seul dans la base temporelle. Il faut comprendre ce qui s\'est passé et s\'équiper avant de voyager.', start: () => true,
    obj: [
      { t: 'Rejoindre la salle de contrôle (est) et parler à HÉLIA', done: () => f('helia_briefed'), at: [19, -5, 7] },
      { t: 'Consulter le tableau des missions', done: () => f('board_seen'), at: [19, -5, 7] },
      { t: 'S\'équiper dans la zone de préparation (sud-est) : lampe et stabilisateur', done: () => ever('lamp') && ever('stabilizer'), at: [7, 19, 6] },
      { t: 'Activer la machine temporelle et choisir l\'Égypte antique', done: () => f('traveled_egypt'), at: [0, -2, 5] }
    ]
  },
  {
    id: 'E1', era: 'egypte', title: 'Un étranger au bord du Nil', desc: 'Vous arrivez en Égypte, vers -1250, sous Ramsès II. Un village a besoin d\'aide.', start: () => f('traveled_egypt'),
    obj: [{ t: 'Gagner le village (au nord) et rencontrer Nakht, l\'ancien', done: () => f('nakht_met'), at: [-12, 18, 14] }]
  },
  {
    id: 'E2', era: 'egypte', title: 'Intrus dans le temps', desc: 'Des objets d\'un autre siècle sont apparus dans le village et déforment le temps autour d\'eux. Observez, trouvez-les, retirez-les.', start: () => f('nakht_met'),
    obj: [{ t: () => `Retrouver les objets modernes cachés dans le village (${cnt('bottle', 'watch', 'usb')}/3)`, done: () => cnt('bottle', 'watch', 'usb') >= 3 }]
  },
  {
    id: 'E3', era: 'egypte', title: 'Le marchand qui en savait trop', desc: 'Khay le marchand détient un éclat de pierre sculptée. Il prétend qu\'il lui vient de son père. Mensonge ?', start: () => f('nakht_met'),
    obj: [
      { t: 'Interroger Khay au marché (est du village)', done: () => f('khay_lied') || ever('fragA'), at: [24, 24, 12] },
      { t: 'Trouver une preuve : la scribe Meryt tient les comptes du marché (maison à l\'ouest)', done: () => ever('ledger') || ever('fragA'), at: [-27, 34, 12] },
      { t: 'Confronter Khay et obtenir l\'éclat de pierre', done: () => ever('fragA'), at: [24, 24, 12] }
    ]
  },
  {
    id: 'E4', era: 'egypte', title: 'Les trois signes', desc: 'Trois tablettes gravées, dispersées dans le village, révèlent la combinaison de la porte du temple. À vous de lire les phrases et de reconstituer l\'ordre.', start: () => f('nakht_met'),
    obj: [{ t: () => `Relever les trois tablettes gravées (${['tab_sun', 'tab_water', 'tab_life'].filter(f).length}/3) — marché, rive du fleuve, maison de Nakht`, done: () => f('tab_sun') && f('tab_water') && f('tab_life') }]
  },
  {
    id: 'E5', era: 'egypte', title: 'La porte aux trois anneaux', desc: 'La porte du temple d\'Horus est scellée par trois anneaux de pierre gravés de signes.', start: () => f('tab_sun') && f('tab_water') && f('tab_life'),
    obj: [{ t: 'Aligner les trois anneaux de la porte du temple (au nord) dans le bon ordre', done: () => f('gate_open'), at: [0, -48, 14] }]
  },
  {
    id: 'E6', era: 'egypte', title: 'Les gardiens de pierre', desc: 'Dans la cour du temple, quatre statues de dieux ferment un passage secret.', start: () => f('gate_open'),
    obj: [
      { t: 'Se présenter au pharaon dans la cour du temple', done: () => f('pharaoh_met'), at: [0, -62, 10] },
      { t: 'Orienter les quatre statues vers leur horizon', done: () => f('statues_ok'), at: [0, -62, 14] }
    ]
  },
  {
    id: 'E7', era: 'egypte', title: 'Le prêtre disparu', desc: 'Le grand prêtre Ankhaf est enfermé derrière la porte secrète. Il est mourant de soif.', start: () => f('statues_ok'),
    obj: [
      { t: 'Pénétrer dans la chambre secrète (mur ouest de la cour)', done: () => f('chamber_entered'), at: [-27, -60, 8] },
      { t: () => has('jar_full') ? 'Donner la cruche d\'eau à Ankhaf' : has('jar_empty') ? 'Remplir la cruche au puits ou au fleuve, puis la rapporter à Ankhaf' : 'Trouver une cruche (marché), la remplir (puits ou fleuve) et la rapporter à Ankhaf', done: () => f('ankhaf_saved') }
    ]
  },
  {
    id: 'E8', era: 'egypte', title: 'Le tombeau d\'Anubis', desc: 'Le dernier éclat de l\'Œil repose dans le tombeau d\'Anubis, à l\'ouest, gardé par un mécanisme ancien.', start: () => f('ankhaf_saved'),
    obj: [
      { t: 'Ouvrir la dalle du tombeau avec l\'amulette d\'Anubis (colline à l\'ouest)', done: () => f('tomb_open'), at: [-86, -14, 14] },
      { t: 'Résoudre le mécanisme des trois leviers', done: () => f('levers_ok') },
      { t: 'Récupérer le troisième éclat', done: () => ever('fragC') }
    ]
  },
  {
    id: 'E9', era: 'egypte', title: 'L\'Œil d\'Horus', desc: 'Réunir les trois éclats et reconstituer l\'amulette sur le piédestal du grand hall.', start: () => f('ankhaf_saved'),
    obj: [
      { t: () => `Réunir les trois éclats de l\'Œil (${cnt('fragA', 'fragB', 'fragC')}/3)`, done: () => cnt('fragA', 'fragB', 'fragC') >= 3 },
      { t: 'Reconstituer l\'Œil sur le piédestal de la salle hypostyle', done: () => f('eye_made'), at: [0, -88, 10] }
    ]
  },
  {
    id: 'E10', era: 'egypte', title: 'La faille du sanctuaire', desc: 'Au cœur du temple, une déchirure du temps s\'élargit. Il est temps de la refermer.', start: () => f('eye_made'),
    obj: [
      { t: 'Entrer dans le sanctuaire (fond de la salle hypostyle)', done: () => f('sanct_entered'), at: [0, -105, 9] },
      { t: 'Refermer la faille avec l\'Œil d\'Horus et le stabilisateur', done: () => f('fracture_closed') },
      { t: 'Retourner à la base par la balise de rappel', done: () => f('back_lab'), at: [0, 56, 10] }
    ]
  },
  {
    id: 'S1', era: 'egypte', secret: true, title: 'Les scarabées d\'or', desc: 'Des scarabées d\'or sont cachés dans les recoins de l\'Égypte. Qui les réunira ?', start: () => ever('scar1') || ever('scar2') || ever('scar3'),
    obj: [{ t: () => `Retrouver les trois scarabées d\'or (${cnt('scar1', 'scar2', 'scar3')}/3)`, done: () => cnt('scar1', 'scar2', 'scar3') >= 3 }]
  },
  {
    id: 'L2', era: 'lab', title: 'Rapport de mission', desc: 'De retour à la base, il faut analyser ce que vous avez rapporté.', start: () => f('back_lab'),
    obj: [
      { t: 'Parler à HÉLIA au poste de contrôle pour analyser le message d\'argent', done: () => f('final_note'), at: [19, -5, 7] },
      { t: 'Exposer l\'Œil d\'Horus dans la galerie des objets récupérés (sud)', done: () => f('eye_exhibited'), at: [-6, 19, 7] }
    ]
  }
];
export const missionById = id => MISSIONS.find(m => m.id === id);
export const objText = o => typeof o.t === 'function' ? o.t() : o.t;
export function curObjective(m) { return m.obj.find(o => !o.done()); }

let ticking = false;
export function tick() {
  if (ticking) return; ticking = true;
  try {
    let changed = true, guard = 0;
    while (changed && guard++ < 10) {
      changed = false;
      for (const m of MISSIONS) {
        const st = S.missions[m.id];
        if (!st && m.start()) { S.missions[m.id] = { status: 'active' }; if (!m.secret) hooks.toast(`Nouvelle mission : ${m.title}`, 'mission'); else hooks.toast(`Mission secrète découverte : ${m.title}`, 'mission'); changed = true; }
        else if (st && st.status === 'active' && m.obj.every(o => o.done())) { st.status = 'done'; hooks.toast(`Mission accomplie : ${m.title}`, 'done'); hooks.done && hooks.done(m); changed = true; }
      }
    }
    const tr = S.track && S.missions[S.track] && S.missions[S.track].status === 'active' && missionById(S.track).era === S.era ? S.track : null;
    if (!tr) { const a = MISSIONS.find(m => !m.secret && S.missions[m.id] && S.missions[m.id].status === 'active' && m.era === S.era) || MISSIONS.find(m => S.missions[m.id] && S.missions[m.id].status === 'active' && m.era === S.era); S.track = a ? a.id : null; }
  } finally { ticking = false; }
  hooks.changed();
}

// ---------- Dialogues ----------
// nœud : { t, do, c:[{t, go, end, do, if, item}] }
const END = { t: 'À bientôt.', end: true };
export const DIALOGUES = {
  helia: {
    name: 'HÉLIA — Intelligence du Conservatoire', start: () => f('fracture_closed') && !f('final_note') && f('back_lab') ? 'report' : (!f('helia_briefed') ? 'intro' : 'hub'),
    nodes: {
      intro: { t: 'Réveil confirmé, Voyageur. Je suis HÉLIA, l\'intelligence de cette base. Tu as dormi 412 jours. Pendant ce temps, une anomalie temporelle s\'est propagée dans toute l\'histoire : des objets changent d\'époque, des souvenirs s\'effacent. Seule ta signature temporelle reste stable.', c: [{ t: 'Qu\'est-ce que l\'Anomalie ?', go: 'anom' }, { t: 'Qui a créé CHRONOS ?', go: 'who' }, { t: 'Pourquoi moi ?', go: 'why' }, { t: 'Je suis prêt. Que dois-je faire ?', go: 'brief' }] },
      anom: { t: 'Une onde de décohérence née dans la Salle des Machines après l\'expérience. Des failles s\'ouvrent là où l\'histoire est la plus fragile. Je les ai localisées une à une : la première est en Égypte, sous Ramsès II.', c: [{ t: 'Qui a créé CHRONOS ?', go: 'who' }, { t: 'Pourquoi moi ?', go: 'why' }, { t: 'Que dois-je faire ?', go: 'brief' }] },
      who: { t: 'Le Conservatoire du Temps, une organisation secrète chargée de surveiller sans jamais intervenir. Les dossiers de fondation ont été effacés… par quelqu\'un possédant un accès de niveau 0. Il n\'en existe que deux. Le tien est l\'un d\'eux.', c: [{ t: 'Pourquoi moi ?', go: 'why' }, { t: 'Que dois-je faire ?', go: 'brief' }] },
      why: { t: 'Je l\'ignore. Ton nom apparaît dans des archives antérieures à ta naissance. Cela ne devrait pas être possible. Je préfère ne pas conclure trop vite.', c: [{ t: 'Que dois-je faire ?', go: 'brief' }] },
      brief: { t: 'Trois choses. Un : consulte le tableau des missions, ici. Deux : va t\'équiper dans la zone de préparation, au sud-est : lampe et stabilisateur. Trois : rejoins la machine au centre de la grande salle, active-la et choisis l\'Égypte. Tu peux explorer la bibliothèque et les archives avant de partir : tu y apprendras beaucoup.', do: () => { setF('helia_briefed'); note('n_helia', 'Briefing de HÉLIA', 'Une anomalie temporelle s\'étend. Seule ma signature reste stable. Le Conservatoire du Temps a été fondé par quelqu\'un dont le nom a été effacé. Première faille : Égypte, sous Ramsès II.'); }, c: [{ t: 'Compris. À tout à l\'heure.', end: true }] },
      hub: { t: () => f('traveled_egypt') ? 'Je t\'écoute, Voyageur. Que veux-tu savoir ?' : 'Besoin d\'un rappel ?', c: [{ t: 'Rappelle-moi la situation.', go: 'anom' }, { t: 'Qui a fondé CHRONOS ?', go: 'who' }, { t: 'Comment voyager ?', go: 'how' }, { t: 'Rien, merci.', end: true }] },
      how: { t: 'Équipe-toi (lampe, stabilisateur), approche-toi du pupitre devant la machine et interagis : tu verras la chronologie. Seules les époques dont la faille est localisée sont accessibles pour l\'instant.', c: [{ t: 'Merci.', go: 'hub' }] },
      report: { t: 'Voyageur, j\'ai analysé le message d\'argent. L\'écriture correspond à la tienne à 99,7 %. Et la date de rédaction est 2487. Une seconde faille est apparue dans cette période… Je capte aussi des signaux brouillés vers la Grèce et Rome, mais je ne peux pas encore stabiliser ces coordonnées.', c: [{ t: 'C\'est impossible…', go: 'imp' }] },
      imp: { t: 'Beaucoup de choses impossibles se produisent depuis 412 jours. Tu as réparé la première faille ; c\'est le début. Expose l\'Œil d\'Horus dans la galerie : il nous rappellera ce que nous protégeons. D\'autres époques s\'ouvriront bientôt.', do: () => { setF('final_note'); note('n_silver', 'Le message d\'argent', 'Écrit de ma main, daté de 2487, signé « C. ». L\'homme au masque d\'argent serait-il… moi ? Prochaine piste : le futur.'); }, c: [{ t: 'J\'y vais.', end: true }] }
    }
  },
  nakht: {
    name: 'Nakht — ancien du village', start: () => !f('nakht_met') ? 'intro' : 'hub',
    nodes: {
      intro: { t: 'Par Amon ! Un étranger aux habits de lumière… Les dieux t\'envoient-ils ? Je suis Nakht, ancien de ce village sur les rives du Hâpy — le Nil. Nous sommes en l\'an 22 du grand Ramsès, et il se passe des choses impossibles chez nous.', do: () => { setF('nakht_met'); meet('nakht'); }, c: [{ t: 'Quelles choses ?', go: 'obj' }, { t: 'Je viens vous aider.', go: 'help' }] },
      obj: { t: 'Des objets sans âme sont apparus : transparents comme l\'eau, durs comme la pierre, portant des signes inconnus. Et la petite Tahia est figée près du puits depuis trois jours, une goutte d\'eau suspendue devant son visage. Personne ne peut la réveiller.', c: [{ t: 'Je vais chercher ces objets.', go: 'help' }] },
      help: { t: 'Alors observe bien. Ces objets sont cachés dans le village. Parle à Meryt la scribe, à l\'ouest : elle comprend ce que les autres ne voient pas. Et méfie-toi de Khay le marchand : il a l\'œil sur tout ce qui brille.', c: [{ t: 'Merci, Nakht.', go: 'hub' }] },
      hub: { t: () => f('fracture_closed') ? 'Le temps coule à nouveau, étranger ! Les dieux te le rendent.' : 'Que puis-je pour toi, voyageur ?', c: [{ t: 'Parle-moi du temple.', go: 'temple' }, { t: 'Comment ouvrir la porte du temple ?', go: 'gate' }, { t: 'Que sais-tu de Tahia ?', go: 'tahia' }, { t: 'À bientôt.', end: true }] },
      temple: { t: 'Le temple d\'Horus, au nord. Sa porte est scellée depuis la disparition du grand prêtre Ankhaf. Le plus étrange… c\'est que je ne me souviens plus qui m\'a ordonné de la sceller. Un nom me manque, comme arraché de ma mémoire.', do: () => note('n_nakht', 'Le nom effacé', 'Nakht ne se souvient plus de qui lui a ordonné de sceller le temple. Un nom lui a été arraché de la mémoire : manifestation d\'une anomalie.'), c: [{ t: 'Je comprends.', go: 'hub' }] },
      gate: { t: 'Les anciens parlaient d\'une porte à trois anneaux, qui s\'ouvre en alignant trois signes gravés. Cherche les tablettes : il y en a une sur ma maison, une au marché, une près du fleuve. Lis-les avec soin : elles se répondent.', c: [{ t: 'Merci.', go: 'hub' }] },
      tahia: { t: () => f('anomalies_cleared') ? 'Elle court à nouveau sur la place ! Tu as brisé le sort.' : 'Elle venait chercher de l\'eau… et le temps s\'est arrêté. Les objets étranges sont liés à ce mal, j\'en suis certain.', c: [{ t: 'Je m\'en occupe.', go: 'hub' }] }
    }
  },
  meryt: {
    name: 'Meryt — scribe', start: () => !f('meryt_met') ? 'intro' : 'hub',
    nodes: {
      intro: { t: 'Te voilà enfin, Voyageur. Ne fais pas cette tête : il m\'a dit que tu viendrais, il y a trois jours… ou demain, je m\'y perds depuis que le temps est malade. Je suis Meryt, scribe. Je te reconnais, tu sais. Tu es déjà venu ici.', do: () => { setF('meryt_met'); meet('meryt'); }, c: [{ t: 'Je n\'ai jamais mis les pieds ici.', go: 'par' }, { t: 'Qui t\'a parlé de moi ?', go: 'masked' }] },
      par: { t: 'Alors c\'est que tu les mettras. Peu importe : le temps, ici, ne suit plus ses propres règles.', c: [{ t: 'Qui t\'a parlé de moi ?', go: 'masked' }, { t: 'Passons.', go: 'hub' }] },
      masked: { t: 'Un homme au visage couvert d\'un masque d\'argent, près du fleuve. Il parlait comme toi, avec des mots d\'ailleurs. Il m\'a dit : « Quand le Voyageur viendra, dis-lui de ne pas fermer la faille. » Puis il a ri, et il a disparu comme un reflet.', do: () => note('n_masked', 'L\'homme au masque d\'argent', 'Meryt dit qu\'un homme au masque d\'argent l\'a prévenue de mon arrivée : « Dis-lui de ne pas fermer la faille. » Qui est-il ? Pourquoi me connaît-il ?'), c: [{ t: 'Je dois quand même la fermer.', go: 'hub' }] },
      hub: { t: 'Que veux-tu savoir ?', c: [{ t: 'J\'enquête sur Khay. As-tu un registre ?', go: 'ledger', if: () => f('nakht_met') && !ever('ledger') }, { t: 'Aide-moi avec les tablettes gravées.', go: 'tab' }, { t: 'Que sais-tu du temple ?', go: 'temple' }, { t: 'À bientôt.', end: true }] },
      ledger: { t: 'Je tiens les comptes du marché : rien n\'échappe à ma plume. Tiens, ma copie de la semaine. Lis la ligne du 5e jour : elle concerne Khay et l\'étranger.', do: () => give('ledger'), c: [{ t: 'Merci, Meryt.', go: 'hub' }] },
      tab: { t: 'Trois tablettes se répondent : celle de l\'aube, celle du fleuve, celle du don des dieux. Retiens ceci : « Le premier est ce qui se lève, ensuite ce qui coule, enfin ce qui est donné. » À toi de reconnaître chaque signe — la bibliothèque de ta base doit en avoir le lexique.', c: [{ t: 'Merci.', go: 'hub' }] },
      temple: { t: 'Le gardien Ankhaf a disparu. Derrière la cour du temple, il y a une chambre scellée : les statues des dieux regardent chacune vers leur horizon, et c\'est ainsi qu\'elle s\'ouvre. Le pharaon en connaît l\'ordre, dit-on.', c: [{ t: 'Merci.', go: 'hub' }] }
    }
  },
  khay: {
    name: 'Khay — marchand', start: () => !f('khay_met') ? 'intro' : ever('fragA') ? 'done' : 'hub',
    nodes: {
      intro: { t: 'Bienvenue, bienvenue ! Khay, marchand de merveilles ! Lin, dattes, bijoux, amulettes… Ah, tu regardes mon éclat de pierre ? Non, non, il n\'est pas à vendre.', do: () => { setF('khay_met'); meet('khay'); }, c: [{ t: 'D\'où vient cette pierre ?', go: 'lie' }, { t: 'Je regarde, c\'est tout.', end: true }] },
      lie: { t: 'Ça ? Un héritage de mon père. Une pierre sans valeur… mais précieuse pour moi. Voilà tout !', do: () => setF('khay_lied'), c: [{ t: 'Je crois que tu mens.', go: 'hub' }] },
      hub: { t: 'Je suis un honnête commerçant. Qu\'est-ce que tu me veux ?', c: [{ t: '[Présenter : Registre du marché]', item: 'ledger', go: 'exposed' }, { t: '[Troc : Bouteille en plastique]', item: 'bottle', go: 'trade' }, { t: 'Donne-moi cette pierre, ou je dis au village que tu vends des biens volés au temple.', go: 'threat' }, { t: 'Où as-tu eu cette pierre ?', go: 'noproof' }, { t: 'Rien.', end: true }] },
      noproof: { t: 'Je te l\'ai dit ! Mon père ! Sans preuve, tes soupçons ne sont que du vent.', c: [{ t: 'Reprenons.', go: 'hub' }] },
      exposed: { t: '… Le registre de Meryt. Cette sorcière aux doigts d\'encre ! Bon, bon. Un étranger au masque d\'argent me l\'a confiée contre trois jarres de grain. Il a dit que le Voyageur viendrait la réclamer et que je devais d\'abord lui mentir. Il avait… tes yeux, je crois. Tiens, prends-la.', do: () => { S.choices.khay = 'preuve'; give('fragA'); setF('khay_exposed'); }, c: [{ t: 'Merci, Khay. Tu as bien fait.', end: true }] },
      threat: { t: 'Doucement, doucement ! Pas de menaces ! Tiens, prends cette pierre maudite, mais ne dis rien à Nakht !', do: () => { S.choices.khay = 'menace'; give('fragA'); setF('khay_intimidated'); }, c: [{ t: 'Un marchand sage sait céder.', end: true }] },
      trade: { t: 'Cette matière… légère, claire, sans couture ! Des mains de dieux l\'ont faite ! Marché conclu : ta bouteille contre mon éclat.', do: () => { S.choices.khay = 'troc'; take('bottle'); give('fragA'); setF('khay_trade'); note('n_troc', 'Un objet laissé dans le passé', 'J\'ai échangé la bouteille en plastique contre l\'éclat. Un objet de 2031 reste désormais dans l\'Égypte de Ramsès : l\'histoire en gardera-t-elle une trace ?'); }, c: [{ t: 'Prends-en soin.', end: true }] },
      done: { t: 'Que les dieux te guident. Et… dis à l\'homme au masque que je n\'ai rien dit, d\'accord ?', c: [{ t: 'Ne t\'inquiète pas.', end: true }] }
    }
  },
  ramses: {
    name: 'Ramsès II — pharaon', start: () => !f('pharaoh_met') ? 'intro' : 'hub',
    nodes: {
      intro: { t: 'Qui ose entrer dans la maison de mon père Horus sans y être invité ?… Ah. Tu portes la lumière des dieux. On m\'avait annoncé un voyageur. Je suis Ousermaâtrê-Setepenrê, Ramsès, fils de Rê, roi du Double Pays. Mais en ce lieu, je ne suis qu\'un père inquiet.', do: () => { meet('ramses'); }, c: [{ t: 'Que faites-vous si loin de Pi-Ramsès ?', go: 'ctx' }, { t: 'Où est le grand prêtre Ankhaf ?', go: 'where' }] },
      ctx: { t: 'Depuis Qadesh, ma victoire sur les Hittites, nous célébrons le triomphe de Maât, l\'ordre, sur le chaos. Mais aujourd\'hui c\'est le temps lui-même que le chaos ronge. J\'ai quitté ma capitale en apprenant la disparition d\'Ankhaf.', c: [{ t: 'Où est-il ?', go: 'where' }] },
      where: { t: 'Dans la chambre secrète que seuls les dieux ouvrent. Chaque gardien de pierre doit regarder son horizon : Horus accueille le soleil levant, Anubis garde le couchant, Isis se tourne vers le sud d\'où vient le Nil, et Thot veille vers l\'étoile qui ne bouge jamais. Mes gardes te laisseront passer dans le grand hall.', do: () => { setF('pharaoh_met'); setF('guards_aside'); note('n_statues', 'Les gardiens de pierre', 'Horus → soleil levant (est). Anubis → couchant (ouest). Isis → sud (d\'où vient le Nil). Thot → étoile immobile (nord).'); }, c: [{ t: 'Que Maât vous garde, Majesté.', end: true }] },
      hub: { t: () => f('fracture_closed') ? 'Tu as sauvé mon royaume, Voyageur. L\'Égypte s\'en souviendra… sans jamais savoir pourquoi.' : 'Va, Voyageur. Le temps presse. Les gardiens de pierre t\'attendent, puis le sanctuaire.', c: [{ t: 'Rappelez-moi l\'ordre des gardiens.', go: 'where2' }, { t: 'Je pars.', end: true }] },
      where2: { t: 'Horus : l\'est, où se lève le soleil. Anubis : l\'ouest, royaume des morts. Isis : le sud, source du Nil. Thot : le nord, l\'étoile immobile.', c: [{ t: 'Merci, Majesté.', end: true }] }
    }
  },
  ankhaf: {
    name: 'Ankhaf — grand prêtre d\'Horus', start: () => !f('ankhaf_saved') ? 'weak' : 'hub',
    nodes: {
      weak: { t: '… de l\'eau… par pitié… de l\'eau…', do: () => meet('ankhaf'), c: [{ t: '[Donner : Cruche d\'eau]', item: 'jar_full', go: 'water' }, { t: 'Tiens bon, je reviens avec de l\'eau.', end: true }] },
      water: { t: 'Que les dieux te bénissent… Je suis Ankhaf. L\'homme au masque d\'argent m\'a enfermé ici après avoir ouvert une porte de lumière dans le sanctuaire : j\'y ai vu des tours de verre et des chars sans chevaux dans le ciel. Il connaissait mon nom… et le tien.', do: () => { take('jar_full'); setF('ankhaf_saved'); S.choices.ankhaf = 'sauve'; give('fragB'); give('amulet'); note('n_ankhaf', 'Le témoignage d\'Ankhaf', 'Il faut reconstituer l\'Œil d\'Horus : un éclat chez Khay, un chez Ankhaf, un dans le tombeau d\'Anubis (ouest). L\'amulette d\'Anubis ouvre sa dalle. Le masque d\'argent porte au cou le même symbole que sur mon bras.'); }, c: [{ t: 'Qui est-il ?', go: 'who' }, { t: 'Comment fermer la faille ?', go: 'how' }] },
      who: { t: 'Je l\'ignore. Mais il porte au cou le même symbole que celui gravé sur ton bras. Prends garde, Voyageur : il semble te connaître mieux que tu ne te connais.', c: [{ t: 'Comment fermer la faille ?', go: 'how' }] },
      how: { t: 'Par l\'Œil d\'Horus, brisé en trois éclats : un chez Khay, un autre, le voici, et le dernier dort dans le tombeau d\'Anubis, à l\'ouest. Prends aussi cette amulette : elle ouvre la dalle. Reconstitue l\'Œil sur le piédestal du grand hall.', c: [{ t: 'Je m\'en charge.', end: true }] },
      hub: { t: 'Va, Voyageur. Reconstitue l\'Œil sur le piédestal du grand hall, puis rends-toi au sanctuaire.', c: [{ t: 'Que dois-je savoir sur le sanctuaire ?', go: 'sanct' }, { t: 'À bientôt.', end: true }] },
      sanct: { t: 'Sa porte ne cède qu\'à l\'Œil entier. Au-delà, la faille. Et lui, peut-être.', c: [{ t: 'Merci.', end: true }] }
    }
  },
  tahia: {
    name: 'Tahia — enfant', start: () => f('anomalies_cleared') ? 'free' : 'frozen',
    nodes: {
      frozen: { t: '(Tahia est figée, le bras tendu vers le puits. Une goutte d\'eau flotte devant elle, immobile. L\'air vibre autour d\'elle. Elle ne réagit à rien.)', do: () => meet('tahia'), c: [{ t: '(S\'éloigner)', end: true }] },
      free: { t: 'Oh ! J\'ai fait un rêve très long… Un monsieur aux yeux tristes se tenait près du puits. Il te ressemblait, mais sans masque. Il pleurait.', do: () => note('n_tahia', 'Le témoignage de Tahia', 'Tahia a vu près du puits un homme qui me ressemblait, sans masque, en larmes. Le masque d\'argent… ou son visage ?'), c: [{ t: 'Merci, Tahia.', end: true }] }
    }
  },
  guard: {
    name: 'Garde royal', start: () => 'a',
    nodes: { a: { t: () => f('pharaoh_met') ? 'Passe, Voyageur. Que Maât te guide.' : 'Halte. Le pharaon est en prière. Nul n\'entre dans la salle hypostyle sans sa permission.', c: [{ t: 'Compris.', end: true }] } }
  },
  villager: {
    name: 'Villageois', start: () => 'a', nodes: { a: { t: () => ['Le fleuve a été généreux cette année… mais les objets étranges nous inquiètent.', 'Je ne sais plus si c\'est hier ou demain. Dis-moi, étranger : quel jour sommes-nous ?', 'Les dieux nous éprouvent. Nakht saura quoi faire.'][(Math.random() * 3) | 0], c: [{ t: 'Bonne journée.', end: true }] } }
  },
  masked: {
    name: 'L\'homme au masque d\'argent', start: () => 'a',
    nodes: {
      a: { t: 'Tu as refermé la faille. Bravo, Voyageur. Tu as fait exactement ce qui était prévu.', do: () => meet('masked'), c: [{ t: 'Qui es-tu ?', go: 'who' }, { t: 'Pourquoi détraquer le temps ?', go: 'why' }, { t: 'Enlève ce masque.', go: 'mask' }] },
      who: { t: 'Un ami. Un ennemi. Cela dépend de l\'époque où tu me poses la question.', c: [{ t: 'Pourquoi détraquer le temps ?', go: 'why' }, { t: 'Enlève ce masque.', go: 'mask' }, { t: 'Tu vas répondre : je t\'arrête.', go: 'bye' }] },
      why: { t: 'Pour que CHRONOS n\'existe jamais. Tu comprendras quand tu verras l\'an 2487.', c: [{ t: 'Qui es-tu ?', go: 'who' }, { t: 'Enlève ce masque.', go: 'mask' }, { t: 'Je t\'arrête.', go: 'bye' }] },
      mask: { t: 'Pas encore. Le jour où tu le feras, tu ne pourras plus revenir en arrière.', c: [{ t: 'Je t\'arrête.', go: 'bye' }] },
      bye: { t: 'Tu n\'as pas encore compris que tu ne peux pas arrêter ce qui t\'a déjà créé. Prends ceci. À bientôt… hier.', do: () => { give('silver'); setF('masked_met'); S.choices.masque = 'dialogue'; }, c: [{ t: '(Il disparaît dans une gerbe d\'étincelles)', end: true }] }
    }
  }
};
