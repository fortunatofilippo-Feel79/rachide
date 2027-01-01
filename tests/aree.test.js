const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.25: un riepilogo e tre aree. Dati inventati. */
const app = () => { const c = carica(); c.PLAN = c.buildPlan(); return c; };
function giornate(c, n, q) {
  const t = c.cibTarget(); c.S.ben = [];
  for (let i = 1; i <= n; i++) { const d = giorno(c, -i); c.S.ben.push({ date: d, w: c.weekOf(d), cibJ: 'x', cibP: t.p * q[0], cibC: t.c * q[1], cibG: t.g * q[2] }); }
  c.cibDay = () => ({ col: [1], sm: [], pra: [1], sp: [], cen: [1], ex: [], salta: [] }); c.cibStimato = () => false; c.cibTot = () => ({ p: 0, c: 0, g: 0, a: 0 });
}

test('ogni vista appartiene a un\'area, e la barra la accende', () => {
  const c = app();
  const di = { oggi: 'oggi', es: 'alle', prog: 'alle', lib: 'alle', cibo: 'alim', bene: 'bene' };
  for (const v in di) assert.equal(c.areaDi(v), di[v], v);
  let nav = ''; c.document.getElementById = id => (id === 'nav' ? { set innerHTML(x) { nav = x; } } : null);
  c.V = 'lib'; c.nav();
  assert.match(nav, /data-v="es" class="on"/); assert.equal((nav.match(/aria-current="page"/g) || []).length, 1);
});

test('le quattro pagine si disegnano senza dati: testata, tre numeri, niente undefined', () => {
  const c = app(); c.S.ben = []; c.S.sess = []; c.S.log = [];
  for (const [n, h] of [['oggi', c.viewOggi()], ['alle', c.viewEsercizi()], ['alim', c.viewCibo()], ['bene', c.viewBenessere()]]) {
    assert.match(h, /class="ahero"/, n); assert.doesNotMatch(h, /undefined|NaN|Infinity/, n);
    if (n !== 'oggi') assert.equal((/class="k3">([\s\S]*?)<\/div>/.exec(h)[1].match(/<button/g) || []).length, 3, n);
  }
});

test('cibo: serve la media di 4 giornate complete, poi dice se basta e se i macro sono in equilibrio', () => {
  const c = app();
  giornate(c, 3, [1, 1, 1]); assert.equal(c.ciboGiudizio().ok, false); assert.match(c.viewCibo(), /Ancora pochi giorni completi/);
  giornate(c, 5, [1, 1, 1]); let o = c.ciboGiudizio(); assert.equal(o.t, 'Mangi abbastanza'); assert.equal(o.macro.st, 'ok');
  giornate(c, 5, [0.6, 0.6, 0.6]); o = c.ciboGiudizio(); assert.match(o.t, /poco/); assert.match(o.m, /sotto il target/);
  giornate(c, 5, [1, 0.7, 1.5]); o = c.ciboGiudizio(); assert.equal(o.macro.st, 'att'); assert.equal(o.macro.t, 'grassi'); assert.match(o.m, /troppi grassi/);
});

test('ogni area mostra i suoi andamenti e si cambia con un tocco', () => {
  const c = app();
  for (const k of ['alle', 'alim', 'bene']) for (const [id, n] of c.TREND_DEF[k]) {
    c.TREND[k] = id; const h = c.cardTrend(k);
    assert.match(h, new RegExp('aria-pressed="true" data-a="trend" data-k="' + k + '" data-v="' + id + '">' + n)); assert.doesNotMatch(h, /undefined|NaN|Nessuna storia/, id);
  }
});

test('Benessere: la figura mostra lo stato delle zone e apre la scelta', () => {
  const c = app(); c.zonaScegli('polso_sx', 'fer', 'tu'); const h = c.viewBenessere();
  assert.match(h, /data-a="zonamappa"/); assert.match(h, /Polso o mano sx: ferma/);
});
