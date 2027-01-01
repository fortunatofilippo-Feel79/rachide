const test = require('node:test');
const assert = require('node:assert/strict');
const { carica: base } = require('./carica');
const carica = () => { const c = base(); c.S.patches = []; c.PLAN = c.buildPlan(); return c; };

/* 5.22, dalla 5.25 dentro Allenamento: i sette giorni, il bilancio dei
   gruppi, «Adatta la settimana» e sotto le sedute. Le schede degli esercizi e Markour
   stanno in Libreria (tests/struttura-app.test.js). */

test('Allenamento si apre sulla settimana e parte dal calendario', () => {
  const c = carica();
  const h = c.viewEsercizi();
  assert.match(h, /Settimana \d+[\s\S]*<h1>Allenamento</);
  assert.match(h, /La settimana[\s\S]*<h2 class="ah2">Le sedute</);
  assert.match(h, /data-a="piano">Adatta la settimana/);
  assert.ok(!/id="libgrid"/.test(h));
  assert.ok(!/undefined|NaN/.test(h));
});

test('Sedute: tutte le sedute del piano, la prossima segnata, e la modifica', () => {
  const c = carica();
  const h = c.viewEsercizi();
  for (const d of c.giorniBase()) assert.match(h, new RegExp('data-a="open" data-d="' + d + '"'));
  assert.ok(!/data-d="T\d"/.test(h), 'le trasferte non si scelgono qui');
  assert.equal((h.match(/>prossima</g) || []).length, 1);
  assert.match(h, /data-a="sedlista"/);
  assert.ok(!/undefined|NaN/.test(h));
});

test('Oggi porta alla Settimana invece di elencarle', () => {
  const c = carica();
  const h = c.viewOggi();
  assert.match(h, /class="card og3" data-a="pianosez" data-v="sett"/);
  assert.ok(!/<summary>Altre sedute<\/summary>/.test(h));
});

test('la barra in basso ha quattro pagine', () => {
  const c = carica();
  let nav = '';
  c.document.getElementById = id => (id === 'nav' ? { set innerHTML(x) { nav = x; } } : null);
  c.nav();
  assert.deepEqual([...nav.matchAll(/class="lb">([^<]+)</g)].map(m => m[1]), ['Oggi', 'Allenamento', 'Alimentazione', 'Benessere']);
});
