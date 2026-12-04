const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 4.16: bruciore della notte (mattino) e del giorno (sera); il consiglio cerca la causa
   escludendo quelle gia' a posto, con l'ora in cui vai a letto */
const MATTINA = new Date(2026, 11, 4, 8, 0, 0).getTime();
function nuovo() { const ctx = carica({ now: MATTINA }); ctx.PLAN = ctx.buildPlan(); return ctx; }
/* 20 giorni di cene alle `ora` da `kcal` circa; ieri la cena di ieri */
function storia(ctx, ieri, extraIeri) {
  for (let n = 20; n >= 1; n--) {
    const d = giorno(ctx, -n), g = ctx.cibVuoto();
    const c = n === 1 ? ieri : { ora: '18:45', p: 35, c: 80, g: 15 };
    g.cen = [{ n: 'Cena', p: c.p, c: c.c, g: c.g, q: 1, t: c.ora }];
    ctx.S.ben.push(Object.assign({ date: d, w: ctx.weekOf(d), hrv: 44, rhr: 58, sonno: 7.5, stress: 0, mente: 4, refl: 0, camm: 2, resp: true, svelta: true, alc: false,
      cibJ: JSON.stringify(g), cibP: c.p, cibC: c.c, cibG: c.g }, n === 1 ? extraIeri : {}));
  }
}
function oggi(ctx, b) { ctx.S.ben.push(Object.assign({ date: ctx.today(), w: ctx.weekOf(ctx.today()), hrv: 44, rhr: 58, sonno: 7.5, alc: false }, b || {})); }

test('cena alle 18:30 e bruciore dopo cena: non dice di cenare prima', () => {
  const ctx = nuovo();
  storia(ctx, { ora: '18:30', p: 35, c: 80, g: 15 }, { refl: 2 });
  oggi(ctx);
  const c = ctx.consiglioOggi();
  assert.equal(c.id, 'reflusso');
  assert.doesNotMatch(c.m, /Cena finita entro/);
  assert.match(c.t, /cena già in regola/);
  assert.match(c.ok, /cena di 595 kcal, nel tuo solito/);
  assert.match(c.dato, /ieri durante il giorno 2\/3/);
});

test('bruciore di notte con la cena alle 18:30 e a letto alle 22:30: l\'orario e\' escluso', () => {
  const ctx = nuovo();
  storia(ctx, { ora: '18:30', p: 35, c: 80, g: 15 });
  oggi(ctx, { refln: 2 });
  const c = ctx.consiglioOggi();
  assert.match(c.ok, /cena finita alle 18:30, 4 ore prima di dormire: l'orario va bene/);
  assert.match(c.m, /fianco sinistro/);
  assert.ok(c.fonti.includes('schuit'));
});

test('bruciore di notte dopo una cena tardi: la cena va 3 ore prima di andare a letto', () => {
  const ctx = nuovo();
  storia(ctx, { ora: '21:00', p: 35, c: 80, g: 15 });
  oggi(ctx, { refln: 3 });
  const c = ctx.consiglioOggi();
  assert.equal(c.causa, 'ora');
  assert.match(c.m, /Cena finita entro le 19:30/);
  ctx.S.orari = { letto: '00:30' };
  assert.match(ctx.consiglioOggi().ok, /l'orario va bene/, 'a letto alle 00:30 le 21:00 bastano');
});

test('cena piu\' grande del solito: la riduce spostando carboidrati al pomeriggio', () => {
  const ctx = nuovo();
  storia(ctx, { ora: '18:30', p: 45, c: 150, g: 20 }, { refl: 2 });
  oggi(ctx);
  const c = ctx.consiglioOggi();
  assert.equal(c.causa, 'grande');
  assert.match(c.t, /cena di 960 kcal, il tuo solito è 595/);
  assert.match(c.m, /spuntino del pomeriggio/);
});

test('alcol e grassi vengono prima, e le altre cause si elencano', () => {
  const ctx = nuovo();
  storia(ctx, { ora: '18:30', p: 35, c: 80, g: 40 }, { refl: 2, stress: 3 });
  oggi(ctx, { alc: true });
  /* l'alcol del mattino ha il suo consiglio, che viene prima */
  assert.equal(ctx.consiglioOggi().id, 'alcol');
  const r = ctx.reflCause(giorno(ctx, -1), false);
  assert.equal(r.cause.map(x => x.k).join(','), 'alcol,grande,grassi,stress');
});

test('il bruciore si segna in due momenti e va sul foglio', () => {
  const ctx = nuovo();
  oggi(ctx, { refln: 2, refl: 1 });
  const b = ctx.benOn(ctx.today());
  assert.equal(ctx.reflDi(b), 2);
  assert.equal(ctx.reflTxt(b), 'notte 2 · giorno 1');
  assert.equal(ctx.SYNC.benRow(b).refln, 2);
  assert.equal(ctx.reflDi({ refl: 1 }), 1, 'prima della 4.16 vale il valore unico');
  assert.equal(ctx.orari().letto, '22:30');
});

test('KPI e grafico del bruciore: il piu\' alto fra notte e giorno', () => {
  const ctx = nuovo();
  for (let n = 6; n >= 0; n--) { const d = giorno(ctx, -n); ctx.S.ben.push({ date: d, w: ctx.weekOf(d), refl: 0, refln: n % 2 ? 2 : 0 }); }
  assert.equal(ctx.mediaUltimi('reflmax', 7), 6 / 7);
});

test('3 settimane con bruciore almeno 2 giorni a settimana: parlane col medico', () => {
  const ctx = nuovo();
  storia(ctx, { ora: '18:30', p: 35, c: 80, g: 15 }, { refl: 2 });
  [2, 3, 8, 9, 15, 16].forEach(n => { ctx.benOn(giorno(ctx, -n)).refl = 2; });
  oggi(ctx);
  assert.match(ctx.consiglioOggi().m, /parlane col medico/);
});
