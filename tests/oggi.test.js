/* 5.18 (proposta 60): Oggi in tre blocchi. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

const W = 40; /* settimana del 02/11/2026; il contesto parte da martedì 03/11 alle 10 */
function settimana(posti, now) {
  const c = carica(now ? { now } : {}); c.PLAN = c.buildPlan();
  c.S.dispo = { [W]: {} };
  c.dateSettimana(W).forEach((d, i) => { c.S.dispo[W][d] = posti[i]; });
  const g = c.generaSettimana(W);
  c.S.pianoSett = { [W]: { ts: 1, da: 'app', sedute: g.sedute.map(s => ({ data: s.data, d: s.d, l: s.l, t: s.t, ora: '18:00', agg: s.agg, ser: s.ser, via: s.via })) } };
  c.S.log = [{ date: '26/10/2026', w: 39, day: 'A', ex: 'Floor Press manubri', kg: 20, r: [8, 8], rir: 2 }];
  return c;
}
const chiusi = h => h.replace(/<details[\s\S]*?<\/details>/g, '');
const ordine = (h, l) => l.map(x => { const i = h.indexOf(x); assert.ok(i >= 0, 'manca ' + x); return i; }).every((v, i, a) => !i || a[i - 1] < v);

test('giorno di seduta: Inizia nel primo blocco, poi la giornata, poi la settimana', () => {
  const c = settimana(['no', 'casa', 'no', 'casa', 'no', 'casa', 'no']);
  const h = c.viewOggi();
  assert.ok(ordine(h, ['class="btn pri ogvia"', 'Oggi, in ordine', 'class="card og3"']));
  assert.match(h, /Quanto tempo hai\?/); assert.match(h, /id="ogtr"/); assert.match(h, /data-a="ogluogo"/);
  assert.ok(!/undefined|NaN/.test(h));
  /* a dettagli chiusi restano poche schede e la seduta non e' ripetuta nella giornata */
  assert.ok((chiusi(h).match(/class="card/g) || []).length <= 5);
  assert.ok(!/data-a="ag" data-v="seduta"/.test(h));
});

test('i dettagli tengono quello che prima era in vista', () => {
  const c = settimana(['no', 'casa', 'no', 'casa', 'no', 'casa', 'no']);
  const d = /<details class="ogdet"[\s\S]*<\/details>/.exec(c.viewOggi())[0];
  for (const x of ['class="ind3"', '<b>Esercizi</b>', 'Riscaldamento', 'class="card bilo"']) assert.ok(d.includes(x), 'manca ' + x);
});

test('giorno senza seduta: la prossima, e si puo\' anticipare', () => {
  const c = settimana(['no', 'no', 'casa', 'no', 'casa', 'no', 'no']);
  const h = c.viewOggi();
  assert.match(h, /Giorno di recupero/);
  assert.match(h, /Prossima seduta: <b>/);
  assert.match(h, /Anticipala a oggi/);
  assert.ok(!/btn pri ogvia/.test(h));
});

test('seduta fatta: la conferma e\' in testa, non in fondo', () => {
  const c = settimana(['no', 'casa', 'no', 'casa', 'no', 'casa', 'no']);
  const d = c.S.pianoSett[W].sedute[0].d;
  c.S.sess = [{ date: '03/11/2026', w: W, day: d, min: 60, en: 4 }];
  const h = c.viewOggi();
  assert.ok(ordine(h, ['Seduta di oggi fatta ✓', 'Oggi, in ordine', 'class="card og3"']));
  assert.ok(!/undefined|NaN/.test(h));
});

test('il cibo si apre sotto la sua riga e resta aperto', () => {
  const c = settimana(['no', 'casa', 'no', 'casa', 'no', 'casa', 'no']);
  assert.ok(!/class="rail"/.test(c.viewOggi()));
  c.OGGI.cibo = true;
  assert.match(c.viewOggi(), /class="ogin">[\s\S]*class="rail"/);
});

test('sicurezza: dolore di notte e giornata da gestire restano in vista, non nei dettagli', () => {
  const c = settimana(['no', 'casa', 'no', 'casa', 'no', 'casa', 'no']);
  assert.doesNotMatch(c.viewOggi(), /Dolore di notte/);
  c._PGC = null; c.dolNotteRecente = () => true;
  assert.match(chiusi(c.viewOggi()), /Dolore di notte/);
  const so = c.statoOggi;
  c.statoOggi = () => Object.assign({}, so(), { lvl: 2, parziale: false });
  assert.match(chiusi(c.viewOggi()), /Giornata da gestire/);
});

test('il check simmetria aspetta un giorno di seduta', () => {
  const c = settimana(['no', 'no', 'casa', 'no', 'casa', 'no', 'no']);
  c.simDue = () => true;
  assert.ok(!c.agendaVoci().some(x => x.k === 'sim'));
  const s = settimana(['no', 'casa', 'no', 'casa', 'no', 'casa', 'no']);
  s.simDue = () => true;
  assert.ok(s.agendaVoci().some(x => x.k === 'sim'));
});
