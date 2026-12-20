const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.11 (20/12/2026): jolly sempre raggiungibile, KPI vita/torace, «Mi sento poco bene»,
   consigli legati al giorno e al piano. Dati sintetici, piano di fabbrica. */

const W = 40;
/* domenica 08/11: la settimana 40 tutta fatta, da lunedi' a sabato */
function settimanaFatta() {
  const c = carica({ now: new Date(2026, 10, 8, 10).getTime() });
  c.PLAN = c.buildPlan(); c.S.sess = []; c.S.log = [];
  const date = ['02/11/2026', '03/11/2026', '04/11/2026', '05/11/2026', '06/11/2026', '07/11/2026'];
  c.giorniSettimana(W).forEach((g, k) => {
    const d = date[k];
    c.S.sess.push({ id: 's' + k, w: W, date: d, day: g, sede: 'Casa', mod: 'Pesi', min: 60, en: 4 });
    c.PLAN[g].ex.forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
      id: g + i + sd, w: W, date: d, day: g, ex: e.n, side: sd, band: e.b || '', load: e.L || 0,
      reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
  });
  c.S.dispo = { 40: {} }; c.dateSettimana(W).forEach(d => { c.S.dispo[40][d] = 'casa'; });
  c.S.tempo = { 40: {} }; c.S.pianoSett = {};
  c.sheet = h => { c._scheda = h; };
  c.toast = t => { c._toast = t; };
  return c;
}
const MATTINA = new Date(2026, 10, 24, 8, 0, 0).getTime();
function nuovo() { const c = carica({ now: MATTINA }); c.PLAN = c.buildPlan(); c.sheet = h => { c._scheda = h; }; c.toast = t => { c._toast = t; }; return c; }
function malanno(c, v, gg) { const d = giorno(c, gg || 0); c.S.ben.push({ date: d, w: c.weekOf(d), mal: v }); }
function storia(c, giorni) {
  for (let n = giorni; n >= 1; n--) {
    const d = giorno(c, -n);
    c.S.ben.push({ date: d, w: c.weekOf(d), hrv: 44, rhr: 58, sonno: 7.5, stress: 0, mente: 4, refl: 0, camm: 2, resp: true, svelta: n % 2 === 0, alc: false });
  }
}
function mattina(c, b) { c.S.ben.push(Object.assign({ date: c.today(), w: c.weekOf(c.today()), hrv: 44, rhr: 58, sonno: 7.5, alc: false }, b || {})); }
const listaA = c => c.PLAN.A.ex.map(e => Object.assign({}, e));

/* ---------- B1 · jolly ---------- */
test('settimana completa: la jolly resta raggiungibile da Oggi e dal Piano', () => {
  const c = settimanaFatta();
  const h = c.viewOggi();
  assert.match(h, /Settimana completa/);
  assert.match(h, /data-a="jolly"/, 'in Oggi c\'e\' il tasto della jolly');
  assert.match(h, /Il recupero fa parte del programma/);
  assert.match(c.pianoSedute(), /data-a="jolly"/, 'anche fra le sedute del Piano');
  c.jollyApri('bisogni');
  assert.ok(c._scheda, 'la jolly si apre');
});

test('con un malanno segnato la jolly sparisce ovunque e non si apre', () => {
  for (const v of ['collo', 'corpo']) {
    const c = settimanaFatta();
    malanno(c, v);
    assert.doesNotMatch(c.viewOggi(), /data-a="jolly"/, v + ': niente jolly in Oggi');
    assert.doesNotMatch(c.pianoSedute(), /data-a="jolly"/, v + ': niente jolly nel Piano');
    assert.equal(c.jollyExtra(), '');
    c._scheda = null; c.jollyApri('bisogni');
    assert.equal(c._scheda, null, v + ': la scheda non si apre');
    assert.match(c._toast, /malanno/);
  }
});

/* ---------- B2 · vita/torace ---------- */
test('vita/torace: serve due misure, poi stabile, attenzione oltre l\'errore, fuori se sale da tre', () => {
  const c = nuovo();
  const mis = righe => { c.S.mis = righe.map(([gg, vita, torace, peso]) => ({ date: giorno(c, gg), vita, torace, peso })); return c.vtStato(); };
  assert.equal(mis([]).stato, 'na');
  const una = mis([[-14, 85, 100]]);
  assert.equal(una.stato, 'na'); assert.equal(una.v, 0.85);
  const stabile = mis([[-28, 85, 100], [-14, 85.5, 100]]);
  assert.equal(stabile.stato, 'ok', '+0,005 e\' dentro l\'errore di misura'); assert.match(stabile.txt, /stabile/);
  const att = mis([[-28, 85, 100], [-14, 86.5, 100]]);
  assert.equal(att.stato, 'att'); assert.match(att.txt, /oltre l'errore di misura/); assert.match(att.txt, /vita \+1,5 cm, torace uguale/);
  const ko = mis([[-42, 85, 100, 70], [-28, 86, 100, 70], [-14, 87, 100, 70]]);
  assert.equal(ko.stato, 'ko'); assert.match(ko.txt, /sale da tre misure/);
  const calo = mis([[-42, 85, 100, 72], [-28, 86, 100, 71], [-14, 87, 100, 70]]);
  assert.notEqual(calo.stato, 'ko', 'se il peso scende non e\' fuori');
  const giu = mis([[-28, 86, 100], [-14, 84.5, 100]]);
  assert.equal(giu.stato, 'ok'); assert.match(giu.txt, /in calo/);
  /* la misura senza torace non conta */
  assert.equal(mis([[-28, 85, 100], [-14, 90, 0]]).stato, 'na');
});

test('vita/torace e\' un KPI con valore, grafico, tabella e consiglio', () => {
  const c = nuovo();
  c.S.mis = [[-28, 85, 100], [-14, 86.5, 100]].map(([gg, vita, torace]) => ({ date: giorno(c, gg), vita, torace }));
  const k = c.KPI.find(x => x.id === 'vita_torace');
  assert.ok(k && k.fonte === 'barrios16');
  assert.equal(c.kpiValori().vita_torace.stato, 'att');
  const g = c.kpiGrafico('vita_torace');
  assert.match(g, /<table class="ctab/);
  assert.match(g, />0,865</, 'il grafico ha tre decimali: a due le misure sembrano uguali');
  assert.ok(c.CONS_KPI.vita_torace && c.CONS_ORDINE.includes('vita_torace'));
});

/* ---------- B3 · Mi sento poco bene ---------- */
test('malanno: febbre in rosso, raffreddore in giallo, ripresa per tre giorni', () => {
  let c = nuovo(); malanno(c, 'corpo');
  let st = c.statoOggi(), s = st.segnali.find(x => x.k === 'malanno');
  assert.equal(st.lvl, 2); assert.equal(s.lvl, 2);
  c = nuovo(); malanno(c, 'collo');
  s = c.statoOggi().segnali.find(x => x.k === 'malanno');
  assert.equal(s.lvl, 1); assert.match(s.t, /sopra il collo/);
  c = nuovo(); malanno(c, 'corpo', -1);
  assert.equal(c.malRipresa(), 1);
  s = c.statoOggi().segnali.find(x => x.k === 'malanno');
  assert.equal(s.n, 'Ripresa'); assert.equal(s.lvl, 1);
  c = nuovo(); malanno(c, 'corpo', -4);
  assert.equal(c.malRipresa(), 0, 'dopo tre giorni la ripresa e\' finita');
  assert.equal(c.malSegnale(), null);
});

test('malanno: con la febbre si propone solo il riposo, col raffreddore carichi fermi e seduta corta', () => {
  let c = nuovo(); malanno(c, 'corpo');
  const pr = c.proposteOggi(listaA(c));
  assert.equal(pr.length, 1); assert.equal(pr[0].tipo, 'riposo'); assert.equal(pr[0].id, 'malriposo|' + c.today());
  c = nuovo(); malanno(c, 'collo');
  const tipi = c.proposteOggi(listaA(c)).map(p => p.tipo);
  assert.ok(tipi.includes('fermi'), 'carichi dell\'ultima volta');
  assert.ok(tipi.includes('accorcia'), 'seduta piu\' corta');
  assert.ok(!tipi.includes('riposo'));
});

test('riposo autorizzato: Oggi propone di spostare la seduta, niente Inizia e niente jolly', () => {
  const c = nuovo(); malanno(c, 'corpo');
  c.stoDecidi('malriposo|' + c.today(), 'ok');
  const h = c.viewOggi();
  assert.match(h, /Sposta la seduta/);
  assert.match(h, /Allenati lo stesso/, 'decidi sempre tu');
  assert.doesNotMatch(h, /data-a="jolly"/);
  assert.equal(c.consContesto().tipo, 'riposo');
});

test('malanno: il tasto in Oggi, il campo nel mattino e la colonna sul foglio', () => {
  const c = nuovo(); storia(c, 3); mattina(c);
  assert.match(c.viewOggi(), /data-a="malapri"[^>]*>Mi sento poco bene/);
  c.malApri();
  assert.match(c._scheda, /data-a="malsegna" data-v="corpo"/);
  c.formBen(c.today(), false, 'mattina');
  assert.match(c._scheda, /id="bMal"/, 'il campo nel mattino');
  assert.equal(c.SYNC.benRow({ date: c.today(), w: 43, alc: false, resp: false, mal: 'collo' }).mal, 'collo');
  assert.equal(c.SYNC.benRow({ date: c.today(), w: 43, alc: false, resp: false }).mal, '');
});

/* ---------- B4 · consigli legati al giorno ---------- */
test('il contesto del giorno: seduta, fatta, riga leggibile', () => {
  let c = nuovo();
  let x = c.consContesto();
  assert.equal(x.tipo, 'seduta'); assert.equal(x.sed.d, 'A');
  assert.match(x.riga, /^seduta A/); assert.match(x.riga, /giorno 2 di 7/);
  c.S.sess.push({ id: 'oggi', w: c.weekOf(c.today()), date: c.today(), day: 'A', sede: 'Casa', mod: 'Pesi', min: 60, en: 4 });
  x = c.consContesto();
  assert.equal(x.tipo, 'fatta'); assert.match(x.riga, /seduta di oggi fatta/);
  c = nuovo(); malanno(c, 'corpo');
  x = c.consContesto();
  assert.ok(x.prudente); assert.doesNotMatch(x.riga, /camminata/, 'con la febbre niente camminata nella giornata');
});

test('consiglio col malanno anche senza il resto del mattino, con la riga del giorno', () => {
  const c = nuovo(); malanno(c, 'collo');
  const k = c.consiglioOggi();
  assert.equal(k.id, 'malanno');
  assert.match(k.t, /Raffreddore: seduta leggera/);
  assert.match(k.m, /la seduta A/);
  assert.match(c.cardConsiglio(), /Il tuo giorno: seduta A/);
});

test('i KPI che riguardano la seduta valgono solo nei giorni di seduta e non spingono nelle giornate prudenti', () => {
  const c = nuovo();
  assert.equal(c.consVale('serie_dure', { tipo: 'riposo' }), false);
  assert.equal(c.consVale('serie_dure', { tipo: 'seduta', prudente: true }), false);
  assert.equal(c.consVale('serie_dure', { tipo: 'seduta', prudente: false }), true);
  assert.equal(c.consVale('svelta', { tipo: 'riposo', mal: 'collo' }), false);
  assert.equal(c.consVale('svelta', { tipo: 'riposo', ripresa: 2 }), false);
  assert.equal(c.consVale('proteine', { tipo: 'riposo' }), true);
});

test('la scelta del KPI segue la giornata', () => {
  const c = nuovo(); storia(c, 20); mattina(c);
  const ctx = (o) => () => Object.assign({ riga: 'prova', st: c.statoOggi(), prudente: false }, o);
  c.consValori = () => ({ serie_dure: { stato: 'ko', txt: 'x' }, proteine: { stato: 'att', txt: 'y' } });
  c.consContesto = ctx({ tipo: 'riposo' });
  assert.equal(c.consiglioOggi().id, 'proteine', 'giorno di riposo: niente consiglio da seduta');
  c.consContesto = ctx({ tipo: 'seduta', sed: { d: 'A', ora: '' } });
  assert.equal(c.consiglioOggi().id, 'serie_dure');
  c.consContesto = ctx({ tipo: 'seduta', sed: { d: 'A', ora: '' }, prudente: true });
  assert.equal(c.consiglioOggi().id, 'proteine', 'giornata prudente: non si spinge');
  /* fra due KPI fuori, prima quello su cui oggi puoi agire, ogni giorno */
  c.consValori = () => ({ kcal: { stato: 'ko', txt: 'x', v: -200 }, giorni_cibo: { stato: 'ko', txt: 'y' } });
  c.consContesto = ctx({ tipo: 'seduta', sed: { d: 'A', ora: '18:00' } });
  const k = c.consiglioOggi();
  assert.equal(k.id, 'kcal');
  assert.match(k.m, /verso le 16:30, un'ora e mezza prima della seduta/);
  assert.equal(k.giorno, 'prova');
});

test('il recupero basso cambia testo con la giornata', () => {
  const c = nuovo();
  const r = c.CONS_OGGI.find(x => x.id === 'recupero');
  assert.match(r.f({ ctx: { tipo: 'seduta', sed: { d: 'B' } } }).m, /La seduta B resta, senza record/);
  assert.match(r.f({ ctx: { tipo: 'fatta' } }).m, /Seduta fatta/);
  assert.match(r.f({ ctx: { tipo: 'riposo' } }).m, /Oggi riposo vero/);
});

test('con un malanno o in ripresa la revisione non propone serie o esercizi in piu\'', () => {
  const tipi = c => ['A', 'C', 'D'].map(g => c.revProposte(g).map(x => x.tipo)).flat();
  const sano = nuovo();
  assert.ok(tipi(sano).includes('piu') && tipi(sano).includes('nuovo'), 'di fabbrica ci sono');
  for (const [v, gg] of [['collo', 0], ['corpo', 0], ['corpo', -2]]) {
    const c = nuovo(); malanno(c, v, gg);
    const t = tipi(c);
    assert.ok(!t.includes('piu') && !t.includes('nuovo'), v + ' ' + gg + ': restano in coda');
    assert.ok(t.includes('ordine'), 'le altre proposte restano');
  }
});

test('i grafici a linea usano i decimali dichiarati: vita/altezza a tre, sonno a uno', () => {
  const c = nuovo();
  c.S.profilo = Object.assign({}, c.S.profilo || {}, { altezza: 175 });
  c.S.mis = [[-28, 84, 100], [-14, 84.6, 100], [-1, 85.2, 100]].map(([gg, vita, torace]) => ({ date: giorno(c, gg), w: c.weekOf(giorno(c, gg)), vita, torace }));
  const testi = h => (h.match(/<text[^>]*>[^<]*<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, ''));
  assert.ok(testi(c.kpiGrafico('vita_altezza')).includes('0,487'), '85,2 / 175 = 0,487, non 0,49');
  for (let n = 30; n >= 1; n--) { const d = giorno(c, -n); c.S.ben.push({ date: d, w: c.weekOf(d), sonno: 6.5 + (n % 7) / 10, hrv: 44 + (n % 5) * 0.7 }); }
  const numeri = h => testi(h).filter(t => /^\d+(,\d+)?( h)?$/.test(t));
  numeri(c.kpiGrafico('sonno7')).forEach(t => assert.match(t, /^\d+(,\d)?( h)?$/, 'sonno con un decimale: ' + t));
  numeri(c.kpiGrafico('hrv7')).forEach(t => assert.match(t, /^\d+$/, 'HRV intera: ' + t));
});
