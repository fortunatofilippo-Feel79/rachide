/* 5.19 (proposta 63): Markour legge il dolore e i dati di oggi. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carica, RADICE } = require('./carica');

function nuovo(dolmz, x) {
  const c = carica(); c.PLAN = c.buildPlan();
  c.S.ben = [Object.assign({ date: c.today(), w: c.weekOf(c.today()), hrv: 45, rhr: 60, sonno: 7.5, dolmz: dolmz || '', dolm: dolmz ? 4 : 0 }, x || {})];
  return c;
}

test('ogni esercizio Markour ha le sue zone, e la mappa non ha nomi inesistenti', () => {
  const c = carica(), id = Object.values(c.MARKOUR).map(e => e.id);
  id.filter(x => !c.MK_ZONE_LIBERI.includes(x)).forEach(x => assert.ok(c.mkZoneDi(x).length, 'senza zone: ' + x));
  Object.values(c.MK_ZONE).forEach(s => s.split(' ').forEach(x => assert.ok(id.includes(x), 'non esiste: ' + x)));
});

test('dolore al collo: la retrazione del mento si ferma e lo dice, il resto no', () => {
  const c = nuovo('collo:4');
  const r = c.mkRegoleOggi('retrazione-mento');
  assert.equal(r.ok, false); assert.equal(r.motivi[0].k, 'dolore'); assert.match(r.motivi[0].t, /collo 4\/10/);
  assert.equal(c.mkRegoleOggi('side-lying-leg-lifts').ok, true);
  /* 5.23: la voce sta nel riscaldamento, e li' lo dice */
  assert.match(c.warmDi('B').find(x => x.n === 'Retrazione del mento').d, /Oggi no: .*collo 4\/10/);
  assert.doesNotMatch(nuovo('collo:1').warmDi('B').find(x => x.n === 'Retrazione del mento').d, /Oggi no/);
});

test('sotto 3 non ferma nulla; una spalla ferma anche gli esercizi a due braccia', () => {
  assert.equal(nuovo('collo:2').mkRegoleOggi('retrazione-mento').ok, true);
  const c = nuovo('spalla_sx:3');
  for (const x of ['wall-slides', 'stretch-petto-porta', 'l-sit']) assert.equal(c.mkRegoleOggi(x).ok, false, x);
  assert.ok(c.mkBloccoFermo('gobba'));
  c.spGobbaOggi = () => true;
  assert.ok(!c.mkOggiVoci('riposo', []).some(v => v.k === 'gobba'));
  assert.ok(nuovo().mkBloccoFermo('gobba') === '');
});

test('«Segna tutto» non segna gli esercizi fermi per dolore', () => {
  const c = nuovo('ginocchio_dx:5');
  const fermi = c.mkFermiDolore('gobba').map(v => v.id);
  assert.ok(fermi.length > 0 && fermi.length < c.mkBlocco('gobba').voci.length);
  c.mkAzione('mktutto', { k: 'gobba' });
  assert.ok(c.S.mk.length > 0);
  assert.ok(!c.S.mk.some(r => fermi.includes(r.mk)));
});

test('consigli: l\'etichetta segue i dati', () => {
  const c = nuovo(), voce = s => c.MARKOUR_CONSIGLI.voci.find(v => v.t.replace(/\*\*/g, '').startsWith(s));
  const d = (v, x) => Object.assign({ v, w: 40, alcol: 0, brucia: '', collo: '' }, x || {});
  c.MK_CONS_REGOLE.forEach(r => assert.equal(c.MARKOUR_CONSIGLI.voci.filter(v => r[0].test(v.t.replace(/\*\*/g, ''))).length, 1, String(r[0])));
  assert.equal(c.mkConsStato(voce('Telefono'), d({ sonno7: { v: 6.2, txt: '6 h 12', stato: 'att' } })).k, 'utile');
  assert.equal(c.mkConsStato(voce('Telefono'), d({ sonno7: { v: 7.6, txt: '7 h 36', stato: 'ok' } })).k, 'nv');
  assert.equal(c.mkConsStato(voce('Feste'), d({}, { brucia: 'bruciore medio 1,1 su 3' })).k, 'contro');
  assert.equal(c.mkConsStato(voce('Feste'), d({})).k, 'nv');
  assert.equal(c.mkConsStato(voce('Perdita di grasso'), d({})).k, 'contro');
  const cor = c.pesoCorridoio();
  assert.equal(c.mkConsStato(voce('Verdure'), d({ pendenza: { v: cor[1] + 100 } })).k, 'utile');
  assert.equal(c.mkConsStato(voce('Verdure'), d({ pendenza: { v: cor[0] - 100 } })).k, 'contro');
  const h = c.mkConsigli();
  assert.equal((h.match(/data-mkc=/g) || []).length, c.MARKOUR_CONSIGLI.voci.length, 'nessuna voce persa');
  assert.ok(!/undefined|NaN/.test(h));
});

test('le voci di Markour non entrano nel Consiglio di oggi', () => {
  const src = fs.readFileSync(path.join(RADICE, 'js/29-consiglio.js'), 'utf8');
  assert.doesNotMatch(src, /MARKOUR|mkCons/i);
});
