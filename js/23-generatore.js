/* ============================================================
   GENERATORE — le sedute della settimana, scelte e adattate
   Per ogni giorno che resta dici dove sei (casa; fuori con le bande;
   fuori senza niente; occupato) e quanto tempo hai (15, 30, 45, 60 o 90 minuti).
   L'app prova tutte le combinazioni di sedute e giorni e tiene quella
   che chiude meglio la settimana. Poi adatta gli esercizi:
   1. toglie le serie oltre il massimo settimanale di un gruppo;
   2. se il tempo non basta toglie le serie che valgono meno (prima i
      gruppi gia' pieni; mai sotto 2 per esercizio; il primo esercizio
      della seduta resta);
   3. se un gruppo resta sotto il minimo aggiunge serie o un esercizio,
      solo con l'attrezzo che hai e solo se c'e' tempo.
   Regole: 10-20 serie dure per gruppo a settimana, core 6-12 (TGT);
   al massimo 10 serie per gruppo nella stessa seduta: oltre circa 11
   il guadagno non cresce piu' (Remmert et al., preprint 2025). Conta il
   volume della settimana piu' della frequenza; nei giorni corti si
   tengono i multiarticolari (Iversen 2021).
   Il tempo e' stimato: 40 s di lavoro per serie (il doppio se
   unilaterale), il recupero del tipo di esercizio (REST), 30 s per
   cambiare esercizio, 5 minuti di riscaldamento. Con questi numeri le
   sedute del piano tornano coi minuti scritti dal coach (A 60, B 45).
   ============================================================ */
var POSTI=[["casa","Casa","pesi, bande o niente"],["fuori","Fuori · bande","in trasferta con le bande"],["fuori0","Fuori · niente","in trasferta senza attrezzi"],["no","Occupato","niente allenamento"]];
var POSTO_MOD={casa:["casa","bande","corpo"], fuori:["bande","corpo"], fuori0:["corpo"], no:[]};
var MOD_NOME={casa:"Pesi", bande:"Bande", corpo:"Corpo libero"};
/* 5.9: anche 75′ (3 sedute total body da 75′ portano la settimana al minimo; da 60′ no) */
var TEMPI=[15,30,45,60,75,90], TEMPO_STD=60;
/* il tempo piu' vicino fra quelli che si possono scegliere */
function tempoVicino(t){ t=+t||TEMPO_STD; return TEMPI.reduce(function(a,b){ return Math.abs(b-t)<Math.abs(a-t)? b : a; }); }
/* esercizi da evitare in questa generazione (seduta jolly vicino a un pasto: regola 81) */
var _ESCL=null;
/* 5.20: anche quelli che caricano una zona a riposo il giorno della seduta, o una zona sopra 5 oggi (47-zona-riposo.js) */
function esclusoGen(n, data){ return !!(_ESCL && _ESCL(n)) || zonaVieta(n, data); }
var RISC_MIN=5, CAMBIO_S=30, LAVORO_S=40, TOLL=1.05;
var CAP_SEDUTA=10, SERIE_MIN=2, SERIE_MAX=5;
var SCAMBIO_MARGINE=4;   /* 5.3: si toglie a un gruppo solo se resta almeno 4 serie sopra il minimo (scelta del progetto) */

/* ---------- quanto dura ---------- */
function secSerieBase(x){ var m=meta(x.n), lav=m.sec? (+x.hi||40) : LAVORO_S; if(x.u||m.uni) lav*=2; return lav+(REST[m.t]||75); }
/* ---------- proposta 42 (08/12/2026): i tempi dai tuoi dati ----------
   1. Recuperi: per ogni tipo di esercizio (multiarticolare, complementare, isolamento, core)
      il rapporto fra il tempo reale fra una serie e l'altra (campo rec del log, recupero
      piu' serie) e quello previsto, mediana degli ultimi 28 giorni. Servono almeno 5
      esercizi; il fattore sta fra 0,8 e 2.
   2. Dischi: 45 s per ogni cambio di carico coi manubri, fra un esercizio e il successivo
      e dentro un esercizio con carichi diversi per serie (regola 78). I 45 s sono una
      scelta del progetto, da ricalibrare con i dati. */
var CAMBIO_DISCHI_S=45, TEMPI_GIORNI=28, TEMPI_MIN_N=5, TEMPI_FATT=[0.8, 2];
var _TF={k:"", f:{}};
function fattoriTempo(){
  var log=(typeof S!=="undefined" && S && S.log)? S.log : [], k=log.length+"|"+(typeof today==="function"? today() : "")+"|"+(typeof S!=="undefined" && S && S.mira? S.mira.k+S.mira.dal : "");
  if(_TF.k===k) return _TF.f;
  var per={}, visti={};
  /* 5.26: entrando o uscendo da Forza la pausa prevista cambia, quindi contano solo le sedute dopo */
  var mi=S.mira, daP=mi && (mi.k==="forza" || mi.era==="forza") && dataOk(mi.dal)? s2d(mi.dal) : null;
  log.forEach(function(r){
    if(daP && dataOk(r.date) && s2d(r.date)<daP) return;
    if(r.rec==null || !(r.rec>0) || !r.date || !dataOk(r.date) || giorniFa(r.date)>TEMPI_GIORNI || giorniFa(r.date)<0) return;
    var kk=r.date+"|"+r.ex; if(visti[kk]) return; visti[kk]=1;           /* un lato solo per gli unilaterali */
    var m=meta(r.ex), d=defPerNome(r.ex), prev=secSerieBase(Object.assign({}, d, {n:r.ex, u:d.u||!!r.side}));
    if(!m.t || !(prev>0)) return;
    (per[m.t]=per[m.t]||[]).push(r.rec/prev);
  });
  var f={};
  Object.keys(per).forEach(function(t){ var a=per[t]; if(a.length<TEMPI_MIN_N) return;
    f[t]={v:Math.min(TEMPI_FATT[1], Math.max(TEMPI_FATT[0], mediana(a))), n:a.length}; });
  _TF={k:k, f:f};
  return f;
}
function secSerie(x){ var t=meta(x.n).t, f=fattoriTempo()[t]; return secSerieBase(x)*(f? f.v : 1); }
/* i cambi di carico coi manubri in una seduta, nell'ordine degli esercizi */
function cambiDischi(lista){
  var n=0, prec=null;
  (lista||[]).forEach(function(x){
    if(!(x.s>0) || x.b || !(+x.L>0) || meta(x.n).band) return;
    var ps=(typeof pianoSerie==="function")? pianoSerie(x) : null;
    var primo=(ps && !ps.tutte)? ps.alto : +x.L, ultimo=(ps && !ps.tutte)? ps.base : +x.L;
    if(prec!=null && primo!==prec) n++;
    if(primo!==ultimo) n++;
    prec=ultimo;
  });
  return n;
}
function minutiSeduta(lista){ var s=0; (lista||[]).forEach(function(x){ if(x.s>0) s+=x.s*secSerie(x)+CAMBIO_S; }); return RISC_MIN+(s+cambiDischi(lista)*CAMBIO_DISCHI_S)/60; }
function contributi(lista){
  var g={};
  (lista||[]).forEach(function(x){ var gg=meta(x.n).g, n=x.s||0; if(!n) return;
    if(TGT[gg]) g[gg]=(g[gg]||0)+n;
    (IND[x.n]||[]).forEach(function(g2){ if(TGT[g2]) g[g2]=(g[g2]||0)+n*0.5; }); });
  return g;
}

/* ---------- gli esercizi ---------- */
/* la definizione di un esercizio: dal piano se c'e' (carichi e range noti), altrimenti dalle alternative */
function defPerNome(n){
  var tr=null;
  giorniTutti().filter(function(d){ return !/^T\d/.test(d); }).forEach(function(d){ if(tr || !PLAN[d]) return; PLAN[d].ex.forEach(function(x){ if(!tr && x.n===n) tr=x; }); });
  return Object.assign({}, tr || altDef(n), {n:n});
}
var _BASE={};
function sedutaBase(d, l){
  var k=d+"|"+l;
  if(!_BASE[k] || _BASE[k].p!==PLAN) _BASE[k]={p:PLAN, v:eserciziPer(d, l).map(function(x){ return Object.assign({}, x, {s:x.s||3, sPiano:x.s||3}); })};
  return _BASE[k].v.map(function(x){ return Object.assign({}, x); });
}
/* la seduta salvata nel piano: la base piu' le modifiche (aggiunte, serie cambiate, tolti) */
/* 5.7 (verifica sulla settimana 45): il piano della settimana toglie o cambia le serie di un
   esercizio per nome. Se poi una sostituzione accettata (revisione, libreria, coach) cambia
   quell'esercizio, il taglio vale per chi ha preso il suo posto. Si risolve leggendo, cosi'
   «Cambia idea» o «Annulla» rimettono tutto com'era senza toccare il piano salvato. */
function nomeAttuale(d, n, base){
  if(base.indexOf(n)>=0) return n;
  var cur=n;
  for(var k=0;k<5;k++){
    var nx=null;
    (S.patches||[]).forEach(function(p){ (p.ops||[]).forEach(function(o){
      if(o.op==="sostituisci" && o.d===d && o.n===cur) nx=typeof o.con==="string"? o.con : (o.con && o.con.n); }); });
    if(!nx || nx===cur) break;
    cur=nx; if(base.indexOf(cur)>=0) return cur;
  }
  return n;
}
function vocePulita(e){
  if(!e || !PLAN[e.d] || (!(e.via||[]).length && !Object.keys(e.ser||{}).length)) return e;
  var base=sedutaBase(e.d, e.l).map(function(x){ return x.n; }), ser={};
  Object.keys(e.ser||{}).forEach(function(n){ ser[nomeAttuale(e.d, n, base)]=e.ser[n]; });
  return Object.assign({}, e, {via:(e.via||[]).map(function(n){ return nomeAttuale(e.d, n, base); }), ser:ser});
}
function listaSeduta(e){
  if(!e || !PLAN[e.d]) return [];
  e=vocePulita(e);
  var via=e.via||[], ser=e.ser||{};
  var out=riposoLista(sedutaBase(e.d, e.l), e.data).filter(function(x){ return via.indexOf(x.n)<0; });
  out.forEach(function(x){ if(ser[x.n]!=null) x.s=x.rientroZ? Math.min(x.s, +ser[x.n]) : +ser[x.n]; });
  (e.agg||[]).forEach(function(a){
    if(out.some(function(x){ return x.n===a.n; }) || riposoFermo(a.n, e.data)) return;
    var d=defPerNome(a.n); out.push(Object.assign(d, {s:+a.s||2, sPiano:d.s||3, agg:true, perG:a.g||""}));
  });
  return out;
}
function deltaDa(d, l, lista, data){
  var base=riposoLista(sedutaBase(d, l), data), nomi=lista.map(function(x){ return x.n; }), out={agg:[], ser:{}, via:[]};
  base.forEach(function(b){ var x=lista.filter(function(y){ return y.n===b.n; })[0];
    if(!x) out.via.push(b.n); else if(x.s!==b.s) out.ser[b.n]=x.s; });
  lista.forEach(function(x){ if(!base.some(function(b){ return b.n===x.n; })) out.agg.push({n:x.n, s:x.s, g:x.perG||meta(x.n).g}); });
  void nomi;
  return out;
}
/* esercizi per riempire un gruppo, in ordine di preferenza, per attrezzo.
   Solo esercizi gia' nel piano o nelle sue alternative: tecnica e cautele note.
   Niente spinte sopra la testa in aggiunta (spalla sinistra). 5.13: in coda, a corpo
   libero, quelli della libreria Markour (MARKOUR_LIB, aggiunti in 42-markour.js). */
var RIEMPI={
  Petto:{casa:["Floor Press (volume)","Push-up"], bande:["Push-up piedi rialzati con banda","Push-up"], corpo:["Push-up piedi rialzati","Push-up"]},
  Dorso:{casa:["Rematore manubri (volume)","Pullover manubrio"], bande:["Band row seduto","Band row un braccio"], corpo:["Rematore al telaio della porta"]},
  Spalle:{casa:["Alzate laterali","Face pull"], bande:["Alzate laterali con banda","Band pull-apart"], corpo:["Y-T-W a busto inclinato"]},
  Bicipiti:{casa:["Curl bicipiti manubri","Hammer Curl"], bande:["Band curl bicipiti","Hammer curl con banda"], corpo:["Curl isometrico asciugamano"]},
  Tricipiti:{casa:["Overhead extension 1 braccio","Kick back tricipiti"], bande:["Band tricep extension"], corpo:["Push-up stretti"]},
  Gambe:{casa:["Box Squat","Hip thrust con banda","Affondi indietro manubri"], bande:["Bulgarian split squat 3s","Hip hinge una gamba","Hip thrust con banda"], corpo:["Affondi indietro","Box squat alla sedia 3s","Hip thrust a una gamba"]},
  Core:{casa:["Side plank","Dead bug"], bande:["Dead bug","Side plank"], corpo:["Dead bug","Side plank"]}
};

/* ---------- valore di una serie per la settimana ---------- */
/* t = totale del gruppo contando questa serie: sotto il minimo vale molto, nel range sempre meno, oltre il massimo quasi niente */
/* 5.9: togliere una serie che porta il gruppo sotto il mantenimento costa molto di piu':
   con poco tempo (2 sedute da 60') le serie lunghe delle gambe erano le prime a sparire */
function valoreUnita(t, r){ if(r[0]===0) return 0.05; if(t-1<Math.ceil(r[0]*MANT_FRAZ)-0.01) return 8; if(t<=r[0]) return 3; if(t<=r[1]) return 1-0.6*(t-r[0])/(r[1]-r[0]); return 0.05; }
function valoreTogli(x, tot, primo){
  var m=meta(x.n), v=0;
  if(TGT[m.g]) v+=valoreUnita(tot[m.g]||0, TGT[m.g]);
  (IND[x.n]||[]).forEach(function(g2){ if(TGT[g2]) v+=0.5*valoreUnita(tot[g2]||0, TGT[g2]); });
  if(m.t==="comp") v+=0.6; else if(m.t==="compl") v+=0.3;
  if(primo) v+=0.8;
  return v;
}
function aggiungiTot(tot, x, k){
  var m=meta(x.n); if(TGT[m.g]) tot[m.g]=(tot[m.g]||0)+k;
  (IND[x.n]||[]).forEach(function(g2){ if(TGT[g2]) tot[g2]=(tot[g2]||0)+0.5*k; });
}

/* ---------- adattamento di un insieme di sedute ---------- */
/* ss: [{data,d,l,T,lista}] in ordine di data; fatte: serie dure gia' fatte per gruppo */
function adatta(ss, fatte, pieno){
  var tot=Object.assign({}, fatte);
  ss.forEach(function(s){ s.cambi=[]; s.lista.forEach(function(x){ aggiungiTot(tot, x, x.s); }); });
  var primo=function(s,x){ return s.lista[0]===x; };
  /* 1 · oltre il massimo: via le serie in piu', prima gli isolamenti */
  Object.keys(TGT).forEach(function(g){
    var guard=40;
    while((tot[g]||0)-1>=TGT[g][1] && guard--){
      var best=null;
      ss.forEach(function(s){ s.lista.forEach(function(x){ if(meta(x.n).g!==g || x.s<=SERIE_MIN || primo(s,x)) return;
        var k=(meta(x.n).t==="iso"?0:1)*10+x.s*-1; if(!best || k<best.k) best={s:s,x:x,k:k}; }); });
      if(!best) break;
      best.x.s--; aggiungiTot(tot, best.x, -1); best.s.cambi.push({n:best.x.n, tipo:"meno", perche:g+" già sopra "+TGT[g][1]});
    }
  });
  /* 2 · il tempo: via le serie che valgono meno per secondo risparmiato */
  ss.forEach(function(s){
    var guard=80;
    while(minutiSeduta(s.lista)>s.T*TOLL && guard--){
      var best=null;
      s.lista.forEach(function(x, i){
        if(x.s<=0) return;
        var p=(i===0);
        if(x.s>SERIE_MIN){ var r=valoreTogli(x, tot, p)/secSerie(x); if(!best || r<best.r) best={x:x, r:r, tutto:false}; }
        else if(!p && s.lista.filter(function(y){ return y.s>0; }).length>2){
          var r2=valoreTogli(x, tot, p)*x.s/(x.s*secSerie(x)+CAMBIO_S); if(!best || r2<best.r) best={x:x, r:r2, tutto:true}; }
      });
      if(!best) break;
      if(best.tutto){ aggiungiTot(tot, best.x, -best.x.s); best.x.s=0; s.cambi.push({n:best.x.n, tipo:"via", perche:"per stare in "+s.T+"′"}); }
      else { best.x.s--; aggiungiTot(tot, best.x, -1); s.cambi.push({n:best.x.n, tipo:"meno", perche:"per stare in "+s.T+"′"}); }
    }
    s.lista=s.lista.filter(function(x){ return x.s>0; });
  });
  /* 3 · i buchi: serie o esercizi in piu' dove c'e' tempo e l'attrezzo giusto */
  if(pieno!==false){
    var guard=60;
    while(guard--){
      var buchi=Object.keys(TGT).filter(function(g){ return (tot[g]||0)<TGT[g][0]; });
      if(!buchi.length) break;
      var best=null;
      ss.forEach(function(s, si){
        var cs=contributi(s.lista), libero=s.T*TOLL-minutiSeduta(s.lista);
        var vicino=function(g){ return ss.some(function(o, oi){ return oi!==si && Math.abs(s2d(o.data)-s2d(s.data))<=86400000 && (contributi(o.lista)[g]||0)>=4; }); };
        buchi.forEach(function(g){
          if((cs[g]||0)+1>CAP_SEDUTA) return;
          var fatt=vicino(g)? 0.6 : 1;
          /* una serie in piu' su un esercizio del gruppo che c'e' gia' */
          s.lista.forEach(function(x){
            if(meta(x.n).g!==g || x.s>=Math.min(SERIE_MAX, (x.sPiano||3)+2)) return;
            var sec=secSerie(x); if(sec/60>libero) return;
            var gain=0, t2=Object.assign({}, tot); aggiungiTot(t2, x, 1);
            Object.keys(TGT).forEach(function(k){ var d0=Math.max(0, TGT[k][0]-(tot[k]||0)), d1=Math.max(0, TGT[k][0]-(t2[k]||0)); gain+=(d0-d1)*3; if((t2[k]||0)>TGT[k][1]) gain-=1; });
            var r=gain*fatt/sec; if(gain>0 && (!best || r>best.r)) best={s:s, x:x, r:r, g:g};
          });
          /* oppure un esercizio nuovo, due serie */
          var lista=((RIEMPI[g]||{})[s.l])||[];
          for(var j=0;j<lista.length;j++){
            var n=lista[j]; if(s.lista.some(function(x){ return x.n===n; })) continue;
            if(!EX[n] || esclusoGen(n, s.data)) continue;
            var dnew=Object.assign(defPerNome(n), {s:2, agg:true, perG:g}); dnew.sPiano=defPerNome(n).s||3;
            var sec2=2*secSerie(dnew)+CAMBIO_S; if(sec2/60>libero) continue;
            if((cs[g]||0)+2>CAP_SEDUTA) continue;
            var t3=Object.assign({}, tot), gain2=0; aggiungiTot(t3, dnew, 2);
            Object.keys(TGT).forEach(function(k){ var d0=Math.max(0, TGT[k][0]-(tot[k]||0)), d1=Math.max(0, TGT[k][0]-(t3[k]||0)); gain2+=(d0-d1)*3; if((t3[k]||0)>TGT[k][1]) gain2-=1; });
            var r3=gain2*fatt/sec2*0.92; if(gain2>0 && (!best || r3>best.r)) best={s:s, nuovo:dnew, r:r3, g:g};
            break;
          }
        });
      });
      if(!best) break;
      if(best.nuovo){ best.s.lista.push(best.nuovo); aggiungiTot(tot, best.nuovo, 2); best.s.cambi.push({n:best.nuovo.n, tipo:"nuovo", perche:"per "+best.g}); }
      else { best.x.s++; aggiungiTot(tot, best.x, 1); best.s.cambi.push({n:best.x.n, tipo:"piu", perche:"per "+best.g}); }
    }
    /* 4 · se il tempo e' finito ma un gruppo resta sotto: si scambia una serie di un gruppo
       gia' nel range con una del gruppo che manca, quando conviene davvero.
       5.3 (proposta 53): solo nell'ultima seduta della settimana (prima ci sono altri giorni
       per recuperare), mai da un multiarticolare e solo da un gruppo che resta almeno
       SCAMBIO_MARGINE serie sopra il minimo. Eccezione: se il gruppo che manca e' sotto il
       mantenimento (settimana rotta), il donatore puo' scendere fino al suo minimo, finche'
       quel gruppo non arriva al mantenimento */
    var giri=30, ultima=ss.length? ss[ss.length-1] : null;
    while(giri-- && ultima){
      var buchi2=Object.keys(TGT).filter(function(g){ return (tot[g]||0)<TGT[g][0]-0.01; });
      if(!buchi2.length) break;
      var sc=null;
      [ultima].forEach(function(s){
        var vivi=s.lista.filter(function(x){ return x.s>0; });
        vivi.forEach(function(rx, ri){
          var gx=meta(rx.n).g; if(buchi2.indexOf(gx)>=0 || meta(rx.n).t==="comp") return;
          var tutto=rx.s<=SERIE_MIN; if(tutto && (s.lista.indexOf(rx)===0 || vivi.length<=3)) return;
          var k=tutto? rx.s : 1, loss=valoreTogli(rx, tot, s.lista.indexOf(rx)===0)*k;
          var resta=TGT[gx]? (tot[gx]||0)-k-TGT[gx][0] : 99;
          if(resta<-0.01) return;
          var t0=Object.assign({}, tot); aggiungiTot(t0, rx, -k);
          var prova=s.lista.map(function(x){ return x===rx? Object.assign({}, x, {s:x.s-k}) : x; });
          var cs=contributi(prova), libero=s.T*TOLL-minutiSeduta(prova);
          buchi2.forEach(function(g){
            var rotto=(tot[g]||0)<minMant(g)-0.01;
            if(resta<(rotto? 0 : SCAMBIO_MARGINE)-0.01) return;
            if((cs[g]||0)+1>CAP_SEDUTA) return;
            var opz=[];
            prova.forEach(function(x){ if(x.s>0 && meta(x.n).g===g && x.s<Math.min(SERIE_MAX,(x.sPiano||3)+2)) opz.push({x:x, k:1, sec:secSerie(x)}); });
            if(!opz.length){ var nn=(((RIEMPI[g]||{})[s.l])||[]).filter(function(n){ return EX[n] && !esclusoGen(n, s.data) && !prova.some(function(x){ return x.n===n && x.s>0; }); })[0];
              if(nn){ var dn=Object.assign(defPerNome(nn), {s:2, agg:true, perG:g}); dn.sPiano=defPerNome(nn).s||3; opz.push({nuovo:dn, k:2, sec:2*secSerie(dn)+CAMBIO_S}); } }
            opz.forEach(function(a){
              if(a.sec/60>libero) return;
              var t1=Object.assign({}, t0), gain=0; aggiungiTot(t1, a.x||a.nuovo, a.k);
              Object.keys(TGT).forEach(function(q){ gain+=(Math.max(0,TGT[q][0]-(t0[q]||0))-Math.max(0,TGT[q][0]-(t1[q]||0)))*3; });
              var net=gain-loss; if(net>0.8 && (!sc || net>sc.net)) sc={s:s, rx:rx, k:k, a:a, net:net, g:g};
            });
          });
        });
      });
      if(!sc) break;
      sc.rx.s-=sc.k; aggiungiTot(tot, sc.rx, -sc.k);
      sc.s.cambi.push({n:sc.rx.n, tipo:sc.rx.s>0?"meno":"via", perche:"per fare spazio a "+sc.g});
      if(sc.a.nuovo){ sc.s.lista.push(sc.a.nuovo); aggiungiTot(tot, sc.a.nuovo, 2); sc.s.cambi.push({n:sc.a.nuovo.n, tipo:"nuovo", perche:"per "+sc.g}); }
      else { sc.a.x.s++; aggiungiTot(tot, sc.a.x, 1); sc.s.cambi.push({n:sc.a.x.n, tipo:"piu", perche:"per "+sc.g}); }
      sc.s.lista=sc.s.lista.filter(function(x){ return x.s>0; });
    }
    /* 5 · se un gruppo e' ancora sotto, l'ultima seduta prova lo scambio da piu' donatori
       (per un esercizio nuovo servono 2 serie: una sola tolta non basta). Stesse regole di
       accorciaBil: niente multiarticolari, niente primo esercizio, margine ai donatori */
    var sotto=function(t){ return Object.keys(TGT).filter(function(g){ return (t[g]||0)<TGT[g][0]-0.01; }); };
    var buco=function(t){ return Object.keys(TGT).reduce(function(a,g){ return a+Math.max(0, TGT[g][0]-(t[g]||0)); }, 0); };
    if(ultima && sotto(tot).length){
      var altre=Object.assign({}, tot), cu=contributi(ultima.lista);
      Object.keys(cu).forEach(function(g){ altre[g]=(altre[g]||0)-cu[g]; });
      var rb=accorciaBil(ultima.lista, {T:ultima.T, fatte:altre, ultima:true, luogo:ultima.l, data:ultima.data, margine:SCAMBIO_MARGINE});
      var nuovi=sotto(rb.tot).filter(function(g){ return sotto(tot).indexOf(g)<0; });
      if(!nuovi.length && buco(rb.tot)<buco(tot)-0.99){
        rb.cambi.forEach(function(c){ ultima.cambi.push({n:c.n, tipo:c.tipo, perche:c.tipo==="nuovo"||c.tipo==="piu"? "per "+(c.g||meta(c.n).g) : "per fare spazio"}); });
        ultima.lista=rb.lista;
        Object.keys(rb.tot).forEach(function(g){ tot[g]=rb.tot[g]; });
      }
    }
  }
  return tot;
}

/* ---------- 5.3 · accorciare una seduta guardando la settimana (proposta 52) ----------
   Serve a ridurre la fatica: meno serie e meno minuti, carichi uguali. Una seduta ha
   pochi esercizi, quindi si provano tutte le combinazioni e si tiene quella che lascia
   meno buchi nella settimana (serie gia' fatte + sedute che restano + questa), con paletti:
   - il primo esercizio e i multiarticolari (comp) restano interi: non si toccano;
   - complementari, isolamenti e core scendono fino a 2 serie o escono (ne restano almeno 3);
   - tempo entro o.T (con la tolleranza TOLL) e serie totali entro il tetto o.cap.
   Se e' l'ultima seduta della settimana, un gruppo che resterebbe sotto il minimo puo'
   prendere una serie in piu' su un suo esercizio o un esercizio nuovo da 2-3 serie
   (RIEMPI, con l'attrezzo del luogo). Con o.margine (lo scambio della proposta 53) chi
   cede serie a un altro gruppo deve restare almeno o.margine serie sopra il minimo,
   oppure al minimo se il gruppo che riceve e' sotto il mantenimento.
   A parita' di buchi vince la seduta piu' vicina al piano (si tolgono prima gli isolamenti).
   o: {T, cap, fatte, ultima, luogo, margine}. Ritorna {lista, cambi, min, serie, tot}. */
function accorciaBil(lista0, o){
  o=o||{};
  var base=(lista0||[]).filter(function(x){ return (x.s||0)>0; })
    .map(function(x){ return Object.assign({}, x, {s:x.s, sPiano:x.sPiano||x.s||3}); });
  var lim=(o.T||TEMPO_STD)*TOLL, cap=o.cap!=null? o.cap : Infinity, fatte=o.fatte||{};
  var comp=function(x){ return meta(x.n).t==="comp"; };
  var tot0=Object.assign({}, fatte); base.forEach(function(x){ aggiungiTot(tot0, x, x.s); });
  var sottoG=Object.keys(TGT).filter(function(g){ return (tot0[g]||0)<TGT[g][0]-0.01; });
  /* le scelte per ogni esercizio */
  var piu=function(x){ return o.ultima && sottoG.indexOf(meta(x.n).g)>=0 && x.s<Math.min(SERIE_MAX, x.sPiano+1); };
  var cand=base.map(function(x, i){
    if(i===0 || comp(x)) return [x.s];
    var v=[0]; for(var k=SERIE_MIN;k<=x.s;k++) v.push(k);
    if(piu(x)) v.push(x.s+1);
    return v;
  });
  var nuovi=[];
  if(o.ultima) sottoG.forEach(function(g){
    var nn=(((RIEMPI[g]||{})[o.luogo||"casa"])||[]).filter(function(n){ return EX[n] && !esclusoGen(n, o.data) && !base.some(function(x){ return x.n===n; }); })[0];
    if(!nn) return;
    var dn=Object.assign(defPerNome(nn), {s:0, agg:true, perG:g}); dn.sPiano=defPerNome(nn).s||3;
    nuovi.push(dn); cand.push([0, 2, 3]);
  });
  var tutti=base.concat(nuovi), n=tutti.length;
  /* troppe combinazioni: si tengono solo 0, 2 e il valore del piano */
  var conta=cand.reduce(function(a,v){ return a*v.length; }, 1);
  if(conta>20000) cand=cand.map(function(v, i){ if(v.length<=3) return v; var s0=tutti[i].s;
    return v.filter(function(k){ return k===0 || k===SERIE_MIN || k===s0; }); });
  var sec=tutti.map(function(x){ return secSerie(x); });
  var gr=tutti.map(function(x){ var c={}; aggiungiTot(c, x, 1); return c; });
  var s0=tutti.map(function(x){ return x.s||0; });
  var ricevePrima={}; Object.keys(TGT).forEach(function(g){ ricevePrima[g]=(tot0[g]||0)<minMant(g)-0.01; });
  var vivoMin=Math.min(3, base.length);
  var best=null, corto=null, scelta=new Array(n);
  function valuta(){
    var vivi=0, serie=0, secTot=0;
    for(var i=0;i<n;i++){ if(scelta[i]>0){ vivi++; serie+=scelta[i]; secTot+=scelta[i]*sec[i]+CAMBIO_S; } }
    if(vivi<vivoMin || serie>cap) return;
    /* se niente sta nel tempo, si tiene la combinazione piu' corta */
    if(RISC_MIN+secTot/60>lim+1e-9){ if(!best && (!corto || secTot<corto.sec)) corto={sec:secTot, s:scelta.slice()}; return; }
    var tot=Object.assign({}, fatte);
    for(i=0;i<n;i++) if(scelta[i]>0) Object.keys(gr[i]).forEach(function(g){ tot[g]=(tot[g]||0)+gr[i][g]*scelta[i]; });
    /* lo scambio: chi riceve e chi cede */
    if(o.margine!=null){
      var riceve=[], rotto=false;
      for(i=0;i<n;i++) if(scelta[i]>s0[i]){ var gi=meta(tutti[i].n).g; riceve.push(gi); if(ricevePrima[gi]) rotto=true; }
      if(riceve.length){
        var m=rotto? 0 : o.margine;
        /* 5.9: un gruppo che riceve e cede insieme conta per il saldo: se alla fine scende
           (via 5 serie, dentro 2) e' un donatore come gli altri */
        for(i=0;i<n;i++) if(scelta[i]<s0[i]){ var gx=meta(tutti[i].n).g;
          if(TGT[gx] && (tot[gx]||0)<TGT[gx][0]+m-0.01 && (riceve.indexOf(gx)<0 || (tot[gx]||0)<(tot0[gx]||0)-0.01)) return; }
      }
    }
    var P=0;
    Object.keys(TGT).forEach(function(g){ var t=tot[g]||0, r=TGT[g];
      P+=3*Math.max(0, r[0]-t)+3*Math.max(0, minMant(g)-t)+Math.max(0, t-r[1]); });
    for(i=0;i<n;i++){ var d=scelta[i]-s0[i], t2=meta(tutti[i].n).t;
      if(d<0) P+=-d*(t2==="compl"? 0.08 : 0.05);
      if(d>0) P+=d*0.05+(s0[i]===0? 0.3 : 0); }
    if(!best || P<best.P-1e-9) best={P:P, s:scelta.slice(), tot:tot};
  }
  (function giro(i){
    if(i===n){ valuta(); return; }
    for(var k=0;k<cand[i].length;k++){ scelta[i]=cand[i][k]; giro(i+1); }
  })(0);
  var pick=best || corto, lista;
  if(pick) lista=tutti.map(function(x, i){ return Object.assign({}, x, {s:pick.s[i]}); });
  else lista=base;   /* nemmeno il tetto delle serie si rispetta tenendo i multiarticolari: resta il piano */
  var out=lista.filter(function(x){ return x.s>0; });
  var tot=Object.assign({}, fatte); out.forEach(function(x){ aggiungiTot(tot, x, x.s); });
  var cambi=[];
  (lista0||[]).forEach(function(x){ var y=out.filter(function(z){ return z.n===x.n; })[0], a=x.s||0;
    if(!a) return;
    if(!y) cambi.push({n:x.n, tipo:"via", da:a, a:0});
    else if(y.s!==a) cambi.push({n:x.n, tipo:y.s<a? "meno" : "piu", da:a, a:y.s}); });
  out.forEach(function(y){ if(!(lista0||[]).some(function(x){ return x.n===y.n && (x.s||0)>0; })) cambi.push({n:y.n, tipo:"nuovo", da:0, a:y.s, g:y.perG}); });
  return {lista:out, cambi:cambi, min:Math.round(minutiSeduta(out)), serie:out.reduce(function(a,x){ return a+x.s; }, 0), tot:tot};
}
/* una riga leggibile dei cambi di accorciaBil */
function accorciaTesto(cambi){
  return (cambi||[]).map(function(c){ return c.tipo==="via"? "senza "+c.n : c.tipo==="nuovo"? "+ "+c.a+"× "+c.n : c.n+" "+c.da+"→"+c.a; }).join(" · ");
}

/* ---------- il punteggio di una settimana: piu' basso e' meglio ---------- */
function punteggio(ss, tot, o){
  var p=0, nota={};
  Object.keys(TGT).forEach(function(g){ var t=tot[g]||0, r=TGT[g];
    if(t<r[0]) p+=(r[0]-t)*3; if(t>r[1]) p+=(t-r[1]);
    if(t<minMant(g)-0.01) p+=(minMant(g)-t)*6; });
  ss.forEach(function(s){ var m=minutiSeduta(s.lista); if(m>s.T*TOLL) p+=(m-s.T*TOLL)*2;
    s.lista.forEach(function(x){ if(s.l==="casa" && meta(x.n).t==="comp") p-=0.02*x.s; }); });
  /* giorni attaccati: meglio distanziare, soprattutto se lavorano gli stessi gruppi */
  var giorni=ss.map(function(s){ return {t:s2d(s.data).getTime(), c:contributi(s.lista)}; });
  (o.ieri||[]).forEach(function(x){ giorni.push(x); });
  giorni.sort(function(a,b){ return a.t-b.t; });
  for(var i=1;i<giorni.length;i++){
    if(Math.round((giorni[i].t-giorni[i-1].t)/86400000)!==1) continue;
    p+=0.4;
    Object.keys(TGT).forEach(function(g){ var a=giorni[i].c[g]||0, b=giorni[i-1].c[g]||0; p+=Math.min(a,b)*(g==="Gambe"?0.12:0.05); });
    if(i>=2 && Math.round((giorni[i-1].t-giorni[i-2].t)/86400000)===1) p+=0.6;
  }
  /* restare vicini al piano che c'e' gia' */
  (o.pref||[]).forEach(function(e){ var s=ss.filter(function(x){ return x.d===e.d; })[0]; if(s && s.data!==e.data) p+=1.5; if(!s) p+=1; });
  /* a parita', l'ordine naturale A B C D */
  var gs=o.giorni||giorniSettimana(o.w), ord=ss.map(function(s){ return gs.indexOf(s.d); });
  for(var a=0;a<ord.length;a++) for(var b=a+1;b<ord.length;b++) if(ord[a]>ord[b]) p+=0.03;
  void nota;
  return p;
}

/* ---------- la settimana: giorni, tempi, sedute ---------- */
function tempoGiorno(w, data){
  var v=((S.tempo||{})[w]||{})[data]; if(v) return +v;
  var e=((pianoSett(w)||{}).sedute||[]).filter(function(x){ return x.data===data && x.t; })[0];
  return e? +e.t : TEMPO_STD;
}
function modDefault(posto){ return (POSTO_MOD[posto]||["casa"])[0]; }
function modOk(posto, l){ return (POSTO_MOD[posto]||[]).indexOf(l)>=0; }
function combinazioni(arr, k){
  var out=[]; (function rec(i, acc){ if(acc.length===k){ out.push(acc.slice()); return; } for(var j=i;j<arr.length;j++){ acc.push(arr[j]); rec(j+1, acc); acc.pop(); } })(0, []);
  return out;
}
function permutazioni(arr){
  if(arr.length<=1) return [arr.slice()];
  var out=[]; arr.forEach(function(x,i){ permutazioni(arr.slice(0,i).concat(arr.slice(i+1))).forEach(function(p){ out.push([x].concat(p)); }); });
  return out;
}
/* o: {dispo:{data:posto}, tempo:{data:min}, fissa:{d:data}, forza:{data:l}, fisse:[{data,d,l}], pref:[{data,d}], extra:{gruppo:serie}} */
function generaSettimana(w, o){
  o=o||{};
  var esclPrima=_ESCL; _ESCL=o.escludi||null;
  try{ return generaSettimana_(w, o); } finally { _ESCL=esclPrima; }
}
function generaSettimana_(w, o){
  var dispo=o.dispo||{}, tempo=o.tempo||{}, fissa=o.fissa||{}, forza=o.forza||{};
  var posto=function(d){ return dispo[d] || dispoGiorno(w, d); };
  var tmin=function(d){ return +tempo[d] || tempoGiorno(w, d); };
  var ls=S.log.filter(function(r){ return r.w===w; }), fatte=serieGruppo(ls);
  /* 5.3: o.extra = serie che contano come gia' fatte (la seduta di oggi non ancora salvata) */
  if(o.extra) Object.keys(o.extra).forEach(function(g){ fatte[g]=(fatte[g]||0)+o.extra[g]; });
  /* 5.9: o.giorni = le sedute di una struttura scelta ma non ancora salvata (2-3 total body o A-D) */
  var mancano=(o.giorni||giorniSettimana(w)).filter(function(d){ return !sedutaCoperta(w, d); });
  var dates=dateSettimana(w).filter(function(d){
    if(giorniFa(d)>0) return false;
    if(giorniFa(d)===0 && S.sess.some(function(s){ return s.date===d && !isRest(s); })) return false;
    return posto(d)!=="no";
  });
  /* i giorni allenati appena prima, per non attaccare due sedute uguali */
  var ieri=[];
  S.sess.filter(function(s){ return !isRest(s) && giorniFa(s.date)>0 && giorniFa(s.date)<=2; }).forEach(function(s){
    ieri.push({t:s2d(s.date).getTime(), c:serieGruppo(S.log.filter(function(r){ return r.date===s.date; }))}); });
  var out={w:w, sedute:[], fatte:fatte, mancano:mancano, dates:dates, fuori:[], tot:Object.assign({}, fatte), punti:0};
  if(!mancano.length) return out;
  var crea=function(ass){
    return ass.map(function(a){
      var ps=posto(a.data), l=a.l || (forza[a.data] && modOk(ps, forza[a.data]) ? forza[a.data] : modDefault(ps));
      if(ps==="no") l=a.l||"casa";
      return {data:a.data, d:a.d, l:l, T:tmin(a.data), lista:riposoLista(sedutaBase(a.d, l), a.data).filter(function(x){ return !esclusoGen(x.n, a.data); })};
    }).sort(function(x,y){ return s2d(x.data)-s2d(y.data); });
  };
  var candidati=[];
  if(o.fisse){ candidati.push(o.fisse.filter(function(e){ return PLAN[e.d] && mancano.indexOf(e.d)>=0; }).map(function(e){ return {data:e.data, d:e.d, l:e.l}; })); }
  else if(dates.length){
    var n=Math.min(mancano.length, dates.length), fis=Object.keys(fissa).filter(function(d){ return mancano.indexOf(d)>=0 && dates.indexOf(fissa[d])>=0; });
    var gruppi=n<mancano.length ? combinazioni(mancano, n).filter(function(c){ return fis.every(function(d){ return c.indexOf(d)>=0; }); }) : [mancano];
    combinazioni(dates, n).forEach(function(dd){
      gruppi.forEach(function(gr){
        permutazioni(gr).forEach(function(pm){
          for(var i=0;i<pm.length;i++){ if(fissa[pm[i]] && fis.indexOf(pm[i])>=0 && fissa[pm[i]]!==dd[i]) return; }
          candidati.push(pm.map(function(d,i){ return {data:dd[i], d:d}; }));
        });
      });
    });
  }
  if(!candidati.length){ out.fuori=mancano.slice(); return out; }
  var opz={w:w, ieri:ieri, pref:o.pref||[], giorni:o.giorni||null};
  /* primo giro veloce (solo tempo), poi il giro completo sui migliori */
  var veloci=candidati.map(function(c){ var ss=crea(c), t=adatta(ss, fatte, false); return {c:c, p:punteggio(ss, t, opz)}; })
    .sort(function(a,b){ return a.p-b.p; }).slice(0, 14);
  var best=null;
  veloci.forEach(function(v){ var ss=crea(v.c), t=adatta(ss, fatte, true), p=punteggio(ss, t, opz); if(!best || p<best.p-1e-9) best={ss:ss, t:t, p:p}; });
  var usati=best.ss.map(function(s){ return s.d; });
  out.fuori=mancano.filter(function(d){ return usati.indexOf(d)<0; });
  out.tot=best.t; out.punti=best.p;
  out.sedute=best.ss.map(function(s){
    var pe=(o.pref||[]).filter(function(e){ return e.d===s.d && e.data===s.data && e.ora; })[0];
    var dl=deltaDa(s.d, s.l, s.lista, s.data);
    return {data:s.data, d:s.d, l:s.l, t:s.T, ora:pe? pe.ora : oraProposta(s.data), agg:dl.agg, ser:dl.ser, via:dl.via,
      min:Math.round(minutiSeduta(s.lista)), cambi:s.cambi};
  });
  return out;
}
/* bilancio dal risultato: stessa forma di bilancio() */
function bilancioDa(g){
  var o={}, buchi=[];
  Object.keys(TGT).forEach(function(k){ var f=g.fatte[k]||0, t=g.tot[k]||0, r=TGT[k], st=t<r[0]-0.01? "sotto" : t>r[1]+0.01? "sopra" : "ok";
    o[k]={fatte:f, prev:Math.max(0,t-f), tot:t, min:r[0], max:r[1], stato:st}; if(st==="sotto") buchi.push(k); });
  return {gruppi:o, buchi:buchi, w:g.w};
}
/* una riga leggibile delle modifiche di una seduta */
function cambiTesto(e){
  var p=[]; e=vocePulita(e);
  (e.agg||[]).forEach(function(a){ p.push("+ "+a.s+"× "+a.n+(a.g?" ("+a.g+")":"")); });
  var base=sedutaBase(e.d, e.l);
  Object.keys(e.ser||{}).forEach(function(n){ var b=base.filter(function(x){ return x.n===n; })[0]; if(!b) return;
    var d=e.ser[n]-b.s; p.push((d>0?"+":"−")+Math.abs(d)+" serie "+n); });
  (e.via||[]).forEach(function(n){ p.push("senza "+n); });
  return p;
}

/* ---------- la seduta di oggi: quella adattata, se c'e' nel piano ---------- */
function voceDelPiano(day){
  var w=weekOf(today()), sed=seduteDelPiano(w).filter(function(e){ return e.d===day && (e.stato==="oggi"||e.stato==="futura"||e.stato==="saltata"); });
  return sed.filter(function(e){ return e.data===today(); })[0] || sed[0] || null;
}
function listaPerOggi(day, luogo){
  var e=voceDelPiano(day);
  if(!e || (!e.agg && !e.ser && !e.via)){
    /* 5.20: se una zona a riposo toglie esercizi, il tempo libero va al resto del corpo */
    var tutti=eserciziPer(day, luogo), liberi=riposoLista(tutti, today());
    if(liberi.length===tutti.length || !PLAN[day] || sedutaCoperta(weekOf(today()), day)) return liberi;
    e=e||{l:luogo, t:0};
  }
  else if(e.l===luogo) return listaSeduta(Object.assign({}, e, {data:today()}));
  /* luogo cambiato oggi: si riadatta questa seduta al nuovo attrezzo, stesso tempo */
  var w=weekOf(today()), fis=seduteDelPiano(w).filter(function(x){ return x.stato==="oggi"||x.stato==="futura"; })
    .map(function(x){ return {data:x.d===day? today() : x.data, d:x.d, l:x.d===day? luogo : x.l}; });
  if(!fis.some(function(x){ return x.d===day; })) fis.push({data:today(), d:day, l:luogo});
  var tm={}; tm[today()]=e.t||TEMPO_STD;
  var gg=giorniSettimana(w); if(gg.indexOf(day)<0) gg=gg.concat([day]);   /* anche una seduta che il riposo ha tolto dal calendario */
  var g=generaSettimana(w, {fisse:fis, tempo:tm, giorni:gg}), s=g.sedute.filter(function(x){ return x.d===day; })[0];
  return s? listaSeduta(s) : riposoLista(eserciziPer(day, luogo), today());
}
