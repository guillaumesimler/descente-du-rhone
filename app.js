/* ============================================================
   L'interface. Aucune règle ici : elles sont dans jeu.js.
   ============================================================ */
const $app = document.getElementById('app'), FAST = !!window.TEST_FAST;
let G = loadGame(), U = null, timers = [];
const me = () => G.profiles[G.current], who = () => PLAYERS[G.current];
const save = () => { if (!saveGame(G) && !save.told) { save.told = true; toast('Cet appareil ne garde pas la partie.'); } };
const say = s => s.replace(/\{pet\}/g, who().pet).replace(/\{name\}/g, who().name);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const later = (f, ms) => { const t = setTimeout(f, FAST ? 0 : ms); timers.push(t); return t; };
const el = id => document.getElementById(id);
const gal = n => `${n} galet${n > 1 ? 's' : ''}`;
const GALET = '<svg class="galet" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 12 C1 5 8 1 14 2 C21 3 24 9 22 14 C20 19 5 20 2 12Z" fill="#f2b92e" stroke="#9a6a06" stroke-width="1.6"/><path d="M7 7 Q11 4 15 6" stroke="#fff3c0" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';

/* ---------- Sons et voix ---------- */
let actx, voice;
function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09, vol = 0.16) {
  if (!G.sound || FAST) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.15); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.2); });
  } catch (e) { }
}
const sfx = { ok: () => tone([784, 1047, 1319], 0.1, 'triangle'), elan: () => tone([1047, 1319, 1760], 0.07, 'triangle', 0.05), ko: () => tone([392, 262, 175], 0.16, 'sine', 0.12), up: () => tone([262, 392, 523], 0.12, 'triangle'), win: () => tone([523, 659, 784, 1047, 1319], 0.12, 'triangle', 0.1), buy: () => tone([988, 1319, 1760], 0.08, 'square', 0.07, 0.06) };
function speak(text, slow) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = slow ? 0.6 : 0.85;
  const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.startsWith('fr')); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function hear(id, text, slow) {   // l'enregistrement, ou la voix de l'appareil s'il manque
  if (FAST) return;
  if (voice) voice.pause();
  const a = voice = new Audio(`audio/${id}.mp3`); let spoken = false;
  const back = e => { if (!spoken && a === voice && !(e && e.name === 'AbortError')) { spoken = true; speak(text, slow); } };
  a.playbackRate = slow ? 0.7 : 1; a.onerror = back; const p = a.play(); if (p) p.catch(back);
}
const replay = slow => { const v = U && U.view; if (v && v.audio) hear(v.audio, v.say, slow); };

/* ---------- Morceaux communs ---------- */
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
/* Typographie : jamais un « : », « ? » ou « ! » seul en début de ligne. */
function nbsp(n) { if (n.nodeType === 3) { const t = n.data.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); if (t !== n.data) n.data = t; } else n.childNodes.forEach(nbsp); }
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(nbsp))).observe($app, { childList: true, subtree: true });
function paint(html, cls = '') { $app.className = cls; $app.innerHTML = html; document.body.dataset.who = G.current || ''; window.scrollTo(0, 0); }
const purse = () => `<span class="purse" title="Galets dorés">${GALET}<b>${me().galets}</b></span>`;
const topbar = (title, back = '#carte', right = purse()) => `<header class="topbar"><button class="icon" onclick="go('${back}')" aria-label="Retour à la carte">←</button><h1>${title}</h1>${right}</header>`;
const READ_MS = 4000;   // le temps de lire la leçon avant que son bouton réponde
const readBtn = (action, label = "J'ai compris", ms = READ_MS) => { later(() => document.querySelectorAll('.btn.wait').forEach(b => { b.disabled = false; b.classList.remove('wait'); }), ms); return btn(label, action, 'big wait').replace('<button', '<button disabled'); };
const btn = (label, action, cls = '') => `<button class="btn ${cls}" onclick="${action}">${label}</button>`;
const tada = n => many(Array.from({ length: n }, (_, i) => i), i => `<i class="bit" style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 0.13}s">${G.current === 'sarah' ? '<svg viewBox="-14 -12 28 24"><path d="M-12 -4 Q-5 -9 -2 -3 L0 -6 L2 -3 Q5 -9 12 -4 Q7 -2 6 3 Q3 1 0 6 Q-3 1 -6 3 Q-7 -2 -12 -4Z" fill="#dfe8ff"/></svg>' : '<svg viewBox="-12 -12 24 24">' + star(0, 0, 11) + '</svg>'}</i>`);
function overlay(html, cls = '') { closeOverlay(); const d = document.createElement('div'); d.id = 'over'; d.className = 'overlay ' + cls; d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; $app.appendChild(d); const b = d.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
function closeOverlay() { const o = el('over'); if (o) o.remove(); }

/* ---------- Qui pagaie ? Seulement les images et les prénoms : jamais les résultats de l'autre ---------- */
function renderWho() {
  G.current = null;
  paint(`<section class="who"><h1>Qui pagaie aujourd'hui ?</h1><div class="cards">${Object.values(PLAYERS).map(p => `<button class="player ${p.id}" onclick="choose('${p.id}')"><img src="${p.img}" alt="${p.pet}, ${p.id === 'elena' ? 'la Lanex' : 'la Loup-resqueur'}"><span class="nm">${p.name}</span><span class="pt">avec ${p.pet}</span></button>`).join('')}</div><button class="link" onclick="go('#parents')">Espace parents</button></section>`, 'page-who');
}
function choose(id) { onRhone = false; openProfile(G, id); save(); go(me().seenIntro ? '#carte' : '#debut'); }
function renderIntro() {
  const p = who();
  paint(`<section class="story opening"><div class="reveal"><img class="hero" src="${p.img}" alt="${p.pet}">${p.id === 'sarah' ? `<div class="before"><i></i>${kayaker(null, 'sarah', { grey: true })}</div>` : ''}</div>${p.id === 'sarah' ? `<p class="moon">${T_INTRO.moon}</p>` : ''}<p>${say(T_INTRO.text)}</p>${btn('En route !', "introDone()", 'big')}</section>`, 'page-story');
}
function introDone() { me().seenIntro = true; save(); go('#carte'); }

/* ---------- Le matin à Uchaux, puis la carte de Grand-Père, qui devient l'accueil ---------- */
let onRhone = false;   // la dernière carte regardée : « retour » y ramène
function renderMorning() {
  paint(`<section class="story opening"><div class="scene tall">${MORNING}</div><p>${say(T_MORNING)}</p>${btn('Oui, on y va !', 'morningDone()', 'big')}</section>`, 'page-story');
}
function morningDone() { me().morning = true; onRhone = false; save(); go('#rivieres'); }
function renderHome() {
  const P = me();
  if (P.done.A && !P.morning) return renderMorning();
  return P.morning && !onRhone ? renderRivers() : renderMap();
}
const soundBtn = f => `<button class="icon" onclick="G.sound=!G.sound;save();${f}()" aria-label="${G.sound ? 'Couper les bruitages' : 'Remettre les bruitages'}">${G.sound ? '♪' : '<s>♪</s>'}</button>`;
function renderRivers() {
  const P = me(), p = who(), n = nextRiverStep(P), paused = n && (P.runs[n.id] || P.stops[n.id]);
  const label = !n ? 'Revoir le lac turquoise' : paused ? (n.type === 'veil' ? 'Reprendre la veillée' : "Reprendre l'étape") : n.type === 'veil' ? 'Allumer la lumière' : n.id.endsWith('-1') ? `Partir ${RIVERS[n.river].on}` : 'Continuer la descente';
  paint(`<header class="topbar"><button class="icon" onclick="go('#')" aria-label="Changer de joueuse">⇄</button><h1>La carte de Grand-Père</h1>${soundBtn('renderRivers')}${purse()}</header>
  <div class="home"><section class="panel"><div class="showcase">${kayaker(P, p.id)}</div>
    <button class="btn big next" onclick="go('${n ? stepHash(n.id) : '#lac'}')"><span>${label}</span><small>${n ? `${n.name}, « la ${RIVERS[n.river].color} »` : 'avec Grand-Père et Grand-Mère'}</small></button>
    <div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}${btn('Mon journal', "go('#journal')", 'alt')}</div>
    <p class="note">Une rivière ouverte se redescend quand tu veux. C'est toi qui choisis ! ${FLAG_ICON} Un drapeau d'or : une étape gagnée sans un seul chavirage.</p>
    <div class="row">${btn('La carte du Rhône', "go('#rhone')", 'small alt')}</div>
    <button class="link" onclick="go('#parents')">Espace parents</button></section>
    <section class="mapbox">${riversSVG(P, p.id, id => `go('${stepHash(id)}')`)}</section></div>`, 'page-map page-rivers');
}
function renderLake() {
  const P = me(), p = who(); if (!riverDone(P, 'verdon')) return go('#carte');
  sfx.win();
  paint(`${topbar('Le lac de Sainte-Croix')}<div class="scene tall won">${sceneSVG('fin')}<div class="boat" style="left:4%">${kayaker(P, p.id)}</div>${tada(18)}</div><section class="story"><p>${say(T_FINALE)}</p><img class="hero" src="${p.img}" alt="${p.pet}"><h2>Bravo ${p.name}, tu as descendu les trois rivières !</h2>${btn('Ouvrir mon journal', "go('#journal-rivieres')", 'big')}<div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}${btn('La carte', "go('#rivieres')", 'alt')}</div></section>`, 'page-stage');
}

/* ---------- La carte ---------- */
const stepHash = id => { const s = stepById(id); return s.type === 'stage' ? '#etape/' + id : s.type === 'veil' ? '#veillee/' + id : s.type === 'stop' ? '#arret/' + id : '#arrivee'; };
function renderMap() {
  const P = me(), p = who(), n = nextStep(P);
  const paused = n && (P.runs[n.id] || P.stops[n.id]);
  const label = !n ? 'Revoir l\'arrivée' : paused ? (n.type === 'stage' ? "Reprendre l'étape" : "Reprendre l'arrêt") : n.id === '1' ? 'Partir sur l\'Arve' : n.type === 'end' ? 'Accoster à Bollène' : 'Continuer la descente';
  paint(`<header class="topbar"><button class="icon" onclick="go('#')" aria-label="Changer de joueuse">⇄</button><h1>${p.pet} et ${p.name}</h1>${soundBtn('renderMap')}${purse()}</header>
  <div class="home"><section class="panel"><div class="showcase">${kayaker(P, p.id)}</div>
    <button class="btn big next" onclick="go('${n ? stepHash(n.id) : '#arrivee'}')"><span>${label}</span><small>${n ? `${n.name}, ${n.sub}` : 'chez Grand-Père et Grand-Mère'}</small></button>
    <div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}${btn('Mon journal', "go('#journal')", 'alt')}</div>
    ${P.done.V && !P.done[6] && !astrolabe(P) ? `<p class="note">Il manque des pièces à l'astrolabe. Tu peux retourner à Valence, si tu veux.</p>` : ''}
    ${P.morning ? `<div class="row">${btn('La carte de Grand-Père', "go('#rivieres')", 'small alt')}</div>` : ''}
    <button class="link" onclick="go('#parents')">Espace parents</button></section>
    <section class="mapbox">${mapSVG(P, p.id, id => `go('${stepHash(id)}')`)}</section></div>`, 'page-map');
  const here = document.querySelector('.node.here'); if (here && window.innerWidth >= 900 && !FAST) here.scrollIntoView({ block: 'center' });
}

/* ---------- Une étape : l'entrée ---------- */
/* Le but, tant qu'il est possible ; après un chavirage le drapeau se replie, sans commentaire */
const flagGoal = (P, id, run) => !riverOf(id) || run && run.falls ? '' : `<p class="gold flagline">${FLAG_ICON} ${P.flags.includes(id) ? "Ton drapeau d'or flotte déjà ici." : "Drapeau d'or : pas un seul chavirage !"}</p>`;
function renderStageIntro(id) {
  const P = me(), t = T_STAGE[id], s = stepById(id), run = P.runs[id], max = maxFalls(P, id);
  if (!stepOpen(P, id)) return go('#carte');
  paint(`${topbar(s.name)}<div class="scene tall">${sceneSVG(id)}<div class="danger" style="left:3%">${DANGER[id]}</div><div class="boat" style="left:50%">${kayaker(P, G.current)}</div></div>
  <section class="story"><p>${say(t.start)}</p>${run ? `<p class="note">Ton mono-kayak t'attend à la porte ${run.i + 1} / ${N_Q}, avec ${gal(run.pot)} à bord et ${plural(run.falls, 'chavirage')}.</p>` : `<p class="note">12 portes à passer. Tu peux chavirer ${max} fois.${id === '6' && astrolabe(P) ? " Une fois de plus que d'habitude, grâce à l'astrolabe !" : ''}</p>`}${flagGoal(P, id, run)}
  ${btn(run ? "Reprendre l'étape" : "C'est parti !", `playStage('${id}')`, 'big')}</section>`, 'page-stage');
}

/* ---------- Une étape : le jeu ---------- */
function stopClock() { if (U && U.clock) { clearInterval(U.clock); U.clock = null; } }
function startClock(limit, onEnd) {
  stopClock(); U.t0 = performance.now(); U.limit = limit; const u = U;
  const tick = () => {
    if (U !== u || !u.clock) return;
    const left = limit - (performance.now() - u.t0) / 1000, b = el('clock'), n = el('clockn');
    if (!b) return stopClock();
    b.style.transform = `scaleX(${Math.max(0, left / limit)})`; b.className = left < limit / 4 ? 'low' : left < limit / 2 ? 'mid' : ''; n.textContent = Math.max(0, Math.ceil(left));
    if (left <= 0) { stopClock(); onEnd(); }
  };
  U.clock = setInterval(tick, 100); tick();
}
const clockHTML = '<div class="clock"><div class="bar"><div id="clock"></div></div><span id="clockn"></span></div>';
const dangerLeft = (falls, max) => -4 + 38 * Math.min(1, falls / (max + 1));   // quatre crans, le dernier touche le mono-kayak
function playStage(id) {
  const P = me(), run = startStage(P, id); save(); stopClock();
  U = { mode: 'stage', id, run, input: '' };
  paint(`<header class="topbar"><button class="icon" onclick="go('#carte')" aria-label="Pause, retour à la carte">✕</button><h1 id="gate"></h1><span class="purse pot" title="Dans le mono-kayak">${GALET}<span class="pre"><span class="wide">Dans le mono-kayak</span><span class="slim">Mono-kayak</span> : <b id="pot"></b></span></span></header>
  <div class="scene" id="scene">${sceneSVG(id)}<div class="danger" id="danger">${DANGER[id]}</div><div class="boat" id="boat" style="left:52%">${kayaker(P, G.current)}</div><div class="lives" id="lives"></div>${riverOf(id) ? `<div class="goal" id="goal">${FLAG_ICON}</div>` : ''}</div>
  <div class="card" id="card"></div>`, 'page-game');
  hud(); if (run.phase === 'roll') plouf(false, true); else ask();
}
function hud() {
  const run = U.run, max = maxFalls(me(), U.id);
  el('gate').textContent = `Porte ${Math.min(run.i + 1, N_Q)} / ${N_Q}`; el('pot').textContent = gal(run.pot);
  el('danger').style.left = dangerLeft(run.falls, max) + '%';
  if (el('goal')) el('goal').classList.toggle('folded', run.falls > 0);
  el('lives').innerHTML = `<span class="sr">${plural(run.falls, 'chavirage')} sur ${max} permis</span>` + Array.from({ length: max }, (_, i) => `<i class="${i < run.falls ? 'used' : ''}"></i>`).join('');
}
/* Le corps d'une question (étape), avec ou sans chrono */
const KB = ['azertyuiop', 'qsdfghjklm', "wxcvbn'-", 'éèêëàâç', 'ùûîïôœ'];
function bodyHTML(v, opts) {
  const audio = v.audio ? `<div class="listen">${btn(v.word || v.phrase ? 'Écouter' : 'Écouter la phrase', 'replay(false)', 'small alt')}${btn('Lentement', 'replay(true)', 'small alt')}</div>` : '';
  if (v.ui === 'pad') return `<div class="calc">${v.show}</div><div class="pad">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(d => `<button class="key" onclick="press('${d}')">${d}</button>`).join('')}<button class="key soft" onclick="press('back')" aria-label="Effacer">⌫</button><button class="key" onclick="press('0')">0</button><button class="key ok" onclick="press('ok')" aria-label="Valider">✓</button></div>`;
  if (v.ui === 'type') return `${v.show}<p class="ask">${v.ask}</p>${audio}<div class="typed"><span class="pre">${v.pre || ''}</span><span id="typed"></span><span class="caret"></span></div>${v.hint ? `<p class="hint">${v.hint}</p>` : ''}
    <div class="kb">${KB.map(r => `<div class="kr">${[...r].map(c => `<button class="kk" onclick="press(this.textContent)">${c}</button>`).join('')}</div>`).join('')}<div class="kr"><button class="kk soft wide" onclick="press('back')" aria-label="Effacer">⌫</button><button class="kk space" onclick="press(' ')">espace</button><button class="kk ok wide" onclick="press('ok')">Valider ✓</button></div></div>`;
  return `${v.show}<p class="ask">${v.ask}</p>${audio}<div class="opts ${opts.length === 6 ? 'six' : ''}">${opts.map((o, i) => `<button class="opt" onclick="choosing(${i})">${v.label ? v.label(o) : esc(o)}</button>`).join('')}</div>`;
}
function setCard(html, cls = '') { const c = el('card'); c.className = 'card ' + cls; c.innerHTML = html; }
/* La fiche de Grand-Père : pas de chrono tant qu'elle est ouverte */
const NOTE_MS = 2000;
function showNote() {
  const q = stageQ(U.run); Object.assign(U, { q, view: null, locked: true });
  hud(); el('scene').className = 'scene'; setCard(`<h2>La fiche de Grand-Père</h2><div class="memo">${noteHTML(q)}</div><p class="hint">Lis bien : elle se range avant la question.</p>${readBtn('noteRead()', "J'ai lu", NOTE_MS)}`, 'note-card');
}
function noteRead() { if (!U || !noteDue(U.run)) return; U.run.noted = U.run.i; save(); ask(); }
function ask() {
  if (noteDue(U.run)) return showNote();
  const run = U.run, q = stageQ(run), v = view(q);
  openQ(run); save();
  Object.assign(U, { q, view: v, input: '', opts: q.opts, on: answered, locked: false });
  hud(); el('scene').className = 'scene'; setCard(clockHTML + bodyHTML(v, q.opts), 'q-' + v.ui + (v.phrase ? ' phrase' : '')); showInput();
  if (v.word || v.phrase) later(() => replay(false), 200);
  startClock(limitOf(q, me(), run.id), () => answered(null));
}
function showInput() { const t = el('typed'), a = el('ans'); if (t) { t.textContent = U.input; t.parentNode.classList.toggle('long', U.input.length > 18); } if (a && U.view.ui === 'pad') a.textContent = U.input || '?'; }
/* La touche s'allume un instant : elle voit laquelle elle a touchée */
document.addEventListener('pointerdown', e => { const k = e.target.closest && e.target.closest('.kk, .key'); if (k) { k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 180); } });
function press(k) {
  if (!U || U.locked || !U.view || U.view.ui === 'choice') return;
  const pad = U.view.ui === 'pad';
  if (k === 'back') U.input = U.input.slice(0, -1);
  else if (k === 'ok') { if (U.input.trim()) U.on(U.input); return; }
  else if (U.input.length < (pad ? 3 : 90)) U.input += k;
  showInput();
}
function choosing(i) { if (!U || U.locked) return; U.picked = i; U.on(U.opts[i]); }
function react(c) { const s = el('scene'); if (!s) return; s.classList.remove('elan', 'good', 'tipped', 'up'); void s.offsetWidth; s.classList.add(c); }
function answered(input) {
  if (U.locked) return; U.locked = true;
  const t = input == null ? null : (performance.now() - U.t0) / 1000; stopClock();
  const P = me(), run = U.run, ok = input != null && answerOk(U.q, input);
  if (!ok && U.q.form === 'phrase') run.wrong = wrongWords(U.q, input == null ? U.input : input);
  const r = answerStage(P, run, ok, t);
  if (r.ok) {
    if (run.over) U.end = finishStage(P, run);
    save(); react(r.elan ? 'elan' : 'good'); (r.elan ? sfx.elan : sfx.ok)();
    el('pot').textContent = gal(run.pot);
    setCard(`<div class="bravo"><b>${say(pick(T_BRAVO))}</b><span>${U.view.right}</span><span class="gain">${GALET} + ${r.pay}${r.elan ? ' <em>avec l\'élan !</em>' : ''}</span></div>`, 'good');
    later(run.over ? stageEnd : ask, 950);
  } else {
    if (run.over) U.end = finishStage(P, run);   // tout de suite : fermer la page n'y change rien
    save(); sfx.ko(); plouf(input == null);
  }
}
/* Chavirée : la bonne réponse et sa règle. Au dernier chavirage, l'étape est perdue. */
function plouf(late, resumed) {
  const run = U.run, q = U.q = stageQ(run), v = U.view = view(q), lost = run.over === 'lost'; U.locked = true;
  hud(); react('tipped');
  setCard(`<h2>${resumed ? 'Le mono-kayak est encore à l\'envers !' : late ? 'Plouf ! Le temps est écoulé.' : pick(T_PLOUF)}</h2><p class="dgr">${lost ? '' : T_STAGE[U.id].hit}</p>${v.phrase ? marked(q, run.wrong) : `<p class="right">${v.right}</p>`}${v.explain ? `<div class="why">${v.explain}</div>` : ''}${v.audio ? `<div class="listen">${btn('Écouter', 'replay(false)', 'small alt')}</div>` : ''}${lost ? btn('Rentrer au bivouac', 'stageEnd()', 'big') : `<p class="hint">L'esquimautage : ${v.phrase ? 'tu réécris seulement les mots marqués' : 'la réponse se cache, et tu la redonnes'}, sans chrono.</p>${btn('Je me redresse !', 'roll()', 'big')}`}`, 'bad');
  if (v.word && !FAST) later(() => replay(false), 500);
}
/* La phrase de Grand-Père : les mots à revoir sont marqués ; à l'esquimautage, ils deviennent des trous */
const marked = (q, wrong) => `<p class="right said">${phraseWords(q).map((w, i) => (wrong || []).includes(i) ? `<mark>${esc(w.t)}</mark>` : esc(w.t)).join(' ')}</p>`;
const holes = (q, wrong) => `<div class="sentence said">${phraseWords(q).map((w, i) => wrong.includes(i) ? '<span class="blank">?</span>' : esc(w.t)).join(' ')}</div>`;
function roll() {
  const q = U.q, wrong = U.run.wrong;
  if (q.form === 'phrase') U.view = Object.assign(view(q), { show: holes(q, wrong), ask: wrong.length > 1 ? `Écris les ${wrong.length} mots qui manquent, dans l'ordre.` : 'Écris le mot qui manque.', answer: phraseWords(q).filter((w, i) => wrong.includes(i)).map(w => w.n).join(' ') });
  const v = U.view;
  Object.assign(U, { input: '', opts: q.opts ? shuffle(q.opts) : null, on: rollAnswer, locked: false });
  setCard(`<h2 class="calm">L'esquimautage : à toi, sans chrono</h2>${bodyHTML(v, U.opts)}`, 'q-' + v.ui); showInput();
  if (v.word) later(() => replay(false), 200);
}
function rollAnswer(input) {
  if (U.locked) return; U.locked = true;
  const P = me(), run = U.run;
  const phrase = U.q.form === 'phrase';
  if (phrase ? !phraseRollOk(U.q, run.wrong, input) : !answerOk(U.q, input)) {
    sfx.ko(); if (phrase) { run.wrong = wrongWords(U.q, input, run.wrong); save(); }
    return setCard(`<h2>Presque ! Regarde encore.</h2>${phrase ? marked(U.q, run.wrong) : `<p class="right">${U.view.right}</p>`}${U.view.explain ? `<div class="why">${U.view.explain}</div>` : ''}<p class="hint">Prends ton temps, il n'y a pas de pénalité.</p>${btn('Je me redresse !', 'roll()', 'big')}`, 'bad');
  }
  rolled(P, run); if (run.over) U.end = finishStage(P, run); save(); sfx.up(); react('up');
  setCard(`<div class="bravo"><b>Hop ! ${who().pet} est debout.</b><span>${U.view.right}</span></div>`, 'good');
  later(run.over ? stageEnd : ask, 1000);
}
function stageEnd() {
  const P = me(), e = U.end, run = U.run, id = U.id, t = T_STAGE[id], R = riverOf(id), n = R ? nextRiverStep(P) : nextStep(P), last = R && e.first && riverDone(P, R.id); U.locked = true;
  if (e.won) sfx.win();
  paint(`${topbar(stepById(id).name)}<div class="scene tall ${e.won ? 'won' : 'camp'}">${sceneSVG(id)}<div class="danger" style="left:${e.won ? -16 : 4}%;opacity:${e.won ? .55 : 1}">${DANGER[id]}</div><div class="boat" style="left:50%">${kayaker(P, G.current)}</div>${e.won ? tada(14) : ''}</div>
  <section class="story"><h2>${e.won ? `Étape gagnée, ${who().name} !` : 'Retour au bivouac'}</h2><p>${e.won ? say(t.won) : `« ${T_LOST} »`}</p>
  <div class="count">${GALET}<span>${e.won ? `${e.pot} dans le mono-kayak${e.bonus ? ` + ${e.bonus} de prime` : ''} = <b>${gal(e.banked)}</b>` : `La moitié des galets est sauvée : <b>${gal(e.banked)}</b>`}</span></div>
  ${e.won && !e.bonus ? '<p class="hint">La prime de cette étape a déjà été gagnée aujourd\'hui.</p>' : ''}
  ${e.paddle ? `<p class="gold">${run.elan} élans : une pagaie d'or pour ton journal !</p>` : ''}
  ${e.flag ? `<p class="gold flagline">${FLAG_ICON} Pas un seul chavirage : un drapeau d'or !${riverFlags(P, R.id) === 4 ? ` Quatre drapeaux : le grand drapeau flotte ${R.on} !` : ''}</p>` : ''}
  ${e.won && T_TALE[id] ? `<div class="tale"><b>Grand-Père raconte</b><p>${T_TALE[id]}</p></div>` : ''}
  ${last ? `<div class="tale keep">${SOUVENIR_ART[R.id]}<p>${SOUVENIR[R.id].name} ! Un souvenir pour ton journal.${n ? ` Et ${RIVERS[n.river].name[0] === 'L' && RIVERS[n.river].name[1] === "'" ? RIVERS[n.river].name : RIVERS[n.river].name.replace('Le', 'le')}, « la ${RIVERS[n.river].color} », est ouverte !` : ''}</p></div>` : ''}
  ${R ? riverButtons(id, e, n, last) : e.won ? `${n && e.first ? btn(n.type === 'end' ? 'Accoster à Bollène' : `Continuer vers ${n.type === 'stop' ? n.name : 'la suite'}`, `go('${stepHash(n.id)}')`, 'big') : btn('Retour à la carte', "go('#carte')", 'big')}` : btn('On repart du bivouac !', `renderStageIntro('${id}')`, 'big')}
  <div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}${!R && e.won && !(n && e.first) ? '' : btn('La carte', "go('#carte')", 'alt')}</div></section>`, 'page-stage');
}
/* « Encore une fois » : l'essai suivant en un geste */
function riverButtons(id, e, n, last) {
  const again = big => btn('Encore une fois', `go1('${id}')`, big ? 'big' : '');
  if (last && !n) return btn('Regarder au loin', "go('#lac')", 'big');
  if (e.won && e.first && n) return btn(n.type === 'veil' ? 'Monter le camp' : last ? `Partir ${RIVERS[n.river].on}` : 'Continuer la descente', `go('${stepHash(n.id)}')`, 'big') + again(false);
  return again(true);
}
function go1(id) { if (stepOpen(me(), id)) playStage(id); }

/* ---------- Les arrêts ---------- */
function renderStop(id) {
  const P = me(); if (!stepOpen(P, id)) return go('#carte');
  U = { mode: 'stop', id, st: riverOf(id) ? startVeil(P, riverOf(id).id) : startStop(P, id), input: '' }; save();
  const st = U.st;
  if (st.phase === 'scene') return stopScene();
  if (st.phase === 'ask' || st.phase === 'card') return paint(`${topbar(stepById(id).name)}${stopStage()}<section class="story"><p class="note">${T_STOP[hostKey()].host} t'attend. Question ${st.i + 1} / ${STOP_N}.</p>${btn(st.river ? 'Reprendre la veillée' : "Reprendre l'arrêt", 'stopPlay()', 'big')}</section>`, 'page-stage');
  stopShow();
}
/* L'hôte de la question en cours : à une veillée, celui dont la ville pose la question */
const hostKey = () => { const st = U.st, q = st.qs[Math.min(st.i, STOP_N - 1)]; return st.river ? HOST_OF[bankOf(st.phase === 'detour' && st.queue.length ? st.queue[0] : q.id)] : U.id; };
const stopFar = st => st.river ? 2 : st.id === 'V' ? 30 : 8 + 5.4 * st.right;
function veilStage(extra) {
  const st = U.st, one = ['ask', 'card', 'detour'].includes(st.phase), all = Object.keys(RIVERS[st.river].veil).map(b => HOST_OF[b]);
  return `<div class="scene stop veil" id="scene">${sceneSVG(U.id)}<div id="hosts">${campHosts(one ? [hostKey()] : all)}</div><div class="boat" id="boat" style="left:2%">${kayaker(me(), G.current)}</div>${extra}</div>`;
}
const veilHost = () => { const h = el('hosts'); if (h) h.innerHTML = campHosts([hostKey()]); };
function stopStage(extra = '') {
  if (U.st.river) return veilStage(extra);
  const { id, st } = U, far = stopFar(st);   // chaque bonne réponse rapproche de la porte
  return `<div class="scene stop" id="scene">${sceneSVG(id)}<div class="host ${!st.pass && st.queue && st.queue.length ? 'away' : ''}">${HOST[id]}</div><div class="boat" id="boat" style="left:${far}%">${kayaker(me(), G.current)}</div>${id === 'V' ? `<div class="pieces">${astrolabeSVG(st.right)}</div>` : ''}${extra}</div>`;
}
function stopScene() {
  if (U.st.river) return paint(`${topbar('La veillée')}${stopStage()}<section class="story"><p>${say(T_VEIL[U.st.river].scene)}</p><p class="note">8 questions, 20 secondes chacune. Ici, personne ne te renvoie. Une question ratée revient à la fin, sans chrono.</p>${btn('Je réponds !', "U.st.phase='ask';save();stopPlay()", 'big')}</section>`, 'page-stage');
  const id = U.id, t = T_STOP[id];
  paint(`${topbar(stepById(id).name)}${stopStage()}<section class="story"><p class="when">${t.time}</p><p>${t.scene}</p><p class="note">8 questions, 20 secondes chacune. ${id === 'V' ? 'Ici, personne ne te renvoie.' : 'Il en faut 6 pour passer.'} Une question ratée revient à la fin, sans chrono.</p>${btn('Je réponds !', "U.st.phase='ask';save();stopPlay()", 'big')}</section>`, 'page-stage');
}
function stopPlay() {
  paint(`${topbar(`<span id="gate"></span>`)}${stopStage()}<div class="card" id="card"></div>`, 'page-game');
  if (U.st.phase === 'card') lessonCard(); else stopAsk();
}
function bankCard(q, opts, clock, head = '') {
  const c = el('card'), long = opts.some(o => o.length > 34);
  setCard(`${clock ? clockHTML : head}<p class="bq">${esc(q.q)}</p><div class="opts bank ${long ? 'long' : ''}">${opts.map((o, i) => `<button class="opt" onclick="choosing(${i})">${esc(o)}</button>`).join('')}</div>`, 'q-choice');
}
function stopAsk() {
  const st = U.st, x = st.qs[st.i], q = bankQ(x.id);
  Object.assign(U, { q, view: { ui: 'choice' }, opts: x.o, on: stopAnswered, locked: false, t0: performance.now() }); veilHost();
  el('gate').textContent = `Question ${st.i + 1} / ${STOP_N}`; bankCard(q, x.o, true);
  el('clockn').textContent = STOP_LIMIT;
  // le chrono part quand toute la question est à l'écran
  const c = el('card'), r = c.getBoundingClientRect(); if (r.bottom > window.innerHeight) window.scrollTo(0, window.scrollY + Math.min(r.top - 8, r.bottom - window.innerHeight + 8));
  later(() => { if (!U.locked && el('clock')) startClock(STOP_LIMIT, () => stopAnswered(null)); }, 350);
}
function stopAnswered(input) {
  if (U.locked) return; U.locked = true; stopClock();
  const P = me(), st = U.st, ok = input === U.q.a, host = hostKey(); answerStop(P, st, ok); save(); marks(input, U.q.a);
  if (!ok) { sfx.ko(); return later(lessonCard, input == null ? 300 : 900); }
  sfx.ok(); const p = document.querySelector('.topbar .purse b'); if (p) p.textContent = P.galets;
  el('boat').style.left = stopFar(st) + '%'; const a = document.querySelector('.pieces'); if (a) a.innerHTML = astrolabeSVG(st.right);
  el('card').insertAdjacentHTML('beforeend', `<p class="praise">${pick(st.river ? T_VEIL_PRAISE[host] : T_STOP[host].praise)} <span class="gain">${GALET} + ${stopPay(st)}</span></p>`);
  later(() => st.phase === 'ask' ? stopAsk() : stopShow(), 1100);
}
function marks(input, a) { document.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (U.opts[i] === a) b.classList.add('yes'); else if (U.opts[i] === input) b.classList.add('no'); }); }
function lessonCard() {
  const st = U.st, q = bankQ(st.qs[st.i].id), B = BANK[bankOf(q.id)]; U.locked = true;
  el('gate').textContent = `Question ${st.i + 1} / ${STOP_N}`;
  setCard(`<p class="bq small">${esc(q.q)}</p><p class="right">${esc(q.a)}</p><div class="why">${esc(q.e)}</div><p class="lieu"><b>${T_STOP[hostKey()].host} :</b> « ${esc(B.lieu[q.lesson][st.lieu || 0])} »</p>${readBtn('lessonDone()')}`, 'bad lesson');
}
function lessonDone() { if (U.st.phase !== 'card') return; stopNext(me(), U.st); save(); if (U.st.phase === 'ask') stopAsk(); else stopShow(); }
/* Après les 8 questions : le verdict, le détour s'il le faut, l'histoire, la bifurcation */
function stopShow() {
  const { id, st } = U, t = T_STOP[id], P = me(), page = (html, extra) => paint(`${topbar(stepById(id).name)}${stopStage(extra)}<section class="story">${html}</section>`, 'page-stage');
  const next = (p, label) => btn(label, `U.st.phase='${p}';save();stopShow()`, 'big');
  if (st.river && st.phase !== 'detour') return veilShow(page, next);
  if (st.phase === 'verdict') {
    const good = st.right >= PASS, redo = st.queue.length, again = redo ? `<p>Avant de repartir : encore ${plural(redo, 'question')} à reprendre, sans chrono.</p>` : '', money = `<div class="count">${GALET}<span>${plural(st.right, 'bonne')} réponse${st.right > 1 ? 's' : ''}${st.bonus ? `, et une prime de ${st.bonus} galets` : ''}</span></div>`;
    if (good) sfx.win();
    if (id === 'V') return page(`<h2>${good ? 'Merci pour le thé !' : 'Merci pour la visite !'}</h2><p>${good ? t.good : t.bad}</p>${money}<p class="note">${astrolabe(P) ? "Avec l'astrolabe, tu peux chavirer une fois de plus dans la dernière étape." : "Tu peux revenir à Valence quand tu veux pour compléter l'astrolabe."}</p>${again}${redo ? next('detour', 'Reprendre les questions') : btn('Dire au revoir', 'stopEnd()', 'big')}`);
    return st.pass ? page(`<h2>${id === 'G' ? "La porte s'ouvre !" : 'Paquet vérifié !'}</h2><p>${t.good}</p>${money}${again}${redo ? next('detour', 'Reprendre les questions') : next(id === 'G' ? 'story' : 'fork', 'Avancer')}`, tada(12))
      : page(`<h2>${t.bad}</h2><p>${t.badMore}</p>${money}${next('detour', 'Reprendre les questions')}`, id === 'G' ? '<div class="soup"></div>' : '');
  }
  if (st.phase === 'detour') { if (!st.queue.length) { st.phase = 'back'; save(); return stopShow(); } paint(`${topbar(st.pass ? stepById(id).name : id === 'G' ? "Devant le Château de l'Île" : 'Sur la Saône')}${stopStage()}<div class="card" id="card"></div>`, 'page-game'); return detourAsk(); }
  if (st.phase === 'back' && st.pass) return page(`<h2>Tout est juste, maintenant !</h2>${id === 'V' ? btn('Dire au revoir', 'stopEnd()', 'big') : next(id === 'G' ? 'story' : 'fork', 'Avancer')}`);
  if (st.phase === 'back') return page(`<h2>Le passage est ouvert !</h2><p>${t.back}</p>${next(id === 'G' ? 'story' : 'fork', 'Avancer')}`);
  if (st.phase === 'story') return page(`<h2>Le garde raconte</h2><p>${t.story}</p>${next('fork', 'Filer sans bruit')}`);
  if (st.phase === 'fork') return forkShow();
}
/* La veillée finit toujours bien : l'étape suivante s'ouvre, quel que soit le score */
function veilShow(page, next) {
  const st = U.st, t = T_VEIL[st.river], good = st.right >= PASS, redo = st.queue.length, bye = btn('Bonne nuit !', 'stopEnd()', 'big');
  if (st.phase === 'back') return page(`<h2>Tout est juste, maintenant !</h2>${bye}`);
  if (good) sfx.win();
  page(`<h2>${good ? 'Quel beau salut !' : 'Merci pour la visite !'}</h2><p>${good ? t.good : t.bad}</p><div class="count">${GALET}<span>${plural(st.right, 'bonne')} réponse${st.right > 1 ? 's' : ''}${st.bonus ? `, et une prime de ${st.bonus} galets` : ''}</span></div>${redo ? `<p>Avant de dormir : encore ${plural(redo, 'question')} à reprendre, sans chrono.</p>${next('detour', 'Reprendre les questions')}` : bye}`, good ? tada(12) : '');
}
function detourAsk() {
  const st = U.st; if (!st.queue.length) return stopShow();
  const q = bankQ(st.queue[0]); Object.assign(U, { q, view: { ui: 'choice' }, opts: optsOf(q.id), on: detourAnswered, locked: false }); veilHost();
  bankCard(q, U.opts, false, `<h2 class="calm">Sans chrono. Encore ${plural(st.queue.length, 'question')}.</h2>`);
}
function detourAnswered(input) {
  if (U.locked) return; U.locked = true;
  const ok = input === U.q.a; answerDetour(U.st, ok); save(); marks(input, U.q.a); (ok ? sfx.ok : sfx.ko)();
  if (ok) return later(detourAsk, 900);
  el('card').insertAdjacentHTML('beforeend', `<div class="why">${esc(U.q.e)}</div>${readBtn('detourAsk()')}`);
}
function forkShow(msg) {
  const { id } = U, t = T_STOP[id];
  paint(`${topbar(stepById(id).name)}<section class="story fork"><h2>${t.fork}</h2>${msg ? `<p class="oops" role="status">${msg}</p>` : ''}<div class="forkpic">${FORK[id]}<button class="way left" onclick="forkPick('left')" aria-label="${t.left}"></button><button class="way right" onclick="forkPick('right')" aria-label="${t.right}"></button></div><div class="row">${btn(t.left, "forkPick('left')", 'way1')}${btn(t.right, "forkPick('right')", 'way2')}</div></section>`, 'page-stage');
}
function forkPick(w) { if (w !== T_STOP[U.id].ok) { sfx.ko(); return forkShow(T_STOP[U.id].wrong); } stopEnd(); }
function stopEnd() {
  const P = me(), id = U.id, t = T_STOP[id], first = !P.done[id]; const river = U.st.river, over = river ? veilStage('') : ''; if (!finishStop(P, U.st)) return stopShow(); save(); sfx.win();
  if (river) { const n = `${river}-3`; return paint(`${topbar('La veillée')}${over}<section class="story"><p>${T_VEIL[river].bye}</p>${btn(first ? 'Continuer la descente' : 'Retour à la carte', `go('${first ? stepHash(n) : '#carte'}')`, 'big')}<div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}${first ? btn('La carte', "go('#carte')", 'alt') : ''}</div></section>`, 'page-stage'); }
  const n = nextStep(P), go1 = n ? stepHash(n.id) : '#carte';
  paint(`${topbar(stepById(id).name)}${id === 'V' ? stopStage() : `<div class="scene tall">${sceneSVG(id === 'G' ? 3 : 5)}<div class="boat" style="left:36%">${kayaker(P, G.current)}</div></div>`}<section class="story"><p>${t.okText || 'Le vent est tombé. Le mono-kayak repart, plein sud.'}</p>
  ${id !== 'V' && first ? `<h2>On dort au bivouac ? La suite demain !</h2><div class="row">${btn('Bonne nuit !', "go('#carte')")}${btn('Continuer', `go('${go1}')`)}</div>` : btn(first ? 'Continuer' : 'Retour à la carte', `go('${first ? go1 : '#carte'}')`, 'big')}
  <div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}</div></section>`, 'page-stage');
}

/* ---------- Le Ponton aux Trésors ---------- */
function renderShop() {
  const P = me(), id = G.current;
  paint(`${topbar('Le Ponton aux Trésors')}<div class="shop"><section class="mirror"><div class="showcase">${kayaker(P, id)}</div><p class="purse large">${GALET}<b>${gal(P.galets)}</b></p></section>
  <section class="goods">${(P.morning ? GOODS : SHOP).map(g => {
    const own = P.owned.includes(g.id), f = feat(P, g.id), shut = !goodOpen(P, g.id), locked = !own && (shut || f.n < f.of), on = !!P.worn[g.id], can = canBuy(P, g.id);
    return `<article class="good ${own ? 'own' : ''} ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-id="${g.id}"><div class="pic">${goodieIcon(g.id, id, locked)}</div><h2>${g[id]}</h2>
    ${own ? btn(on ? 'Enlever' : 'Porter', `toggleWear('${g.id}')`, 'small ' + (on ? 'alt' : '')) : locked ? `<p class="cond">${shut ? `S'achète quand la ${RIVERS[g.river].color} est ouverte.` : ''}${g.feat ? `${shut ? '<br>' : ''}${g.feat}<br><b>${f.n} / ${f.of}</b>` : ''}</p><p class="price">${GALET} ${g.price}</p>` : can ? btn(`${GALET} ${g.price}`, `askBuy('${g.id}')`, 'small buy') : `<div class="prog"><div style="width:${Math.min(100, 100 * P.galets / g.price)}%"></div></div><p class="price">${P.galets} / ${g.price} galets</p>`}</article>`;
  }).join('')}</section></div>`, 'page-shop');
}
function toggleWear(id) { const y = window.scrollY; wear(me(), id, !me().worn[id]); save(); renderShop(); window.scrollTo(0, y); }
function askBuy(id) { const g = goodie(id); overlay(`<div class="pic">${goodieIcon(id, G.current)}</div><h2>${g[G.current]}</h2><p class="price">${GALET} ${g.price} galets</p><p><b>Tu l'achètes ?</b><br><span class="hint">Un trésor acheté reste à toi, on ne peut pas le rendre.</span></p><div class="row">${btn('Oui !', `doBuy('${id}')`)}${btn('Pas encore', 'closeOverlay()', 'alt')}</div>`); }
function doBuy(id) {
  if (!buy(me(), id)) return closeOverlay(); save(); sfx.buy(); renderShop();
  overlay(`<div class="dress"><div class="turn">${kayaker(me(), G.current)}</div>${tada(18)}</div><h2>${goodie(id)[G.current]}</h2><p>${id === 'compagnon' && G.current === 'elena' ? "Des castors, il y en a pour de vrai au bord de l'Arve !" : `${who().pet} se retourne pour se regarder dans l'eau. Magnifique !`}</p>${btn('Superbe !', 'closeOverlay()', 'big')}`, 'dressing');
}

/* ---------- L'arrivée et le journal ---------- */
function renderEnd() {
  const P = me(), p = who(); if (!stepOpen(P, 'A')) return go('#carte');
  markDone(P, 'A', new Date()); save(); sfx.win();
  const o = G.profiles[p.other];
  paint(`${topbar('Bollène !')}<div class="scene tall won">${sceneSVG('A')}<div class="boat" style="left:24%">${kayaker(P, p.id)}</div>${tada(18)}</div><section class="story"><p>${say(T_END)}</p>${!(o && o.done.A) ? `<p>${T_WAIT}</p>` : ''}<img class="hero" src="${p.img}" alt="${p.pet}"><h2>Bravo ${p.name}, tu as descendu tout le Rhône !</h2>${btn('Ouvrir mon journal de voyage', "go('#journal')", 'big')}<div class="row">${btn('Le Ponton aux Trésors', "go('#ponton')", 'alt')}${btn('La carte', "go('#carte')", 'alt')}</div></section>`, 'page-stage');
}
const LAMP = '<svg viewBox="0 0 60 80"><path d="M30 4 V14" stroke="#4b3a12" stroke-width="5"/><path d="M12 24 L30 12 L48 24 V66 H12Z" fill="#ffe28a" stroke="#4b3a12" stroke-width="4" stroke-linejoin="round"/><path d="M30 34 Q42 48 30 58 Q18 48 30 34Z" fill="#ff9b3d"/><path d="M8 70 H52" stroke="#4b3a12" stroke-width="6" stroke-linecap="round"/></svg>';
const SIGNAL = '<svg viewBox="0 0 60 80"><rect x="14" y="6" width="32" height="52" rx="10" fill="#244c8f" stroke="#14305f" stroke-width="3"/><circle cx="30" cy="21" r="9" fill="#ff6b6b"/><circle cx="30" cy="43" r="9" fill="#59e08a"/><path d="M30 58 V74 M16 75 H44" stroke="#14305f" stroke-width="5" stroke-linecap="round"/></svg>';
const GOLD_PADDLE = '<svg viewBox="0 0 90 34"><path d="M20 17 H70" stroke="#b8860b" stroke-width="5"/><g fill="#ffd34d" stroke="#b8860b" stroke-width="2.5"><ellipse cx="14" cy="17" rx="12" ry="9"/><ellipse cx="76" cy="17" rx="12" ry="9"/></g></svg>';
const knownWords = P => P.known.filter(id => !P.miss['w:' + id]).map(wordById).filter(Boolean).map(w => w.w);
function renderJournal() {
  const P = me(), p = who(), words = knownWords(P), worn = GOODS.filter(g => P.worn[g.id]);
  const sv = [P.done.G && `<li>${LAMP}<span>La lanterne du garde<br><small>Genève</small></span></li>`, P.done.L && `<li>${SIGNAL}<span>Une lampe du Routeur<br><small>Lyon</small></span></li>`, P.done.V && `<li>${astrolabeSVG(P.pieces)}<span>${astrolabe(P) ? "L'astrolabe" : `${plural(P.pieces, 'pièce')} de l'astrolabe`}<br><small>Valence</small></span></li>`].filter(Boolean);
  paint(`${topbar('Mon journal de voyage')}<div class="journal"><section class="jhead"><div class="showcase">${kayaker(P, p.id)}</div><h2>La descente de ${p.name} et ${p.pet}</h2>${P.done.A ? `<p>Arrivée à Bollène le ${new Date(P.done.A.first).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>` : '<p>Le voyage continue...</p>'}${P.morning ? btn('Mes trois rivières', "go('#journal-rivieres')") : ''}</section>
  <section class="mapbox">${mapSVG(P, p.id, () => '')}</section>
  <div class="jcol"><section><h3>Mes souvenirs</h3>${sv.length ? `<ul class="souv">${sv.join('')}</ul>` : '<p>Le sac est encore vide. Le premier souvenir est à Genève.</p>'}</section>
  <section><h3>Mes aventures dans l'eau</h3><p>${P.rolls ? `${P.rolls} esquimautage${P.rolls > 1 ? 's réussis' : ' réussi'} !` : 'Pas encore une goutte sur les moustaches.'}</p></section>
  <section><h3>Mes pagaies d'or</h3>${P.paddles.length ? `<ul class="padd">${P.paddles.map(s => `<li>${GOLD_PADDLE}<small>${stepById(s).name}</small></li>`).join('')}</ul>` : `<p>Une pagaie d'or se gagne avec ${PADDLE_ELANS} élans dans une étape, en calcul et en orthographe.</p>`}</section>
  <section><h3>Ce que porte ${p.pet}</h3><p>${worn.length ? worn.map(g => g[p.id]).join(', ') + '.' : 'Rien pour l\'instant. Le Ponton aux Trésors est ouvert !'}</p></section>
  <section><h3>Les mots que je sais écrire maintenant</h3>${words.length ? `<p class="words">${words.map(w => `<span>${w}</span>`).join(' ')}</p>` : '<p>La page se remplira pendant la descente.</p>'}</section></div></div>`, 'page-journal');
}

/* La page des trois rivières : étapes, drapeaux, souvenirs */
function renderRiverJournal() {
  const P = me(), p = who(); if (!P.morning) return go('#journal');
  paint(`${topbar('Mes trois rivières', '#journal')}<div class="journal"><section class="jhead"><div class="showcase">${kayaker(P, p.id)}</div><h2>${p.name} et ${p.pet} sur les trois rivières</h2></section>
  <div class="jcol rivs">${RIVER_IDS.map(r => { const R = RIVERS[r], open = riverOpen(P, r); return `<section class="riv ${r}"><h3>${R.name}, « la ${R.color} »</h3><ul class="steps">${riverSteps(r).map(s => `<li class="${P.done[s.id] ? 'done' : ''}"><i>${P.done[s.id] ? '✓' : ''}</i><span>${s.name}</span>${P.flags.includes(s.id) ? FLAG_ICON : ''}</li>`).join('')}</ul>
    ${riverFlags(P, r) === 4 ? `<p class="gold">Le grand drapeau d'or flotte ${R.on} !</p>` : ''}${riverDone(P, r) ? `<ul class="souv"><li>${SOUVENIR_ART[r]}<span>${SOUVENIR[r].name}<br><small>${R.name}</small></span></li></ul>` : `<p class="hint">${open ? 'Un souvenir attend au bout de la rivière.' : "Cette rivière n'est pas encore ouverte."}</p>`}</section>`; }).join('')}</div></div>`, 'page-journal');
}

/* ---------- Espace parents ---------- */
/* Les rivières, à part des chiffres du Rhône */
const RKIND = { m: 'Calcul', g: 'Grammaire', s: 'Orthographe', p: 'La phrase de Grand-Père' };
const riverStats = P => RIVER_IDS.flatMap(r => Object.keys(RKIND).filter(k => P.stats[`${r}:${k}`]).map(k => ({ name: `${RIVERS[r].name}, ${RKIND[k].replace('La phrase', 'la phrase').replace(/^[CGO]/, c => c.toLowerCase())}`, s: P.stats[`${r}:${k}`] })));
const playedDays = P => Object.entries(P.played).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 14).map(([d, s]) => ({ day: d.split('-').reverse().slice(0, 2).join('/'), min: s < 60 ? "moins d'une minute" : `${Math.round(s / 60)} min` }));
const veilReview = l => l.missed.map(bankQ).filter(Boolean);
const KIND = { m: 'Calcul', g: 'Grammaire', s: 'Orthographe' };
const when = d => new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : 'pas encore';
const sec = n => n == null ? '' : n.toFixed(1).replace('.', ',') + ' s';
function reviewList(P) {
  const kinds = { w: 'mot', g: 'phrase', v: 'verbe', f: 'table', d: 'division' };
  return Object.entries(P.miss).filter(([k]) => validKey(k)).sort((a, b) => b[1] - a[1]).map(([k, n]) => {
    const t = k[0], r = k.slice(2);
    const right = t === 'w' ? wordById(r).w : t === 'g' ? gateById(r).say : t === 'v' ? (([v, p]) => `${v} : ${PRON[p][0] === 'je' && /^[aeiouéèêh]/i.test(VERBS[v].f[p]) ? "j'" : PRON[p][0] + ' '}${VERBS[v].f[p]}`)(r.split(':')) : t === 'f' ? `${r.replace('×', ' × ')} = ${factParts(k)[0] * factParts(k)[1]}` : `${r.replace('÷', ' ÷ ')} = ${divParts(k)[0] / divParts(k)[1]}`;
    return { kind: kinds[t], right, n };
  });
}
/* Les questions des arrêts ratées à la dernière visite */
const stopReview = P => { const seen = {}; P.stopLog.forEach(l => { seen[l.id] = l.missed; }); return Object.values(seen).flat().map(bankQ).filter(Boolean); };
function report(id) {
  const P = G.profiles[id], p = PLAYERS[id], L = [`La Descente du Rhône : bilan de ${p.name}`, when(new Date()), ''];
  if (!P) return L.concat('Pas encore de partie sur cet appareil.').join('\n');
  L.push('Étapes faites : ' + (STEPS.filter(s => P.done[s.id]).map(s => `${s.name} (${when(P.done[s.id].first)})`).join(' ; ') || 'aucune'), '');
  for (const s of STAGE_IDS) { const l = P.stageLog.filter(x => x.id === s); if (l.length) L.push(`${stepById(s).name} : ${plural(l.length, 'essai')}, ${plural(l.filter(x => x.won).length, 'victoire')}, chavirages : ${l.slice(-6).map(x => x.falls).join(', ')}`); }
  for (const s of RSTEPS) {
    const l = (s.type === 'veil' ? P.veilLog : P.stageLog).filter(x => x.id === s.id); if (!l.length) continue;
    L.push(s.type === 'veil' ? `${RIVERS[s.river].name}, la veillée : ${l.slice(-6).map(x => `${x.right}/8`).join(', ')}` : `${RIVERS[s.river].name}, ${s.name} : ${plural(l.length, 'essai')}, ${plural(l.filter(x => x.won).length, 'victoire')}, chavirages : ${l.slice(-6).map(x => x.falls).join(', ')}${P.flags.includes(s.id) ? ", drapeau d'or" : ''}`);
    if (s.type === 'veil') veilReview(l[l.length - 1]).forEach(q => L.push(`  ratée : ${q.q} ${q.a}.`));
  }
  for (const s of STOP_IDS) { const l = P.stopLog.filter(x => x.id === s); if (l.length) L.push(`${stepById(s).name} : ${l.slice(-6).map(x => `${x.right}/8`).join(', ')}`); }
  L.push('');
  for (const k in KIND) { const s = P.stats[k]; if (s) L.push(`${KIND[k]} : ${pc(s.ok, s.n)} justes sur ${s.n}, temps médian ${sec(median(s.t)) || 'inconnu'}`); }
  riverStats(P).forEach(x => L.push(`${x.name} : ${pc(x.s.ok, x.s.n)} justes sur ${x.s.n}, temps médian ${sec(median(x.s.t)) || 'inconnu'}`));
  if (Object.keys(P.played).length) L.push('', 'Temps de jeu : ' + playedDays(P).map(x => `${x.day} ${x.min}`).join(' ; '));
  L.push('', `Galets : ${P.earned} gagnés, ${P.galets} dans la bourse. Trésors : ${P.buys.map(b => goodie(b.id)[id]).join(', ') || 'aucun'}`);
  const r = reviewList(P); if (r.length) L.push('', 'À revoir :', ...r.slice(0, 25).map(x => `  ${x.right} (${x.kind}, ${x.n} fois)`));
  const sr = stopReview(P); if (sr.length) L.push('', 'Questions des arrêts à revoir :', ...sr.slice(0, 12).map(q => `  ${q.q} ${q.a}.`));
  return L.join('\n');
}
function sendReport(id) {
  const text = report(id), mail = G.email.trim();
  if (!mail && navigator.share) return navigator.share({ title: `Bilan de ${PLAYERS[id].name}`, text }).catch(() => { });
  location.href = `mailto:${encodeURIComponent(mail).replace(/%40/g, '@')}?subject=${encodeURIComponent('Bilan de ' + PLAYERS[id].name + ' : La Descente du Rhône')}&body=${encodeURIComponent(text)}`;
}
function renderParents() {
  paint(`<header class="topbar"><button class="icon" onclick="go('${G.current ? '#carte' : '#'}')" aria-label="Retour">←</button><h1>Espace parents</h1></header><div class="parents">
  <section><h2>Recevoir le bilan</h2><p><label>Votre e-mail <input id="mail" type="email" autocomplete="email" maxlength="100" value="${esc(G.email)}" onchange="G.email=this.value.trim();save();renderParents()"></label></p><p class="hint">L'adresse reste sur cet appareil. Rien ne part sans votre geste : le bouton ouvre un e-mail prêt à envoyer, ou le menu de partage si aucune adresse n'est écrite.</p></section>
  ${Object.values(PLAYERS).map(p => { const P = G.profiles[p.id]; if (!P) return `<section><h2>${p.name}</h2><p>Pas encore de partie sur cet appareil.</p></section>`;
    const r = reviewList(P), sr = stopReview(P);
    return `<section data-p="${p.id}"><h2>${p.name}</h2>${btn('Envoyer le bilan', `sendReport('${p.id}')`)}
    <h3>Le voyage</h3><div class="scroll"><table><tr><th>Étape</th><th>Faite le</th><th>Essais</th><th>Résultats</th></tr>${STEPS.filter(s => s.type !== 'end' || P.done.A).map(s => { const l = (s.type === 'stop' ? P.stopLog : P.stageLog).filter(x => x.id === s.id), run = P.runs[s.id] || P.stops[s.id]; return `<tr><td>${s.name}</td><td>${P.done[s.id] ? when(P.done[s.id].first) : ''}</td><td>${s.type === 'end' ? '' : l.length}${run ? ' (une en pause)' : ''}</td><td>${s.type === 'stop' ? l.slice(-5).map(x => `${x.right} / 8`).join(', ') : l.slice(-5).map(x => `${x.won ? 'gagnée' : 'perdue'}, ${plural(x.falls, 'chavirage')}`).join('<br>')}</td></tr>`; }).join('')}</table></div>
    ${P.morning ? `<h3>Les trois rivières</h3><div class="scroll"><table><tr><th>Étape</th><th>Faite le</th><th>Essais</th><th>Gagnées</th><th>Derniers résultats</th></tr>${RSTEPS.map(s => { const veil = s.type === 'veil', l = (veil ? P.veilLog : P.stageLog).filter(x => x.id === s.id), run = P.runs[s.id] || P.stops[s.id]; return `<tr><td>${RIVERS[s.river].name}, ${s.name}</td><td>${P.done[s.id] ? when(P.done[s.id].first) : ''}</td><td>${l.length}${run ? ' (une en pause)' : ''}</td><td>${veil ? '' : l.filter(x => x.won).length + (P.flags.includes(s.id) ? ", drapeau d'or" : '')}</td><td>${veil ? l.slice(-5).map(x => `${x.right} / 8`).join(', ') + (l.length ? veilReview(l[l.length - 1]).map(q => `<br><small>Ratée : ${esc(q.q)} <b>${esc(q.a)}</b></small>`).join('') : '') : l.slice(-5).map(x => `${x.won ? 'gagnée' : 'perdue'}, ${plural(x.falls, 'chavirage')}`).join('<br>')}</td></tr>`; }).join('')}</table></div>` : ''}
    <h3>Temps de jeu</h3><p>${playedDays(P).map(x => `${x.day} : ${x.min}`).join('<br>') || 'Rien de noté pour l\'instant.'}</p>
    <h3>Justesse et vitesse</h3><div class="scroll"><table><tr><th>Genre</th><th>Questions</th><th>Justes</th><th>Temps médian</th></tr>${Object.keys(KIND).map(k => { const s = P.stats[k] || { n: 0, ok: 0, t: [] }; return `<tr><td>${KIND[k]}</td><td>${s.n}</td><td>${pc(s.ok, s.n)}</td><td>${sec(median(s.t))}</td></tr>`; }).join('')}${STOP_IDS.filter(k => P.stats[k]).map(k => `<tr><td>${stepById(k).name}, ${stepById(k).sub}</td><td>${P.stats[k].n}</td><td>${pc(P.stats[k].ok, P.stats[k].n)}</td><td></td></tr>`).join('')}${riverStats(P).map(x => `<tr><td>${x.name}</td><td>${x.s.n}</td><td>${pc(x.s.ok, x.s.n)}</td><td>${sec(median(x.s.t))}</td></tr>`).join('')}</table></div>
    <h3>Galets</h3><p>${gal(P.earned)} gagnés, ${P.galets} dans la bourse. Trésors achetés : ${P.buys.length ? P.buys.map(b => `${goodie(b.id)[p.id]} (${when(b.d)})`).join(', ') : 'aucun'}.</p>
    <h3>À revoir</h3>${r.length ? `<ul class="rev">${r.slice(0, 40).map(x => `<li><b>${x.right}</b> <small>${x.kind}, ${x.n} fois</small></li>`).join('')}</ul>` : '<p>Rien pour l\'instant.</p>'}
    ${sr.length ? `<h3>Questions des arrêts à revoir</h3><ul class="rev">${sr.map(q => `<li>${esc(q.q)} <b>${esc(q.a)}</b></li>`).join('')}</ul>` : ''}
    <p>${btn(`Effacer la partie de ${p.name}`, `askReset('${p.id}')`, 'small alt')}</p></section>`; }).join('')}</div>`, 'page-parents');
}
function askReset(id) { overlay(`<h2>Effacer toute la partie de ${PLAYERS[id].name} ?</h2><p>Étapes, galets et trésors seront perdus. L'autre partie ne change pas.</p><div class="row">${btn('Garder la partie', 'closeOverlay()')}${btn('Tout effacer', `doReset('${id}')`, 'alt danger-btn')}</div>`); }
function doReset(id) { delete G.profiles[id]; if (G.current === id) G.current = null; save(); renderParents(); }

/* ---------- Navigation ---------- */
function go(h) { if (location.hash === h || (h === '#' && !location.hash)) route(); else location.hash = h; }
function route() {
  stopClock(); timers.forEach(clearTimeout); timers = []; if (voice) voice.pause(); U = null;
  const [page, arg] = location.hash.slice(1).split('/');
  if (page === 'parents') return renderParents();
  if (!page || !G.current || !me()) return renderWho();
  if (page === 'debut') return renderIntro();
  if (page === 'rhone') onRhone = true; else if (page === 'rivieres') onRhone = false;
  if (page === 'etape' && (STAGE_IDS.includes(arg) || RIVER_STAGE_IDS.includes(arg))) { onRhone = !riverOf(arg); return renderStageIntro(arg); }
  if (page === 'arret' && STOP_IDS.includes(arg)) { onRhone = true; return renderStop(arg); }
  if (page === 'veillee' && VEIL_IDS.includes(arg)) { onRhone = false; return renderStop(arg); }
  const pages = { lac: renderLake, 'journal-rivieres': renderRiverJournal, ponton: renderShop, journal: renderJournal, arrivee: renderEnd };
  return (pages[page] || renderHome)();
}
/* Le temps de jeu : seulement page visible, et touchée depuis moins de PLAY_IDLE secondes */
let touched = 0, ticked = performance.now();
['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { touched = performance.now(); }, true));
setInterval(() => {
  const now = performance.now(), secs = Math.min(10, (now - ticked) / 1000); ticked = now;
  if (FAST || !touched || !G.current || !me() || $app.className === 'page-parents' || !playsNow(!document.hidden, (now - touched) / 1000)) return;
  notePlay(me(), secs); save();
}, 5000);
/* L'écran s'éteint ou elle change d'application : pause, puis la même question avec un chrono neuf */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !U || !U.clock || FAST) return;
  stopClock(); U.locked = true; setCard(`<h2 class="calm">Pause</h2><p>Le mono-kayak t'attend, amarré à la rive.</p>${btn('Reprendre', U.mode === 'stage' ? 'ask()' : 'stopAsk()', 'big')}`);
});
document.addEventListener('keydown', e => {
  if (!U || U.locked || !U.view || e.ctrlKey || e.metaKey || e.altKey || el('over')) return;
  const ui = U.view.ui; let k = null;
  if (e.key === 'Enter') k = ui === 'choice' ? null : 'ok'; else if (e.key === 'Backspace') k = 'back';
  else if (ui === 'pad' ? /^[0-9]$/.test(e.key) : ui === 'type' && e.key.length === 1) k = e.key;
  else if (ui === 'choice' && /^[1-6]$/.test(e.key) && U.opts[+e.key - 1] != null) { e.preventDefault(); return choosing(+e.key - 1); }
  if (k) { e.preventDefault(); press(k); }
});
window.addEventListener('hashchange', route);
/* Les questions sont dans contenu.json : un seul exemplaire, lu au démarrage */
const VERSION = ((document.querySelector('script[src*="app.js"]') || {}).src || '').split('?')[1] || '';
const ready = fetch('contenu.json?' + VERSION).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(b => { setBank(b); route(); })
  .catch(e => { console.error(e); if (!BANK) $app.innerHTML = '<section class="who"><h1>La rivière ne répond pas.</h1><p>Vérifie la connexion, puis recharge la page.</p></section>'; });
