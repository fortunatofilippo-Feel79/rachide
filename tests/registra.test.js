const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.7 (proposta 48, 10/12/2026): il tasto + accanto alle schede. Pasto dell'ora,
   mattino, sera, dolore, peso e misure, camminata: gli stessi moduli dell'agenda. */
function conFoglio(c) { let html = ''; c.sheet = x => { html = x; }; return () => html; }

test('il + apre il pasto dell\'ora e le cinque registrazioni', () => {
  const c = carica(); const foglio = conFoglio(c);
  c.piuApri();
  const h = foglio();
  /* il caricatore dei test e' alle 10:00: il pasto dell'ora e' la colazione */
  assert.match(h, /<button class="piup" data-a="pasto" data-m="col"><span class="f1"><b>Colazione<\/b>/);
  for (const m of ['sm', 'pra', 'sp', 'cen', 'ex']) assert.match(h, new RegExp('data-a="pasto" data-m="' + m + '"'));
  for (const a of ['benm', 'bens', 'piudol', 'mis', 'piucam']) assert.match(h, new RegExp('class="piuv[^"]*" data-a="' + a + '"'));
  assert.ok(!/undefined|NaN/.test(h));
});

test('mattino fatto: la voce lo dice', () => {
  const c = carica(); const foglio = conFoglio(c);
  c.S.ben = [{ date: c.today(), w: c.weekOf(c.today()), hrv: 50, rhr: 55, sonno: 7 }];
  c.piuApri();
  assert.match(foglio(), /class="piuv ok" data-a="benm"><b>Mattino<\/b><span class="sm c-ok">fatto ✓/);
});

test('dolore e camminata sono pezzi del benessere di oggi, con la data di oggi', () => {
  const c = carica(); const foglio = conFoglio(c);
  c.S.ben = [{ date: c.today(), w: c.weekOf(c.today()), dolm: 3, dolmz: 'spalla_sx:3', camm: 1 }];
  c.piuDolore();
  let h = foglio();
  assert.match(h, /<input type="hidden" id="bDate" value="2026-11-03">/);
  assert.match(h, /id="ded-m"/);
  assert.match(h, /data-a="saveben">Salva/);
  assert.equal(c.DOLED.m.spalla_sx, 3, 'il dolore gia\' segnato si vede e si corregge');
  c.piuCamminata();
  h = foglio();
  assert.match(h, /id="bCam"><button class="pill " data-c="0">0<\/button><button class="pill on" data-c="1">/);
  assert.match(h, /id="bSv">/);
  assert.match(h, /data-a="saveben">Salva/);
});
