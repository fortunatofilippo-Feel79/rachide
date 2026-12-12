const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, giorno } = require('./carica');

/* 5.10 · la parte grafica approvata il 12/12/2026 (prototipo «Rachide prototipo grafico»):
   stato onesto, bilancio a barre, schema in tre fotogrammi, Corpo in tre famiglie. */

function ben(ctx, gg, extra) {
  return Object.assign({ date: giorno(ctx, gg), w: ctx.weekOf(giorno(ctx, gg)), hrv: null, rhr: null, sonno: null, stress: null, mente: null,
    refl: null, camm: null, alc: false, peso: null, dolm: null, dolmz: '' }, extra || {});
}

test('stato onesto: senza il mattino niente verde, «Dati parziali» in ambra e nessuna proposta in piu\'', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  const st = c.statoOggi();
  assert.equal(st.lvl, 0, 'il livello del motore non cambia');
  assert.equal(st.parziale, true);
  assert.deepEqual(Array.from(st.manca), ['il mattino']);
  assert.equal(st.titolo, 'Dati parziali');
  const h = c.cardVerdetto(true);
  assert.match(h, />Dati parziali</);
  assert.doesNotMatch(h, /Via libera/);
  assert.match(h, /border-color:var\(--amb\)/);
  assert.match(h, /Manca il mattino: senza HRV e FC di stanotte lo stato è a metà\. Seduta come da piano, RIR prudente sulle prime serie\./);
  assert.match(c.cardVerdetto(false), />Recupero: dati parziali</);
});

test('stato onesto: HRV e FC, oppure HybridCharge, bastano per il verde; con una sola misura resta parziale', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  c.S.ben = [ben(c, 0, { hrv: 52, rhr: 55, sonno: 7.5 })];
  let st = c.statoOggi();
  assert.equal(st.parziale, false); assert.equal(st.titolo, 'Via libera');
  c.S.ben = [ben(c, 0, { hc: 82, sonno: 7.5 })];
  st = c.statoOggi();
  assert.equal(st.parziale, false, 'HybridCharge fa le veci di HRV e FC, come in recovery()');
  c.S.ben = [ben(c, 0, { rhr: 55, sonno: 7.5 })];
  st = c.statoOggi();
  assert.equal(st.parziale, true);
  assert.deepEqual(Array.from(st.manca), ['HRV']);
  assert.match(c.cardVerdetto(true), /Manca l'HRV di stanotte: lo stato è a metà\./);
  /* un segnale giallo vince sul parziale: si legge il problema, non il dato mancante */
  c.S.ben = [ben(c, -2, { sonno: 6.2, stress: 2 }), ben(c, -1, { sonno: 6.0, stress: 2 }), ben(c, 0, { sonno: 6.3, stress: 2 })];
  st = c.statoOggi();
  assert.ok(st.lvl >= 1); assert.equal(st.parziale, false);
});

/* 03/11/2026, martedi' della settimana 40: lunedi' fatta la A, oggi la B, sabato la C nel piano */
function settimanaConPiano() {
  const W = 40, c = carica(); c.PLAN = c.buildPlan();
  c.S.sess = [{ id: 's', w: W, date: '02/11/2026', day: 'A', sede: 'Casa', mod: 'Pesi', min: 60, en: 4 }];
  c.S.log = [];
  c.PLAN.A.ex.forEach((e, i) => (e.u ? ['S', 'D'] : ['']).forEach(sd => c.S.log.push({
    id: 'l' + i + sd, w: W, date: '02/11/2026', day: 'A', ex: e.n, side: sd, band: e.b || '', load: e.L || 0,
    reps: Array(e.s).fill(e.lo), rir: 2, rirs: Array(e.s).fill(2), top: false, note: '' })));
  c.S.dispo = { 40: {} };
  c.dateSettimana(W).forEach((d, i) => { c.S.dispo[40][d] = ['casa', 'casa', 'no', 'no', 'no', 'casa', 'no'][i]; });
  c.S.tempo = { 40: { '03/11/2026': 60, '07/11/2026': 90 } };
  const g = c.generaSettimana(W);
  c.S.pianoSett = { 40: { ts: 1, da: 'app', sedute: g.sedute.map(s => ({ data: s.data, d: s.d, l: s.l, t: s.t, agg: s.agg, ser: s.ser, via: s.via })) } };
  return { c, W };
}
const num = s => +String(s).replace(',', '.');

test('bilancio a barre: fatte + oggi + giorni dopo = fine settimana, gruppo per gruppo', () => {
  const { c, W } = settimanaConPiano();
  const lista = c.listaOggiPrevista(W), f = c.fineSettimana(lista, W), fatte = c.serieGiaFatte(W), oggi = c.contributi(lista);
  const h = c.barreOggi(lista, W);
  assert.match(h, /Serie per gruppo · fine settimana/, 'sabato c\'e\' una seduta: la previsione copre la settimana');
  Object.keys(c.TGT).forEach(g => {
    const n = '(\\d+(?:,\\d)?)', m = h.match(new RegExp('aria-label="' + g + ': ' + n + ' fatte, ' + n + ' oggi, ' + n + ' nei giorni dopo; fine settimana ' + n + ','));
    assert.ok(m, 'manca la riga ' + g);
    const [a, o, d, t] = m.slice(1).map(num);
    assert.equal(a, c.r1(fatte[g] || 0), g + ' fatte');
    assert.equal(o, c.r1(oggi[g] || 0), g + ' oggi');
    assert.equal(t, c.r1(f.tot[g] || 0), g + ' fine settimana');
    assert.ok(Math.abs(a + o + d - t) <= 0.15, g + ': i tre pezzi fanno il totale');
  });
  const ok = (h.match(/class="vl">\d/g) || []).length;
  assert.match(h, new RegExp('>[✓▲] ' + ok + ' su 7 nella zona<'), 'il conto in alto e\' quello delle righe verdi');
  assert.match(h, /<i class="l3"><\/i>giorni dopo/);
  assert.match(h, /fill:url\(#brigh\)|class="b2"/, 'la seduta di oggi e\' a righe, non solo un altro colore');
  assert.match(h, /zona 10–20 \(core 6–12\)/);
  assert.doesNotMatch(h, /style="/, 'le larghezze stanno negli attributi SVG, non in stili scritti nel codice');
  /* in Oggi le barre prendono il posto della riga di testo */
  const v = c.viewOggi();
  assert.match(v, /class="card bilo"/);
  assert.doesNotMatch(v, /<b>(Fine settimana|Dopo oggi):<\/b>/);
  /* un solo pulsante pieno: «Inizia» (il «Collega il foglio» del primo avvio a parte) */
  const pri = (v.match(/<button class="btn pri[^"]*"[^>]*>[^<]*/g) || []).filter(x => !/data-a="scfg"/.test(x));
  assert.equal(pri.length, 1, pri.join(' | '));
  assert.match(pri[0], />(Inizia|Riprendi la seduta|Anticipala a oggi)/);
});

test('bilancio a barre: senza sedute dopo e con giorni liberi il rosso non compare, ogni colore ha il suo simbolo', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  const W = c.weekOf(c.today());
  const h = c.barreOggi([], W);
  assert.match(h, /Serie per gruppo · dopo oggi/);
  assert.doesNotMatch(h, /c-stop/, 'la settimana non e\' finita: sotto il minimo resta ambra');
  assert.equal((h.match(/class="vl c-att">▲ /g) || []).length, 7);
  assert.match(h, /aria-label="Petto: 0 fatte, 0 oggi, 0 nei giorni dopo; dopo oggi 0, zona 10-20"/);
  assert.doesNotMatch(h, /<i class="l3">/, 'nessuna seduta dopo: niente voce «giorni dopo» in legenda');
  (h.match(/<span class="vl[^"]*">./g) || []).forEach(s => assert.match(s, /"vl">\d|c-att">▲|c-stop">✕/, 'fuori zona sempre col simbolo: ' + s));
});

test('bilancio a barre: se oggi e\' l\'ultima occasione, sotto il mantenimento diventa ✕ rosso', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  const W = c.weekOf(c.today());
  c.S.dispo = { [W]: {} }; c.dateSettimana(W).forEach(d => { c.S.dispo[W][d] = 'no'; });
  assert.equal(c.ultimaDellaSettimana(W), true);
  const h = c.barreOggi([], W);
  assert.match(h, /Serie per gruppo · fine settimana/);
  assert.equal((h.match(/class="vl c-stop">✕ /g) || []).length, 7);
  assert.match(h, /È l'ultima seduta della settimana\./);
});

test('schema fermo: tre fotogrammi dalle due pose (partenza, a meta\', fine corsa), traccia e freccia solo al centro', () => {
  const c = carica();
  const h = c.figSchema('Floor Press manubri');
  assert.equal((h.match(/<figure class="fgfr">/g) || []).length, 3);
  assert.match(h, /<b>1<\/b> Partenza[\s\S]*<b>2<\/b> A metà[\s\S]*<b>3<\/b> Fine corsa/);
  assert.equal((h.match(/class="fg-tr"/g) || []).length, 1, 'la traccia ambra una volta sola');
  assert.equal((h.match(/class="fg-dir"/g) || []).length, 1, 'la freccia una volta sola');
  const d = c.fgDef('Floor Press manubri');
  assert.match(h, new RegExp('<li><span>1 → 3</span>' + d.k[0].c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  /* con tre o piu' pose: un fotogramma per posa */
  assert.equal((c.figSchema('Y-T-W a busto inclinato').match(/<figure class="fgfr">/g) || []).length, 3);
  assert.equal((c.figSchema('Dead bug').match(/<figure class="fgfr">/g) || []).length, 4);
  /* ogni figura del motore da' uno schema pulito */
  Object.keys(c.FIG).concat(Object.keys(c.FIG_ALIAS)).forEach(n => {
    const s = c.figSchema(n);
    assert.ok(s.length > 200 && !/NaN|undefined/.test(s), n);
  });
  assert.equal(c.figSchema('Esercizio che non esiste'), '');
});

test('seduta: «Ancora» sul primo esercizio e sui multiarticolari, con il perche\' prima della prima serie; RIR 1-2 segnati sui composti', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  c.startSession('A', false, false, 'casa');
  const ex = c.S.draft.ex, h0 = c.exTab(ex[0], 0, ex[0].def);
  assert.match(h0, /<span class="anc"><svg[^>]*>[\s\S]*?<\/svg>Ancora<\/span>/);
  assert.match(h0, /Resta intera se accorci; si cambia a fine blocco \(4–6 settimane\), prima solo per stallo o dolore\./);
  ex.forEach((e, i) => {
    const h = c.exTab(e, i, e.def), comp = c.meta(e.n).t === 'comp';
    assert.equal(/class="anc"/.test(h), i === 0 || comp, e.n);
    assert.equal((h.match(/class="tg"/g) || []).length, c.meta(e.n).sec ? 0 : comp ? 2 : 0, e.n + ': bersaglio RIR');
    if (!c.meta(e.n).sec) assert.match(h, /<div class="rirb big">/);
  });
  /* dopo la prima serie il badge resta, il perche' no */
  c.serieChiudi(ex[0], ex[0].def, 0, 2);
  const h1 = c.exTab(ex[0], 0, ex[0].def);
  assert.match(h1, /Ancora<\/span>/);
  assert.doesNotMatch(h1, /Resta intera se accorci/);
  /* il perche' segue le regole del coach */
  c.REG.bloccoMin = 5; c.REG.bloccoMax = 8;
  assert.match(c.ancoraPerche(), /\(5–8 settimane\)/);
  /* un esercizio solo per oggi non e' un'ancora */
  assert.equal(c.sesAncora(Object.assign({}, ex[0], { extra: true }), 0), false);
});

test('Libreria: la scheda dell\'esercizio parte dallo schema fermo; la figura grande con l\'animazione resta sotto', () => {
  const c = carica(); c.PLAN = c.buildPlan();
  let out = ''; c.sheet = h => { out = h; }; c.posAggiorna = () => {};
  c.guideSheet('RDL (Romanian Deadlift)');
  assert.match(out, /<div class="fgsch lib">/);
  assert.ok(out.indexOf('fgsch') < out.indexOf('posblock'), 'prima lo schema, poi la figura grande');
  c.guideSheet('Box Squat');
  assert.match(out, /<div class="fgsch lib">/);
});

/* Corpo 5.10: 40 giorni di mattine, con due buchi negli ultimi 7 (HRV) e il peso a giorni alterni */
function corpoConDati() {
  const c = carica(); c.PLAN = c.buildPlan();
  c.S.ben = [];
  for (let i = 40; i >= 0; i--) c.S.ben.push(ben(c, -i, { hrv: (i === 2 || i === 4) ? null : 48 + (i % 5), rhr: 56 + (i % 3), hc: 78 + (i % 6),
    sonno: 6.5 + (i % 3) * 0.25, stress: i % 2, peso: i % 2 ? null : 70 + i * 0.01, dolm: 1, dolmz: '' }));
  c.S.profilo = { altezza: 175 };
  c.S.mis = [{ date: giorno(c, -16), w: 0, vita: 85 }, { date: giorno(c, -2), w: 0, vita: 84 }];
  return c;
}

test('Corpo: tre famiglie, ogni casella con periodo e fonte veri e andamento con fascia o limite', () => {
  const c = corpoConDati();
  const h = c.corpoPannello();
  const fam = [...h.matchAll(/<h3 class="cfam">([^<]+)<small>/g)].map(m => m[1]);
  assert.deepEqual(fam, ['Misure del corpo', 'Punteggio del dispositivo', 'Come ti senti']);
  const dopo = t => h.slice(h.indexOf('>' + t + '<small>'));
  assert.match(dopo('Punteggio del dispositivo').split('<h3')[0], /data-v="hc"/);
  assert.match(dopo('Come ti senti'), /data-v="stress"[\s\S]*data-v="dolore"/);
  assert.match(h, /<button class="par largo" data-a="cpar" data-v="vita"/);
  /* l'HRV ha 5 notti su 7: il periodo lo dice, e i due buchi si vedono nell'andamento */
  assert.match(h, /<span class="parper">media 7 g · 5 notti su 7 · Zepp<\/span>/);
  const hrv = h.slice(h.indexOf('data-v="hrv"'), h.indexOf('data-v="fc"'));
  assert.equal((hrv.match(/class="cspm"/g) || []).length, 2);
  assert.match(hrv, /class="cspb"/, 'la fascia dell\'HRV');
  assert.match(h, /ultima pesata (oggi|ieri) · bilancia, a digiuno/);
  assert.match(h, /misura di [a-z]{3} \d+, ogni 14 giorni · metro/);
  assert.match(h, /tuo voto della sera/);
  /* lo stato resta simbolo e parola */
  (h.match(/<span class="pars [^"]+">[^<]*</g) || []).forEach(s => assert.match(s, />(✓ nella norma|▲ da guardare|✕ fuori norma|○ manca il dato)</));
  assert.ok(!/undefined|NaN/.test(h));
});

test('Corpo, dettaglio: 28 giorni con limiti con nome e numero, giorni senza dato, tocco, tabella; 7 giorni a un tocco', () => {
  const c = corpoConDati(); let html = ''; c.sheet = x => { html = x; };
  c.CPAR_PER = 28;
  c.cparApri('fc');
  assert.match(html, /<button class="on" data-a="cparper" data-v="28"/);
  assert.match(html, /class="gt amb">norma \d+<\/text>/);
  assert.match(html, /class="gt amb">limite \+5% [\d,]+<\/text>/);
  assert.equal((html.match(/class="ghit"/g) || []).length, 28);
  assert.match(html, /id="cptip" aria-live="polite"/);
  assert.equal((html.match(/<tr><td>/g) || []).length, 28, 'la tabella dei numeri');
  assert.match(html, /Come si calcola[\s\S]*Bersaglio:<\/b> entro \+5% della norma/);
  c.cparApri('hrv');
  assert.match(html, /class="gt ok">tua fascia \d+-\d+<\/text>/);
  assert.equal((html.match(/class="gbuco"/g) || []).length, 2, 'i due giorni senza HRV');
  /* il tocco: giorno e valore */
  const el = { getAttribute: a => ({ 'data-v': '27', 'data-x': '326' })[a] };
  const tip = { textContent: '' }, linea = { set: {}, setAttribute(a, v) { this.set[a] = v; } };
  c.document.getElementById = id => (id === 'cptip' ? tip : id === 'gxh' ? linea : null);
  c.cparPunto(el);
  assert.match(tip.textContent, /^oggi · \d+ ms$/);
  assert.equal(linea.set.x1, '326');
  /* 7 giorni */
  c.CPAR_PER = 7; c.cparApri('sonno');
  assert.equal((html.match(/class="ghit"/g) || []).length, 7);
  assert.match(html, /class="gt amb">almeno 7 h<\/text>/);
  assert.ok(!/undefined|NaN/.test(html));
});
