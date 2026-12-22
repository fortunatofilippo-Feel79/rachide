const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 4.19: il coach che rivede le sedute — stato delle progressioni, equilibrio fra i gruppi,
   regole che il coach cambia, camminate e corse, riscaldamenti, seduta accorciata */
const nuovo = (patches) => { const c = carica(); c.S.patches = patches || []; c.PLAN = c.buildPlan(); return c; };
const riga = (c, gg, ex, load, reps, extra) => Object.assign({ id: ex + gg, w: c.weekOf(giorno(c, gg)), date: giorno(c, gg), day: 'A', ex, side: '',
  band: '', load, reps, rir: 2, top: false, note: '' }, extra || {});

test('stallo: tre sedute allo stesso carico senza chiudere il range, e il cambio con lo stesso schema', () => {
  const c = nuovo();
  c.S.log = [-16, -12, -8, -4].map(g => riga(c, g, 'Box Squat', 28, [8, 8, 8], { day: 'B' }));
  const r = c.revEsercizio('Box Squat');
  assert.equal(r.stato, 'stallo');
  assert.equal(r.sedute, 4);
  const s = c.revProposte('B').find(x => x.tipo === 'sost');
  assert.ok(s, 'propone un cambio');
  const con = s.ops[0].con;
  assert.equal(s.ops[0].op, 'sostituisci');
  assert.equal(con, 'Goblet squat', 'stesso schema, stesso attrezzo, sempre multiarticolare');
  assert.match(s.why, /stallo/);
});

test('stallo su un multiarticolare senza un gemello di casa: cambia il range, non l\'esercizio', () => {
  const c = nuovo();
  c.S.log = [-16, -12, -8, -4].map(g => riga(c, g, 'Floor Press manubri', 20, [8, 8, 8, 8]));
  assert.equal(c.revVariante('Floor Press manubri', 'A').buono, false, 'le croci o la banda non sostituiscono la floor press');
  assert.equal(c.revBase('Floor Press (volume)'), c.revBase('Floor Press manubri'));
  const s = c.revProposte('A').find(x => x.tipo === 'range');
  assert.ok(s);
  assert.deepEqual(JSON.parse(JSON.stringify(s.ops[0])), { op: 'set', d: 'A', n: 'Floor Press manubri', lo: 10, hi: 12 });
  assert.match(s.why, /Schoenfeld 2021/);
});

test('in salita non si cambia niente; il blocco lungo senza salita si', () => {
  const c = nuovo();
  c.S.log = [riga(c, -12, 'Floor Press manubri', 18, [10, 10, 10, 10], { top: true }), riga(c, -8, 'Floor Press manubri', 20, [8, 8, 8, 8]), riga(c, -4, 'Floor Press manubri', 20, [9, 9, 9, 9])];
  assert.equal(c.revEsercizio('Floor Press manubri').stato, 'salita');
  assert.ok(!c.revProposte('A').some(x => x.tipo === 'sost'));
  /* sette settimane allo stesso punto, con oscillazioni che non fanno stallo */
  const c2 = nuovo();
  c2.S.log = [-49, -42, -35, -28, -21, -14, -7].map((g, i) => riga(c2, g, 'Rematore manubri', 20, i % 2 ? [9, 9, 9, 9] : [8, 8, 8, 8]));
  const r2 = c2.revEsercizio('Rematore manubri');
  assert.ok(r2.sett >= 6 && r2.stato !== 'salita', JSON.stringify(r2));
  const p2 = c2.revProposte('A').find(x => x.n === 'Rematore manubri' && (x.tipo === 'sost' || x.tipo === 'range'));
  assert.ok(p2 && /blocco finito|stallo/.test(p2.why), 'a fine blocco si cambia qualcosa');
});

test('al massimo maxCambi esercizi cambiati per seduta', () => {
  const c = nuovo([{ ts: 'x', ops: [{ op: 'regole', maxCambi: 1 }] }]);
  c.S.log = [].concat(...['Floor Press manubri', 'Rematore manubri', 'Shoulder Press manubri'].map(n => [-16, -12, -8, -4].map(g => riga(c, g, n, 20, [8, 8, 8]))));
  assert.equal(c.revProposte('A').filter(x => x.tipo === 'sost' || x.tipo === 'range').length, 1);
});

test('i gruppi: sotto il range una serie in piu\', sopra una in meno, prima sugli isolamenti', () => {
  const c = nuovo();
  /* due settimane: Petto basso, Tricipiti alto */
  const righe = [];
  for (const g of [-10, -3]) {
    righe.push(riga(c, g, 'Floor Press manubri', 20, [8, 8, 8]));
    righe.push(riga(c, g, 'French Press', 16, [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]));
  }
  c.S.log = righe;
  const gr = Object.fromEntries(c.revGruppi().map(g => [g.g, g]));
  assert.equal(gr.Petto.stato, 'sotto');
  assert.equal(gr.Tricipiti.stato, 'sopra');
  const ps = c.revProposte('A');
  const piu = ps.find(x => x.tipo === 'piu' && c.meta(x.n).g === 'Petto');
  assert.ok(piu, JSON.stringify(ps.map(x => x.t)));
  assert.equal(piu.ops[0].s, c.PLAN.A.ex.find(x => x.n === piu.n).s + 1);
  const meno = ps.find(x => x.tipo === 'meno');
  assert.equal(meno.n, 'French Press', 'il tricipite scende sull\'isolamento');
  assert.ok(ps.reduce((a, x) => a + (x.tipo === 'nuovo' ? 2 : x.tipo === 'piu' ? 1 : 0), 0) <= c.REG.maxSerie, 'al massimo maxSerie serie aggiunte');
});

test('Sì scrive una patch dell\'app; No la toglie per 14 giorni', () => {
  const c = nuovo();
  c.S.log = [-16, -12, -8, -4].map(g => riga(c, g, 'Box Squat', 28, [8, 8, 8], { day: 'B' }));
  const ps = c.revProposte('B'), s = ps.find(x => x.tipo === 'sost');
  assert.equal(c.revApplica('B', [s.id]), 1);
  const pt = c.S.patches[c.S.patches.length - 1];
  assert.equal(pt.app, true);
  assert.match(pt.nota, /Seduta B preparata/);
  assert.ok(c.PLAN.B.ex.some(x => x.n === s.ops[0].con));
  assert.ok(c.S.cfgTs.revisione && c.S.cfgTs.patches);
  /* No: sparisce, e il gruppo revisione la porta sul foglio */
  const c2 = nuovo();
  c2.S.log = c.S.log;
  const id = c2.revProposte('B')[0].id;
  c2.revDecidi(id, 'no');
  assert.ok(!c2.revProposte('B').some(x => x.id === id));
  const v = JSON.parse(JSON.stringify(c2.CFG_GRUPPI.revisione()));
  const c3 = nuovo(); c3.cfgApplica('revisione', v);
  assert.equal(c3.S.revDec[id].r, 'no');
});

test('regole: il coach le cambia con una patch, annullata la patch tornano di fabbrica', () => {
  const op = { op: 'regole', stallo: 4, maxCambi: 1, prio: ['Petto', 'Pippo'], tgt: { Core: [8, 14], Nessuno: [1, 2] } };
  const c = nuovo([{ ts: 'x', ops: [op] }]);
  assert.equal(c.REG.stallo, 4);
  assert.deepEqual([...c.REG.prio], ['Petto']);
  assert.deepEqual([...c.TGT.Core], [8, 14]);
  assert.match(c.regTesto(), /cambiate dal coach: stallo 4/);
  assert.match(c.previewPatch({ ops: [op] })[0], /Regole della revisione/);
  assert.match(c.patchControllo({ ops: [{ op: 'regole', pippo: 1 }] })[0], /sconosciuta/);
  assert.match(c.patchControllo({ ops: [op] })[0], /prio|gruppo/);
  c.S.patches = []; c.PLAN = c.buildPlan();
  assert.equal(c.REG.stallo, 3);
  assert.deepEqual([...c.TGT.Core], [6, 12]);
  /* limiti: una regola assurda resta dentro i margini */
  const c2 = nuovo([{ ts: 'x', ops: [{ op: 'regole', stallo: 99, coppie: 0 }] }]);
  assert.equal(c2.REG.stallo, 8);
  assert.equal(c2.REG.coppie, 1.1);
});

test('camminate e corse negli altri giorni: card su Oggi, Fatta e Non oggi, sul foglio', () => {
  const op = { op: 'attivita', tipo: 'corsetta', giorni: [], min: 25, nota: 'ritmo da parlare' };
  op.giorni = [new Date(2026, 10, 3).getDay() === 2 ? 'mar' : 'mer'];
  const c = nuovo([{ ts: '03/11/2026', ops: [op] }]);
  assert.equal(c.today(), '03/11/2026');
  assert.equal(c.ggDi(c.today()), 'mar');
  assert.equal(c.attOggi().length, 1);
  assert.match(c.cardAttivita(), /Corsetta · 25′[\s\S]*ritmo da parlare[\s\S]*Fatta/);
  assert.match(c.previewPatch({ ops: [op] })[0], /Corsetta 25′ il mar/);
  c.attSegna('corsetta', 25);
  assert.equal(c.attFatta(c.today(), 'corsetta'), 25);
  assert.match(c.cardAttivita(), /fatta ✓/);
  assert.match(c.attTesto(), /1 fatte su 1/);
  assert.ok(c.S.cfgTs.revisione);
  assert.match(c.patchControllo({ ops: [{ op: 'attivita', tipo: 'nuoto', giorni: ['mar'] }] })[0], /tipo sconosciuto/);
  /* giorni vuoti: tolta */
  const c2 = nuovo([{ ts: 'x', ops: [op] }, { ts: 'y', ops: [{ op: 'attivita', tipo: 'corsetta', giorni: [] }] }]);
  assert.equal(c2.attOggi().length, 0);
  assert.equal(c2.cardAttivita(), '');
});

test('riscaldamento del coach: per una seduta o per tutte, e si torna a quello di base', () => {
  const v = [{ n: 'Cyclette', d: 'agile', sec: 180 }, { n: 'Attivazione del giorno' }];
  const c = nuovo([{ ts: 'x', ops: [{ op: 'riscaldamento', d: 'B', v }] }]);
  const b = c.warmDi('B');
  assert.deepEqual(b.map(x => x.n), ['Cyclette', 'Attivazione del giorno'], 'dalla 5.14 l\'avvicinamento e\' spento di base, anche in quello del coach');
  assert.ok(b[1].d.length > 5, 'l\'attivazione prende il testo del giorno');
  assert.equal(c.warmDi('A').length, c.WARM.length, 'le altre sedute: quello di base');
  const cA = nuovo([{ ts: 'x', ops: [{ op: 'riscaldamento', d: 'B', v, avvicinamento: true }] }]);
  assert.deepEqual(cA.warmDi('B').map(x => x.n), ['Cyclette', 'Attivazione del giorno', 'Serie di avvicinamento'], 'acceso dal coach, si aggiunge anche al suo');
  assert.match(c.previewPatch({ ops: [{ op: 'riscaldamento', d: 'B', v }] })[0], /Riscaldamento della seduta B: Cyclette 180″/);
  assert.match(c.briefing(), /Riscaldamenti del coach: B \(Cyclette, Attivazione del giorno\)/);
  c.startSession('B', false, false, 'casa');
  assert.equal(c.S.draft.warm.length, 2);
  c.S.draft = null;
  const c2 = nuovo([{ ts: 'x', ops: [{ op: 'riscaldamento', v }] }, { ts: 'y', ops: [{ op: 'riscaldamento', base: true }] }]);
  assert.equal(c2.warmDi('B').length, c2.WARM.length - 2, 'quello di base: B senza le voci per le spalle');
  const c3 = nuovo([{ ts: 'x', ops: [{ op: 'riscaldamento', d: 'B', v: [{ n: 'Cyclette', sec: 180 }, { n: 'Attivazione del giorno', avvicinamento: false }] }, { op: 'riscaldamento', d: 'B', avvicinamento: true }] }]);
  assert.equal(c3.warmDi('B').length, 2, 'il coach può togliere l\'avvicinamento');
  assert.match(c2.patchControllo({ ops: [{ op: 'riscaldamento', d: 'Z', v }] })[0], /non esiste/);
});

test('meno tempo: la stessa seduta in 20, 30 e 45 minuti, il primo esercizio resta e la tirata accompagna la spinta', () => {
  const c = nuovo();
  for (const T of [20, 30, 45]) for (const d of ['A', 'B', 'C', 'D']) {
    const r = c.revListaTempo(d, 'casa', T);
    assert.ok(r.min <= T * 1.08, d + ' ' + T + ': ' + r.min);
    assert.equal(r.lista[0].n, c.PLAN[d].ex[0].n, d + ' ' + T + ': il primo resta');
    assert.ok(r.lista.length >= 2);
    assert.ok(r.lista.every(x => x.s >= 2));
  }
  const a = c.revListaTempo('A', 'casa', 20).lista.map(x => x.n);
  assert.ok(a.includes('Rematore manubri'), 'spinta e tirata insieme: ' + a.join(', '));
  /* parte dalla seduta e la accorcia davvero */
  c.revTempoAnteprima = c.revTempoAnteprima; /* esiste */
  const r = c.revListaTempo('A', 'casa', 30);
  c.startSession('A', false, false, 'casa', r.lista);
  assert.deepEqual(c.S.draft.ex.map(x => x.n), r.lista.map(x => x.n));
});

test('la card della seduta preparata e il briefing per la revisione', () => {
  const c = nuovo();
  c.S.log = [-16, -12, -8, -4].map(g => riga(c, g, 'Floor Press manubri', 20, [8, 8, 8, 8]));
  const h = c.cardRevisione('A', 'casa');
  assert.match(h, /Seduta A preparata[\s\S]*data-a="revsi"/);
  assert.ok(!/undefined|NaN/.test(h));
  const b = c.briefing();
  assert.match(b, /Analisi per la revisione delle sedute/);
  assert.match(b, /Floor Press manubri \[A\]: in stallo/);
  assert.match(b, /Coppie:\n- Spinta e tirata orizzontale/);
  assert.match(b, /Proposte aperte[\s\S]*Floor Press manubri: range 8-10 → 10-12/);
  const o = c.viewOggi ? c.viewOggi() : '';
  assert.ok(!/undefined|NaN/.test(o));
});

test('le serie indirette valgono anche per trazioni e dip della libreria', () => {
  const c = nuovo();
  assert.deepEqual([...c.IND['Trazioni alla sbarra']], ['Bicipiti']);
  assert.deepEqual([...c.IND['Dip alle parallele']], ['Petto', 'Spalle']);
  const g = c.serieGruppo([riga(c, -1, 'Trazioni alla sbarra', 0, [5, 5, 5])]);
  assert.equal(g.Dorso, 3);
  assert.equal(g.Bicipiti, 1.5);
});

/* 4.21: carico di partenza, carico dalla nota, ordine della seduta, blocco dal rientro */
test('esercizio nuovo coi manubri: il carico si stima dallo stesso schema e non resta a zero', () => {
  const c = nuovo();
  c.S.log = [riga(c, -3, 'Box Squat', 34, [10, 10, 10], { day: 'B', rir: 2 })];
  const def = { n: 'Goblet squat', s: 3, lo: 10, hi: 12 };
  const p = c.caricoPartenza(def);
  assert.equal(p.prova, false);
  assert.equal(p.da, 'Box Squat');
  // Box Squat e' la somma dei due manubri: 34 kg → 17 a manubrio, Epley con RIR, 15 ripetizioni a cedimento, -10%
  assert.equal(p.kg, Math.floor(17 * (1 + 12 / 30) / (1 + 15 / 30) * 0.9 / 2) * 2);
  assert.equal(c.suggestLoad(def), p.kg, 'la seduta parte da lì');
  assert.match(c.caricoPartenzaTesto(def), /stimato da Box Squat/);
  assert.ok(c.usaPesi('Glute bridge con manubrio'), 'il riquadro del carico compare anche senza storico');
  assert.ok(!c.usaPesi('Side plank') && !c.usaPesi('Band row seduto'));
});

test('esercizio nuovo senza un gemello: carico di prova, prudente, mai oltre i dischi', () => {
  const c = nuovo();
  c.S.log = [riga(c, -3, 'Affondi indietro manubri', 16, [12, 12], { day: 'D' }), riga(c, -3, 'Calf raise monopodalico', 10, [12, 12, 12], { day: 'B' })];
  const p = c.caricoPartenza({ n: 'Glute bridge con manubrio', s: 4, lo: 12, hi: 15 });
  assert.equal(p.prova, true);
  assert.equal(p.kg, 8, '80% del carico più leggero coi manubri per le gambe (10 kg), al passo di 2');
  assert.match(c.caricoPartenzaTesto({ n: 'Glute bridge con manubrio', lo: 12, hi: 15 }), /Carico di prova/);
  c.S.log.push(riga(c, -1, 'Glute bridge con manubrio', 6, [15, 15, 15, 15], { day: 'D' }));
  assert.equal(c.caricoPartenza({ n: 'Glute bridge con manubrio', lo: 12, hi: 15 }), null, 'con lo storico vale lo storico');
});

test('il peso scritto nella nota entra nel carico, solo se è uno e coi manubri', () => {
  const c = nuovo();
  c.S.log = [riga(c, 0, 'Glute bridge con manubrio', 0, [15, 15, 15, 15], { day: 'D', note: 'Manca il carico. Ho usato un manubrio di 6kg' }),
    riga(c, 0, 'Curl bicipiti manubri', 0, [10, 10], { note: 'prima 8 kg poi 10 kg' }),
    riga(c, 0, 'Hip thrust con banda', 0, [15, 15], { band: 'rossa', note: '5 kg sulle anche' })];
  assert.equal(c.caricoDaNota(), 1);
  assert.equal(c.S.log[0].load, 6);
  assert.equal(c.S.log[1].load, 0, 'due pesi nella nota: non si indovina');
  assert.equal(c.S.log[2].load, 0, 'con la banda non si tocca');
  assert.equal(c.caricoDaNota(), 0, 'una volta sola');
});

test('ordine: multiarticolari prima, poi complementari per carico, isolamenti, core; dentro i multiarticolari resta il coach', () => {
  const c = nuovo([{ ts: '01/11/2026', nota: 'x', ops: [{ op: 'add', d: 'D', ex: { n: 'Rematore manubri', s: 2, lo: 8, hi: 12 } }] }]);
  c.S.log = [riga(c, -3, 'Affondi indietro manubri', 16, [12, 12], { day: 'D' }), riga(c, -3, 'Rematore manubri', 20, [10, 10], { day: 'D' })];
  const o = c.revOrdine('D');
  assert.ok(o);
  assert.deepEqual(o.v.slice(0, 4), ['Split-stance RDL', 'Rematore manubri', 'Affondi indietro manubri', 'Hip thrust con banda']);
  assert.equal(c.revFascia(o.v[o.v.length - 1]), 2);
  assert.match(o.why, /ACSM 2009/);
  const p = c.revProposte('D').find(x => x.tipo === 'ordine');
  assert.equal(p.ops[0].op, 'ordine');
  // A: Floor Press, Rematore, Shoulder Press sono gia' in testa nell'ordine del coach
  assert.ok(!c.revOrdine('A') || c.revOrdine('A').v.slice(0, 3).join() === 'Floor Press manubri,Rematore manubri,Shoulder Press manubri');
  c.S.patches.push({ ts: '02/11/2026', nota: 'r', ops: [{ op: 'regole', ordine: 0 }] }); c.PLAN = c.buildPlan();
  assert.equal(c.revOrdine('D'), null, 'il coach può spegnerla');
});

test('un esercizio aggiunto dall\'app va dopo l\'ultimo della sua fascia, non in fondo', () => {
  const c = nuovo();
  const ex = c.exNorm({ n: 'Band row seduto', s: 2 }), f = c.revFascia(ex);
  const op = c.revAddOp('C', ex), lista = c.PLAN.C.ex, i = lista.findIndex(x => x.n === op.after);
  assert.ok(i >= 0 && i < lista.length - 1, 'non in fondo');
  assert.ok(c.revFascia(lista[i]) <= f && lista.slice(i + 1).every(x => c.revFascia(x) > f), 'dopo l\'ultimo della sua fascia');
  assert.equal(c.revAddOp('C', c.exNorm({ n: 'Face pull', s: 2 })).after, undefined, 'un isolamento va in fondo');
});

test('il blocco riparte quando l\'esercizio rientra nel piano; non si ripropone quello appena tolto dal coach', () => {
  const c = nuovo([{ ts: '30/10/2026', nota: 'rientro', ops: [{ op: 'add', d: 'D', ex: { n: 'RDL (Romanian Deadlift)', s: 3, lo: 8, hi: 10 } }, { op: 'del', d: 'D', n: 'Split-stance RDL' }] }]);
  c.S.log = [-120, -113, -106, -99].map(g => riga(c, g, 'RDL (Romanian Deadlift)', 18, [10, 10, 10], { day: 'D' }))
    .concat([riga(c, -2, 'RDL (Romanian Deadlift)', 14, [10, 10, 10], { day: 'D' })]);
  const r = c.revEsercizio('RDL (Romanian Deadlift)');
  assert.equal(r.sedute, 1, 'conta solo dal rientro');
  assert.notEqual(r.stato, 'calo', 'non si confronta con quattro mesi fa');
  assert.ok(c.revTolti()['Split-stance RDL']);
  const v = c.revVariante('RDL (Romanian Deadlift)', 'D');
  assert.ok(!v || v.n !== 'Split-stance RDL');
});

test('coi manubri non si propone il passaggio alle bande', () => {
  const c = nuovo();
  const v = c.revVariante('Pullover manubrio', 'C');
  assert.ok(!v || !v.buono || c.libInfo(v.n).eq === 'manubri');
});
