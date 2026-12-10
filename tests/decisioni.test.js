const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.5 (proposte 45 e 46, 10/12/2026): Oggi con verdetto, seduta e agenda; una coda sola
   per le decisioni, che si apre dalla card della seduta. 03/11/2026 e' martedi', settimana 40. */
const W = 40;
function settimana() {
  const c = carica(); c.PLAN = c.buildPlan();
  c.S.sess = [{ id: 's', w: W, date: '02/11/2026', day: 'A', sede: 'Casa', mod: 'Pesi', min: 60, en: 4 }];
  c.S.log = [];
  c.PLAN.A.ex.forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
    id: 'l' + i + sd, w: W, date: '02/11/2026', day: 'A', ex: e.n, side: sd, band: e.b || '', load: e.L || 0,
    reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
  c.S.dispo = { 40: {} };
  c.dateSettimana(W).forEach((d, i) => { c.S.dispo[40][d] = ['casa', 'casa', 'no', 'no', 'no', 'casa', 'no'][i]; });
  c.S.tempo = { 40: { '03/11/2026': 60, '07/11/2026': 90 } };
  const g = c.generaSettimana(W);
  c.S.pianoSett = { 40: { ts: 1, da: 'app', sedute: g.sedute.map(s => ({ data: s.data, d: s.d, l: s.l, t: s.t, ora: '18:00', agg: s.agg, ser: s.ser, via: s.via })) } };
  const ben = (gg, x) => Object.assign({ date: giorno(c, gg), w: c.weekOf(giorno(c, gg)), hrv: null, rhr: null, sonno: null, stress: null,
    mente: null, refl: null, camm: null, alc: false, peso: null, dolm: null, dolmz: '' }, x);
  c.S.ben = [ben(-2, { sonno: 6.2, stress: 2 }), ben(-1, { sonno: 6.0, stress: 2 }), ben(0, { sonno: 6.3, stress: 2, hrv: 50, rhr: 55 })];
  return c;
}

test('Oggi: verdetto con tre indicatori, le proposte non stanno piu\' nella pagina ma nella coda', () => {
  const c = settimana();
  const h = c.viewOggi();
  assert.match(h, /class="ind3"/);
  assert.equal((h.match(/class="ik"/g) || []).length, 3);
  assert.match(h, /data-a="decapri"/);
  /* due decisioni aperte dallo stato di oggi: carichi fermi e seduta piu' corta */
  assert.match(h, /2 decisioni: oggi tieni i carichi dell'ultima volta, seduta più corta/);
  assert.ok(!/data-a="stook"/.test(h), 'Autorizzo sta nella coda, non in Oggi');
  assert.ok(!/undefined|NaN/.test(h));
  /* Inizia nella card della seduta, dopo la riga delle decisioni */
  assert.ok(h.indexOf('data-a="decapri"') < h.indexOf('data-a="open"'));
});

test('la coda: la tua giornata, lo stato di oggi, la revisione, e Inizia con i minuti', () => {
  const c = settimana();
  const o = c.sedutaDiOggi();
  assert.equal(o.d, 'B'); assert.equal(o.futura, false);
  const h = c.decisioniHtml(o);
  for (const t of ['Decisioni per la seduta B', 'La tua giornata', 'Oggi · pesi · 60′', '18:00 nel piano', 'Dal tuo stato di oggi', 'Dalla revisione delle sedute'])
    assert.ok(h.includes(t), 'manca: ' + t);
  assert.match(h, /mer 4, gio 5, ven 6<\/b> occupato/);
  assert.match(h, /sab 7<\/b> seduta \w+ · pesi 90′/);
  assert.match(h, /Con il sì: /);
  assert.match(h, /data-a="open" data-d="B" data-l="casa">Inizia · B in \d+′/);
  assert.ok(!/undefined|NaN/.test(h));
});

test('decidere nella coda: la riga in Oggi conta le decisioni prese, e si puo\' cambiare idea', () => {
  const c = settimana();
  const o = c.sedutaDiOggi();
  const acc = c.proposteOggi(o.piano).find(p => p.tipo === 'accorcia');
  c.stoDecidi(acc.id, 'ok');
  /* resta aperta quella sui carichi: la riga mostra prima cio' che manca */
  assert.match(c.rigaDecisioni(c.sedutaDiOggi()), /1 decisione: oggi tieni i carichi/);
  c.stoDecidi(c.proposteOggi(o.piano).find(p => p.tipo === 'fermi').id, 'no');
  assert.match(c.rigaDecisioni(c.sedutaDiOggi()), /2 decisioni prese · puoi cambiare idea/);
  const h = c.decisioniHtml(c.sedutaDiOggi());
  assert.match(h, /Autorizzata ✓/);
  assert.match(h, /data-a="stox"/);
  const m1 = +/Inizia · B in (\d+)′/.exec(h)[1], m0 = Math.round(c.minutiSeduta(o.piano));
  assert.ok(m1 < m0, 'la seduta accorciata dura meno: ' + m1 + ' contro ' + m0);
  c.stoDecidi(acc.id, null);
  assert.match(c.rigaDecisioni(c.sedutaDiOggi()), /1 decisione: seduta più corta/);
  assert.match(c.rigaDecisioni(c.sedutaDiOggi()), /class="decrow aperta"/);
});

test('tutti i segnali: il foglio ha ogni segnale con il suo simbolo', () => {
  const c = settimana();
  let html = '';
  c.sheet = x => { html = x; };
  c.stoTutti();
  const st = c.statoOggi();
  st.segnali.forEach(x => assert.ok(html.includes(x.n), x.n));
  assert.match(html, /[✓▲✕○] /);
});
