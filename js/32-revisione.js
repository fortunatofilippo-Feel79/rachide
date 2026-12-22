/* ============================================================
   REVISIONE — il coach che rivede le sedute (4.19)
   Decisioni di Filippo del 04/12/2026:
   - prima di ogni seduta l'app propone i cambi con regole scritte qui,
     tu approvi; il coach in chat rivede tutto una volta a settimana e
     cambia le regole con {"op":"regole"};
   - un esercizio resta un blocco di 4-6 settimane; si cambia prima
     solo per stallo (o dolore, che gestisce lo stato di oggi);
   - il coach puo' cambiare il numero di sedute, i riscaldamenti, e
     mettere camminate o corse negli altri giorni;
   - con meno tempo l'app propone la seduta accorciata.
   Fonti: volume 10-20 serie dure per gruppo a settimana con le serie
   indirette a meta' (Pelland 2024, preprint SportRxiv 460; Baz-Valle
   2022); variare in modo sistematico, non a caso (Kassiano 2022, JSCR
   36:1753); frequenza: a parita' di volume conta poco (Schoenfeld 2019,
   PMID 30558493), 2 volte a settimana resta la scelta prudente.
   Le soglie (stallo 3 sedute, coppie 1,5) sono scelte del progetto.
   ============================================================ */

/* ---------- regole: di fabbrica, il coach le cambia ---------- */
var REG_DEF={stallo:3, bloccoMin:4, bloccoMax:6, maxCambi:2, maxSerie:3, coppie:1.5, freq:2, prio:[], settimane:4, ordine:1};
var REG=JSON.parse(JSON.stringify(REG_DEF));
var TGT_BASE=JSON.parse(JSON.stringify(TGT));
var ATT={};
function regReset(){
  REG=JSON.parse(JSON.stringify(REG_DEF));
  Object.keys(TGT).forEach(function(k){ delete TGT[k]; });
  Object.keys(TGT_BASE).forEach(function(k){ TGT[k]=TGT_BASE[k].slice(); });
  WARM_X={}; WARM_AVV={}; ATT={};
}
var REG_LIMITI={stallo:[2,8], bloccoMin:[2,12], bloccoMax:[3,16], maxCambi:[0,4], maxSerie:[0,6], coppie:[1.1,3], freq:[1,4], settimane:[2,8], ordine:[0,1]};
function regApplica(op){
  Object.keys(REG_LIMITI).forEach(function(k){ var v=+op[k], l=REG_LIMITI[k];
    if(op[k]!==undefined && isFinite(v)) REG[k]=Math.max(l[0], Math.min(l[1], v)); });
  if(REG.bloccoMax<REG.bloccoMin) REG.bloccoMax=REG.bloccoMin;
  if(Array.isArray(op.prio)) REG.prio=op.prio.filter(function(g){ return TGT[g]; });
  if(op.tgt && typeof op.tgt==="object") Object.keys(op.tgt).forEach(function(g){ var r=op.tgt[g];
    if(TGT[g] && Array.isArray(r) && r.length===2 && +r[0]>=0 && +r[1]>=+r[0]) TGT[g]=[+r[0], +r[1]]; });
}
function regTesto(){
  var d=[];
  Object.keys(REG_DEF).forEach(function(k){ if(JSON.stringify(REG[k])!==JSON.stringify(REG_DEF[k])) d.push(k+" "+JSON.stringify(REG[k])); });
  Object.keys(TGT).forEach(function(g){ if(TGT_BASE[g] && (TGT[g][0]!==TGT_BASE[g][0] || TGT[g][1]!==TGT_BASE[g][1])) d.push(g+" "+TGT[g].join("-")); });
  return "stallo "+REG.stallo+" sedute · blocco "+REG.bloccoMin+"-"+REG.bloccoMax+" settimane · al massimo "+REG.maxCambi+" esercizi cambiati e "+REG.maxSerie+" serie per seduta · coppie fino a "+String(REG.coppie).replace(".",",")+
    " · frequenza "+REG.freq+"/sett"+(REG.ordine? " · ordine: multiarticolari pesanti prima" : " · ordine: quello del coach")+(REG.prio.length? " · priorità: "+REG.prio.join(", ") : "")+(d.length? " · cambiate dal coach: "+d.join("; ") : " · tutte di fabbrica");
}

/* ---------- 1 · lo stato di ogni esercizio ---------- */
function revValore(r){
  var best=0, cc=(typeof carichiDi==="function")? carichiDi(r) : [];
  (r.reps||[]).forEach(function(x, j){ if(!(x>0)) return;
    var L=cc[j]||r.load||0, v;
    if(L>0 && x<=15) v=L*(1+x/30);
    else if(r.band && BANDKG[r.band]) v=BANDKG[r.band]*(1+Math.min(x,30)/30);
    else v=x;
    if(v>best) best=v; });
  return best;
}
function revDef(n){
  var d=null; Object.keys(PLAN||{}).forEach(function(k){ if(d || PLAN[k].via) return; PLAN[k].ex.forEach(function(x){ if(!d && x.n===n) d=x; }); });
  return d || (typeof extraDef==="function"? extraDef(n) : {n:n, s:3, lo:8, hi:12});
}
/* quando un esercizio e' entrato (o rientrato) nel piano: l'ultima patch che l'ha messo */
function revEntrata(n){
  var best=null;
  (S.patches||[]).forEach(function(p){ (p.ops||[]).forEach(function(o){
    var dentro=(o.op==="add" && o.ex && o.ex.n===n) || (o.op==="sostituisci" && (typeof o.con==="string"? o.con : o.con&&o.con.n)===n) ||
      (o.op==="seduta" && Array.isArray(o.ex) && o.ex.some(function(x){ return x && x.n===n; }));
    var d=o._ts||p.ts; if(dentro && dataOk(d) && (!best || s2d(d)>s2d(best))) best=d; }); });
  return best;
}
/* gli esercizi che il coach ha tolto di recente (non le patch dell'app): non si ripropongono */
function revTolti(){
  var out={};
  (S.patches||[]).forEach(function(p){ if(p.app) return; (p.ops||[]).forEach(function(o){
    var d=o._ts||p.ts; if(!dataOk(d) || giorniFa(d)>REG.bloccoMax*7) return;
    if(o.op==="del" || o.op==="sostituisci") out[o.n]=d; }); });
  return out;
}
/* il blocco comincia quando l'esercizio e' rientrato nel piano, o dopo una pausa di piu' di 4 settimane */
var REV_PAUSA=28, REV_SALE=5;
function revInizio(n, date){
  var i=date.length-1;
  while(i>0 && (s2d(date[i])-s2d(date[i-1]))/86400000<=REV_PAUSA) i--;
  var da=date[i], en=revEntrata(n);
  if(en && s2d(en)>s2d(da)) da=en;
  return da;
}
/* da quale data si giudica un esercizio: l'inizio del blocco attuale */
function revDa(n){
  var dd=[...new Set(histAll(n).filter(function(r){ return dataOk(r.date); }).map(function(r){ return r.date; }))].sort(function(a,b){ return s2d(a)-s2d(b); });
  return dd.length? revInizio(n, dd) : null;
}
function revEsercizio(n){
  var h=histAll(n).filter(function(r){ return dataOk(r.date); });
  if(h.length){
    var dd=[...new Set(h.map(function(r){ return r.date; }))].sort(function(a,b){ return s2d(a)-s2d(b); }), da=revInizio(n, dd);
    h=h.filter(function(r){ return s2d(r.date)>=s2d(da); });
  }
  if(!h.length) return {n:n, sedute:0, stato:"nuovo", sett:0, dato:"nuovo nel piano: nessuna seduta dal rientro"};
  var def=revDef(n), per={}, ord=[];
  h.forEach(function(r){ var o=per[r.date]; if(!o){ o=per[r.date]={date:r.date, v:0, load:0, band:"", top:false, righe:[]}; ord.push(r.date); }
    o.v=Math.max(o.v, revValore(r)); o.load=Math.max(o.load, r.load||0); o.band=r.band||o.band; o.righe.push(r); });
  ord.sort(function(a,b){ return s2d(a)-s2d(b); });
  var ss=ord.map(function(d){ var o=per[d];
    o.top = def.u ? o.righe.every(function(r){ return isTop(r.reps, def.hi, def.s); }) : o.righe.some(function(r){ return isTop(r.reps, def.hi, def.s) || r.top===true; });
    return o; });
  var K=REG.stallo, ult=ss[ss.length-1], sett=Math.max(0, Math.floor(giorniFa(ss[0].date)/7));
  var stato="fermo";
  var ultimiK=ss.slice(-K), prima=ss.slice(-K-3, -K);
  var stessoCarico=ultimiK.every(function(o){ return o.load===ult.load && o.band===ult.band; });
  var maxPrima=prima.reduce(function(a,o){ return Math.max(a,o.v); }, 0);
  var maxK=ultimiK.reduce(function(a,o){ return Math.max(a,o.v); }, 0);
  /* forza stimata: ultima settimana contro 4 settimane prima */
  var vec=ss.filter(function(o){ return giorniFa(o.date)>=21 && giorniFa(o.date)<=42; });
  var delta=vec.length? Math.round((ult.v/vec[vec.length-1].v-1)*100) : null;
  /* 5.0: se nelle 4 settimane la forza e' salita di almeno REV_SALE%, le ultime sedute ferme sono
     consolidamento dopo un salto di carico, non stallo (doppia progressione) */
  var sale = delta!=null && delta>=REV_SALE;
  /* 5.16 (54c): se l'ultima seduta batte la prima delle K le ripetizioni salgono: non e' stallo */
  var cresce=ultimiK.length>1 && ult.v>ultimiK[0].v*1.005;
  if(ss.length>=K && stessoCarico && !sale && !cresce && !ultimiK.some(function(o){ return o.top; }) && (!prima.length || maxK<=maxPrima*1.01)) stato="stallo";
  else if(ss.length>=3 && ult.v<0.9*Math.max.apply(null, ss.slice(-4,-1).map(function(o){ return o.v; }))) stato="calo";
  else if(ss.length>=2 && (ult.v>ss[Math.max(0, ss.length-1-K)].v*1.005 || ult.load>ss[Math.max(0, ss.length-1-K)].load || ultimiK.some(function(o){ return o.top; }))) stato="salita";
  var cap=false; try{ var rd=readiness(def); cap=!!rd.cap; }catch(e){}
  if(cap && stato!=="calo") stato="tetto";
  var dato=ss.length+" sedute in "+sett+" settimane · ultima "+ult.date+(ult.load? " a "+ult.load+" kg" : ult.band? " banda "+ult.band : "")+
    (delta!=null? " · "+(delta>0?"+":"")+delta+"% in 4 settimane" : "");
  return {n:n, sedute:ss.length, stato:stato, sett:sett, delta:delta, ultima:ult.date, dato:dato};
}
var REV_STATO={nuovo:"nuovo", salita:"in salita", fermo:"fermo", stallo:"in stallo", calo:"in calo", tetto:"al limite dei dischi"};

/* ---------- 2 · i gruppi nelle ultime settimane ---------- */
function revSettimane(){
  var w=weekOf(today()), out=[];
  for(var i=1;i<=REG.settimane;i++) out.push(w-i);
  return out.filter(function(x){ return S.log.some(function(r){ return r.w===x; }); });
}
function revGruppi(){
  var ws=revSettimane(), per=ws.map(function(w){ return serieGruppo(S.log.filter(function(r){ return r.w===w; })); });
  var giorniG=ws.map(function(w){ var c={}; [...new Set(S.log.filter(function(r){ return r.w===w; }).map(function(r){ return r.date; }))].forEach(function(d){
    var g=serieGruppo(S.log.filter(function(r){ return r.date===d; })); Object.keys(g).forEach(function(k){ if(g[k]>=2) c[k]=(c[k]||0)+1; }); }); return c; });
  var piano=revPianoGruppi();
  return Object.keys(TGT).map(function(g){
    var v=per.map(function(x){ return x[g]||0; }), m=v.length? v.reduce(function(a,b){ return a+b; },0)/v.length : null;
    var ult2=v.slice(0,2), m2=ult2.length? ult2.reduce(function(a,b){ return a+b; },0)/ult2.length : null;
    var f=giorniG.length? giorniG.reduce(function(a,c){ return a+(c[g]||0); },0)/giorniG.length : null;
    var rif=m2!=null? m2 : piano[g]||0;
    return {g:g, media:m==null? null : Math.round(m*2)/2, recenti:m2==null? null : Math.round(m2*2)/2, sett:v, piano:Math.round((piano[g]||0)*2)/2, freq:f==null? null : Math.round(f*10)/10,
      range:TGT[g], stato: rif<TGT[g][0]-0.01? "sotto" : rif>TGT[g][1]+0.01? "sopra" : "ok", daDati:m2!=null};
  });
}
/* le serie che il piano prevede in una settimana normale, per gruppo (dirette 1, indirette 0,5) */
function revPianoGruppi(){
  var tot={};
  giorniBase().forEach(function(d){ var c=contributi(PLAN[d].ex); Object.keys(c).forEach(function(g){ tot[g]=(tot[g]||0)+c[g]; }); });
  return tot;
}

/* ---------- 3 · le coppie da tenere in equilibrio ---------- */
var REV_COPPIE=[
  {k:"oriz", t:"Spinta e tirata orizzontale", a:["spo"], b:["tio"], na:"spinta orizzontale", nb:"tirata orizzontale"},
  {k:"vert", t:"Spinta e tirata verticale", a:["spv"], b:["tiv"], na:"spinta in alto", nb:"tirata verticale"},
  {k:"coscia", t:"Davanti e dietro della coscia", a:["squat","aff"], b:["hinge","ponte"], na:"squat e affondi", nb:"cerniera d'anca e glutei"},
  {k:"spalla", t:"Spalla davanti e dietro", ma:"spalle_ant", mb:"spalle_post", na:"spalla davanti", nb:"spalla dietro"}
];
function revLatoCoppia(c, lato, n, s){
  if(c.ma){ var t=tecHas(n)? tecDef(n) : null; if(!t) return 0; var k=lato==="a"? c.ma : c.mb;
    return (t.m||[]).indexOf(k)>=0? s : (t.m2||[]).indexOf(k)>=0? s*0.5 : 0; }
  var p=libInfo(n).pat; return (lato==="a"? c.a : c.b).indexOf(p)>=0? s : 0;
}
function revCoppie(){
  var ws=revSettimane(), righe=S.log.filter(function(r){ return ws.indexOf(r.w)>=0; }), daDati=righe.length>0;
  var voci=daDati? righe.map(function(r){ return {n:r.ex, s:serieRiga(r)}; })
    : [].concat.apply([], giorniBase().map(function(d){ return PLAN[d].ex.map(function(x){ return {n:x.n, s:x.s||0}; }); }));
  var nW=daDati? Math.max(1, ws.length) : 1;
  return REV_COPPIE.map(function(c){
    var A=0, B=0; voci.forEach(function(v){ A+=revLatoCoppia(c,"a",v.n,v.s); B+=revLatoCoppia(c,"b",v.n,v.s); });
    A=Math.round(A/nW*2)/2; B=Math.round(B/nW*2)/2;
    var hi=Math.max(A,B), lo=Math.min(A,B), sq=(lo===0? hi>=4 : hi/lo>REG.coppie) && hi>=3;
    return {k:c.k, t:c.t, a:A, b:B, na:c.na, nb:c.nb, squilibrio:sq, indietro:sq? (A<B? "a" : "b") : null, daDati:daDati,
      testo:c.na+" "+String(A).replace(".",",")+" · "+c.nb+" "+String(B).replace(".",",")+" serie a settimana"};
  });
}

/* ---------- 4 · le proposte per la prossima seduta ---------- */
/* un esercizio per cambiare: stesso schema, attrezzo di casa, non gia' nella seduta e non lo stesso con un altro
   range (Floor Press e Floor Press (volume)); conta prima lo stesso gruppo, poi lo stesso tipo e lo stesso attrezzo,
   mai uno molto piu' difficile, e uno che non fai da tempo (variazione sistematica, Kassiano 2022).
   Torna {n, buono}: buono=false se il migliore cambia tipo o attrezzo (un multiarticolare coi manubri che
   diventa un isolamento, o passa alla banda e perde il carico): allora si cambia il range, non l'esercizio. */
function revBase(n){ return String(n).toLowerCase().replace(/\s*\(.*\)\s*$/, "").replace(/\s+(manubri|manubrio)$/, "").trim(); }
function revVariante(n, day){
  var v=VARIANTI[n]; if(v && v.next && EX[v.next]) return {n:v.next, buono:true};
  var i=libInfo(n), m=meta(n), dentro=PLAN[day].ex.map(function(x){ return x.n; }), liv=i.liv||1;
  var tolti=revTolti();
  var c=libTutti().filter(function(k){ var j=libInfo(k); return k!==n && revBase(k)!==revBase(n) && j.pat===i.pat && j.pat && j.pat!=="mob" && EX[k] && dentro.indexOf(k)<0 && LIB_ESCLUSI.indexOf(k)<0 && !tolti[k]; });
  var recente=function(k){ var h=histAll(k); return h.length? giorniFa(h[h.length-1].date) : 999; };
  var mu=function(k){ var t=tecHas(k)? tecDef(k) : null; return t && t.m && t.m[0] || ""; }, mu0=mu(n);
  var forma=function(k){ var j=libInfo(k), mk=mu(k); return (meta(k).g===m.g?0:50)+(mu0 && mk && mk!==mu0? 25 : 0)+(meta(k).t===m.t?0:(meta(k).t==="iso")!==(m.t==="iso")?20:10)+(j.eq===i.eq?0:15)+((j.liv||1)>liv+1?30:0); };
  var punti=function(k){ return forma(k)-Math.min(recente(k),60)/10; };
  c.sort(function(a,b){ return punti(a)-punti(b) || a.localeCompare(b); });
  if(!c.length || forma(c[0])>=50) return null;
  /* buono: stesso gruppo e muscolo, e un multiarticolare resta multiarticolare con lo stesso attrezzo */
  /* coi manubri non si passa a bande o corpo libero: si perderebbe carico (si cambia il range) */
  var f=forma(c[0]), ok=f<=10 ? !(m.t==="comp" && meta(c[0]).t!=="comp") : (f<=15 && m.t!=="comp" && !(i.eq==="manubri" && libInfo(c[0]).eq!=="manubri"));
  return {n:c[0], buono:ok};
}
/* il range che cambia: piu' ripetizioni se il range e' basso, meno (e piu' carico) se e' alto.
   Si cresce in un ampio intervallo di ripetizioni se le serie sono vicine al cedimento (Schoenfeld 2021, Sports 9:32) */
function revRange(x){
  var lo=+x.lo||8, hi=+x.hi||lo;
  if(meta(x.n).sec) return null;
  if(hi<=12) return {lo:lo+2, hi:hi+2};
  if(lo>=8) return {lo:lo-3, hi:hi-3};
  return null;
}
/* un esercizio da aggiungere per un gruppo: con l'attrezzo di casa, di tipo complementare o isolamento */
function revNuovoPer(g, day, pat){
  var dentro=PLAN[day].ex.map(function(x){ return x.n; });
  var c=libTutti().filter(function(k){ var j=libInfo(k); return EX[k] && meta(k).g===g && dentro.indexOf(k)<0 && j.pat!=="mob" && LIB_ESCLUSI.indexOf(k)<0 && (!pat || pat.indexOf(j.pat)>=0) && (j.liv||1)<=2; });
  var T={compl:0, iso:1, comp:2, core:1};
  c.sort(function(a,b){ return (T[meta(a).t]||1)-(T[meta(b).t]||1) || a.localeCompare(b); });
  return c[0]||null;
}
/* 5.16 (proposta 54a): un range appena cambiato, dall'app o dal coach, resta fermo per 3 sedute.
   Prima ogni si' creava una proposta col nome nuovo e il giro ripartiva (Alzate laterali il
   18/12, sei range in un giorno; Floor Press il 21/12, quattro). */
var REV_RANGE_FERMO=3;
function revRangeFermo(day, n){
  var da=null;
  (S.patches||[]).forEach(function(p){ (p.ops||[]).forEach(function(o){ var d=o._ts||p.ts;
    if(o.op==="set" && o.d===day && o.n===n && (o.lo!==undefined || o.hi!==undefined) && dataOk(d) && (!da || s2d(d)>s2d(da))) da=d; }); });
  if(!da) return false;
  var dd={}; histAll(n).forEach(function(r){ if(dataOk(r.date) && s2d(r.date)>=s2d(da)) dd[r.date]=1; });
  return Object.keys(dd).length<REV_RANGE_FERMO;
}
function revDecisa(id){ var x=(S.revDec||{})[id]; if(!x) return null; if(x.r==="no" && giorniFa(x.ts)>14) return null; return x.r; }
function revProposte(day){
  var p=PLAN && PLAN[day]; if(!p || p.via || /^[TE]\d/.test(day)) return [];
  /* 5.9: una seduta total body e' fatta di esercizi di A-D: valgono le proposte di quelle sedute
     sugli esercizi che ha, e i cambi entrano in A-D (la total body si ricostruisce da li') */
  if(p.tb){ var nomi=p.ex.map(function(x){ return x.n; }), out0=[], visti0={};
    (p.da||[]).forEach(function(d0){ revProposte(d0).forEach(function(x){ if(nomi.indexOf(x.n)>=0 && !visti0[x.id]){ visti0[x.id]=1; out0.push(x); } }); });
    return out0; }
  var out=[], cambi=0, serie=0, toccati={};
  var add=function(o){ if(toccati[o.n]) return; if(revDecisa(o.id)) return; toccati[o.n]=1; out.push(o); };
  /* a · esercizi: stallo, oppure blocco finito senza salita */
  p.ex.forEach(function(x){
    if(cambi>=REG.maxCambi || x.hold) return;
    var r=revEsercizio(x.n), motivo=null;
    if(r.stato==="stallo") motivo="in stallo: "+REG.stallo+" sedute allo stesso carico senza chiudere il range ("+r.dato+")";
    else if(r.sett>=REG.bloccoMax && r.stato!=="salita" && r.stato!=="nuovo") motivo="blocco finito: "+r.sett+" settimane e non sale più ("+r.dato+"). Cambiare ogni tanto, con lo stesso schema, aiuta (Kassiano 2022)";
    if(!motivo) return;
    var va=revVariante(x.n, day), rg=revRange(x);
    if(va && (va.buono || !rg)){ var con=va.n; cambi++;
      add({id:day+"|sost|"+x.n+"|"+con, tipo:"sost", n:x.n, t:x.n+" → "+con, why:motivo, ops:[{op:"sostituisci", d:day, n:x.n, con:con}]}); return; }
    if(!rg || revRangeFermo(day, x.n)) return;
    /* al limite dei dischi un range piu' basso vorrebbe un carico che non c'e' */
    if(r.stato==="tetto" && rg.hi<+x.hi) return;
    cambi++;
    add({id:day+"|range|"+x.n+"|"+rg.lo+"-"+rg.hi, tipo:"range", n:x.n, t:x.n+": range "+x.lo+"-"+x.hi+" → "+rg.lo+"-"+rg.hi,
      why:motivo+". In casa non c'è un esercizio dello stesso tipo e con lo stesso attrezzo: si cambia il range di ripetizioni"+(rg.hi>x.hi? ", con un carico un po' più basso" : ", con un carico più alto")+" (Schoenfeld 2021)",
      ops:[{op:"set", d:day, n:x.n, lo:rg.lo, hi:rg.hi}]});
  });
  var gr=revGruppi(), gp={}; gr.forEach(function(g){ gp[g.g]=g; });
  var cs=contributi(p.ex), mins=p.min||60;
  var piuSerie=function(g, motivo, chiave){
    if(serie>=REG.maxSerie) return;
    var es=p.ex.filter(function(x){ return meta(x.n).g===g && !toccati[x.n] && (x.s||3)<5; })
      .sort(function(a,b){ return (meta(a.n).t==="comp"?0:1)-(meta(b.n).t==="comp"?0:1); })[0];
    if(es){
      if(minutiSeduta(p.ex)+secSerie(es)/60>mins*1.1) return;
      serie++; add({id:day+"|piu|"+es.n+"|"+chiave, tipo:"piu", n:es.n, t:"+1 serie "+es.n+" ("+(es.s||3)+" → "+((es.s||3)+1)+")", why:motivo, ops:[{op:"set", d:day, n:es.n, s:(es.s||3)+1}]});
      return;
    }
    if((cs[g]||0)>0 || cambi>=REG.maxCambi+1) return;
    var nu=revNuovoPer(g, day); if(!nu) return;
    var ex=exNorm({n:nu, s:2}); if(minutiSeduta(p.ex.concat([ex]))>mins*1.15) return;
    serie+=2; add({id:day+"|nuovo|"+nu+"|"+chiave, tipo:"nuovo", n:nu, t:"+ "+nu+" (2 serie)", why:motivo, ops:[revAddOp(day, ex)]});
  };
  /* b · gruppi sotto il range nelle ultime 2 settimane (o nel piano, se non ci sono dati), e quelli in priorita' */
  gr.filter(function(g){ return g.stato==="sotto"; }).forEach(function(g){
    piuSerie(g.g, g.g+" sotto il range: "+(g.daDati? g.recenti+" serie a settimana nelle ultime 2" : g.piano+" serie a settimana nel piano")+", servono "+g.range[0]+"-"+g.range[1], "sotto"); });
  REG.prio.forEach(function(g){ if(gp[g] && gp[g].stato!=="sopra") piuSerie(g, g+" è in priorità (scelta del coach)", "prio"); });
  /* c · gruppi sopra il range: una serie in meno, prima sugli isolamenti (conto a parte: libera tempo) */
  var meno=0;
  gr.filter(function(g){ return g.stato==="sopra"; }).forEach(function(g){
    if(meno>=REG.maxSerie) return;
    var es=p.ex.filter(function(x){ return meta(x.n).g===g.g && !toccati[x.n] && (x.s||3)>2; })
      .sort(function(a,b){ return (meta(a.n).t==="iso"?0:1)-(meta(b.n).t==="iso"?0:1); })[0];
    if(!es) return;
    meno++; add({id:day+"|meno|"+es.n, tipo:"meno", n:es.n, t:"−1 serie "+es.n+" ("+es.s+" → "+(es.s-1)+")", why:g.g+" sopra il range: "+(g.daDati? g.recenti : g.piano)+" serie a settimana, il massimo è "+g.range[1], ops:[{op:"set", d:day, n:es.n, s:es.s-1}]});
  });
  /* d · coppie: piu' lavoro al lato indietro, se la seduta lo allena */
  revCoppie().filter(function(c){ return c.squilibrio; }).forEach(function(c){
    if(serie>=REG.maxSerie) return;
    var def=REV_COPPIE.filter(function(x){ return x.k===c.k; })[0], lato=c.indietro;
    var es=p.ex.filter(function(x){ return !toccati[x.n] && (x.s||3)<5 && revLatoCoppia(def, lato, x.n, 1)>=1; })[0];
    var motivo=c.t+": "+c.testo+". È indietro "+(lato==="a"? c.na : c.nb);
    if(es){ if(minutiSeduta(p.ex)+secSerie(es)/60>mins*1.1) return;
      serie++; add({id:day+"|coppia|"+c.k+"|"+es.n, tipo:"piu", n:es.n, t:"+1 serie "+es.n+" ("+(es.s||3)+" → "+((es.s||3)+1)+")", why:motivo, ops:[{op:"set", d:day, n:es.n, s:(es.s||3)+1}]}); return; }
    if(def.a && cambi<REG.maxCambi+1){
      var g=null, pats=lato==="a"? def.a : def.b;
      var nu=libTutti().filter(function(k){ return EX[k] && pats.indexOf(libInfo(k).pat)>=0 && !PLAN[day].ex.some(function(x){ return x.n===k; }) && (libInfo(k).liv||1)<=2 && LIB_ESCLUSI.indexOf(k)<0; })
        .sort(function(a,b){ return revEsercizio(b).sedute-revEsercizio(a).sedute || a.localeCompare(b); })[0];
      if(!nu) return; var ex=exNorm({n:nu, s:2}); if(minutiSeduta(p.ex.concat([ex]))>mins*1.15) return;
      serie+=2; add({id:day+"|coppia|"+c.k+"|"+nu, tipo:"nuovo", n:nu, t:"+ "+nu+" (2 serie)", why:motivo, ops:[revAddOp(day, ex)]});
    }
  });
  /* e · ordine: multiarticolari pesanti prima, poi complementari, isolamenti, core */
  var od=revOrdine(day);
  if(od) add({id:day+"|ordine|"+od.v.join(">"), tipo:"ordine", n:"#ordine", t:"Ordine: "+od.v.join(" → "), why:od.why, ops:[{op:"ordine", d:day, v:od.v}]});
  return revSenzaSalite(out);
}
/* 5.11: con un malanno o in ripresa le serie e gli esercizi in piu' restano in coda, come le salite di carico */
function revSenzaSalite(out){
  if(!(typeof malSegnale==="function" && malSegnale())) return out;
  return out.filter(function(x){ return x.tipo!=="piu" && x.tipo!=="nuovo"; });
}

/* ---------- 4b · l'ordine degli esercizi nella seduta ----------
   Fonti: ACSM 2009 (Med Sci Sports Exerc 41:687, PMID 19204579): gruppi grandi prima dei
   piccoli, multiarticolari prima dei monoarticolari, intensità alta prima della bassa.
   Nunes 2021 (Eur J Sport Sci, PMID 32077380): la forza cresce di più negli esercizi messi
   all'inizio; per l'ipertrofia l'ordine conta poco. Simão 2012 (Sports Med 42:251): le
   priorità vanno per prime. Scelte del progetto: le fasce qui sotto; fra i multiarticolari
   l'ordine del coach (alterna spinta e tirata), nelle altre fasce prima il carico piu' alto
   (a parita', l'ordine del coach); un complementare con range fino a 6
   ripetizioni è ad alta intensità e sta coi multiarticolari. */
var REV_FASCE=["multiarticolari", "complementari", "isolamenti", "core"];
function revFascia(x){
  var n=x.n||x, m=meta(n), pat=libInfo(n).pat, nome=String(n).toLowerCase();
  if(m.sec || m.g==="Core" || pat==="core" || /plank|dead bug|bird-dog|hollow|crunch|pallof/.test(nome)) return 3;
  if(m.t==="iso" || ["spalle","braccia","polp"].indexOf(pat)>=0 || /curl|alzate|fly|face pull|kick back|extension|french|calf|pull-apart/.test(nome)) return 2;
  if(m.t==="comp") return 0;
  return (x.lo && x.lo<=6)? 0 : 1;
}
/* dentro la fascia dei multiarticolari resta l'ordine del coach; nelle altre prima il carico piu' alto
   (piu' chili = muscoli piu' grandi, come chiede ACSM: grandi prima dei piccoli) */
function revOrdina(lista){
  var pr=REG.prio||[];
  return lista.map(function(x, i){ var f=revFascia(x); return {x:x, i:i, f:f, p:pr.indexOf(meta(x.n).g)>=0? 0 : 1, kg:(f>0 && !x.b)? (suggestLoad(x)||0) : 0}; })
    .sort(function(a,b){ return a.f-b.f || a.p-b.p || b.kg-a.kg || a.i-b.i; }).map(function(o){ return o.x; });
}
function revOrdine(day){
  if(!REG.ordine) return null;
  var p=PLAN[day]; if(!p || p.ex.length<3) return null;
  var ora=p.ex.map(function(x){ return x.n; }), v=revOrdina(p.ex).map(function(x){ return x.n; });
  if(ora.join("|")===v.join("|")) return null;
  var fuori=p.ex.filter(function(x, i){ return v.indexOf(x.n)<i; }).map(function(x){ return x.n+" ("+REV_FASCE[revFascia(x)]+")"; });
  return {v:v, why:"in questa seduta "+fuori.join(", ")+(fuori.length===1? " viene" : " vengono")+" dopo esercizi di una fascia più leggera. Prima i multiarticolari pesanti, poi i complementari, gli isolamenti e il core: si tiene l'intensità dove serve e la forza cresce di più negli esercizi fatti all'inizio (ACSM 2009; Nunes 2021). Fra i multiarticolari resta l'ordine del coach; nelle altre fasce prima il carico più alto"};
}
/* un esercizio aggiunto va dopo l'ultimo della sua fascia, non in fondo */
function revAddOp(day, ex){
  var f=revFascia(ex), dopo=null;
  (PLAN[day].ex||[]).forEach(function(x){ if(revFascia(x)<=f) dopo=x.n; });
  var op={op:"add", d:day, ex:ex}; if(dopo && dopo!==PLAN[day].ex[PLAN[day].ex.length-1].n) op.after=dopo;
  return op;
}

/* ---------- 4c · il carico di partenza di un esercizio coi manubri mai fatto ----------
   Prima la seduta mostrava il carico solo se c'era uno storico: un esercizio nuovo coi
   manubri restava senza peso (Glute bridge con manubrio, 05/12/2026). Ora:
   1. se fai gia' un esercizio coi manubri dello stesso schema, il carico si stima dalla sua
      forza (Epley con le ripetizioni di riserva) per il massimo del range nuovo con 3 di
      riserva, e un 10% in meno perche' e' un esercizio diverso (scelta del progetto);
   2. altrimenti e' un carico di prova: l'80% del carico piu' leggero che usi coi manubri per
      lo stesso gruppo, e la prima serie dice se salire o scendere;
   arrotondato al passo dei dischi, mai oltre i dischi di casa. Fitbod fa lo stesso con i
   dati di altri utenti; qui ci sono solo i tuoi, quindi si parte prudenti. */
function usaPesi(n){ var m=meta(n); return !m.band && !m.sec && libInfo(n).eq==="manubri"; }
function revE1(r){
  var best=0, cc=(typeof carichiDi==="function")? carichiDi(r) : [];
  (r.reps||[]).forEach(function(x, j){ var L=cc[j]||r.load||0; if(L>0 && x>0 && x<=20){ var v=L*(1+(x+(r.rir==null? 2 : +r.rir||0))/30); if(v>best) best=v; } });
  return best;
}
function caricoPartenza(def){
  var n=def && def.n; if(!n || def.b || def.L || !usaPesi(n)) return null;
  if(histAll(n).some(function(r){ return r.load>0; })) return null;
  var m=meta(n), pat=libInfo(n).pat, step=stepOf(n), cap=caricoDisponibile(n), hi=def.hi||libRx(n)&&libRx(n).hi||12;
  var recenti=S.log.filter(function(r){ return r.load>0 && r.ex!==n && dataOk(r.date) && giorniFa(r.date)<=120 && usaPesi(r.ex); });
  var tondo=function(v){ return Math.max(step, Math.min(cap, Math.floor(v/step+1e-9)*step)); };
  var perUno=function(ex, v){ return meta(ex).tot? v/2 : v; };
  /* 1 · stesso schema */
  var stessi=recenti.filter(function(r){ return pat && libInfo(r.ex).pat===pat; });
  if(stessi.length){
    var ult=stessi[stessi.length-1].ex, rr=stessi.filter(function(r){ return r.ex===ult; }), d0=rr[rr.length-1].date;
    var e1=Math.max.apply(null, rr.filter(function(r){ return r.date===d0; }).map(revE1));
    var kg=perUno(ult, e1)/(1+(hi+3)/30)*0.9; if(m.tot) kg*=2;
    return {kg:tondo(kg), da:ult, prova:false};
  }
  /* 2 · prova: dal carico piu' leggero dello stesso gruppo */
  var gr=recenti.filter(function(r){ return meta(r.ex).g===m.g; });
  if(gr.length){
    var ult2={}; gr.forEach(function(r){ ult2[r.ex]=perUno(r.ex, r.load); });
    var min=Math.min.apply(null, Object.keys(ult2).map(function(k){ return ult2[k]; }));
    return {kg:tondo(min*0.8*(m.tot?2:1)), da:null, prova:true};
  }
  return {kg:step, da:null, prova:true};
}
var _suggestLoad0=suggestLoad;
suggestLoad=function(def){
  var v=_suggestLoad0(def); if(v>0 || !def) return v;
  var c=caricoPartenza(def); return c? c.kg : v;
};
function caricoPartenzaTesto(def){
  var c=caricoPartenza(def); if(!c) return "";
  return c.prova
    ? "Carico di prova: è la prima volta. Se chiudi la prima serie con più di 3 ripetizioni di riserva sali di "+stepOf(def.n)+" kg, se non arrivi a "+(def.lo||"")+" scendi."
    : "Carico di partenza stimato da "+c.da+" (stesso movimento), con 3 ripetizioni di riserva. Se la prima serie è facile, sali.";
}

/* ---------- 4d · il carico scritto nella nota ----------
   Una serie coi manubri registrata a 0 kg con il peso scritto nella nota («Ho usato un
   manubrio di 6kg») prende quel peso. Un solo numero in kg, fra 1 e 60: se ce n'e' piu' di
   uno non si indovina. */
function caricoDaNota(){
  var n=0;
  (S.log||[]).forEach(function(r){
    if(!r || r.load>0 || r.band || !usaPesi(r.ex)) return;
    var k=String(r.note||"").match(/(\d+(?:[.,]\d+)?)\s*kg\b/gi); if(!k || k.length!==1) return;
    var v=parseFloat(k[0].replace(",", ".")); if(!(v>=1 && v<=60)) return;
    r.load=v; n++;
  });
  return n;
}
var _statoDaSalvato0=statoDaSalvato;
statoDaSalvato=function(saved){ var ok=_statoDaSalvato0(saved); caricoDaNota(); return ok; };
(function(){ var ad=SYNC.adopt; SYNC.adopt=function(d, t0){ ad.call(this, d, t0); caricoDaNota(); }; })();
function revDecidi(id, r, t){ S.revDec=S.revDec||{}; S.revDec[id]={r:r, ts:today()}; if(t) S.revDec[id].t=t; cfgTocca("revisione"); }
/* 5.3: una modifica al piano per ogni proposta accettata, segnata con la proposta (rev):
   cosi' «Cambia idea» la toglie da sola, fino a quando la seduta non parte */
function revApplica(day, ids){
  var ps=revProposte(day).filter(function(x){ return ids.indexOf(x.id)>=0; });
  if(!ps.length) return 0;
  ps.forEach(function(x){
    revDecidi(x.id, "si", x.t);
    S.patches=S.patches||[];
    S.patches.push({ts:today(), nota:"Seduta "+day+" preparata: "+x.t, ops:x.ops, app:true, rev:x.id});
  });
  cfgTocca("patches"); PLAN=buildPlan(); save();
  if(typeof SYNC!=="undefined" && SYNC.on()) doPush(false);
  return ps.length;
}
/* il testo di una decisione: quello salvato, altrimenti ricostruito dall'id (decisioni prima della 5.3) */
function revDecTesto(k, x){
  if(x && x.t) return x.t;
  var p=k.split("|"), t=p[1], n=p[2]||"";
  return t==="sost"? n+" → "+(p[3]||"") : t==="piu"? "+1 serie "+n : t==="nuovo"? "+ "+n : t==="meno"? "−1 serie "+n : t==="range"? n+": range "+(p[3]||"") : p.slice(1).join(" ");
}
/* le decisioni di oggi su una seduta, per «Cambia idea» */
function revDecOggi(day){
  return Object.keys(S.revDec||{}).filter(function(k){ return k.split("|")[0]===day && S.revDec[k].ts===today(); });
}
/* «Cambia idea»: vale finche' la seduta di quel giorno non e' partita o fatta, e se dopo
   non ci sono altre modifiche al piano su quella seduta (quelle si annullano da Coach) */
function revCambia(id){
  var x=(S.revDec||{})[id]; if(!x) return "";
  var day=id.split("|")[0];
  if((S.draft && S.draft.day===day) || S.sess.some(function(s){ return s.date===today() && s.day===day; })) return "La seduta è già partita: la scelta vale per questa volta";
  if(x.r==="si"){
    var ps=S.patches||[], i=-1; ps.forEach(function(pt, j){ if(pt.rev===id) i=j; });
    if(i<0) return "Questa modifica si annulla da Coach";
    var dopo=ps.slice(i+1).some(function(pt){ return !pt.rev && (pt.ops||[]).some(function(o){ return o.d===day; }); });
    if(dopo) return "Dopo ci sono altre modifiche a questa seduta: si annulla da Coach";
    ps.splice(i, 1); cfgTocca("patches"); PLAN=buildPlan();
  }
  delete S.revDec[id]; cfgTocca("revisione");
  return "ok";
}
/* l'effetto sulla settimana di una proposta che aggiunge serie */
function revEffetto(x, day, luogo){
  if(typeof fineSettimana!=="function" || (x.tipo!=="piu" && x.tipo!=="nuovo")) return "";
  var senza=(typeof stoApplicaLista==="function")? stoApplicaLista(listaPerOggi(day, luogo)) : listaPerOggi(day, luogo), con;
  if(x.tipo==="piu") con=senza.map(function(y){ return y.n===x.n? Object.assign({}, y, {s:(y.s||0)+1}) : y; });
  else con=senza.concat([Object.assign(exNorm({n:x.n, s:2}), {s:2})]);
  return stoEffetto({con:con, senza:senza});
}

/* ---------- 5 · con meno tempo: la stessa seduta accorciata ----------
   Il taglio guarda tre cose: quanto serve il gruppo nella settimana (le serie delle altre
   sedute del piano, come in adatta() di 23-generatore.js), il tipo di esercizio (prima restano
   i multiarticolari) e l'equilibrio della seduta (se c'e' una spinta resta la sua tirata).
   Prima si scende a 2 serie, poi si toglie un esercizio intero; il primo resta sempre. */
var REV_TEMPI=[20,30,45];
/* via=true: si decide se togliere l'esercizio intero (conta l'equilibrio della seduta); altrimenti una serie (conta il primo) */
function revValTaglio(x, i, lista, tot, via){
  var v=valoreTogli(x, tot, i===0), m=meta(x.n), pat=libInfo(x.n).pat, vivi=lista.filter(function(y){ return y.s>0; });
  v+=({comp:2, compl:0.8}[m.t]||0);
  if(!via) return v+(i===0? 1.5 : 0)-0.15*(x.s-SERIE_MIN);
  if(pat && vivi.filter(function(y){ return libInfo(y.n).pat===pat; }).length===1) v+=0.8;
  REV_COPPIE.forEach(function(c){ if(!c.a) return;
    var lato=c.a.indexOf(pat)>=0? "a" : c.b.indexOf(pat)>=0? "b" : null; if(!lato) return;
    var mio=lato==="a"? c.a : c.b, altro=lato==="a"? c.b : c.a;
    var nMio=vivi.filter(function(y){ return mio.indexOf(libInfo(y.n).pat)>=0; }).length, nAltro=vivi.filter(function(y){ return altro.indexOf(libInfo(y.n).pat)>=0; }).length;
    if(nAltro>0 && nMio===1) v+=1.5; });
  return v;
}
function revAccorcia(lista, T, fatte){
  var tot=Object.assign({}, fatte), cambi=[], lim=T*TOLL;
  lista.forEach(function(x){ aggiungiTot(tot, x, x.s); });
  var vivi=function(){ return lista.filter(function(y){ return y.s>0; }); };
  var piu=function(x, k){ x.s+=k; aggiungiTot(tot, x, k); };
  /* 1 · tutti verso 2 serie, prima quelli che valgono meno */
  var guard=80;
  while(minutiSeduta(lista)>lim && guard--){
    var b=null; lista.forEach(function(x, i){ if(x.s<=SERIE_MIN) return; var r=revValTaglio(x, i, lista, tot); if(!b || r<b.r) b={x:x, r:r}; });
    if(!b) break; piu(b.x, -1);
  }
  /* 2 · se non basta, via un esercizio intero (mai il primo, almeno 2 restano) */
  guard=20;
  while(minutiSeduta(lista)>lim && vivi().length>2 && guard--){
    var c=null; lista.forEach(function(x, i){ if(i===0 || x.s<=0) return; var r=revValTaglio(x, i, lista, tot, true); if(!c || r<c.r) c={x:x, r:r}; });
    if(!c) break; piu(c.x, -c.x.s); cambi.push({n:c.x.n, tipo:"via"});
  }
  /* 3 · il tempo avanzato torna in serie, a chi vale di piu' (fino alle serie del piano) */
  guard=40;
  while(guard--){
    var d=null; lista.forEach(function(x, i){ if(x.s<=0 || x.s>=x.sPiano) return;
      if(minutiSeduta(lista)+secSerie(x)/60>lim) return;
      var r=revValTaglio(x, i, lista, tot); if(!d || r>d.r) d={x:x, r:r}; });
    if(!d) break; piu(d.x, 1);
  }
  lista.forEach(function(x){ if(x.s>0 && x.s<x.sPiano) cambi.push({n:x.n, tipo:"meno", da:x.sPiano, a:x.s}); });
  return {lista:vivi(), cambi:cambi};
}
function revListaTempo(day, luogo, T){
  var base=(typeof listaPerOggi==="function"? listaPerOggi(day, luogo) : eserciziPer(day, luogo)).map(function(x){ return Object.assign({}, x, {s:x.s||3, sPiano:x.s||3}); });
  /* il resto della settimana: le serie delle altre sedute del piano */
  var fatte=revPianoGruppi(), qui=contributi(PLAN[day].ex);
  Object.keys(qui).forEach(function(g){ fatte[g]=Math.max(0, (fatte[g]||0)-qui[g]); });
  var wm=(typeof riscMinuti==="function")? riscMinuti(day, T) : warmMin(day);
  var r=revAccorcia(base, Math.max(10, T-wm+RISC_MIN), fatte);
  return {lista:r.lista, cambi:r.cambi, min:Math.round(minutiSeduta(r.lista)-RISC_MIN+wm)};
}

/* ---------- 6 · camminate e corse negli altri giorni ---------- */
var ATT_TIPI={camminata:"Camminata", "camminata svelta":"Camminata svelta", corsetta:"Corsetta", bici:"Bici", mobilita:"Mobilità"};
function attApplica(op){
  var t=String(op.tipo||"").toLowerCase(); if(!ATT_TIPI[t]) return;
  var g=(op.giorni||[]).filter(function(x){ return GG.indexOf(x)>=0; });
  if(!g.length){ delete ATT[t]; return; }
  ATT[t]={tipo:t, giorni:g, min:Math.max(5, Math.min(120, +op.min||30)), nota:op.nota||"", dal:(op._ts && dataOk(op._ts))? op._ts : ""};
}
function attOggi(data){
  data=data||today(); var gg=ggDi(data);
  return Object.keys(ATT).filter(function(t){ return ATT[t].giorni.indexOf(gg)>=0; }).map(function(t){ return ATT[t]; });
}
function attFatta(data, tipo){ var x=((S.attFatte||{})[data]||{})[tipo]; return x==null? null : x; }
function attSegna(tipo, min){
  var dt=today(); S.attFatte=S.attFatte||{}; S.attFatte[dt]=S.attFatte[dt]||{}; S.attFatte[dt][tipo]=min;
  var b=benOn(dt); if(b){ var a=S.attFatte[dt]; b.att=Object.keys(a).map(function(k){ return k+":"+a[k]; }).join(","); benTouch(dt); }
  cfgTocca("revisione"); save(); if(SYNC.on()) doPush(false);
}
function cardAttivita(){
  var xs=attOggi(); if(!xs.length) return "";
  var h='<div class="card"><div class="eyebrow glow">Oggi anche, dal coach</div>';
  xs.forEach(function(a){ var f=attFatta(today(), a.tipo);
    h+='<div class="between" style="margin-top:8px;gap:8px"><div><b>'+esc(ATT_TIPI[a.tipo])+' · '+a.min+'′</b>'+(a.nota? '<div class="xs mut">'+esc(a.nota)+'</div>' : '')+'</div>'+
      (f!=null? '<div class="xs" style="color:'+(f>0?'var(--ok)':'var(--mut)')+';font-weight:700">'+(f>0? 'fatta ✓' : 'non oggi')+'</div>'
        : '<div class="row" style="gap:6px;flex-shrink:0"><button class="btn sm ghost" data-a="attno" data-v="'+esc(a.tipo)+'">Non oggi</button><button class="btn sm" data-a="attsi" data-v="'+esc(a.tipo)+'" data-m="'+a.min+'">Fatta</button></div>')+'</div>';
  });
  return h+'</div>';
}
function attTesto(){
  var k=Object.keys(ATT), fatte=0, previste=0;
  for(var i=0;i<14;i++){ var d=stoGiorno(i); attOggi(d).forEach(function(a){ if(a.dal && s2d(d)<s2d(a.dal)) return; previste++; if(attFatta(d, a.tipo)>0) fatte++; }); }
  return k.length? k.map(function(t){ var a=ATT[t]; return ATT_TIPI[t]+" "+a.min+"′ "+a.giorni.join(", ")+(a.nota? " ("+a.nota+")" : ""); }).join(" · ")+" | ultimi 14 giorni: "+fatte+" fatte su "+previste : "nessuna";
}

/* ---------- 7 · la card «Seduta preparata» su Oggi ---------- */
function cardRevisione(day, luogo){
  if(!day || S.draft) return "";
  return '<div class="card" style="border-color:var(--glow)"><div class="between"><div class="eyebrow glow">Seduta '+day+' preparata</div><button class="xs b7 c-act" data-a="revperche">Come decide</button></div>'+
    revisioneCorpo(day, luogo)+'</div>';
}
/* 5.5: il contenuto della seduta preparata, per la card e per la coda delle decisioni */
function revisioneCorpo(day, luogo){
  var ps=revProposte(day), h="";
  if(ps.length){
    h+='<div class="xs mut my4-8">Dai tuoi progressi e dall\'equilibrio fra i gruppi. Quello che accetti entra nel piano: puoi cambiare idea fino a Inizia, poi si annulla da Coach.</div>';
    ps.forEach(function(x){
      h+='<div style="padding:8px 0;border-top:1px solid var(--line)"><div class="sm"><b>'+esc(x.t)+'</b></div><div class="xs mut mt4">'+esc(x.why)+'</div>'+revEffetto(x, day, luogo)+
        '<div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-a="revsi" data-d="'+day+'" data-v="'+esc(x.id)+'">Sì</button><button class="btn sm ghost" data-a="revno" data-d="'+day+'" data-v="'+esc(x.id)+'">No</button></div></div>';
    });
    if(ps.length>1) h+='<button class="btn pri mt8" data-a="revtutte" data-d="'+day+'">Accetta tutte ('+ps.length+')</button>';
  } else if(!revDecOggi(day).length) h+='<div class="sm mt8 c-ok">Nessun cambio: progressioni e gruppi sono in equilibrio per questa seduta.</div>';
  revDecOggi(day).forEach(function(k){ var x=S.revDec[k];
    h+='<div class="between" style="padding:8px 0;border-top:1px solid var(--line)"><div class="xs"><b>'+esc(revDecTesto(k, x))+'</b> · <span style="color:'+(x.r==="si"?"var(--ok)":"var(--mut)")+'">'+(x.r==="si"? "nel piano ✓" : "rifiutata")+'</span></div>'+
      '<button class="lnk sm" data-a="revx" data-v="'+esc(k)+'">Cambia idea</button></div>'; });
  return h;
}
function revMeno(day, luogo){
  var h='<div class="eyebrow amb">Meno tempo</div><h2 style="margin:3px 0 8px">Quanto hai?</h2>'+
    '<div class="xs mut">La stessa seduta, accorciata: restano gli esercizi che valgono di più per la settimana.</div>'+
    REV_TEMPI.map(function(t){ var r=revListaTempo(day, luogo, t);
      return '<button class="btn ghost" style="margin-top:8px;text-align:left" data-a="revtempo" data-d="'+day+'" data-l="'+luogo+'" data-v="'+t+'"><b>'+t+' minuti</b> · '+r.lista.length+' esercizi, '+r.lista.reduce(function(a,x){ return a+x.s; },0)+' serie</button>'; }).join("")+
    '<button class="btn ghost mt12" data-a="x">Annulla</button>';
  sheet(h);
}
function revTempoAnteprima(day, luogo, T){
  var r=revListaTempo(day, luogo, T);
  var h='<div class="eyebrow amb">Seduta '+day+' in '+T+' minuti</div><h2 style="margin:3px 0 8px">'+esc(PLAN[day].name)+'</h2>'+
    '<div class="xs mut">Riscaldamento '+((typeof riscMinuti==="function")? riscMinuti(day, T) : warmMin(day))+'′ compreso. Restano gli esercizi che valgono di più per la settimana; il primo resta sempre.</div><div class="card mt8">'+
    r.lista.map(function(x){ return '<div class="between sm" style="padding:5px 0"><span>'+esc(x.n)+'</span><b>'+x.s+'×'+x.lo+(x.hi!==x.lo? '-'+x.hi : '')+'</b></div>'; }).join("")+'</div>'+
    (r.cambi.length? '<div class="xs" style="color:var(--amb);margin-top:6px">'+esc(r.cambi.map(function(c){ return c.tipo==="via"? "senza "+c.n : c.n+" "+c.da+"→"+c.a+" serie"; }).join(" · "))+'</div>' : '')+
    '<div class="xs mut mt8">Circa '+r.min+' minuti.</div>'+
    '<button class="btn pri mt12" data-a="revtempook" data-d="'+day+'" data-l="'+luogo+'" data-v="'+T+'">Inizia questa</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>';
  sheet(h);
}
function revPerche(){
  sheet('<div class="eyebrow glow">Come l\'app prepara la seduta</div><h2 style="margin:3px 0 10px">Le regole</h2>'+
    '<div class="sm">'+esc(regTesto())+'</div>'+
    '<div class="gsez"><div class="sm"><b>Esercizi.</b> Un esercizio resta per un blocco di '+REG.bloccoMin+'-'+REG.bloccoMax+' settimane. Si propone di cambiarlo prima solo se è in stallo ('+REG.stallo+' sedute allo stesso carico senza chiudere il range), con uno dello stesso schema di movimento: variare in modo sistematico aiuta, ruotare spesso e a caso no (Kassiano 2022).</div></div>'+
    '<div class="gsez"><div class="sm"><b>Gruppi.</b> 10-20 serie dure a settimana per gruppo, core 6-12; le serie indirette valgono mezza (Pelland 2024). Si guarda la media delle ultime 2 settimane: sotto si aggiunge una serie, sopra se ne toglie una, prima sugli isolamenti.</div></div>'+
    '<div class="gsez"><div class="sm"><b>Equilibrio.</b> Spinta e tirata, orizzontale e verticale; davanti e dietro della coscia; spalla davanti e dietro. Se un lato supera l\'altro di '+String(REG.coppie).replace(".",",")+' volte, una serie in più al lato indietro. È una scelta del progetto, non una soglia degli studi.</div></div>'+
    '<div class="gsez"><div class="sm"><b>Tu decidi.</b> Ogni proposta è una modifica al piano che puoi rifiutare (non ritorna per 14 giorni) o annullare dallo storico. Il coach in chat le rivede ogni settimana e può cambiare queste regole.</div></div>'+
    '<button class="btn mt16" data-a="x">Chiudi</button>');
}

/* ---------- 8 · nel briefing: l'analisi per la revisione ---------- */
function revTestoCoach(){
  var L=["Analisi per la revisione delle sedute (regole: "+regTesto()+")"];
  L.push("Stato degli esercizi del piano:");
  var visti={};
  giorniTutti().forEach(function(d){ PLAN[d].ex.forEach(function(x){ if(visti[x.n]) return; visti[x.n]=1; var r=revEsercizio(x.n);
    L.push("- "+x.n+" ["+d+"]: "+REV_STATO[r.stato]+" · "+r.dato); }); });
  L.push("Gruppi, serie dure a settimana (ultime "+revSettimane().length+" settimane, dalla più recente; piano = previste in una settimana normale):");
  revGruppi().forEach(function(g){ L.push("- "+g.g+": "+(g.sett.length? g.sett.join(" · ") : "nessun dato")+" | media "+(g.media==null?"-":g.media)+" | piano "+g.piano+" | range "+g.range.join("-")+" | "+g.stato+
    " | allenato "+(g.freq==null?"-":String(g.freq).replace(".",","))+" volte/sett (bersaglio "+REG.freq+")"); });
  L.push("Coppie:");
  revCoppie().forEach(function(c){ L.push("- "+c.t+": "+c.testo+(c.squilibrio? " → SQUILIBRIO, indietro "+(c.indietro==="a"? c.na : c.nb) : " → ok")); });
  L.push("Proposte aperte per le prossime sedute (patch pronte; l'utente le vede prima di ogni seduta; ogni seduta è valutata da sola, accettata una proposta le altre si ricalcolano):");
  var tot=0;
  giorniBase().forEach(function(d){ revProposte(d).forEach(function(x){ tot++; L.push("- "+d+": "+x.t+" — "+x.why+" | "+JSON.stringify(x.ops)); }); });
  if(!tot) L.push("- nessuna");
  var dec=Object.keys(S.revDec||{}).filter(function(k){ return giorniFa(S.revDec[k].ts)<=14; });
  if(dec.length) L.push("Decisioni dell'utente sulle proposte, ultimi 14 giorni: "+dec.map(function(k){ return k.split("|").slice(1,3).join(" ")+" = "+S.revDec[k].r; }).join("; "));
  L.push("Camminate e corse del coach: "+attTesto());
  if(typeof riscTestoCoach==="function"){ L.push("Riscaldamento di ogni seduta (marcia + blocco schiena: cat-cow, rotazioni toraciche, bird-dog, side plank + wall slides e rotazioni dei pugni dalla routine gobba nelle sedute con spinte o tirate + attivazione dagli schemi; serie di avvicinamento spente di base dalla 5.14, si accendono con \"avvicinamento\": true):"); riscTestoCoach().forEach(function(x){ L.push("- "+x); }); }
  var wx=Object.keys(WARM_X); L.push("Riscaldamenti del coach: "+(wx.length? wx.map(function(k){ return (k==="*"? "tutte" : k)+" ("+WARM_X[k].map(function(x){ return x.n; }).join(", ")+")"; }).join("; ") : "quello di base in tutte le sedute"));
  return L;
}

/* ---------- tocchi ---------- */
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a, d=el.dataset.d, v=el.dataset.v;
  var riad=function(){ var r=(typeof settimanaRiadatta==="function")? settimanaRiadatta("revisione") : null; save(); return r? " · settimana riadattata" : ""; };
  if(a==="revsi"){ var n=revApplica(d, [v]); var t1=riad(); render(); toast((n? "Entrata nel piano: puoi cambiare idea fino a Inizia" : "Già decisa")+t1); return; }
  if(a==="revno"){ var tt=(revProposte(d).filter(function(x){ return x.id===v; })[0]||{}).t; revDecidi(v, "no", tt); save(); if(SYNC.on()) doPush(false); render(); toast("Va bene: non la ripropongo per 14 giorni"); return; }
  if(a==="revtutte"){ var k=revApplica(d, revProposte(d).map(function(x){ return x.id; })); var t2=riad(); render(); toast(k+" cambi entrati nel piano"+t2); return; }
  if(a==="revx"){ var esito=revCambia(v); if(esito==="ok"){ var t3=riad(); if(SYNC.on()) doPush(false); render(); toast("Proposta riaperta"+t3); } else toast(esito); return; }
  if(a==="revperche"){ revPerche(); return; }
  if(a==="revmeno"){ revMeno(d, el.dataset.l||"casa"); return; }
  if(a==="revtempo"){ revTempoAnteprima(d, el.dataset.l||"casa", +v); return; }
  if(a==="revtempook"){ var r=revListaTempo(d, el.dataset.l||"casa", +v); closeSheet(); startSession(d, false, false, el.dataset.l||"casa", r.lista); if(S.draft){ S.draft.tempo=+v; save(); render(); } return; }
  if(a==="attsi"){ attSegna(v, +el.dataset.m||1); render(); toast("Segnata"); return; }
  if(a==="attno"){ attSegna(v, 0); render(); return; }
});
