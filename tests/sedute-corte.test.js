const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');
const W = 41;
const apri = () => { const c = carica({ now: new Date(2026, 10, 2, 8).getTime() }); c.S.patches = []; c.PLAN = c.buildPlan(); c.S.dispo = {}; c.S.tempo = {}; c.S.pianoSett = {}; c.S.struttura = {}; c.sheet = h => { c._h = h; }; c.save = () => true; return c; };
const sotto = c => Object.keys(c.TGT).filter(g => (c.PS.g.tot[g] || 0) < c.TGT[g][0] - 0.01);

test('5 sedute corte: 30′ nei giorni pieni, 45′ sabato e domenica, tutti i gruppi al minimo e due giorni di riposo', () => {
  const c = apri(), w = c.weekOf(c.today()); c.pianoApri(); c.pianoStruttura(5);
  assert.equal(c.PS.sedute.length, 5); assert.equal(c.PS.tmin, 'misto');
  c.PS.sedute.forEach(e => { assert.equal(e.t, c.strutturaLibero(e.data) ? 45 : 30); assert.ok(e.min <= e.t * c.TOLL + 0.5, e.d + ' ' + e.min); });
  assert.equal(c.PS.sedute.filter(e => e.t === 45).length, 2);
  assert.deepEqual(sotto(c), []);
  c.pianoSalva(); assert.equal(c.strutturaDi(w), 5);
  assert.equal([...c.giorniSettimana(w)].join(), '5A,5B,5C,5D,5E');
  assert.equal(c.strutturaUltima(w + 1), 5, 'la settimana dopo riparte da li\'');
});

test('6 sedute: sempre un giorno di riposo', () => {
  const c = apri(); c.pianoApri(); c.pianoStruttura(6);
  assert.equal(c.PS.sedute.length, 6); assert.deepEqual(sotto(c), []);
  assert.equal(Object.values(c.PS.dispo).filter(v => v === 'no').length, 1);
});

test('5 da 30′ non bastano: il consiglio allunga una seduta sola, e funziona', () => {
  const c = apri(); c.pianoApri(); c.pianoStruttura(5); c.pianoMinuti(30);
  assert.ok(sotto(c).length); const k = c.PS.consiglio; assert.ok(k && k.data); assert.match(c._h, /data-date=/);
  c.pianoMinuti(k.t, k.data); assert.deepEqual(sotto(c), []);
  assert.equal(c.PS.sedute.filter(e => e.t > 30).length, 1);
});

test('tornando a 4 sedute i minuti tornano i soliti', () => {
  const c = apri(); c.pianoApri(); c.pianoStruttura(5); c.pianoStruttura(4);
  assert.equal(c.PS.tmin, c.minutiSoliti()); assert.equal(c.PS.sedute.length, 4);
});
