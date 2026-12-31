/* ============================================================
   RISCALDAMENTO PERSONALIZZATO (5.0)
   Decisione di Filippo del 05/12/2026: circa 8 minuti.
   - Le voci di base (marcia, blocco schiena, spalle da Markour) stanno in
     WARM (js/01-dati.js): rivalutate il 22/12/2026 (5.14) con fonti esterne.
     Non vengono da un fisioterapista: le aveva scelte il coach nella 5.0.
   - L'attivazione si sceglie dagli schemi dei primi esercizi pesanti
     della seduta, non piu' solo "parte alta o gambe".
   - Due serie di avvicinamento sul primo esercizio pesante coi pesi:
     6 ripetizioni al 40% e 6 all'80% del carico di lavoro (Ribeiro 2020,
     IJERPH 17:6882; Ribeiro 2021, J Men's Health). Il carico viene dalla
     progressione: quando sali tu, sale anche l'avvicinamento.
   Fonti generali: il riscaldamento migliora la prestazione nel 79% dei
   criteri studiati (Fradkin 2010, JSCR 24:140); per la parte alta i
   riscaldamenti dinamici con carico aiutano forza e potenza (McCrary 2015,
   BJSM 49:935). Le attivazioni per schema sono scelte del progetto.
   Il coach resta libero di riscrivere tutto con {"op":"riscaldamento"}.
   Dalla 5.14 le serie di avvicinamento sono spente di base (AVV_BASE):
   "avvicinamento": true in cima alla patch le accende (anche al riscaldamento
   del coach), false le rispegne; dentro una voce, false le toglie come nella 5.0.
   «Attivazione del giorno» senza un testo suo prende quella per schema anche
   nel riscaldamento del coach (5.0.1).
   ============================================================ */

var AVV_PCT=[0.4, 0.8], AVV_REP=6, AVV_SEC=120;
/* 5.14 (22/12/2026): le serie di avvicinamento sono spente di base, su richiesta («non mi servono»).
   Dal 9 al 18/12 il riscaldamento risultava incompleto in tutte le sedute: e' compatibile con queste
   serie lasciate senza spunta. Il coach le riaccende con {"op":"riscaldamento","avvicinamento":true}. */
var AVV_BASE=false;
/* attivazione per schema del primo esercizio pesante */
var ATTIV_SCHEMA={
  hinge: {d:"6 hinge col manico di scopa lungo la schiena (nuca, dorso, sacro) + 10 glute bridge", fig:"Hip hinge una gamba"},
  ponte: {d:"10 glute bridge lenti + 6 hinge col manico di scopa", fig:"Glute bridge"},
  squat: {d:"10 squat lenti al box + 10 glute bridge", fig:"Box squat alla sedia 3s"},
  aff:   {d:"10 squat lenti al box + 6 affondi indietro senza peso per lato", fig:"Box squat alla sedia 3s"},
  spo:   {d:"15 band pull-apart + 10 cerchi braccia", fig:"Band pull-apart"},
  spv:   {d:"15 band pull-apart + 10 cerchi braccia, poi 5 spinte sopra la testa senza peso", fig:"Band pull-apart"},
  dip:   {d:"15 band pull-apart + 10 cerchi braccia, scapole basse", fig:"Band pull-apart"},
  tio:   {d:"15 band pull-apart + 10 cerchi braccia, scapole indietro e in basso", fig:"Band pull-apart"},
  tiv:   {d:"15 band pull-apart + 10 secondi appeso alla sbarra, spalle lontane dalle orecchie", fig:"Band pull-apart"}
};
/* il primo esercizio pesante: il primo multiarticolare della seduta (fascia 0 dell'ordine) */
function riscPrimo(lista){
  var es=(lista||[]).filter(function(x){ return x && x.n && !meta(x.n).sec; });
  var f0=es.filter(function(x){ return (typeof revFascia==="function"? revFascia(x) : 0)===0; });
  return f0[0] || es[0] || null;
}
/* il primo pesante coi pesi, per l'avvicinamento */
function riscPesante(lista){
  var es=(lista||[]).filter(function(x){ return x && x.n && !x.b && !meta(x.n).sec && (typeof revFascia!=="function" || revFascia(x)===0); });
  for(var i=0;i<es.length;i++){ var kg=es[i]._kg>0? es[i]._kg : suggestLoad(es[i]); if(kg>0) return {x:es[i], kg:kg}; }
  return null;
}
function riscLista(day){
  var d=S.draft;
  /* in seduta: gli esercizi e i carichi di oggi (progressione per serie, stato di oggi) */
  if(d && d.day===day && Array.isArray(d.ex)) return d.ex.map(function(e){ return Object.assign({}, e.def||{n:e.n}, {n:e.n, _kg:e.load||0}); });
  return (PLAN && PLAN[day] && PLAN[day].ex) || [];
}
function riscAttivazione(day){
  var p=riscPrimo(riscLista(day)), pat=p? libInfo(p.n).pat : "";
  var a=ATTIV_SCHEMA[pat];
  var sede=PLAN && PLAN[day] && PLAN[day].sede;
  if(a && pat==="tiv" && sede && sede!=="Casa") a={d:"15 band pull-apart + 10 cerchi braccia", fig:"Band pull-apart"};
  return a? {n:"Attivazione del giorno", d:a.d+(p? " · prepara "+p.n : ""), sec:WARM_SEC[warmIAtt()]||75, fig:a.fig, bl:"oggi"} : null;
}
/* le due serie di avvicinamento: carichi arrotondati al passo dei dischi.
   Con 20 minuti o meno ne resta una sola, all'80%: e' quella che conta di piu' nello squat
   (Ribeiro 2020) e lascia il tempo alla seduta. */
var AVV_CORTA=20;
function riscCorta(day, T){ var d=S.draft; var t=T || (d && d.day===day ? d.tempo : 0); return t>0 && t<=AVV_CORTA; }
function riscAvvicinamento(day, T){
  var r=riscPesante(riscLista(day));
  if(!r) return null;
  var n=r.x.n, st=stepOf(n), tot=!!meta(n).tot, corta=riscCorta(day, T);
  var kg=(corta? [AVV_PCT[1]] : AVV_PCT).map(function(p){ var v=Math.round(r.kg*p/st)*st; return Math.max(st, Math.min(v, r.kg-st)); });
  var fmt=function(v){ return tot? dec(v/2)+" kg per manubrio" : v+" kg"; };
  return {n:"Serie di avvicinamento", es:n, kg:kg, lavoro:r.kg,
    d: corta ? n+": "+AVV_REP+" a "+fmt(kg[0])+" · una sola, oggi hai poco tempo · non conta come serie (lavoro a "+fmt(r.kg)+")"
             : n+": "+AVV_REP+" a "+fmt(kg[0])+", poi "+AVV_REP+" a "+fmt(kg[1])+" · 60 s fra le due · lente e pulite, non contano come serie (lavoro a "+fmt(r.kg)+")",
    sec: corta? 60 : AVV_SEC, fig:n};
}
/* 5.23: la retrazione del mento sta nel riscaldamento. Salta nelle sedute da 20 minuti o meno;
   con il collo dolente resta in lista ma dice di passare oltre */
var RISC_MENTO="retrazione-mento";
function riscMento(base, day){
  var ro=mkRegoleOggi(RISC_MENTO);
  return base.filter(function(w){ return w.mk!==RISC_MENTO || !riscCorta(day); }).map(function(w){
    return (w.mk===RISC_MENTO && !ro.ok)? Object.assign({}, w, {d:"Oggi no: "+ro.motivi.map(function(m){ return m.t; }).join("; ")+". Passa oltre"}) : w; });
}
/* minuti di riscaldamento per una seduta di T minuti (Meno tempo) */
function riscMinuti(day, T){
  var w=warmDi(day), tot=w.reduce(function(a,x){ return a+x.sec; }, 0);
  if(riscCorta(day, T)) w.forEach(function(x){ if(x.n==="Serie di avvicinamento") tot-=AVV_SEC-60; else if(x.mk===RISC_MENTO) tot-=x.sec; });
  return Math.max(1, Math.round(tot/60));
}
/* il riscaldamento di una seduta: base o del coach, piu' l'avvicinamento.
   La lunghezza dipende solo dal piano, cosi' le spunte della seduta restano allineate. */
var _warmDi0=warmDi;
warmDi=function(day){
  var x=WARM_X[day] || WARM_X["*"], base=riscMento(_warmDi0(day), day), at=riscAttivazione(day);
  /* l'attivazione per schema vale anche nel riscaldamento del coach, se la voce non ha un testo suo (5.0.1) */
  if(at) base=base.map(function(w, i){
    if(w.n!=="Attivazione del giorno") return w;
    var v=(x && x.length)? x[i] : null;
    if(v && v.d) return w;
    return Object.assign({}, at, v && +v.sec? {sec:+v.sec} : {});
  });
  /* 5.14: di base l'avvicinamento e' spento (AVV_BASE); il coach lo accende con "avvicinamento": true */
  var acceso=(day in WARM_AVV)? WARM_AVV[day] : ("*" in WARM_AVV)? WARM_AVV["*"] : AVV_BASE;
  var noAvv=acceso!==true || (x && x.some(function(v){ return v && v.avvicinamento===false; }));
  var haPesi=riscPesante((PLAN && PLAN[day] && PLAN[day].ex) || []);
  if(noAvv || !haPesi) return base;
  var av=riscAvvicinamento(day) || {n:"Serie di avvicinamento", d:"Oggi niente pesi in testa: fai la prima serie del primo esercizio a metà sforzo, poi parti.", sec:60, fig:""};
  return base.concat([av]);
};
/* una riga nella card della seduta: cosa prepara il riscaldamento di oggi */
function riscRiga(day){
  var w=warmDi(day), at=w.filter(function(x){ return x.n==="Attivazione del giorno"; })[0], av=w.filter(function(x){ return x.n==="Serie di avvicinamento"; })[0];
  var parti=["blocco schiena"];
  if(w.some(function(x){ return x.mk; })) parti.push("spalle da Markour");
  if(at) parti.push(at.d.split(" · ")[0]);
  if(av && av.kg) parti.push("avvicinamento "+av.es.replace(" manubri","").replace(" manubrio","")+" "+av.kg.map(function(v){ return meta(av.es).tot? dec(v/2) : dec(v); }).join(" e ")+" kg"+(meta(av.es).tot? " per manubrio" : ""));
  return '<div class="xs mut mt8"><b class="c-act">Riscaldamento '+warmMin(day)+'′</b> · '+esc(parti.join(" · "))+'</div>';
}
function riscTestoCoach(){
  var out=[];
  giorniBase().forEach(function(d){
    var w=warmDi(d), av=w.filter(function(x){ return x.n==="Serie di avvicinamento"; })[0], at=w.filter(function(x){ return x.n==="Attivazione del giorno"; })[0];
    out.push(d+": "+warmMin(d)+"′"+(at? " · attivazione: "+at.d : "")+(av? " · avvicinamento: "+av.d : ""));
  });
  return out;
}
