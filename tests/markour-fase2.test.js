/* 5.15: fase 2 dell'integrazione Markour, approvata il 22/12/2026.
   Catene del coach per le skill, prerequisiti e via libera spalle, due regole
   del coach (reflusso, readiness), Markour in Oggi, bande che aiutano. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { carica: base, giorno } = require('./carica');

const carica = () => { const c = base(); c.S.patches = []; c.PLAN = c.buildPlan(); return c; };
const eq3 = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));
const scheda = (c) => c.document.getElementById('sheetIn').innerHTML;
const riga = (c, ex, gg, reps, extra) => Object.assign({ id: 'l-' + ex + gg + Math.random(), w: c.weekOf(giorno(c, gg)), date: giorno(c, gg), day: 'A',
  ex, side: '', band: '', load: 0, reps, rir: 2, rirs: reps.map(() => 2), top: false, note: '' }, extra || {});

test('5.15 · catene del coach: ogni gradino dice se viene da Markour o dal coach, con le fonti', () => {
  const c = carica();
  const catene = c.MARKOUR.filter(e => e.rx.catena === 'coach').map(e => e.id).sort();
  assert.deepEqual([...catene], ['back-lever', 'front-lever', 'l-sit', 'one-arm-pull-up', 'planche']);
  c.MARKOUR.filter(e => e.rx.catena === 'coach').forEach(e => {
    assert.ok(e.rx.fontiCatena.length >= 2, e.id + ' fonti');
    e.rx.fontiCatena.forEach(f => assert.match(f.u, /^https:\/\//));
    assert.ok(e.rx.schema && e.rx.schema.length, e.id + ': lo schema dichiarato da Markour resta');
    e.progressioni.forEach((p, i) => {
      assert.ok(['markour', 'coach'].includes(p.origine), e.id + ' ' + i);
      assert.equal(p.evidenza, p.origine === 'markour' ? 'dichiarato' : 'catena del coach');
      assert.match(p.criterio_passaggio, /non specificato nei contenuti/);
      assert.equal(e.rx.gr[i].crit.o, 'rachide', 'passaggio: doppia progressione di Rachide');
    });
    /* l'ultimo gradino e' la skill di Markour, col suo cue */
    assert.equal(e.progressioni[e.progressioni.length - 1].origine, 'markour', e.id);
    /* prerequisiti: chi li ha decisi */
    e.rx.prereq.voci.forEach(v => assert.ok(v.o === 'coach' && v.testo && v.lettura, e.id + ' ' + v.testo));
  });
  /* dose di Markour per le skill: isometriche 8-15 s x 4, dinamiche 3-5 x 4 */
  const pl = c.mkEx('planche').rx.gr[1].range;
  assert.deepEqual([pl.u, pl.lo, pl.hi, pl.s, pl.o], ['secondi', 8, 15, 4, 'markour']);
  /* la trazione a un braccio segue la catena di trazione ricostruita dai contenuti Markour */
  eq3(c.mkEx('one-arm-pull-up').progressioni.slice(0, 2).map(p => p.nome + ':' + p.origine), ['Pull-up esplosivo con fermo:markour', 'Australian a un braccio alla torre:markour']);
  const oap = c.mkEx('one-arm-pull-up').rx.gr[0].range;
  assert.deepEqual([oap.u, oap.lo, oap.hi, oap.s], ['reps', 3, 5, 4]);
  /* i gradini di preparazione dicono il loro range */
  const gh = c.mkEx('back-lever').rx.gr[0].range;
  assert.deepEqual([gh.u, gh.lo, gh.hi, gh.s, gh.o], ['secondi', 10, 20, 3, 'coach']);
  /* la scheda lo dice */
  c.mkScheda('front-lever');
  const h = scheda(c);
  assert.match(h, /Gradini · catena del coach/);
  assert.match(h, /schema dichiarato: «Livelli skills training/);
  assert.match(h, /catena del coach<\/span>/);
  assert.match(h, /Fonti divulgative, non studi/);
  assert.match(h, /regola del coach/);
});

test('5.15 · L-sit: test alle parallele e plank 3×45 s dal piano, poi si attiva senza avviso spalle', () => {
  const c = carica();
  let r = c.mkAttiva('l-sit', true);
  assert.equal(r.ok, false);
  assert.match(r.perche, /Tenuta alle parallele: 30 s/);
  assert.match(r.perche, /Plank braccia avanzate 3 × 45 s \(il tuo meglio: nessuna registrazione\)/);
  /* 3 serie da almeno 45 s nella stessa seduta: la terza migliore */
  c.S.log.push(riga(c, 'Plank braccia avanzate', -5, [50, 45, 40]));
  assert.match(c.mkAttiva('l-sit', true).perche, /il tuo meglio: 40 secondi/);
  c.S.log.push(riga(c, 'Plank braccia avanzate', -2, [45, 45, 46]));
  /* la flessibilità dichiarata da Markour, misurata col suo Pike hold */
  assert.match(c.mkAttiva('l-sit', true).perche, /Pike hold con le ginocchia distese: 15 s/);
  assert.ok(c.mkSegnaTest('pike', 20, 0));
  /* un test con dolore non vale */
  assert.ok(c.mkSegnaTest('parallele', 35, 2));
  assert.match(c.mkAttiva('l-sit', true).perche, /Tenuta alle parallele/);
  assert.ok(c.mkSegnaTest('parallele', 32, 0));
  assert.equal(c.mkTest('parallele').v, 32);
  r = c.mkAttiva('l-sit', false);
  assert.ok(r.ok, r.perche);
  assert.equal(c.mkGi('l-sit'), 0);
  assert.equal(c.mkMis('l-sit', 0), 'secondi');
  /* doppia progressione: 4 x 15 s per 2 sedute (almeno 3 serie al tetto, regola Rachide) */
  ['-3', '-1'].forEach(g => assert.ok(c.mkRegistra({ id: 'l-sit', vals: [15, 15, 15, 12], marg: [1, 1, 1, 1], date: giorno(c, +g) }).ok));
  const v = c.mkValuta('l-sit');
  assert.ok(v.avanza);
  assert.equal(c.mkEx('l-sit').progressioni[v.avanza.a].nome, 'Tuck sit');
  assert.match(v.avanza.regola.nome, /regola Rachide/);
});

test('5.15 · via libera spalle: lo segni tu con la data, il back lever vuole anche l\'estensione', () => {
  const c = carica();
  /* trazioni e rematore inverso dal piano */
  c.S.log.push(riga(c, 'Trazioni alla sbarra', -5, [9, 7, 6]));
  assert.match(c.mkAttiva('front-lever', true).perche, /10 trazioni alla sbarra in una serie \(il tuo meglio: 9 ripetizioni\)/);
  c.S.log.push(riga(c, 'Trazioni alla sbarra', -4, [10, 8, 6]));
  c.S.log.push(riga(c, 'Rematore inverso alla torre', -3, [15, 14, 12]));
  assert.match(c.mkAttiva('front-lever', true).perche, /^Prerequisiti del coach non ancora raggiunti: Via libera spalle/);
  assert.equal(c.mkSegnaVia('estensione', giorno(c, -1)), false, 'l\'estensione si aggiunge al via libera spalle');
  assert.ok(c.mkSegnaVia('spalle', giorno(c, -1)));
  assert.equal(c.mkVia('spalle').dal, giorno(c, -1));
  const fl = c.mkAttiva('front-lever', false);
  assert.equal(fl.chiediConferma, true, 'flag spalle: chiede conferma con l\'avviso');
  assert.ok(c.mkAttiva('front-lever', true).ok);
  /* back lever: trazioni 8 e via libera spalle non bastano */
  assert.match(c.mkAttiva('back-lever', true).perche, /estensione della spalla a fine corsa/);
  assert.ok(c.mkSegnaVia('estensione'));
  assert.ok(c.mkAttiva('back-lever', true).ok);
  /* toglierlo toglie anche l'estensione; i percorsi gia' attivi restano in pausa solo se li fermi tu */
  assert.ok(c.mkTogliVia('spalle'));
  assert.equal(c.mkVia('estensione'), null);
  assert.equal(c.mkPuoAttivare('planche').ok, false);
  /* va sul foglio con le impostazioni (gruppo markour) e torna uguale */
  c.mkSegnaVia('spalle', giorno(c, -1));
  const c2 = carica();
  c2.cfgApplica('markour', JSON.parse(JSON.stringify(c.S.mkStato)));
  assert.equal(c2.mkVia('spalle').dal, giorno(c, -1));
  /* il briefing del coach lo dice, senza contare _via come esercizio */
  assert.match(c.mkBriefing().join('\n'), /Via libera spalle segnato dal/);
  assert.ok(!/\[_via\]/.test(c.mkBriefing().join('\n')));
  /* Percorsi: il riquadro del via libera */
  assert.match(c.mkPercorsi(), /Via libera spalle/);
});

test('5.15 · regole del coach: giornata da gestire ferma le skill, non la mobilità; reflusso e pasto fermano testa in giù e addome compresso', () => {
  const c = carica();
  assert.ok(c.mkRegoleOggi('l-sit').ok);
  /* readiness */
  c.statoOggi = () => ({ lvl: 2 });
  let r = c.mkRegoleOggi('l-sit');
  assert.equal(r.ok, false); assert.equal(r.motivi[0].k, 'readiness');
  assert.ok(c.mkRegoleOggi('wall-slides').ok, 'la mobilità si fa');
  c.statoOggi = () => ({ lvl: 1 });
  assert.ok(c.mkRegoleOggi('l-sit').ok, 'avanti con giudizio: si propone');
  /* bruciore di oggi >= 2 (la notte o il giorno) */
  c.S.ben.push({ date: c.today(), refln: 2 });
  r = c.mkRegoleOggi('l-sit');
  assert.equal(r.motivi[0].k, 'bruciore');
  assert.equal(c.mkRegoleOggi('child-pose-avambracci').motivi[0].k, 'bruciore', 'la posizione del bambino comprime l\'addome');
  assert.ok(c.mkRegoleOggi('wall-slides').ok);
  c.S.ben[c.S.ben.length - 1].refln = 1;
  assert.ok(c.mkRegoleOggi('l-sit').ok);
  /* pasto pieno da meno di 2 ore (l'orologio dei test e' alle 10:00) */
  c.cibOraPasto = () => '08:30';
  r = c.mkRegoleOggi('planche');
  assert.equal(r.motivi[0].k, 'pasto'); assert.match(r.motivi[0].t, /aspetta fino alle 10:30/);
  c.cibOraPasto = () => '07:30';
  assert.ok(c.mkRegoleOggi('planche').ok);
  /* non bloccano la registrazione: lo dicono nella scheda */
  c.cibOraPasto = () => '09:30';
  c.mkSegnaTest('parallele', 30, 0); c.mkSegnaTest('pike', 15, 0);
  c.S.log.push(riga(c, 'Plank braccia avanzate', -2, [45, 45, 45]));
  assert.ok(c.mkAttiva('l-sit').ok);
  c.mkScheda('l-sit');
  assert.match(scheda(c), /Oggi non te lo propongo/);
  assert.ok(c.mkPuoRegistrare('l-sit', 0).ok);
});

test('5.15 · Oggi: routine gobba quando c\'è spazio (5.16), niente righe fisse (5.23), L-sit dopo B e D se attiva', () => {
  const c = carica();
  const voci = (f, g) => c.mkOggiVoci(f, g).map(x => x.k || x.id);
  c.spScegli(c.today(), 'gob', 0);
  assert.deepEqual([...voci('prima', ['A'])], [], 'senza spazio non compare');
  assert.deepEqual([...voci('prima', ['B'])], [], 'L-sit non attiva: non compare');
  assert.deepEqual([...voci('riposo', [])], []);
  c.mkSegnaTest('parallele', 30, 0); c.mkSegnaTest('pike', 15, 0);
  c.S.log.push(riga(c, 'Plank braccia avanzate', -2, [45, 45, 45]));
  assert.ok(c.mkAttiva('l-sit').ok);
  assert.deepEqual([...voci('prima', ['B'])], ['l-sit']);
  c.spScegli(c.today(), 'gob', 1);
  assert.deepEqual([...voci('fatta', ['D'])], ['gobba', 'l-sit']);
  assert.deepEqual([...voci('prima', ['T1'])], ['gobba', 'l-sit'], 'T1 copre A e B');
  let h = c.mkOggiCard('fatta', ['A']);
  assert.match(h, /Markour di oggi/);
  assert.match(h, /Routine gobba/); assert.match(h, /facoltativa/);
  assert.doesNotMatch(h, /Correttivo quotidiano/);
  c.spScegli(c.today(), 'gob', 0); assert.equal(c.mkOggiCard('riposo', []), '', 'niente da fare: niente scheda'); c.spScegli(c.today(), 'gob', 1);
  assert.match(h, /non contano nelle serie della settimana/);
  /* il foglio del blocco si spunta da Oggi */
  c.mkBloccoSheet('gobba');
  assert.match(scheda(c), /data-mkbs="gobba"/);
  assert.match(scheda(c), /Segna tutto fatto oggi/);
  c.mkAzione('mktutto', { k: 'gobba' });
  assert.match(c.mkOggiCard('fatta', ['A']), /Routine gobba<\/b><div class="xs mut">fatta ✓/);
  /* giornata da gestire: la L-sit dice perché oggi no */
  c.statoOggi = () => ({ lvl: 2 });
  h = c.mkOggiCard('prima', ['D']);
  assert.match(h, /Oggi no: giornata da gestire/);
  /* la scheda Oggi la mostra */
  c.statoOggi = () => ({ lvl: 0, titolo: 'Via libera', segnali: [], perche: '', letti: 0, parziale: false, manca: [], col: '' });
  assert.match(c.viewOggi(), /Markour di oggi/);
});

test('5.15 · bande che aiutano: trazioni e dip con banda salgono con la banda più leggera, poi senza', () => {
  const c = carica();
  const m = c.meta('Trazioni con banda');
  assert.equal(m.band, true); assert.equal(m.aiuta, true);
  assert.equal(c.meta('Dip con banda').aiuta, true);
  const ex = { n: 'Trazioni con banda', s: 3, lo: 5, hi: 10, b: 'rossa' };
  c.S.log.push(riga(c, 'Trazioni con banda', -4, [10, 10, 10], { band: 'rossa' }));
  c.S.log.push(riga(c, 'Trazioni con banda', -2, [10, 10, 10], { band: 'rossa' }));
  const r = c.readiness(ex);
  assert.equal(r.ready, true);
  assert.equal(r.next, 'nera', 'rossa → nera: aiuta meno');
  assert.match(c.comeSi(ex, r), /più leggera/);
  /* con la gialla il passo dopo e' la trazione libera */
  c.S.log.push(riga(c, 'Trazioni con banda', -1, [10, 10, 10], { band: 'gialla' }));
  c.S.log.push(riga(c, 'Trazioni con banda', 0, [10, 10, 10], { band: 'gialla' }));
  const g = c.readiness(Object.assign({}, ex, { b: 'gialla' }));
  assert.equal(g.cap, true); assert.equal(g.libero, true);
  assert.match(g.why, /Trazioni alla sbarra senza banda/);
  /* i record: una banda piu' leggera e' un carico piu' alto */
  assert.ok(c.caricoChiave({ ex: 'Trazioni con banda', band: 'gialla' }) > c.caricoChiave({ ex: 'Trazioni con banda', band: 'rossa' }));
  assert.ok(c.caricoChiave({ ex: 'Pushdown con banda alla torre', band: 'gialla' }) < c.caricoChiave({ ex: 'Pushdown con banda alla torre', band: 'rossa' }));
  /* resistenza: come prima */
  const pd = { n: 'Pushdown con banda alla torre', s: 3, lo: 12, hi: 20, b: 'verde' };
  c.S.log.push(riga(c, pd.n, -4, [20, 20, 20], { band: 'verde' }));
  c.S.log.push(riga(c, pd.n, -2, [20, 20, 20], { band: 'verde' }));
  assert.equal(c.readiness(pd).next, 'nera');
  /* testo della libreria: bande con il gancio */
  assert.match(c.LIB['Trazioni con banda'].p, /Aggancia la banda/);
});

test('5.15 · patch del piano B1 e B2: trazioni con banda in A, rematore inverso in D, storico e posto tenuti', () => {
  const c = carica();
  const pt = { nota: 'Integrazione Markour fase 2', ops: [
    { op: 'sostituisci', d: 'A', n: 'Trazioni negative', con: { n: 'Trazioni con banda', s: 3, lo: 5, hi: 10, b: 'rossa' } },
    { op: 'sostituisci', d: 'D', n: 'Rematore manubri', con: { n: 'Rematore inverso alla torre', s: 3, lo: 8, hi: 12 } }] };
  /* il piano in vigore al 22/12 (briefing): A con le Trazioni negative 3×3-5, D col Rematore manubri 2×8-12 */
  c.S.patches.push({ ts: c.today(), nota: 'piano al 22/12', ops: [
    { op: 'add', d: 'A', after: 'Rematore manubri', ex: { n: 'Trazioni negative', s: 3, lo: 3, hi: 5 } },
    { op: 'add', d: 'D', ex: { n: 'Rematore manubri', s: 2, lo: 8, hi: 12 } }] });
  c.PLAN = c.buildPlan();
  const iA = c.PLAN.A.ex.findIndex(e => e.n === 'Trazioni negative'), D0 = c.PLAN.D.ex.map(e => e.n);
  assert.ok(iA > 0);
  const ctl = c.patchControllo(pt);
  assert.ok(ctl.every(x => !x || !x.msg), JSON.stringify(ctl));
  c.S.patches.push(Object.assign({ ts: c.today() }, pt));
  c.PLAN = c.buildPlan();
  const tA = c.PLAN.A.ex.find(e => e.n === 'Trazioni con banda'), rD = c.PLAN.D.ex.find(e => e.n === 'Rematore inverso alla torre');
  assert.ok(tA && rD);
  assert.deepEqual([tA.s, tA.lo, tA.hi, tA.b], [3, 5, 10, 'rossa']);
  assert.deepEqual([rD.s, rD.lo, rD.hi], [3, 8, 12]);
  assert.equal(c.PLAN.A.ex.indexOf(tA), iA, 'stesso posto');
  assert.ok(c.PLAN.A.ex.every(e => e.n !== 'Trazioni negative'));
  /* lo storico delle negative resta sul suo nome */
  assert.equal(c.histAll('Trazioni negative').length, c.S.log.filter(r => r.ex === 'Trazioni negative').length);
  assert.ok(c.PLAN.D.ex.every(e => e.n !== 'Rematore manubri'));
  assert.ok(c.PLAN.A.ex.some(e => e.n === 'Rematore manubri'), 'il rematore manubri resta in A');
  assert.equal(D0.length, c.PLAN.D.ex.length);
});
