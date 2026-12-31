/* ============================================================
   5.9 · LA STRUTTURA DELLA SETTIMANA E LE SEDUTE TOTAL BODY
   Decisione di Filippo del 10/12/2026: la settimana parte da quante
   sedute di forza riesci a fare e da quanto tempo hai; l'app configura
   le sedute e poi, se cambia qualcosa, adatta il resto a quello che
   e' stato fatto. Con 4 sedute restano A-D. Con 2 o 3 le sedute sono
   total body: gli STESSI esercizi di A-D (con le modifiche del coach e
   della revisione), ridistribuiti in 2 o 3 sedute in modo che ogni
   gruppo sia diviso fra le sedute. Gli esercizi non cambiano: carichi,
   progressioni e blocchi di 4-6 settimane continuano.
   Fonti: a parita' di serie a settimana la frequenza conta poco
   (meta-analisi di 25 studi, 2019, PMID 30558493); allenare ogni muscolo
   almeno 2 volte a settimana resta la scelta prudente (Schoenfeld 2016,
   PMID 27102172), e con 2-3 sedute solo il total body la garantisce.
   Variare gli esercizi in modo sistematico, non a caso (Kassiano 2022).
   ============================================================ */
var TB_TIPI={comp:0, compl:0, iso:1, core:2};
/* le chiavi: 2A-2B per due sedute, 3A-3C per tre. Cominciano con una cifra: il coach
   non puo' usarle per una seduta nuova (sedKeyOk vuole una lettera) */
var TB_CHIAVI={2:["2A","2B"], 3:["3A","3B","3C"], 5:["5A","5B","5C","5D","5E"], 6:["6A","6B","6C","6D","6E","6F"]};
/* le sedute di casa del piano, come giorniBase ma sul piano in costruzione */
function tbSorgenti(P){
  var g=Object.keys(P).filter(function(d){ var p=P[d]; return !/^[TE]\d/.test(d) && !p.via && !p.extra && !p.jolly && !p.tb && (p.ex||[]).length; });
  g.sort(function(a,b){ return a.length-b.length || (a<b? -1 : a>b? 1 : 0); });
  return g;
}
/* distribuisce gli esercizi di A-D in n sedute: prima i multiarticolari, ognuno nella seduta
   che ha meno serie di quel gruppo (a parita', meno serie in tutto); mai lo stesso esercizio
   due volte nella stessa seduta: se non c'e' posto, le serie si sommano (al massimo 5) */
/* lo stesso movimento con un altro nome: «Rematore manubri» e «Rematore manubri (volume)» */
function tbFamiglia(n){ return String(n).replace(/ \(volume\)$/, "").replace(/ manubri[o]?$/, ""); }
function tbDistribuisci(P, n){
  var src=tbSorgenti(P), voci=[], k=0;
  src.forEach(function(d, si){ (P[d].ex||[]).forEach(function(x, i){ if(gruppoFermo(meta(x.n).g)) return;   /* a riposo: niente serie da ridistribuire */
    voci.push({x:x, da:d, ord:si*100+i, k:k++}); }); });
  var rango=function(v){ var t=TB_TIPI[meta(v.x.n).t]; return t==null? 1 : t; };
  var coda=voci.slice().sort(function(a, b){ return (rango(a)-rango(b)) || ((b.x.s||3)-(a.x.s||3)) || (a.ord-b.ord); });
  var sed=[]; for(var i=0;i<n;i++) sed.push({ex:[], gr:{}, tot:0});
  coda.forEach(function(v){
    var g=meta(v.x.n).g, s=v.x.s||3, fam=tbFamiglia(v.x.n);
    var libere=sed.filter(function(q){ return !q.ex.some(function(e){ return tbFamiglia(e.x.n)===fam; }); });
    if(!libere.length){
      /* nessuna seduta senza questo movimento: se c'e' lo stesso esercizio le serie si sommano,
         altrimenti va dove ci sono meno serie */
      var stesse=sed.filter(function(q){ return q.ex.some(function(e){ return e.x.n===v.x.n; }); });
      if(stesse.length){
        var q0=stesse.sort(function(a, b){ return a.tot-b.tot; })[0], e0=q0.ex.filter(function(e){ return e.x.n===v.x.n; })[0];
        var piu=Math.min(5, (e0.x.s||3)+s)-(e0.x.s||3); e0.x.s=(e0.x.s||3)+piu; q0.gr[g]=(q0.gr[g]||0)+piu; q0.tot+=piu; return;
      }
      libere=sed.slice();
    }
    libere.sort(function(a, b){ return ((a.gr[g]||0)-(b.gr[g]||0)) || (a.tot-b.tot); });
    var q=libere[0];
    q.ex.push({x:Object.assign({}, v.x), da:v.da, ord:v.ord, r:rango(v)}); q.gr[g]=(q.gr[g]||0)+s; q.tot+=s;
  });
  /* ordine nella seduta: multiarticolari e complementari nell'ordine del piano (l'hip thrust
     resta prima dell'RDL), poi isolamento, poi core */
  return sed.map(function(q){ return q.ex.sort(function(a, b){ return (a.r-b.r) || (a.ord-b.ord); }); });
}
function tbAggiungi(P){
  Object.keys(TB_CHIAVI).map(Number).forEach(function(n){
    var parti=tbDistribuisci(P, n);
    TB_CHIAVI[n].forEach(function(key, i){
      if(!parti[i].length) return;
      var ex=parti[i].map(function(e){ return Object.assign(e.x, {da:e.da}); });
      var da=[]; ex.forEach(function(x){ if(da.indexOf(x.da)<0) da.push(x.da); });
      var kg=ex.filter(function(x){ return x.L && !x.b; }).map(function(x){ return x.L; });
      P[key]={name:"Total body · "+(i+1)+" di "+n, sede:"Casa", dischi:kg.length? kg.join(" › ") : "solo bande", min:60, tb:n, da:da, ex:ex};
    });
  });
}
function tbChiave(d){ return !!(PLAN && PLAN[d] && PLAN[d].tb); }

/* ---------- la struttura della settimana ---------- */
/* S.struttura[w] = 2 o 3 (total body); senza valore la settimana usa le sedute del piano */
function strutturaDi(w){ var v=+((S.struttura||{})[w]); return TB_CHIAVI[v]? v : 0; }
function sedutePerStruttura(w){ var n=strutturaDi(w); return n? TB_CHIAVI[n].filter(function(d){ return PLAN && PLAN[d]; }) : null; }
function strutturaImposta(w, n){
  S.struttura=S.struttura||{};
  if(TB_CHIAVI[n]) S.struttura[w]=n; else delete S.struttura[w];
  cfgTocca("settimane");
}
/* quante sedute di forza fai di solito: la moda delle ultime 8 settimane chiuse (4 se mancano dati) */
function seduteSolite(){
  var wNow=weekOf(today()), cont={};
  for(var w=wNow-8; w<wNow; w++){ var n=S.sess.filter(function(s){ return s.w===w && !isRest(s); }).length; if(n) cont[n]=(cont[n]||0)+1; }
  var best=0, nb=0; Object.keys(cont).forEach(function(k){ if(cont[k]>nb || (cont[k]===nb && +k>best)){ best=+k; nb=cont[k]; } });
  return best? Math.max(2, Math.min(giorniBase().length, best)) : giorniBase().length;
}
/* i minuti di solito: la mediana delle sedute delle ultime 8 settimane, arrotondata ai tempi dell'app */
function minutiSoliti(){
  var wNow=weekOf(today()), m=S.sess.filter(function(s){ return s.w>=wNow-8 && s.w<wNow && !isRest(s) && +s.min>0; }).map(function(s){ return +s.min; }).sort(function(a,b){ return a-b; });
  return m.length? tempoVicino(m[Math.floor(m.length/2)]) : TEMPO_STD;
}

/* ---------- pianificare la settimana: quante sedute, quanti minuti ----------
   Nella scheda «Adatta la settimana», prima della prima seduta della settimana: scegli 2, 3
   o 4 sedute e i minuti; l'app propone i giorni (i piu' distanziati fra quelli liberi, poi
   quelli in cui ti alleni di solito), costruisce le sedute e mostra il bilancio dei 7 gruppi.
   Se la settimana non arriva al minimo, dice con quanti minuti ci arriverebbe. Dopo la prima
   seduta la struttura resta quella: la settimana si adatta a quello che hai fatto. */
var STRUT_MIN=[30, 45, 60, 75, 90];
/* 5.21 · sedute corte: 5 o 6 da 30′ con piu' tempo nei giorni liberi (di base sabato e domenica).
   Con sei sedute resta sempre un giorno di riposo. */
var CORTE_T=30, CORTE_LIBERO=45, CORTE_GG=["sab","dom"];
function strutturaScelte(){ var n=giorniBase().length; return [2, 3].filter(function(k){ return k<n; }).concat([n], [5, 6].filter(function(k){ return k>n; })); }
function strutturaLibero(d){ return CORTE_GG.indexOf(ggDi(d))>=0; }
/* chi ha scelto le sedute corte la settimana prima riparte da li' */
function strutturaUltima(w){ var n=strutturaDi(w-1); return n>=5? n : 0; }
function strutturaChiavi(n){ return TB_CHIAVI[n]? TB_CHIAVI[n].filter(function(d){ return PLAN && PLAN[d]; }) : giorniBase(); }
function strutturaLibera(w){ return !picco(w) && !S.sess.some(function(s){ return s.w===w && !isRest(s); }); }
function strutturaGiorni(w, n, dispo){
  dispo=dispo||{};
  var cand=dateSettimana(w).filter(function(d){ return giorniFa(d)<=0 && !(giorniFa(d)===0 && S.sess.some(function(s){ return s.date===d && !isRest(s); })); });
  var k=Math.min(n, cand.length); if(!k) return [];
  var freq={}, wNow=weekOf(today());
  S.sess.forEach(function(s){ if(!isRest(s) && s.w>=wNow-8 && s.w<wNow){ var g=ggDi(s.date); freq[g]=(freq[g]||0)+1; } });
  var best=null;
  combinazioni(cand, k).forEach(function(c){
    var gap=7; for(var i=1;i<c.length;i++) gap=Math.min(gap, Math.round((s2d(c[i])-s2d(c[i-1]))/86400000));
    var lib=c.filter(function(d){ return (dispo[d]||"casa")!=="no"; }).length, fr=c.reduce(function(a, d){ return a+(freq[ggDi(d)]||0); }, 0);
    /* prima i giorni liberi, poi la distanza (oltre 3 giorni non serve), poi l'abitudine */
    var p=lib*1000+Math.min(gap, 3)*100+fr+(n>=5? c.filter(strutturaLibero).length*50 : 0);
    if(!best || p>best.p) best={c:c, p:p};
  });
  return best.c;
}
function pianoStrutturaApplica(n){
  if(n>=5 && (PS.n||0)<5) PS.tmin="misto"; else if(n<5 && PS.tmin==="misto") PS.tmin=minutiSoliti();
  PS.n=n;
  var giorni=strutturaGiorni(PS.w, n, PS.dispo0);
  dateSettimana(PS.w).forEach(function(d){
    if(giorniFa(d)>0) return;
    if(giorni.indexOf(d)>=0){ if(PS.dispo[d]==="no") PS.dispo[d]=(PS.dispo0[d] && PS.dispo0[d]!=="no")? PS.dispo0[d] : "casa"; if(PS.tmin) PS.tempo[d]=pianoTempo(PS.tmin, d); }
    else PS.dispo[d]="no";
  });
  PS.fissa={}; PS.forza={}; PS.pref=[];
}
function pianoStruttura(n){ pianoStrutturaApplica(n); pianoCalcola(); pianoSheet(); }
function pianoTempo(t, d){ return t==="misto"? (strutturaLibero(d)? CORTE_LIBERO : CORTE_T) : t; }
/* data: solo quel giorno (il consiglio per le sedute corte) */
function pianoMinuti(t, data){
  if(data){ PS.tempo[data]=t; pianoCalcola(); pianoSheet(); return; }
  PS.tmin=t;
  dateSettimana(PS.w).forEach(function(d){ if(giorniFa(d)<=0 && PS.dispo[d]!=="no") PS.tempo[d]=pianoTempo(t, d); });
  pianoCalcola(); pianoSheet();
}
/* la settimana non arriva al minimo: con quanti minuti ci arriverebbe (al massimo due prove) */
function pianoConsiglio(){
  if(!PS.n || !PS.sedute.length || statoPrevisto(PS.w, PS.sedute, bilancioDa(PS.g))==="piena") return null;
  /* sedute corte: basta allungarne una, prima nei giorni liberi */
  if(PS.n>=5){
    var ord=PS.sedute.slice().sort(function(a, b){ return (strutturaLibero(b.data)-strutturaLibero(a.data)) || (a.t-b.t); }), pv=[];
    [45, 60].forEach(function(t){ ord.slice(0, 2).forEach(function(e){ if(e.t<t) pv.push({t:t, data:e.data}); }); });
    for(var j=0;j<Math.min(3, pv.length);j++){
      var tc=Object.assign({}, PS.tempo); tc[pv[j].data]=pv[j].t;
      var gc=generaSettimana(PS.w, {dispo:PS.dispo, tempo:tc, forza:PS.forza, giorni:strutturaChiavi(PS.n)});
      if(gc.sedute.length && statoPrevisto(PS.w, gc.sedute, bilancioDa(gc))==="piena") return pv[j];
    }
    return null;
  }
  var t0=PS.tmin || Math.max.apply(null, PS.sedute.map(function(e){ return e.t||TEMPO_STD; }));
  var prove=STRUT_MIN.filter(function(t){ return t>t0; }).slice(0, 2);
  for(var i=0;i<prove.length;i++){
    var tm={}; Object.keys(PS.tempo).forEach(function(d){ tm[d]=PS.tempo[d]; });
    PS.sedute.forEach(function(e){ tm[e.data]=prove[i]; });
    var g=generaSettimana(PS.w, {dispo:PS.dispo, tempo:tm, forza:PS.forza, giorni:strutturaChiavi(PS.n)});
    if(g.sedute.length && statoPrevisto(PS.w, g.sedute, bilancioDa(g))==="piena") return {t:prove[i]};
  }
  return null;
}
function pianoStrutturaHtml(){
  if(!PS || !PS.n) return "";
  var N=giorniBase().length, tb=!!TB_CHIAVI[PS.n];
  var h='<div class="eyebrow mt12">Le sedute di questa settimana</div><div class="card flat mt4">'+
    '<div class="sm fw8">Quante sedute di forza riesci a fare?</div>'+
    '<div class="seg c'+strutturaScelte().length+' mt8">'+strutturaScelte().map(function(k){ return '<button class="'+(PS.n===k?"on":"")+'" data-a="pstrut" data-v="'+k+'"><b>'+k+'</b><span>'+(k===N? giorniBase().join("") : 'total body')+'</span></button>'; }).join("")+'</div>'+
    '<div class="xs mut mt4">'+(tb? 'Total body: gli esercizi di '+giorniBase().join(", ")+' divisi in '+PS.n+' sedute, ogni gruppo in più sedute. Carichi, progressioni e blocchi continuano.' : 'Le sedute '+giorniBase().join(", ")+' del piano.')+'</div>'+
    '<div class="sm fw8 mt12">Quanto tempo per seduta?</div>'+
    (PS.n>=5? '<button class="btn sm w100 mt8'+(PS.tmin==="misto"? " pri" : "")+'" data-a="pmin" data-v="misto">'+CORTE_T+'′, sabato e domenica '+CORTE_LIBERO+'′</button>' : '')+
    '<div class="seg c5 mt8">'+STRUT_MIN.map(function(t){ return '<button class="'+(PS.tmin===t?"on":"")+'" data-a="pmin" data-v="'+t+'"><b>'+t+'′</b></button>'; }).join("")+'</div>'+
    '<div class="xs mut mt4">Di solito '+seduteSolite()+' sedute da '+minutiSoliti()+'′ (ultime 8 settimane). I giorni qui sotto sono una proposta: cambiali come vuoi.</div>';
  if(gruppiFermi().length && PS.n>=4) h+='<div class="flag disc mt8">⏸<div><b>'+esc(gruppiFermi().join(", "))+' a riposo.</b> Le loro serie non si recuperano: con gli altri gruppi bastano 2 o 3 sedute.</div></div>';
  if(PS.consiglio && PS.consiglio.data) h+='<div class="flag info mt8"><b>!</b><div>Con '+PS.consiglio.t+'′ '+GG_NOME[ggDi(PS.consiglio.data)].toLowerCase()+' '+(+PS.consiglio.data.slice(0,2))+' tutti i gruppi arriverebbero al minimo. <button class="lnk" data-a="pmin" data-v="'+PS.consiglio.t+'" data-date="'+PS.consiglio.data+'">Usa '+PS.consiglio.t+'′</button></div></div>';
  else if(PS.consiglio) h+='<div class="flag info mt8"><b>!</b><div>Con '+PS.consiglio.t+'′ a seduta tutti i gruppi arriverebbero al minimo. <button class="lnk" data-a="pmin" data-v="'+PS.consiglio.t+'">Usa '+PS.consiglio.t+'′</button></div></div>';
  return h+'</div>';
}
/* in Oggi, a inizio settimana: nessuna seduta fatta e nessun piano salvato */
function cardPianificaSettimana(w){
  if(!strutturaLibera(w) || pianoSett(w) || (S.dispo||{})[w]) return "";
  return '<div class="card jcard"><div class="eyebrow amb">Nuova settimana</div>'+
    '<h2 class="my4-8">Quante sedute riesci a fare?</h2>'+
    '<div class="sm mut">Scegli sedute e minuti: l\'app propone i giorni, costruisce le sedute e mostra il bilancio dei 7 gruppi. Di solito '+seduteSolite()+' sedute da '+minutiSoliti()+'′.</div>'+
    '<button class="btn mt12" data-a="piano">Pianifica la settimana</button></div>'; /* 5.10: pieno resta solo «Inizia» */
}
