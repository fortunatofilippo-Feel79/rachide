const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.21: «Sblocca» finisce il riposo della zona, anche quello messo dal coach con le patch */
const base = c => ['A', 'B', 'C', 'D'].map(d => (c.PLAN[d] && !c.PLAN[d].via) ? d + ':' + c.PLAN[d].ex.map(x => x.s + x.n).join(',') : d + ':via').join('|');
function conCoach(gg) {
  const c = carica(); c.S.patches = []; c.PLAN = c.buildPlan(); const prima = base(c);
  c.S.patches = [
    { ts: giorno(c, -gg), nota: 'gomito sinistro a riposo. B riscritta, C tolta', ops: [
      { op: 'seduta', d: 'B', name: 'Gambe, gomito a riposo', ex: [{ n: 'Box squat alla sedia 3s', s: 3, lo: 12, hi: 15 }, { n: 'Dead bug', s: 3, lo: 8, hi: 10 }] },
      { op: 'togliseduta', d: 'C' }, { op: 'stima', n: 'Toast', p: 10, c: 30, g: 8 }] },
    { ts: giorno(c, -gg), nota: 'minimi', ops: [{ op: 'regole', tgt: { Petto: [0, 20], Dorso: [0, 20], Bicipiti: [0, 20] } }] }];
  c.PLAN = c.buildPlan();
  return { c, prima };
}

test('il riposo messo dal coach si riconosce dalla nota: zona, da quando, e i minimi a 0 sono «a riposo»', () => {
  const { c } = conCoach(5), r = c.riposiAttivi()[0];
  assert.equal(r.z, 'gomito_sx'); assert.equal(r.dal, giorno(c, -5)); assert.equal(r.da, 'coach');
  assert.equal(c.PLAN.C.via, true);
  ['Petto', 'Dorso', 'Bicipiti'].forEach(g => assert.ok(c.gruppoFermo(g), g));
  assert.match(c.riposoCardOggi(), /Gomito sx a riposo/); assert.match(c.riposoCardOggi(), /Sblocca/);
  assert.match(c.barreBilancio(c.bilancio(c.weekOf(c.today()), [])), /a riposo/);
  assert.equal(c.mieiRiposi().length, 0, 'non scrive niente finche\' non tocchi');
});

test('nessuno recupera le serie dei gruppi a riposo: jolly e sedute corte', () => {
  const { c } = conCoach(5), fermi = [...c.gruppiFermi()];
  assert.ok(c.jollyBisogni(45, 'casa', false).every(x => !fermi.includes(c.meta(x.n).g)));
  c.TB_CHIAVI[5].concat(c.TB_CHIAVI[6]).filter(k => c.PLAN[k]).forEach(k => c.listaPerOggi(k, 'casa').forEach(x => assert.ok(!fermi.includes(c.meta(x.n).g), k + ' ' + x.n)));
});

test('Sblocca: sedute e minimi tornano quelli di prima, il resto della patch resta, il rientro e\' graduale', () => {
  const { c, prima } = conCoach(5);
  assert.ok(c.viaLibera('gomito_sx'));
  assert.equal(base(c), prima);
  assert.equal(c.S.patches.length, 2, 'le modifiche restano nello storico');
  assert.ok(c.S.patches.every(p => p.sosp === c.today()));
  assert.equal(c.riposiAttivi().length, 0);
  const r = c.riposoRientro('Rematore manubri', c.today());
  assert.equal(r.serie, 0.7); assert.equal(r.carico, 0.9);
  assert.ok(c.TGT.Dorso[0] > 0);
  assert.ok(c.opAttiva(c.S.patches[0], c.S.patches[0].ops[2]), 'il cibo della stessa patch resta');
  assert.equal(c.opAttiva(c.S.patches[0], c.S.patches[0].ops[1]), null);
});

test('il via libera chiude il dolore di prima; uno segnato dopo riapre la zona', () => {
  const { c } = conCoach(5);
  c.S.sess = [{ id: 'x', date: giorno(c, -5), w: c.weekOf(giorno(c, -5)), day: 'A', dol: 6, dolz: 'gomito_sx:6', min: 40, en: 3, note: '' }];
  assert.ok(c.dolAperte().gomito_sx);
  c.viaLibera('gomito_sx');
  assert.equal(c.dolAperte().gomito_sx, undefined);
  assert.equal(c.S.ben.some(b => /gomito/.test(b.dolmz || '')), false, 'non scrive un dolore a 0 che non hai segnato');
  c.S.ben.push({ date: c.today(), w: c.weekOf(c.today()), dolm: 4, dolmz: 'gomito_sx:4' });
  assert.equal(c.dolAperte().gomito_sx.v, 4);
});

test('un tocco per sbaglio si annulla: tutto torna fermo', () => {
  const { c } = conCoach(5), prima = base(c);
  c.viaLibera('gomito_sx'); assert.ok(c.viaAnnulla('gomito_sx'));
  assert.equal(base(c), prima); assert.ok(c.gruppoFermo('Petto')); assert.equal(c.riposiAttivi().length, 1);
});

test('una zona fermata da te: Sblocca la libera; una patch qualunque non si tocca', () => {
  const c = carica(); c.S.patches = [{ ts: giorno(c, -20), nota: 'Tolta la C per poco tempo', ops: [{ op: 'togliseduta', d: 'C' }] }]; c.PLAN = c.buildPlan();
  assert.equal(c.riposoCoach(), null);
  c.riposoMetti('ginocchio_dx', giorno(c, 10), 'tu', giorno(c, -8));
  c.viaLibera('ginocchio_dx');
  assert.equal(c.riposiAttivi().length, 0); assert.equal(c.PLAN.C.via, true); assert.equal(c.S.patches[0].sosp, undefined);
  assert.ok(c.riposoRientro('Box Squat', c.today()));
});
