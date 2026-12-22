const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.9 · le camminate nel piano e i KPI aerobici (decisi il 10/12/2026). Dati sintetici:
   settimana 40 = lunedi' 02/11/2026. Profilo inventato, non quello vero. */
const W = 40;
const ora = (g, h) => new Date(2026, 10, g, h || 9).getTime();   /* g = giorno di novembre 2026 */
function nuovo(now) {
  const c = carica({ now: now || ora(2, 9) });
  c.S.sess = []; c.S.log = []; c.S.ben = []; c.S.aerob = {}; c.S.pianoSett = {}; c.S.dispo = {};
  c.PLAN = c.buildPlan();
  c.S.profilo = { altezza: 175, anno: 1980, sesso: 'M' };
  return c;
}
const data = (c, w, i) => c.dateSettimana(w)[i];
/* una settimana di camminate: giorni (0 = lunedi') e minuti; refl = bruciore della sera */
function cammina(c, w, giorni, min, refl) {
  giorni.forEach(i => {
    const d = data(c, w, i);
    c.S.aerob.cam = c.S.aerob.cam || {};
    c.S.aerob.cam[d] = { min, fc: 115, tipo: 'continua', perc: true };
    c.S.ben.push({ date: d, w, svelta: true, refl: refl == null ? 0 : refl });
  });
}

test('test dei 2 km: la formula Eurofit (Oja e Tuxworth 1995) e il tempo in minuti', () => {
  const c = nuovo();
  /* uomo: 184,9 − 4,65×17 − 0,22×130 − 0,26×47 − 1,05×25 = 38,78 */
  assert.equal(c.ukkVo2(17, 130, 47, 25, 'M'), 38.8);
  /* donna: 116,2 − 2,98×20 − 0,11×140 − 0,14×47 − 0,39×25 = 24,87 */
  assert.equal(c.ukkVo2(20, 140, 47, 25, 'F'), 24.9);
  assert.equal(c.ukkTempo('18:30'), 18.5);
  assert.equal(c.ukkTempo('18.30'), 18.5);
  assert.equal(c.ukkTempo('18,5'), 18.5);
  assert.equal(c.ukkTempo("18'06"), 18.1);
  assert.equal(c.ukkTempo('abc'), null);
});

test('test dei 2 km: usa altezza, anno, sesso e l\'ultimo peso; conta anche come camminata', () => {
  const c = nuovo();
  assert.ok(c.ukkProfilo().manca.includes('il peso'));
  assert.match(c.ukkSalva('18:00', 128).err, /peso/);
  c.S.ben.push({ date: '01/11/2026', w: 39, peso: 76.6 });
  const p = c.ukkProfilo();
  assert.equal(p.bmi, 25);
  assert.equal(p.eta, 2026 - 1980);
  assert.match(c.ukkSalva('9:00', 128).err, /Tempo/);
  const r = c.ukkSalva('18:00', 128);
  assert.equal(r.vo2, c.ukkVo2(18, 128, 46, 25, 'M'));
  assert.equal(c.ukkTest().length, 1);
  assert.equal(c.S.aerob.cam['02/11/2026'].tipo, 'test');
  assert.equal(c.aerobMin('02/11/2026'), 23, '18′ del test + 5′ per scaldarsi');
  assert.equal(c.ukkDovuto(), false);
  assert.ok(c.S.cfgTs.settimane > 0, 'va sul foglio');
});

test('il bersaglio parte da 90′ e sale di 10′ ogni 2 settimane solo se minuti, bruciore e recupero tengono', () => {
  const c = nuovo(ora(30, 9));   /* lunedi' 30/11 = settimana 44 */
  c.S.aerob.w0 = W;
  assert.equal(c.aerobTarget(W), 90);
  cammina(c, W, [1, 3, 5], 30); cammina(c, W + 1, [1, 3, 5], 30);
  assert.equal(c.aerobTarget(W + 1), 90, 'sale solo ogni 2 settimane');
  assert.equal(c.aerobTarget(W + 2), 100);
  /* settimane 42-43: minuti fatti, ma bruciore 2 in due sere di camminata */
  cammina(c, W + 2, [1, 3, 5], 35, 2); cammina(c, W + 3, [1, 3, 5], 35);
  assert.equal(c.aerobTarget(W + 4), 100, 'il bruciore ferma la progressione');
  const st = c.aerobStoria(W + 3);
  assert.match(st[2].perche.join(' '), /bruciore/);
  /* il «Sì» della sera senza minuti vale 30′ (regola 76) */
  const c2 = nuovo();
  c2.S.ben.push({ date: '03/11/2026', w: W, svelta: true });
  assert.equal(c2.aerobMin('03/11/2026'), 30);
});

test('le durate: 3 camminate fino a 120′, poi 4, a 150′ cinque da 30', () => {
  const c = nuovo();
  assert.deepEqual([...c.aerobDurate(90)], [30, 30, 30]);
  assert.deepEqual([...c.aerobDurate(100)], [35, 35, 30]);
  assert.deepEqual([...c.aerobDurate(130)], [35, 35, 30, 30]);
  assert.deepEqual([...c.aerobDurate(150)], [30, 30, 30, 30, 30]);
});

test('il piano delle camminate: nei giorni senza forza, intervalli mai il giorno prima delle gambe', () => {
  const c = nuovo(ora(30, 7));   /* settimana 44, lunedi' mattina */
  c.S.aerob.w0 = W;
  for (let k = 0; k < 4; k++) cammina(c, W + k, [1, 3, 5], 35);
  const w = W + 4, d = c.dateSettimana(w);
  c.S.pianoSett = { [w]: { ts: 1, da: 'app', sedute: [
    { data: d[0], d: 'A', l: 'casa' }, { data: d[2], d: 'B', l: 'casa' }, { data: d[4], d: 'C', l: 'casa' }, { data: d[6], d: 'D', l: 'casa' }] } };
  const p = c.aerobPiano(w);
  assert.equal(p.t, 110);
  assert.equal(p.intervalli, 1, 'dalla 5a settimana una a intervalli');
  const forza = c.aerobForza(w);
  assert.equal(p.cam.length, 3);
  p.cam.forEach(x => assert.equal(forza[x.data], undefined, x.data + ': giorno con la forza'));
  const iv = p.cam.filter(x => x.tipo === 'intervalli');
  assert.equal(iv.length, 1);
  iv.forEach(x => assert.notEqual(forza[c.domani(x.data)], true, 'intervalli il giorno prima delle gambe'));
  assert.equal(p.cam.reduce((a, x) => a + x.min, 0) >= 110, true);
});

test('il modulo della camminata: minuti, FC media, tipo e percorso; Oggi la mostra', () => {
  const c = nuovo(ora(3, 9));   /* martedi' */
  const h = c.campoSvelta({}, '03/11/2026');
  ['bSv', 'bSvMin', 'bSvFc', 'bSvTipo', 'bSvPerc'].forEach(id => assert.match(h, new RegExp('id="' + id + '"')));
  const k = c.cardCamminata();
  assert.match(k, /Camminata di oggi|Camminate · 0 di 90′|^$/);
  c.S.aerob.cam = { '03/11/2026': { min: 32, fc: 112, tipo: 'continua', perc: true } };
  assert.match(c.cardCamminata(), /Fatta ✓ · 32′/);
});

test('KPI aerobici: minuti, VO2max, FC sul percorso solito, bruciore nei giorni di camminata', () => {
  const c = nuovo(ora(30, 9));
  c.S.aerob.w0 = W;
  cammina(c, W + 4, [0], 40, 1);
  const v = c.kpiValori();
  assert.equal(v.aerob_min.v, 40);
  assert.equal(v.vo2.stato, 'na');
  c.S.ben.push({ date: '01/10/2026', w: 36, peso: 76.6 });
  c.ukkSalva('18:00', 130, '01/11/2026');
  c.ukkSalva('17:00', 125, '29/11/2026');
  const v2 = c.kpiValori();
  assert.equal(v2.vo2.stato, 'ok');
  assert.match(v2.vo2.txt, /prima/);
  assert.equal(v2.bruciore_cam.v, 1);
  for (const id of ['aerob_min', 'vo2', 'fc_cam', 'bruciore_cam']) assert.ok(c.CONS_KPI[id], 'consiglio per ' + id);
});
