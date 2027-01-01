const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.0: riscaldamento nella card della seduta, cruscotto in tre livelli, una sola verita'
   fra diagnosi e revisione, Oggi per momento della giornata */
const nuovo = () => { const c = carica(); c.S.patches = []; c.PLAN = c.buildPlan(); return c; };
const riga = (c, gg, ex, load, reps, extra) => Object.assign({ id: ex + gg, w: c.weekOf(giorno(c, gg)), date: giorno(c, gg), day: 'A', ex, side: '',
  band: '', load, reps, rir: 2, top: false, note: '' }, extra || {});

test('KPI: tre risultati, le cause, il resto controlli; la forza e\' un risultato con fonte', () => {
  const c = nuovo();
  const r = c.KPI.filter(k => k.ruolo === 'risultato').map(k => k.id).sort();
  assert.equal(r.join(','), 'forza,pendenza,serie_gruppo');
  assert.ok(c.KPI.filter(k => k.ruolo === 'causa').length >= 4);
  assert.ok(c.KPI.every(k => ['risultato', 'causa', 'controllo'].includes(k.ruolo)));
  const f = c.KPI.find(k => k.id === 'forza');
  assert.ok(c.FONTI[f.fonte] && c.FONTI[f.fonte].u, 'la forza ha una fonte con link');
  const h = c.cardCruscotto();
  assert.match(h, /Risultati/); assert.match(h, /Cause/); assert.match(h, /Controlli/);
});

test('forza: legge i multiarticolari del piano e il giudizio della revisione', () => {
  const c = nuovo();
  const lp = c.liftPiano().map(x => x.n);
  assert.ok(lp.includes('Floor Press manubri') && lp.includes('Box Squat'));
  assert.ok(!lp.includes('Hammer Curl'), 'gli isolamenti non sono un risultato di forza');
  assert.equal(c.kpiValori().forza.stato, 'na', 'senza sedute non c\'e\' un giudizio');
  c.S.log = [riga(c, -12, 'Floor Press manubri', 18, [10, 10, 10, 10], { top: true }), riga(c, -8, 'Floor Press manubri', 20, [8, 8, 8, 8]), riga(c, -4, 'Floor Press manubri', 20, [9, 9, 9, 9])];
  const f = c.forzaStato();
  assert.equal(f.val.length, 1);
  assert.equal(f.su.length, 1);
  assert.equal(c.kpiValori().forza.v, 100);
});

test('stallo: dopo un salto di carico che ha fatto salire la forza non e\' stallo', () => {
  const c = nuovo();
  /* 4 settimane fa 8 kg x 10, poi tre sedute a 12 kg ferme a 8: la forza stimata e' salita */
  c.S.log = [riga(c, -28, 'Alzate laterali', 8, [10, 10, 10], { day: 'C' }),
    ...[-12, -8, -4].map(g => riga(c, g, 'Alzate laterali', 12, [8, 8, 8], { day: 'C' }))];
  const r = c.revEsercizio('Alzate laterali');
  assert.ok(r.delta >= c.REV_SALE);
  assert.notEqual(r.stato, 'stallo');
  assert.ok(!c.diagnose().some(x => x.k === 'stallo' && x.t === 'Alzate laterali'));
});

test('diagnosi e revisione dicono la stessa cosa sullo stallo, senza "scendi di 2 kg"', () => {
  const c = nuovo();
  c.S.log = [-16, -12, -8, -4].map(g => riga(c, g, 'Box Squat', 28, [8, 8, 8], { day: 'B' }));
  assert.equal(c.revEsercizio('Box Squat').stato, 'stallo');
  const d = c.diagnose().find(x => x.k === 'stallo' && x.t === 'Box Squat');
  assert.ok(d, 'la diagnosi lo vede');
  assert.match(d.m, /seduta preparata/);
  assert.doesNotMatch(d.m, /scendi di 2 kg/);
});

test('diagnosi: un segnale articolare vecchio non e\' piu\' "da guardare subito"', () => {
  const c = nuovo();
  c.S.sess = [{ id: 'x', date: giorno(c, -60), w: c.weekOf(giorno(c, -60)), day: 'A', sig: true, note: 'spalla' }];
  assert.ok(!c.diagnose().some(x => x.k === 'segnale'));
  c.S.sess.push({ id: 'y', date: giorno(c, -3), w: c.weekOf(giorno(c, -3)), day: 'A', sig: true, note: 'ginocchio' });
  assert.ok(c.diagnose().some(x => x.k === 'segnale'));
});

test('Progressi: Sintesi, Dettaglio, Tutti i dati; Corpo sta in Benessere (5.25)', () => {
  const c = nuovo();
  const t = c.progTabs([]);
  assert.match(t, /Sintesi.*Dettaglio.*Tutti i dati/);
  assert.match(c.progSotto([]), /Muscoli.*Forza.*Revisione.*Sedute/);
  assert.doesNotMatch(t, /Salute|Corpo/);
});

test('stato senza seduta: il titolo parla di recupero, non di "avanti"', () => {
  const c = nuovo();
  assert.equal(c.STO_TIT_RIPOSO.length, c.STO_TIT.length);
  const h = c.cardVerdetto(false);
  /* 5.10: senza la lettura del corpo il titolo e' «Recupero: dati parziali», sempre sul recupero */
  assert.ok(c.STO_TIT_RIPOSO.concat([c.STO_PARZ_RIPOSO]).some(t => h.includes(t)));
  assert.ok(!c.STO_TIT.concat([c.STO_PARZ]).some(t => h.includes('>' + t + '<')));
});

test('la card della seduta dice cosa prepara il riscaldamento', () => {
  const c = nuovo();
  c.S.log = [riga(c, -4, 'Floor Press manubri', 20, [10, 10, 10, 10])];
  const h = c.riscRiga('A');
  assert.match(h, /Riscaldamento \d+′/);
  assert.match(h, /blocco schiena/);
  assert.match(h, /spalle da Markour/);
  /* 5.14: l'avvicinamento e' spento di base; il coach lo riaccende */
  assert.doesNotMatch(h, /avvicinamento/);
  const c2 = carica(); c2.S.patches = [{ ts: 'x', ops: [{ op: 'riscaldamento', avvicinamento: true }] }]; c2.PLAN = c2.buildPlan();
  c2.S.log = [riga(c2, -4, 'Floor Press manubri', 20, [10, 10, 10, 10])];
  assert.match(c2.riscRiga('A'), /avvicinamento Floor Press/);
});

/* 5.0.1: i due limiti trovati dal coach */
const conPatch = (ops) => { const c = carica(); c.S.patches = [{ ts: 'x', ops }]; c.PLAN = c.buildPlan(); return c; };

test('il coach accende e spegne solo le serie di avvicinamento e tiene il riscaldamento di base', () => {
  /* 5.14: di base niente avvicinamento */
  const base = nuovo().warmDi('B').length, baseA = nuovo().warmDi('A').length;
  /* 5.14: B non ha spinte ne' tirate, quindi niente voci per le spalle; A le ha */
  assert.equal(baseA, nuovo().WARM.length);
  assert.equal(base, baseA - 2);
  const c = conPatch([{ op: 'riscaldamento', d: 'B', avvicinamento: true }]);
  const w = c.warmDi('B');
  assert.equal(w.length, base + 1);
  assert.ok(w.some(x => x.n === 'Serie di avvicinamento'));
  assert.equal(w[0].n, c.WARM[0].n, 'il blocco scoliosi resta');
  assert.equal(c.warmDi('A').length, baseA, 'le altre sedute restano senza');
  /* base:true insieme a avvicinamento:true: tutto di fabbrica, con l'avvicinamento */
  const c2 = conPatch([{ op: 'riscaldamento', d: 'B', v: [{ n: 'Cyclette', sec: 180 }] }, { op: 'riscaldamento', d: 'B', base: true, avvicinamento: true }]);
  assert.equal(c2.warmDi('B').length, base + 1);
  /* false le rispegne; base da solo torna a tutto di fabbrica */
  const c3 = conPatch([{ op: 'riscaldamento', d: 'B', avvicinamento: true }, { op: 'riscaldamento', d: 'B', avvicinamento: false }]);
  assert.equal(c3.warmDi('B').length, base);
  const c4 = conPatch([{ op: 'riscaldamento', avvicinamento: true }, { op: 'riscaldamento', base: true }]);
  assert.equal(c4.warmDi('A').length, baseA);
  assert.equal(conPatch([{ op: 'riscaldamento', avvicinamento: true }]).warmDi('D').length, nuovo().warmDi('D').length + 1, 'per tutte le sedute');
  assert.equal(String(c.previewPatch({ ops: [{ op: 'riscaldamento', d: 'B', avvicinamento: false }] })[0]),
    'Riscaldamento della seduta B: resta com\'è, senza serie di avvicinamento', 'l\'anteprima dice cosa cambia davvero');
});

test('nel riscaldamento del coach «Attivazione del giorno» prende quella per schema, salvo un testo suo', () => {
  const c = conPatch([{ op: 'riscaldamento', d: 'D', v: [{ n: 'Cyclette', sec: 180 }, { n: 'Attivazione del giorno', sec: 90 }] }]);
  const at = c.warmDi('D').find(x => x.n === 'Attivazione del giorno');
  assert.equal(at.d, c.riscAttivazione('D').d, 'per schema, non parte alta o gambe');
  assert.equal(at.sec, 90, 'i secondi del coach restano');
  const c2 = conPatch([{ op: 'riscaldamento', d: 'D', v: [{ n: 'Attivazione del giorno', d: '10 ponti' }] }]);
  assert.equal(c2.warmDi('D')[0].d, '10 ponti');
});
