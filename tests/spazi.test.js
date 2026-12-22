const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.16 (22/12/2026): camminate e routine solo dove c'e' spazio nella settimana, anche dopo che
   l'hai cambiata; proposte 54-57. Dati sintetici: settimana 40 = lunedi' 02/11/2026. */
const W = 40;
function nuovo(g, h) {
  const c = carica({ now: new Date(2026, 10, g || 2, h || 8).getTime() });
  Object.assign(c.S, { sess: [], log: [], ben: [], mis: [], mob: [], aerob: {}, pianoSett: {}, dispo: {}, tempo: {}, patches: [] });
  c.S.profilo = { altezza: 175, anno: 1980, sesso: 'M' };
  c.PLAN = c.buildPlan();
  return c;
}
const D = (c, i, w) => c.dateSettimana(w || W)[i];
/* A lun e D mar previste a casa, mer e ven occupati, gio B e sab C con 30' fuori, dom libera 30' */
function settimana(c) {
  c.S.dispo[W] = { [D(c, 2)]: 'no', [D(c, 3)]: 'fuori', [D(c, 4)]: 'no', [D(c, 5)]: 'fuori', [D(c, 6)]: 'fuori' };
  c.S.tempo[W] = { [D(c, 0)]: 60, [D(c, 1)]: 60, [D(c, 3)]: 30, [D(c, 5)]: 30, [D(c, 6)]: 30 };
  c.S.pianoSett[W] = { ts: 1, da: 'app', sedute: [
    { data: D(c, 0), d: 'A', l: 'casa' }, { data: D(c, 1), d: 'D', l: 'casa' }, { data: D(c, 3), d: 'B', l: 'bande' }, { data: D(c, 5), d: 'C', l: 'bande' }] };
}
const date = p => [...p.cam].map(x => x.data);
const righe = (c, n, load, reps, gg, day) => gg.map((g, i) => ({ id: n + i, w: c.weekOf(giorno(c, g)), date: giorno(c, g), day: day || 'A', ex: n, side: '', band: '', load, reps: Array.isArray(reps[0]) ? reps[i] : reps, rir: 2, top: false, note: '' }));

test('spazi: niente camminata nei giorni occupati o pieni; quello che non ci sta si dice', () => {
  const c = nuovo(); settimana(c);
  const p = c.aerobPiano(W);
  assert.deepEqual(date(p), [D(c, 6)], 'solo domenica ha posto');
  assert.equal(p.cam[0].min, 30);
  assert.equal(p.fuori, 60);
  assert.equal(c.spGiorno(W, D(c, 2)).testo, 'occupato');
});

test('spazi: cambio la settimana e la proposta cambia da sola', () => {
  const c = nuovo(); settimana(c);
  c.S.dispo[W][D(c, 2)] = 'casa'; c.S.tempo[W][D(c, 2)] = 45;
  let p = c.aerobPiano(W);
  assert.deepEqual(date(p), [D(c, 2), D(c, 6)]);
  assert.ok(p.cam.every(x => x.min <= c.spGiorno(W, x.data).min), 'mai piu\' dello spazio del giorno');
  /* sposto la seduta di giovedi' al mercoledi': il posto passa a giovedi' */
  c.S.pianoSett[W].sedute[2].data = D(c, 2); c.S.pianoSett[W].sedute[2].l = 'casa';
  p = c.aerobPiano(W);
  assert.ok(date(p).includes(D(c, 3)) && !date(p).includes(D(c, 2)));
});

test('spazi: «Adatta la settimana» conta i giorni non ancora salvati', () => {
  const c = nuovo(); settimana(c);
  const o = { dispo: Object.assign({}, c.S.dispo[W], { [D(c, 4)]: 'casa' }), tempo: Object.assign({}, c.S.tempo[W], { [D(c, 4)]: 60 }) };
  assert.ok(date(c.aerobPiano(W, c.seduteDelPiano(W), o)).includes(D(c, 4)));
  assert.ok(!date(c.aerobPiano(W)).includes(D(c, 4)));
});

test('spazi: dopo la seduta conta la durata vera', () => {
  const c = nuovo(2, 12); settimana(c); c.S.tempo[W][D(c, 0)] = 90;
  c.S.sess = [{ id: 's', w: W, date: D(c, 0), day: 'A', mod: 'Pesi', min: 83, en: 5 }];
  assert.equal(c.spGiorno(W, D(c, 0)).min, 7);
  c.S.sess[0].min = 50;
  assert.equal(c.spGiorno(W, D(c, 0)).min, 40);
});

test('spazi: la tua scelta vince, anche in un giorno occupato, e va sul foglio', () => {
  const c = nuovo(); settimana(c);
  c.spToccaCam(D(c, 2));
  assert.ok(date(c.aerobPiano(W)).includes(D(c, 2)));
  c.spToccaCam(D(c, 6));
  assert.ok(!date(c.aerobPiano(W)).includes(D(c, 6)), 'tolta');
  assert.ok(c.S.cfgTs.settimane > 0);
  const v = JSON.parse(JSON.stringify(c.CFG_GRUPPI.settimane()));
  c.S.spazi = {}; c.cfgApplica('settimane', v);
  assert.equal(c.S.spazi[W][D(c, 2)].cam, 30);
});

test('spazi: recupero basso oggi, la camminata svelta va su un altro giorno', () => {
  const c = nuovo(8, 9); settimana(c);   /* domenica */
  c.S.tempo[W][D(c, 6)] = 60;
  c.S.ben.push({ date: giorno(c, 0), w: W, sonno: 7.5, mal: 'collo' });
  assert.ok(c.spPrudente());
  const p = c.aerobPiano(W);
  assert.equal(p.oggi, null); assert.ok(p.tranquilla);
  assert.match(c.cardCamminata(), /passo tranquillo/); assert.doesNotMatch(c.cardCamminata(), /Test dei 2 km/);
});

test('routine gobba: solo con spazio, mai dopo una seduta oltre 75′, al massimo 3 volte', () => {
  const c = nuovo(2, 12); settimana(c); c.S.tempo[W][D(c, 0)] = 90;
  c.S.sess = [{ id: 's', w: W, date: D(c, 0), day: 'A', mod: 'Pesi', min: 83, en: 5 }];
  assert.ok(![...c.spGobba(W)].includes(D(c, 0)));
  const l = nuovo(); [0, 1, 2, 3, 4, 5, 6].forEach(i => { (l.S.tempo[W] = l.S.tempo[W] || {})[D(l, i)] = 90; });
  l.S.pianoSett[W] = { ts: 1, sedute: [] };
  assert.equal(l.spGobba(W).length, 3);
});

test('54a: un range appena cambiato resta fermo per 3 sedute, poi si riparla', () => {
  const c = nuovo(20);
  c.S.log = righe(c, 'Floor Press manubri', 18, [8, 8, 8, 8], [-16, -12, -8, -4]);
  const r = c.revProposte('A').find(x => x.tipo === 'range'); assert.ok(r);
  c.revApplica('A', [r.id]);
  assert.ok(!c.revProposte('A').some(x => x.tipo === 'range' && x.n === r.n), 'niente giro a vuoto');
  assert.ok(c.revRangeFermo('A', r.n));
  c.S.patches[0].ts = giorno(c, -12); delete c.S.patches[0].ops[0]._ts;
  assert.equal(c.revRangeFermo('A', r.n), false, 'tre sedute dopo si puo\' rivedere');
});

test('54b e 54c: gradino di 2 kg sui manubri; a corpo libero ripetizioni in salita non sono stallo', () => {
  const c = nuovo(20);
  c.libTutti().filter(n => c.libInfo(n).eq === 'manubri').forEach(n => assert.equal(c.stepOf(n), 2, n));
  c.S.log = righe(c, 'Dip alle parallele', 0, [[6, 6, 5], [7, 6], [7, 7, 7]], [-9, -6, -2]);
  assert.notEqual(c.revEsercizio('Dip alle parallele').stato, 'stallo');
});

test('55: l\'agenda dice gli stessi esercizi e minuti della seduta adattata', () => {
  const c = nuovo(5, 9); settimana(c);
  c.S.pianoSett[W].sedute[2].via = ['Calf raise (BW)'];
  const v = c.agendaVoci().find(x => x.k === 'seduta'), l = c.listaSeduta(c.pianoDelGiorno(c.today()));
  assert.match(v.d, new RegExp('^' + l.length + ' eserciz'));
  assert.ok(v.d.includes('circa ' + Math.round(c.minutiSeduta(l)) + ' minuti'));
});

test('56: misure strane si fermano, due letture fanno la media', () => {
  const c = nuovo(20);
  c.S.mis = [{ w: 41, date: '10/11/2026', vita: 80, bic: 30, coscia: 50, torace: 95 }];
  const k = r => [...c.controlloMis(Object.assign({ date: c.today() }, r.v), r.l)].join(' ');
  assert.match(k({ v: { vita: 189 } }), /fuori scala/);
  assert.match(k({ v: { bic: 34 } }), /4 cm dall'ultima/);
  assert.match(k({ v: { vita: 80.5 }, l: { vita: [79, 82] } }), /due letture/);
  assert.equal(k({ v: { vita: 81, bic: 30.5 }, l: { vita: [80.8, 81.2] } }), '');
  assert.equal(c.misMedia(80, 81), 80.5); assert.equal(c.misMedia(80, null), 80);
});

test('56: rotazione toracica in cm; i gradi vecchi restano sul foglio', () => {
  const c = nuovo(20);
  assert.equal(c.MOB.find(t => t.k === 'torc').u, 'cm');
  c.SYNC.adopt({ mob: [{ date: '10/11/2026', w: '41', tor_s: '100', tor_d: '110', cav_s: '9', cav_d: '9' }] });
  assert.equal(c.S.mob[0].tor_s, 100);
  assert.equal(c.SYNC.payloadAll().mob[0].tor_d, 110);
  assert.ok(!c.diagnose().some(x => x.k === 'mob'));
});

test('57: i traguardi arrivano dalla patch, non dal codice', () => {
  const c = nuovo(20); assert.equal(c.cardTraguardi(), '');
  c.S.ben = [-3, -2, -1].map(g => ({ date: giorno(c, g), w: c.weekOf(giorno(c, g)), peso: 80 }));
  c.S.patches = [{ ts: '01/11/2026', ops: [{ op: 'obiettivi', dal: '02/11/2026', al: '31/01/2027', voci: [{ k: 'peso', da: 78, a: [79, 81] }, { k: 'piene', a: 8 }, { k: 'carico', n: 'Box Squat', a: 30 }] }] }];
  c.PLAN = c.buildPlan();
  assert.match(c.cardTraguardi(), /✓ 80 kg/); assert.match(c.cardTraguardi(), /Settimane piene/);
  assert.match(c.obControllo({ dal: 'x' }), /servono/);
});

test('57: scarico dopo 8 settimane; serie ridotte, carichi uguali, niente jolly', () => {
  const c = nuovo(4, 9), w = W;
  for (let k = 9; k >= 0; k--) for (let i = 0; i < 6; i++) c.S.log.push({ id: k + '-' + i, w: w - k, date: c.dateSettimana(w - k)[0], day: 'A', ex: 'Floor Press manubri', side: '', band: '', load: 20, reps: [10, 10, 10, 10], rir: 1 });
  c.S.sess.push({ id: 's', w, date: D(c, 0), day: 'A', mod: 'Pesi', min: 60, en: 4 });
  assert.equal(c.scaricoDa(), 9);
  assert.equal(c.scaricoProposta().w, w + 1);
  assert.match(c.cardScarico(), /regola 9/);
  const pieno = c.generaSettimana(w + 1); c.S.scarico = { [w + 1]: 1 };
  const g = c.generaSettimana(w + 1), s = x => x.sedute.reduce((a, e) => a + c.serieTot(c.listaSeduta(e)), 0);
  c.S.scarico = {}; const S0 = c.giorniBase().reduce((a, d) => a + c.serieTot(c.PLAN[d].ex), 0); c.S.scarico = { [w + 1]: 1 };
  assert.equal(g.sedute.length, pieno.sedute.length);
  assert.ok(s(g) / S0 > 0.5 && s(g) / S0 < 0.7, 'circa il 40% in meno: ' + s(g) + ' su ' + S0);
  assert.equal(c.scaricoProposta(), null);
  assert.deepEqual([...c.jollyDaProporre(w + 1)], []);
});

/* 5.17: lo storico entra nella scelta. giorno i (0 = lunedi') con recupero basso nelle 6 settimane prima */
function storico(c, basso) {
  for (let k = 1; k <= 6; k++) for (let i = 0; i < 7; i++) c.S.ben.push({ date: D(c, i, W - k), w: W - k, sonno: i === basso ? 5 : 7.5 });
}
test('5.17: un giorno di solito difficile va in fondo, ma non e\' vietato', () => {
  const c = nuovo(); settimana(c); storico(c, 6);
  assert.ok(c.spStorico(D(c, 6)).difficile); assert.ok(!c.spStorico(D(c, 2)).difficile);
  assert.deepEqual(date(c.aerobPiano(W)), [D(c, 6)], 'se c\'e\' solo quello, resta');
  assert.match(c.spRiga(W), /di solito recupero basso, 6 su 6/);
  c.S.dispo[W][D(c, 2)] = 'casa'; c.S.dispo[W][D(c, 4)] = 'casa'; c.S.tempo[W][D(c, 2)] = 60; c.S.tempo[W][D(c, 4)] = 60;
  c.aerobTarget = () => 60; c.aerobDurate = () => [30, 30];
  assert.deepEqual(date(c.aerobPiano(W)), [D(c, 2), D(c, 4)]);
});
test('5.17: senza posto dice quali giorni liberare, mai quelli difficili o con le gambe', () => {
  const c = nuovo(); settimana(c); storico(c, 4);
  const l = [...c.spLibera(W, c.aerobPiano(W))];
  assert.ok(l.includes(D(c, 2)) && !l.includes(D(c, 4)) && l.length <= 2);
  const f = c.aerobForza(W); l.forEach(d => assert.notEqual(f[d], true));
  assert.ok(!/undefined|NaN/.test(c.spTestoCoach(W) + c.spRiga(W)));
});
test('5.17: con pochi dati niente giudizi sui giorni', () => {
  const c = nuovo(); settimana(c);
  c.S.ben = [1, 2, 3].map(k => ({ date: D(c, 6, W - k), w: W - k, sonno: 5 }));
  assert.equal(c.spStorico(D(c, 6)).difficile, false);
});
test('5.17: durata fino a 30′ se si cammina poco; l\'ora evita pasti e seduta', () => {
  const c = nuovo(); assert.equal(c.spCamMax(W), 30);
  c.aerobSett = () => 90; assert.equal(c.spCamMax(W), 45);
  c.S.sess = [1, 3, 5, 8, 10].map(g => ({ id: 's' + g, w: W - 1, date: giorno(c, -g), day: 'A', mod: 'Pesi', min: 60, ora: '10:05' }));
  assert.equal(c.spOra(D(c, 3), null), '10:15');
  assert.equal(c.spOra(D(c, 3), { ora: '10:00' }), '13:30');
});
