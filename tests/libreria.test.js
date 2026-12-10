const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 4.18: libreria ampia (manubri, bande, torre, corpo libero), operazioni del coach sulle sedute, editor in app */
const nuovo = (patches) => { const c = carica(); c.S.patches = patches || []; c.PLAN = c.buildPlan(); return c; };
const GRUPPI = ['Petto', 'Dorso', 'Spalle', 'Tricipiti', 'Bicipiti', 'Gambe', 'Core'];

test('ogni esercizio nuovo ha catalogo, scheda completa, note del coach e zone da non sentire', () => {
  const c = nuovo();
  const nomi = Object.keys(c.LIB), zone = c.ZONE.map(z => z[0]), eq = c.LIB_EQ.map(e => e[0]);
  assert.ok(nomi.length >= 50, 'almeno 50 esercizi nuovi: ' + nomi.length);
  for (const n of nomi) {
    const x = c.LIB[n], m = c.EX[n];
    assert.ok(m && m.lib, n + ': catalogo');
    assert.ok(GRUPPI.includes(m.g), n + ': gruppo ' + m.g + ' fuori dai 7 dei KPI');
    assert.ok(eq.includes(x.eq), n + ': attrezzo');
    assert.ok(c.LIB_PAT[x.pat], n + ': schema');
    assert.ok(x.rx && x.rx.length === 3 && x.rx[1] <= x.rx[2], n + ': prescrizione');
    (x.av || []).forEach(k => assert.ok(c.LIB_AV[k], n + ': avviso ' + k));
    const t = c.tecDef(n);
    assert.ok(t && t.no && t.no.length, n + ': zone');
    t.no.forEach(z => assert.ok(zone.includes(z), n + ': zona ' + z));
    assert.ok(c.G[n] && c.G[n].p && c.G[n].f && c.G[n].e && c.G[n].c, n + ': note del coach');
    const h = c.tecScheda(n);
    assert.match(h, /1 · Come ti metti[\s\S]*2 · Come ti muovi[\s\S]*3 · Cosa devi sentire[\s\S]*Qui non devi sentire fastidio[\s\S]*4 · Stai sbagliando se/, n);
    assert.ok(!/undefined|NaN/.test(h), n + ': scheda con valori mancanti');
  }
});

test('solo attrezzi di casa: torre per trazioni e dip, niente panca ne\' macchine', () => {
  const c = nuovo();
  const torre = Object.keys(c.LIB).filter(n => c.LIB[n].eq === 'torre');
  assert.ok(torre.length >= 12, 'torre: ' + torre.length);
  ['Trazioni alla sbarra', 'Chin-up (presa supina)', 'Trazioni negative', 'Trazioni con banda', 'Dip alle parallele', 'Dip negativi', 'Knee raise alla torre'].forEach(n => assert.ok(torre.includes(n), n));
  for (const n of Object.keys(c.LIB)) assert.ok(!/panca|macchina|cavo|bilanciere/i.test(n), n);
  assert.ok(!c.libTutti().includes('Incline Press manubri'), 'la panca inclinata resta fuori dalla libreria');
});

test('la libreria filtra per attrezzo, schema, muscolo e seduta', () => {
  const c = nuovo();
  const idx = c.libIndice();
  assert.ok(idx.length >= 100, 'indice: ' + idx.length);
  c.LIBF = { eq: 'torre', pat: '', mu: '', sed: '' };
  assert.ok(idx.filter(c.libPasso).every(x => x.eq === 'torre'));
  c.LIBF = { eq: 'tutti', pat: 'tiv', mu: '', sed: '' };
  const tiv = idx.filter(c.libPasso).map(x => x.n);
  assert.ok(tiv.includes('Trazioni alla sbarra') && tiv.includes('Band pull-down') && !tiv.includes('Rematore manubri'));
  c.LIBF = { eq: 'tutti', pat: '', mu: 'femorali', sed: '' };
  assert.ok(idx.filter(c.libPasso).some(x => x.n === 'Nordic curl negativo'));
  c.LIBF = { eq: 'tutti', pat: '', mu: '', sed: 'A' };
  assert.deepEqual(idx.filter(c.libPasso).map(x => x.n).sort(), c.PLAN.A.ex.map(x => x.n).sort());
  /* 5.7: la libreria e' la terza parte del Piano; la modifica delle sedute sta in Sedute */
  c.PIANO_SEZ = 'lib';
  let h = c.viewEsercizi();
  assert.ok(!/undefined|NaN/.test(h));
  assert.match(h, /id="libgrid"/);
  c.PIANO_SEZ = 'sed';
  h = c.viewEsercizi();
  assert.match(h, /Modifica le sedute del piano/);
});

test('il coach crea una seduta nuova: conta nella settimana, ha il riscaldamento giusto, si annulla', () => {
  const op = { op: 'seduta', d: 'F', name: 'Trazioni e dip', min: 40, ex: [{ n: 'Trazioni negative' }, { n: 'Dip negativi', s: 4 }, { n: 'Goblet squat', lo: 10, hi: 12 }] };
  const c = nuovo([{ ts: '04/12/2026', nota: 'Sbarra', ops: [op] }]);
  assert.deepEqual([...c.giorniSettimana(c.weekOf(c.today()))], ['A', 'B', 'C', 'D', 'F']);
  const f = c.PLAN.F;
  assert.equal(f.sede, 'Casa');
  assert.deepEqual(f.ex.map(x => [x.n, x.s, x.lo, x.hi].join(' ')), ['Trazioni negative 3 3 6', 'Dip negativi 4 3 6', 'Goblet squat 3 10 12']);
  assert.equal(c.attivDi('F'), 'A', 'piu\' parte alta che gambe: attivazione di A');
  assert.ok(c.warmTesto(4, 'F').length > 5);
  assert.match(c.previewPatch({ ops: [op] })[0], /Seduta (nuova|F riscritta).*Trazioni negative 3×3-6/);
  assert.match(c.briefing(), /- F · Trazioni e dip \(40 min\): Trazioni negative 3×3-6/);
  /* facoltativa: non conta */
  const c2 = nuovo([{ ts: 'x', ops: [Object.assign({}, op, { extra: true })] }]);
  assert.deepEqual([...c2.giorniSettimana(c2.weekOf(c2.today()))], ['A', 'B', 'C', 'D']);
  assert.ok(c2.giorniTutti().includes('F'));
  /* annullata la patch, la seduta sparisce */
  c.S.patches = []; c.PLAN = c.buildPlan();
  assert.equal(c.PLAN.F, undefined);
});

test('sostituisci, ordine, togli e rimetti una seduta', () => {
  const c = nuovo([{ ts: 'x', ops: [
    { op: 'sostituisci', d: 'A', n: 'Rematore manubri', con: 'Trazioni alla sbarra' },
    { op: 'ordine', d: 'A', v: ['Trazioni alla sbarra', 'Floor Press manubri'] },
    { op: 'togliseduta', d: 'D' }
  ] }]);
  const a = c.PLAN.A.ex;
  assert.equal(a[0].n, 'Trazioni alla sbarra');
  assert.equal(a[0].s, 4, 'eredita le serie');
  assert.equal(a[0].L, undefined, 'il carico del rematore non passa alle trazioni');
  assert.equal(a[1].n, 'Floor Press manubri');
  assert.equal(a.length, 6);
  assert.ok(c.PLAN.D.via, 'la seduta tolta resta per lo storico');
  assert.deepEqual([...c.giorniSettimana(c.weekOf(c.today()))], ['A', 'B', 'C']);
  c.S.patches.push({ ts: 'y', ops: [{ op: 'rimettiseduta', d: 'D' }] }); c.PLAN = c.buildPlan();
  assert.deepEqual([...c.giorniSettimana(c.weekOf(c.today()))], ['A', 'B', 'C', 'D']);
});

test('il controllo della patch ferma le operazioni sbagliate sulle sedute', () => {
  const c = nuovo();
  const ctl = c.patchControllo({ ops: [
    { op: 'seduta', d: 'T3', name: 'x', ex: [] },
    { op: 'seduta', d: 'F', name: 'Nuova' },
    { op: 'sostituisci', d: 'A', n: 'Non esiste', con: 'Goblet squat' },
    { op: 'sostituisci', d: 'A', n: 'Plank', con: 'Floor Press manubri' },
    { op: 'seduta', d: 'G', name: 'Ok', ex: [{ n: 'Wall sit' }] },
    { op: 'add', d: 'G', ex: { n: 'Hollow hold' } }
  ] });
  assert.match(ctl[0], /lettera/);
  assert.match(ctl[1], /senza esercizi/);
  assert.match(ctl[2], /non c'è nel giorno A/);
  assert.match(ctl[3], /c'è già/);
  assert.equal(ctl[4], null);
  assert.equal(ctl[5], null, 'l\'add vede la seduta creata nella stessa patch');
});

test('fuori casa un esercizio della torre o coi manubri passa a uno con lo stesso schema', () => {
  const c = nuovo([{ ts: 'x', ops: [{ op: 'sostituisci', d: 'A', n: 'Rematore manubri', con: 'Trazioni alla sbarra' }, { op: 'add', d: 'A', ex: { n: 'Dead hang (appeso alla sbarra)' } }] }]);
  const bande = c.eserciziPer('A', 'bande').map(x => x.n), corpo = c.eserciziPer('A', 'corpo').map(x => x.n);
  assert.ok(bande.includes('Band pull-down') && !bande.includes('Trazioni alla sbarra'));
  assert.ok(corpo.includes('Rematore al telaio della porta'));
  assert.ok(!bande.includes('Dead hang (appeso alla sbarra)'), 'senza sbarra il dead hang si salta');
  assert.equal(c.libAlt('Knee raise alla torre', 'corpo'), 'Reverse crunch');
  assert.equal(c.libAlt('Goblet squat', 'casa'), 'Goblet squat');
});

test('l\'editor in app scrive patch come quelle del coach, che vanno sul foglio e si annullano', () => {
  const c = nuovo();
  c.SED.d = 'B'; c.SED.scopo = 'add';
  c.sedScelto('Nordic curl negativo');
  const pt = c.S.patches[c.S.patches.length - 1];
  assert.equal(pt.app, true);
  assert.equal(pt.ops[0].op, 'add');
  assert.deepEqual([pt.ops[0].ex.s, pt.ops[0].ex.lo, pt.ops[0].ex.hi], [2, 3, 6]);
  assert.ok(c.S.cfgTs && c.S.cfgTs.patches, 'App_Config sa che le patch sono cambiate');
  assert.ok(c.PLAN.B.ex.some(x => x.n === 'Nordic curl negativo'));
  c.SED.scopo = 'sost'; c.SED.n = 'Side plank';
  c.sedScelto('Copenhagen plank');
  assert.ok(c.PLAN.B.ex.some(x => x.n === 'Copenhagen plank') && !c.PLAN.B.ex.some(x => x.n === 'Side plank'));
  assert.match(c.sedTestoCoach().join('\n'), /Modifiche fatte in app[\s\S]*Seduta B: Side plank → Copenhagen plank/);
  c.S.patches.pop(); c.PLAN = c.buildPlan();
  assert.ok(c.PLAN.B.ex.some(x => x.n === 'Side plank'));
});

test('una seduta con esercizi senza figura si apre e si disegna', () => {
  const c = nuovo([{ ts: 'x', ops: [{ op: 'seduta', d: 'F', name: 'Torre', min: 40, ex: [{ n: 'Trazioni con banda' }, { n: 'Tenuta alle parallele' }, { n: 'Hollow hold' }] }] }]);
  c.startSession('F', false, false, 'casa');
  assert.equal(c.S.draft.day, 'F');
  assert.deepEqual(c.S.draft.ex.map(x => x.n), ['Trazioni con banda', 'Tenuta alle parallele', 'Hollow hold']);
  const h = c.viewSession();
  assert.ok(!/undefined|NaN/.test(h));
});
