const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.8 · la jolly a bisogni (decisa il 10/12/2026): vede tutto quello che e' fatto nella settimana
   e propone solo gli esercizi che servono a chiuderla, anche lo stesso giorno di un'altra seduta.
   Si modifica prima di iniziare e non copre una seduta del piano. Dati sintetici, piano di fabbrica:
   settimana 40, E1 lunedi', C martedi', B mercoledi'. */
const W = 40;
const FATTE = [['02/11/2026', 'E1'], ['03/11/2026', 'C'], ['04/11/2026', 'B']];
function settimana(ora, fatte, dispo) {
  const c = carica({ now: ora });
  c.PLAN = c.buildPlan(); c.S.sess = []; c.S.log = [];
  fatte.forEach(([d, g], k) => {
    c.S.sess.push({ id: 's' + k, w: W, date: d, day: g, sede: 'Casa', mod: 'Pesi', min: 60, en: 4 });
    c.PLAN[g].ex.forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
      id: g + i + sd, w: W, date: d, day: g, ex: e.n, side: sd, band: e.b || '', load: e.L || 0,
      reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
  });
  c.S.dispo = { 40: {} };
  c.dateSettimana(W).forEach((d, i) => { c.S.dispo[40][d] = dispo[i]; });
  c.S.tempo = { 40: {} }; c.S.pianoSett = {};
  c.sheet = h => { c._scheda = h; };
  return c;
}
/* giovedi' 05/11 alle 18: la A gia' fatta oggi, venerdi'-domenica occupati */
const dopoLaA = () => settimana(new Date(2026, 10, 5, 18).getTime(), FATTE.concat([['05/11/2026', 'A']]), ['casa', 'casa', 'casa', 'casa', 'no', 'no', 'no']);
/* venerdi' 06/11: libero, la D non fatta */
const venerdi = () => settimana(new Date(2026, 10, 6, 18).getTime(), FATTE.concat([['05/11/2026', 'A']]), ['casa', 'casa', 'casa', 'casa', 'casa', 'no', 'no']);

test('jolly lo stesso giorno: vede la settimana, solo complementari e isolamento, chiude i bicipiti', () => {
  const c = dopoLaA();
  const manca = c.jollyManca(W);
  assert.deepEqual(manca.map(m => m.g), ['Bicipiti'], 'con E1, C, B e A manca solo un po\' di bicipiti');
  const fattiOggi = c.S.log.filter(r => r.date === '05/11/2026').map(r => r.ex);
  for (const t of [15, 30, 45]) for (const L of c.JOLLY_LUOGHI) {
    const l = c.jollyBisogni(t, L[1], false, W);
    assert.ok(l.length, t + "' " + L[2] + ': qualcosa da fare');
    l.forEach(x => {
      assert.notEqual(c.meta(x.n).t, 'comp', x.n + ': niente composti pesanti dopo un\'altra seduta');
      assert.ok(fattiOggi.indexOf(x.n) < 0, x.n + ' e\' gia\' stato fatto oggi');
      assert.ok(x.s >= 2 && x.s <= 4, x.n + ' ' + x.s + ' serie');
      assert.ok(x.def === undefined && x.lo > 0 && x.hi >= x.lo, x.n + ': prescrizione completa');
    });
    assert.ok(c.minutiSeduta(l) <= t * c.TOLL + 0.01, t + "' " + L[2] + ': ' + Math.round(c.minutiSeduta(l)) + "'");
    const f = c.fineSettimana(l, W);
    assert.equal(f.ok, 7, t + "' " + L[2] + ': ' + c.fineTesto(f));
  }
  /* 15' con i pesi: solo curl, nient'altro */
  const corta = c.jollyBisogni(15, 'casa', false, W);
  assert.ok(corta.every(x => c.meta(x.n).g === 'Bicipiti'), corta.map(x => x.n).join(', '));
});

test('jolly: prima i gruppi che mancano, poi le serie in piu\' fino a meta\' fascia, mai oltre', () => {
  const c = dopoLaA();
  const l = c.jollyBisogni(90, 'casa', false, W), tot = c.fattePerOggi(W);
  l.forEach(x => c.aggiungiTot(tot, x, x.s));
  Object.keys(c.TGT).forEach(g => assert.ok(tot[g] <= (c.TGT[g][0] + c.TGT[g][1]) / 2 + 2, g + ' ' + tot[g]));
  assert.equal(l.find(x => c.meta(x.n).g === 'Bicipiti').perJ, 'manca');
  assert.ok(l.filter(x => c.meta(x.n).g !== 'Bicipiti').every(x => x.perJ === 'in più'));
  /* gli esercizi in ordine: complementari, poi isolamento, poi core */
  const ord = l.map(x => c.JOLLY_TIPI[c.meta(x.n).t]);
  assert.deepEqual(ord, ord.slice().sort((a, b) => a - b));
});

test('jolly vicino a un pasto: niente esercizi a testa in giu\' o che comprimono l\'addome', () => {
  const c = dopoLaA();
  ['casa', 'corpo', 'bande'].forEach(a => c.jollyBisogni(45, a, true, W).forEach(x => assert.ok(!c.vicinoPastoNo(x.n), x.n)));
});

test('la scheda: cosa manca, effetto sulla settimana, e la seduta si modifica prima di iniziare', () => {
  const c = dopoLaA();
  c.jollyApri();
  const h = c._scheda;
  assert.match(h, /Oggi hai già fatto la A/);
  assert.match(h, /Bicipiti 9 → 10/);
  assert.match(h, /senza la jolly:<\/b> 6 su 7 · bicipiti 9 su 10/);
  assert.match(h, /Con la jolly:<\/b> 7 su 7 gruppi · piena/);
  assert.match(h, /data-a="jaltro">Mettila in un altro giorno/);
  assert.ok(!/data-a="jm"/.test(h), 'dopo una seduta non c\'e\' la seduta del piano da spostare');
  assert.ok(!/tutte fatte|undefined|NaN/.test(h));
  /* serie in piu', in meno, togli, aggiungi, ricalcola */
  const n0 = c.JS.lista.find(x => c.meta(x.n).g === 'Bicipiti').n, s0 = c.JS.lista[0].s;
  c.jollyModifica('jsp', '0'); assert.equal(c.JS.lista[0].s, s0 + 1);
  c.jollyModifica('jsm', '0'); c.jollyModifica('jsm', '0'); assert.equal(c.JS.lista[0].s, s0 - 1);
  c.jollyModifica('jsa', 'Alzate laterali');
  assert.equal(c.JS.lista.find(x => x.n === 'Alzate laterali').s, 2);
  assert.match(c._scheda, /Alzate laterali/);
  /* senza nessun esercizio per i bicipiti la settimana non chiude, e la scheda lo dice */
  while (c.JS.lista.some(x => c.meta(x.n).g === 'Bicipiti')) c.jollyModifica('jsx', String(c.JS.lista.findIndex(x => c.meta(x.n).g === 'Bicipiti')));
  assert.ok(!c.JS.lista.some(x => x.n === n0));
  assert.match(c._scheda, /Con la jolly:<\/b> 6 su 7 · bicipiti 9 su 10 · uguale/);
  c.jollyModifica('jr'); assert.ok(c.JS.lista.some(x => x.n === n0), 'Ricalcola rifà la proposta');
});

test('Inizia: seduta J con gli esercizi scelti, nessuna seduta del piano coperta', () => {
  const c = dopoLaA();
  c.render = () => {}; c.closeSheet = () => {};
  c.jollyApri(); c.jollyModifica('jsp', '0');
  const scelta = c.JS.lista.map(x => x.n + ' ' + x.s);
  c.jollyAvvia();
  assert.equal(c.S.draft.day, 'J');
  assert.ok(c.S.draft.jolly);
  assert.deepEqual(c.S.draft.ex.map(e => e.n + ' ' + e.def.s), scelta);
  assert.ok(!c.sedutaCoperta(W, 'D'), 'la D resta da fare');
  assert.equal(c.PLAN.J.name, 'Jolly · completa la settimana');
  assert.equal(c.nomeSeduta('J'), 'Jolly');
});

test('venerdi\' libero: parte da quello che manca; la seduta D del piano resta a un tocco', () => {
  const c = venerdi();
  c.jollyApri();
  assert.equal(c.JS.modo, 'bisogni');
  assert.match(c._scheda, /data-a="jm" data-v="piano"><b>Seduta D del piano<\/b>/);
  assert.ok(c.JS.lista.every(x => c.meta(x.n).g === 'Bicipiti' || x.perJ === 'in più'));
  /* dal tasto della seduta di oggi parte dalla seduta del piano */
  c.jollyApri('piano');
  assert.equal(c.JS.modo, 'piano');
  assert.match(c._scheda, /Seduta D adattata/);
  /* la seduta spostata a oggi non conta due volte */
  const sd = c.sedutaJolly(15, 'casa', 'casa', false);
  assert.equal(sd.d, 'D');
  assert.equal(c.jollyFinePiano(sd).tot.Gambe, c.fineSettimana(c.listaSeduta(sd), W).tot.Gambe);
});

test('Oggi dopo la seduta: «Completa la settimana» in vista, solo quando la settimana non si chiude da sola', () => {
  const c = dopoLaA();
  const h = c.viewOggi();
  assert.match(h, /Completa la settimana<\/div><h2 class="my4-8">Mancano bicipiti 1 serie<\/h2>/);
  assert.ok(h.indexOf('Completa la settimana') < h.indexOf('Seduta di oggi fatta'));
  assert.match(h, /data-a="jolly">Quanto tempo hai\?<\/button><button class="btn ghost" data-a="piano">Un altro giorno/);
  /* lunedi' con solo la E1 fatta e la settimana davanti: niente avviso */
  const l = settimana(new Date(2026, 10, 2, 18).getTime(), [['02/11/2026', 'E1']], ['casa', 'casa', 'casa', 'casa', 'casa', 'no', 'no']);
  assert.equal(l.jollyDaProporre(W).length, 0);
  assert.ok(!/Completa la settimana/.test(l.viewOggi()));
});

test('J e\' riservata alla jolly: non e\' una seduta del piano ne\' una lettera per sedute nuove', () => {
  const c = dopoLaA();
  assert.ok(c.giorniTutti().indexOf('J') < 0);
  assert.ok(c.giorniBase().indexOf('J') < 0);
  assert.equal(c.sedKeyOk('J'), false);
  assert.equal(c.sedKeyOk('F'), true);
  const err = c.patchControllo({ ops: [{ op: 'add', d: 'J', ex: { n: 'Hammer Curl' } }] });
  assert.match(String(err[0]), /seduta jolly/);
});
