const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RADICE, fileApp } = require('./carica');

/* 5.4 (proposta 50, 10/12/2026): il sistema visivo scritto una volta.
   Sei misure di testo, niente sotto 13 px; colori per ruolo; --faint mai per il testo;
   gli stili scritti nel JavaScript possono solo diminuire. */
const SCALA = [13, 15, 17, 20, 28, 40];
/* testi dentro i disegni SVG: la misura e' in unita' del disegno, che si ridimensiona */
const SVG = ['.chart .lab', '.mm .lb', '.dolmap .lb', '.mappa .lb', '.gch .gt', '.gch .gv', '.gch.heat .gt'];
/* stili inline nel JavaScript dopo la 5.4: il numero puo' solo scendere */
const STILI_MAX = 357;

const css = fs.readFileSync(path.join(RADICE, 'css/app.css'), 'utf8');
const js = fileApp().map(f => [f, fs.readFileSync(path.join(RADICE, 'js', f), 'utf8')]);

test('il testo usa solo le sei misure della scala, mai sotto 13 px', () => {
  const fuori = [];
  css.split('\n').forEach((riga, i) => {
    const sel = riga.split('{')[0].trim();
    for (const m of riga.matchAll(/font-size:([0-9.]+)px/g)) {
      if (SVG.includes(sel)) continue;
      if (!SCALA.includes(+m[1])) fuori.push('app.css:' + (i + 1) + ' ' + sel + ' ' + m[1] + 'px');
    }
  });
  for (const [f, s] of js) for (const m of s.matchAll(/font-size:([0-9.]+)px/g)) {
    if (!SCALA.includes(+m[1])) fuori.push(f + ' ' + m[1] + 'px');
  }
  assert.deepEqual(fuori, []);
  assert.match(css, /body\{[^}]*font:400 17px/, 'il testo di base e\' a 17 px');
});

test('etichette in testo normale: niente maiuscolo spaziato', () => {
  assert.ok(!/text-transform:uppercase/.test(css));
  for (const [f, s] of js) assert.ok(!/text-transform:uppercase/.test(s), f);
});

test('colori per ruolo: rosso leggibile, --faint solo per linee e bordi', () => {
  assert.match(css, /--alert:#E57373/);
  assert.ok(!/212,93,93/.test(css), 'resta il rosso vecchio');
  css.split('\n').forEach(riga => {
    if (!/var\(--faint\)/.test(riga)) return;
    for (const m of riga.matchAll(/([a-z-]+):var\(--faint\)/g)) assert.match(m[1], /border|background|stroke|outline/, riga.trim());
  });
  for (const [f, s] of js) assert.ok(!/var\(--faint\)/.test(s), f + ' usa --faint');
});

test('gli stili scritti nel JavaScript non aumentano', () => {
  const n = js.reduce((a, [, s]) => a + (s.match(/style="/g) || []).length, 0);
  assert.ok(n <= STILI_MAX, n + ' stili inline: usa le classi del sistema visivo (css/app.css, sezione 5.4)');
});

test('le classi del sistema visivo esistono e non coprono classi che c\'erano', () => {
  const nuove = ['mt4', 'mt8', 'mt12', 'mt16', 'mb8', 'mb12', 'm0', 'my4-8', 'my4-12', 'f1', 'ta-r', 'fwrap', 'w100', 'b6', 'b7', 'c-act', 'c-ok', 'c-att', 'c-stop'];
  const i = css.indexOf('5.4 · sistema visivo');
  assert.ok(i > 0);
  const prima = css.slice(0, i);
  for (const c of nuove) {
    assert.ok(new RegExp('\\.' + c + '\\{').test(css.slice(i)), 'manca .' + c);
    assert.ok(!new RegExp('\\.' + c + '(?![\\w-])').test(prima), '.' + c + ' c\'era gia\'');
  }
});
