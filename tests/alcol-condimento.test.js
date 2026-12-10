const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

const voce = (n, p, c, g) => ({ n, p, c, g, q: 1 });
function pasto(ctx, n, mk, voci) {
  const date = giorno(ctx, n), g = ctx.cibDay(date);
  g[mk] = voci;
  ctx.cibScrivi(g, date);
  return date;
}

test('alcol: il mattino lo mette nel fuori pasto della sera prima, con le sue calorie', () => {
  const ctx = carica();
  const ieri = pasto(ctx, -1, 'cen', [voce('Pizza margherita', 30, 99, 27)]);
  const k0 = ctx.kcalGiorno(ctx.benOn(ieri));
  assert.equal(ctx.alcSegna(ctx.today(), { vino: 2, birra: 1 }), true);
  const g = ctx.cibDay(ieri), alc = g.ex.filter(v => v.alm);
  assert.deepEqual(alc.map(v => v.n + ' ×' + v.q), ['Vino ×2', 'Birra ×1']);
  const b = ctx.benOn(ieri);
  assert.ok(Math.abs(b.cibA - (2 * 11.9 + 12.2)) <= 1, 'alcol ' + b.cibA);
  assert.ok(ctx.kcalGiorno(b) - k0 >= 2 * 85 + 130, 'più ' + (ctx.kcalGiorno(b) - k0) + ' kcal');
  /* salvare di nuovo il mattino riscrive, non somma */
  assert.equal(ctx.alcSegna(ctx.today(), { vino: 2, birra: 1 }), false);
  ctx.alcSegna(ctx.today(), { vino: 3 });
  assert.deepEqual(ctx.cibDay(ieri).ex.filter(v => v.alm).map(v => v.n + ' ×' + v.q), ['Vino ×3']);
  assert.equal(ctx.alcConteggi(ctx.today()).vino, 3);
  /* «No» toglie le voci del mattino; la cena resta */
  ctx.alcSegna(ctx.today(), { vino: 0 });
  assert.equal(ctx.cibDay(ieri).ex.length, 0);
  assert.equal(ctx.cibDay(ieri).cen.length, 1);
  assert.equal(ctx.benOn(ieri).cibA, 0);
});

test('alcol: se è già scritto a mano nel cibo non lo aggiunge di nuovo', () => {
  const ctx = carica();
  pasto(ctx, -1, 'cen', [Object.assign(voce('Vino', 0.1, 0.6, 0), { a: 11.9 })]);
  assert.equal(ctx.alcConteggi(ctx.today()).manuale, 12);
  assert.match(ctx.alcCampo(ctx.today(), true), /non lo aggiungo di nuovo/);
  /* senza alcol a mano: i contatori, chiusi finché il mattino non dice «Sì» */
  const c2 = carica();
  const h = c2.alcCampo(c2.today(), false);
  assert.match(h, /class="alcq hide"/);
  assert.equal((h.match(/data-a="alcq"/g) || []).length, 8);
  assert.match(h, /id="alcq_vino">0</);
});

test('condimento: chiede l\'olio solo sui pasti scritti per ingredienti', () => {
  const ctx = carica();
  const g = ctx.cibVuoto();
  const manca = voci => { g.pra = voci; return ctx.cibCondManca(g, 'pra'); };
  assert.equal(manca([voce('Pasta 100g', 13, 75, 1.5), voce('Fettina di manzo', 30, 0, 4)]), true);
  assert.equal(manca([voce('Salmone', 25, 0, 13), voce('Pasta', 13, 75, 1.5)]), true);
  assert.equal(manca([voce('Insalata', 1, 3, 0)]), true);
  assert.equal(manca([voce('Pasta 100g', 13, 75, 1.5), voce("Olio extravergine d'oliva", 0, 0, 10)]), false, 'olio già segnato');
  assert.equal(manca([voce('Pasta al pomodoro', 13, 78, 9)]), false, 'piatto pronto del catalogo');
  assert.equal(manca([voce('Pasta con lenticchie rosse', 20, 80, 8)]), false, 'piatto con il suo nome');
  assert.equal(manca([voce('Petto di tacchino · AIA', 20, 1, 1), voce('Pane', 8, 50, 1)]), false, 'prodotto confezionato');
  assert.equal(manca([voce('Uovo sodo', 7, 0, 5), voce('Pane', 8, 50, 1)]), false);
  assert.equal(manca([voce('Primo in mensa', 10, 70, 10)]), false);
  g.col = [voce('Pasta', 13, 75, 1.5)];
  assert.equal(ctx.cibCondManca(g, 'col'), false, 'solo pranzo e cena');
  g.pra = [voce('Pasta', 13, 75, 1.5)]; g.cond = ['pra'];
  assert.equal(ctx.cibCondManca(g, 'pra'), false, '«va bene così» vale per quel pasto');
});

test('condimento: un tocco aggiunge 10 g d\'olio per cucchiaio, o chiude la domanda', async () => {
  const ctx = carica();
  pasto(ctx, 0, 'cen', [voce('Pasta 100g', 13, 75, 1.5), voce('Fettina di manzo', 30, 0, 4)]);
  assert.match(ctx.cardCibo(), /data-a="cibcond" data-m="cen" data-v="1"/);
  const k0 = ctx.kcalGiorno(ctx.benOn(ctx.today()));
  await ctx.cibCondimento('cen', 2);
  const olio = ctx.cibDay().cen.find(v => /Olio/.test(v.n));
  assert.equal(olio.gr, 20);
  assert.match(olio.d, /^2 cucchiai/);
  assert.equal(Math.round(ctx.kcalGiorno(ctx.benOn(ctx.today())) - k0), 180);
  assert.doesNotMatch(ctx.cardCibo(), /data-a="cibcond"/);
  pasto(ctx, 0, 'pra', [voce('Riso', 7, 78, 1)]);
  await ctx.cibCondimento('pra', 0);
  assert.deepEqual([...ctx.cibDay().cond], ['pra']);
  assert.equal(ctx.cibDay().pra.length, 1, 'nessuna voce aggiunta');
});
