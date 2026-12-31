const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');
const { finto, post } = require('./foglio-finto');

/* 5.20 · correzioni e cancellazioni senza rete, con lo script vero su un foglio finto. Dati inventati. */
function app() {
  const c = carica(), g = finto('segreto-di-prova'), rete = { su: true };
  c.PLAN = c.buildPlan(); c.confirm = () => true; c.S.sync = { url: 'https://script.google.com/macros/s/X/exec', secret: 'segreto-di-prova' }; c.S.syncVer = 3;
  c.fetch = async (u, o) => { if (!rete.su) throw new Error('senza rete'); const r = post(g, JSON.parse(o.body)); return { text: async () => (typeof r === 'string' ? r : JSON.stringify(r)) }; };
  c.S.sess = [1, 2].map(i => ({ id: 's' + i, w: c.weekOf(giorno(c, -i)), date: giorno(c, -i), day: 'AB'[i - 1], sede: 'Casa', mod: 'Pesi', min: 60, en: 4, warm: true, sig: false, note: '' }));
  c.S.log = [1, 2].map(i => ({ id: 'l' + i, w: c.weekOf(giorno(c, -i)), date: giorno(c, -i), day: 'AB'[i - 1], ex: 'Push-up', side: '', band: '', load: 0, reps: [10, 10], rir: 2, note: '' }));
  c.S.mis = [{ w: c.weekOf(giorno(c, 0)), date: giorno(c, 0), peso: 70, torace: 95, bic: 30, coscia: 50, vita: 80, note: '' }];
  return { c, g, rete };
}
const campo = (c, id, v) => { c.document.getElementById(id).value = v; };

test('una seduta corretta senza rete resta corretta e poi arriva al foglio', async () => {
  const { c, rete } = app(); assert.equal(await c.doPush(true), true);
  rete.su = false;
  campo(c, 'eDate', c.isoDay(giorno(c, -1))); campo(c, 'eMin', '45'); campo(c, 'eEn', '3'); campo(c, 'eNote', 'corretta');
  await c.saveSessEdit('s1'); await c.SQ.p;
  assert.equal(c.attesaSporche(), 1);
  rete.su = true; await c.doPull(false);
  const s = c.S.sess.find(x => x.id === 's1'); assert.equal(s.min, 45); assert.equal(s.note, 'corretta');
  assert.equal(c.attesaSporche(), 0, 'confermata');
  s.min = 1; await c.doPull(false);
  assert.equal(c.S.sess.find(x => x.id === 's1').min, 45, 'ora ce l\'ha il foglio');
});

test('una seduta cancellata senza rete non ricompare e sparisce dal foglio', async () => {
  const { c, g, rete } = app(); await c.doPush(true);
  rete.su = false; await c.delSess('s2');
  assert.equal(c.S.sess.length, 1); assert.equal(c.attesaTogli(), 2, 'la seduta e la sua riga');
  assert.equal(c.statoDaSalvato ? JSON.parse(JSON.stringify(c.S.daTogliere)).sess.s2 > 0 : true, true);
  rete.su = true; await c.doPull(false);
  assert.equal(c.S.sess.length, 1); assert.equal(c.S.log.length, 1); assert.equal(c.attesaTogli(), 0);
  assert.ok(!JSON.stringify(g.__fogli.App_Sessioni.d).includes('s2'));
});

test('se il foglio rifiuta la cancellazione, la riga resta nascosta e si riprova', async () => {
  const { c } = app(); await c.doPush(true);
  const vera = c.SYNC.pushDelete; c.SYNC.pushDelete = async () => { throw new Error('no'); };
  await c.delSess('s2'); await c.doPull(false);
  assert.equal(c.S.sess.length, 1); assert.equal(c.attesaTogli(), 2);
  c.SYNC.pushDelete = vera; await c.doPull(false); assert.equal(c.attesaTogli(), 0);
});

test('senza correzioni locali vince ancora il foglio', async () => {
  const { c, g } = app(); await c.doPush(true);
  const f = g.__fogli.App_Sessioni, i = f.d[0].indexOf('min'); f.d.find(r => r.includes('s1'))[i] = 33;
  await c.doPull(false); assert.equal(c.S.sess.find(x => x.id === 's1').min, 33);
});

test('una misura rifatta lo stesso giorno senza rete non torna quella di prima', async () => {
  const { c, rete } = app(); await c.doPush(true);
  rete.su = false; c.S.mis = [Object.assign({}, c.S.mis[0], { vita: 81 })]; c.segnaRiga('mis', giorno(c, 0));
  rete.su = true; await c.doPull(false); assert.equal(c.S.mis[0].vita, 81);
});
