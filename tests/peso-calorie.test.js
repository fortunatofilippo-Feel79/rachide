const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* una giornata di cibo: i pasti indicati, calorie divise in parti uguali */
const voce = k => ({ n: 'pasto', p: 40 * k, c: 100 * k, g: 20 * k, q: 1 });
function mangia(ctx, n, kcal, pasti) {
  pasti = pasti || ['col', 'pra', 'cen'];
  const k = kcal / (pasti.length * (40 * 4 + 100 * 4 + 20 * 9));
  const g = ctx.cibVuoto(); pasti.forEach(m => { g[m] = [voce(k)]; });
  const t = ctx.cibTot(g), date = giorno(ctx, n);
  let b = ctx.S.ben.find(x => x.date === date);
  if (!b) { b = { date, w: ctx.weekOf(date) }; ctx.S.ben.push(b); }
  Object.assign(b, { cibJ: JSON.stringify(g), cibP: Math.round(t.p), cibC: Math.round(t.c), cibG: Math.round(t.g) });
  return b;
}
/* pesate quotidiane da `giorni` giorni fa a ieri, con una pendenza in g/settimana */
function pesa(ctx, giorni, gSett, extra) {
  for (let n = giorni; n >= 1; n--) {
    const date = giorno(ctx, -n);
    let b = ctx.S.ben.find(x => x.date === date);
    if (!b) { b = { date, w: ctx.weekOf(date) }; ctx.S.ben.push(b); }
    b.peso = Math.round((75 + (giorni - n) * gSett / 7000 + ((extra && extra(n)) || 0)) * 100) / 100;
  }
}

test('calorie: contano solo le giornate complete, oggi solo quando è chiusa', () => {
  const ctx = carica();
  for (let n = 1; n <= 8; n++) mangia(ctx, -n, 2400);
  mangia(ctx, -3, 1400, ['col', 'pra']);          /* cena dimenticata */
  mangia(ctx, 0, 500, ['col']);                   /* oggi, a metà */
  let w = ctx.cibWeek();
  assert.equal(w.oggi, false, 'oggi aperto: i 7 giorni finiscono ieri');
  assert.equal(w.n, 6);
  assert.equal(w.incomplete, 1);
  assert.ok(Math.abs(w.kcal - 2400) <= 15, 'media ' + w.kcal);
  /* la vecchia media avrebbe contato oggi e la giornata senza cena */
  const kv = ctx.kpiValori().kcal;
  assert.match(kv.txt, /6 giornate complete/);
  /* chiusa la cena, oggi entra e il giorno più vecchio esce */
  mangia(ctx, 0, 2400);
  w = ctx.cibWeek();
  assert.equal(w.oggi, true);
  assert.equal(w.n, 6, 'oggi, ieri, -2, -4, -5, -6');
  assert.equal(w.incomplete, 1);
  /* un pasto segnato come saltato rende la giornata completa, se le calorie bastano */
  const b = ctx.S.ben.find(x => x.date === giorno(ctx, -3)), g = JSON.parse(b.cibJ);
  g.salta = ['cen']; b.cibJ = JSON.stringify(g);
  assert.equal(ctx.giornataCompleta(b), true);
  assert.equal(ctx.cibWeek().n, 7);
});

test('pendenza: sempre 28 giorni; i 14 giorni sono il segnale precoce', () => {
  const ctx = carica();
  pesa(ctx, 35, 200);
  const sl = ctx.weightSlope(), slb = ctx.weightSlopeBreve();
  assert.equal(sl.win, 28);
  assert.equal(slb.win, 14);
  assert.ok(Math.abs(sl.g - 200) <= 10 && Math.abs(slb.g - 200) <= 10, sl.g + ' / ' + slb.g);
  /* un fine settimana di acqua negli ultimi giorni: la breve si impenna, la 28 molto meno */
  const c2 = carica();
  pesa(c2, 35, 200, n => (n <= 4 ? 0.8 : 0));
  const a = c2.weightSlope(), b = c2.weightSlopeBreve();
  assert.ok(b.g - a.g >= 150, '14 giorni ' + b.g + ', 28 giorni ' + a.g);
  assert.match(c2.kpiValori().pendenza.txt, /in 28 giorni .* ultimi 14 giorni/);
});

test('peso di tendenza: nessun ritardo sul peso in salita, la pesata anomala conta poco, i rientri no', () => {
  /* peso in salita di 400 g a settimana: la tendenza di oggi sta sulla retta vera,
     dove una media esponenziale al 10% resterebbe circa mezzo chilo sotto */
  const ctx = carica();
  pesa(ctx, 40, 400);
  let tr = ctx.pesoTendenza();
  const vero = 75 + 39 * 400 / 7000;
  assert.ok(Math.abs(tr[tr.length - 1].kg - vero) <= 0.03, 'tendenza ' + tr[tr.length - 1].kg + ', vero ' + vero.toFixed(2));
  assert.ok(tr.every(p => (ctx.Date.now() - p.t) / 86400000 <= 43), 'per il grafico bastano le ultime 6 settimane');
  /* la mattina dopo l'alcol, +1,5 kg: la tendenza di quel giorno si muove poco */
  const c2 = carica();
  pesa(c2, 30, 0, n => (n === 10 ? 1.5 : 0));
  const g = c2.pesoTendenza().find(p => p.date === giorno(c2, -10));
  assert.ok(Math.abs(g.kg - 75) <= 0.15, 'tendenza nel giorno anomalo ' + g.kg);
  /* un rientro dopo 4 giorni fuori, +1 kg: escluso */
  const c3 = carica();
  ['-10', '-9', '-8', '-7', '-6', '-5'].forEach(n => { c3.S.ben.push({ date: giorno(c3, +n), w: 40, peso: 70 }); });
  c3.S.ben.push({ date: giorno(c3, -1), w: 40, peso: 71 });
  assert.equal(c3.weightPoints().find(p => p.date === giorno(c3, -1)).skip, true);
  assert.equal(c3.pesoTendenza().length, 6);
  assert.equal(c3.pesoTendenza().pop().kg, 70);
  /* il grafico la disegna */
  assert.match(ctx.pesoChart(ctx.weightSlope()), /class="trend"/);
});

test('fabbisogno: stessi 28 giorni per calorie e peso, e una forbice', () => {
  const ctx = carica();
  for (let n = 1; n <= 24; n++) mangia(ctx, -n, 2600);
  pesa(ctx, 24, 200);
  const r = ctx.fabReale();
  assert.equal(r.ok, true, r.why);
  assert.equal(r.plausibile, true, 'senza profilo non si giudica');
  assert.ok(Math.abs(r.tdeeLo - (2600 - 220)) <= 40, 'tutto grasso ' + r.tdeeLo);
  assert.ok(Math.abs(r.tdeeHi - (2600 - 160)) <= 40, 'metà magro ' + r.tdeeHi);
  assert.equal(r.tdee, r.tdeeLo, 'le proposte usano 7,7 kcal/g, come prima');
});

test('fabbisogno: se i dati non sono credibili niente tagli dalle calorie, decide la pendenza', () => {
  const ctx = carica();
  ctx.S.profilo = { altezza: 176, anno: 1979, sesso: 'M', lavoro: 'sed' };
  for (let n = 1; n <= 24; n++) mangia(ctx, -n, 1900);
  pesa(ctx, 24, 600);
  const r = ctx.fabReale();
  assert.equal(r.ok, true, r.why);
  assert.equal(r.plausibile, false, 'massimo ' + r.tdeeHi + ' con riposo ' + r.bmr);
  const q = ctx.fabQuadro();
  assert.equal(q.incoerente, true);
  assert.equal(q.fonte, 'formula');
  assert.ok(!q.proposte.some(x => x.tipo === 'kcal'));
  assert.match(ctx.cardFabbisogno(), /Quadro non coerente/);
  const p = ctx.cibProposta();
  assert.ok(p && p.dir === -1, 'la regola sulla sola pendenza resta attiva');
});
