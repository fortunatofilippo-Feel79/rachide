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

test('Progressi: quattro schede, Salute torna in Corpo', () => {
  const c = nuovo();
  const t = c.progTabs([]);
  assert.match(t, /Settimana/); assert.match(t, /Forza/); assert.match(t, /Revisione/); assert.match(t, /KPI/);
  assert.doesNotMatch(t, /Salute/);
});

test('stato senza seduta: il titolo parla di recupero, non di "avanti"', () => {
  const c = nuovo();
  assert.equal(c.STO_TIT_RIPOSO.length, c.STO_TIT.length);
  const h = c.cardStato([], false);
  assert.ok(c.STO_TIT_RIPOSO.some(t => h.includes(t)));
  assert.ok(!c.STO_TIT.some(t => h.includes('>' + t + '<')));
});

test('la card della seduta dice cosa prepara il riscaldamento', () => {
  const c = nuovo();
  c.S.log = [riga(c, -4, 'Floor Press manubri', 20, [10, 10, 10, 10])];
  const h = c.riscRiga('A');
  assert.match(h, /Riscaldamento \d+′/);
  assert.match(h, /blocco scoliosi/);
  assert.match(h, /avvicinamento Floor Press/);
});
