const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 03/11/2026 e' martedi', settimana 40 (lun 02/11 ... dom 08/11); la 39 va dal 26/10 al 01/11 */
function ctx0() { const c = carica(); c.PLAN = c.buildPlan(); c.S.sess = []; c.S.log = []; c.S.pianoSett = {}; return c; }
const ses = (c, d, data, mod) => ({ id: 's' + d + data, w: c.weekOf(data), date: data, day: d, sede: 'Casa', mod: mod || 'Pesi', min: 60, en: 4 });
/* registra una seduta del piano con tutte le sue serie a RIR 2 */
function fai(c, d, data, l) {
  c.S.sess.push(ses(c, d, data, l === 'corpo' ? 'Corpo libero' : 'Pesi'));
  c.eserciziPer(d, l || 'casa').forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
    id: 'l' + d + data + i + sd, w: c.weekOf(data), date: data, day: d, ex: e.n, side: sd, band: '', load: e.L || 0,
    reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
}
const piano = (c, w, sedute) => { c.S.pianoSett[w] = { da: 'app', sedute: sedute.map(([d, data, l]) => ({ data, d, l: l || 'casa' })) }; };

test('piena: tutte le sedute del bersaglio', () => {
  const c = ctx0();
  [['A', '26/10/2026'], ['B', '27/10/2026'], ['C', '29/10/2026'], ['D', '31/10/2026']].forEach(([d, x]) => fai(c, d, x));
  assert.equal(c.statoSettimana(39).stato, 'piena');
});

test('piena anche con meno sedute, se tutti i gruppi arrivano al minimo', () => {
  const c = ctx0();
  fai(c, 'A', '26/10/2026'); fai(c, 'C', '28/10/2026'); fai(c, 'D', '30/10/2026');
  /* con A, C, D le gambe restano sotto: aggiungo 4 serie di squat alla D */
  c.S.log.push({ id: 'x', w: 39, date: '30/10/2026', day: 'D', ex: 'Box Squat', side: '', load: 28, reps: [8, 8, 8, 8], rirs: [2, 2, 2, 2], rir: 2 });
  c.S.log.push({ id: 'y', w: 39, date: '30/10/2026', day: 'D', ex: 'Side plank', side: '', load: 0, reps: [40, 40, 40, 40, 40, 40], rirs: [], rir: null });
  const s = c.statoSettimana(39);
  assert.deepEqual([...s.sotto], []);
  assert.equal(s.stato, 'piena');
});

test('mantenimento: ogni gruppo almeno un terzo del minimo, con qualsiasi numero di sedute (regola 7)', () => {
  const c = ctx0();
  fai(c, 'B', '26/10/2026'); fai(c, 'C', '29/10/2026');   /* nessun piano: contano i muscoli */
  const s = c.statoSettimana(39);
  assert.equal(s.stato, 'tenuta');
  assert.equal(c.STATO_SETT[s.stato].t, 'mantenimento');
  assert.deepEqual([...s.sottoMant], []);
  assert.ok(s.sotto.length > 0, 'qualche gruppo sotto il minimo');
  assert.equal(c.weekDone(39).ok, true);
  assert.equal(c.minMant('Petto'), 4); assert.equal(c.minMant('Core'), 2);
});

test('sotto: un gruppo resta sotto il terzo, anche con due sedute', () => {
  const c = ctx0();
  fai(c, 'A', '26/10/2026'); fai(c, 'C', '29/10/2026');   /* parte alta due volte: gambe a zero */
  const s = c.statoSettimana(39);
  assert.equal(s.stato, 'rotta');
  assert.equal(c.STATO_SETT[s.stato].t, 'sotto');
  assert.ok(s.sottoMant.includes('Gambe'));
  const c2 = ctx0(); fai(c2, 'A', '26/10/2026');
  assert.equal(c2.statoSettimana(39).stato, 'rotta', 'una seduta sola non basta');
});

test('la settimana in corso resta aperta finche\' il piano ha sedute da fare', () => {
  const c = ctx0();
  piano(c, 40, [['B', '02/11/2026'], ['C', '05/11/2026']]);
  fai(c, 'B', '02/11/2026');
  assert.equal(c.statoSettimana(40).stato, 'aperta');
  fai(c, 'C', '03/11/2026');   /* fatta oggi invece che giovedi': conta lo stesso */
  assert.equal(c.statoSettimana(40).stato, 'tenuta');
});

test('settimana di picco: E1 ed E2 fatte valgono come scarico (regola 55)', () => {
  const c = ctx0();
  piano(c, 39, [['E1', '26/10/2026'], ['E2', '28/10/2026']]);
  fai(c, 'E1', '26/10/2026'); fai(c, 'E2', '28/10/2026');
  const s = c.statoSettimana(39);
  assert.equal(s.scarico, true);
  assert.equal(s.stato, 'tenuta');
  const c2 = ctx0();
  piano(c2, 39, [['E1', '26/10/2026'], ['E2', '28/10/2026']]); fai(c2, 'E1', '26/10/2026');
  assert.equal(c2.statoSettimana(39).stato, 'rotta', 'E2 saltata: niente scarico');
});

test('catena: i mantenimenti contano, e dopo 3 di fila arriva l\'avviso', () => {
  const c = ctx0();
  const lun = w => c.settimanaDate(w).dal;
  const giorno = (w, k) => { const d = c.s2d(lun(w)); d.setDate(d.getDate() + k); return c.d2s(d); };
  /* 35 e 36 piene, 37 38 39 in mantenimento */
  [35, 36].forEach(w => ['A', 'B', 'C', 'D'].forEach((d, i) => fai(c, d, giorno(w, i * 2 > 6 ? 6 : i * 2))));
  [37, 38, 39].forEach(w => { fai(c, 'B', giorno(w, 0)); fai(c, 'C', giorno(w, 3)); });
  const k = c.streak();
  assert.equal(k.n, 5);
  assert.equal(k.tenute, 3);
  assert.equal(k.tenuteFila, 3);
  assert.equal(k.avviso, true);
  assert.equal(k.curOpen, true);
});

test('aderenza: sedute fatte su quelle del piano, non sempre su 4', () => {
  const c = ctx0();
  piano(c, 39, [['A', '26/10/2026'], ['C', '29/10/2026'], ['D', '31/10/2026']]);
  fai(c, 'A', '26/10/2026'); fai(c, 'C', '29/10/2026'); fai(c, 'D', '31/10/2026');
  const k = c.kpi(39);
  assert.equal(k.previste, 3);
  assert.equal(k.ader, 100);
  const c2 = ctx0(); fai(c2, 'A', '26/10/2026');
  assert.equal(c2.kpi(39).previste, 4);
  assert.equal(c2.kpi(39).ader, 25);
});

test('rischio: i gruppi che a fine settimana resterebbero sotto il mantenimento', () => {
  const c = ctx0();
  c.S.dispo = { 40: {} }; c.dateSettimana(40).forEach(d => { c.S.dispo[40][d] = 'no'; });
  const r = c.rischioSettimana(40);
  assert.equal(r.serve, 1);
  assert.equal(r.gruppi.length, 7, 'nessuna seduta e nessun giorno libero');
  const sd = c.seduta30();
  assert.ok(sd, 'oggi si puo\' fare');
  assert.equal(sd.l, 'corpo');
  const lista = c.listaSeduta(sd);
  assert.ok(c.minutiSeduta(lista) <= 30 * c.TOLL);
  lista.forEach(x => assert.ok(!x.b && !(x.L > 0), x.n));
  /* con due giorni liberi davanti non c'e' rischio */
  c.S.dispo[40]['05/11/2026'] = 'casa'; c.S.dispo[40]['07/11/2026'] = 'fuori';
  assert.equal(c.rischioSettimana(40).serve, 0);
});

test('nel pianificatore, 30 minuti a corpo libero in piu\' avvicinano il mantenimento', () => {
  const c = ctx0();
  c.S.dispo = { 40: {} }; c.dateSettimana(40).forEach(d => { c.S.dispo[40][d] = 'no'; });
  c.S.dispo[40]['05/11/2026'] = 'casa';
  c.sheet = () => {}; c.toast = () => {};
  c.pianoApri();
  assert.equal(c.PS.sedute.length, 1);
  const sotto = () => { const b = c.bilancioDa(c.PS.g); return Object.keys(b.gruppi).filter(g => b.gruppi[g].tot < c.minMant(g)).length; };
  const prima = sotto();
  assert.equal(c.statoPrevisto(40, c.PS.sedute, c.bilancioDa(c.PS.g)), 'rotta');
  c.piano30();
  assert.equal(c.PS.sedute.length, 2);
  const nuova = c.PS.sedute.find(e => e.data !== '05/11/2026');
  assert.equal(nuova.l, 'corpo');
  assert.equal(nuova.t, 30);
  assert.ok(sotto() < prima, 'meno gruppi sotto il terzo');
});

test('seduta jolly: tempo, luogo e pasto vicino (regola 81)', () => {
  const c = ctx0();
  /* 5.9: anche 75′ (3 sedute total body da 75′ chiudono la settimana) */
  assert.deepEqual([...c.TEMPI], [15, 30, 45, 60, 75, 90]);
  assert.equal(c.tempoVicino(20), 15); assert.equal(c.tempoVicino(40), 45); assert.equal(c.tempoVicino(70), 75); assert.equal(c.tempoVicino(80), 75);
  [[30, 'casa', 'casa'], [45, 'casa', 'corpo'], [60, 'fuori', 'bande'], [30, 'fuori0', 'corpo']].forEach(([t, po, l]) => {
    const sd = c.sedutaJolly(t, po, l, false);
    assert.ok(sd, t + ' ' + l);
    assert.equal(sd.l, l); assert.equal(sd.data, c.today()); assert.equal(sd.t, t);
    const lista = c.listaSeduta(sd);
    assert.ok(c.minutiSeduta(lista) <= t * c.TOLL + 0.5, t + ' ' + l + ': ' + c.minutiSeduta(lista).toFixed(1));
    if (l !== 'casa') lista.forEach(x => assert.ok(!(x.L > 0), x.n + ' senza pesi'));
  });
  const corta = c.listaSeduta(c.sedutaJolly(15, 'casa', 'corpo', false));
  assert.ok(corta.length >= 1 && corta.length <= 3);
  const vicino = c.listaSeduta(c.sedutaJolly(45, 'casa', 'corpo', true));
  assert.ok(vicino.length > 0);
  vicino.forEach(x => assert.ok(!c.vicinoPastoNo(x.n), x.n + ' vicino al pasto'));
});

test('seduta jolly: entra nel piano al posto della stessa seduta di un altro giorno', () => {
  const c = ctx0();
  piano(c, 40, [['A', '02/11/2026'], ['B', '05/11/2026'], ['C', '06/11/2026'], ['D', '07/11/2026']]);
  c.startSession = () => {}; c.toast = () => {};
  /* lunedi' la A e' saltata: oggi (martedi') 30' a corpo libero */
  const sd = c.sedutaJolly(30, 'casa', 'corpo', false);
  c.avviaJolly(sd);
  const sed = c.S.pianoSett[40].sedute;
  assert.equal(sed.filter(e => e.data === c.today()).length, 1);
  assert.equal(sed.filter(e => e.d === sd.d).length, 1, 'la stessa seduta non resta anche in un altro giorno');
  assert.ok(!sed.some(e => e.data === '02/11/2026'), 'la saltata esce dal piano');
  assert.equal(c.S.tempo[40][c.today()], 30);
});

test('il piano del coach segna o toglie la settimana di picco (5.1.1)', () => {
  const c = ctx0();
  c.S.picco = { 40: true };
  assert.deepEqual([...c.giorniSettimana(40)], ['E1', 'E2']);
  c.pianoApplica({ op: 'settimana', w: 40, sedute: [{ g: 'mer', d: 'B', l: 'casa', t: 45 }, { g: 'gio', d: 'A', l: 'casa', t: 30 }] });
  assert.ok(!c.S.picco[40], 'con sedute A-D il picco si toglie');
  assert.deepEqual([...c.giorniSettimana(40)], ['A', 'B', 'C', 'D']);
  c.pianoApplica({ op: 'settimana', w: 41, sedute: [{ g: 'lun', d: 'E1', l: 'casa', t: 30 }, { g: 'mer', d: 'E2', l: 'casa', t: 30 }] });
  assert.equal(c.S.picco[41], true, 'solo E1 ed E2: picco');
  c.pianoApplica({ op: 'settimana', w: 41, picco: false, sedute: [{ g: 'lun', d: 'E1', l: 'casa', t: 30 }] });
  assert.ok(!c.S.picco[41], 'picco false lo toglie comunque');
});

test('aderenza con il piano rifatto a meta\' settimana (5.1.2)', () => {
  const c = ctx0();
  fai(c, 'E1', '02/11/2026'); fai(c, 'C', '03/11/2026');
  piano(c, 40, [['B', '04/11/2026'], ['A', '05/11/2026']]);
  let k = c.kpi(40);
  assert.equal(k.previste, 4, '2 del piano + 2 gia\' fatte fuori dal piano');
  assert.equal(k.ader, 50);
  fai(c, 'B', '04/11/2026');
  k = c.kpi(40);
  assert.equal(k.previste, 4); assert.equal(k.ader, 75);
});

test('tempi della seduta dai dati reali (proposta 42)', () => {
  const c = ctx0();
  const base = c.minutiSeduta(c.PLAN.C.ex);
  /* complementari che recuperano il 50% in piu' del previsto, 6 esercizi negli ultimi 28 giorni */
  const compl = Object.keys(c.EX).filter(n => c.meta(n).t === 'compl' && !c.meta(n).sec && !c.meta(n).uni).slice(0, 6);
  compl.forEach((n, i) => { const d = c.defPerNome(n); const prev = c.secSerieBase(Object.assign({}, d, { n }));
    c.S.log.push({ id: 't' + i, w: 40, date: '02/11/2026', day: 'C', ex: n, side: '', load: 10, reps: [10, 10, 10], rir: 2, rec: prev * 1.5 }); });
  const f = c.fattoriTempo();
  assert.ok(Math.abs(f.compl.v - 1.5) < 0.01, JSON.stringify(f));
  assert.ok(!f.comp, 'pochi dati sui multiarticolari: fattore 1');
  assert.ok(c.minutiSeduta(c.PLAN.C.ex) > base);
  /* fattore fra 0,8 e 2 */
  c.S.log.forEach(r => { r.rec = r.rec * 10; }); c.S.log.push({ id: 'z', w: 40, date: '02/11/2026', day: 'C', ex: 'Box Squat', side: '', load: 0, reps: [1], rir: 2 });
  assert.equal(c.fattoriTempo().compl.v, 2);
});

test('cambi di dischi: fra esercizi con carichi diversi, non per bande o corpo libero', () => {
  const c = ctx0();
  const L = [{ n: 'Floor Press manubri', s: 3, L: 20 }, { n: 'Rematore manubri', s: 3, L: 20 }, { n: 'Shoulder Press manubri', s: 3, L: 14 }, { n: 'Push-up', s: 3 }, { n: 'Curl bicipiti manubri', s: 3, L: 8 }];
  assert.equal(c.cambiDischi(L), 2, '20 -> 20 nessun cambio, 20 -> 14 uno, il push-up no, 14 -> 8 uno');
  const senza = c.minutiSeduta(L.map(x => Object.assign({}, x, { L: 0 })));
  assert.ok(Math.abs(c.minutiSeduta(L) - senza - 2 * c.CAMBIO_DISCHI_S / 60) < 0.01);
});
