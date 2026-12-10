const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.9 · la struttura della settimana (decisa il 10/12/2026): con 4 sedute restano A-D,
   con 2 o 3 le sedute sono total body fatte con gli stessi esercizi di A-D, ridistribuiti.
   Dati sintetici, piano di fabbrica: settimana 40 (lunedi' 02/11/2026). */
const W = 40;
const piano = (o) => { const c = carica(o); c.S.sess = []; c.S.log = []; c.PLAN = c.buildPlan(); return c; };
const serieAD = (c) => {
  const m = {};
  ['A', 'B', 'C', 'D'].forEach(d => c.PLAN[d].ex.forEach(x => { m[x.n] = (m[x.n] || 0) + (x.s || 3); }));
  return m;
};
const serieTB = (c, chiavi) => {
  const m = {};
  chiavi.forEach(d => c.PLAN[d].ex.forEach(x => { m[x.n] = (m[x.n] || 0) + (x.s || 3); }));
  return m;
};

test('total body: 2 e 3 sedute con gli stessi esercizi di A-D, nessuno perso', () => {
  const c = piano();
  const ad = serieAD(c);
  for (const [n, chiavi] of [[2, ['2A', '2B']], [3, ['3A', '3B', '3C']]]) {
    chiavi.forEach(d => {
      assert.ok(c.PLAN[d], d + ' nel piano');
      assert.equal(c.PLAN[d].tb, n);
      assert.equal(c.nomeSeduta(d), 'Total body ' + d);
      assert.ok(c.PLAN[d].da.length >= 2, d + ' prende da piu\' sedute di A-D');
      c.PLAN[d].ex.forEach(x => assert.ok(['A', 'B', 'C', 'D'].includes(x.da), x.n + ' viene da ' + x.da));
    });
    const tb = serieTB(c, chiavi);
    assert.deepEqual(Object.keys(tb).sort(), Object.keys(ad).sort(), n + ' sedute: gli stessi esercizi');
    /* le serie si sommano solo quando lo stesso esercizio non trova una seduta libera (al massimo 5) */
    Object.keys(ad).forEach(k => assert.ok(tb[k] <= ad[k] && tb[k] >= Math.min(ad[k], 5) - 0.01 || tb[k] === ad[k], k + ': ' + tb[k] + ' contro ' + ad[k]));
  }
});

test('total body: ogni gruppo diviso fra le sedute, niente doppioni dello stesso movimento', () => {
  const c = piano();
  for (const chiavi of [['2A', '2B'], ['3A', '3B', '3C']]) {
    const gruppi = {};
    chiavi.forEach(d => {
      const fam = c.PLAN[d].ex.map(x => c.tbFamiglia(x.n));
      assert.equal(new Set(fam).size, fam.length, d + ': due varianti dello stesso movimento');
      c.PLAN[d].ex.forEach(x => { const g = c.meta(x.n).g; (gruppi[g] = gruppi[g] || new Set()).add(d); });
      /* ordine: multiarticolari e complementari, poi isolamento, poi core */
      const r = c.PLAN[d].ex.map(x => c.TB_TIPI[c.meta(x.n).t] ?? 1);
      assert.deepEqual(r.slice(), r.slice().sort((a, b) => a - b), d + ': ordine ' + r.join(','));
    });
    /* i gruppi con almeno 2 esercizi in A-D lavorano in almeno 2 sedute */
    const nEx = {};
    ['A', 'B', 'C', 'D'].forEach(d => c.PLAN[d].ex.forEach(x => { const g = c.meta(x.n).g; nEx[g] = (nEx[g] || 0) + 1; }));
    Object.keys(nEx).filter(g => nEx[g] >= 2).forEach(g => assert.ok(gruppi[g].size >= 2, g + ' in una sola seduta su ' + chiavi.length));
  }
});

test('total body: le modifiche del coach su A-D entrano nelle sedute total body', () => {
  const c = carica(); c.S.sess = []; c.S.log = [];
  c.S.patches = [{ ts: '01/11/2026', nota: 'Plank piu lungo', ops: [{ op: 'set', d: 'A', n: 'Plank', lo: 45, hi: 75 }] }];
  c.PLAN = c.buildPlan();
  for (const chiavi of [['2A', '2B'], ['3A', '3B', '3C']]) {
    const p = chiavi.flatMap(d => c.PLAN[d].ex).filter(x => x.n === 'Plank' && x.da === 'A');
    assert.equal(p.length, 1);
    assert.equal(p[0].lo, 45); assert.equal(p[0].hi, 75);
  }
  /* il coach non scrive sulle total body: si ricostruiscono da A-D */
  const err = c.patchControllo({ ops: [{ op: 'set', d: '3A', n: c.PLAN['3A'].ex[0].n, lo: 5, hi: 8 }] });
  assert.match(err[0], /total body/);
  assert.match(c.patchControllo({ ops: [{ op: 'togliseduta', d: '2B' }] })[0], /total body/);
});

test('struttura: 3 sedute vuol dire 3A-3C nella settimana, senza valore restano A-D, il picco vince', () => {
  const c = piano();
  assert.deepEqual([...c.giorniSettimana(W)], ['A', 'B', 'C', 'D']);
  assert.ok(!c.giorniBase().some(d => c.PLAN[d].tb), 'le total body non sono sedute di casa normali');
  assert.ok(!c.giorniTutti().some(d => c.PLAN[d].tb), 'ne\' extra');
  c.strutturaImposta(W, 3);
  assert.equal(c.strutturaDi(W), 3);
  assert.deepEqual([...c.giorniSettimana(W)], ['3A', '3B', '3C']);
  assert.ok(c.S.cfgTs.settimane > 0, 'va sul foglio con le settimane');
  assert.deepEqual([...c.giorniSettimana(W + 1)], ['A', 'B', 'C', 'D'], 'solo la settimana scelta');
  c.strutturaImposta(W, 2);
  assert.deepEqual([...c.giorniSettimana(W)], ['2A', '2B']);
  c.S.picco = { [W]: 1 };
  assert.deepEqual([...c.giorniSettimana(W)], ['E1', 'E2']);
  delete c.S.picco[W];
  c.strutturaImposta(W, 4);
  assert.equal(c.strutturaDi(W), 0);
  assert.deepEqual([...c.giorniSettimana(W)], ['A', 'B', 'C', 'D']);
});

test('struttura: si salva e torna dal foglio con il piano della settimana', () => {
  const A = piano();
  A.strutturaImposta(W, 2);
  A.S.aerob = { w0: W, cam: { '03/11/2026': { min: 30, fc: 112, tipo: 'continua', perc: true } }, test: [] };
  const v = JSON.parse(JSON.stringify(A.CFG_GRUPPI.settimane()));
  assert.equal(v.struttura[W], 2);
  assert.equal(v.aerob.cam['03/11/2026'].min, 30);
  const B = piano();
  B.cfgApplica('settimane', v);
  assert.equal(B.strutturaDi(W), 2);
  assert.equal(B.aerobMin('03/11/2026'), 30);
  assert.equal(B.aerobW0(), W);
});

test('struttura: il generatore costruisce la settimana con le total body e copre tutti i gruppi', () => {
  const c = piano({ now: new Date(2026, 10, 2, 8).getTime() });
  c.strutturaImposta(W, 3);
  const dispo = {}, tempo = {};
  c.dateSettimana(W).forEach((d, i) => { dispo[d] = ['casa', 'no', 'casa', 'no', 'casa', 'no', 'no'][i]; tempo[d] = 75; });
  const g = c.generaSettimana(W, { dispo, tempo });
  assert.deepEqual([...g.sedute.map(s => s.d)].sort(), ['3A', '3B', '3C']);
  const b = c.bilancioDa(g);
  Object.keys(b.gruppi).forEach(k => assert.ok(b.gruppi[k].tot >= Math.ceil(b.gruppi[k].min / 3), k + ' sotto il mantenimento: ' + b.gruppi[k].tot));
});

test('generatore: con poco tempo nessun gruppo sotto il mantenimento (2 sedute da 60)', () => {
  const c = piano({ now: new Date(2026, 10, 2, 8).getTime() });
  c.strutturaImposta(W, 2);
  const dispo = {}, tempo = {};
  c.dateSettimana(W).forEach((d, i) => { dispo[d] = ['casa', 'no', 'no', 'casa', 'no', 'no', 'no'][i]; tempo[d] = 60; });
  const g = c.generaSettimana(W, { dispo, tempo });
  assert.equal(g.sedute.length, 2);
  const b = c.bilancioDa(g);
  Object.keys(b.gruppi).forEach(k => assert.ok(b.gruppi[k].tot >= Math.ceil(b.gruppi[k].min / 3) - 0.01, k + ' sotto il mantenimento: ' + b.gruppi[k].tot));
});

test('revisione: sulla total body le proposte di A-D che toccano i suoi esercizi', () => {
  const c = piano();
  const tutte = ['A', 'B', 'C', 'D'].flatMap(d => c.revProposte(d).map(x => x.id));
  ['3A', '3B', '3C'].forEach(d => {
    const nomi = c.PLAN[d].ex.map(x => x.n);
    c.revProposte(d).forEach(x => {
      assert.ok(nomi.includes(x.n), x.n + ' non e\' in ' + d);
      assert.ok(tutte.includes(x.id), x.id + ' non viene da A-D');
    });
  });
});

test('seduteSolite e minutiSoliti: dallo storico delle ultime 8 settimane', () => {
  const c = piano({ now: new Date(2026, 10, 2, 8).getTime() });
  assert.equal(c.seduteSolite(), c.giorniBase().length, 'senza storico: le sedute del piano');
  assert.equal(c.minutiSoliti(), c.TEMPO_STD);
  let k = 0;
  for (let w = W - 8; w < W; w++) {
    const n = w < W - 5 ? 4 : 3;
    for (let i = 0; i < n; i++) c.S.sess.push({ id: 'x' + (k++), w, date: '01/01/2026', day: 'A', sede: 'Casa', mod: 'Pesi', min: 75, en: 4 });
  }
  assert.equal(c.seduteSolite(), 3, '5 settimane da 3, 3 da 4');
  assert.equal(c.minutiSoliti(), c.tempoVicino(75));
});

/* ---------- pianificare la settimana nella scheda «Adatta la settimana» ---------- */
const lunedi = () => {
  const c = piano({ now: new Date(2026, 10, 2, 8).getTime() });
  c.S.dispo = {}; c.S.tempo = {}; c.S.pianoSett = {}; c.S.struttura = {};
  c.sheet = h => { c._scheda = h; };
  c.save = () => true;
  return c;
};

test('pianifica: i giorni proposti sono distanziati e rispettano i giorni occupati', () => {
  const c = lunedi();
  const d = c.dateSettimana(W);
  const g2 = [...c.strutturaGiorni(W, 2, {})];
  assert.equal(g2.length, 2);
  assert.ok(c.s2d(g2[1]) - c.s2d(g2[0]) >= 3 * 86400000, 'due sedute: almeno 3 giorni fra l\'una e l\'altra ' + g2.join(','));
  const g3 = [...c.strutturaGiorni(W, 3, {})];
  assert.equal(g3.length, 3);
  for (let i = 1; i < g3.length; i++) assert.ok(c.s2d(g3[i]) - c.s2d(g3[i - 1]) >= 2 * 86400000, 'tre sedute: mai due giorni di fila ' + g3.join(','));
  const g4 = [...c.strutturaGiorni(W, 4, {})];
  for (let i = 1; i < g4.length; i++) assert.ok(c.s2d(g4[i]) - c.s2d(g4[i - 1]) >= 2 * 86400000, 'quattro sedute in 7 giorni: lun mer ven dom ' + g4.join(','));
  /* martedi' e giovedi' occupati */
  const occ = {}; occ[d[1]] = 'no'; occ[d[3]] = 'no';
  const g = [...c.strutturaGiorni(W, 3, occ)];
  assert.ok(!g.includes(d[1]) && !g.includes(d[3]), 'niente giorni occupati: ' + g.join(','));
});

test('pianifica: a settimana nuova parte da quello che fai di solito, 3 sedute fanno 3 total body', () => {
  const c = lunedi();
  c.pianoApri();
  assert.equal(c.PS.n, 4, 'senza storico: le sedute del piano');
  assert.match(c._scheda, /Quante sedute di forza/);
  assert.equal(c.PS.sedute.length, 4);
  c.pianoStruttura(3);
  assert.deepEqual([...c.PS.sedute.map(e => e.d)].sort(), ['3A', '3B', '3C']);
  assert.equal(Object.values(c.PS.dispo).filter(v => v !== 'no').length, 3, 'tre giorni liberi, gli altri no');
  c.pianoMinuti(75);
  c.PS.sedute.forEach(e => assert.equal(e.t, 75));
  c.pianoSalva();
  assert.equal(c.strutturaDi(W), 3);
  assert.deepEqual([...c.giorniSettimana(W)], ['3A', '3B', '3C']);
  assert.deepEqual([...c.seduteDelPiano(W).map(e => e.d)].sort(), ['3A', '3B', '3C']);
  /* tornare a 4: la struttura si toglie */
  c.pianoApri();
  assert.equal(c.PS.n, 3, 'riaprendo: la struttura salvata');
  c.pianoStruttura(4); c.pianoSalva();
  assert.equal(c.strutturaDi(W), 0);
});

test('pianifica: dopo la prima seduta la struttura non si sceglie piu\'', () => {
  const c = lunedi();
  c.S.sess.push({ id: 'a', w: W, date: '02/11/2026', day: 'A', sede: 'Casa', mod: 'Pesi', min: 60, en: 4 });
  assert.equal(c.strutturaLibera(W), false);
  c.pianoApri();
  assert.equal(c.PS.n, null);
  assert.doesNotMatch(c._scheda, /Quante sedute di forza/);
  assert.equal(c.cardPianificaSettimana(W), '');
});

test('pianifica: se la settimana resta sotto il minimo, dice con quanti minuti ci arriva', () => {
  const c = lunedi();
  c.pianoApri();
  c.pianoStruttura(2); c.pianoMinuti(45);
  const st = c.statoPrevisto(W, c.PS.sedute, c.bilancioDa(c.PS.g));
  if (st !== 'piena') {
    assert.ok(!c.PS.consiglio || c.PS.consiglio.t > 45, 'il consiglio e\' un tempo piu\' lungo');
    if (c.PS.consiglio) assert.match(c._scheda, new RegExp('Usa ' + c.PS.consiglio.t));
  }
  c.pianoMinuti(90);
  assert.equal(c.statoPrevisto(W, c.PS.sedute, c.bilancioDa(c.PS.g)) === 'piena' ? c.PS.consiglio : null, null, 'settimana piena: nessun consiglio');
});

test('pianifica: in Oggi la scheda della settimana nuova solo prima di tutto', () => {
  const c = lunedi();
  assert.match(c.cardPianificaSettimana(W), /Pianifica la settimana/);
  c.S.pianoSett = { [W]: { ts: 1, da: 'app', sedute: [] } };
  assert.equal(c.cardPianificaSettimana(W), '', 'piano gia\' salvato');
});
