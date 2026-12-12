const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.6 (proposta 47, 10/12/2026): la seduta a schermo intero. Una riga per serie con la
   volta scorsa; toccare il RIR chiude la serie; il recupero e' una barra in basso;
   «Riduci» lascia la seduta in una barra sopra le schede; la vista di prima a un tocco. */
function seduta() {
  const c = carica(); c.PLAN = c.buildPlan();
  c.S.log = [{ id: 'l1', w: 40, date: '26/10/2026', day: 'A', ex: 'Floor Press manubri', side: '', band: '', load: 20,
    carichi: [20, 20, 18], reps: [12, 11, 12], rir: 2, rirs: [2, 2, 2], top: false, note: '' }];
  c.startSession('A', false, false, 'casa');
  c.S.draft.cur = 1;
  const i = c.S.draft.ex.findIndex(e => e.n === 'Floor Press manubri');
  return { c, i, e: c.S.draft.ex[i], def: c.S.draft.ex[i].def };
}
const righe = (h, cls) => (h.match(new RegExp('<tr class="' + cls + '"', 'g')) || []).length;

test('la tabella: una riga per serie, la volta scorsa serie per serie, il RIR che chiude la serie', () => {
  const { c, i, e, def } = seduta();
  const h = c.exTab(e, i, def);
  assert.match(h, /<table class="stab">/);
  assert.match(h, /<th>26\/10<\/th>/);
  assert.match(h, /<td>20×12<\/td><td><b>20<\/b><\/td>/, '5.10: nella riga i numeri, sotto i comandi grandi');
  assert.match(h, /<td>18×12<\/td>/);
  assert.equal(righe(h, 'cu'), 1);
  assert.equal(righe(h, 'pe'), def.s - 1);
  assert.equal((h.match(/data-a="sesrir"/g) || []).length, 5);
  assert.match(h, /Toccare chiude la serie/);
  assert.ok(!/undefined|NaN/.test(h));
});

test('un tocco sul RIR: la serie si salva con il suo RIR, parte il recupero, la riga dopo diventa quella da compilare', () => {
  const { c, i, e, def } = seduta();
  c.serieChiudi(e, def, i, 2);
  assert.equal(e.sets.length, 1);
  assert.equal(e.sets[0].rir, 2);
  assert.equal(e.sets[0].v, e.cur.v);
  assert.equal(e.rir, 2);
  assert.ok(c.rest, 'parte il recupero');
  const h = c.exTab(e, i, def);
  assert.equal(righe(h, 'dn'), 1);
  assert.equal(righe(h, 'pe'), def.s - 2);
  assert.match(h, /✓ 2<\/td>/);
  /* la barra del recupero dice cosa viene dopo */
  assert.match(c.sesRestBar(), /poi serie 2: \d+(,\d+)? × \d+/);
  assert.match(c.sesRestBar(), /data-a="rest0">Salta/);
});

test('kg e ripetizioni sempre aperti, grandi, con − e + (5.10); una serie fatta si corregge o si toglie', () => {
  const { c, i, e, def } = seduta();
  let h = c.exTab(e, i, def);
  assert.match(h, /<tr class="ed sv">[\s\S]*class="step big"><button data-a="load-"[\s\S]*data-a="load\+"[\s\S]*data-a="v-"[\s\S]*data-a="v\+"/);
  assert.match(h, />kg per manubrio</);
  assert.match(h, />ripetizioni · \d+–\d+</);
  assert.equal((h.match(/data-a="load\+"/g) || []).length, 1, 'un solo comando per il carico');
  assert.ok(!/data-a="sesed" data-i="\d+" data-k="(kg|rep)"/.test(h), 'niente piu\' numeri da toccare per aprire i comandi');
  c.serieChiudi(e, def, i, 3);
  assert.equal(c.SES.ed, null, 'chiusa la serie, il modificatore si chiude');
  c.SES.ed = { i, k: 'riga', j: 0 };
  h = c.exTab(e, i, def);
  assert.match(h, /RIR della serie 1/);
  assert.match(h, /data-a="undo" data-i="\d+" data-j="0">Togli la serie 1/);
});

test('progressione per serie (regola 78): la tabella mostra gia\' il carico che scende', () => {
  const { c, i, e, def } = seduta();
  e.load = 22; e.piano = { k: 1, alto: 22, base: 20 };
  let h = c.exTab(e, i, def);
  assert.match(h, /<tr class="cu"><td>1<\/td><td>20×12<\/td><td><b>22<\/b><\/td>/);
  assert.match(h, /<div class="val">22<small>kg<\/small><\/div>/);
  assert.match(h, /<tr class="pe"><td>2<\/td><td>20×11<\/td><td>20<\/td>/);
  c.serieChiudi(e, def, i, 2);
  assert.equal(e.load, 20);
  assert.equal(e.sets[0].load, 22);
});

test('5.10: lo schema fermo sta in cima finche\' l\'esercizio e\' aperto; la tecnica scritta e\' una riga che si apre', () => {
  const { c, i, e, def } = seduta();
  let h = c.exTab(e, i, def);
  assert.match(h, /<div class="fgsch ses">/);
  assert.match(h, /<details class="sestec"><summary><span><b>Tecnica<\/b> · /, 'con lo schema la tecnica parte chiusa');
  c.serieChiudi(e, def, i, 2);
  h = c.exTab(e, i, def);
  assert.match(h, /<div class="fgsch ses">/);
  assert.match(h, /<details class="sestec"><summary><span><b>Tecnica<\/b> · /);
  while (e.sets.length < def.s) c.serieChiudi(e, def, i, 2);
  assert.ok(!/fgsch/.test(c.exTab(e, i, def)), 'esercizio chiuso: niente schema');
});

test('Riduci: la seduta resta in una barra, Oggi torna con «Riprendi», niente seconda seduta sopra', () => {
  const { c } = seduta();
  c.V = 'oggi';
  assert.equal(c.sesAttiva(), true);
  assert.match(c.viewOggi(), /class="sestop"/);
  assert.equal(c.sesBarra(), '', 'a schermo intero non serve la barra');
  c.SES.ridotta = true;
  assert.equal(c.sesAttiva(), false);
  const h = c.viewOggi();
  assert.ok(!/class="sestop"/.test(h));
  assert.match(h, /Riprendi la seduta A/);
  assert.match(c.sesBarra(), /Seduta A in corso[\s\S]*data-a="riprendi"|data-a="riprendi"[\s\S]*Seduta A in corso/);
});

test('la vista di prima resta a un tocco, e da li\' si torna alla nuova', () => {
  const { c } = seduta();
  c.S.sedutaClassica = true;
  const h = c.viewSession();
  assert.match(h, /data-a="set"/);
  assert.match(h, /data-a="sesclassica">Vista nuova/);
  assert.equal(c.sesAttiva(), false);
  assert.equal(c.sesBarra(), '');
  c.S.sedutaClassica = false;
  assert.match(c.viewSession(), /data-a="sesclassica">Vista di prima/);
});

test('tenuta a tempo: lo Stop chiude la serie', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  c.startSession('A', false, false, 'casa', c.PLAN.A.ex);
  const i = c.S.draft.ex.findIndex(e => c.meta(e.n).sec && !e.def.u);
  assert.ok(i >= 0, 'nella seduta A c\'e\' il plank');
  const e = c.S.draft.ex[i];
  c.hold = { i, lato: 'v', t0: c.Date.now() - 41000, target: 40, fase: 'run', ultimo: 4 };
  c.holdStop(true);
  assert.equal(e.sets.length, 1);
  assert.ok(e.sets[0].v >= 40);
  assert.equal(c.hold, null);
});
