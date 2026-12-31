const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.23: il cursore del tempo in Oggi, il corpo che si accende in Settimana, le righe che si ripetevano */
const app = disp => {
  const c = carica(), w = c.weekOf(c.today()); c.S.dispo = { [w]: {} };
  c.dateSettimana(w).forEach((d, i) => { c.S.dispo[w][d] = (disp || ['casa', 'casa', 'no', 'casa', 'no', 'casa', 'no'])[i]; });
  c.PLAN = c.buildPlan(); return c;
};
const seduta = c => { const w = c.weekOf(c.today()); return c.ogSeduta(w, c.ogProssima(w)); };
const serie = (c, ex, n, g) => ({ id: ex + g, date: giorno(c, g || 0), w: c.weekOf(giorno(c, g || 0)), day: 'A', ex, side: '', band: '', load: 20, reps: Array(n).fill(8), rir: 2, top: false, note: '' });

test('cursore: tempi in ordine, minuti veri, la seduta del piano al suo posto', () => {
  const c = app(), o = seduta(c), t = c.ogtPrepara(o);
  assert.ok(!o.futura && t.op.length >= 2);
  t.op.forEach((x, i) => {
    if (i) assert.ok(x.min - t.op[i - 1].min >= 3, 'due tempi quasi uguali');
    if (x.piena) return;
    assert.equal(x.min, Math.round(c.minutiSeduta(c.stoApplicaLista(x.lista))), 'minuti veri, non quelli chiesti');
    assert.ok(x.lista.every(e => e.s >= 1));
  });
  assert.equal(t.op[t.base].min, o.min); assert.equal(t.i, t.base);
  assert.equal(c.ogtScelta(o.d, o.l), null, 'al suo posto vale la seduta del piano');
  assert.doesNotMatch(c.ogtHtml(o), /undefined|NaN/);
});

test('cursore: i gruppi a fine settimana sono quelli di fineSettimana, senza i gruppi a riposo', () => {
  const c = app(); c.S.riposi = [{ z: 'gomito', dal: c.today(), al: '', fine: '', da: 'utente' }]; c.PLAN = c.buildPlan();
  const o = seduta(c), r = c.gruppiFermi().length, x = c.ogtFine(o.lista, o), f = c.fineSettimana(o.lista, o.w, o.d);
  assert.ok(r > 0); assert.equal(x.n, 7 - r); assert.equal(x.ok, f.ok - r); assert.ok(x.ok >= 0 && x.ok <= x.n);
});

test('cursore: la scelta vale per quella seduta, quel luogo, e parte davvero piu\' corta', () => {
  const c = app(), o = seduta(c), t = c.ogtPrepara(o); t.i = 0;
  assert.equal(c.ogtScelta('Z', o.l), null); assert.equal(c.ogtScelta(o.d, 'altrove'), null);
  const l = c.ogtScelta(o.d, o.l); assert.ok(l);
  c.startSession(o.d, false, false, o.l, l); c.ogtSegna();
  assert.deepEqual([...c.S.draft.ex.map(e => e.n)], [...c.stoApplicaLista(t.op[0].lista).map(e => e.n)]);
  assert.equal(c.S.draft.tempo, t.op[0].min);
  assert.equal(c.ogtHtml(o), '', 'con una seduta aperta il cursore non c\'e\'');
});

test('cursore: una serie salvata o un altro luogo rifanno i conti', () => {
  const c = app(), o = seduta(c), k = c.ogtPrepara(o).k; c.ogtPrepara(o).i = 0;
  c.S.log.push(serie(c, 'Rematore manubri', 4, -1));
  const t = c.ogtPrepara(seduta(c)); assert.notEqual(t.k, k); assert.equal(t.i, t.base);
});

test('corpo: spento a zero, pieno al minimo, mai oltre', () => {
  const c = app();
  assert.ok(c.corpoLuce(0, 10) < 0.2); assert.ok(c.corpoLuce(5, 10) > c.corpoLuce(2, 10));
  assert.equal(c.corpoLuce(10, 10), c.corpoLuce(30, 10)); assert.ok(c.corpoLuce(30, 10) <= 1); assert.ok(c.corpoLuce(0, 0) < 0.2);
});

test('corpo: le serie sono quelle del bilancio, il tocco apre il gruppo, a riposo nessun minimo', () => {
  const c = app(), w = c.weekOf(c.today()); c.S.log = [serie(c, 'Floor Press manubri', 5, 0)];
  const st = c.corpoStato(w), v = c.serieGiaFatte(w);
  Object.keys(st).forEach(g => assert.ok(Math.abs(st[g].v - (v[g] || 0)) < 0.01, g));
  c.CORPO.g = 'Petto'; const h = c.corpoCard(w);
  assert.match(h, /aria-pressed="true" class="[^"]* on"><span>Petto/); assert.match(h, /<b>Petto<\/b>/);
  assert.equal((h.match(/<button data-a="corpog"/g) || []).length, 7); assert.doesNotMatch(h, /undefined|NaN/);
  c.S.riposi = [{ z: 'gomito', dal: c.today(), al: '', fine: '', da: 'utente' }]; c.PLAN = c.buildPlan();
  const g = c.gruppiFermi()[0]; c.CORPO.g = g;
  assert.match(c.corpoCard(w), /nessun minimo da raggiungere/);
});

test('corpo: dopo la seduta si accendono solo i gruppi allenati, e una volta sola', () => {
  const c = app(), w = c.weekOf(c.today()); c.S.log = [serie(c, 'Floor Press manubri', 4, 0)];
  c.corpoAccendi(c.today());
  assert.ok(c.CORPO.acc.Petto && !c.CORPO.acc.Gambe);
  assert.match(c.corpoCard(w), /mz acc/); assert.match(c.corpoCard(w), /Appena allenati: .*petto/);
  c.vaiA('oggi'); assert.equal(c.CORPO.acc, null); assert.doesNotMatch(c.corpoCard(w), /mz acc/);
});

test('consiglio: quello di stamattina sempre, quello fisso non torna ogni giorno', () => {
  const c = carica(); let k = { id: 'x', tipo: 'kpi' }; c.consiglioOggi = () => k;
  const T = c.today(); let oggi = T; c.today = () => oggi;
  assert.ok(c.consInVista()); assert.ok(c.consInVista(), 'resta per tutto il giorno');
  oggi = giorno(c, 1); const dom = oggi; assert.equal(c.consInVista(), null);
  k = { id: 'y', tipo: 'oggi' }; assert.ok(c.consInVista(), 'nasce da un segnale di oggi');
  k = { id: 'x', tipo: 'kpi' }; oggi = c.d2s(new Date(c.s2d(T).getTime() + 8 * 86400000)); assert.ok(c.consInVista(), 'dopo una settimana torna');
});

test('Progressi › Muscoli parte dalla settimana scorsa: quella in corso sta in Settimana', () => {
  const c = app(); c.PROG_ALL = 'mus';
  assert.equal(c.PROG_OFF, 1); assert.match(c.cardGruppi(), /Nessuna serie registrata/);
  c.S.log = [serie(c, 'Floor Press manubri', 4, -7)];
  assert.match(c.cardGruppi(), /conclusa/); assert.doesNotMatch(c.cardGruppi(), />Questa</);
});
