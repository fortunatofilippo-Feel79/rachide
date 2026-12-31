const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.20: sette indicatori in vista, gli altri solo quando escono dal bersaglio */
const v = (s, x) => ({ v: x == null ? 1 : x, txt: 'sett. 40 · 1', stato: s });
const tutti = (c, m) => { const o = {}; c.KPI.forEach(k => { o[k.id] = v('ok'); }); return Object.assign(o, m || {}); };
const app = () => { const c = carica(); c.PLAN = c.buildPlan(); return c; };

test('in vista: i tre risultati e quattro leve, tutti KPI veri', () => {
  const c = app();
  assert.equal([...c.VISTA_RIS].sort().join(), c.KPI.filter(k => k.ruolo === 'risultato').map(k => k.id).sort().join());
  c.VISTA_LEVE.forEach(id => assert.equal(c.vistaDef(id).ruolo, 'causa', id));
  assert.equal(c.VISTA_RIS.length + c.VISTA_LEVE.length, 7);
});

test('a posto: nessun riquadro «Fuori bersaglio»; un controllo compare solo quando esce', () => {
  const c = app(); let val = tutti(c); c.kpiValori = () => val;
  assert.doesNotMatch(c.cardVista(), /Fuori bersaglio/);
  assert.match(c.cardVista(), /La massa sta arrivando/);
  val = tutti(c, { dolore: v('ko'), passi: v('att') });
  const h = c.cardVista();
  assert.match(h, /Fuori bersaglio/);
  assert.ok(h.indexOf('data-v="dolore"') > 0 && h.indexOf('data-v="dolore"') < h.indexOf('data-v="passi"'), 'prima il rosso');
  assert.doesNotMatch(h, /data-v="ipopnea"/);
});

test('oltre tre fuori bersaglio: tre in vista e il rimando a tutti; nessuno si perde', () => {
  const c = app(), val = tutti(c, { dolore: v('ko'), passi: v('att'), durata: v('att'), top_range: v('ko') }); c.kpiValori = () => val;
  const h = c.cardVista();
  assert.match(h, /tutti e 4/);
  assert.match(h, /data-a="ptab" data-v="kpi"/);
  const t = c.cardCruscotto();
  c.KPI.forEach(k => assert.ok(t.includes('data-v="' + k.id + '"'), k.id + ' resta in «Tutti i KPI»'));
});

test('la frase indica la leva legata al risultato che non va', () => {
  const c = app();
  assert.match(c.vistaFrase(tutti(c, { pendenza: v('att'), kcal: v('ko'), sonno7: v('ko') })).m, /Da guardare: peso\. Comincia da qui: calorie\./);
  assert.match(c.vistaFrase(tutti(c, { serie_gruppo: v('ko'), aderenza: v('att') })).m, /sedute fatte/);
  assert.match(c.vistaFrase(tutti(c, { forza: v('ko') })).m, /Revisione/);
  assert.equal(c.vistaFrase(tutti(c, { forza: v('na'), serie_gruppo: v('na'), pendenza: v('na') })).c, 'mut');
});

test('Progressi con dati veri e senza: niente undefined o NaN', () => {
  const c = app();
  c.S.sess = [{ id: 'x', date: giorno(c, -3), w: c.weekOf(giorno(c, -3)), day: 'A', min: 50, en: 4, note: '' }];
  c.S.log = [{ id: 'y', date: giorno(c, -3), w: c.weekOf(giorno(c, -3)), day: 'A', ex: 'Floor Press manubri', side: '', band: '', load: 20, reps: [8, 8], rir: 2, top: false, note: '' }];
  assert.doesNotMatch(c.cardVista(), /undefined|NaN/);
  assert.doesNotMatch(c.viewProg(), /undefined|NaN/);
});

test('Oggi: una barretta per gruppo; quelli a riposo sono spenti e non contano nel totale', () => {
  const c = app(), w = c.weekOf(c.today());
  assert.equal((c.vistaGruppi(w).match(/<em>/g) || []).length, 7);
  c.S.riposi = [{ z: 'spalla_sx', dal: c.today(), al: '', fine: '', da: 'utente' }]; c.PLAN = c.buildPlan();
  const f = c.gruppiFermi(); assert.ok(f.length >= 1);
  assert.equal((c.vistaGruppi(w).match(/class="vg ri"/g) || []).length, f.length);
  const h = c.ogSettimana(w, null, c.statoSettimana(w), false, 'riposo');
  assert.match(h, new RegExp('su ' + (7 - f.length) + ' al minimo'));
  assert.match(h, /a riposo/);
});
