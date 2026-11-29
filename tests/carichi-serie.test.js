/* Proposta 38 (29/11/2026): un carico per ogni serie e progressione per serie (regola 78). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

function riga(ctx, id, gg, ex, load, reps, extra) {
  return Object.assign({ id, w: ctx.weekOf(giorno(ctx, gg)), date: giorno(ctx, gg), day: 'D', ex, side: '', band: '',
    load, reps, rir: 1, top: false, note: '' }, extra || {});
}
function defDi(ctx, g, nome) {
  ctx.PLAN = ctx.buildPlan();
  return ctx.PLAN[g].ex.find(e => e.n === nome);
}

test('salto oltre il 10%: sale prima una serie sola (regola 78)', () => {
  const ctx = carica();
  ctx.S.log = [
    riga(ctx, 'a', -10, 'Curl bicipiti manubri', 8, [10, 10, 10], { top: true }),
    riga(ctx, 'b', -3, 'Curl bicipiti manubri', 8, [10, 10, 10], { top: true })
  ];
  const r = ctx.readiness(defDi(ctx, 'D', 'Curl bicipiti manubri'));
  assert.equal(r.ready, true);
  assert.equal(r.next, 10);
  assert.deepEqual({ ...r.serie }, { alto: 10, base: 8, k: 1 });
  assert.match(r.why, /regola 78/);
  assert.doesNotMatch(r.why, /spalla/, 'la spalla non e\' piu\' un vincolo');
});

test('salto entro il 10%: la salita resta su tutte le serie', () => {
  const ctx = carica();
  ctx.S.log = [
    riga(ctx, 'a', -10, 'Box Squat', 28, [10, 10, 10], { top: true, day: 'B' }),
    riga(ctx, 'b', -3, 'Box Squat', 28, [10, 10, 10], { top: true, day: 'B' })
  ];
  const r = ctx.readiness(defDi(ctx, 'B', 'Box Squat'));
  assert.equal(r.next, 30);
  assert.equal(r.serie, undefined);
});

test('progressione per serie: una serie alta in piu\' dopo 2 sedute al minimo del range', () => {
  const ctx = carica();
  const def = defDi(ctx, 'D', 'Curl bicipiti manubri');   /* 3 serie, range 10 */
  ctx.S.log = [riga(ctx, 'a', -6, 'Curl bicipiti manubri', 10, [10, 11, 11], { carichi: [10, 8, 8] })];
  let p = ctx.pianoSerie(def);
  assert.deepEqual({ alto: p.alto, base: p.base, k: p.k, sale: p.sale }, { alto: 10, base: 8, k: 1, sale: false });
  const r = ctx.readiness(def);
  assert.equal(r.ready, false, 'una progressione per serie in corso non e\' una nuova salita');
  assert.ok(r.serie);

  ctx.S.log.push(riga(ctx, 'b', -2, 'Curl bicipiti manubri', 10, [10, 12, 11], { carichi: [10, 8, 8] }));
  p = ctx.pianoSerie(def);
  assert.equal(p.k, 2);
  assert.equal(p.sale, true);
});

test('progressione per serie: sotto il minimo del range il numero di serie alte resta', () => {
  const ctx = carica();
  const def = defDi(ctx, 'D', 'Curl bicipiti manubri');
  ctx.S.log = [
    riga(ctx, 'a', -6, 'Curl bicipiti manubri', 10, [9, 11, 11], { carichi: [10, 8, 8] }),
    riga(ctx, 'b', -2, 'Curl bicipiti manubri', 10, [10, 12, 11], { carichi: [10, 8, 8] })
  ];
  assert.equal(ctx.pianoSerie(def).k, 1);
});

test('con tutte le serie al carico alto torna la regola 1', () => {
  const ctx = carica();
  const def = defDi(ctx, 'D', 'Curl bicipiti manubri');
  ctx.S.log = [
    riga(ctx, 'a', -6, 'Curl bicipiti manubri', 10, [10, 10, 12], { carichi: [10, 10, 8] }),
    riga(ctx, 'b', -2, 'Curl bicipiti manubri', 10, [10, 10, 12], { carichi: [10, 10, 8] })
  ];
  const p = ctx.pianoSerie(def);
  assert.equal(p.tutte, true);
  assert.equal(p.alto, 10);
});

test('la seduta parte col carico alto e sa quando scendere', () => {
  const ctx = carica();
  ctx.S.log = [riga(ctx, 'a', -3, 'Curl bicipiti manubri', 10, [10, 11, 11], { carichi: [10, 8, 8] })];
  ctx.PLAN = ctx.buildPlan();
  ctx.startSession('D');
  const e = ctx.S.draft.ex.find(x => x.n === 'Curl bicipiti manubri');
  assert.equal(e.load, 10);
  assert.deepEqual({ alto: e.piano.alto, base: e.piano.base, k: e.piano.k }, { alto: 10, base: 8, k: 1 });
});

test('volume, tonnellaggio e forza stimata dai carichi di ogni serie', () => {
  const ctx = carica();
  const r = riga(ctx, 'a', -1, 'Curl bicipiti manubri', 10, [10, 12, 12], { carichi: [10, 8, 8] });
  assert.equal(ctx.volumeRiga(r), 10 * 10 + 8 * 12 + 8 * 12);
  assert.equal(ctx.caricoRiga(r).kg, 292);
  assert.equal(ctx.caricoMisto(r), true);
  const uguali = riga(ctx, 'b', -1, 'Curl bicipiti manubri', 8, [12, 12]);
  assert.deepEqual([...ctx.carichiDi(uguali)], [8, 8]);
  assert.equal(ctx.caricoMisto(uguali), false);
  ctx.S.log = [r];
  const s = ctx.e1rmStoria('Curl bicipiti manubri');
  /* la serie migliore: 10 kg x 10 = 13,33; 8 kg x 12 = 11,2 */
  assert.ok(Math.abs(s[0].y - 10 * (1 + 10 / 30)) < 1e-9);
});

test('foglio: la colonna carichi va e torna', () => {
  const ctx = carica();
  ctx.S.log = [riga(ctx, 'a', -1, 'Curl bicipiti manubri', 10, [10, 12, 12], { carichi: [10, 8, 8] }),
               riga(ctx, 'b', -1, 'Box Squat', 30, [10, 10, 10])];
  ctx.PLAN = ctx.buildPlan();
  const p = ctx.SYNC.payloadAll().log;
  assert.equal(p[0].carichi, '10|8|8');
  assert.equal(p[0].vol, 292);
  assert.equal(p[1].carichi, '');
  assert.equal(p[1].vol, 900);
});
