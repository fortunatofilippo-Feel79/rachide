const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.26: l'obiettivo e i suoi effetti. Dati inventati. */
const J = x => JSON.parse(JSON.stringify(x));
const app = () => { const c = carica(); c.S.ben = []; for (let i = 0; i < 20; i++) { const d = giorno(c, -i); c.S.ben.push({ date: d, w: c.weekOf(d), peso: 75 }); } c.PLAN = c.buildPlan(); return c; };
const es = (c, d, n) => c.PLAN[d].ex.find(x => x.n === n);

test('senza scelta vale la massa: piano, minimi, calorie e corridoio di sempre', () => {
  const c = app();
  assert.equal(c.miraK(), 'massa'); assert.deepEqual(J(c.TGT.Petto), [10, 20]); assert.equal(es(c, 'A', 'Floor Press manubri').hi, 10);
  assert.equal(c.cibTarget().kcal, 2550); assert.deepEqual(J(c.pesoCorridoio()), [150, 250]); assert.equal(c.REST.comp, 150);
});

test('ogni obiettivo spiega a cosa serve, come agisce sulle tre aree, quando frenare e con quali fonti', () => {
  const c = app();
  for (const k of c.MIRA_ORD) { c.MIRA_V = k; const h = c.viewMira(), m = c.MIRE[k];
    for (const t of ['A cosa serve', 'Allenamento', 'Alimentazione', 'Benessere', 'Come capisci se funziona', 'Quando frenare', 'Fonti: <a href="https']) assert.ok(h.includes(t), k + ' ' + t);
    assert.ok(h.includes(m.serve) && h.includes(m.stop)); assert.equal(m.kpi.length, 3); for (const f of m.fonti) assert.ok(c.FONTI[f], f);
    assert.doesNotMatch(h, /undefined|NaN|null\b/); }
});

test('guardare un obiettivo non cambia niente: serve il sì', () => {
  const c = app(), prima = J([c.PLAN, c.TGT, c.cibTarget()]);
  c.MIRA_V = 'defin'; assert.match(c.viewMira(), /Passa a definizione/);
  assert.deepEqual(J([c.PLAN, c.TGT, c.cibTarget()]), prima); assert.equal(c.S.mira, undefined);
});

test('forza: meno serie e ripetizioni nei multiarticolari coi manubri, pausa più lunga; una zona in attenzione resta alta', () => {
  const c = app(); c.miraScegli('forza');
  const f = es(c, 'A', 'Floor Press manubri'); assert.deepEqual([f.s, f.lo, f.hi], [3, 4, 6]); assert.equal(c.REST.comp, 180);
  assert.deepEqual(J(c.TGT.Dorso), [6, 12]); assert.deepEqual(J(c.TGT.Core), [4, 8]);
  assert.equal(es(c, 'B', 'Side plank').hi, 60); assert.equal(es(c, 'D', 'Reverse Fly').hi, 15); assert.equal(es(c, 'D', 'Hip thrust con banda').hi, 15);
  c.zonaScegli('spalla_sx', 'att', 'tu'); assert.equal(es(c, 'A', 'Shoulder Press manubri').hi, 10);
  c.zonaScegli('spalla_sx', 'lib', 'tu'); assert.equal(es(c, 'A', 'Shoulder Press manubri').hi, 6);
});

test('definizione: calorie giù entro 500, proteine a 2,2 g/kg, peso in discesa; tornando alla massa tutto torna', () => {
  const c = app(); c.miraScegli('defin'); const t = c.cibTarget();
  assert.equal(t.p, 165); assert.ok(t.kcal < 2550 - 400 && t.kcal >= 2550 - 220 - 500, String(t.kcal)); assert.ok(t.c > 100);
  assert.deepEqual(J(c.pesoCorridoio()), [-400, -200]); assert.equal(c.corT(c.pesoCorridoio()), 'da −400 a −200');
  assert.equal(c.KPI.find(k => k.id === 'proteine').ok, 2);
  c.miraScegli('massa'); assert.equal(c.cibTarget().kcal, 2550); assert.equal(c.cibTarget().p, 130); assert.deepEqual(J(c.TGT.Petto), [10, 20]);
  assert.equal(c.REST.comp, 150); assert.equal(c.KPI.find(k => k.id === 'proteine').ok, 1.6); assert.equal(c.S.mira.sto.length, 1);
});

test('mantenimento: due sedute total body, serie ridotte e stesse ripetizioni; una struttura scelta a mano vince', () => {
  const c = app(), w = c.weekOf(c.today()); c.S.sess = []; c.miraScegli('mant');
  assert.equal(c.strutturaDi(w), 2); assert.equal(c.strutturaDi(w - 1), 0);
  const f = es(c, 'A', 'Floor Press manubri'); assert.deepEqual([f.s, f.lo, f.hi], [3, 8, 10]); assert.equal(es(c, 'C', 'Alzate laterali').s, 2);
  c.strutturaImposta(w, 3); assert.equal(c.strutturaDi(w), 3); c.strutturaImposta(w, 4); assert.equal(c.strutturaDi(w), 0);
});

test('un gruppo fermo resta fermo, e quello che il coach scrive dopo vale più dell\'obiettivo', () => {
  const c = app(); c.S.patches = [{ ts: giorno(c, -5), ops: [{ op: 'regole', tgt: { Petto: [0, 20], Gambe: [12, 18] } }] }];
  c.miraScegli('forza'); assert.equal(c.TGT_PIANO.Petto[0], 0); assert.deepEqual(J(c.TGT_PIANO.Gambe), [6, 12]);
  c.S.mira.dal = giorno(c, -9); c.PLAN = c.buildPlan(); assert.deepEqual(J(c.TGT_PIANO.Gambe), [12, 18]);
  c.S.patches.push({ ts: giorno(c, -1), ops: [{ op: 'set', d: 'A', n: 'Floor Press manubri', lo: 5, hi: 8 }] }); c.PLAN = c.buildPlan(); assert.equal(es(c, 'A', 'Floor Press manubri').hi, 8);
});

test('il corso: partenza, adesso, arrivo; a periodo finito chiede il prossimo', () => {
  const c = app(); c.miraScegli('defin', 8); let m = c.miraCorso();
  assert.equal(m.da, '75 kg'); assert.equal(m.a, '72,6 kg'); assert.match(m.resta, /8 settimane/); assert.match(c.miraCarta(), /Definizione/);
  c.S.mira.al = giorno(c, -1); assert.match(c.miraFreno(), /periodo è finito/);
});

test('non si cambia durante una seduta, né si propone di dimagrire con un peso già basso', () => {
  const c = app(); c.S.draft = { day: 'A' }; assert.equal(c.miraScegli('forza'), false); c.S.draft = null;
  c.S.profilo = { altezza: 205 }; assert.equal(c.miraScegli('defin'), false); c.MIRA_V = 'defin'; assert.doesNotMatch(c.viewMira(), /data-a="mirasi"/);
});

test('la scelta viaggia con le impostazioni e sull\'altro telefono rifà il piano', () => {
  const a = app(), b = app(); a.miraScegli('forza'); b.cfgApplica('impostazioni', J(a.CFG_GRUPPI.impostazioni()));
  assert.equal(b.miraK(), 'forza'); assert.equal(es(b, 'A', 'Floor Press manubri').hi, 6);
});

test('i giudizi sul mese prima non usano il metro nuovo', () => {
  const c = app(); c.miraScegli('defin'); const v = c.kpiValori(); assert.equal(v.pendenza.stato, 'na'); assert.match(v.pendenza.txt, /14 giorni/);
  for (let i = 1; i < 7; i++) { const b = c.S.ben.find(x => x.date === giorno(c, -i)); Object.assign(b, { cibJ: 'x', cibP: 130, cibC: 350, cibG: 70 }); }
  c.cibDay = () => ({ col: [1], sm: [], pra: [1], sp: [], cen: [1], ex: [], salta: [] }); c.cibStimato = () => false; c.cibTot = () => ({ p: 0, c: 0, g: 0, a: 0 });
  assert.match(c.ciboGiudizio().t, /Target nuovo/);
});

test('tutte le pagine si disegnano con ogni obiettivo', () => {
  for (const k of ['massa', 'forza', 'defin', 'mant']) { const c = app(); c.miraScegli(k);
    for (const f of ['viewOggi', 'viewEsercizi', 'viewCibo', 'viewBenessere', 'viewMira', 'viewProg']) assert.doesNotMatch(c[f](), /undefined|NaN/, k + ' ' + f); }
});
