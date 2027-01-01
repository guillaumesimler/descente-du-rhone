/* ============================================================
   La Descente du Rhône : la logique du jeu, sans aucun affichage.
   Sauvegarde, tirage, étapes de rivière, arrêts, galets, boutique, simulation.
   Tout ce fichier est vérifié par tests.html.
   ============================================================ */

/* ---------- Petits outils ---------- */
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const isoDay = d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;

/* ---------- La sauvegarde ----------
   Tous les sites de guillaumesimler.github.io partagent le même localStorage :
   on n'écrit QUE dans KEY. pirouette.v1 est lue une fois, jamais écrite. */
const KEY = 'descente-rhone.v1', PIROUETTE_KEY = 'pirouette.v1';
const DISK = (() => {
  if (window.TEST_DISK) return window.TEST_DISK;   // tests.html ne touche jamais la vraie sauvegarde
  try { window.localStorage.getItem(KEY); return window.localStorage; }
  catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; }
})();
const PLAYERS = {
  elena: { id: 'elena', name: 'Elena', pet: 'Pirouette', kind: 'Lanex', img: 'img/lanex.jpg', other: 'sarah' },
  sarah: { id: 'sarah', name: 'Sarah', pet: 'Vesper', kind: 'Loup-resqueur', img: 'img/loup-resqueur.jpg', other: 'elena' }
};
const PROFILE = {
  created: null, seenIntro: false, done: {}, runs: {}, stops: {}, galets: 0, earned: 0, owned: [], worn: {}, buys: [],
  miss: {}, okDays: {}, bags: {}, recent: [], stageLog: [], stopLog: [], best: {}, bonus: {}, pieces: 0,
  paddles: [], rolls: 0, falls: 0, known: [], stats: {}, lieu: {},
  morning: false, flags: [], veilLog: [], asked: {}, played: {}
};
const copy = o => JSON.parse(JSON.stringify(o));
const fits = (v, d) => Array.isArray(d) ? Array.isArray(v) : d && typeof d === 'object' ? v && typeof v === 'object' && !Array.isArray(v) : true;
function mergeProfile(saved) {
  const P = Object.assign(copy(PROFILE), saved || {});
  for (const k in PROFILE) if (!fits(P[k], PROFILE[k])) P[k] = copy(PROFILE[k]);
  return P;
}
function loadGame(disk = DISK) {
  let s = null;
  try { s = JSON.parse(disk.getItem(KEY)); } catch (e) { }
  if (!s || typeof s !== 'object') s = {};
  const G = { v: 1, sound: s.sound !== false, email: typeof s.email === 'string' ? s.email : '', current: PLAYERS[s.current] ? s.current : null, profiles: {} };
  for (const id in PLAYERS) if (s.profiles && s.profiles[id]) { G.profiles[id] = mergeProfile(s.profiles[id]); G.profiles[id].id = id; }
  return G;
}
function saveGame(G, disk = DISK) { try { disk.setItem(KEY, JSON.stringify(G)); return true; } catch (e) { return false; } }

/* Le profil d'Elena reprend, une seule fois à sa création, ses ratés de Pirouette (lecture seule) */
function pirouetteMisses(disk = DISK) {
  const out = {};
  try {
    const s = JSON.parse(disk.getItem(PIROUETTE_KEY));
    for (const [k, n] of Object.entries((s && s.miss) || {})) if (n > 0 && validKey(k)) out[k] = Math.min(9, Math.round(n) || 1);
  } catch (e) { }
  return out;
}
function openProfile(G, id, now = new Date(), disk = DISK) {
  if (!G.profiles[id]) {
    const P = G.profiles[id] = mergeProfile({ created: now.toISOString() }); P.id = id;
    if (id === 'elena') P.miss = pirouetteMisses(disk);
  }
  G.current = id;
  return G.profiles[id];
}

/* ---------- Le contenu ---------- */
let BANK = null, WORDS = [];
const NEW_IDS = new Set();
function setBank(b) { BANK = b; b.words.forEach(w => NEW_IDS.add(w.id)); WORDS = MOTS.words.concat(b.words); }
const wordById = id => WORDS.find(w => w.id === id);
const gateById = id => MOTS.gates.find(g => g.id === id);
const bankQ = id => { for (const s of ['geneve', 'lyon', 'valence']) { const q = BANK[s].questions.find(x => x.id === id); if (q) return q; } return null; };
const FACT_KEYS = [], DIV_KEYS = [], VERB_KEYS = [];
for (let a = 2; a <= 10; a++) for (let b = a; b <= 10; b++) { FACT_KEYS.push(`f:${a}×${b}`); DIV_KEYS.push(`d:${a * b}÷${a}`); if (a !== b) DIV_KEYS.push(`d:${a * b}÷${b}`); }
Object.keys(VERBS).forEach(v => { for (let p = 0; p < 6; p++) VERB_KEYS.push(`v:${v}:${p}`); });
const FACT_SET = new Set(FACT_KEYS), DIV_SET = new Set(DIV_KEYS), VERB_SET = new Set(VERB_KEYS);
/* w: et g: sont vérifiés dans MOTS (et contenu.json) */
function validKey(k) {
  const t = k.slice(0, 2), r = k.slice(2);
  return t === 'w:' ? !!(wordById(r) || MOTS.words.find(w => w.id === r)) : t === 'g:' ? !!gateById(r) : t === 'v:' ? VERB_SET.has(k) : t === 'f:' ? FACT_SET.has(k) : t === 'd:' ? DIV_SET.has(k) : false;
}
const factParts = k => k.slice(2).split('×').map(Number);
const divParts = k => k.slice(2).split('÷').map(Number);
/* Le même fait sous toutes ses formes : 7 × 8, 56 ÷ 7 et 56 ÷ 8 ne vont pas ensemble dans une étape */
function family(k) {
  if (k[0] !== 'f' && k[0] !== 'd') return [k];
  let a, b; if (k[0] === 'f') [a, b] = factParts(k); else { const [c, d] = divParts(k); a = d; b = c / d; }
  if (a > b) [a, b] = [b, a];
  return [`f:${a}×${b}`, `d:${a * b}÷${a}`, `d:${a * b}÷${b}`];
}

/* ---------- La route ---------- */
const STEPS = [
  { id: '1', type: 'stage', name: 'Sallanches - Cluses', sub: "sur l'Arve" },
  { id: '2', type: 'stage', name: 'Cluses - Genève', sub: "sur l'Arve" },
  { id: 'G', type: 'stop', bank: 'geneve', name: 'Genève', sub: 'le Moyen Âge' },
  { id: '3', type: 'stage', name: 'Genève - Génissiat', sub: 'les gorges du Rhône' },
  { id: '4', type: 'stage', name: 'Génissiat - Lyon', sub: 'chez la Mâchecroute' },
  { id: 'L', type: 'stop', bank: 'lyon', name: 'Lyon', sub: "l'Internet" },
  { id: '5', type: 'stage', name: 'Lyon - Valence', sub: 'le Mistral' },
  { id: 'V', type: 'stop', bank: 'valence', name: 'Valence', sub: 'le marchand-astronome' },
  { id: '6', type: 'stage', name: 'Valence - Bollène', sub: 'la grande écluse' },
  { id: 'A', type: 'end', name: 'Arrivée', sub: 'chez Grand-Père et Grand-Mère' }
];
const STAGE_IDS = ['1', '2', '3', '4', '5', '6'], STOP_IDS = ['G', 'L', 'V'];
const stepById = id => STEPS.find(s => s.id === id) || RSTEPS.find(s => s.id === id);
const stepOpen = (P, id) => { if (riverOf(id)) return riverStepOpen(P, id); const i = STEPS.findIndex(s => s.id === id); return i === 0 || (i > 0 && !!P.done[STEPS[i - 1].id]); };
const nextStep = P => STEPS.find(s => !P.done[s.id]) || null;
function markDone(P, id, now) { const d = P.done[id]; if (d) { d.last = now.toISOString(); d.n++; } else P.done[id] = { first: now.toISOString(), last: now.toISOString(), n: 1 }; }

/* ---------- Les trois rivières, après l'arrivée à Uchaux ----------
   Tous les nombres sont ici. falls : chavirages permis ; mult : galets ; limit : secondes, les mêmes pour les deux filles
   (m calcul, gc grammaire au choix, gt grammaire écrite, s orthographe, ph la phrase de Grand-Père) ;
   note : la fiche de Grand-Père avant chaque question de grammaire ('all'), la première de l'étape ('first') ou jamais ;
   veil : les questions de la veillée, par ville. */
const RIVERS = {
  gardon: { id: 'gardon', name: 'Le Gardon', color: 'bleue', on: 'sur le Gardon', falls: 4, mult: 1, note: 'all', limit: { m: 8, gc: 15, s: 30 }, veil: { geneve: 8 },
    stages: ['Les gorges du Gardon', 'La garrigue', 'Sous le Pont du Gard', "Jusqu'à Remoulins"] },
  ardeche: { id: 'ardeche', name: "L'Ardèche", color: 'rouge', on: "sur l'Ardèche", falls: 3, mult: 2, note: 'first', limit: { m: 7, gt: 30, s: 30 }, veil: { lyon: 8 },
    stages: ["Vallon-Pont-d'Arc", "Sous le Pont d'Arc", 'Les grands méandres', "Jusqu'à Saint-Martin"] },
  verdon: { id: 'verdon', name: 'Le Verdon', color: 'noire', on: 'sur le Verdon', falls: 2, mult: 3, note: null, limit: { m: 6, gt: 30, s: 30, ph: 120 }, veil: { geneve: 3, lyon: 3, valence: 2 },
    stages: ['Castellane', 'Le Couloir Samson', 'Le grand canyon', "Jusqu'au lac de Sainte-Croix"] }
};
const RIVER_IDS = Object.keys(RIVERS), riverOf = id => RIVERS[String(id).split('-')[0]] || null;
const RSTEPS = RIVER_IDS.flatMap(r => {
  const R = RIVERS[r], l = R.stages.map((name, i) => ({ id: `${r}-${i + 1}`, type: 'stage', river: r, name, sub: R.on }));
  l.splice(2, 0, { id: r + '-v', type: 'veil', river: r, name: 'La veillée', sub: "au bord de l'eau" });
  return l;
});
const RIVER_STAGE_IDS = RSTEPS.filter(s => s.type === 'stage').map(s => s.id), VEIL_IDS = RIVER_IDS.map(r => r + '-v');
const riverSteps = r => RSTEPS.filter(s => s.river === r), riverStages = r => riverSteps(r).filter(s => s.type === 'stage').map(s => s.id);
const riverWins = (P, r) => riverStages(r).filter(s => P.done[s]).length, riverDone = (P, r) => riverWins(P, r) === 4;
const riverOpen = (P, r) => { const i = RIVER_IDS.indexOf(r); return i === 0 ? !!P.done.A : riverDone(P, RIVER_IDS[i - 1]); };
const riverStepOpen = (P, id) => { const r = riverOf(id).id, l = riverSteps(r), i = l.findIndex(s => s.id === id); return i >= 0 && riverOpen(P, r) && (i === 0 || !!P.done[l[i - 1].id]); };
const nextRiverStep = P => RSTEPS.find(s => !P.done[s.id]) || null;
const riverFlags = (P, r) => riverStages(r).filter(s => P.flags.includes(s)).length;
const multOf = id => { const R = riverOf(id); return R ? R.mult : 1; };

/* ---------- Les étapes de rivière : règles fixées par la spec § 4, ne pas les régler ---------- */
const N_Q = 12, MAX_FALLS = 3, N_MISSES = 3;
const LIMIT = { m: 8, gc: 12, gt: 25, s: 25 };         // secondes
const LIMIT_FOR = { sarah: { m: 15, gc: 15, gt: 30, s: 30 } };   // temps propres à un profil
const PAY = { m: 1, g: 2, s: 3 }, ELAN = 1, STAGE_BONUS = 15, STOP_PAY = 2, STOP_BONUS = 10;
const PHRASE_PAY = 5, N_MISSES_RIVER = 4, PHRASE_MAX = 60;
const PADDLE_ELANS = 6, PASS = 6, STOP_N = 8, STOP_LIMIT = 20;
/* m : les quatre formes de calcul ; g : la forme de grammaire ; stars : les mots ; fresh : mots nouveaux au moins */
const STAGES = {
  1: { m: ['mul', 'mul', 'mul', 'mul'], g: 'gate2', stars: [1], fresh: 0 },
  2: { m: ['mul', 'mul', 'mul', 'mul'], g: 'gate6', stars: [1], fresh: 0 },
  3: { m: ['div', 'div', 'div', 'div'], g: 'verb', stars: [2], fresh: 0 },
  4: { m: ['div', 'div', 'div', 'div'], g: 'verb', stars: [2], fresh: 0 },
  5: { m: ['gapm', 'gapm', 'gapd', 'gapd'], g: 'gatetype', stars: [2, 3], fresh: 2 },
  6: { m: ['mul', 'div', 'gapm', 'gapd'], g: 'verbtype', stars: [2, 3], fresh: 2 }
};
/* Les rivières : mixed = portes et verbes mêlés, et la phrase de Grand-Père en dernier */
RIVER_STAGE_IDS.forEach(id => {
  const r = riverOf(id).id, i = +id.slice(-1), four = f => [f, f, f, f];
  STAGES[id] = r === 'gardon' ? { m: four(i < 3 ? 'mul' : 'div'), g: ['gate2', 'verb', 'gate6', 'verb'][i - 1], stars: [1, 2], fresh: 0 }
    : r === 'ardeche' ? { m: ['gapm', 'gapm', 'gapd', 'gapd'], g: i % 2 ? 'gatetype' : 'verbtype', stars: [2], fresh: 0 }
      : { m: ['mul', 'div', 'gapm', 'gapd'], mixed: true, stars: [2, 3], fresh: 0 };
});
const FORM_KIND = f => ['mul', 'div', 'gapm', 'gapd'].includes(f) ? 'm' : f === 'word' ? 's' : 'g';
const limitOf = (q, P, id) => { const R = riverOf(id), L = R ? R.limit : (P && LIMIT_FOR[P.id]) || LIMIT; return q.form === 'phrase' ? L.ph : q.form === 'word' ? L.s : FORM_KIND(q.form) === 'm' ? L.m : q.form.endsWith('type') ? L.gt : L.gc; };
const FORM_TAKES = { mul: 'f', div: 'd', gapm: 'fd', gapd: 'd', gate2: 'g', gate6: 'g', gatetype: 'g', verb: 'v', verbtype: 'v', word: 'w', phrase: '' };
/* L'astrolabe complet donne un chavirage de plus à l'étape 6 : seul effet, à chaque essai. Aucun trésor de la boutique n'entre ici. */
const astrolabe = P => P.pieces >= PASS;
const maxFalls = (P, id) => riverOf(id) ? riverOf(id).falls : MAX_FALLS + (id === '6' && astrolabe(P) ? 1 : 0);

/* ---------- Tirage sans répétition, par profil (d'après peek et noteSeen de Pirouette) ---------- */
function peek(P, name, all, n, exclude) {
  const pool = new Set(all), out = [];
  let bag = (P.bags[name] || []).filter(k => pool.has(k));
  const take = () => { for (const k of bag) { if (out.length >= n) break; if (!exclude.has(k) && !out.includes(k)) out.push(k); } };
  take();
  if (out.length < n) {
    const inBag = new Set(bag), rec = new Set(P.recent);
    bag = bag.concat(shuffle(all.filter(k => !inBag.has(k) && !rec.has(k))), P.recent.filter(k => pool.has(k) && !inBag.has(k)));
    take();
  }
  P.bags[name] = bag;
  return out;
}
function noteSeen(P, keys) {
  keys = keys.filter(Boolean);
  for (const n in P.bags) P.bags[n] = P.bags[n].filter(k => !keys.includes(k));
  P.recent = P.recent.filter(k => !keys.includes(k)).concat(keys).slice(-400);
}

/* ---------- Ses ratés ---------- */
function noteMiss(P, k) { P.miss[k] = (P.miss[k] || 0) + 1; delete P.okDays[k]; }
/* Juste deux jours différents : le raté sort de la liste */
function noteRight(P, k, day) {
  if (!P.miss[k]) return false;
  const d = P.okDays[k] = P.okDays[k] || [];
  if (!d.includes(day)) d.push(day);
  if (d.length < 2) return false;
  delete P.miss[k]; delete P.okDays[k]; return true;
}
function missFits(id, k) {
  const S = STAGES[id], t = k[0];
  if (!validKey(k)) return false;
  if (t === 'w') return S.stars.includes(wordById(k.slice(2)).s);
  return t === 'g' || t === 'v' ? S.mixed || FORM_TAKES[S.g] === t : S.m.some(f => FORM_TAKES[f].includes(t));
}

/* ---------- Les 12 questions d'une étape ---------- */
function buildStage(P, id, now = new Date()) {
  const S = STAGES[id], day = isoDay(now), used = new Set(), by = { m: [], g: [], s: [] };
  const free = shuffle(S.m);                      // les formes de calcul encore libres
  const gfree = S.mixed ? ['gatetype', 'verbtype', pick(['gatetype', 'verbtype'])] : [S.g, S.g, S.g, S.g];   // celles de grammaire
  const use = (kind, q) => { family(q.key).forEach(k => used.add(k)); by[kind].push(q); };
  // 0. la phrase de Grand-Père : aucune deux fois avant d'avoir joué toutes les autres
  let phrase = null;
  if (S.mixed) { phrase = { key: 'g:' + peek(P, 'ph', PHRASES().map(g => 'ph:' + g.id), 1, used)[0].slice(3), form: 'phrase' }; used.add(phrase.key); }
  // 1. jusqu'à trois de ses ratés (quatre sur les rivières) : d'abord ceux qu'elle n'a pas encore réussis aujourd'hui, les plus ratés en tête
  const okToday = k => (P.okDays[k] || []).includes(day) ? 1 : 0;
  let left = riverOf(id) ? N_MISSES_RIVER : N_MISSES;
  for (const k of shuffle(Object.keys(P.miss).filter(k => missFits(id, k))).sort((a, b) => okToday(a) - okToday(b) || P.miss[b] - P.miss[a])) {
    if (!left) break;
    if (used.has(k)) continue;
    const t = k[0];
    if (t === 'f' || t === 'd') {
      const i = free.findIndex(f => FORM_TAKES[f].includes(t)); if (i < 0) continue;
      use('m', { key: k, form: free.splice(i, 1)[0], back: true });
    } else if (t === 'w') {
      if (by.s.filter(q => !NEW_IDS.has(q.key.slice(2))).length >= 4 - S.fresh && !NEW_IDS.has(k.slice(2)) || by.s.length >= 4) continue;
      use('s', { key: k, form: 'word', back: true });
    } else { const i = gfree.findIndex(f => FORM_TAKES[f] === t); if (i < 0) continue; use('g', { key: k, form: gfree.splice(i, 1)[0], back: true }); }
    left--;
  }
  // 2. les calculs
  for (const form of free) use('m', { key: form === 'mul' ? peek(P, 'f', FACT_KEYS, 1, used)[0] : peek(P, 'd', DIV_KEYS, 1, used)[0], form });
  // 3. la grammaire ; pour les verbes, deux phrases au plus, le reste avec le pronom
  const gates = gfree.filter(f => f.startsWith('gate')), verbs = gfree.filter(f => f.startsWith('verb'));
  if (gates.length) peek(P, 'g', MOTS.gates.map(g => 'g:' + g.id), gates.length, used).forEach(k => use('g', { key: k, form: gates[0] }));
  if (verbs.length) {
    let need = verbs.length;
    const skey = i => `v:${VSENT[i].v}:${VSENT[i].p}`;
    for (let n = 0; n < 2 && need; n++, need--) {
      const ex = new Set(VSENT.map((x, i) => used.has(skey(i)) ? 'p:' + i : '').filter(Boolean));
      const s = peek(P, 'p', VSENT.map((x, i) => 'p:' + i), 1, ex)[0], i = +s.slice(2);
      use('g', { key: skey(i), form: verbs[0], sent: i });
    }
    if (need) peek(P, 'v', VERB_KEYS, need, used).forEach(k => use('g', { key: k, form: verbs[0] }));
  }
  // 4. l'orthographe, avec au moins `fresh` mots nouveaux
  const pool = WORDS.filter(w => S.stars.includes(w.s)), keys = ws => ws.map(w => 'w:' + w.id);
  const fresh = Math.max(0, S.fresh - by.s.filter(q => NEW_IDS.has(q.key.slice(2))).length);
  peek(P, 'n', keys(pool.filter(w => NEW_IDS.has(w.id))), Math.min(fresh, 4 - by.s.length), used).forEach(k => use('s', { key: k, form: 'word' }));
  peek(P, 'w' + S.stars.join(''), keys(pool), 4 - by.s.length, used).forEach(k => use('s', { key: k, form: 'word' }));
  // 5. mélange, jamais plus de deux du même genre de suite ; dans chaque genre, ses ratés passent en premier
  let order;
  do order = shuffle([...'mmmmggggssss']); while (phrase && order[11] !== 'g' || order.some((k, i) => i > 1 && k === order[i - 1] && k === order[i - 2]));
  for (const k in by) by[k] = by[k].filter(q => q.back).concat(shuffle(by[k].filter(q => !q.back)));
  if (phrase) by.g.push(phrase);
  return order.map(k => dress(by[k].shift()));
}
/* Ce qui est tiré au hasard dans une question est fixé une fois : elle est la même après une pause */
function dress(q) {
  q.flip = Math.random() < 0.5;
  if (q.form.startsWith('verb')) q.pron = Math.floor(Math.random() * 3);
  const c = choicesOf(q); if (c) q.opts = q.form.startsWith('gate') ? c : shuffle(c);
  return q;
}
const PAIR = { "c'est": ["c'est", "s'est"], "s'est": ["c'est", "s'est"], ces: ['ces', 'ses'], ses: ['ces', 'ses'], sait: ['sait', 'sais'], sais: ['sait', 'sais'] };
const FORMS = ["c'est", "s'est", 'ces', 'ses', 'sait', 'sais'];
function choicesOf(q) {
  if (q.form === 'gate2') return PAIR[gateById(q.key.slice(2)).a].slice();
  if (q.form === 'gate6') return FORMS.slice();
  if (q.form === 'verb') { const [, v, p] = q.key.split(':'); return [VERBS[v].f[p], ...VERBS[v].near[p]]; }
  return null;
}

/* ---------- Ce que montre une question ---------- */
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const HINT = { verbe: "verbe à l'infinitif", adj: 'au masculin' };
function typeParts(w) { const m = w.w.match(/^(un |une |le |la |les |des |il |l')(.+)$/); return m ? { pre: m[1], rest: m[2] } : { pre: '', rest: w.w }; }
const PRON = [['je', 'je', 'je'], ['tu', 'tu', 'tu'], ['il', 'elle', 'on'], ['nous', 'nous', 'nous'], ['vous', 'vous', 'vous'], ['ils', 'elles', 'ils']];
const blank = s => s.replace('▢', '<span class="blank">?</span>');
function conjTable(v, p) {
  const who = ['je', 'tu', 'il, elle, on', 'nous', 'vous', 'ils, elles'];
  return `<table class="conj"><caption>${v}, au présent</caption>${VERBS[v].f.map((f, i) => `<tr class="${i === p ? 'hi' : ''}"><td>${i === 0 && /^[aeiouéèêh]/i.test(f) ? "j'" : who[i]}</td><td>${f}</td></tr>`).join('')}</table>`;
}
function view(q) {
  const t = q.key[0], hole = '<span class="ans" id="ans">?</span>';
  if (t === 'f') {
    let [a, b] = factParts(q.key); if (q.flip) [a, b] = [b, a];
    const full = `${a} × ${b} = ${a * b}`;
    return q.form === 'gapm' ? { ui: 'pad', show: `${a} × ${hole} = ${a * b}`, answer: String(b), right: full, explain: `Dans la table de ${a} : ${full}.` }
      : { ui: 'pad', show: `${a} × ${b} = ${hole}`, answer: String(a * b), right: full, explain: `${b} × ${a} donne aussi ${a * b}.` };
  }
  if (t === 'd') {
    const [c, d] = divParts(q.key), r = c / d, base = { ui: 'pad', answer: String(r) };
    if (q.form === 'gapm') return Object.assign(base, { show: `${d} × ${hole} = ${c}`, right: `${d} × ${r} = ${c}`, explain: `Dans la table de ${d} : ${d} × ${r} = ${c}.` });
    if (q.form === 'gapd') return Object.assign(base, { show: `${c} ÷ ${hole} = ${d}`, right: `${c} ÷ ${r} = ${d}`, explain: `Car ${r} × ${d} = ${c}.` });
    return Object.assign(base, { show: `${c} ÷ ${d} = ${hole}`, right: `${c} ÷ ${d} = ${r}`, explain: `Car ${d} × ${r} = ${c}.` });
  }
  if (t === 'g') {
    const x = gateById(q.key.slice(2)), show = x.s.startsWith('▢') ? cap : s => s;
    if (q.form === 'phrase') return { ui: 'type', phrase: true, audio: x.id, say: x.say, show: '', ask: 'La phrase de Grand-Père : écoute, puis écris <b>toute la phrase</b>.', pre: '', answer: x.say, right: x.say, explain: '' };
    const base = { audio: x.id, say: x.say, answer: x.a, right: show(x.a), explain: x.e, show: `<div class="sentence">${blank(x.s)}</div>` };
    return q.form === 'gatetype' ? Object.assign(base, { ui: 'type', sent: x.s, ask: 'Écris le mot qui manque.', pre: '' })
      : Object.assign(base, { ui: 'choice', ask: 'Quel mot manque ?', label: show });
  }
  if (t === 'v') {
    const [, v, p] = q.key.split(':'), ans = VERBS[v].f[p], x = q.sent != null ? VSENT[q.sent] : null;
    const pr = +p === 0 && /^[aeiouéèêh]/i.test(ans) ? "j'" : PRON[p][q.pron || 0] + ' ';
    const base = { answer: ans, right: x ? ans : pr + ans, explain: conjTable(v, +p), ask: `Le verbe <b>${v}</b>, au présent`, show: `<div class="sentence">${blank(x ? x.s : cap(pr) + '▢')}</div>` };
    return q.form === 'verbtype' ? Object.assign(base, { ui: 'type', sent: x ? x.s : '', pre: '', say: x ? '' : pr + ans }) : Object.assign(base, { ui: 'choice', label: s => s });
  }
  const w = wordById(q.key.slice(2)), tp = typeParts(w);
  return { ui: 'type', word: true, audio: w.id, say: w.say, show: '', ask: w.prompt ? 'Écoute la phrase, puis écris le <b>premier mot</b>.' : 'Écoute, puis écris le mot.', pre: tp.pre, answer: tp.rest, right: w.w, explain: w.tip || '', hint: w.clue || HINT[w.cat] || '' };
}
/* Réponse tapée : le mot, ou avec ce qui est affiché devant, ou tout ce qui a été entendu ; majuscules et ponctuation ne comptent pas */
const norm = s => s.replace(/[‐‑‒–\u2014]/g, '-').replace(/[?!.,;:«»"…]/g, ' ').replace(/[’`´]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase().replace(/oe/g, 'œ');
/* La phrase entière, ou un morceau qui contient le mot : « fais », « je fais », « Je fais la toilette des chiens. » */
function phrases(sent, answer) {
  const [a, b] = sent.split('▢'), from = [a.length], to = [0];
  for (let i = 0; i < a.length; i++) if (a[i] !== ' ' && (i === 0 || a[i - 1] === ' ')) from.push(i);
  for (let i = 1; i <= b.length; i++) if (b[i - 1] !== ' ' && (i === b.length || b[i] === ' ')) to.push(i);
  return from.flatMap(i => to.map(j => a.slice(i) + answer + b.slice(0, j)));
}
function typedOk(q, input) {
  const v = view(q), ok = [v.answer, (v.pre || '') + v.answer, v.say || v.answer].concat(v.sent ? phrases(v.sent, v.answer) : []);
  return ok.map(norm).includes(norm(input));
}
const answerOk = (q, input) => view(q).ui === 'type' ? typedOk(q, input) : input === view(q).answer;

/* ---------- La phrase de Grand-Père ----------
   Les phrases des portes, toutes enregistrées, de PHRASE_MAX caractères au plus. */
const PHRASES = () => MOTS.gates.filter(g => g.say.length <= PHRASE_MAX);
const phraseWords = q => gateById(q.key.slice(2)).say.split(' ').map(t => ({ t, n: norm(t) }));
/* Les places des mots faux ou oubliés (plus longue suite commune) ; only : ne regarder que ces places */
function wrongWords(q, input, only) {
  const all = phraseWords(q).map((w, i) => ({ n: w.n, i })).filter(w => w.n && (!only || only.includes(w.i))), typed = norm(input || '').split(' ').filter(Boolean);
  const L = Array.from({ length: all.length + 1 }, () => Array(typed.length + 1).fill(0));
  for (let i = all.length - 1; i >= 0; i--) for (let j = typed.length - 1; j >= 0; j--) L[i][j] = all[i].n === typed[j] ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
  const bad = []; let i = 0, j = 0;
  while (i < all.length) { if (j < typed.length && all[i].n === typed[j] && L[i][j] === 1 + L[i + 1][j + 1]) { i++; j++; } else if (j < typed.length && L[i][j + 1] >= L[i + 1][j]) j++; else bad.push(all[i++].i); }
  if (!bad.length) { let k = all.findIndex((w, n) => w.n !== typed[n]); bad.push(all[k < 0 ? all.length - 1 : k].i); }   // un mot en trop, ou « Valider » oublié
  return bad;
}
const phraseRollOk = (q, wrong, input) => norm(input) === phraseWords(q).filter((w, i) => wrong.includes(i)).map(w => w.n).join(' ');

/* ---------- La fiche de Grand-Père : une fois par question, sans chrono ---------- */
function noteDue(run) {
  const R = riverOf(run.id), q = stageQ(run);
  if (!R || !R.note || !q || run.phase !== 'ask' || run.noted === run.i || FORM_KIND(q.form) !== 'g') return false;
  return R.note === 'all' || run.i === run.qs.findIndex(x => FORM_KIND(x.form) === 'g');
}
const NOTE_GATE = { "c'est": 'cela est.', "s'est": "il s'est levé.", ces: 'ceux-là.', ses: 'les siens.', sais: 'je sais, tu sais.', sait: 'il sait.' };
/* La règle seule : ni la phrase, ni la personne demandée */
function noteHTML(q) {
  if (q.key[0] === 'v') return conjTable(q.key.split(':')[1], -1);
  return `<ul class="rules">${(q.form === 'gate2' ? q.opts : FORMS).map(f => `<li><b>${f}</b> ${f === "c'est" || f === 'ces' || f === 'ses' ? '=' : ':'} ${NOTE_GATE[f]}</li>`).join('')}</ul>`;
}

/* ---------- Le moteur d'une étape ----------
   run.phase : 'ask' (question, chrono) ou 'roll' (chavirée : la réponse est montrée, puis elle la redonne sans chrono).
   run.over : 'won' à la 12e question, 'lost' au chavirage maxFalls + 1. */
function startStage(P, id, now = new Date()) {
  if (!P.runs[id]) { P.runs[id] = { id, qs: buildStage(P, id, now), i: 0, falls: 0, right: 0, elan: 0, pot: 0, phase: 'ask', missed: [], over: null, start: now.toISOString() }; showStageQ(P, P.runs[id]); }
  return P.runs[id];
}
const stageQ = run => run.qs[run.i];
function showStageQ(P, run) { const q = stageQ(run); if (q) noteSeen(P, [q.key, q.sent != null ? 'p:' + q.sent : null, q.form === 'phrase' ? 'ph:' + q.key.slice(2) : null]); }
function advance(P, run) { run.i++; run.phase = 'ask'; if (run.i >= N_Q) run.over = 'won'; else showStageQ(P, run); }
/* Appelée quand la question s'affiche avec son chrono. Quittée puis rouverte : chrono neuf, mais plus d'élan sur cette question */
function openQ(run) { run.again = run.seen === run.i; run.seen = run.i; }
/* ok : juste ; t : secondes, ou null si le temps est écoulé. Renvoie ce que la réponse a rapporté. */
function answerStage(P, run, ok, t, now = new Date()) {
  if (run.over || run.phase !== 'ask') return null;
  const q = stageQ(run), kind = FORM_KIND(q.form), lim = limitOf(q, P, run.id), R = riverOf(run.id), out = { ok, elan: false, pay: 0 };
  const sk = R ? `${R.id}:${q.form === 'phrase' ? 'p' : kind}` : kind;   // les rivières à part, pour le bilan
  const s = P.stats[sk] = P.stats[sk] || { n: 0, ok: 0, t: [] };
  s.n++; if (ok) s.ok++; if (t != null) s.t = s.t.concat(Math.round(t * 10) / 10).slice(-300);
  if (ok) {
    run.right++; out.pay = (q.form === 'phrase' ? PHRASE_PAY : PAY[kind]) * multOf(run.id);
    if (kind !== 'g' && !run.again && t != null && t <= lim / 2) { out.elan = true; run.elan++; out.pay += ELAN; }
    run.pot += out.pay; noteRight(P, q.key, isoDay(now));
    if (kind === 's' && !P.known.includes(q.key.slice(2))) P.known.push(q.key.slice(2));
    advance(P, run);
  } else {
    run.falls++; P.falls++; run.missed.push(q.key); noteMiss(P, q.key);
    P.known = P.known.filter(id => 'w:' + id !== q.key);
    if (run.falls > maxFalls(P, run.id)) run.over = 'lost'; else run.phase = 'roll';
  }
  return out;
}
/* L'esquimautage réussi : on repart à la question suivante, sans galet et sans pénalité */
function rolled(P, run) { if (run.phase !== 'roll' || run.over) return; P.rolls++; advance(P, run); }
/* La fin d'une étape : les galets du mono-kayak vont dans la bourse, et seulement ici */
function finishStage(P, run, now = new Date()) {
  if (!run.over || P.runs[run.id] !== run) return null;
  const won = run.over === 'won', day = isoDay(now), id = run.id;
  const out = { won, pot: run.pot, bonus: won && P.bonus[id] !== day ? STAGE_BONUS * multOf(id) : 0, paddle: false, flag: false, first: won && !P.done[id] };
  out.banked = won ? run.pot + out.bonus : Math.floor(run.pot / 2);
  P.galets += out.banked; P.earned += out.banked;
  if (won) { P.bonus[id] = day; markDone(P, id, now); P.best[id] = P.best[id] == null ? run.falls : Math.min(P.best[id], run.falls); }
  if (won && riverOf(id) && run.falls === 0 && !P.flags.includes(id)) { out.flag = true; P.flags.push(id); }   // un drapeau d'or ne se perd jamais
  if (run.elan >= PADDLE_ELANS) { out.paddle = true; if (!P.paddles.includes(id)) P.paddles.push(id); }
  P.stageLog = P.stageLog.concat({ d: now.toISOString(), id, won, falls: run.falls, right: run.right, n: run.right + run.falls, elan: run.elan, galets: out.banked }).slice(-300);
  delete P.runs[id];
  return out;
}

/* ---------- Les arrêts : Genève, Lyon, Valence ----------
   phase : scene, ask, card (la leçon), verdict, detour, story, fork. Une réponse juste est payée tout de suite. */
function startStop(P, id, now = new Date()) {
  if (P.stops[id]) return P.stops[id];
  const B = BANK[stepById(id).bank], qs = [];
  for (const [lesson, n] of Object.entries(B.draw)) qs.push(...peek(P, 'q:' + lesson, B.questions.filter(q => q.lesson === lesson).map(q => q.id), n, new Set()));
  const st = P.stops[id] = { id, qs: shuffle(qs).map(q => ({ id: q, o: optsOf(q) })), i: 0, right: 0, missed: [], phase: 'scene', start: now.toISOString() };
  return st;
}
const optsOf = id => { const q = bankQ(id); return shuffle([q.a, ...q.o]); };
const stopPay = st => STOP_PAY * multOf(st.id);
function answerStop(P, st, ok, now = new Date()) {
  if (st.phase !== 'ask') return;
  const q = st.qs[st.i]; noteSeen(P, [q.id]); P.asked[q.id] = 1;
  const s = P.stats[st.id] = P.stats[st.id] || { n: 0, ok: 0 }; s.n++;
  if (ok) { s.ok++; st.right++; P.galets += stopPay(st); P.earned += stopPay(st); stopNext(P, st, now); }
  else {
    st.missed.push(q.id); st.phase = 'card';
    const l = bankQ(q.id).lesson, n = P.lieu[l] || 0; P.lieu[l] = n + 1; st.lieu = n % 2;   // les deux phrases de l'hôte alternent
  }
}
function stopNext(P, st, now = new Date()) {
  st.i++; st.phase = 'ask';
  if (st.i < STOP_N) return;
  const day = isoDay(now), good = st.right >= PASS;
  st.phase = 'verdict'; st.pass = good || st.id === 'V' || !!st.river;
  st.bonus = good && P.bonus[st.id] !== day ? STOP_BONUS * multOf(st.id) : 0;
  if (good) P.bonus[st.id] = day;
  P.galets += st.bonus; P.earned += st.bonus;
  if (st.id === 'V') P.pieces = Math.max(P.pieces, st.right);
  st.queue = st.missed.slice();   // réussi ou non, une question ratée revient avant de repartir
  const log = st.river ? 'veilLog' : 'stopLog';
  P[log] = P[log].concat({ d: now.toISOString(), id: st.id, right: st.right, n: STOP_N, missed: st.missed.slice(), asked: st.qs.map(q => q.id) }).slice(-100);
}
/* La reprise : seulement les questions ratées, sans chrono et sans galet, chacune jusqu'à ce qu'elle soit juste */
function answerDetour(st, ok) { const q = st.queue.shift(); if (!ok) st.queue.push(q); return !st.queue.length; }
function finishStop(P, st, now = new Date()) { if (st.queue && st.queue.length) return false; markDone(P, st.id, now); delete P.stops[st.id]; return true; }

/* ---------- Les veillées : les leçons du Rhône reviennent ----------
   Un arrêt sans porte fermée : mêmes réponses, mêmes reprises, même état dans P.stops. Toutes les questions viennent de contenu.json. */
const HOST_OF = { geneve: 'G', lyon: 'L', valence: 'V' }, VEIL_MISSES = 4;
const bankOf = id => Object.keys(HOST_OF).find(b => BANK[b].questions.some(q => q.id === id));
/* Ratée sur le Rhône ou à une veillée, et pas réussie depuis */
function veilMisses(P) {
  const s = new Set();
  P.stopLog.concat(P.veilLog).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).forEach(l => { (l.asked || []).forEach(q => s.delete(q)); l.missed.forEach(q => s.add(q)); });
  return s;
}
/* Une ancienne sauvegarde ne note pas tout : ce qui est récent, ou sorti du tirage de sa leçon, a été demandé */
const everAsked = (P, q) => !!P.asked[q.id] || P.recent.includes(q.id) || Array.isArray(P.bags['q:' + q.lesson]) && !P.bags['q:' + q.lesson].includes(q.id);
function startVeil(P, river, now = new Date()) {
  const id = river + '-v'; if (P.stops[id]) return P.stops[id];
  const V = RIVERS[river].veil, banks = Object.keys(V), several = banks.length > 1, quota = several ? { ...V } : { ...BANK[banks[0]].draw }, out = [];
  const all = banks.flatMap(b => BANK[b].questions.map(q => ({ q, bank: b, slot: several ? b : q.lesson }))), miss = veilMisses(P);
  // d'abord dans le tirage de la leçon, puis au-delà s'il le faut ; au Verdon, le partage entre les trois hôtes ne bouge jamais
  const take = (l, max) => { for (const strict of several ? [true] : [true, false]) for (const x of l) { if (out.length >= STOP_N || !max) return; if (out.includes(x) || strict && !(quota[x.slot] > 0)) continue; out.push(x); quota[x.slot]--; max--; } };
  const old = shuffle(all.filter(x => miss.has(x.q.id))), rest = shuffle(all.filter(x => !miss.has(x.q.id)));
  take(old, VEIL_MISSES); take(rest.filter(x => !everAsked(P, x.q)), STOP_N); take(rest, STOP_N);
  const qs = several ? [0, 1, 2].flatMap(i => banks.map(b => out.filter(x => x.bank === b)[i])).filter(Boolean) : out;   // chacun son tour
  return P.stops[id] = { id, river, qs: qs.map(x => ({ id: x.q.id, o: optsOf(x.q.id) })), i: 0, right: 0, missed: [], phase: 'scene', start: now.toISOString() };
}

/* ---------- Le temps de jeu : des secondes par jour ---------- */
const PLAY_IDLE = 60;
function notePlay(P, secs, now = new Date()) { const d = isoDay(now); P.played[d] = Math.round(((P.played[d] || 0) + secs) * 10) / 10; }
const playsNow = (visible, idle) => visible && idle <= PLAY_IDLE;

/* ---------- La boutique : Le Ponton aux Trésors. Seulement l'apparence. ---------- */
const SHOP = [
  { id: 'pagaie', price: 30, elena: 'Pagaie à paillettes', sarah: 'Pagaie aux corbeaux' },
  { id: 'casque', price: 50, elena: 'Casque à couronne', sarah: 'Casque aux ailes de chauve-souris' },
  { id: 'drapeau', price: 70, elena: 'Fanion étoilé', sarah: 'Pavillon de la Meute' },
  { id: 'gilet', price: 90, elena: 'Gilet de princesse', sarah: 'Gilet de velours noir' },
  { id: 'lanterne', price: 120, elena: 'Lanterne aux lucioles', sarah: 'Lanterne du manoir' },
  { id: 'compagnon', price: 160, elena: 'Un petit castor au nœud rose', sarah: 'Une loutre noire aux yeux malins' },
  { id: 'peinture', price: 220, elena: 'Mono-kayak aurore boréale', sarah: 'Mono-kayak minuit' },
  { id: 'cape', price: 280, elena: 'Cape de fée', sarah: 'Cape de brume' },
  { id: 'sillage', price: 350, elena: "Sillage d'étoiles", sarah: 'Sillage de clair de lune' },
  { id: 'pagaie2', price: 400, elena: 'Pagaie de cristal', sarah: "Pagaie d'obsidienne", feat: 'Gagne une étape sans chavirer.' },
  { id: 'proue', price: 500, elena: 'Proue de licorne', sarah: 'Proue de dragon', feat: 'Arrive à Uchaux.' },
  { id: 'kayak', price: 650, elena: 'Le Carrosse des eaux', sarah: 'Le Vaisseau fantôme', feat: 'Gagne les six étapes avec 1 chavirage au plus dans chacune.' }
];
/* Les trésors des rivières : en vente quand leur rivière est ouverte */
const RIVER_SHOP = [
  { id: 'ombrelle', river: 'gardon', price: 120, elena: 'Ombrelle à volants', sarah: 'Ombrelle chauve-souris' },
  { id: 'laurier', river: 'gardon', price: 240, elena: "Couronne de laurier d'or", sarah: 'Casque de gladiateur noir', feat: 'Gagne les quatre étapes du Gardon.' },
  { id: 'guirlande', river: 'ardeche', price: 240, elena: 'Guirlande de lavande', sarah: 'Guirlande de petites lunes' },
  { id: 'grotte', river: 'ardeche', price: 400, elena: 'Le cheval de la grotte, peint sur la coque', sarah: 'Le lion de la grotte, peint sur la coque', feat: "Gagne un drapeau d'or." },
  { id: 'suiveur', river: 'verdon', price: 400, elena: 'Une libellule géante qui la suit', sarah: 'Une chouette de nuit qui la suit' },
  { id: 'ailes', river: 'verdon', price: 800, elena: 'Ailes de fée turquoise', sarah: 'Ailes de dragon noir', feat: "Gagne quatre drapeaux d'or, sur n'importe quelles rivières." }
];
const GOODS = SHOP.concat(RIVER_SHOP);
const goodie = id => GOODS.find(g => g.id === id);
const goodOpen = (P, id) => !goodie(id).river || riverOpen(P, goodie(id).river);
/* L'exploit demandé : { n, of } */
function feat(P, id) {
  if (id === 'pagaie2') return { n: Object.values(P.best).some(f => f === 0) ? 1 : 0, of: 1 };
  if (id === 'proue') return { n: P.done.A ? 1 : 0, of: 1 };
  if (id === 'kayak') return { n: STAGE_IDS.filter(s => P.best[s] != null && P.best[s] <= 1).length, of: 6 };
  if (id === 'laurier') return { n: riverWins(P, 'gardon'), of: 4 };
  if (id === 'grotte') return { n: Math.min(1, P.flags.length), of: 1 };
  if (id === 'ailes') return { n: Math.min(4, P.flags.length), of: 4 };
  return { n: 0, of: 0 };
}
const featOk = (P, id) => { const f = feat(P, id); return f.n >= f.of; };
const canBuy = (P, id) => !!goodie(id) && !P.owned.includes(id) && goodOpen(P, id) && featOk(P, id) && P.galets >= goodie(id).price;
function buy(P, id, now = new Date()) {
  if (!canBuy(P, id)) return false;
  P.galets -= goodie(id).price; P.owned.push(id); P.buys.push({ d: now.toISOString(), id }); wear(P, id, true);
  return true;
}
/* Une pièce par place : les deux pagaies partagent la leur, le grand mono-kayak remplace la peinture et la proue ;
   la couronne et le casque vont sur la même tête, l'animal de la grotte est une peinture de coque */
const CLASH = { pagaie: ['pagaie2'], pagaie2: ['pagaie'], kayak: ['peinture', 'proue', 'grotte'], peinture: ['kayak', 'grotte'], proue: ['kayak'], grotte: ['peinture', 'kayak'], casque: ['laurier'], laurier: ['casque'] };
function wear(P, id, on) {
  if (!P.owned.includes(id)) return;
  if (on) { P.worn[id] = true; (CLASH[id] || []).forEach(x => delete P.worn[x]); } else delete P.worn[id];
}

/* ---------- Simulation : la chance de gagner une étape selon la justesse ---------- */
function simulate(acc, N = 4000, fallsAllowed = MAX_FALLS, river = null) {
  let won = 0;
  const P = { stats: {}, miss: {}, okDays: {}, known: [], bags: {}, recent: [], pieces: fallsAllowed > MAX_FALLS ? PASS : 0, falls: 0, rolls: 0 };
  const qs = Array.from({ length: N_Q }, () => ({ key: 'f:7×8', form: 'mul' })), id = river || (fallsAllowed > MAX_FALLS ? '6' : '1');
  for (let n = 0; n < N; n++) {
    const run = { id, qs, i: 0, falls: 0, right: 0, elan: 0, pot: 0, phase: 'ask', missed: [], over: null };
    while (!run.over) { answerStage(P, run, Math.random() < acc, 5); rolled(P, run); }
    if (run.over === 'won') won++;
  }
  return won / N;
}
