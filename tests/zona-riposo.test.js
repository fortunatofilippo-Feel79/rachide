const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.20 · dolore che non si perde, zona a riposo, pause lette come pause. Dati inventati. */
const nuova = () => { const c = carica(); c.PLAN = c.buildPlan(); c.confirm = () => true; return c; };
const ben = (c, gg, x) => Object.assign({ date: giorno(c, gg), w: c.weekOf(giorno(c, gg)) }, x);
const sess = (c, gg, x) => Object.assign({ id: 's' + gg, date: giorno(c, gg), w: c.weekOf(giorno(c, gg)), day: 'B', mod: 'Pesi', sede: 'Casa', min: 50, en: 3 }, x);
const carica_ = (c, n, z) => c.esCarica(n, z, true);

test('un campo non compilato non chiude un dolore: lo chiude solo una risposta', () => {
  const c = nuova();
  c.S.sess = [sess(c, -1, { dol: 6, dolz: 'spalla_sx:6' })];
  c.S.ben = [ben(c, 0, { dolm: 0, dolmz: '' })];                 /* come salvava la 5.19 senza toccare niente */
  assert.equal(c.stoZone().spalla_sx.v, 6);
  assert.ok(c.dolDaChiedere().spalla_sx);
  c.S.ben = [ben(c, 0, { dolm: 0, dolmz: 'spalla_sx:0' })];
  assert.equal(c.stoZone().spalla_sx, undefined, 'detto che è passato');
  c.S.ben = [ben(c, 0, { dolm: 2, dolmz: 'spalla_sx:2' })];
  assert.equal(c.stoZone().spalla_sx, undefined, 'sotto 3 si va avanti (regola 15)');
  c.S.ben = [ben(c, 0, { dolm: 4, dolmz: 'spalla_sx:4' })];
  assert.equal(c.stoZone().spalla_sx.v, 4, 'vale l\'ultima risposta');
});

test('il modulo del mattino distingue vuoto, nessun dolore e zona passata', () => {
  const c = nuova();
  c.S.sess = [sess(c, -1, { dol: 6, dolz: 'spalla_sx:6' })];
  const h = c.dolEditorMattino({}, giorno(c, 0), 'Dolore');
  assert.match(h, /Spalla sx: è passato\?/);
  assert.equal(c.dolMattinoCampi().dolm, null, 'non toccato: vuoto');
  c.dolNessuno('m');
  const p = c.dolMattinoCampi(); assert.equal(p.dolm, 0); assert.equal(p.dolmz, 'spalla_sx:0');
  c.dolEditorMattino({ dolm: 0, dolmz: '' }, giorno(c, 0), 'Dolore');
  assert.equal(c.dolMattinoCampi().dolm, 0, 'uno zero già detto resta');
});

test('sopra 5 gli esercizi della zona escono, non si scambiano; a meno che tu li rimetta', () => {
  const c = nuova();
  c.S.ben = [ben(c, 0, { dolm: 7, dolmz: 'spalla_sx:7' })];
  const lista = c.eserciziPer('A', 'casa'), p = c.proposteOggi(lista).find(x => x.tipo === 'zona');
  assert.ok(p.stop); assert.equal(p.cambi.length, 0); assert.ok(p.via.includes('Floor Press manubri'));
  const dopo = c.stoApplicaLista(lista);
  assert.ok(dopo.length < lista.length && dopo.every(x => !carica_(c, x.n, 'spalla_sx')));
  assert.ok(c.jollyBisogni(30, 'casa', false).every(x => !carica_(c, x.n, 'spalla_sx')), 'anche la jolly');
  c.stoDecidi(p.id, 'no');
  assert.equal(c.stoApplicaLista(lista).length, lista.length);
});

test('sinistra e destra portano fuori gli stessi esercizi', () => {
  const c = nuova();
  c.libTutti().forEach(n => ['spalla', 'gomito', 'polso', 'anca', 'ginocchio', 'caviglia'].forEach(z =>
    [false, true].forEach(l => assert.equal(c.esCarica(n, z + '_sx', l), c.esCarica(n, z + '_dx', l), n + ' ' + z))));
  c.libTutti().forEach(n => { const p = c.posDef(n); (p && p.no || []).forEach(z => { if (/_sx$/.test(z)) assert.ok(p.no.includes(z.replace('_sx', '_dx')), n); }); });
  ['Push-up', 'French Press', 'Face pull', 'Reverse Fly', 'Pike push-up', 'Dip alle parallele', 'Trazioni alla sbarra', 'Leg raise appeso', 'Side plank', 'Band pull-apart']
    .forEach(n => assert.ok(carica_(c, n, 'spalla_sx'), n));
  ['Box Squat', 'Glute bridge', 'Calf raise (BW)', 'Dead bug'].forEach(n => assert.ok(!carica_(c, n, 'spalla_sx'), n));
});

test('spalla a riposo: fuori da settimana, seduta, jolly, riscaldamento, revisione e Percorsi', () => {
  const c = nuova(), z = 'spalla_sx';
  assert.equal(c.riposoMetti(z, giorno(c, 20), 'tu'), '');
  const g = c.generaSettimana(41), liste = g.sedute.map(e => c.listaSeduta(e));
  assert.deepEqual(Array.from(g.sedute, e => e.d), ['B', 'D'], 'A e C sono tutte sulla spalla: non si mettono in calendario');
  liste.concat([c.listaPerOggi('A', 'casa'), c.listaPerOggi('B', 'casa'), c.jollyBisogni(45, 'casa', false)]).forEach(l => {
    assert.ok(l.length > 0, 'il resto del corpo si allena'); assert.ok(l.every(x => !carica_(c, x.n, z)), l.map(x => x.n).join(', ')); });
  ['A', 'B', 'C', 'D'].forEach(d => { const w = c.warmDi(d); assert.ok(w.length); w.forEach(x => assert.ok(!carica_(c, x.fig || x.n, z), d + ' ' + x.n)); });
  ['A', 'B', 'C', 'D'].forEach(d => c.revProposte(d).forEach(p => assert.ok(p.n === '#ordine' || !carica_(c, p.n, z), p.t)));
  assert.match(c.mkDoloreOggi('push-up')[0].t, /spalla sx a riposo/);
  assert.equal(c.mkRegoleOggi('push-up').ok, false);
  assert.equal(c.TGT.Petto[0], 0); assert.equal(c.TGT.Dorso[0], 0);
  assert.equal(c.TGT.Gambe[0], 10, 'le gambe restano intere');
});

test('la seduta di oggi parte senza gli esercizi fermi, anche ridotta', () => {
  const c = nuova(); c.riposoMetti('spalla_sx', giorno(c, 5), 'tu');
  c.startSession('A', false, true);
  if (c.S.draft) assert.ok(c.S.draft.ex.every(e => !carica_(c, e.n, 'spalla_sx')));
  c.S.draft = null; c.startSession('A', false, false);
  assert.ok(c.S.draft.ex.length && c.S.draft.ex.every(e => !carica_(c, e.n, 'spalla_sx')));
});

test('il riposo finisce alla data, poi due settimane di rientro graduale', () => {
  const c = nuova(), n = 'Floor Press manubri';
  c.S.riposi = [{ z: 'spalla_sx', dal: giorno(c, -20), al: giorno(c, 0), da: 'tu' }];
  assert.ok(c.riposoFermo(n)); assert.equal(c.riposoFermo(n, giorno(c, 1)), null, 'le sedute di domani lo sanno già');
  c.S.riposi[0].al = giorno(c, -2);
  c.S.log = [{ id: 'l', w: 36, date: giorno(c, -25), day: 'A', ex: n, load: 40, reps: [10, 10, 10, 10], top: true }];
  const x = { n, s: 4, lo: 6, hi: 10 };
  assert.equal(c.riposoLista([x])[0].s, 2); assert.equal(c.riposoLista([x], giorno(c, 7))[0].s, 3);
  assert.equal(c.riposoLista(c.riposoLista([x]))[0].s, 2, 'il taglio si fa una volta sola');
  assert.equal(c.riposoLista([x], giorno(c, 14))[0].s, 4);
  assert.equal(c.riposoCarico(x), 32, 'il 20% in meno di prima');
  c.S.riposi[0].dal = giorno(c, -5);
  assert.equal(c.riposoLista([x])[0].s, 4, 'sotto 7 giorni si riprende e basta');
});

test('una pausa non è un calo di forza né una settimana persa', () => {
  const c = nuova(), n = 'Floor Press manubri';
  const riga = (gg, kg) => ({ id: 'l' + gg, w: c.weekOf(giorno(c, gg)), date: giorno(c, gg), day: 'A', ex: n, side: '', band: '', load: kg, reps: [8, 8, 8, 8], rir: 2 });
  c.S.log = [riga(-33, 40), riga(-30, 40), riga(-27, 42), riga(-1, 32)];
  assert.equal(c.revEsercizio(n).stato, 'calo', 'senza riposo la revisione vede un calo');
  c.S.riposi = [{ z: 'spalla_sx', dal: giorno(c, -26), al: giorno(c, -3), da: 'tu' }];
  assert.equal(c.revEsercizio(n).sedute, 1); assert.notEqual(c.revEsercizio(n).stato, 'calo');
  c.S.riposi[0].al = giorno(c, 5);
  assert.equal(c.revEsercizio(n).stato, 'riposo'); assert.ok(!c.forzaStato().val.some(r => r.n === n));
  /* la settimana 39, tutta di riposo per la spalla: gambe e core bastano */
  const g = (ex, s, d) => ({ id: ex + d, w: 39, date: '27/10/2026', day: 'B', ex, side: '', band: '', load: 40, reps: Array(s).fill(10), rir: 2 });
  c.S.log = [g('Box Squat', 5, 1), g('RDL (Romanian Deadlift)', 5, 1), g('Reverse crunch', 6, 1)];
  c.S.sess = [{ id: 's', w: 39, date: '27/10/2026', day: 'B', mod: 'Pesi', sede: 'Casa', min: 50, en: 4 }];
  assert.equal(c.statoSettimana(39).stato, 'piena');
  c.S.riposi = []; c.riposoTgt(); assert.equal(c.statoSettimana(39).stato, 'rotta', 'senza riposo la stessa settimana è persa');
});

test('il coach mette e toglie il riposo; una zona sconosciuta si segnala', () => {
  const c = nuova();
  assert.equal(c.patchControllo({ ops: [{ op: 'riposo', z: 'spalla_sx', al: giorno(c, 10) }] })[0], null);
  assert.match(c.patchControllo({ ops: [{ op: 'riposo', z: 'spalla' }] })[0], /zona sconosciuta/);
  assert.match(c.patchControllo({ ops: [{ op: 'riposo', z: 'spalla_sx', al: giorno(c, -1) }] })[0], /data futura/);
  c.patchPreview(JSON.stringify({ ops: [{ op: 'riposo', z: 'spalla_sx', al: giorno(c, 10) }] })); c.patchApply();
  assert.ok(c.zonaFerma('spalla_sx')); assert.ok(c.riposoTestoCoach().some(x => /Zona a riposo: spalla sx/.test(x)));
  c.PLAN = c.buildPlan(); assert.equal(c.S.riposi.length, 1, 'non si riapplica a ogni ricostruzione');
  c.riposoOp({ op: 'riposo', z: 'spalla_sx', fine: true }); assert.ok(!c.zonaFerma('spalla_sx')); assert.equal(c.TGT.Petto[0], 10);
});

test('il riposo viaggia sul foglio con le impostazioni', () => {
  const c = nuova(); c.riposoMetti('polso_sx', giorno(c, 9), 'tu');
  const r = c.cfgRighe(true).find(x => x.gruppo === 'riposi'); assert.ok(r);
  const d = nuova(); d.cfgAdotta([r]); assert.ok(d.zonaFerma('polso_sx'));
});

test('Oggi: riposo in vista, domanda sul dolore, seduta vuota mai avviata', () => {
  const c = nuova();
  c.S.sess = [sess(c, -1, { dol: 6, dolz: 'ginocchio_dx:6' })];
  assert.match(c.viewOggi(), /Ginocchio dx: è passato\?/);
  c.riposoMetti('ginocchio_dx', '', 'tu');
  const h = c.viewOggi(); assert.match(h, /Ginocchio dx a riposo/); assert.doesNotMatch(h, /è passato\?/);
});
