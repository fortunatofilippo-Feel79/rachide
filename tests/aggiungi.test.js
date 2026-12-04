const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 4.17: aggiungere un pasto con quattro schede, preferiti e alimenti tuoi */
const PRANZO = new Date(2026, 11, 4, 13, 0, 0).getTime();
function nuovo() { const ctx = carica({ now: PRANZO }); ctx.PLAN = ctx.buildPlan(); return ctx; }
function html(ctx, f) { let out = ''; ctx.sheet = x => { out = x; }; f(); return out; }
function pranzo(ctx, n, voci) {
  const d = giorno(ctx, -n), g = ctx.cibVuoto(); g.pra = voci;
  ctx.S.ben.push({ date: d, w: ctx.weekOf(d), cibJ: JSON.stringify(g), cibP: 1, cibC: 1, cibG: 1 });
}
const POLLO = { n: 'Petto di pollo (crudo)', d: '150 g', p: 34.5, c: 0, g: 1.5, q: 1, gr: 150 };
const RISO = { n: 'Riso bianco (crudo)', d: '80 g', p: 5.4, c: 64, g: 0.3, q: 1, gr: 80 };
const OLIO = { n: "Olio extravergine d'oliva", d: '10 g', p: 0, c: 0, g: 10, q: 1, gr: 10 };

test('le parti del piatto propongono alimenti che esistono', () => {
  const ctx = nuovo();
  ctx.PIATTO.forEach(sl => sl.base.forEach(n => assert.ok(ctx.alimTrova(n), sl.n + ': ' + n)));
  ctx.PIATTO.forEach(sl => sl.cats.forEach(c => assert.ok(ctx.ALIM[c], c)));
});

test('i piatti che ripeti compaiono da soli nei frequenti, con un tocco', async () => {
  const ctx = nuovo();
  pranzo(ctx, 3, [POLLO, RISO, OLIO]);
  pranzo(ctx, 5, [RISO, POLLO, OLIO]);
  pranzo(ctx, 6, [POLLO]);
  const pf = ctx.piattiFrequenti('pra');
  assert.equal(pf.length, 1);
  assert.equal(pf[0].n, 2);
  assert.match(pf[0].k, /Olio.*Petto di pollo.*Riso/);
  const h = html(ctx, () => ctx.formAggiungi('pra', 'freq'));
  assert.match(h, /I tuoi piatti in pranzo/);
  assert.match(h, /2 volte in 90 giorni/);
  await ctx.aggPiatto('pra', pf[0].voci);
  assert.equal(ctx.cibDay().pra.length, 3);
  assert.ok(ctx.cibDay().pra.every(v => v.t), 'le voci di oggi hanno l\'ora');
});

test('senza storico si apre il catalogo, con le categorie e la ricerca', () => {
  const ctx = nuovo();
  const h = html(ctx, () => ctx.aggApri('sp'));
  assert.equal(ctx.AGG.tab, 'cat', 'nello spuntino non ci sono ricette ne\' storico');
  assert.equal(html(ctx, () => ctx.aggApri('pra')) && ctx.AGG.tab, 'freq', 'a pranzo ci sono le ricette del coach');
  assert.match(h, /Cerca fra tutti gli alimenti/);
  assert.match(h, /Crea un alimento/);
  ['Frequenti', 'Componi', 'Catalogo', 'Scrivi', 'Carne, pesce, uova', 'Piatti pronti', 'I miei', 'Del coach'].forEach(t => assert.ok(h.includes(t), t));
  assert.ok(!/undefined|NaN/.test(h));
  ctx.AGG.q = 'carbonara';
  assert.match(ctx.aggRisultati('pra'), /Pasta alla carbonara/);
  ctx.AGG.q = 'zzzz';
  assert.match(ctx.aggRisultati('pra'), /Nessun alimento con «zzzz»/);
});

test('preferiti in testa alla categoria e nei frequenti', () => {
  const ctx = nuovo();
  ctx.AGG.q = ''; ctx.AGG.cat = 'fru';
  assert.equal(ctx.aggListaCat('fru')[0], 'Mela');
  assert.equal(ctx.cibPrefCambia('Kiwi'), true);
  assert.equal(ctx.aggListaCat('fru')[0], 'Kiwi');
  assert.match(html(ctx, () => ctx.formAggiungi('sp', 'freq')), /Preferiti[^]*Kiwi/);
  assert.equal(ctx.cibPrefCambia('Kiwi'), false);
  assert.ok(ctx.S.cfgTs.alimenti > 0, 'va sul foglio');
});

test('componi il piatto: parti, grammi, totale, e si aggiunge tutto insieme', async () => {
  const ctx = nuovo();
  ctx.aggSeleziona('pro', 'Petto di pollo (crudo)');
  ctx.aggSeleziona('car', 'Riso bianco (crudo)');
  ctx.aggSeleziona('con', "Olio extravergine d'oliva");
  assert.equal(ctx.AGG.piatto.pro.gr, 150);
  const h = html(ctx, () => ctx.formAggiungi('pra', 'comp'));
  assert.match(h, /150 g/);
  assert.match(h, /Aggiungi il piatto a pranzo/);
  assert.ok(!/undefined|NaN/.test(h));
  const voci = ctx.PIATTO.map(sl => ctx.aggVoce(ctx.AGG.piatto[sl.k])).filter(Boolean);
  assert.equal(voci.length, 3);
  for (const v of voci) await ctx.cibAddVoce('pra', v);
  assert.equal(Math.round(ctx.cibTot(ctx.cibDay()).p), 40);
  /* la parte che usi di solito viene proposta per prima */
  const TONNO = { n: 'Tonno al naturale (sgocciolato)', d: '60 g', p: 15, c: 0, g: 0.6, q: 1, gr: 60 };
  pranzo(ctx, 2, [TONNO]); pranzo(ctx, 4, [TONNO]);
  assert.equal(ctx.aggOpzioni(ctx.PIATTO[0])[0], 'Tonno al naturale (sgocciolato)');
});

test('crea alimento: per 100 g o a porzione, e poi la riga scritta lo riconosce', () => {
  const ctx = nuovo();
  assert.match(ctx.alimentoSalva({ n: 'Pollo al curry di casa', cat: 'pia', p: 30, c: 15, g: 12, porz: 300, perPorz: true }).n, /curry/);
  const x = ctx.alimTrova('Pollo al curry di casa');
  assert.equal(x.p100, 10); assert.equal(x.c100, 5); assert.equal(x.g100, 4); assert.equal(x.porz, 300);
  const r = ctx.alimLeggi('pollo al curry di casa', 'cen')[0];
  assert.equal(r.voce.n, 'Pollo al curry di casa');
  assert.equal(r.fonte, 'mio');
  assert.equal(typeof ctx.alimentoSalva({ n: 'x', p: 80, c: 30, g: 10 }), 'string', 'oltre 100 g per 100 g');
  assert.equal(typeof ctx.alimentoSalva({ n: '', p: 1 }), 'string');
  /* va sul foglio e torna su un altro telefono */
  const righe = ctx.cfgRighe(false).filter(r => r.gruppo === 'alimenti');
  assert.equal(righe.length, 1);
  const altro = nuovo();
  altro.cfgAdotta(righe);
  assert.ok(altro.alimTrova('Pollo al curry di casa'));
  ctx.alimentoTogli('Pollo al curry di casa');
  assert.equal(ctx.alimTrova('Pollo al curry di casa'), null);
});

test('il pasto: aggiungere parte dal foglio organizzato, i vecchi pulsanti portano al catalogo', () => {
  const ctx = nuovo();
  const h = html(ctx, () => ctx.formPasto('pra'));
  assert.match(h, /data-a="aggapri"/);
  assert.match(h, /Codice a barre/);
  const t = html(ctx, () => ctx.formPasto('pra', 'alim'));
  assert.match(t, /Cerca fra tutti gli alimenti/);
  const c = html(ctx, () => ctx.formPasto('pra', 'prot'));
  assert.equal(ctx.AGG.cat, 'coach');
  assert.match(c, /Milk Pro High Protein/);
  assert.match(ctx.cardCibo(), /data-a="aggapri"/);
});
