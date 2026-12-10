const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* La verifica promessa nella proposta del 10/12/2026: una settimana fatta come la 45
   (tre sedute fatte, oggi l'ultima con 60 minuti, poi giorni occupati, tre notti corte).
   Senza accorciare un gruppo resta sotto il minimo; con la regola vecchia (una serie in
   meno su tutto) pure; con l'accorcia del motore nuovo autorizzata la settimana chiude
   7 su 7, senza durare piu' della regola vecchia. Dati sintetici, piano di fabbrica.
   Giovedi' 05/11/2026, settimana 40. */
const W = 40, OGGI = '05/11/2026';
function settimana() {
  const c = carica({ now: new Date(2026, 10, 5, 10, 0, 0).getTime() });
  c.PLAN = c.buildPlan();
  c.S.sess = []; c.S.log = [];
  [['02/11/2026', 'E1'], ['03/11/2026', 'C'], ['04/11/2026', 'B']].forEach(([d, g], k) => {
    c.S.sess.push({ id: 's' + k, w: W, date: d, day: g, sede: 'Casa', mod: 'Pesi', min: 60, en: 4 });
    c.PLAN[g].ex.forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
      id: g + i + sd, w: W, date: d, day: g, ex: e.n, side: sd, band: e.b || '', load: e.L || 0,
      reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
  });
  c.S.dispo = { 40: {} };
  c.dateSettimana(W).forEach((d, i) => { c.S.dispo[40][d] = ['casa', 'casa', 'casa', 'casa', 'no', 'no', 'no'][i]; });
  c.S.tempo = { 40: { [OGGI]: 60 } };
  c.S.pianoSett = { 40: { ts: 1, da: 'app', sedute: [{ data: OGGI, d: 'A', l: 'casa', t: 60 }] } };
  const ben = (d, x) => Object.assign({ date: d, w: W, hrv: null, rhr: null, sonno: null, stress: null, mente: null, refl: null,
    camm: null, alc: false, peso: null, dolm: null, dolmz: '' }, x);
  c.S.ben = [ben('03/11/2026', { sonno: 6.2, stress: 2 }), ben('04/11/2026', { sonno: 6.0, stress: 2 }), ben(OGGI, { sonno: 6.3, stress: 2, hrv: 50, rhr: 55 })];
  return c;
}

test('settimana tipo 45: con l\'accorcia autorizzata chiude 7 su 7', () => {
  const c = settimana();
  const e = c.seduteDelPiano(W).find(x => x.data === OGGI);
  assert.equal(e.d, 'A');
  assert.ok(c.ultimaDellaSettimana(W), 'oggi e\' l\'ultima seduta della settimana');
  const lista = c.listaSeduta(e);
  /* senza accorciare e con la regola vecchia resta un gruppo sotto il minimo */
  const intera = c.fineSettimana(lista, W), vecchia = c.stoAccorcia(lista), fv = c.fineSettimana(vecchia, W);
  assert.equal(intera.ok, 6, c.fineTesto(intera));
  assert.ok(fv.sotto.length >= 1, c.fineTesto(fv));
  /* l'accorcia del motore nuovo */
  const acc = c.proposteOggi(lista).find(p => p.tipo === 'accorcia');
  assert.ok(acc, 'tre notti corte: l\'app propone di accorciare');
  const fc = c.fineSettimana(acc.con, W);
  assert.equal(fc.ok, 7, c.fineTesto(fc));
  assert.deepEqual(fc.sotto, []);
  /* mai piu' lunga ne' con piu' serie della regola vecchia; primo esercizio e multiarticolari interi */
  const mv = Math.round(c.minutiSeduta(vecchia)), mc = c.minutiSeduta(acc.con);
  assert.ok(mc <= mv * c.TOLL + 0.5, Math.round(mc) + ' contro ' + mv + ' (con la tolleranza delle stime)');
  assert.ok(mc <= 60, 'dentro i 60 minuti di oggi');
  assert.ok(c.serieTot(acc.con) <= c.serieTot(vecchia));
  assert.equal(acc.con[0].n, lista[0].n); assert.equal(acc.con[0].s, lista[0].s);
  lista.filter(x => c.meta(x.n).t === 'comp').forEach(x => assert.equal((acc.con.find(y => y.n === x.n) || {}).s, x.s, x.n + ' intero'));
  /* il testo dell'effetto dice cosa entra */
  assert.match(acc.effetto, /\+ \d× /);
});

test('settimana tipo 45: a parita\' di risultato vince la seduta piu\' corta', () => {
  const c = settimana();
  const lista = c.listaSeduta(c.seduteDelPiano(W).find(x => x.data === OGGI));
  const v = c.stoCorta(lista);
  /* nessun gradino di 5 minuti piu' corto da' lo stesso risultato per la settimana */
  const o = { cap: c.serieTot(c.stoAccorcia(lista)), fatte: c.fattePerOggi(W), ultima: true, luogo: 'casa' };
  for (let T = v.T - 5; T >= 15; T -= 5) {
    const x = c.accorciaBil(lista, Object.assign({ T }, o));
    assert.ok(c.cortaMeglio(c.cortaQualita(x.tot), c.cortaQualita(v.tot)) < 0, T + "' darebbe lo stesso risultato");
  }
});

test('settimana tipo 45: «Chiudi la settimana oggi» nello stesso tempo, solo se la autorizzi', () => {
  const c = settimana();
  const e = c.seduteDelPiano(W).find(x => x.data === OGGI), lista = c.listaSeduta(e);
  const ch = c.proposteOggi(lista).find(p => p.tipo === 'chiudi');
  assert.ok(ch, 'ultima seduta con un gruppo sotto: la proposta c\'e\'');
  assert.equal(c.fineSettimana(ch.con, W).ok, 7, c.fineTesto(c.fineSettimana(ch.con, W)));
  assert.ok(c.minutiSeduta(ch.con) <= 60 * c.TOLL + 0.5, 'nel tempo di oggi');
  assert.match(ch.t, /^Chiudi la settimana oggi: 7 su 7/);
  assert.match(ch.effetto, /Stesso tempo/);
  /* finche' non decidi la seduta resta quella del piano */
  assert.deepEqual(c.stoApplicaLista(lista).map(x => x.n + x.s), lista.map(x => x.n + x.s));
  c.stoDecidi('chiudi|' + OGGI, 'ok');
  const dopo = c.stoApplicaLista(lista);
  assert.deepEqual(dopo.map(x => x.n + x.s), ch.con.map(x => x.n + x.s));
  assert.ok(dopo.some(x => x.perChiudi), 'chi entra e\' segnato');
});

test('settimana gia\' a posto o non e\' l\'ultima seduta: niente «Chiudi la settimana»', () => {
  const c = settimana();
  /* venerdi' libero: oggi non e' l'ultima occasione */
  c.S.dispo[40]['06/11/2026'] = 'casa';
  const e = c.seduteDelPiano(W).find(x => x.data === OGGI);
  assert.ok(!c.proposteOggi(c.listaSeduta(e)).some(p => p.tipo === 'chiudi'));
});

test('il piano toglie un esercizio che poi la revisione sostituisce: il taglio passa al sostituto', () => {
  const c = settimana();
  const n = c.PLAN.A.ex.find(x => c.meta(x.n).t !== 'comp' && x.n !== c.PLAN.A.ex[0].n).n;
  c.S.pianoSett[40].sedute[0].via = [n];
  let lista = c.listaSeduta(c.seduteDelPiano(W).find(x => x.data === OGGI));
  assert.ok(!lista.some(x => x.n === n));
  /* la revisione sostituisce l'esercizio: il piano salvato parla ancora del vecchio */
  const alt = c.libIndice().map(x => x.n).find(x => x !== n && !c.PLAN.A.ex.some(y => y.n === x) && c.meta(x).g === c.meta(n).g);
  c.S.patches.push({ ts: OGGI, nota: 'prova', ops: [{ op: 'sostituisci', d: 'A', n, con: alt }], app: true });
  c.PLAN = c.buildPlan();
  lista = c.listaSeduta(c.seduteDelPiano(W).find(x => x.data === OGGI));
  assert.ok(!lista.some(x => x.n === alt), alt + ' prende il posto anche nel taglio');
  assert.match(c.cambiTesto(c.seduteDelPiano(W).find(x => x.data === OGGI)).join(' '), new RegExp('senza ' + alt.replace(/[()]/g, '.')));
  /* «Cambia idea»: tolta la sostituzione, il taglio torna sull'esercizio di prima */
  c.S.patches.pop(); c.PLAN = c.buildPlan();
  lista = c.listaSeduta(c.seduteDelPiano(W).find(x => x.data === OGGI));
  assert.ok(!lista.some(x => x.n === n));
});
