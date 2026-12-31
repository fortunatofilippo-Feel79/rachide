const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.23.1: «Aggiorna app» aspetta la fine dello scaricamento */
function app() {
  const c = carica(), detti = []; let applicata = 0, ascolta;
  c.toast = t => detti.push(t); c.swApplica = () => { applicata++; };
  const n = { state: 'installing', addEventListener: (e, f) => { ascolta = f; } };
  return { c, detti, n, volte: () => applicata, passa: s => { n.state = s; ascolta(); } };
}
test('sta scaricando: non dice che è l\'ultima, e aggiorna quando ha finito', () => {
  const a = app(); a.c.swAspetta({ installing: a.n, waiting: null });
  assert.match(a.detti.join(), /Scarico la versione nuova/); assert.doesNotMatch(a.detti.join(), /già l'ultima/);
  assert.equal(a.volte(), 0); a.passa('installed'); assert.equal(a.volte(), 1);
  a.passa('activating'); assert.equal(a.volte(), 1);
});
test('scaricamento interrotto: lo dice e non aggiorna', () => {
  const a = app(); a.c.swAspetta({ installing: a.n, waiting: null }); a.passa('redundant');
  assert.equal(a.volte(), 0); assert.match(a.detti.join(), /interrotto/);
});
test('già scaricata: aggiorna subito', () => { const a = app(); a.c.swAspetta({ waiting: {} }); assert.equal(a.volte(), 1); });
test('niente di nuovo: dice la versione', () => { const a = app(); a.c.swAspetta({}); assert.match(a.detti.join(), /già l'ultima versione \(5\./); });
