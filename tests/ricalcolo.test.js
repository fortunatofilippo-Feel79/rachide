const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.3 (proposte 51-53, decise il 10/12/2026): la settimana si ricalcola da sola nei giorni
   dopo oggi, con regole di stabilita' e Annulla; l'accorcia sceglie le serie guardando la
   settimana; lo scambio fra gruppi solo nell'ultima seduta, mai dai multiarticolari, con
   4 serie di margine. 03/11/2026 e' martedi', settimana 40. */
const W = 40;
function fattaA(c) {
  c.S.sess = [{ id: 's', w: W, date: '02/11/2026', day: 'A', sede: 'Casa', mod: 'Pesi', min: 60, en: 4 }];
  c.S.log = [];
  c.PLAN.A.ex.forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
    id: 'l' + i + sd, w: W, date: '02/11/2026', day: 'A', ex: e.n, side: sd, band: e.b || '', load: e.L || 0,
    reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
}
const ben = (c, gg, x) => Object.assign({ date: giorno(c, gg), w: c.weekOf(giorno(c, gg)), hrv: null, rhr: null, sonno: null,
  stress: null, mente: null, refl: null, camm: null, alc: false, peso: null, dolm: null, dolmz: '' }, x);
/* lunedi' A fatta, oggi B, sabato C con 90 minuti; tre notti corte: l'app propone di accorciare */
function settimana(tSab) {
  const c = carica(); c.PLAN = c.buildPlan(); fattaA(c);
  c.S.dispo = { 40: {} };
  c.dateSettimana(W).forEach((d, i) => { c.S.dispo[40][d] = ['casa', 'casa', 'no', 'no', 'no', 'casa', 'no'][i]; });
  c.S.tempo = { 40: { '03/11/2026': 60, '07/11/2026': tSab || 90 } };
  const g = c.generaSettimana(W);
  c.S.pianoSett = { 40: { ts: 1, da: 'app', sedute: g.sedute.map(s => ({ data: s.data, d: s.d, l: s.l, t: s.t, agg: s.agg, ser: s.ser, via: s.via })) } };
  c.S.ben = [ben(c, -2, { sonno: 6.2, stress: 2 }), ben(c, -1, { sonno: 6.0, stress: 2 }), ben(c, 0, { sonno: 6.3, stress: 2, hrv: 50, rhr: 55 })];
  return c;
}
const sabato = c => { const e = c.seduteDelPiano(W).find(x => x.data === '07/11/2026'); return c.listaSeduta(e).map(x => x.s + 'x ' + x.n).join(' · '); };
const oggiPiano = c => JSON.stringify(c.pianoSett(W).sedute.find(e => e.data === '03/11/2026'));

test('dopo il sì all\'accorcia i giorni dopo si riadattano, oggi no; Annulla rimette il piano e per oggi basta', () => {
  const c = settimana();
  const l0 = c.listaOggiPrevista(W);
  assert.match(c.fineTesto(c.fineSettimana(l0, W)), /7 su 7 gruppi · piena/);
  assert.equal(c.ultimaDellaSettimana(W), false, 'sabato c\'e\' ancora una seduta');
  const acc = c.proposteOggi(l0).find(p => p.tipo === 'accorcia');
  assert.ok(acc, 'manca la proposta di accorciare');
  assert.match(acc.effetto, /multiarticolari restano interi/);
  const prima = sabato(c), oggi0 = oggiPiano(c);
  c.stoDecidi(acc.id, 'ok');
  assert.ok(c.fineSettimana(c.listaOggiPrevista(W), W).sotto.length > 0, 'la seduta corta lascia un buco');
  const r = c.settimanaRiadatta('decisione');
  assert.ok(r, 'la settimana si riadatta');
  assert.match(r.testo, /sab 07\/11/);
  assert.notEqual(sabato(c), prima);
  assert.equal(oggiPiano(c), oggi0, 'la seduta di oggi cambia solo con le tue decisioni');
  assert.match(c.fineTesto(c.fineSettimana(c.listaOggiPrevista(W), W)), /7 su 7 gruppi · piena/);
  assert.match(c.rigaRicalcolo(), /Annulla/);
  /* Annulla: il piano torna com'era e oggi non si ricalcola piu' */
  assert.equal(c.pianoAnnulla(), true);
  assert.equal(sabato(c), prima);
  assert.equal(c.rigaRicalcolo(), '');
  assert.equal(c.settimanaRiadatta('decisione'), null);
});

test('stabilita\': senza novita\' il piano non cambia, e il ricalcolo del mattino gira una volta sola', () => {
  const c = settimana();
  const prima = JSON.stringify(c.pianoSett(W).sedute);
  assert.equal(c.settimanaRiadatta('mattino'), null);
  assert.equal(JSON.stringify(c.pianoSett(W).sedute), prima);
  assert.equal(c.ricalcoloDelGiorno(), null);
  assert.equal(c.S.ricalcGiorno, c.today());
  /* anche con un buco, il secondo ricalcolo del giorno non riparte */
  const acc = c.proposteOggi(c.listaOggiPrevista(W)).find(p => p.tipo === 'accorcia');
  c.stoDecidi(acc.id, 'ok');
  assert.equal(c.ricalcoloDelGiorno(), null);
});

test('un sabato pieno non si stravolge: se nessun gruppo ha 4 serie di margine il buco resta', () => {
  const c = settimana(45);
  const acc = c.proposteOggi(c.listaOggiPrevista(W)).find(p => p.tipo === 'accorcia');
  c.stoDecidi(acc.id, 'ok');
  const prima = sabato(c);
  c.settimanaRiadatta('decisione');
  const f = c.fineSettimana(c.listaOggiPrevista(W), W);
  assert.equal(f.mant.length, 0, 'mai sotto il mantenimento');
  if (sabato(c) === prima) assert.ok(f.sotto.length > 0);
});

test('accorcia: primo esercizio e multiarticolari interi, mai piu\' serie della regola vecchia, nel tempo', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  const lista = c.PLAN.A.ex.map(e => Object.assign({}, e));
  const vecchia = c.stoAccorcia(lista), cap = c.serieTot(vecchia);
  const fatte = { Petto: 9, Dorso: 11.5, Spalle: 10.5, Bicipiti: 5.5, Tricipiti: 8.5, Gambe: 10, Core: 5 };
  for (const T of [30, 45, 50]) {
    const v = c.accorciaBil(lista, { T, cap, fatte, ultima: true, luogo: 'casa' });
    assert.ok(v.serie <= cap, T + ': ' + v.serie + ' serie contro ' + cap);
    assert.equal(v.lista[0].n, lista[0].n); assert.equal(v.lista[0].s, lista[0].s, 'primo intero');
    lista.filter(x => c.meta(x.n).t === 'comp').forEach(x => assert.equal(v.lista.find(y => y.n === x.n).s, x.s, x.n + ' intero'));
    v.lista.forEach(x => assert.ok(x.s >= 2, x.n + ' almeno 2 serie'));
  }
  /* ultima seduta con tempo: entra un esercizio per il gruppo che manca e la settimana chiude */
  const v = c.accorciaBil(lista, { T: 55, cap, fatte, ultima: true, luogo: 'casa' });
  assert.ok(v.min <= 55 * c.TOLL + 0.5);
  assert.ok(v.cambi.some(x => x.tipo === 'nuovo' || x.tipo === 'piu'), c.accorciaTesto(v.cambi));
  const tv = Object.assign({}, fatte); vecchia.forEach(x => c.aggiungiTot(tv, x, x.s));
  const buco = t => Object.keys(c.TGT).reduce((a, g) => a + Math.max(0, c.TGT[g][0] - (t[g] || 0)), 0);
  assert.ok(buco(v.tot) < buco(tv), buco(v.tot) + ' contro ' + buco(tv));
  /* non e' l'ultima seduta: niente esercizi nuovi */
  const n = c.accorciaBil(lista, { T: 55, cap, fatte, ultima: false, luogo: 'casa' });
  assert.ok(!n.cambi.some(x => x.tipo === 'nuovo' || x.tipo === 'piu'));
});

test('scambio fra gruppi: solo nell\'ultima seduta, mai dai multiarticolari, donatore con 4 serie di margine', () => {
  const c = carica(); c.PLAN = c.buildPlan(); fattaA(c);
  const casi = [
    ['casa', 'casa', 'no', 'no', 'casa', 'no', 'no'],
    ['casa', 'fuori', 'no', 'casa', 'no', 'fuori0', 'no'],
    ['casa', 'no', 'no', 'no', 'casa', 'no', 'no'],
    /* 5.9: con il mantenimento protetto il generatore sceglie sedute che non chiedono scambi
       nei tre casi sopra; questi due li chiedono ancora (B mercoledi', l'ultima venerdi') */
    ['casa', 'no', 'casa', 'no', 'casa', 'no', 'no'],
    ['casa', 'fuori', 'no', 'no', 'no', 'no', 'no']
  ];
  let scambi = 0;
  for (const posti of casi) {
    const dispo = {}; c.dateSettimana(W).forEach((d, i) => { dispo[d] = posti[i]; });
    const g = c.generaSettimana(W, { dispo, tempo: {} });
    const b = c.bilancioDa(g);
    g.sedute.forEach((s, i) => {
      const spazio = (s.cambi || []).filter(x => /fare spazio/.test(x.perche || ''));
      if (i < g.sedute.length - 1) assert.equal(spazio.length, 0, s.data + ': scambio fuori dall\'ultima seduta');
      spazio.forEach(x => {
        assert.notEqual(c.meta(x.n).t, 'comp', x.n + ' e\' un multiarticolare');
        const gx = c.meta(x.n).g, r = b.gruppi[gx];
        const rotto = Object.values(b.gruppi).some(q => q.tot < Math.ceil(q.min / 3));
        assert.ok(r.tot >= r.min - 0.01, gx + ' sotto il minimo dopo lo scambio');
        if (!rotto) assert.ok(r.tot >= r.min + 3, gx + ' ' + r.tot + ': senza margine');
        scambi++;
      });
    });
  }
  assert.ok(scambi > 0, 'nessuno scambio nei casi: il test non prova niente');
});

test('revisione: Cambia idea toglie la modifica finche\' la seduta non parte', () => {
  const c = carica(); c.S.patches = []; c.PLAN = c.buildPlan();
  const riga = (gg, ex, load, reps) => ({ id: ex + gg, w: c.weekOf(giorno(c, gg)), date: giorno(c, gg), day: 'B', ex, side: '', band: '', load, reps, rir: 2, top: false, note: '' });
  c.S.log = [-16, -12, -8, -4].map(g => riga(g, 'Box Squat', 28, [8, 8, 8]));
  const s = c.revProposte('B').find(x => x.tipo === 'sost');
  assert.equal(c.revApplica('B', [s.id]), 1);
  assert.equal(c.S.patches[c.S.patches.length - 1].rev, s.id);
  assert.deepEqual(c.revDecOggi('B'), [s.id]);
  assert.ok(c.PLAN.B.ex.some(x => x.n === s.ops[0].con));
  assert.equal(c.revCambia(s.id), 'ok');
  assert.equal(c.S.patches.length, 0);
  assert.ok(!c.PLAN.B.ex.some(x => x.n === s.ops[0].con), 'torna l\'esercizio di prima');
  assert.ok(c.revProposte('B').some(x => x.id === s.id), 'la proposta torna da decidere');
  /* seduta partita: non si cambia piu' */
  c.revApplica('B', [s.id]);
  c.S.draft = { day: 'B' };
  assert.match(c.revCambia(s.id), /già partita/);
  assert.equal(c.S.patches.length, 1);
});
