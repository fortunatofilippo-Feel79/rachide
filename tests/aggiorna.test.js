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

/* lo scaricamento in sw.js: ritenta, riparte da dove era, sblocca le versioni ferme */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
async function installa({ cade = () => false, vecchie = [], gia = [] } = {}) {
  const magazzino = { }; vecchie.forEach(k => { magazzino[k] = new Map(); });
  const ctx = { salti: 0, chieste: [], Promise, setTimeout: f => setImmediate(f), URL, Error, Request: function (u) { this.url = u; } };
  ctx.self = { addEventListener: (e, f) => { ctx['on' + e] = f; }, skipWaiting: () => { ctx.salti++; } };
  ctx.caches = { keys: async () => Object.keys(magazzino), open: async k => { const m = magazzino[k] = magazzino[k] || new Map(); return { match: async u => m.get(u), put: async (u, r) => { m.set(u, r); } }; } };
  ctx.fetch = async r => { ctx.chieste.push(r.url); if (cade(r.url, ctx.chieste.filter(u => u === r.url).length)) throw new Error('rete'); return { ok: true }; };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8'), ctx);
  gia.length && (magazzino[ctx.VERSIONE] = new Map(gia.map(u => [u, {}])));
  let p; ctx.oninstall({ waitUntil: x => { p = x; } });
  const esito = await p.then(() => 'ok', () => 'fallita');
  return { ctx, esito, file: magazzino[ctx.VERSIONE] };
}
test('installazione: un file che cade due volte non butta tutto', async () => {
  const r = await installa({ cade: (u, n) => u === 'js/02-motore.js' && n < 3 });
  assert.equal(r.esito, 'ok'); assert.equal(r.file.size, r.ctx.GUSCIO.length); assert.equal(r.ctx.salti, 0, 'prima installazione: niente salto');
});
test('installazione: se un file manca davvero la versione vecchia resta', async () => {
  const r = await installa({ cade: u => u === 'js/02-motore.js', vecchie: ['rachide-5.19.0'] });
  assert.equal(r.esito, 'fallita'); assert.equal(r.ctx.salti, 0);
});
test('installazione: riparte dai file che mancano, e le versioni ferme passano da sole', async () => {
  const r = await installa({ gia: ['index.html', 'css/app.css'], vecchie: ['rachide-5.19.0'] });
  assert.equal(r.esito, 'ok'); assert.ok(!r.ctx.chieste.includes('css/app.css')); assert.equal(r.ctx.salti, 1);
  assert.equal((await installa({ vecchie: ['rachide-9.0.0'] })).ctx.salti, 0, 'le altre aspettano il tocco');
});
