const test = require('node:test');
const assert = require('node:assert/strict');
const { carica: base } = require('./carica');
const carica = () => { const c = base(); c.S.patches = []; c.PLAN = c.buildPlan(); return c; };

/* 5.7 (proposta 48, 10/12/2026): la scheda Esercizi diventa Piano, in tre parti.
   Settimana: i sette giorni, il bilancio dei gruppi, «Adatta la settimana».
   Sedute: tutte le sedute del piano (prima «Altre sedute» in fondo a Oggi).
   Libreria: le schede degli esercizi.
   5.12: la quarta parte, Percorsi (libreria Markour, separata dalle sedute). */

test('la scheda si chiama Piano e si apre sulla settimana', () => {
  const c = carica();
  const h = c.viewEsercizi();
  assert.match(h, /<h1>Piano<\/h1>/);
  assert.match(h, /class="seg4 mt12" role="tablist">.*data-v="sett">Settimana<.*data-v="sed">Sedute<.*data-v="lib">Libreria<.*data-v="perc">Percorsi</);
  assert.match(h, /aria-selected="true" class="on" data-a="pianosez" data-v="sett"/);
  assert.match(h, /La settimana/);
  assert.match(h, /data-a="piano">Adatta la settimana/);
  assert.ok(!/id="libgrid"/.test(h));
  assert.ok(!/undefined|NaN/.test(h));
});

test('Sedute: tutte le sedute del piano, la prossima segnata, e la modifica', () => {
  const c = carica();
  c.PIANO_SEZ = 'sed';
  const h = c.viewEsercizi();
  for (const d of c.giorniBase()) assert.match(h, new RegExp('data-a="open" data-d="' + d + '"'));
  assert.ok(!/data-d="T\d"/.test(h), 'le trasferte non si scelgono qui');
  assert.equal((h.match(/>prossima</g) || []).length, 1);
  assert.match(h, /data-a="sedlista"/);
  assert.ok(!/undefined|NaN/.test(h));
});

test('Oggi porta alle sedute del Piano invece di elencarle', () => {
  const c = carica();
  const h = c.viewOggi();
  assert.match(h, /class="more1" data-a="pianosez" data-v="sed">Altre sedute · nel Piano/);
  assert.ok(!/<summary>Altre sedute<\/summary>/.test(h));
});

test('la barra in basso dice Piano', () => {
  const c = carica();
  let nav = '';
  c.document.getElementById = id => (id === 'nav' ? { set innerHTML(x) { nav = x; } } : null);
  c.nav();
  assert.match(nav, /data-v="es"[^>]*>[\s\S]*?Piano/);
  assert.ok(!/Esercizi/.test(nav));
});
