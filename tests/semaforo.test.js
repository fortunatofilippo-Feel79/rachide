const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.24: ogni zona ha un solo stato; il dolore propone, si decide una volta sola. Dati inventati. */
const app = () => { const c = carica(); c.PLAN = c.buildPlan(); return c; };
const mattino = (c, g, z) => { const d = giorno(c, g); c.S.ben = c.S.ben.filter(b => b.date !== d).concat([{ date: d, w: c.weekOf(d), dolmz: z, dolm: Math.max(0, ...z.split(';').map(x => +x.split(':')[1])) }]); };
const prop = c => [...c.zoneProposte()].map(p => p.z + ':' + p.st).join();
const lista = (c, d) => c.eserciziPer(d, 'casa');

test('il dolore propone: 3-5 attenzione, da 6 ferma, sotto niente; e da solo non cambia lo stato', () => {
  const c = app();
  for (const [v, st] of [[0, ''], [2, ''], [3, 'att'], [5, 'att'], [6, 'fer'], [10, 'fer']]) {
    mattino(c, 0, 'ginocchio_dx:' + v); assert.equal(prop(c), st && 'ginocchio_dx:' + st, 'dolore ' + v);
    assert.equal(c.zonaStato('ginocchio_dx'), 'lib');
  }
});

test('una risposta basta: la domanda torna solo con un dolore nuovo che cambia lo stato', () => {
  const c = app(); mattino(c, -1, 'polso_sx:4');
  c.zonaScegli('polso_sx', 'lib', 'tu'); assert.equal(prop(c), ''); assert.deepEqual(Object.keys(c.dolDaChiedere()), [], 'libera: non chiede più');
  mattino(c, 0, 'polso_sx:4'); assert.equal(prop(c), 'polso_sx:att', 'segnato di nuovo oggi');
  c.zonaScegli('polso_sx', 'att', 'tu'); assert.equal(prop(c), '');
  mattino(c, 0, 'polso_sx:7'); assert.equal(prop(c), 'polso_sx:fer');
  mattino(c, 0, 'polso_sx:1'); assert.equal(prop(c), 'polso_sx:lib');
});

test('ferma resta ferma: un dolore più basso non la allenta, uno a posto propone di liberarla', () => {
  const c = app(); c.zonaScegli('gomito_sx', 'fer', 'tu');
  mattino(c, 0, 'gomito_sx:4'); assert.equal(prop(c), ''); assert.equal(c.zonaStato('gomito_sx'), 'fer');
  mattino(c, 0, 'gomito_sx:0'); assert.equal(prop(c), 'gomito_sx:lib'); assert.equal(c.zonaStato('gomito_sx'), 'fer', 'decidi tu');
});

test('attenzione: cambia dove c\'è un\'alternativa, il resto senza salite; vale ogni giorno finché non cambi', () => {
  const c = app(), z = 'spalla_sx', l = lista(c, 'A'); c.zonaScegli(z, 'att', 'tu');
  const out = c.stoApplicaLista(l); assert.equal(out.length, l.length);
  const toccati = out.filter(x => x.zona === z); assert.ok(toccati.length);
  out.filter(x => x.perZona).forEach(x => assert.ok(!c.esCarica(x.n, z), x.n));
  assert.deepEqual([...c.stoApplicaLista(out).map(x => x.n)], [...out.map(x => x.n)], 'non cambia due volte');
  toccati.filter(x => !x.perZona).forEach(x => assert.equal(!!c.readiness(x).ready, false));
  c.startSession('A', false, false); assert.deepEqual([...c.S.draft.ex.map(e => e.n)], [...c.stoApplicaLista(c.listaPerOggi('A', c.luogoOggi())).map(x => x.n)]);
  assert.equal(c.TGT.Petto[0], 10, 'i minimi restano');
});

test('dal rosso al verde: rientro graduale; un tocco per sbaglio torna indietro', () => {
  const c = app(), z = 'ginocchio_dx'; c.S.riposi = [{ z, dal: giorno(c, -20), al: '', da: 'tu' }]; c.PLAN = c.buildPlan();
  c.zonaScegli(z, 'lib', 'tu'); assert.equal(c.zonaStato(z), 'lib');
  assert.equal(c.riposoRientro('Box Squat').serie, 0.5); assert.match(c.zoneRighe(), /rientro, settimana 1 di 2/);
  c.zonaScegli(z, 'fer', 'tu'); assert.equal(c.S.riposi.length, 1); assert.equal(c.S.riposi[0].dal, giorno(c, -20)); assert.equal(c.zonaStato(z), 'fer');
  c.zonaScegli(z, 'att', 'tu'); assert.equal(c.zonaStato(z), 'att'); assert.ok(!c.zonaFerma(z));
});

test('conversione: un riposo con la data diventa ferma senza data, quelli finiti restano storia', () => {
  const c = app(); c.S.riposi = [{ z: 'polso_sx', dal: giorno(c, -3), al: giorno(c, 4), da: 'tu' }, { z: 'collo', dal: giorno(c, -40), al: giorno(c, -30), da: 'tu' }];
  assert.equal(c.zoneMigra(), 1); assert.equal(c.S.riposi[0].al, ''); assert.equal(c.S.riposi[1].al, giorno(c, -30));
  assert.ok(c.zonaFerma('polso_sx', giorno(c, 60))); assert.equal(c.zoneMigra(), 0);
});

test('Oggi: proposta, riga per zona e un solo ingresso; niente testi vecchi', () => {
  const c = app(); c.S.ben = []; mattino(c, 0, 'ginocchio_dx:4'); let h = c.viewOggi();
  assert.match(h, /Ginocchio dx: propongo attenzione/); assert.match(h, /Va bene/); assert.match(h, /Come sta il corpo\?/);
  c.zonaScegli('ginocchio_dx', 'att', 'tu'); c.zonaScegli('polso_sx', 'fer', 'tu'); h = c.viewOggi();
  assert.doesNotMatch(h, /propongo/); assert.match(h, /Ginocchio dx: attenzione/); assert.match(h, /Polso o mano sx: ferma/);
  assert.doesNotMatch(h, /undefined|NaN|Sblocca|Zona a riposo/);
});

test('la scelta viaggia sul foglio e il coach la legge', () => {
  const c = app(); c.zonaScegli('anca_sx', 'att', 'tu');
  const r = c.cfgRighe(true).filter(x => x.gruppo === 'zone'); assert.ok(r.length);
  const d = app(); d.cfgAdotta(r); assert.equal(d.zonaStato('anca_sx'), 'att');
  assert.ok(c.riposoTestoCoach().some(x => /in attenzione: anca sx/.test(x)));
});
