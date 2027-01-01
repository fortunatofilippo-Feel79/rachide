/* ---------- KPI settimanali ---------- */
/* un riposo programmato è una sessione con mod "Riposo": non conta come
   allenamento fatto, ma abbassa il bersaglio settimanale da 4 a 4-riposi */
function isRest(s){ return s && s.mod==="Riposo"; }
function weeks(){ return [...new Set(S.sess.map(s=>s.w))].sort((a,b)=>a-b); }
function kpi(w){
  var ss=S.sess.filter(s=>s.w===w && !isRest(s)), ls=S.log.filter(r=>r.w===w);
  var rest=S.sess.filter(s=>s.w===w && isRest(s)).length;
  var target=bersaglio(w, rest);
  var dur=ss.filter(s=>s.min).map(s=>s.min), en=ss.filter(s=>s.en).map(s=>s.en);
  var car=caricoSettimana(ls), dure=serieDure(ls);
  var tot=ls.filter(r=>!meta(r.ex).sec).length, top=ls.filter(r=>r.top && !meta(r.ex).sec).length;
  /* serie per gruppo: un esercizio unilaterale è UNA serie per il muscolo,
     non due. Le righe sinistra e destra descrivono lo stesso lavoro. */
  /* conteggio frazionario: dirette 1, indirette 0,5 (Pelland 2024). Vedi 14-kpi.js */
  var grp=serieGruppo(ls);
  /* asimmetria: solo esercizi a ripetizioni loggati per lato, e solo quando
     nella stessa sessione ci sono entrambi i lati. Gli esercizi a tempo
     (side plank 60/40) sono asimmetrici per scelta e falsavano il dato. */
  var sx=0,dx=0, coppie={};
  ls.forEach(function(r){
    if(!r.side || meta(r.ex).sec) return;
    var k=r.date+"|"+r.ex, c=coppie[k]||(coppie[k]={S:null,D:null});
    c[r.side]=(c[r.side]||0)+r.reps.reduce((a,b)=>a+b,0);
  });
  Object.keys(coppie).forEach(function(k){ var c=coppie[k];
    if(c.S!==null && c.D!==null){ sx+=c.S; dx+=c.D; } });
  var asim = (sx+dx)? Math.round(Math.abs(sx-dx)/((sx+dx)/2)*100) : 0;
  /* lato piu' duro (dall'11/10): una risposta per esercizio unilaterale */
  var duro={S:0,D:0,U:0}, vdu={};
  ls.forEach(function(r){ if(!r.side || !r.duro) return; var k=r.date+"|"+r.ex; if(vdu[k]) return; vdu[k]=1;
    if(duro[r.duro]!==undefined) duro[r.duro]++; });
  /* cedimenti sui composti, un conteggio per esercizio e giorno */
  var rirN=0, rir0=0, vce={};
  ls.forEach(function(r){ if(meta(r.ex).t!=="comp") return; var k=r.date+"|"+r.ex; if(vce[k]) return; vce[k]=1;
    if(r.rir===null || r.rir===undefined) return; rirN++; if(r.rir===0) rir0++; });
  var b=S.ben.filter(x=>x.w===w && reflDi(x)!=null);
  var m=S.mis.filter(x=>x.w===w)[0];
  /* sedute previste: quelle del piano della settimana piu' quelle fatte fuori dal piano
     (un piano rifatto a meta' settimana non conta le sedute gia' fatte); senza piano, il bersaglio */
  var sp=(typeof seduteDelPiano==="function")? seduteDelPiano(w).filter(function(e){ return e.stato!=="riposo"; }) : [];
  var fuoriPiano=sp.length? ss.filter(function(s){ return !sp.some(function(e){ return e.d===s.day && e.stato==="fatta"; }); }).length : 0;
  var pv=sp.length+fuoriPiano, previste=pv||target;
  return {w:w, n:ss.length, rest:rest, target:target, previste:previste, ader:Math.min(100, Math.round(ss.length/previste*100)),
    dur:dur.length?Math.round(dur.reduce((a,b)=>a+b,0)/dur.length):null,
    en:en.length?+(en.reduce((a,b)=>a+b,0)/en.length).toFixed(1):null,
    top: tot? Math.round(top/tot*100):null, ton:car.tot, ton_pesi:car.pesi, ton_bande:car.bande, ton_corpo:car.corpo,
    dure:dure, sdure:Math.round(Object.keys(grp).reduce(function(a,g){ return a+grp[g]; },0)*2)/2, grp:grp, asim:asim, duro:duro, rir0:rir0, rirN:rirN,
    warm: ss.filter(s=>s.warm).length, sig: ss.filter(s=>s.sig).length,
    refl: b.length? +(b.reduce((a,x)=>a+reflDi(x),0)/b.length).toFixed(1) : null,
    peso: m?m.peso:null, vt: (m&&m.vita&&m.torace)? +(m.vita/m.torace).toFixed(3):null};
}

/* ============================================================
   BENESSERE → DECISIONI
   I dati del wearable non servono a niente se restano un elenco.
   Qui diventano contesto: un calo di ripetizioni su un giorno con
   HRV a terra, poco sonno o alcol è recupero, non carico da tagliare.
   ============================================================ */
function benOn(date){ return S.ben.filter(function(b){ return b.date===date; })[0] || null; }
/* Ogni modifica a una giornata (cibo o benessere) la segna come "da inviare".
   Resta segnata finche' un invio al foglio non va a buon fine: fino ad allora
   una rilettura dal foglio non puo' sovrascriverla con la versione vecchia.
   benTs ricorda quando e' stata toccata l'ultima volta, anche dopo l'invio:
   serve a scartare una rilettura partita PRIMA della modifica. */
function benTouch(date){
  var t=Date.now();
  if(!S.dirtyBen) S.dirtyBen={}; if(!S.benTs) S.benTs={};
  S.dirtyBen[date]=t; S.benTs[date]=t;
}
function benDaInviare(date){ return !!(S.dirtyBen && S.dirtyBen[date]); }
/* mediana HRV di riferimento: gli altri giorni con HRV, esclusa la data in esame,
   così un giorno storto non abbassa la propria soglia */
function hrvBase(exclDate){
  var rif=exclDate||today();
  var v=S.ben.filter(function(b){ return b.hrv && b.date!==exclDate && plaus("hrv", b.hrv) && dataOk(b.date) && stessaMisura("hrv", rif, b.date); }).map(function(b){ return b.hrv; });
  if(v.length<3) return null;
  v.sort(function(a,b){ return a-b; });
  var m=Math.floor(v.length/2);
  return v.length%2 ? v[m] : Math.round((v[m-1]+v[m])/2);
}
/* valori plausibili: un numero fuori scala (FC 31) e' un errore di battitura,
   non un dato. Resta salvato com'e', ma non entra nelle mediane del recupero. */
var PLAUS={rhr:[35,100], hrv:[10,200], sonno:[3,12], hc:[0,100]};
function plaus(field, v){ var r=PLAUS[field]; return !r || (v>=r[0] && v<=r[1]); }
/* controllo prima di salvare il benessere: chiede conferma, non blocca */
function controlloBen(r){
  var a=[];
  if(r.rhr!=null && !plaus("rhr",r.rhr)) a.push("FC a riposo "+r.rhr+" (di solito tra 35 e 100)");
  if(r.hrv!=null && !plaus("hrv",r.hrv)) a.push("HRV "+r.hrv+" (di solito tra 10 e 200)");
  if(r.sonno!=null && !plaus("sonno",r.sonno)) a.push("Sonno "+sonnoTxt(r.sonno)+" (di solito tra 3 e 12 ore)");
  if(r.hc!=null && !plaus("hc",r.hc)) a.push("HybridCharge "+r.hc+" (va da 0 a 100)");
  if(r.peso!=null){
    var ps=S.ben.filter(function(b){ return b.peso>0 && b.date!==r.date && dataOk(b.date); })
      .sort(function(x,y){ return s2d(y.date)-s2d(x.date); }).slice(0,7).map(function(b){ return b.peso; });
    if(ps.length>=3){ var md=mediana(ps); if(Math.abs(r.peso-md)>2) a.push("Peso "+r.peso+" kg, "+dec(r1(Math.abs(r.peso-md)))+" kg lontano dalle ultime pesate"); }
  }
  return a;
}
/* mediana di riferimento per un campo qualsiasi, esclusa la data in esame */
function medBase(field, exclDate){
  var rif=exclDate||today();
  var v=S.ben.filter(function(b){ return b[field] && b.date!==exclDate && plaus(field, b[field]) && dataOk(b.date) && stessaMisura(field, rif, b.date); }).map(function(b){ return b[field]; });
  if(v.length<3) return null;
  v.sort(function(a,b){ return a-b; });
  var m=Math.floor(v.length/2);
  return v.length%2 ? v[m] : Math.round((v[m-1]+v[m])/2);
}
function rhrBase(exclDate){ return medBase("rhr", exclDate); }

/* ============================================================
   RECUPERO — HRV notturna incrociata con FC a riposo
   Da sola l'HRV è ambigua. Con la FC a riposo non lo è più:
   HRV giù + FC su = carico sistemico vero.
   HRV giù + FC normale = probabile rumore di misura.
   ============================================================ */
var SONNO_BASSO=6.5, STRESS_ALTO=2, HC_BASSO=60;   /* HC: sotto 60 e' la fascia «scarsa» di Zepp */
function recovery(date){
  var b=benOn(date); if(!b) return {lvl:0, parts:[], hint:""};
  /* HRV: sotto la fascia normale dei 60 giorni precedenti (log, media - 1 DS);
     con meno di 14 notti si usa la regola di prima (sotto l'80% della mediana) */
  var hs=hrvStato(date), parts=[], lvl=0, hb=hs? hs.norma : hrvBase(date), rb=rhrNorma(date);
  var bHrv = plaus("hrv", b.hrv) ? b.hrv : null, bRhr = plaus("rhr", b.rhr) ? b.rhr : null;
  var hrvLow  = !!(bHrv && (hs ? hs.oggiBasso : (hb && bHrv < hb*0.80)));
  var rhrHigh = !!(bRhr && rb && bRhr > rb*1.07);
  var rhrOk   = !!(bRhr && rb && !rhrHigh);
  if(b.alc){ parts.push("alcol la sera prima"); lvl=Math.max(lvl,1); }
  if(hrvLow){ parts.push("HRV "+b.hrv+" (norma ~"+hb+")"); lvl=Math.max(lvl,1); }
  if(rhrHigh){ parts.push("FC riposo "+b.rhr+" (norma ~"+rb+")"); lvl=Math.max(lvl,1); }
  /* HybridCharge (Zepp, dal 07/11/2026 al posto della readiness): un punteggio 0-100 calcolato
     da sonno, HRV e FC a riposo, cioe' gli stessi dati che registri. Non e' un segnale in piu':
     conta da solo solo quando manca HRV o FC; con i tuoi dati presenti fa da conferma. */
  var bHc = (b.hc!=null && b.hc!=="" && plaus("hc", +b.hc)) ? +b.hc : null;
  var hcBasso = bHc!=null && bHc<HC_BASSO, datiPropri = !!(bHrv && bRhr);
  if(hcBasso && !datiPropri){ parts.push("HybridCharge "+bHc+" (manca "+(bHrv? "la FC a riposo" : "l'HRV")+")"); lvl=Math.max(lvl,1); }
  /* soglie come da Lettura dati e Jarvis (decisione del 18/10/2026): sonno sotto 6,5 h, stress da 2 */
  var sonnoCorto = b.sonno!=null && b.sonno<SONNO_BASSO, stressAlto = b.stress!=null && b.stress>=STRESS_ALTO;
  if(sonnoCorto){ parts.push("sonno "+sonnoTxt(b.sonno)); lvl=Math.max(lvl,1); }
  if(stressAlto){ parts.push("stress "+b.stress); lvl=Math.max(lvl,1); }
  var hint="";
  /* livello 2 = due segnali insieme. La coppia stress+sonno viene prima del «rumore di misura» dell'HRV:
     se c'è anche quella, il livello 2 non deve sparire. Mai un invito a scendere di carico. */
  if(hrvLow && rhrHigh){ lvl=2;
    hint="HRV giù e FC a riposo su insieme: è carico sistemico, non rumore di misura. Tieni i carichi fermi e non cercare i massimali."; }
  else if(stressAlto && sonnoCorto){ lvl=2;
    hint="Stress alto e sonno corto nello stesso giorno: accorcia la seduta, non tagliare il carico. Il volume si recupera, l'abitudine no."; }
  else if(hrvLow && rhrOk){
    hint="HRV giù ma FC a riposo nella norma: probabilmente è rumore di misura. Allenati normale e rileggi domani."; }
  else if(rhrHigh && !hrvLow){
    hint="FC a riposo sopra la norma con HRV tenuta: spesso precede un malanno. Tieni i carichi fermi per una seduta."; }
  if(hcBasso && datiPropri){
    if(lvl>0) parts.push("HybridCharge "+bHc+" (conferma)");
    else if(!hint) hint="HybridCharge "+bHc+" sotto 60, ma HRV, FC a riposo e sonno sono nella norma: il punteggio di Zepp pesa anche la fatica del giorno prima. Allenati normale; se si ripete per tre mattine guarda sonno e stress.";
  }
  return {lvl:lvl, parts:parts, hint:hint, hc:bHc};
}
function recoveryNote(date){ return recovery(date).parts.join(" · "); }
/* recupero basso di OGGI (livello 2): conta solo la riga benessere di oggi, mai il dato di ieri.
   Serve a non proporre salite di carico quel giorno; non propone mai di scendere. */
function recoveryOggi(){
  var b=benOn(today()); if(!b) return null;
  var r=recovery(today());
  return r.lvl>=2 ? r : null;
}

/* ============================================================
   MODULO A — PESO E SPINTA
   Regressione sui punti reali degli ultimi 28 giorni. Prima la finestra
   partiva da 14 giorni e si allargava solo se mancavano pesate: con
   pesate quasi quotidiane restava sempre 14, e un solo fine settimana
   (alcol, cena salata) diventava crescita. Il peso sale nel weekend e
   scende in settimana (Orsama 2014, Turicchi 2020); 28 giorni ne
   contengono quattro e sono gli stessi giorni del fabbisogno, cosi'
   calorie e peso parlano dello stesso periodo. I 14 giorni restano come
   segnale precoce (weightSlopeBreve), mai per decidere.
   La prima pesata dopo 2+ notti fuori non entra: è sodio, non massa.
   ============================================================ */
var PESO_TGT=[150,250];   /* g a settimana */
var PESO_MINPT=6, PESO_WIN=28, PESO_WBREVE=14;
/* Un rientro non e' semplicemente "dopo un buco": e' un buco PIU' un salto
   di peso che il trend non giustifica. Escludere ogni pesata preceduta da
   tre giorni di silenzio buttava via anche i punti buoni, e con tre pesate
   a settimana restava zero. Il confronto e' sempre con l'ultima pesata
   accettata, non con quella precedente che potrebbe essere gia' scartata. */
function weightPoints(){
  var pts=S.ben.filter(function(b){ return b.peso>0 && dataOk(b.date); })
    .map(function(b){ return {date:b.date, t:s2d(b.date).getTime(), kg:b.peso}; })
    .sort(function(a,b){ return a.t-b.t; });
  var ref=null;
  pts.forEach(function(p){
    if(!ref){ p.skip=false; ref=p; return; }
    var gap=Math.round((p.t-ref.t)/86400000);
    var atteso=0.35 + 0.03*gap;              /* ritenzione plausibile, non crescita */
    p.skip = gap>=3 && (p.kg-ref.kg) >= atteso;
    p.gap=gap;
    if(!p.skip) ref=p;
  });
  return pts;
}
function fitLine(sel){
  var n=sel.length, t0=sel[0].t, sx=0,sy=0,sxx=0,sxy=0;
  sel.forEach(function(p){ var x=(p.t-t0)/86400000, y=p.kg; sx+=x; sy+=y; sxx+=x*x; sxy+=x*y; });
  var den=n*sxx-sx*sx;
  if(!den) return null;
  var m=(n*sxy-sx*sy)/den, q=(sy-m*sx)/n;
  return {m:m, q:q, t0:t0};
}
function weightSlope(endTs, win){
  win=win||PESO_WIN;
  var all=weightPoints(), now=endTs||new Date().setHours(23,59,59,999);
  if(endTs) all=all.filter(function(p){ return p.t<=endTs; });
  if(!all.length) return {ok:false, n:0, days:0, all:all, why:"nessuna pesata registrata"};
  var dentro=function(p){ return (now-p.t)/86400000 <= win; };
  var sel=all.filter(function(p){ return !p.skip && dentro(p); });
  /* ultima spiaggia: se i soli punti puliti non bastano ma con i rientri si
     arriva al minimo, calcola comunque e dichiaralo. Un numero dichiarato
     sporco e' piu' utile di un "dato insufficiente" che non arriva mai. */
  var noisy=false;
  if(sel.length<PESO_MINPT){
    var tutti=all.filter(dentro);
    if(tutti.length>=PESO_MINPT){ sel=tutti; noisy=true; }
  }
  if(sel.length<PESO_MINPT)
    return {ok:false, n:sel.length, days:win, all:all,
            why:sel.length+" pesat"+(sel.length===1?"a":"e")+" valid"+(sel.length===1?"a":"e")+" in "+win+" giorni: ne servono "+PESO_MINPT};
  var f=fitLine(sel);
  if(!f) return {ok:false, n:sel.length, days:win, all:all, why:"pesate tutte lo stesso giorno"};
  var days=Math.round((sel[sel.length-1].t-sel[0].t)/86400000)+1;
  var g=Math.round(f.m*7*1000);
  var st = g<pesoCorridoio()[0] ? "sotto" : g>pesoCorridoio()[1] ? "sopra" : "dentro";
  return {ok:true, g:g, n:sel.length, days:days, win:win, sel:sel, all:all, fit:f, stato:st, noisy:noisy,
          skipped: all.filter(function(p){ return p.skip && dentro(p); }).length};
}
/* segnale precoce: gli ultimi 14 giorni. Reagisce prima ma un weekend lo sposta di
   centinaia di grammi: si mostra accanto, non decide niente */
function weightSlopeBreve(endTs){ return weightSlope(endTs, PESO_WBREVE); }
/* peso di tendenza: regressione locale (LOWESS, Cleveland 1979) con pesi
   tricubici su ±10 giorni e un passaggio robusto (bisquare) che toglie peso alle pesate
   anomale, come la mattina dopo l'alcol. La media mobile esponenziale al 10% di The
   Hacker's Diet insegue il peso con una decina di giorni di ritardo (Walker: come una media
   di 20 giorni): con il peso in salita restava sotto quasi tutte le pesate e il «peso di
   oggi» usciva mezzo chilo sotto quello vero. La regressione locale non ha ritardo su una
   tendenza lineare, anche all'ultimo giorno. I rientri non entrano. */
var PESO_LISCIO_GG=10;
function pesoTendenza(endTs, giorni){
  var D=86400000, h=PESO_LISCIO_GG;
  var tutti=weightPoints().filter(function(p){ return !p.skip && (!endTs || p.t<=endTs); });
  if(!tutti.length) return [];
  var da=tutti[tutti.length-1].t-(giorni||42)*D;
  var pts=tutti.filter(function(p){ return p.t>=da-h*D; }), rob=pts.map(function(){ return 1; }), liscio=[];
  for(var giro=0; giro<2; giro++){
    liscio=pts.map(function(p){
      var sw=0, sx=0, sy=0, sxx=0, sxy=0;
      pts.forEach(function(q, j){
        var x=(q.t-p.t)/D, d=Math.abs(x); if(d>h) return;
        var w=Math.pow(1-Math.pow(d/(h+1), 3), 3)*rob[j];
        sw+=w; sx+=w*x; sy+=w*q.kg; sxx+=w*x*x; sxy+=w*x*q.kg;
      });
      if(!sw) return p.kg;
      var den=sw*sxx-sx*sx, m=den? (sw*sxy-sx*sy)/den : 0;
      return (sy-m*sx)/sw;                    /* la retta locale letta nel giorno stesso */
    });
    var res=pts.map(function(p, i){ return Math.abs(p.kg-liscio[i]); }), ord=res.slice().sort(function(x, y){ return x-y; });
    var sc=6*ord[Math.floor(ord.length/2)];
    rob=res.map(function(r){ if(!sc) return 1; var u=r/sc; return u<1? (1-u*u)*(1-u*u) : 0; });
  }
  return pts.map(function(p, i){ return {date:p.date, t:p.t, kg:Math.round(liscio[i]*100)/100}; })
    .filter(function(p){ return p.t>=da; });
}

/* ============================================================
   MODULO B — MOBILITÀ
   Quattro test ripetibili, ogni 28 giorni. I due bilaterali sono
   separati sx/dx: su una curva a S la differenza fra i lati dice
   più del valore assoluto.
   ============================================================ */
var MOB=[
  {k:"cav", n:"Dorsiflessione caviglia", u:"cm", bi:true, up:true,
   how:"In piedi davanti al muro, piede perpendicolare. Avvicina il ginocchio al muro tenendo il tallone a terra. Misura la distanza alluce-muro alla massima flessione ancora pulita."},
  {k:"torc", n:"Rotazione toracica", u:"cm", bi:true, up:false,
   how:"Sdraiato sul fianco, anche e ginocchia a 90° ferme, braccia tese davanti. Apri il braccio alto verso il pavimento dietro di te senza staccare le ginocchia, tieni 2 secondi. Misura con il metro quanto manca dal dorso della mano al pavimento: 0 se lo tocca. Da solo: appoggia un libro in piedi accanto alla mano e segna l'altezza. Sinistra = si apre il braccio sinistro."},
  {k:"spa", n:"Mani dietro la schiena", u:"cm", bi:true, up:false,
   how:"Una mano sopra la spalla, l'altra dal basso. Misura la distanza fra le punte delle dita. Il lato indicato è quello del braccio ALTO. Meno centimetri = meglio."},
  {k:"cat", n:"Catena posteriore", u:"cm", bi:false, up:true,
   how:"Seduto a terra, gambe tese, ginocchia bloccate. Misura quanto arrivano le dita rispetto alla pianta dei piedi: negativo se non ci arrivi, positivo se le superi."}
];
/* 5.16: i gradi stimati a occhio fino al 29/11/2026 restano nello storico e sul foglio, non si confrontano */
var MOB_STORICO=[{k:"tor", bi:true}];
function mobLast(){ return ultimoValido(S.mob); }
function mobDue(){
  var l=mobLast(); if(!l) return true;
  return Math.round((new Date().setHours(0,0,0,0)-s2d(l.date))/86400000) >= 28;
}
function mobAsym(rec, k){
  if(!rec) return null;
  var a=rec[k+"_s"], b=rec[k+"_d"];
  if(a===null||a===undefined||b===null||b===undefined) return null;
  return +(a-b).toFixed(1);
}

/* ============================================================
   MODULO D — ADERENZA
   La catena è settimanale, non giornaliera: una giornata saltata
   non rompe niente, così non scatta l'effetto "tanto ho già rotto".
   ============================================================ */
/* ---------- la settimana: piena, mantenimento, sotto (regola 7, dall'08/12) ----------
   Si contano i muscoli, non le sedute: a parita' di serie la frequenza cambia poco
   (Pelland 2026; Schoenfeld 2019).
   - piena: tutti e 7 i gruppi al minimo di serie dure (10, core 6), con qualsiasi
     numero di sedute;
   - mantenimento (chiave "tenuta"): ogni gruppo almeno un terzo del minimo (4 serie,
     core 2). Un terzo della dose ha mantenuto la massa nei 20-35enni, non del tutto
     nei 60-75enni (Bickel 2011): e' una soglia minima, non un obiettivo. Nella
     settimana in corso vale solo quando il piano non ha piu' sedute da fare. Nella
     settimana di picco E1 ed E2 fatte valgono come scarico (regola 55);
   - sotto (chiave "rotta"): settimana finita con un gruppo sotto il terzo;
   - aperta: la settimana in corso, finche' non e' piena o in mantenimento.
   Piene e mantenimenti fanno la catena. Dopo 3 mantenimenti di fila l'app avvisa:
   il mantenimento a lungo diventa regressione (soglia scelta dal progetto). */
var TENUTE_MAX=3, MANT_FRAZ=1/3;
function minMant(g){ return TGT[g]? Math.ceil(TGT[g][0]*MANT_FRAZ) : 0; }
function statoSettimana(w){
  var ss=S.sess.filter(function(s){ return s.w===w; });
  var real=ss.filter(function(s){ return !isRest(s); }).length, rp=ss.filter(isRest).length, tg=bersaglio(w, rp);
  var grp=serieGruppo(S.log.filter(function(r){ return r.w===w; }));
  var sotto=Object.keys(TGT).filter(function(g){ return (grp[g]||0)<TGT[g][0]-0.01; });
  var sottoMant=Object.keys(TGT).filter(function(g){ return (grp[g]||0)<minMant(g)-0.01; });
  var sed=(typeof seduteDelPiano==="function")? seduteDelPiano(w) : [];
  var aperte=sed.filter(function(e){ return e.stato==="oggi"||e.stato==="futura"; }).length;
  var salt=sed.filter(function(e){ return e.stato==="saltata"; }).length;
  var passata=w<weekOf(today());
  /* settimana di picco (regola 55): E1 ed E2 fatte valgono come scarico, anche sotto il terzo:
     per una o due settimane basta tenere l'intensita' (Spiering 2021) */
  var scarico=picco(w) || (typeof scaricoSett==="function" && scaricoSett(w)) || (sed.length>0 && sed.every(function(e){ return /^E\d/.test(e.d); }));
  var out={w:w, real:real, target:tg, rp:rp, grp:grp, sotto:sotto, sottoMant:sottoMant, piano:sed.length, aperte:aperte, saltate:salt, scarico:scarico, stato:"aperta"};
  if(real>=1 && !sotto.length) out.stato="piena";
  else if(real>=1 && !sottoMant.length && (passata || !aperte)) out.stato="tenuta";
  else if(scarico && real>=1 && !aperte && !salt) out.stato="tenuta";
  else if(passata) out.stato="rotta";
  out.ok=(out.stato==="piena"||out.stato==="tenuta");
  return out;
}
function weekDone(w){ var s=statoSettimana(w); return {real:s.real, target:s.target, ok:s.ok, stato:s.stato}; }
function streak(){
  var wNow=weekOf(today()), c=0, ten=0, fila=0, inTesta=true, cur=statoSettimana(wNow).ok;
  for(var w=(cur?wNow:wNow-1); w>=PLAN_W0-12; w--){
    var s=statoSettimana(w); if(!s.ok) break;
    c++;
    if(s.stato==="tenuta"){ ten++; if(inTesta) fila++; } else inTesta=false;
  }
  return {n:c, tenute:ten, tenuteFila:fila, curOpen:!cur, avviso:fila>=TENUTE_MAX};
}
/* i gruppi che a fine settimana resterebbero sotto il mantenimento, con quello che e' fatto
   e quello che resta nel piano (o che l'app propone per i giorni che restano) */
function rischioSettimana(w){
  var s=statoSettimana(w); if(s.ok || s.scarico) return {serve:0, gruppi:[], s:s};
  var restano=seduteDelPiano(w).filter(function(e){ return e.stato==="oggi"||e.stato==="futura"; }), bil;
  if(restano.length) bil=bilancio(w, restano);
  else bil=bilancioDa(generaSettimana(w));
  var gruppi=Object.keys(bil.gruppi).filter(function(g){ return bil.gruppi[g].tot<minMant(g)-0.01; });
  return {serve:gruppi.length? 1 : 0, gruppi:gruppi, s:s};
}

/* ============================================================
   CARICHI CONGELATI
   Durante una fase di stabilizzazione (deficit, recupero, rientro
   da infortunio) i suggerimenti di aumento sono rumore. Il freeze
   li spegne fino a una settimana scelta, senza toccare i dati.
   ============================================================ */
function frozen(){ return !!(S.freeze && S.freeze.until && weekOf(today())<=S.freeze.until); }

/* ---------- diagnosi: adeguatezza di carichi ed esercizi ---------- */
/* serie settimanali per gruppo, conteggio frazionario: 10-20 (Schoenfeld 2017: oltre 10;
   Baz-Valle 2022: 12-20 in chi e' allenato). Core 6-12, regola del piano. */
var TGT={Petto:[10,20],Dorso:[10,20],Spalle:[10,20],Bicipiti:[10,20],Tricipiti:[10,20],Gambe:[10,20],Core:[6,12]};
function diagnose(){
  /* il volume si giudica sull'ultima settimana conclusa (o su quella in corso, se e' gia' piena o tenuta):
     con il piano flessibile una settimana di 2-3 sedute e' una settimana vera, non va saltata */
  var cur=weekOf(today()), out=[], ws=weeks(), lastFull = ws.filter(function(w){
    if(w<PLAN_W0 || w>cur) return false;
    if(!S.sess.some(function(s){ return s.w===w && !isRest(s); })) return false;
    return w<cur || statoSettimana(w).ok; }).pop();
  /* 1. stallo, carico leggero, crollo nella seduta.
     5.0: lo stallo e' quello della revisione (revEsercizio) e si guarda solo il blocco attuale
     dell'esercizio: la diagnosi non puo' dire "scendi" mentre la revisione dice "in salita". */
  var seen={};
  giorniBase().forEach(function(d){
    (((PLAN||{})[d]||{}).ex||[]).forEach(function(e){
      if(seen[e.n]||e.sec||meta(e.n).sec) return; seen[e.n]=1;
      var da=(typeof revDa==="function")? revDa(e.n) : null;
      var h=hist(e.n).filter(function(r){ return !da || s2d(r.date)>=s2d(da); }); if(h.length<3) return;
      var dates=[...new Set(h.map(r=>r.date))].slice(-3);
      if(dates.length<3) return;
      var rows=dates.map(d2=>h.filter(r=>r.date===d2)[0]);
      var lastDate = dates[dates.length-1], rec = recoveryNote(lastDate);
      var rv=(typeof revEsercizio==="function")? revEsercizio(e.n) : null;
      if(rv && rv.stato==="stallo") out.push({k:"stallo", t:e.n,
        m: rv.dato+". Per la revisione è in stallo: prima della seduta "+d+" la seduta preparata ti propone il cambio (variante o range di ripetizioni). Fino ad allora tieni il carico e punta alle ripetizioni."
          + (rec? " ⚠ Recupero l'ultima volta: "+rec+". Il calo può venire da lì, non dal carico: decidi su un giorno riposato." : "")});
      var hiRir = rows.filter(r=>r.rir!==null && r.rir>=3).length;
      if(hiRir>=2) out.push({k:"leggero", t:e.n,
        m:"RIR 3 o più su due sessioni: non è allenante. Sali di carico o passa alla variante successiva."});
      var last=rows[rows.length-1];
      if(last.reps.length>=3){
        var drop = last.reps[0]-last.reps[last.reps.length-1];
        if(drop>=3) out.push({k:"crollo", t:e.n,
          m:"Ultima sessione "+last.reps.join("-")+": perdi "+drop+" ripetizioni dalla prima all'ultima serie. Prima allunga il recupero, poi valuta il carico."
            + (rec? " ⚠ Quel giorno: "+rec+". Prima di toccare il carico, rifai la seduta su un giorno con recupero pieno." : "")});
      }
    });
  });
  /* 2. volume per gruppo — solo su una settimana piena del piano corrente */
  if(!lastFull) out.push({k:"attesa", t:"Volume non ancora valutabile",
    m:"Serve una settimana completa (4 sessioni) sul Piano Unico v5. Poi il confronto con i target diventa affidabile."});
  if(lastFull){
    var k=kpi(lastFull);
    Object.keys(TGT).forEach(function(g){
      var v=k.grp[g]||0, t=TGT[g];
      if(v<t[0]) out.push({k:"volume", t:g, m:"Settimana "+lastFull+": "+v+" serie, sotto il minimo di "+t[0]+"."});
      if(v>t[1]) out.push({k:"volume", t:g, m:"Settimana "+lastFull+": "+v+" serie, sopra il massimo di "+t[1]+". Toglile da qui, non aggiungerle altrove."});
    });
    if(k.dur && k.dur>70) out.push({k:"durata", t:"Durata media "+k.dur+" min · settimana "+lastFull,
      m:"Sopra l'obiettivo di 60-70 minuti. Di solito è tempo morto fra le serie: oltre ~90 secondi non aggiunge ipertrofia (Singer 2024). Usa il timer e cambia i dischi dentro il recupero, non dopo."});
    if(k.asim>10) out.push({k:"asim", t:"Asimmetria "+k.asim+"% · settimana "+lastFull, m:"Differenza fra ripetizioni sx e dx. Il lato debole lavora per primo e decide ripetizioni e carico; il lato forte si ferma lì, mai serie in più sul debole. Oltre il 10% per 3 sedute è una nota per il fisioterapista (regola 14)."});
  }
  /* 3b. grassi e reflusso: la correlazione che giustifica il tracciamento */
  var gr=[], gl=[];
  S.ben.forEach(function(b){
    if(b.refl==null || !(b.cibG>0)) return;
    (b.cibG/BLK.g >= BLK_TGT.g+1.5 ? gr : gl).push(b.refl);
  });
  if(gr.length>=3 && gl.length>=3){
    var mA=gr.reduce(function(x,y){return x+y;},0)/gr.length;
    var mB=gl.reduce(function(x,y){return x+y;},0)/gl.length;
    if(mA-mB >= 0.6) out.push({k:"comp", t:"Grassi e reflusso \u00b7 reflusso "+mA.toFixed(1)+" contro "+mB.toFixed(1),
      m:"Nelle giornate sopra "+(BLK_TGT.g+1.5)+" blocchi di grassi il reflusso medio \u00e8 pi\u00f9 alto ("+gr.length+" giornate contro "+gl.length+"). Non \u00e8 una prova di causa, ma \u00e8 il primo posto dove guardare."});
  }
  /* 3a. dolore in qualsiasi zona: da 3 in seduta (regola 15), non rientrato al mattino, ricorrente */
  dolDiagnosi().forEach(function(x){ out.push(x); });
  /* 3. segnali articolari */
  /* 5.0: solo gli ultimi 28 giorni; quelli vecchi restano nelle note del coach */
  var sig=S.sess.filter(s=>s.sig && dataOk(s.date) && giorniFa(s.date)<=28).slice(-3);
  if(sig.length) out.push({k:"segnale", t:"Ultimo segnale articolare: "+sig[sig.length-1].date,
    m:sig[sig.length-1].note||"Registrato nel tracker."});
  /* 4. composizione */
  /* 5.11: la stessa lettura del KPI vita/torace (vtStato): sotto 0,01 e' errore di misura (era 0,005) */
  var vts=(typeof vtStato==="function")? vtStato() : null;
  if(vts && (vts.stato==="att" || vts.stato==="ko")){ var vp=vts.p, vb=vp[vp.length-1], va=vp[vp.length-2];
    out.push({k:"comp", t:"Vita/Torace "+vb.vt.toFixed(3),
      m: vts.stato==="ko"? "In salita da tre misure ("+vp[vp.length-3].vt.toFixed(3)+" → "+vb.vt.toFixed(3)+") e il peso non scende: il surplus è troppo aggressivo. Tieni le calorie nella parte bassa del corridoio."
        : "Salito da "+va.vt.toFixed(3)+", oltre l'errore di misura (0,01). Se si conferma alla prossima misura, il surplus è troppo aggressivo."}); }
  /* 5. riscaldamento — sull'ultima settimana con sessioni, non sull'ultima completa,
     e sempre dicendo di quale settimana si parla */
  var wLast = ws.length ? ws[ws.length-1] : null;
  if(wLast){
    var kk=kpi(wLast);
    if(kk.warm<kk.n) out.push({k:"warm", t:"Riscaldamenti "+kk.warm+"/"+kk.n+" · settimana "+wLast,
      m: wLast<31 ? "Le sessioni prima della settimana 31 vengono dal vecchio tracker, dove il riscaldamento non era tracciato: probabilmente l'hai fatto, non risulta soltanto."
                  : "Il riscaldamento contiene il blocco scoliosi. Se scende, lo perdi senza accorgertene."});
  }
  /* 6. spinta: uno stallo su un corpo in deficit non e' un problema di carico */
  var sl=weightSlope();
  if(sl.ok){
    var stalli=out.filter(function(x){ return x.k==="stallo"||x.k==="crollo"; }).length;
    if(sl.stato==="sotto" && !sl.noisy){
      out.unshift({k:"spinta", t:"Spinta "+(sl.g>0?"+":"")+sl.g+" g/sett \u00b7 sotto il corridoio",
        m: (miraK()!=="massa"? "Il peso scende più in fretta di quanto chiede l'obiettivo "+miraOra().n.toLowerCase()+". Se succede per 2 settimane di fila, +150 kcal al giorno (regola 10)." : stalli? "Ci sono "+stalli+" segnalazion"+(stalli>1?"i":"e")+" di stallo o crollo qui sotto. Con la pendenza sotto il minimo la causa piu' probabile e' alimentare, non il carico. Regola del Piano alimentare: le calorie si ricalibrano solo se la pendenza resta fuori corridoio per 2 settimane di fila; alla seconda lettura sotto, +150 kcal al giorno sui carboidrati degli spuntini, al massimo una modifica ogni 14 giorni (regola 10). Intanto non scendere di peso sui manubri."
                  : "Nessuno stallo aperto per ora, ma sotto "+pesoCorridoio()[0]+" g/sett la crescita si ferma prima che i numeri lo mostrino. Se e' la seconda settimana di fila, +150 kcal al giorno sugli spuntini (regola 10); se e' la prima, aspetta la prossima lettura.")
           + " Calcolata su "+sl.n+" pesate in "+sl.days+" giorni."});
    }
    if(sl.stato==="sopra" && !sl.noisy) out.push({k:"spinta", t:"Spinta +"+sl.g+" g/sett \u00b7 sopra il corridoio",
      m:miraK()!=="massa"? "Il peso sale più di quanto chiede l'obiettivo "+miraOra().n.toLowerCase()+". Se succede per 2 settimane di fila, 150 kcal al giorno in meno (regola 10)." : "Oltre "+pesoCorridoio()[1]+" g/sett la quota di grasso sale. Controlla vita/torace alla prossima misura: se e' salito anche quello, taglia il surplus."});
  }
  /* 7. mobilita': la differenza fra i lati, non il valore assoluto */
  var ml=mobLast();
  if(ml){
    MOB.filter(function(t){ return t.bi; }).forEach(function(t){
      var d=mobAsym(ml,t.k);
      if(d!==null && Math.abs(d)>=2) out.push({k:"mob", t:t.n+" \u00b7 differenza "+(d>0?"+":"")+dec(d)+" "+t.u,
        m:"Sinistra "+dec(ml[t.k+"_s"])+", destra "+dec(ml[t.k+"_d"])+". Su una curva a S l'asimmetria conta piu' del valore assoluto: portala al fisioterapista invece di cercare di pareggiarla da solo."});
    });
  }
  if(mobDue() && S.mob && S.mob.length) out.push({k:"attesa", t:"Test di mobilita' scaduti",
    m:"Sono passati almeno 28 giorni dall'ultima rilevazione."});
  /* 9. cedimento sui composti (regola dell'11/10) */
  var cN=0, c0=0;
  ws.slice(-2).forEach(function(w){ var k2=kpi(w); cN+=k2.rirN; c0+=k2.rir0; });
  if(c0>0) out.push({k:"rir", t:"Cedimento su "+c0+" composti su "+cN+" · ultime 2 settimane",
    m:"Sui composti si chiude a RIR 1-2: fermati quando la ripetizione rallenta o la schiena vuole cambiare forma. Il top raggiunto a cedimento non fa salire il carico."});
  /* 10. lato piu' duro: lo stesso lato in 3 risposte sulle ultime 5 */
  var dr=[], vd={};
  S.log.slice().sort(function(a,b){ return s2d(a.date)-s2d(b.date); }).forEach(function(r){
    if(!r.side || !r.duro) return; var k=r.date+"|"+r.ex; if(vd[k]) return; vd[k]=1; dr.push(r); });
  dr=dr.slice(-5);
  if(dr.length>=3){
    var nS=dr.filter(function(r){ return r.duro==="S"; }).length, nD=dr.filter(function(r){ return r.duro==="D"; }).length;
    var lato = nS>=3? "sinistro" : nD>=3? "destro" : "";
    if(lato) out.push({k:"asim", t:"Lato "+lato+" più duro in "+Math.max(nS,nD)+" esercizi su "+dr.length,
      m:"Annotalo per il fisioterapista insieme agli altri segnali di asimmetria. Non pareggiare da solo con serie in più sul lato debole."});
  }
  /* 8. stress: il carico che il sensore non vede */
  var bs=S.ben.filter(function(b){ return b.stress!=null; }).slice(-14);
  if(bs.length>=7){
    var alti=bs.filter(function(b){ return b.stress>=2; }).length;
    if(alti >= bs.length*0.5) out.push({k:"stress", t:"Stress \u2265 2 su "+alti+" giorni su "+bs.length,
      m:"Meta' o piu' delle giornate registrate. In questa condizione il recupero fra le sedute e' piu' lento a parita' di carico: e' il momento di tenere i carichi fermi, non di aggiungere volume."});
  }
  return out;
}

/* ============================================================
   MODULO V3 — 11/10/2026
   Undici modifiche decise l'11/10:
   1 RIR a parole e regola sui composti · 2 lati sx/dx e lato piu' duro
   3 piano e stato nel foglio · 4 una progressione alla volta
   5 seduta un esercizio per schermata · 6 orologio e recupero che avvisa
   7 Oggi piu' corto · 8 benessere piu' veloce, casa/fuori casa
   9 record e bacheca · 10 mappa dei muscoli · 11 chiusura della settimana
   ============================================================ */

/* ---------- utilita' ---------- */
function media(a){ return a.length? a.reduce(function(x,y){ return x+y; },0)/a.length : null; }
function mediana(a){ if(!a.length) return null; var b=a.slice().sort(function(x,y){ return x-y; }), m=Math.floor(b.length/2);
  return b.length%2? b[m] : (b[m-1]+b[m])/2; }
function vuotoSe(v){ return (v===null||v===undefined||(typeof v==="number"&&isNaN(v)))? "" : v; }
function settimanaDate(w){
  var m=new Date(W0.getTime()); m.setDate(m.getDate()+(w-24)*7);
  var s=new Date(m.getTime()); s.setDate(s.getDate()+6);
  return {dal:d2s(m), al:d2s(s), fine:new Date(s.getFullYear(),s.getMonth(),s.getDate(),23,59,59,999).getTime()};
}

/* ---------- 2 · lati ---------- */
function duroTxt(d){
  if(!d) return ""; var t=(d.S||0)+(d.D||0)+(d.U||0); if(!t) return "";
  var p=[]; if(d.S) p.push("sx "+d.S); if(d.D) p.push("dx "+d.D); if(d.U) p.push("= "+d.U);
  return p.join(" · ");
}
function duroBreve(d){
  if(!d) return "–"; var S=d.S||0, D=d.D||0, U=d.U||0;
  if(!(S+D+U)) return "–"; return S>D? "sx "+S : D>S? "dx "+D : "=";
}
/* ogni lato riparte dal suo ultimo valore: se sono uguali e' perche' lo erano davvero */
function lastSideRep(n, side, fb){
  var h=hist(n, side); if(!h.length) return fb;
  var r=h[h.length-1].reps; return (r && r[0])? r[0] : fb;
}

/* ---------- 4 · una progressione alla volta ---------- */
var BANDKG={gialla:4.5, blu:9.1, verde:13.6, nera:18.1, rossa:22.7, "rossa+gialla":27.2, "rossa+blu":31.8, "rossa+verde":36.3, "rossa+nera":40.8};
var VARIANTI={
  "Plank":{next:"Plank braccia avanzate", come:"Gomiti 10-15 cm più avanti delle spalle, glutei stretti, bacino fermo. Riparti da 3×20 s."},
  "Plank braccia avanzate":{next:"Plank con braccio avanti alternato", come:"Dal plank sui gomiti allunghi un braccio avanti per 2 s e cambi lato; il bacino non deve ruotare. Riparti da 3×6 per lato."},
  "Push-up":{next:"Push-up piedi rialzati", come:"Piedi su un rialzo basso, 20-30 cm: la testa non scende sotto il petto (reflusso). Corpo in linea, espira mentre spingi. Riparti da 3×8."},
  "Push-up stretti":{next:"Push-up stretti piedi rialzati", come:"Mani sotto le spalle, gomiti lungo i fianchi, piedi su un rialzo basso. Riparti da 3×8."},
  "Dead bug":{next:"Dead bug con pausa 3 s", come:"Braccio e gamba opposti si allungano e restano fermi 3 s a 5 cm da terra; la lombare resta schiacciata. Riparti da 3×6 per lato."}
};
/* ---------- scale a livelli (Catalogo esercizi, 21/11/2026) ----------
   Per gli esercizi a corpo libero che restano con lo stesso nome la scala ha tre
   livelli: si passa al successivo con il top del range per 2 sedute, e da quel
   giorno conta solo lo storico del livello nuovo. Scelte: le pause e il carico
   esterno crescono lo stimolo piu' del solo rallentare; nel Pike push-up il
   livello 3 aggiunge una banda invece di alzare i piedi, cosi' la testa non va
   piu' in giu' (reflusso) e la spalla sinistra lavora nella stessa posizione. */
var SCALE={
  "Bulgarian split squat 3s":[
    {t:"discesa in 3 s", come:"Discesa contata in 3 s, il piede dietro serve solo all'equilibrio; il lato che scende meno decide la profondità."},
    {t:"discesa in 3 s e 2 s fermo in basso", come:"Discesa in 3 s, poi 2 s fermo in basso prima di risalire. Riparti da 3×8 per lato e risali."},
    {t:"zaino di circa 8 kg al petto", come:"Zaino o valigia carica, circa 8 kg, tenuta al petto con le due braccia; discesa in 3 s. Riparti da 3×8 per lato e risali."}],
  "Pike push-up":[
    {t:"piedi a terra", come:"V rovesciata, bacino alto: la testa scende in verticale davanti alle mani, gomiti sopra le mani."},
    {t:"discesa in 3 s e 1 s con la testa a 5 cm da terra", come:"Stessa posizione: scendi in 3 s e resta 1 s con la testa a 5 cm dal pavimento. Riparti da 3×6 e risali."},
    {t:"banda gialla dietro la schiena", come:"Banda gialla passata sulle scapole, estremità sotto le mani: più carico senza mettere la testa più in giù (reflusso). Fastidio alla spalla sinistra: torni al livello 2. Riparti da 3×6."}],
  "Hip hinge una gamba":[
    {t:"punta delle dita al muro", come:"In piedi su una gamba, punta delle dita al muro solo per l'equilibrio; bacino indietro, i due «fari» delle creste iliache verso il pavimento."},
    {t:"senza appoggio, discesa in 3 s", come:"Niente muro: discesa in 3 s fino a busto quasi parallelo, risali stringendo il gluteo. Riparti da 3×8 per lato."},
    {t:"zaino o bottiglia da 2 l nella mano opposta", come:"Peso nella mano opposta alla gamba d'appoggio: il core lavora di più per non ruotare. Riparti da 3×8 per lato."}]
};
function livelloDi(n){ var l=(S.livelli||{})[n]; return (l && +l.l) || 1; }
function livelloDal(n){ var l=(S.livelli||{})[n]; return (l && l.dal) || null; }
function livelloTesto(n){ var sc=SCALE[n]; if(!sc) return ""; var l=Math.min(livelloDi(n), sc.length); return "Livello "+l+" di "+sc.length+": "+sc[l-1].t; }
function passaLivello(n, l){ S.livelli=S.livelli||{}; S.livelli[n]={l:l, dal:today()}; cfgTocca("impostazioni"); }
function comeSi(e, r){
  var lato = e.u? " per lato" : "";
  if(e.b && r.next && meta(e.n).aiuta) return "Banda "+r.next+", più leggera (aiuta circa "+String(BANDKG[r.next]).replace(".",",")+" kg), al posto della "+lastBand(e.n,e.b)+
    ": stessa esecuzione, la banda ti aiuta meno. Riparti da "+e.lo+" ripetizioni"+lato+" e risali.";
  if(e.b && r.next) return "Banda "+r.next+" ("+String(BANDKG[r.next]).replace(".",",")+" kg) al posto della "+lastBand(e.n,e.b)+
    ": stessa esecuzione. Riparti da "+e.lo+" ripetizioni"+lato+" e risali.";
  if(r.next && e.lo===e.hi) return "Stessa tecnica con "+r.next+" kg. L'obiettivo resta "+e.s+"×"+e.hi+lato+
    ": se all'inizio ne fai meno va bene, resti a "+r.next+" kg finché non le chiudi per due sedute"+(meta(e.n).t==="comp"?" a RIR 1-2":"")+".";
  if(r.next) return "Stessa tecnica con "+r.next+" kg. Riparti da "+e.lo+" ripetizioni"+lato+" e risali fino a "+e.hi+
    ": quando chiudi il top per due sedute"+(meta(e.n).t==="comp"?" a RIR 1-2":"")+", si sale ancora.";
  if(r.livello && SCALE[e.n]) return SCALE[e.n][r.livello-1].come;
  var v=VARIANTI[e.n]; if(v) return v.come;
  return "Variante successiva da definire col coach.";
}
var _PGC=null;
function progressioni(){
  if(_PGC) return _PGC;
  var cand=[], visti={}, now=new Date().setHours(23,59,59,999);
  giorniTutti().filter(function(d){ return !/^E\d/.test(d); }).forEach(function(d){ (PLAN && PLAN[d] ? PLAN[d].ex : []).forEach(function(e){
    if(visti[e.n]) return; visti[e.n]=1;
    if(e.asym) return;                                   /* side plank 60/40: e' una prescrizione, non una scala */
    var r=readiness(e); if(!r.ready || r.cap) return;
    var h=histAll(e.n); if(!h.length) return;
    if((now - s2d(h[h.length-1].date).getTime())/86400000 > 21) return;   /* fermo da 3 settimane: non conta */
    var t=meta(e.n).t, ord={comp:0, compl:1, iso:2, core:3}[t]; if(ord===undefined) ord=2;
    var why=r.why, v=VARIANTI[e.n];
    if(!r.next && !e.b && !r.livello){ if(v) why="→ "+v.next; else ord+=10; }
    cand.push({n:e.n, day:d, why:why, next:r.next, livello:r.livello, ord:ord, ultima:h[h.length-1].date, come:comeSi(e, r)});
  }); });
  cand.sort(function(a,b){ return a.ord-b.ord || s2d(a.ultima)-s2d(b.ultima) || (a.n<b.n?-1:1); });
  /* recupero basso: i carichi si fermano solo se hai autorizzato la proposta dello stato di oggi */
  var fz=frozen(), rb0=recoveryOggi() || ((typeof malFermi==="function")? malFermi() : null), dec0=(rb0 && typeof stoDecisa==="function")? stoDecisa("fermi|"+today()) : null;
  var notte=(typeof dolNotteRecente==="function") && dolNotteRecente();   /* regola 19 */
  var rbasso=(rb0 && dec0==="ok")? rb0 : null, ferma=fz||!!rbasso||notte;
  _PGC={scelta: ferma? null : (cand[0]||null), coda: ferma? cand : cand.slice(1), frozen:fz, notte:notte, recupero:rbasso, recuperoProposto:(rb0 && !dec0)? rb0 : null};
  return _PGC;
}
function cardProg(){
  var pg=progressioni(), h="";
  if(pg.notte) h+='<div class="flag stop" style="margin-bottom:10px">⚠<div><b>Dolore di notte segnato negli ultimi 3 giorni.</b> È da medico, non da coach (regola 19): le progressioni sono ferme finché non ne parli col medico.</div></div>';
  if(pg.frozen){
    h+='<div class="card" style="border-color:var(--amb);border-style:dashed;background:rgba(224,164,88,.06)">'+
       '<div class="between"><div class="eyebrow amb">Carichi congelati · fino alla settimana '+S.freeze.until+'</div>'+
       '<button class="btn sm ghost" data-a="unfreeze">Sblocca</button></div>'+
       (S.freeze.note?'<div class="xs mut mt8">'+esc(S.freeze.note)+'</div>':"")+
       (pg.coda.length?'<div class="xs mut mt8">In coda: '+esc(pg.coda.map(function(u){ return u.n; }).join(", "))+'.</div>'
                      :'<div class="xs mut mt8">Nessuna progressione in coda.</div>')+'</div>';
    return h;
  }
  if(pg.recupero){
    h+='<div class="card" style="border-color:var(--amb)">'+
       '<div class="eyebrow amb">Carichi fermi · oggi</div>'+
       '<div class="sm mt8"><b>Recupero basso: '+esc(pg.recupero.parts.join(" · "))+'.</b> Hai scelto di non salire di carico oggi: la progressione riparte dalla prossima seduta. Puoi cambiare idea nello Stato di oggi.</div>'+
       (pg.coda.length?'<div class="xs mut mt8">Pronte, in attesa: '+esc(pg.coda.map(function(u){ return u.n; }).join(", "))+'.</div>':'')+'</div>';
    return h;
  }
  if(!pg.scelta) return h;   /* 5.18: con dolore di notte resta l'avviso (prima si perdeva) */
  var s=pg.scelta;
  h+='<div class="card prog"><div class="between"><div class="eyebrow c-ok">Prossima progressione</div>'+
     '<div class="xs mut">giorno '+esc(s.day)+'</div></div>'+
     '<h2 style="margin:6px 0 2px;font-size:17px">'+esc(s.n)+'</h2>'+
     '<div class="sm" style="color:var(--ok);font-weight:700">'+esc(s.why)+'</div>'+
     '<div class="sm mut mt8">'+esc(s.come)+'</div>'+
     (pg.coda.length?'<div class="xs mut mt8">Una alla volta. In coda: '+esc(pg.coda.map(function(x){ return x.n; }).join(", "))+'.</div>':'')+
     '</div>';
  return h;
}

/* ---------- 3 · piano e stato nel foglio ---------- */
function pianoRows(){
  var out=[], pg=progressioni(), oggi=today();
  giorniTutti().filter(function(d){ return !/^E\d/.test(d); }).forEach(function(d){ if(!PLAN || !PLAN[d]) return; PLAN[d].ex.forEach(function(e,i){
    var m=meta(e.n), r=readiness(e);
    var prog = (pg.scelta && pg.scelta.n===e.n) ? "SCELTA: "+pg.scelta.why :
               r.ready ? (r.cap? (r.dischi? "dischi: " : "attrezzo: ")+r.why : (pg.recupero? "fermo oggi (recupero basso): " : "in coda: ")+r.why) : (r.cedimento? "top raggiunto a cedimento" : "");
    out.push({id:d+"|"+e.n, day:d, ord:i+1, ex:e.n, gruppo:m.g, serie:e.s, lo:e.lo, hi:e.hi,
      load:(e.b||m.sec)? "" : suggestLoad(e), band: e.b? lastBand(e.n, e.b) : "",
      uni:e.u?"Sì":"", tempo:m.sec?"Sì":"", tetto:"", attesa:e.hold||"", prog:prog,
      note:((typeof SCALE!=="undefined" && SCALE[e.n])? livelloTesto(e.n)+". " : "")+(e.tip||""), agg:oggi});
  }); });
  return out;
}
function statoRows(){
  var wNow=weekOf(today()), ws=weeks().filter(function(w){ return w>=PLAN_W0; });
  if(ws.indexOf(wNow)<0) ws.push(wNow);
  ws=ws.slice(-12);
  var pg=progressioni(), oggiFine=new Date().setHours(23,59,59,999), dg=null;
  return ws.map(function(w){
    var k=kpi(w), sd=settimanaDate(w), bb=S.ben.filter(function(b){ return b.w===w && dataOk(b.date); });
    var sl=weightSlope(Math.min(sd.fine, oggiFine));
    var pes=bb.filter(function(b){ return b.peso>0; }).map(function(b){ return b.peso; });
    var cib=bb.filter(function(b){ return (b.cibP||0)+(b.cibC||0)+(b.cibG||0)>0; });
    var ch=(S.chiusure||{})[w]||{}, cur=(w===wNow);
    if(cur && !dg) dg=diagnose();
    var son=bb.filter(function(b){ return b.sonno; }).map(function(b){ return b.sonno; });
    var sonF=bb.filter(function(b){ return b.sonno && b.sede==="Fuori"; }).map(function(b){ return b.sonno; });
    var stw=statoSettimana(w);
    return {w:w, dal:sd.dal, al:sd.al, sedute:k.n, bersaglio:k.target, previste:k.previste, settimana:stw.stato, riposi:k.rest,
      min:vuotoSe(k.dur), en:vuotoSe(k.en), top:vuotoSe(k.top), ton:k.ton_pesi, ton_bande_stima:k.ton_bande, ton_corpo_stima:k.ton_corpo,
      serie_dure:k.sdure, serie_dure_pct: k.dure.pct==null? "" : k.dure.pct, duro:duroTxt(k.duro),
      rir0: k.rirN? k.rir0+"/"+k.rirN : "",
      peso: pes.length? r1(media(pes)) : "", peso_g: sl.ok? sl.g : "",
      kcal: cib.length? Math.round(media(cib.map(function(b){ return kcalGiorno(b); }))) : "",
      cibo_stimato: cib.filter(function(b){ return cibStimato(b.date); }).length || "",
      prot: cib.length? Math.round(media(cib.map(function(b){ return b.cibP||0; }))) : "",
      carb: cib.length? Math.round(media(cib.map(function(b){ return b.cibC||0; }))) : "",
      grassi: cib.length? Math.round(media(cib.map(function(b){ return b.cibG||0; }))) : "",
      hrv: vuotoSe(mediana(bb.filter(function(b){ return b.hrv; }).map(function(b){ return b.hrv; }))),
      rhr: vuotoSe(mediana(bb.filter(function(b){ return b.rhr; }).map(function(b){ return b.rhr; }))),
      sonno: son.length? sonnoHM(media(son)) : "", sonno_fuori: sonF.length? sonnoHM(media(sonF)) : "",
      rec_bassi: bb.filter(function(b){ return recovery(b.date).lvl>=1; }).length,
      prog: (cur && pg.scelta)? pg.scelta.n+": "+pg.scelta.why : (cur && pg.recupero)? "carichi fermi oggi: recupero basso, proposta autorizzata" : "",
      stato_oggi: (cur && typeof stoTestoCoach==="function")? stoTestoCoach().join(" | ").slice(0,900) : "",
      benessere: vuotoSe(cur? beneIndice().indice : (S.beneSett||{})[w]),
      fabbisogno: cur? (function(){ var q=fabQuadro(); return q.dispendio==null? "" : (q.fonte==="dati"? q.reale.tdeeLo+"-"+q.reale.tdeeHi+" kcal (dai dati, ± "+q.reale.margine+")" : q.dispendio+" kcal (da formula"+(q.incoerente? "; dati non coerenti" : "")+")")+" · target "+q.target.kcal; })() : "",
      diagnosi: cur? dg.map(function(x){ return x.t; }).join(" | ").slice(0,900) : "",
      prot_gkg: (function(){ if(!cib.length) return ""; var pe=pes.length? media(pes) : ultimoPeso(); return pe? r1(media(cib.map(function(b){ return b.cibP||0; }))/pe) : ""; })(),
      vita_altezza: (function(){ var mm=S.mis.filter(function(x){ return x.w===w && x.vita; })[0], al=S.profilo&&S.profilo.altezza; return (mm&&al)? Math.round(mm.vita/al*1000)/1000 : ""; })(),
      vita_torace: (function(){ var mm=S.mis.filter(function(x){ return x.w===w && x.vita && x.torace; })[0]; return mm? Math.round(mm.vita/mm.torace*1000)/1000 : ""; })(),
      dolore_mattina: (function(){ var v=bb.filter(function(b){ return (b.dolmz||"")!=="" || (b.dolm!=null && b.dolm!==""); }).map(function(b){ return dolMax(dolDi(b,"dolmz","dolm")); }); return v.length? r1(media(v)) : ""; })(),
      dolore_seduta_max: (function(){ var v=S.sess.filter(function(s){ return s.w===w && ((s.dolz||"")!=="" || (s.dol!=null && s.dol!=="")); }).map(function(s){ return dolMax(dolDi(s,"dolz","dol")); }); return v.length? Math.max.apply(null,v) : ""; })(),
      dolore_zone: (function(){ var c={}; bb.forEach(function(b){ var m=dolDi(b,"dolmz","dolm"); Object.keys(m).forEach(function(z){ if(m[z]>0) c[z]=(c[z]||0)+1; }); });
        S.sess.filter(function(s){ return s.w===w; }).forEach(function(s){ var m=dolDi(s,"dolz","dol"); Object.keys(m).forEach(function(z){ if(m[z]>0) c[z]=(c[z]||0)+1; }); });
        return Object.keys(c).sort(function(x,y){ return c[y]-c[x]; }).map(function(z){ return z+"×"+c[z]; }).join(" "); })(),
      serie_gruppo: Object.keys(TGT).map(function(g){ return g+" "+(k.grp[g]||0); }).join(" · "),
      picco: picco(w)? "Sì" : "", piano_prog: pianoRigheStato(w).piano_prog, fuori: pianoRigheStato(w).fuori, occupati: pianoRigheStato(w).occupati,
      kpi_fuori: cur? (function(){ var v=kpiValori(); return KPI.filter(function(d){ return v[d.id].stato==="ko"||v[d.id].stato==="att"; }).map(function(d){ return d.id; }).join(" "); })() : "",
      bene:ch.bene||"", cambia:ch.cambia||"",
      piano_sett: (ch.giorni&&ch.giorni.length)? ch.giorni.join(" ")+(ch.mom?" · "+ch.mom:"") : "",
      agg:today()};
  });
}

/* ---------- 6 · orologio della seduta e recupero che avvisa ---------- */
function sessEta(){
  var d=S.draft; if(!d) return {late:false};
  var p=PLAN[d.day], sec=0;
  if(d.warm && !d.warm.every(Boolean)) sec += warmMin(d.day)*60*(1 - d.warm.filter(Boolean).length/d.warm.length);
  d.ex.forEach(function(e,i){
    var def=e.def||p.ex[i]; if(!def) return;
    var m=meta(e.n), left=Math.max(0, (def.s||0)-e.sets.length);
    var dur = m.sec ? (def.hi||40)*(def.u?2:1) : (def.u?70:40);
    sec += left*((REST[m.t]||60)+dur);
  });
  if(rest){ var lr=(rest.end-Date.now())/1000; if(lr>0) sec+=lr; }
  var end=Date.now()+sec*1000, tot=(end-d.t0)/60000;
  return {end:end, tot:tot, late: tot > (d.rid ? RIDOTTA_MIN : (p.min||60))+10};
}
function clockTxt(){
  var d=S.draft; if(!d) return "";
  var el=Math.floor((Date.now()-d.t0)/60000), e=sessEta(), f=new Date(e.end);
  return el+"′ · fine "+String(f.getHours()).padStart(2,"0")+":"+String(f.getMinutes()).padStart(2,"0");
}
var _AC=null;
function suonoPronto(){
  try{
    if(!_AC){ var C=window.AudioContext||window.webkitAudioContext; if(!C) return; _AC=new C(); }
    if(_AC.state==="suspended") _AC.resume();
  }catch(e){}
}
function bip(n){
  try{
    if(!_AC) return; var t=_AC.currentTime, k=n||1;
    for(var i=0;i<k;i++){
      var o=_AC.createOscillator(), g=_AC.createGain(), t0=t+i*0.22;
      o.type="sine"; o.frequency.value = k===3? [660,880,1100][i] : (k===2? 660 : 880);
      g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.22,t0+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+0.18);
      o.connect(g); g.connect(_AC.destination); o.start(t0); o.stop(t0+0.2);
    }
  }catch(e){}
}

/* ---------- 9 · record ---------- */
/* con la banda che aiuta (5.15) il carico sale quando la banda e' piu' leggera */
function bandaChiave(n, band){ var i=BANDS.indexOf(band); return meta(n).aiuta? BANDS.length-i : i+1; }
function caricoChiave(r){ return r.band ? bandaChiave(r.ex, r.band) : (r.load||0); }
function caricoTxt(load, band){ return band ? "banda "+band : (load? load+" kg" : "corpo libero"); }
/* la bacheca si ricava dallo storico: niente da salvare, niente da sincronizzare */
function prBoard(){
  var per={}, out=[];
  var righe=S.log.filter(function(r){ return !meta(r.ex).sec && r.reps && r.reps.length && dataOk(r.date); })
    .slice().sort(function(a,b){ return s2d(a.date)-s2d(b.date); });
  var giorni={};
  righe.forEach(function(r){
    var k=r.date+"|"+r.ex, g=giorni[k]||(giorni[k]={date:r.date, ex:r.ex, L:caricoChiave(r), band:r.band, load:r.load, best:null});
    var mx=Math.max.apply(null, r.reps);
    g.best = (g.best===null)? mx : Math.min(g.best, mx);   /* unilaterale: vale il lato piu' debole */
  });
  Object.keys(giorni).map(function(k){ return giorni[k]; })
    .sort(function(a,b){ return s2d(a.date)-s2d(b.date); })
    .forEach(function(g){
      var p=per[g.ex];
      if(!p){ p=per[g.ex]={maxL:g.L, rep:{}}; p.rep[g.L]=g.best; return; }   /* la prima volta e' la base */
      if(g.L>p.maxL && g.best>0){ out.push({date:g.date, ex:g.ex, tipo:"carico", txt:caricoTxt(g.load,g.band)+" × "+g.best}); p.maxL=g.L; }
      else if(p.rep[g.L]!==undefined && g.best>p.rep[g.L]){ out.push({date:g.date, ex:g.ex, tipo:"rip", txt:caricoTxt(g.load,g.band)+" × "+g.best}); }
      if(p.rep[g.L]===undefined || g.best>p.rep[g.L]) p.rep[g.L]=g.best;
    });
  return out.sort(function(a,b){ return s2d(b.date)-s2d(a.date); });
}
function recordLive(e, def){
  if(e.prDone || meta(e.n).sec) return null;
  var val = def.u? Math.min(e.cur.S, e.cur.D) : e.cur.v; if(!val) return null;
  var L = def.b? bandaChiave(e.n, e.band) : (e.load||0);
  var h=histAll(e.n).filter(function(r){ return r.reps && r.reps.length; }); if(!h.length) return null;
  var maxL=Math.max.apply(null, h.map(caricoChiave));
  var best=0; h.forEach(function(r){ if(caricoChiave(r)===L) best=Math.max(best, Math.max.apply(null, r.reps)); });
  e.sets.forEach(function(s){ best=Math.max(best, def.u? Math.min(s.S,s.D) : s.v); });
  var txt=e.n+" · "+caricoTxt(e.load, def.b? e.band : "")+" × "+val;
  if(L>maxL && val>=(def.lo||1)){ e.prDone=true; return {tipo:"carico", txt:txt}; }
  if(best>0 && val>best){ e.prDone=true; return {tipo:"rip", txt:txt}; }
  return null;
}
function festeggia(rec){
  try{
    var o=document.createElement("div"); o.className="prb";
    var dots=""; for(var i=0;i<14;i++) dots+='<i style="--a:'+Math.round(i*360/14)+'deg"></i>';
    o.innerHTML='<div class="prc">'+dots+'<div class="prt"><div class="eyebrow c-att">Nuovo record'+
      (rec.tipo==="carico"?" di carico":"")+'</div><div class="prv">'+esc(rec.txt)+'</div></div></div>';
    document.body.appendChild(o); bip(3);
    var via=function(){ if(o.parentNode) o.parentNode.removeChild(o); };
    setTimeout(function(){ o.classList.add("via"); }, 2300);
    setTimeout(via, 2800);
    o.addEventListener("click", via);
  }catch(e){}
}
function cardRecord(){
  var pr=prBoard(); if(!pr.length) return "";
  var lim=Date.now()-30*86400000, mese=pr.filter(function(x){ return s2d(x.date).getTime()>=lim; }).length;
  var h='<div class="card"><div class="between"><div class="eyebrow amb">Bacheca dei record</div>'+
        '<div class="xs" style="font-weight:700;color:var(--amb)">'+mese+' negli ultimi 30 giorni</div></div>';
  pr.slice(0,8).forEach(function(x){
    h+='<div class="vrow"><div class="badge" style="color:var(--amb);border-color:rgba(224,164,88,.5)">'+(x.tipo==="carico"?"↑":"★")+'</div>'+
       '<div class="vtxt"><b>'+esc(x.ex)+'</b><span class="xs mut">'+esc(x.txt)+' · '+x.date.slice(0,5)+'</span></div></div>';
  });
  h+='<div class="xs mut mt8">★ più ripetizioni allo stesso carico · ↑ carico mai usato prima. '+pr.length+' record in tutto.</div></div>';
  return h;
}

/* ---------- 10 · mappa dei muscoli ---------- */
function mappaMuscoli(grp, inCorso){
  var col=function(g){
    var v=grp[g]||0, t=TGT[g]; if(!t) return "var(--surf2)";
    if(!v) return inCorso? "var(--surf2)" : "rgba(212,93,93,.42)";
    return v<t[0]? "rgba(212,93,93,.78)" : v>t[1]? "rgba(224,164,88,.88)" : "rgba(127,176,105,.88)";
  };
  var P=function(d,c){ return '<path d="'+d+'" fill="'+c+'" stroke="var(--bg)" stroke-width="1.5"/>'; };
  var R=function(x,y,w,h,rx,c){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'" stroke="var(--bg)" stroke-width="1.5"/>'; };
  var E=function(x,y,rx,ry,c){ return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="var(--bg)" stroke-width="1.5"/>'; };
  var N="var(--surf2)";
  var base=function(cx){
    return '<circle cx="'+cx+'" cy="20" r="12" fill="'+N+'"/>'+R(cx-5,30,10,9,3,N)+
      R(cx-30,38,60,84,16,N)+R(cx-26,112,52,20,9,N)+
      R(cx-47,94,11,40,5,N)+R(cx+36,94,11,40,5,N);
  };
  var fx=78, bx=222, s='<svg class="mm" viewBox="0 0 300 228" role="img" aria-label="Serie della settimana per gruppo muscolare">';
  /* fronte */
  s+=base(fx);
  s+=R(fx-26,44,24,25,9,col("Petto"))+R(fx+2,44,24,25,9,col("Petto"));
  s+=E(fx-34,47,10,9,col("Spalle"))+E(fx+34,47,10,9,col("Spalle"));
  s+=R(fx-46,57,13,36,6,col("Bicipiti"))+R(fx+33,57,13,36,6,col("Bicipiti"));
  s+=R(fx-15,72,30,38,7,col("Core"));
  s+=R(fx-24,130,21,50,9,col("Gambe"))+R(fx+3,130,21,50,9,col("Gambe"));
  s+=R(fx-22,183,16,30,7,N)+R(fx+6,183,16,30,7,N);
  /* retro */
  s+=base(bx);
  s+=P("M"+(bx-28)+",44 Q"+bx+",36 "+(bx+28)+",44 L"+(bx+23)+",104 Q"+bx+",113 "+(bx-23)+",104 Z", col("Dorso"));
  s+=E(bx-34,47,10,9,col("Spalle"))+E(bx+34,47,10,9,col("Spalle"));
  s+=R(bx-46,57,13,36,6,col("Tricipiti"))+R(bx+33,57,13,36,6,col("Tricipiti"));
  s+=E(bx-12,124,13,11,col("Gambe"))+E(bx+12,124,13,11,col("Gambe"));
  s+=R(bx-24,136,21,44,9,col("Gambe"))+R(bx+3,136,21,44,9,col("Gambe"));
  s+=R(bx-22,183,16,30,7,col("Gambe"))+R(bx+6,183,16,30,7,col("Gambe"));
  s+='<text class="lb" x="'+fx+'" y="226" text-anchor="middle">FRONTE</text><text class="lb" x="'+bx+'" y="226" text-anchor="middle">RETRO</text>';
  return s+'</svg>';
}

/* ---------- 8 · benessere ---------- */
function benIeri(dt){
  var t=s2d(dt).getTime();
  return S.ben.filter(function(b){ return dataOk(b.date) && s2d(b.date).getTime()<t; })
    .sort(function(a,b){ return s2d(b.date)-s2d(a.date); })[0] || null;
}
function casaFuori(){
  var lim=Date.now()-60*86400000, c=[], f=[], hc=[], hf=[];
  S.ben.forEach(function(b){
    if(!b.sede || !dataOk(b.date) || s2d(b.date).getTime()<lim) return;
    if(b.sede==="Fuori"){ if(b.sonno) f.push(b.sonno); if(b.hrv) hf.push(b.hrv); }
    else { if(b.sonno) c.push(b.sonno); if(b.hrv) hc.push(b.hrv); }
  });
  if(c.length<3 || f.length<3) return {ok:false, nc:c.length, nf:f.length};
  return {ok:true, sc:media(c), sf:media(f), hc:mediana(hc), hf:mediana(hf), nc:c.length, nf:f.length};
}

/* ---------- 11 · chiusura della settimana ---------- */
var GG=["lun","mar","mer","gio","ven","sab","dom"];
function cardChiusura(w, completa){
  var ch=(S.chiusure||{})[w], dom=new Date().getDay()===0;
  if(ch || !(completa || dom)) return "";
  return '<button class="card" data-a="chiusw" style="display:block;width:100%;text-align:left;border-color:var(--amb);background:rgba(224,164,88,.06)">'+
    '<div class="eyebrow amb">Chiusura della settimana '+w+'</div>'+
    '<h2 style="margin:5px 0 4px;font-size:17px">Tre domande, un minuto</h2>'+
    '<div class="xs mut">Cosa ha funzionato, una cosa da cambiare, dove sei e quanto tempo hai la settimana prossima. Il coach ci costruisce il piano.</div></button>';
}
/* passi e ipopnea della settimana: vivono sulla riga benessere del giorno in cui li scrivi */
function settZepp(w){ return S.ben.filter(function(x){ return x.w===w && (x.passi||x.ipo!=null&&x.ipo!==""); }).sort(function(a,b){ return s2d(b.date)-s2d(a.date); })[0] || {}; }
function salvaSettZepp(passi, ipo, dove){
  var dt=dove||today(), b=benOn(dt);
  if(!b){ b={date:dt, w:weekOf(dt), refl:null, camm:null, resp:false, alc:false, hrv:null, rhr:null,
             hc:null, sonno:null, peso:null, stress:null, mente:null, note:""}; S.ben.push(b); }
  b.passi=passi; b.ipo=ipo; benTouch(dt);
}
function formChiusura(){
  var w=weekOf(today()), ch=(S.chiusure||{})[w]||{}, sw=settZepp(w);
  sheet('<div class="eyebrow amb">Chiusura della settimana '+w+'</div><h2 class="my4-12">Tre domande, un minuto</h2>'+
    '<label class="fld"><span class="eyebrow">1 · Cosa è andato bene?</span><textarea id="cwBene" placeholder="Anche una cosa piccola">'+esc(ch.bene||"")+'</textarea></label>'+
    '<label class="fld"><span class="eyebrow">2 · Una cosa da cambiare</span><textarea id="cwCambia" placeholder="Una sola, concreta">'+esc(ch.cambia||"")+'</textarea></label>'+
    '<div class="fld"><span class="eyebrow">3 · Dove sei la settimana prossima e quanto tempo hai?</span>'+
      '<div class="xs mut" style="margin:2px 0 4px">Il coach ci costruisce il piano; l\'app sceglie le sedute e adatta gli esercizi al tempo di ogni giorno.</div>'+
      dispoEditor(w+1, "cw")+'</div>'+
    '<div class="xs mut" style="margin:10px 0 4px">Quando ti alleni di solito</div>'+
    '<div class="pills" id="cwMo">'+["mattina","primo pomeriggio","sera"].map(function(m){
        return '<button class="pill'+(ch.mom===m?" on":"")+'" data-mo="'+m+'">'+m+'</button>'; }).join("")+'</div>'+
    '<div class="flag info mt12"><b>Se-allora</b><div>Pensa ogni giorno così: «se è lunedì mattina, allora alleno». '+
      'Un piano legato a un momento preciso regge meglio di un\'intenzione generica.</div></div>'+
    /* la domenica in un modulo solo: anche i due numeri della settimana da Zepp */
    '<div class="eyebrow mt16">4 · Da Zepp, la media della settimana</div>'+
    '<div class="grid2"><label class="fld"><span class="eyebrow">Passi al giorno</span><input type="number" inputmode="numeric" id="wPassi" value="'+(sw.passi||"")+'"></label>'+
    '<label class="fld"><span class="eyebrow">Ipopnea · eventi/ora</span><input type="number" step="0.1" inputmode="decimal" id="wIpo" value="'+(sw.ipo==null?"":sw.ipo)+'"></label></div>'+
    '<div class="xs mut">I passi servono a leggere il peso (se la pendenza cala e i passi salgono, la causa è il movimento). L\'ipopnea non guida l\'allenamento: è un andamento da mostrare al medico se resta sopra 5.</div>'+
    '<button class="btn pri mt16" data-a="savechiusw">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
async function saveChiusura(){
  var w=weekOf(today());
  var mo=document.querySelector("#cwMo .pill.on");
  var disp=dispoLeggi("cw"), fu=[], oc=[];
  Object.keys(disp.dispo).forEach(function(d){ var po=disp.dispo[d]; if(po==="fuori"||po==="fuori0") fu.push(ggDi(d)); if(po==="no") oc.push(ggDi(d)); });
  S.dispo=S.dispo||{}; S.tempo=S.tempo||{}; S.dispo[w+1]=disp.dispo; S.tempo[w+1]=disp.tempo; cfgTocca("settimane");
  /* i giorni delle sedute non si scelgono a mano: sono quelli della proposta dell'app su questi giorni e tempi */
  var prop=generaSettimana(w+1), gg=prop.sedute.map(function(e){ return ggDi(e.data); });
  S.chiusure=S.chiusure||{};
  S.chiusure[w]={bene:document.getElementById("cwBene").value.trim(), cambia:document.getElementById("cwCambia").value.trim(),
    giorni:gg, mom:mo?mo.dataset.mo:"", fuori:fu, occupati:oc, ts:today()};
  cfgTocca("chiusure");
  var num=function(id){ var e=document.getElementById(id); if(!e || e.value==="") return null; return +String(e.value).replace(",","."); };
  var wp=num("wPassi"), wi=num("wIpo"), sw0=settZepp(w);
  if(wp!=null || wi!=null || sw0.date) salvaSettZepp(wp, wi, sw0.date);   /* se c'erano gia', si corregge la stessa riga */
  var ok=await save(); closeSheet(); render();
  if(SYNC.on()) doPush(false);
  toast(!ok? "NON salvata: apri la rotella ⚙" :
        "Settimana chiusa. Proposta per la prossima: "+(prop.sedute.map(function(e){ return ggDi(e.data)+" "+e.d; }).join(" · ")||"nessuna seduta")+". Il coach la conferma o la cambia");
}
/* editor dei giorni di una settimana: dove sei e quanto tempo hai (senza ridisegnare il resto del modulo) */
function dispoEditor(w, id){
  return '<div class="pgiorni" id="'+id+'Disp">'+dateSettimana(w).map(function(d, i){
    var po=dispoGiorno(w, d), t=tempoGiorno(w, d);
    return '<div class="pgg'+(po==="no"?" off":"")+'" data-date="'+d+'"><div class="pgn"><b>'+GG_NOME[GG[i]]+' '+(+d.slice(0,2))+'</b></div>'+
      '<div class="pseg">'+POSTI.map(function(p){ return '<button class="'+(po===p[0]?"on":"")+'" data-a="dispoP" data-v="'+p[0]+'" aria-label="'+esc(p[2])+'">'+esc(p[1].replace("Fuori · ","Fuori "))+'</button>'; }).join("")+'</div>'+
      '<div class="pseg t">'+TEMPI.map(function(x){ return '<button class="'+(t===x?"on":"")+'" data-a="dispoT" data-v="'+x+'">'+x+'′</button>'; }).join("")+'</div></div>';
  }).join("")+'</div>';
}
function dispoTocca(el){
  var riga=el.closest(".pgg"), seg=el.parentNode; if(!riga) return;
  [].forEach.call(seg.querySelectorAll("button"), function(b){ b.classList.toggle("on", b===el); });
  if(el.dataset.a==="dispoP") riga.classList.toggle("off", el.dataset.v==="no");
}
function dispoLeggi(id){
  var out={dispo:{}, tempo:{}};
  [].forEach.call(document.querySelectorAll("#"+id+"Disp .pgg"), function(r){
    var p=r.querySelector('.pseg:not(.t) button.on'), t=r.querySelector('.pseg.t button.on');
    out.dispo[r.dataset.date]=p? p.dataset.v : "casa"; out.tempo[r.dataset.date]=t? +t.dataset.v : TEMPO_STD; });
  return out;
}
function pianoDeciso(w){
  var ch=(S.chiusure||{})[w-1]; if(!ch || !ch.giorni || !ch.giorni.length || pianoSett(w)) return "";
  return '<div class="xs" style="margin-top:8px;color:var(--glow)">Deciso domenica: '+esc(ch.giorni.join(" · "))+(ch.mom?" · "+esc(ch.mom):"")+'</div>';
}

