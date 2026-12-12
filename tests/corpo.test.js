const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.7 (proposta 49, 10/12/2026): Corpo come pannello. Otto parametri con valore, norma,
   stato e andamento di 7 giorni; il tocco apre grafico e giorni; il resto in righe. */
function conDati() {
  const c = carica(); c.PLAN = c.buildPlan();
  c.S.ben = [];
  for (let i = 70; i >= 0; i--) c.S.ben.push({ date: giorno(c, -i), w: c.weekOf(giorno(c, -i)), hrv: 50 + (i % 5), rhr: 58 + (i % 3), hc: 80 + (i % 7),
    sonno: 7 + (i % 2) * 0.5, stress: i % 2, peso: 70 + i * 0.01, dolm: 0, dolmz: '' });
  c.S.profilo = { altezza: 175 };
  c.S.mis = [{ date: giorno(c, -3), w: c.weekOf(giorno(c, -3)), peso: 70, vita: 84 }];
  return c;
}

test('il pannello: otto caselle con valore, stato a simbolo, norma e andamento', () => {
  const c = conDati();
  const h = c.corpoPannello();
  assert.equal((h.match(/<button class="par( largo)?" data-a="cpar"/g) || []).length, 8);
  for (const k of ['hrv', 'fc', 'hc', 'sonno', 'stress', 'peso', 'dolore', 'vita']) assert.match(h, new RegExp('data-v="' + k + '"'));
  assert.match(h, /<span class="pars c-ok">✓ nella norma<\/span>/);
  assert.match(h, /<span class="parno">fascia \d+-\d+<\/span>/);
  assert.match(h, /Vita\/altezza<\/span><span class="pars [^"]+">[^<]+<\/span><\/span><span class="parv">0,48<\/span>/);
  assert.equal((h.match(/class="csp"/g) || []).length, 8, '5.10: andamento con fascia o limite in ogni casella');
  assert.ok(!/undefined|NaN/.test(h));
});

test('senza dati la casella lo dice, non inventa', () => {
  const c = carica(); c.PLAN = c.buildPlan(); c.S.ben = []; c.S.mis = [];
  const h = c.corpoPannello();
  assert.match(h, /HRV<\/span><span class="pars mut">○ manca il dato<\/span><\/span><span class="parv">–<\/span><span class="parsp">[\s\S]*?<\/span><span class="parno">fascia dopo 14 notti<\/span><span class="parper">nessun dato in 7 giorni · Zepp<\/span>/);
  assert.ok(!/undefined|NaN/.test(h));
});

test('stesse soglie dei KPI: la casella e il cruscotto dicono la stessa cosa', () => {
  const c = conDati();
  const val = c.kpiValori();
  for (const p of c.CPAR.filter(x => x.kpi)) assert.equal(c.cparDati(p, val).st, val[p.kpi].stato, p.k);
});

test('il tocco apre il dettaglio con i 7 giorni da correggere; le righe aprono i riquadri di prima', () => {
  const c = conDati(); let html = ''; c.sheet = x => { html = x; };
  c.cparApri('sonno');
  assert.match(html, /<h2 class="my4-8">Sonno · /);
  assert.equal((html.match(/data-a="ben" data-d="/g) || []).length, 7);
  assert.match(html, /data-a="benadd"/);
  c.cparApri('vita');
  assert.match(html, /Misure · ogni 14 giorni/);
  for (const [v, t] of [['passi', 'Passi e ipopnea'], ['mob', 'Mobilit'], ['sim', 'Check simmetria'], ['oggi', 'Benessere di oggi']]) {
    c.ccardApri(v); assert.match(html, new RegExp(t), v);
  }
  assert.ok(!/undefined|NaN/.test(html));
});
