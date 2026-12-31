/* 5.12: libreria Markour, percorsi a lungo termine, blocchi di mobilita', consigli.
   I 10 test di accettazione del prompt di integrazione (20/12/2026), nell'ordine. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carica: base, giorno, fileApp, RADICE } = require('./carica');
const { finto, post } = require('./foglio-finto');
const imp = require('../tools/importa-markour.js');

const carica = (files) => { const c = base(files ? { files } : undefined); c.S.patches = []; c.PLAN = c.buildPlan(); return c; };
const scheda = (c) => c.document.getElementById('sheetIn').innerHTML;
const testo = (h) => h.replace(/<[^>]+>/g, ' ');
const SEGRETO = 'segreto-di-prova-123';
/* i dati dell'app vivono in un altro contesto: si confrontano come JSON */
const eq = (a, b, msg) => assert.equal(JSON.stringify(a), JSON.stringify(b), msg);

/* due sedute registrate in giorni diversi */
function dueSedute(c, o, giorni) {
  giorni = giorni || [-3, -1];
  const a = c.mkRegistra(Object.assign({ date: giorno(c, giorni[0]) }, o));
  const b = c.mkRegistra(Object.assign({ date: giorno(c, giorni[1]) }, o));
  assert.ok(a.ok && b.ok, (a.perche || '') + (b.perche || ''));
  return b;
}

/* --- 1 --- */
test('1 · import: 67 esercizi, conteggi del pacchetto, reimport identico, lo storico resta', () => {
  const c = carica();
  assert.equal(c.MARKOUR.length, 67);
  const per = (k) => c.MARKOUR.reduce((a, e) => { a[e[k]] = (a[e[k]] || 0) + 1; return a; }, {});
  assert.deepEqual(per('categoria'), { 'mobilità': 19, core: 15, gambe: 12, skill: 8, trazione: 8, spinta: 5 });
  assert.deepEqual(per('livello'), { base: 37, intermedio: 21, avanzato: 9 });
  const ids = c.MARKOUR.map(e => e.id);
  assert.equal(new Set(ids).size, 67);
  ids.forEach(id => assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/));
  c.MARKOUR.forEach(e => {
    assert.match(e.fonte, /^https:\/\/www\.instagram\.com\//, e.id);
    e.progressioni.forEach(p => assert.ok(p.esecuzione.length > 0, e.id + ' ' + p.nome));
  });
  /* reimport: dalla stessa sorgente lo stesso file, byte per byte */
  const pub = fs.readFileSync(imp.PUBBLICA, 'utf8'), met = fs.readFileSync(imp.METODO, 'utf8');
  const r = imp.costruisci(pub, met);
  assert.deepEqual(r.errori, []);
  assert.equal(r.js, fs.readFileSync(imp.USCITA, 'utf8'));
  assert.equal(r.md, fs.readFileSync(imp.REPORT, 'utf8'));
  assert.match(r.md, /progressioni_dichiarate: false/);
  /* nessuna nota personale nuova nella copia pubblica */
  assert.ok(!imp.PERSONALE.test(pub));
  /* lo storico referenzia id + nome del gradino: un reimport che rinomina il gradino non lo perde */
  const s = c.mkRegistra({ id: 'push-up', vals: [10, 10, 9], rirs: [2, 2, 2], date: giorno(c, -1) });
  assert.ok(s.ok);
  assert.equal(s.riga.mk, 'push-up');
  assert.equal(s.riga.grad, c.mkEx('push-up').progressioni[0].nome);
  c.mkEx('push-up').progressioni[0].nome = 'Nome cambiato da un nuovo import';
  assert.equal(c.mkDelGradino('push-up', 0).length, 1);
  assert.equal(c.S.mk.length, 1);
});

/* --- 2 --- */
test('2 · schede: handstand, dragon flag, push-up, side plank con passi, gradini, criteri, fonte, evidenza', () => {
  const c = carica();
  ['handstand-verticale', 'dragon-flag', 'push-up', 'side-plank'].forEach(id => {
    const e = c.mkEx(id);
    c.mkScheda(id);
    const h = scheda(c);
    e.esecuzione.forEach(p => assert.ok(h.includes(c.esc(p)), id + ': passo ' + p));
    e.errori_comuni.filter(x => !/^non specificat/i.test(x)).forEach(p => assert.ok(h.includes(c.esc(p)), id + ': errore ' + p));
    e.cue_tecnici.filter(x => !/^non specificat/i.test(x)).forEach(p => assert.ok(h.includes(c.esc(p)), id + ': cue ' + p));
    assert.ok(h.includes(c.esc(e.dosaggio_tipo)), id + ': dosaggio');
    assert.ok(h.includes('href="' + e.fonte + '"'), id + ': fonte cliccabile');
    assert.match(h, /class="mkev [dm]">(dichiarato|mostrato)</);
    e.progressioni.forEach((p, i) => {
      assert.ok(h.includes(c.esc(p.criterio_passaggio)), id + ': criterio del gradino ' + (i + 1));
      p.esecuzione.forEach(x => assert.ok(h.includes(c.esc(x)), id + ': esecuzione del gradino ' + (i + 1)));
      const g = e.rx.gr[i];
      if (g.crit.o === 'rachide' && i < e.progressioni.length - 1 && e.rx.passaggi)
        assert.ok(h.includes('regola Rachide (criterio non dichiarato nei contenuti)'), id + ' gradino ' + (i + 1));
    });
    assert.ok(!/undefined|NaN/.test(h), id);
  });
  /* dove il criterio tace, la scheda lo dice e nomina la regola applicata */
  c.mkScheda('handstand-verticale');
  assert.match(scheda(c), /non specificato nei contenuti/);
  assert.match(scheda(c), /regola Rachide \(criterio non dichiarato nei contenuti\)/);
  /* il dragon flag ha i criteri di Markour e la misura che segue il gradino: il 2 a secondi */
  c.mkScheda('dragon-flag');
  assert.match(scheda(c), /criterio Markour/);
  assert.equal(c.mkMis('dragon-flag', 1), 'secondi');
  assert.equal(c.mkMis('dragon-flag', 0), 'reps');
  /* la libreria Markour accanto a quella di Rachide */
  c.MK_UI.lib = 'markour';
  const lib = c.libreria();
  assert.match(lib, /data-v="markour">Markour</);
  assert.equal((lib.match(/data-a="mkapri"/g) || []).length, 67);
});

/* --- 3 e 6 --- */
function attivaHspu(c) {
  /* 5.15: verticale e HSPU chiedono anche il via libera spalle (regola del coach) */
  assert.equal(c.mkAttiva('handstand-verticale', true).ok, false);
  assert.match(c.mkAttiva('handstand-verticale', true).perche, /Via libera spalle/);
  assert.ok(c.mkSegnaVia('spalle', giorno(c, -1)));
  c.S.log.push({ id: 'l-pike', w: c.weekOf(giorno(c, -10)), date: giorno(c, -10), day: 'B', ex: 'Pike push-up', side: '', band: '', load: 0, reps: [20, 15, 12], rir: 1, rirs: [1, 1, 1], top: false, note: '' });
  assert.ok(c.mkAttiva('handstand-verticale', true).ok);
  c.S.mk.push({ id: 'm-hs', w: c.weekOf(giorno(c, -9)), date: giorno(c, -9), day: 'MK', ex: 'Markour · verticale', mk: 'handstand-verticale',
    grad: c.mkEx('handstand-verticale').progressioni[4].nome, gi: 4, mis: 'secondi', reps: [18, 15], rir: null, rirs: null, marg: null, dol: 0, dolz: '', note: '', blocco: '', top: false });
  const r = c.mkAttiva('handstand-push-up', false);
  assert.equal(r.chiediConferma, true);
  assert.equal(r.avviso, 'Carico elevato su spalle e polsi. Attiva solo con prerequisiti completi e senza dolore.');
  assert.ok(c.mkAttiva('handstand-push-up', true).ok);
}
test('3 · criterio dichiarato: 2 sedute con 10 wall HSPU → proposta «Bent Handstand», criterio Markour', () => {
  const c = carica();
  attivaHspu(c);
  assert.equal(c.mkGi('handstand-push-up'), 1, 'raggiunti i prerequisiti si parte dal gradino 2');
  c.mkRegistra({ id: 'handstand-push-up', vals: [10, 9, 8], rirs: [1, 1, 2], date: giorno(c, -3) });
  assert.equal(c.mkValuta('handstand-push-up').avanza, null, 'una seduta sola non basta');
  dueSedute(c, { id: 'handstand-push-up', vals: [10, 9, 8], rirs: [1, 1, 2] });
  const v = c.mkValuta('handstand-push-up');
  assert.ok(v.avanza);
  assert.equal(c.mkEx('handstand-push-up').progressioni[v.avanza.a].nome, '3. Bent Handstand');
  assert.equal(v.avanza.regola.nome, 'criterio Markour');
  c.mkScheda('handstand-push-up');
  assert.match(scheda(c), /Proposta: passa a «3\. Bent Handstand»/);
  assert.match(scheda(c), /criterio Markour/);
  /* proposta, mai imposta: il gradino resta finche' non confermi */
  assert.equal(c.mkGi('handstand-push-up'), 1);
  c.mkAzione('mkav', { v: 'handstand-push-up' });
  assert.equal(c.mkGi('handstand-push-up'), 2);
  const st = c.S.mkStato['handstand-push-up'];
  const ult = st.storia[st.storia.length - 1];
  assert.equal(ult.da, 1); assert.equal(ult.a, 2); assert.equal(ult.data, c.today()); assert.equal(ult.regola, 'criterio Markour');
  /* il gradino Bent Handstand si misura in secondi */
  assert.equal(c.mkMis('handstand-push-up', 2), 'secondi');
  /* la storia va sul foglio con le impostazioni (gruppo markour di App_Config) */
  assert.ok(c.cfgRighe(false).some(r => r.gruppo === 'markour' && r.v.includes('Bent Handstand')));
});

/* --- 4 --- */
test('4 · criterio non dichiarato: tetto del range con RIR ≥ 1 per 2 sedute → proposta «regola Rachide»', () => {
  const c = carica();
  assert.equal(c.mkEx('push-up').rx.gr[0].crit.o, 'rachide');
  dueSedute(c, { id: 'push-up', vals: [15, 15, 15], rirs: [0, 1, 1] }, [-6, -5]);
  assert.equal(c.mkValuta('push-up').avanza, null, 'con RIR 0 non si propone');
  dueSedute(c, { id: 'push-up', vals: [15, 15, 15], rirs: [1, 2, 1] });
  const v = c.mkValuta('push-up');
  assert.ok(v.avanza);
  assert.equal(v.avanza.a, 1);
  assert.equal(v.avanza.regola.nome, 'regola Rachide (criterio non dichiarato nei contenuti)');
  c.mkScheda('push-up');
  assert.match(scheda(c), /Proposta: passa a/);
  /* «Non ora»: la proposta torna solo con una seduta nuova */
  c.mkRifiuta('push-up', 'av');
  assert.equal(c.mkValuta('push-up').avanza, null);
  c.mkRegistra({ id: 'push-up', vals: [15, 15, 15], rirs: [1, 1, 1] });
  assert.ok(c.mkValuta('push-up').avanza);
});

/* --- 5 --- */
test('5 · tempo e ripetizioni: hollow body in secondi, push-up con RIR, andata e ritorno dal foglio', () => {
  const c = carica();
  assert.ok(c.mkCambiaGradino('hollow-body', 1, 'scelta', 'scelta tua'));
  assert.equal(c.mkMis('hollow-body', 1), 'secondi');
  const h = c.mkRegistra({ id: 'hollow-body', vals: [20, 25, 30], marg: [2, '', ''] });
  assert.ok(h.ok, h.perche);
  assert.equal(h.riga.mis, 'secondi'); assert.equal(h.riga.rirs, null);
  const senzaRir = c.mkRegistra({ id: 'push-up', vals: [12, 11, 10], rirs: [2, 1] });
  assert.equal(senzaRir.ok, false, 'a ripetizioni il RIR serve');
  const p = c.mkRegistra({ id: 'push-up', vals: [12, 11, 10], rirs: [2, 1, 1] });
  assert.ok(p.ok);
  eq(p.riga.rirs, [2, 1, 1]); assert.equal(p.riga.rir, 1);
  /* le righe Markour stanno fuori da S.log; sul foglio vanno in App_Log con le loro colonne */
  assert.equal(c.S.log.length, 0);
  const pay = c.SYNC.payloadAll();
  assert.equal(pay.log.length, 2);
  const ctx = finto(SEGRETO);
  assert.equal(post(ctx, { secret: SEGRETO, modo: 'tutto', log: pay.log }).ok, true);
  const testata = ctx.__fogli.App_Log.d[0];
  ['mk', 'grad', 'gi', 'mis', 'marg', 'dol', 'rirs'].forEach(k => assert.ok(testata.includes(k), 'colonna ' + k));
  const letto = post(ctx, { secret: SEGRETO, azione: 'leggi' });
  const c2 = carica();
  c2.SYNC.adopt(letto, 0);
  assert.equal(c2.S.log.length, 0, 'le righe Markour non entrano nel log del piano');
  assert.equal(c2.S.mk.length, 2);
  const hb = c2.S.mk.find(r => r.mk === 'hollow-body'), pu = c2.S.mk.find(r => r.mk === 'push-up');
  eq(hb.reps, [20, 25, 30]); assert.equal(hb.mis, 'secondi'); assert.equal(hb.gi, 1); assert.equal(hb.marg[0], 2);
  eq(pu.reps, [12, 11, 10]); assert.equal(pu.mis, 'reps'); eq(pu.rirs, [2, 1, 1]); assert.equal(pu.rir, 1);
  assert.equal(c2.mkDelGradino('hollow-body', 1).length, 1, 'storico per gradino');
  /* le righe del piano non cambiano forma (stessa impronta di prima) */
  const c3 = carica();
  c3.S.log.push({ id: 'l1', w: 40, date: giorno(c3, -1), day: 'A', ex: 'Push-up', side: '', band: '', load: 0, reps: [10, 10], rir: 2, rirs: [2, 2], top: false, note: '' });
  assert.ok(!('mk' in c3.SYNC.payloadAll().log[0]));
});

/* --- 6 --- */
test('6 · prerequisiti: HSPU senza 20 V-push up resta bloccato, con il messaggio dei prerequisiti', () => {
  const c = carica();
  const r = c.mkAttiva('handstand-push-up', true);
  assert.equal(r.ok, false);
  assert.match(r.perche, /Prerequisiti dichiarati non ancora raggiunti/);
  assert.match(r.perche, /20 V-push ups \(il tuo meglio: nessuna registrazione\)/);
  assert.equal(c.mkAttivo('handstand-push-up'), false);
  assert.equal(c.mkRegistra({ id: 'handstand-push-up', gi: 1, vals: [10], rirs: [1] }).ok, false);
  c.mkScheda('handstand-push-up');
  assert.match(scheda(c), /Percorso bloccato/);
  /* 19 non bastano */
  c.S.log.push({ id: 'l-pike', w: 40, date: giorno(c, -2), day: 'B', ex: 'Pike push-up', side: '', band: '', load: 0, reps: [19, 15], rir: 1, rirs: [1, 1], top: false, note: '' });
  assert.match(c.mkAttiva('handstand-push-up', true).perche, /il tuo meglio: 19 ripetizioni/);
  /* 5.15: la planche ha la catena del coach ed e' bloccata dai suoi prerequisiti */
  const pl = c.mkAttiva('planche', true);
  assert.equal(pl.ok, false); assert.match(pl.perche, /Prerequisiti del coach non ancora raggiunti: 15 push-up/);
  assert.match(pl.perche, /Via libera spalle di un professionista, con la data \(non ancora segnato\)/);
  /* la reverse planche resta senza catena: si scrive quando arrivi al back lever */
  const rp = c.mkAttiva('reverse-planche', true);
  assert.equal(rp.ok, false); assert.equal(rp.catena, true); assert.match(rp.perche, /Back lever, gradino «Advanced tuck»/);
  /* il dragon flag ha i prerequisiti del coach (hollow hold e reflusso) */
  assert.match(c.mkAttiva('dragon-flag', false).perche, /Hollow hold 3 × 30 s/);
  /* senza flag spalle e senza prerequisiti: si attiva subito */
  assert.ok(c.mkAttiva('pistol-squat', false).ok);
  /* i percorsi sono tutti visibili, separati dalle sedute */
  const h = c.mkPercorsi();
  c.MARKOUR.filter(e => e.rx.percorso).forEach(e => assert.ok(h.includes(c.esc(e.nome_it)), e.id));
  assert.equal(c.MARKOUR.filter(e => e.rx.percorso).length, 10);
  assert.match(h, /cautela: spalle, polsi/);
});

/* --- 7 --- */
test('7 · dolore 5 sul dip: regressione proposta, avanzamento sospeso, consiglio neutro', () => {
  const c = carica();
  assert.equal(c.mkAttivo('dip'), false, 'flag spalle: spento finche\' non lo accendi');
  const a = c.mkAttiva('dip', false);
  assert.equal(a.chiediConferma, true);
  assert.ok(c.mkAttiva('dip', true).ok);
  const r = c.mkRegistra({ id: 'dip', vals: [10, 10, 10], rirs: [2, 2, 2], dol: 5, zona: 'spalla_sx' });
  assert.ok(r.ok);
  assert.equal(r.riga.dolz, 'spalla_sx:5');
  const v = c.mkValuta('dip');
  assert.equal(v.sospeso, true); assert.equal(v.avanza, null);
  assert.equal(v.dolore.v, 5); assert.equal(v.dolore.forte, true);
  assert.match(v.regredisci.testo, /Piegamenti inclinati al muro/);
  c.mkScheda('dip');
  const h = scheda(c);
  assert.match(h, /avanzamento è sospeso/);
  assert.match(h, /parlane con il professionista che ti segue/);
  assert.ok(!/diagnos/i.test(testo(h).replace(/Nessuna diagnosi/g, '')));
  /* il dolore ferma anche un avanzamento gia' maturo */
  dueSedute(c, { id: 'push-up', vals: [15, 15, 15], rirs: [1, 1, 1] });
  assert.ok(c.mkValuta('push-up').avanza);
  c.mkRegistra({ id: 'push-up', vals: [15, 15, 15], rirs: [1, 1, 1], dol: 2, zona: 'polso_sx' });
  const pv = c.mkValuta('push-up');
  assert.equal(pv.avanza, null); assert.ok(pv.regredisci); assert.equal(pv.dolore.forte, false);
  /* mancata chiusura del minimo per 2 sedute: torna al gradino precedente */
  c.mkCambiaGradino('australian-pull-up', 1, 'scelta', 'scelta tua');
  dueSedute(c, { id: 'australian-pull-up', vals: [3, 2, 2], rirs: [0, 0, 0] });
  const ap = c.mkValuta('australian-pull-up');
  assert.ok(ap.regredisci); assert.equal(ap.regredisci.a, 0);
});

/* --- 8 --- */
test('8 · àncora: piano e sedute identici prima e dopo l\'import, lo storico non si tocca', () => {
  const senza = fileApp().filter(f => !/^4[12]-markour/.test(f));
  const c0 = carica(senza), c1 = carica();
  assert.equal(typeof c0.MARKOUR, 'undefined');
  assert.equal(JSON.stringify(c1.buildPlan()), JSON.stringify(c0.buildPlan()));
  eq(c1.giorniBase(), c0.giorniBase());
  assert.equal(c1.pianoSedute(), c0.pianoSedute());
  assert.equal(c1.pianoSettimana(), c0.pianoSettimana());
  /* con sedute Markour registrate, settimana, serie e log del piano restano quelli */
  const riga = { id: 'l1', w: c1.weekOf(giorno(c1, -1)), date: giorno(c1, -1), day: 'A', ex: 'Push-up', side: '', band: '', load: 0, reps: [10, 10, 10], rir: 2, rirs: [2, 2, 2], top: false, note: '' };
  [c0, c1].forEach(c => c.S.log.push(JSON.parse(JSON.stringify(riga))));
  const w = c1.weekOf(c1.today());
  const prima = JSON.stringify([c1.S.log, c1.S.sess, c1.statoSettimana(w), c1.serieGruppo(c1.S.log)]);
  assert.ok(c1.mkRegistra({ id: 'push-up', vals: [12, 12, 12], rirs: [1, 1, 1] }).ok);
  assert.ok(c1.mkAttiva('pistol-squat').ok);
  c1.mkSegnaVia('spalle');
  c1.mkSegnaBlocco('gobba', 'wall-slides', 0, '');
  assert.equal(JSON.stringify([c1.S.log, c1.S.sess, c1.statoSettimana(w), c1.serieGruppo(c1.S.log)]), prima);
  assert.equal(JSON.stringify(c1.buildPlan()), JSON.stringify(c0.buildPlan()));
  assert.equal(c1.pianoSedute(), c0.pianoSedute());
  const p0 = c0.SYNC.payloadAll(), p1 = c1.SYNC.payloadAll();
  eq(p1.log.filter(r => !r.mk), p0.log);
  eq(p1.sess, p0.sess);
});

/* --- 9 --- */
test('9 · mobilità: routine gobba completata, spunta del giorno e conto della settimana', () => {
  const c = carica();
  const b = c.mkBlocco('gobba');
  assert.equal(b.voci.length, 6);
  assert.equal(b.freq, 'almeno 3 volte a settimana');
  assert.equal(c.mkBloccoGiorno('gobba').completo, false);
  b.voci.forEach((v, i) => c.mkSegnaBlocco('gobba', v.id, v.gi, i === 0 ? '45' : ''));
  const g = c.mkBloccoGiorno('gobba');
  assert.equal(g.completo, true); assert.equal(g.fatti, 6); assert.equal(g.spente, 0);
  assert.equal(c.mkBloccoSettimana('gobba'), 1);
  const h = c.mkMobilita();
  assert.match(h, /Routine gobba · <span class="c-ok">fatta oggi ✓<\/span>/);
  assert.match(h, /Questa settimana: 1 giorno completo/);
  /* togliere la spunta toglie la riga */
  c.mkSegnaBlocco('gobba', b.voci[0].id, b.voci[0].gi);
  assert.equal(c.mkBloccoGiorno('gobba').completo, false);
  assert.equal(c.S.mk.filter(r => r.blocco === 'gobba').length, 5);
  /* «Segna tutto» e gli altri blocchi */
  c.mkAzione('mktutto', { k: 'gobba' });
  assert.equal(c.mkBloccoGiorno('gobba').completo, true);
  c.mkAzione('mktutto', { k: 'bacino' });
  assert.equal(c.mkBloccoGiorno('bacino').completo, true);
  c.mkAzione('mktutto', { k: 'quotidiano' });
  assert.equal(c.mkBloccoGiorno('quotidiano').completo, true);
  /* i blocchi non contano come sedute */
  assert.equal(c.S.sess.length, 0); assert.equal(c.S.log.length, 0);
  assert.match(c.briefing(), /Routine gobba: 1 giorni completi questa settimana/);
});

/* --- 10 --- */
test('10 · consigli: badge di evidenza, nessuna quantità prescrittiva generata', () => {
  const c = carica();
  const h = c.mkConsigli();
  ['affermazione dell\'autore', 'citazione indiretta non verificata', 'messaggi non uniformi nei contenuti'].forEach(ev =>
    assert.ok(h.includes(c.esc(ev)), ev));
  assert.match(h, /class="mkev d">dichiarato</);
  assert.match(h, /class="mkev m">mostrato</);
  /* ogni numero mostrato viene dal testo di Markour: l'app non ne aggiunge */
  const sorgente = fs.readFileSync(path.join(RADICE, 'dati', 'markour', 'alimentazione-e-abitudini.md'), 'utf8');
  /* 5.19: i numeri dei dati personali stanno a parte, nelle righe .mkio */
  const voci = h.replace(/<div class="[^"]*mkio[^"]*">[\s\S]*?<\/div>/g, '');
  const numeri = (testo(voci).match(/\d+(?:[.,]\d+)?/g) || []);
  numeri.forEach(n => assert.ok(sorgente.includes(n), 'numero non nella fonte: ' + n));
  /* «g/kg» e «kcal» compaiono solo dove la fonte dice che non sono specificati */
  const conta = (s, re) => (s.match(re) || []).length;
  [/g\/kg/gi, /kcal/gi, /calorie/gi].forEach(re => assert.ok(conta(testo(h), re) <= conta(sorgente, re), String(re)));
});

/* criterio di accettazione 10: nessun valore inventato nei range e nei criteri */
test('nessun valore inventato: ogni range e criterio viene da Markour o porta l\'etichetta Rachide', () => {
  const c = carica();
  const R = c.MARKOUR_RANGE_RACHIDE;
  c.MARKOUR.forEach(e => {
    const fonte = JSON.stringify(e);
    e.rx.gr.forEach((g, i) => {
      const r = g.range, dove = e.id + ' gradino ' + (i + 1);
      if (g.crit.o === 'markour') g.crit.voci.forEach(v => assert.ok(e.progressioni[i].criterio_passaggio.includes(String(v.min)), dove + ' criterio ' + v.min));
      if (!r) return;
      /* 5.15: i gradini di preparazione delle catene del coach dicono il loro range */
      if (r.o === 'coach') {
        assert.equal(e.rx.catena, 'coach', dove);
        assert.equal(e.progressioni[i].origine, 'coach', dove);
        assert.deepEqual([r.lo, r.hi, r.s], [e.progressioni[i].r.lo, e.progressioni[i].r.hi, e.progressioni[i].r.s], dove);
        assert.match(c.mkRangeOrig(r), /^catena del coach/);
        return;
      }
      if (r.o === 'rachide') {
        assert.deepEqual([r.lo, r.hi], [R[r.u].lo, R[r.u].hi], dove);
        assert.ok(r.s === R[r.u].s || (e.categoria === 'mobilità' && r.s === 1), dove + ' serie');
        assert.equal(c.mkRangeOrig(r), 'range Rachide (non dichiarato da Markour)');
        return;
      }
      assert.ok(fonte.includes(r.testo.slice(0, 20)), dove + ' testo del dosaggio');
      const dichiarati = r.testo.includes(String(r.lo)) && r.testo.includes(String(r.hi));
      const daRachide = /Rachide/.test(r.nota) && r.lo === R[r.u].lo && r.hi === R[r.u].hi;
      assert.ok(dichiarati || daRachide, dove + ' ' + r.lo + '-' + r.hi);
      if (r.o === 'markour' && r.nota) assert.match(r.nota, /minimo del range dichiarato|serie/, dove);
    });
  });
});

test('briefing e foglio: il coach vede percorsi e proposte solo quando ci sono', () => {
  const c = carica();
  const vuoto = c.briefing();
  assert.ok(!/Markour/.test(vuoto));
  dueSedute(c, { id: 'push-up', vals: [15, 15, 15], rirs: [1, 1, 1] });
  const b = c.briefing();
  assert.match(b, /Libreria e percorsi Markour \(fuori dalle sedute della settimana/);
  assert.match(b, /Piegamenti sulle braccia \[push-up\]: gradino 1\/3/);
  assert.match(b, /proposta: passa a/);
  /* App_Config: il gruppo markour torna da un altro telefono */
  const c2 = carica();
  c2.cfgApplica('markour', JSON.parse(JSON.stringify(c.S.mkStato || {})));
  eq(c2.S.mkStato, c.S.mkStato || {});
});

/* ============================================================
   5.13: esercizi Markour nel ripianificatore. Il piano non cambia
   (lo cambia la patch approvata); cambia quello che il ripianificatore
   puo' scegliere fuori casa, sempre con l'attrezzo del giorno e
   tenendo l'equilibrio dei gruppi.
   ============================================================ */
const PIANO_PROVA = [
  { op: 'esercizio', n: 'Curl 3/7', g: 'Bicipiti', t: 'iso' },
  { op: 'add', d: 'C', ex: { n: 'Curl 3/7', s: 2, lo: 20, hi: 25, L: 10 } },
  { op: 'add', d: 'D', ex: { n: 'RDL (Romanian Deadlift)', s: 3, lo: 8, hi: 10, L: 14 } },
  { op: 'add', d: 'D', ex: { n: 'Tate press a terra', s: 3, lo: 10, hi: 12, L: 10 } }
];
const conPiano = (now) => { const c = base(now ? { now } : undefined); c.S.patches = [{ ts: 'x', ops: PIANO_PROVA }]; c.PLAN = c.buildPlan(); return c; };
const eqDi = (c, x) => c.libEqVero(x) || c.libInfo(x.n).eq;

test('ripianificatore: gli esercizi Markour entrano nella libreria con la fonte, il testo della scheda e le regole Rachide dette', () => {
  const c = carica();
  const norm = (t) => String(t).replace(/\s*\([^()]*\)\s*\.?\s*$/, '').replace(/\.\s*$/, '').trim();
  assert.ok(c.MARKOUR_LIB.length >= 5);
  for (const x of c.MARKOUR_LIB) {
    const e = c.mkEx(x.mk.id), l = c.LIB[x.n];
    assert.ok(e && l, x.n);
    assert.equal(l.eq, 'corpo', x.n + ': solo corpo libero');
    assert.equal(c.EX[x.n].mk, x.mk.id);
    assert.equal(x.mk.fonte, e.fonte, x.n + ': fonte');
    /* ogni riga che non e' di Rachide e' testo della scheda Markour */
    const fonti = e.esecuzione.concat(e.progressioni[x.mk.gi].esecuzione, e.errori_comuni, e.cue_tecnici).map(norm);
    const daScheda = x.lib.corpo.map(r => r[1]).filter(t => fonti.includes(norm(t)));
    assert.ok(daScheda.length >= 1, x.n + ': almeno una riga dalla scheda');
    assert.match(x.lib.nota, /Dalla libreria Markour: scheda «/);
    assert.match(x.lib.nota, /Regola Rachide: /);
    assert.match(x.lib.nota, x.rxO === 'markour' ? /dichiarate da Markour/ : /regola Rachide/);
    assert.ok(!/non specificat/i.test(JSON.stringify(x.lib.corpo.concat(x.lib.mov || [], x.lib.err || []))), x.n + ': niente «non specificato» come tecnica');
    const h = c.tecScheda(x.n);
    assert.match(h, /data-a="mkapri"/);
    assert.ok(h.includes(x.mk.fonte), x.n + ': link alla fonte');
    c.mkScheda(x.mk.id);
    assert.match(testo(scheda(c)), new RegExp('Nel ripianificatore di Rachide:[\\s\\S]*' + x.n.replace(/[()]/g, '.')));
  }
  /* lo strumento rifiuta un puntatore senza testo: niente tecnica inventata */
  const L = JSON.parse(fs.readFileSync(imp.PUBBLICA, 'utf8'));
  assert.throws(() => imp.testoMk(L.find(e => e.id === 'dip'), 0, 'e0'), /non ha testo/);
  /* il piano non cambia finche' non lo approvi: nessun esercizio Markour nelle sedute A-D */
  const nomi = c.MARKOUR_LIB.map(x => x.n);
  ['A', 'B', 'C', 'D'].forEach(d => c.PLAN[d].ex.forEach(x => assert.ok(!nomi.includes(x.n), d + ': ' + x.n)));
});

test('ripianificatore: riempiono i gruppi fuori casa in coda, sostituiscono i dip, allungano la catena dei push-up', () => {
  const c = carica();
  assert.equal(c.RIEMPI.Gambe.corpo[0], 'Affondi indietro', 'le scelte di prima restano prime');
  assert.equal(c.RIEMPI.Gambe.corpo.slice(-1)[0], 'Pistol squat assistito');
  assert.ok(c.RIEMPI.Core.bande.includes('Bear crawl con tocchi alle spalle'));
  assert.equal(c.RIEMPI.Bicipiti.corpo.slice(-1)[0], 'Curl con la sedia');
  assert.ok(!Object.values(c.RIEMPI).some(r => Object.values(r).some(l => l.includes('Dip tra due sedie') || l.includes('Archer push-up'))),
    'i carichi sulla spalla non riempiono da soli');
  assert.equal(c.LIB_ALT['Dip alle parallele'].corpo, 'Dip tra due sedie');
  assert.equal(c.VARIANTI['Push-up piedi rialzati'].next, 'Archer push-up');
  assert.match(c.VARIANTI['Push-up piedi rialzati'].come, /scheda Markour[\s\S]*Regola Rachide/);
  assert.ok(c.vicinoPastoNo('Bear crawl con tocchi alle spalle'), 'reflusso: lontano dai pasti');
  assert.ok(c.vicinoPastoNo('Hollow hold'), 'vale per ogni esercizio segnato reflusso');
  assert.ok(!c.vicinoPastoNo('Curl con la sedia'));
});

test('fuori casa nessun esercizio chiede un attrezzo che non hai, e il sostituto resta nello stesso gruppo', () => {
  const c = conPiano();
  const tutti = Object.keys(c.LIB).concat(Object.keys(c.LIB_META));
  for (const d of ['A', 'B', 'C', 'D']) {
    for (const l of ['bande', 'corpo']) {
      for (const x of c.eserciziPer(d, l)) {
        assert.ok(c.LIB_PUO[l].includes(eqDi(c, x)), d + ' ' + l + ': ' + x.n + ' vuole ' + eqDi(c, x));
        if (!x.da || c.ALT[x.da]) continue;
        const g = c.meta(x.da).g;
        const c1 = tutti.some(k => c.meta(k).g === g && c.LIB_PUO[l].includes(c.libInfo(k).eq) && c.libInfo(k).pat !== 'mob');
        if (c1) assert.equal(c.meta(x.n).g, g, d + ' ' + l + ': ' + x.da + ' → ' + x.n);
      }
    }
  }
  const D = c.eserciziPer('D', 'corpo').map(x => x.n);
  assert.ok(!D.includes('RDL (Romanian Deadlift)') && !D.includes('Tate press a terra'), 'niente manubri a corpo libero');
  assert.equal(c.libAlt('RDL (Romanian Deadlift)', 'corpo'), 'Hip hinge una gamba', 'il RDL fuori casa diventa una cerniera a corpo libero');
  assert.equal(c.meta(c.libAlt('Tate press a terra', 'corpo')).g, 'Tricipiti', 'la Tate press resta tricipiti (prima diventava un curl)');
  assert.equal(c.libEqVero({ n: 'Curl 3/7', L: 10 }), 'manubri', 'esercizio del coach con carico: manubri');
  assert.equal(c.libEqVero({ n: 'RDL (Romanian Deadlift)', L: 14 }), null, 'se l\'attrezzo e\' noto decide la libreria');
  ['bande', 'corpo'].forEach(l => assert.equal(c.meta(c.libAlt('Curl 3/7', l, 'manubri')).g, 'Bicipiti', l));
  assert.equal(c.libAlt('Curl 3/7', 'casa', 'manubri'), 'Curl 3/7', 'a casa resta com\'e\'');
});

test('la settimana del 21-27/12: due giorni a casa, due fuori con poco tempo, gruppi in equilibrio e solo l\'attrezzo che hai', () => {
  const c = conPiano(new Date(2026, 11, 21, 7, 0, 0).getTime());
  const w = c.weekOf('21/12/2026'), date = c.dateSettimana(w);
  assert.equal(date[0], '21/12/2026');
  for (const fuori of ['fuori', 'fuori0']) {
    for (const t of [[75, 75, 30, 30], [60, 60, 15, 30]]) {
      const posti = ['casa', 'casa', 'no', fuori, 'no', 'no', fuori], dispo = {}, tempo = {};
      date.forEach((d, i) => { dispo[d] = posti[i]; });
      [0, 1, 3, 6].forEach((i, k) => { tempo[date[i]] = t[k]; });
      const g = c.generaSettimana(w, { dispo, tempo });
      assert.equal(g.sedute.length, 4, fuori + ' ' + t);
      for (const s of g.sedute) {
        assert.ok(c.POSTO_MOD[dispo[s.data]].includes(s.l), s.data + ' ' + s.l);
        const ok = s.l === 'casa' ? ['manubri', 'bande', 'torre', 'corpo'] : c.LIB_PUO[s.l];
        c.listaSeduta(s).forEach(x => assert.ok(ok.includes(eqDi(c, x)), s.data + ' ' + s.l + ': ' + x.n));
        assert.ok(c.minutiSeduta(c.listaSeduta(s)) <= s.t * c.TOLL + 0.01, s.data + ' nel tempo');
      }
      const b = c.bilancioDa(g);
      Object.entries(b.gruppi).forEach(([k, v]) => assert.ok(v.tot >= c.minMant(k) - 0.01, fuori + ' ' + t + ': ' + k + ' ' + v.tot + ' sotto il mantenimento'));
    }
  }
});

/* ---------- 5.14: riscaldamento rivisto, senza avvicinamento, con due voci della routine gobba di Markour ---------- */
test('5.14 · riscaldamento: struttura RAMP, voci Markour tracciate alla fonte e solo con spinte o tirate, niente avvicinamento', () => {
  const c = carica();
  const json = JSON.parse(fs.readFileSync(path.join(RADICE, 'dati/markour/esercizi.json'), 'utf8'));
  assert.deepEqual([...c.WARM.map(w => w.n)], ['Marcia sul posto', 'Cat-cow', 'Rotazioni toraciche', 'Bird-dog con pausa 3s', 'Side plank',
    'Retrazione del mento', 'Wall slides', 'Rotazioni dei pugni da seduto', 'Attivazione del giorno']);
  assert.ok(!c.WARM.some(w => w.n === 'Respirazione costale asimmetrica'), 'la respirazione Schroth esce: va impostata da un terapista');
  assert.equal(c.WARM.length, c.WARM_SEC.length);
  assert.equal(c.WARM[c.warmIAtt()].n, 'Attivazione del giorno');
  const mk = c.WARM.filter(w => w.mk);
  assert.deepEqual([...mk.map(w => w.mk)], ['retrazione-mento', 'wall-slides', 'rotazioni-pugni-seduto']);
  for (const w of mk) {
    const e = json.find(x => x.id === w.mk);
    assert.ok(e && /^https:\/\/www\.instagram\.com\//.test(e.fonte), w.n + ': scheda e fonte nel JSON');
    /* la retrazione del mento cita l'allungamento solo per dire che non serve */
    if (w.mk !== 'retrazione-mento') assert.ok(!/stretching|allung/i.test(e.esecuzione.join(' ')), w.n + ': e\' rinforzo, non allungamento (Markour: niente stretching statico prima)');
    assert.match(w.mkDose, /regola Rachide/, w.n + ': la dose del riscaldamento e\' etichettata');
    assert.equal(w.solo, w.mk === 'retrazione-mento' ? undefined : 'alto');
    const r = c.mkRiscRiga(w.mk, w.mkDose, false);
    assert.ok(r.includes(e.fonte), w.n + ': fonte');
    assert.ok(r.includes('data-a="mkapri"'), w.n + ': apre la scheda Markour');
    assert.ok(testo(r).includes(e.esecuzione[0].replace(/\s*\((dichiarato|mostrato)[^)]*\)\.?$/i, '').replace(/:\s*con questo[^.]*rinforzi\.?$/i, '')), w.n + ': il testo e\' quello della scheda');
    assert.match(testo(r), w.mk === 'retrazione-mento' ? /Dose Markour: Protocollo quotidiano: 30-60 secondi/ : /Dose Markour: 3 serie/);
    assert.match(testo(r), /Rachide/);
    assert.ok(!/non specificato/i.test(r));
    assert.ok(!c.mkRiscRiga(w.mk, w.mkDose, true).includes('mkapri'), w.n + ': in guida niente bottone che chiude il timer');
    assert.ok(c.figHas(w.n) && c.posHas(w.n), w.n + ': figura e scheda Posizione');
    assert.ok(!c.posDef(w.n).err, w.n + ': Markour non dichiara errori, quindi nessuna posa d\'errore inventata');
  }
  assert.ok(c.figHas('Marcia sul posto') && c.posHas('Marcia sul posto'));
  /* sedute con spinte o tirate (A, C, D): tutte le voci; B (gambe): niente voci per le spalle */
  const alto = ['gen', 'sch', 'sch', 'sch', 'sch', 'sch', 'mk', 'mk', 'oggi'];
  for (const d of ['A', 'B', 'C', 'D']) {
    const w = c.warmDi(d);
    assert.ok(!w.some(x => x.n === 'Serie di avvicinamento'), d);
    assert.deepEqual([...w.map(x => x.bl)], d === 'B' ? alto.filter(b => b !== 'mk') : alto, d);
    assert.ok(c.warmMin(d) >= 6 && c.warmMin(d) <= 8, d + ': ' + c.warmMin(d) + ' minuti');
  }
  assert.ok(c.warmMin('B') < c.warmMin('A'));
  assert.notEqual(c.warmDi('A').find(x => x.n === 'Attivazione del giorno').d, c.warmDi('B').find(x => x.n === 'Attivazione del giorno').d);
  /* la scheda «Come si fa» della voce porta la riga Markour */
  c.guideSheet('Wall slides', 'oggi');
  assert.match(testo(scheda(c)), /Da Markour/);
  /* una seduta aperta con la lista vecchia: le spunte si riallineano */
  c.startSession('A', false, false, 'casa');
  c.S.draft.warm = [true, true, false, false, false, false];
  const h = c.warmCard(c.S.draft);
  assert.equal(c.S.draft.warm.length, c.warmDi('A').length);
  assert.deepEqual([...c.S.draft.warm.slice(0, 2)], [true, true]);
  assert.match(testo(h), /rinforzo di scapole e spalle da Markour/);
  assert.doesNotMatch(testo(h), /serie di avvicinamento/);
  c.S.draft = null;
});
