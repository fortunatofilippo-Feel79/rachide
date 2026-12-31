const test = require('node:test');
const assert = require('node:assert/strict');
const { carica: base, giorno } = require('./carica');
const carica = () => { const c = base(); c.S.patches = []; c.PLAN = c.buildPlan(); return c; };
const conSeduta = c => { const d = giorno(c, -1); c.S.sess.push({ id: 's1', date: d, w: c.weekOf(d), day: 'A', min: 40, en: 4 }); return c; };

/* 5.22 (31/12/2026): quattro pagine, ognuna dalla sintesi al dettaglio; Coach nella rotella. */

test('la rotella porta al Coach da ogni pagina, non durante la seduta', () => {
  const c = conSeduta(carica());
  for (const h of [c.viewOggi(), c.viewEsercizi(), c.viewProg(), c.viewLibreria()]) {
    assert.match(h, /data-a="nav" data-v="coach" aria-label="Coach e impostazioni/);
    assert.ok(!/undefined|NaN/.test(h));
  }
  c.sesAttiva = () => true;
  assert.ok(!/data-v="coach"/.test(c.topbar('Seduta', 'A')));
});

test('la rotella segna il backup da fare', () => {
  const c = carica();
  c.S.lastBackup = null; c.S.installed = '01/09/2026';
  assert.match(c.rotella(), /da guardare.*<i><\/i>/);
  c.S.lastBackup = c.today();
  assert.ok(!/<i>/.test(c.rotella()));
});

test('Progressi si apre sulla Sintesi; ogni cosa di prima ha il suo posto', () => {
  const c = conSeduta(carica());
  c.render = () => {}; c.window.scrollTo = () => {};
  c.progTab('diag');
  assert.equal(c.PROG_TAB, 'all'); assert.equal(c.PROG_ALL, 'diag');
  c.vaiA('prog');
  assert.equal(c.PROG_TAB, 'sett');
  const sintesi = c.viewProg();
  assert.match(sintesi, /Massa muscolare/);
  assert.ok(!/Sessioni recenti/.test(sintesi));
  const attesi = { mus: /Serie dure per gruppo[\s\S]*Carico e costanza/, forza: /Andamento/, diag: /stesso giudizio della seduta/, sed: /Sessioni recenti/ };
  for (const k in attesi) { c.progTab(k); assert.match(c.viewProg(), attesi[k], k); }
  c.progTab('kpi');
  assert.match(c.viewProg(), /Tutti gli indicatori/);
});

test('«corpo» porta a Progressi › Corpo, anche senza sedute', () => {
  const c = carica();
  c.vaiA('corpo');
  assert.equal(c.V, 'prog');
  const h = c.viewProg();
  assert.match(h, /class="card cbene"/);
  assert.match(h, /aria-selected="true" class="on" data-a="ptab" data-v="corpo"/);
});

test('Libreria: esercizi, percorsi, mobilita\' e letture', () => {
  const c = carica();
  for (const [k, re] of [['es', /id="libgrid"/], ['perc', /Percorsi a lungo termine/], ['mob', /Blocchi brevi/], ['cons', /utili adesso/]]) {
    c.LIB_SEZ = k;
    const h = c.viewLibreria();
    assert.match(h, re, k); assert.ok(!/undefined|NaN/.test(h), k);
  }
});

test('l\'avviso «quattro pagine» esce una volta sola, e solo a chi usava gia\' l\'app', () => {
  const c = carica(), m = {};
  c.localStorage = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } };
  assert.equal(c.mappaCard(), '');
  conSeduta(c);
  assert.match(c.mappaCard(), /la rotella ⚙ in alto/);
  c.mappaVista();
  assert.equal(c.mappaCard(), '');
});
