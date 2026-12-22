/* ============================================================
   MARKOUR (5.12, 5.13) — libreria, percorsi a lungo termine, blocchi di
   mobilita' e consigli, dallo studio del profilo @_markour_.
   Dati in 41-markour-dati.js, generato da tools/importa-markour.js.

   Regole dell'integrazione (prompt del 20/12/2026, fase 1):
   - niente di inventato: ogni numero viene da esercizi.json (con la fonte)
     o porta l'etichetta «regola Rachide»; dove i contenuti tacciono si dice
     «non specificato nei contenuti»;
   - le sedute Markour stanno in S.mk, fuori da S.log: non contano nelle
     sedute della settimana ne' nelle serie per gruppo, non toccano le ancora;
   - sul foglio vanno in App_Log con le colonne mk, grad, gi, mis, marg, dol,
     blocco, solo su queste righe (le altre righe non cambiano impronta);
   - il gradino non cambia mai da solo: l'app propone, tu confermi; il
     passaggio resta con data e gradino di provenienza (gruppo markour di App_Config);
   - percorsi con prerequisiti e flag di sicurezza; esercizi con flag spalle
     spenti finche' non li accendi tu.
   Il piano e la scheda Oggi non cambiano: li cambia il piano di integrazione
   del coach, dopo la tua approvazione (fase 2).

   Fase 2 (5.15, approvata il 22/12/2026):
   - catene del coach per L-sit, planche, front lever, back lever e trazione a un
     braccio: ogni gradino dice se viene da Markour o dal coach (tools/importa-markour.js);
   - prerequisiti letti dallo storico, un test alle parallele e il via libera spalle
     che segni tu, con la data (S.mkStato._via, S.mkStato._test: gruppo markour);
   - due regole del coach: reflusso (niente testa in giu' o addome compresso a meno
     di 2 ore dal pasto pieno o con bruciore >= 2 oggi) e readiness (in una giornata
     da gestire i percorsi skill si fermano, la mobilita' no);
   - in Oggi: routine gobba dopo A, C e D, retrazione del mento ogni giorno, L-sit
     dopo B e D quando il percorso e' attivo.
   ============================================================ */

var MK_IDX={}; MARKOUR.forEach(function(e){ MK_IDX[e.id]=e; });
if(!Array.isArray(S.mk)) S.mk=[];
function mkEx(id){ return MK_IDX[id]||null; }
var MK_CAT=[["spinta","Spinta"],["trazione","Trazione"],["gambe","Gambe"],["core","Core"],["mobilità","Mobilità"],["skill","Skill"]];
var MK_FLAG={spalle:"spalle", polsi:"polsi", gomiti:"gomiti", lombare:"zona lombare", impatto:"impatto (salti)", reflusso:"reflusso"};
var MK_AVVISO="Carico elevato su spalle e polsi. Attiva solo con prerequisiti completi e senza dolore.";
var MK_AVVISO_SPALLE="Carico elevato sulle spalle. Attiva solo senza dolore.";
var MK_NS="non specificato nei contenuti";
var MK_UI={lib:"rachide", cat:"tutte", q:"", sez:"perc"};
var MK_REG=null, MK_CRONO={t0:0, iv:0};

/* ---------- stato: gradino, attivazione, storia dei passaggi ---------- */
function mkStVuoto(){ return {gi:0, dal:"", on:null, storia:[], no:{}}; }
function mkSt(id){ return (S.mkStato||{})[id] || mkStVuoto(); }
function mkStW(id){
  S.mkStato=S.mkStato||{};
  var s=S.mkStato[id]=S.mkStato[id]||mkStVuoto();
  s.storia=s.storia||[]; s.no=s.no||{}; return s;
}
function mkGi(id){ var e=mkEx(id), g=+mkSt(id).gi||0; return e? Math.max(0, Math.min(g, e.progressioni.length-1)) : 0; }
function mkFlagHa(e, k){ return e.rx.flag.some(function(f){ return f.k===k; }); }
/* attivo = si registra. Senza flag spalle: subito. Con flag spalle e i percorsi: solo dopo che lo attivi tu. */
function mkAttivo(id){
  var e=mkEx(id); if(!e || !e.rx.proponibile) return false;
  var on=mkSt(id).on;
  if(e.rx.percorso || !e.rx.attivo) return on===true;
  return on!==false;
}
function mkSalva(){
  if(typeof cfgTocca==="function") cfgTocca("markour");
  save(); if(SYNC.on() && typeof doPush==="function") doPush(false);
}

/* ---------- gradini, misura, regola applicata ---------- */
function mkGr(id, gi){ var e=mkEx(id); return e && e.progressioni[gi]? {p:e.progressioni[gi], rx:e.rx.gr[gi]} : null; }
/* reps o secondi: lo dice il gradino. Il gradino «misto» senza range e' un prerequisito, non si registra */
function mkMis(id, gi){
  var g=mkGr(id, gi); if(!g) return null;
  if(g.rx.range) return g.rx.range.u;
  return g.rx.tipo==="misto"? null : g.rx.tipo;
}
function mkUnita(u, n){ return u==="secondi"? (n===1? "secondo" : "secondi") : (n===1? "ripetizione" : "ripetizioni"); }
function mkRangeTxt(r){ return r? r.s+" × "+(r.lo===r.hi? r.lo : r.lo+"-"+r.hi)+(r.u==="secondi"? " s" : " rip.") : ""; }
function mkRangeOrig(r){
  if(!r) return "";
  if(r.o==="markour") return "dosaggio Markour"+(r.generale? ", generale e non del singolo gradino" : "")+(r.nota? " · "+r.nota : "");
  if(r.o==="misto") return "criterio Markour · "+r.nota;
  if(r.o==="coach") return "catena del coach · "+r.nota;
  return "range Rachide (non dichiarato da Markour)";
}
function mkVoceTxt(v){ return (v.serie? v.serie+" serie da almeno " : "almeno ")+v.min+" "+mkUnita(v.u, v.min)+(v.serie? "" : " in una serie"); }
function mkRegola(id, gi){
  var g=mkGr(id, gi); if(!g) return null;
  var c=g.rx.crit, r=g.rx.range;
  if(c.o==="markour") return {k:"markour", nome:"criterio Markour",
    testo:c.voci.map(mkVoceTxt).join(" e ")+", per 2 sedute di fila (le 2 sedute sono regola Rachide)"};
  return {k:"rachide", nome:"regola Rachide (criterio non dichiarato nei contenuti)",
    testo: r? "tetto del range, "+r.hi+" "+mkUnita(r.u, r.hi)+(r.s>=3? " in almeno 3 serie" : " in tutte le "+r.s+" serie")+
      (r.u==="reps"? " con RIR ≥ 1" : " senza arrivare al cedimento tecnico")+", per 2 sedute di fila (doppia progressione)" : "nessun range: decide il coach"};
}

/* ---------- storico: per esercizio e per gradino (id + nome del gradino) ---------- */
function mkVals(r){ return (r.reps||[]).map(Number).filter(function(v){ return isFinite(v) && v>0; }); }
function mkRighe(id){
  return (S.mk||[]).filter(function(r){ return r.mk===id && !r.blocco; })
    .sort(function(a,b){ return (s2d(a.date)-s2d(b.date)) || (String(a.id)<String(b.id)? -1 : 1); });
}
/* una seduta per giorno: se registri due volte lo stesso giorno vale l'ultima */
function mkSedute(righe){
  var per={}, ord=[];
  righe.forEach(function(r){ if(!(r.date in per)) ord.push(r.date); per[r.date]=r; });
  return ord.map(function(d){ return per[d]; });
}
function mkDelGradino(id, gi){
  var e=mkEx(id); if(!e) return [];
  var nomi=e.progressioni.map(function(p){ return p.nome; }), nome=nomi[gi];
  /* se un nuovo import rinomina il gradino, vale la posizione */
  return mkRighe(id).filter(function(r){ return r.grad===nome || (nomi.indexOf(r.grad)<0 && +r.gi===gi); });
}

/* ---------- criterio di passaggio su una seduta ---------- */
function mkCriterioOk(id, gi, r){
  var g=mkGr(id, gi); if(!g) return false;
  var c=g.rx.crit, v=mkVals(r), u=r.mis;
  if(!v.length) return false;
  if(c.o==="markour"){
    if(c.voci.some(function(x){ return x.u!==u; })) return false;   /* voce in un'altra misura: non si legge da questa seduta */
    return c.voci.every(function(x){ var n=v.filter(function(y){ return y>=x.min; }).length; return x.serie? n>=x.serie : n>=1; });
  }
  var rg=g.rx.range; if(!rg || rg.u!==u) return false;
  if(!isTop(v, rg.hi, rg.s)) return false;
  if(u==="reps"){
    var rr=(r.rirs||[]).filter(function(x){ return x!==null && x!==undefined && x!==""; }).map(Number);
    if(!rr.length) return r.rir!=null && +r.rir>=1;
    return Math.min.apply(null, rr)>=1;
  }
  var mg=(r.marg||[]).filter(function(x){ return x!==null && x!==undefined && x!==""; }).map(Number);
  return !mg.length || Math.min.apply(null, mg)>=1;
}
/* chiude il minimo: ogni serie (fino a quelle del range) arriva almeno al basso del range */
function mkChiudeMin(id, gi, r){
  var g=mkGr(id, gi), rg=g && g.rx.range; if(!rg) return true;
  var v=mkVals(r); if(!v.length) return false;
  return v.filter(function(x){ return x>=rg.lo; }).length>=Math.min(rg.s, v.length);
}
function mkRegressione(id, gi, causa){
  var e=mkEx(id);
  var perche= causa==="dolore"? "hai segnato dolore nell'ultima seduta" : "nelle ultime 2 sedute al gradino non hai chiuso il minimo del range";
  if(gi>0) return {a:gi-1, da:gi, causa:causa, perche:perche, testo:"torna al gradino «"+e.progressioni[gi-1].nome+"», il precedente della catena"};
  var reg=(e.regressioni||[]).filter(function(x){ return !/non specificat/i.test(x); });
  return {a:null, da:gi, causa:causa, perche:perche, voci:reg,
    testo: reg.length? "variante più leggera dichiarata: "+reg.join("; ") : "regressione "+MK_NS+": fermati su questo esercizio (regola Rachide)"};
}
/* proposta del giorno per un esercizio: avanzare, tornare indietro, fermarsi per dolore.
   Dolore (regola Rachide 15): qualsiasi dolore sospende l'avanzamento e propone la regressione;
   da 3 in su, o in aumento in 2 sedute, consiglia di sospendere e di parlarne con chi ti segue. */
function mkValuta(id){
  var e=mkEx(id); if(!e) return null;
  var gi=mkGi(id), st=mkSt(id), tutte=mkSedute(mkRighe(id)), qui=mkSedute(mkDelGradino(id, gi));
  var out={gi:gi, n:qui.length, ult:tutte[tutte.length-1]||null, regola:mkRegola(id, gi), fine:gi>=e.progressioni.length-1,
    avanza:null, regredisci:null, dolore:null, sospeso:false};
  var soglia=(typeof STO_DOLORE!=="undefined")? STO_DOLORE : 3;
  var d2=tutte.slice(-2).map(function(r){ return +r.dol||0; }), dl=d2.length? d2[d2.length-1] : 0;
  if(dl>0){
    var sale=d2.length===2 && d2[0]>0 && d2[1]>d2[0];
    out.sospeso=true;
    out.dolore={v:dl, zona:out.ult.dolz||"", forte:dl>=soglia || sale, sale:sale};
    out.regredisci=mkRegressione(id, gi, "dolore");
    out.regredisci.ref=out.ult.id;
    return out;
  }
  var u2=qui.slice(-2);
  if(u2.length===2){
    var ok=u2.every(function(r){ return mkCriterioOk(id, gi, r) && !(+r.dol); });
    if(ok && !out.fine && e.rx.passaggi) out.avanza={a:gi+1, da:gi, regola:out.regola, ref:u2[1].id};
    else if(!ok && u2.every(function(r){ return !mkChiudeMin(id, gi, r); })){ out.regredisci=mkRegressione(id, gi, "minimo"); out.regredisci.ref=u2[1].id; }
  }
  /* una proposta rifiutata torna solo con una seduta nuova */
  if(out.avanza && st.no.av===out.avanza.ref) out.avanza=null;
  if(out.regredisci && st.no.re===out.regredisci.ref) out.regredisci=null;
  return out;
}
function mkCambiaGradino(id, a, tipo, regola){
  var e=mkEx(id); if(!e || a==null || a<0 || a>=e.progressioni.length) return false;
  var st=mkStW(id), da=mkGi(id);
  if(a===da) return false;
  st.storia.push({tipo:tipo, da:da, a:a, daNome:e.progressioni[da].nome, aNome:e.progressioni[a].nome, data:today(), regola:regola||""});
  if(st.storia.length>60) st.storia=st.storia.slice(-60);
  st.gi=a; st.dal=today(); st.no={};
  mkSalva(); return true;
}
function mkRifiuta(id, tipo){
  var v=mkValuta(id), p=tipo==="av"? v.avanza : v.regredisci; if(!p) return false;
  mkStW(id).no[tipo]=p.ref; mkSalva(); return true;
}

/* ---------- percorsi: prerequisiti e attivazione ---------- */
/* ---------- 5.15: via libera spalle e test, segnati da te (gruppo markour) ---------- */
var MK_VIA={spalle:"Via libera spalle", estensione:"Via libera all'estensione della spalla a fine corsa"};
function mkVia(k){ var v=((S.mkStato||{})._via||{})[k]; return v && v.dal? v : null; }
function mkSegnaVia(k, dal){
  if(!MK_VIA[k]) return false;
  S.mkStato=S.mkStato||{}; var v=S.mkStato._via=S.mkStato._via||{};
  if(k==="estensione" && !mkVia("spalle")) return false;     /* l'estensione si aggiunge al via libera spalle */
  v[k]={dal:dal||today(), segnato:today()};
  mkSalva(); return true;
}
function mkTogliVia(k){
  var v=(S.mkStato||{})._via; if(!v || !v[k]) return false;
  delete v[k]; if(k==="spalle") delete v.estensione;
  mkSalva(); return true;
}
function mkTest(k){ var t=((S.mkStato||{})._test||{})[k]; return t && +t.v>0? t : null; }
function mkSegnaTest(k, v, dol){
  v=mkNum(v); if(v==null || v<=0 || v>600) return false;
  S.mkStato=S.mkStato||{}; var t=S.mkStato._test=S.mkStato._test||{};
  var old=t[k];
  /* vale il meglio senza dolore: una prova con dolore non lo sostituisce */
  if(!(+dol>0) && (!old || v>=+old.v || +old.dol>0)) t[k]={v:v, data:today(), dol:0};
  else if(!old) t[k]={v:v, data:today(), dol:+dol||0};
  mkSalva(); return true;
}

/* la miglior serie: libreria Markour (gradino indicato), piano Rachide (nomi equivalenti),
   test segnati. Con v.serie conta la serie numero v.serie della seduta (3 × 45 s: la terza migliore). */
function mkSerieMigliore(vals, n){ var a=vals.slice().sort(function(x,y){ return y-x; }); return n? (a.length>=n? a[n-1] : 0) : (a[0]||0); }
function mkMigliore(v){
  var best=0, da="";
  if(v.test){ var t=mkTest(v.test); if(t && !(+t.dol>0)){ best=+t.v; da=t.data+" · test"; } }
  if(v.id) (S.mk||[]).forEach(function(r){
    if(r.mk!==v.id || r.blocco || r.mis!==v.u) return;
    var gi=+r.gi; if(v.gi!=null && gi!==v.gi) return; if(v.gidal!=null && gi<v.gidal) return;
    var m=mkSerieMigliore(mkVals(r), v.serie); if(m>best){ best=m; da=r.date+" · "+r.grad; }
  });
  (v.rachide||[]).forEach(function(n){
    var per={};     /* la misura (ripetizioni o secondi) la dice la voce: i nomi sono scelti per quella */
    S.log.forEach(function(r){ if(r.ex!==n) return; (per[r.date]=per[r.date]||[]).push.apply(per[r.date], (r.reps||[]).map(Number).filter(function(x){ return isFinite(x) && x>0; })); });
    Object.keys(per).forEach(function(d){ var m=mkSerieMigliore(per[d], v.serie); if(m>best){ best=m; da=d+" · "+n+" (piano)"; } });
  });
  return {v:best, da:da};
}
function mkReflMedia(){ return (typeof mediaUltimi==="function")? mediaUltimi("reflmax", 7) : null; }
function mkVoceOk(v){
  if(v.via){ var x=mkVia(v.via); return Object.assign({}, v, {ok:!!x, dal:x? x.dal : ""}); }
  if(v.reflusso!=null){ var m=mkReflMedia(); return Object.assign({}, v, {ok:m!=null && m<=v.reflusso, media:m}); }
  var b=mkMigliore(v); return Object.assign({}, v, {migliore:b.v, da:b.da, ok:b.v>=v.min});
}
function mkVoceStato(v){
  if(v.via) return v.ok? "segnato, dal "+v.dal : "non ancora segnato";
  if(v.reflusso!=null) return v.media==null? "media dei 7 giorni: mancano i dati" : "media dei 7 giorni: "+dec(r1(v.media));
  return "il tuo meglio: "+(v.migliore? v.migliore+" "+mkUnita(v.u, v.migliore) : "nessuna registrazione");
}
function mkPrereq(id){
  var e=mkEx(id), p=e && e.rx.prereq; if(!p) return null;
  var voci=p.voci.map(mkVoceOk);
  return {ok:voci.every(function(v){ return v.ok; }), voci:voci, parte:p.parte};
}
function mkAvvisoDi(e){
  var sp=mkFlagHa(e, "spalle"), po=mkFlagHa(e, "polsi");
  if(e.rx.percorso && (sp || po)) return MK_AVVISO;
  if(sp && po) return MK_AVVISO;
  return sp? MK_AVVISO_SPALLE : "";
}
function mkPuoAttivare(id){
  var e=mkEx(id); if(!e) return {ok:false, perche:"Esercizio sconosciuto."};
  if(!e.rx.proponibile) return {ok:false, perche:e.rx.perche};
  if(e.rx.catena==="da-definire") return {ok:false, catena:true,
    perche:"Prerequisiti e varianti per livello: "+MK_NS+". Qui c'è lo schema dichiarato. "+(e.rx.catenaNota || "La catena del coach arriva col piano di integrazione e si attiva dopo la tua approvazione.")};
  var p=mkPrereq(id);
  if(p && !p.ok){
    var manca=p.voci.filter(function(v){ return !v.ok; });
    return {ok:false, prereq:p,
      perche:(manca.some(function(v){ return v.o!=="coach"; })? "Prerequisiti dichiarati non ancora raggiunti: " : "Prerequisiti del coach non ancora raggiunti: ")+
        manca.map(function(v){ return v.testo+" ("+mkVoceStato(v)+")"; }).join("; ")+"."};
  }
  return {ok:true, avviso:mkAvvisoDi(e), prereq:p};
}
function mkAttiva(id, confermato){
  var p=mkPuoAttivare(id); if(!p.ok) return p;
  if(p.avviso && !confermato) return {ok:false, chiediConferma:true, avviso:p.avviso};
  var e=mkEx(id), st=mkStW(id), pr=e.rx.prereq;
  st.on=true;
  if(pr && (+st.gi||0)<pr.parte){ st.gi=pr.parte; st.dal=today(); }
  st.storia.push({tipo:"attiva", data:today(), a:+st.gi||0, aNome:e.progressioni[+st.gi||0].nome, regola:pr? "prerequisiti dichiarati raggiunti" : ""});
  mkSalva(); return {ok:true};
}
function mkDisattiva(id){
  var st=mkStW(id); st.on=false; st.storia.push({tipo:"disattiva", data:today()});
  mkSalva(); return true;
}

/* ---------- 5.15: due regole del coach sui percorsi ----------
   Reflusso (base: regola 52 e l'avviso sul reflusso di Rachide): gli esercizi col flag
   reflusso (testa in giu' o addome compresso) non si propongono a meno di 2 ore dalla
   fine del pasto pieno, ne' con bruciore >= 2 oggi.
   Readiness: in una giornata da gestire i percorsi skill non si propongono; la mobilita' si'.
   Non bloccano la registrazione: la decisione resta tua. */
var MK_PASTO_ORE=2, MK_BRUCIORE=2;
function mkOraOra(){ var d=new Date(); return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2); }
function mkMinuti(t){ var a=String(t||"").split(":"); return a.length===2? (+a[0])*60+(+a[1]) : null; }
function mkPastoVicino(){
  if(typeof cibOraPasto!=="function") return null;
  var ora=mkOraOra(), p=null; try{ p=cibOraPasto(today(), ora); }catch(e){ p=null; }
  if(!p) return null;
  var dm=mkMinuti(ora)-mkMinuti(p); if(dm<0 || dm>=MK_PASTO_ORE*60) return null;
  var fine=mkMinuti(p)+MK_PASTO_ORE*60;
  return {pasto:p, dopo:("0"+Math.floor(fine/60)%24).slice(-2)+":"+("0"+fine%60).slice(-2)};
}
function mkBrucioreOggi(){ var b=(typeof benOn==="function")? benOn(today()) : null; return (b && typeof reflDi==="function")? reflDi(b) : null; }
function mkRegoleOggi(id){
  var e=mkEx(id), out=[]; if(!e) return {ok:true, motivi:out};
  if(e.rx.percorso && e.categoria!=="mobilità" && typeof statoOggi==="function"){
    var st=null; try{ st=statoOggi(); }catch(x){ st=null; }
    if(st && st.lvl>=2) out.push({k:"readiness", t:"giornata da gestire: oggi i percorsi skill si fermano, la mobilità no (regola del coach)"});
  }
  if(mkFlagHa(e, "reflusso")){
    var br=mkBrucioreOggi();
    if(br!=null && br>=MK_BRUCIORE) out.push({k:"bruciore", t:"bruciore di oggi "+br+": niente testa in giù o addome compresso (regola del coach)"});
    var pv=mkPastoVicino();
    if(pv) out.push({k:"pasto", t:"pasto pieno alle "+pv.pasto+": aspetta fino alle "+pv.dopo+" (regola 52)"});
  }
  return {ok:!out.length, motivi:out};
}

/* ---------- registrazione ---------- */
function mkPuoRegistrare(id, gi){
  var e=mkEx(id); if(!e) return {ok:false, perche:"Esercizio sconosciuto."};
  if(!e.rx.proponibile) return {ok:false, perche:e.rx.perche};
  if(!mkAttivo(id)) return {ok:false, perche: e.rx.percorso? "Attiva prima il percorso." : "Esercizio spento per il flag spalle: lo accendi tu dalla scheda."};
  if(!mkMis(id, gi)) return {ok:false, perche:"Questo gradino è il prerequisito del percorso: si registra sugli esercizi che lo compongono."};
  return {ok:true};
}
function mkNomeRiga(e, gi){ return "Markour · "+e.nome_it+(e.progressioni_dichiarate || e.progressioni.length>1? " — "+e.progressioni[gi].nome : ""); }
function mkNum(x){ return (x===""||x===null||x===undefined||!isFinite(+x))? null : +x; }
/* o: {id, gi?, vals[], rirs[], marg[], dol, zona, note, date?} */
function mkRegistra(o){
  var id=o.id, e=mkEx(id), gi=(o.gi==null? mkGi(id) : +o.gi);
  var chk=mkPuoRegistrare(id, gi); if(!chk.ok) return chk;
  var u=mkMis(id, gi), vals=[], rirs=[], marg=[];
  (o.vals||[]).forEach(function(v, i){ v=mkNum(v); if(v==null || v<=0) return;
    vals.push(v); rirs.push(mkNum((o.rirs||[])[i])); marg.push(mkNum((o.marg||[])[i])); });
  if(!vals.length) return {ok:false, perche:"Scrivi almeno una serie."};
  if(vals.some(function(v){ return u==="reps"? v>200 : v>1800; })) return {ok:false, perche:"Un valore è fuori misura: controlla."};
  if(u==="reps" && rirs.some(function(x){ return x==null; })) return {ok:false, perche:"Segna il RIR di ogni serie: serve alla doppia progressione."};
  var dol=Math.max(0, Math.min(10, +o.dol||0)), date=o.date||today();
  var r={id:uid("m"), w:weekOf(date), date:date, day:"MK", ex:mkNomeRiga(e, gi), mk:id, grad:e.progressioni[gi].nome, gi:gi, mis:u,
    reps:vals, rir:u==="reps"? Math.min.apply(null, rirs) : null, rirs:u==="reps"? rirs : null,
    marg:u==="secondi" && marg.some(function(x){ return x!=null; })? marg : null,
    dol:dol, dolz:dol>0? (o.zona||"altro")+":"+dol : "", note:String(o.note||"").trim(), blocco:"", top:false};
  r.top=mkCriterioOk(id, gi, r);
  S.mk=S.mk||[]; S.mk.push(r);
  save(); if(SYNC.on() && typeof doPush==="function") doPush(false);
  return {ok:true, riga:r, val:mkValuta(id)};
}
async function mkCancellaRiga(id){
  var r=(S.mk||[]).filter(function(x){ return x.id===id; })[0]; if(!r) return false;
  S.mk=S.mk.filter(function(x){ return x.id!==id; });
  save();
  if(SYNC.on() && SYNC.pushDelete){ try{ await SYNC.pushDelete({log:[id]}); }catch(e){ toast("Sul foglio resta: "+(e.message||e)); } }
  return true;
}

/* ---------- blocchi di mobilita' e postura: spunta del giorno ---------- */
function mkBlocco(k){ return MARKOUR_BLOCCHI.filter(function(b){ return b.k===k; })[0]||null; }
function mkVoceAttiva(v){ var e=mkEx(v.id); return !!e && (e.rx.attivo || mkSt(v.id).on===true); }
function mkBloccoRiga(k, id, gi, date){
  return (S.mk||[]).filter(function(r){ return r.blocco===k && r.mk===id && +r.gi===gi && r.date===date; })[0]||null;
}
function mkSegnaBlocco(k, id, gi, sec, date){
  date=date||today();
  var b=mkBlocco(k), e=mkEx(id); if(!b || !e) return null;
  var c=mkBloccoRiga(k, id, gi, date);
  if(c){ mkCancellaRiga(c.id); return false; }
  var u=mkMis(id, gi)||"reps", s=mkNum(sec);
  var r={id:uid("m"), w:weekOf(date), date:date, day:"MB", ex:"Markour · "+b.nome+" — "+e.nome_it, mk:id, grad:e.progressioni[gi].nome, gi:gi, mis:u,
    reps:s && s>0? [s] : [], rir:null, rirs:null, marg:null, dol:0, dolz:"", note:"fatto", blocco:k, top:false};
  S.mk=S.mk||[]; S.mk.push(r);
  save(); if(SYNC.on() && typeof doPush==="function") doPush(false);
  return true;
}
function mkBloccoGiorno(k, date){
  var b=mkBlocco(k); date=date||today();
  var voci=b.voci.filter(mkVoceAttiva), fatti=voci.filter(function(v){ return mkBloccoRiga(k, v.id, v.gi, date); });
  return {fatti:fatti.length, tot:voci.length, spente:b.voci.length-voci.length, completo:voci.length>0 && fatti.length===voci.length};
}
function mkBloccoSettimana(k, w){
  w=w||weekOf(today());
  return dateSettimana(w).filter(function(d){ return mkBloccoGiorno(k, d).completo; }).length;
}

/* ---------- traguardo dichiarato: full body intermedio ---------- */
function mkTraguardo(t){
  var voci=t.voci.map(function(v){ var b=mkMigliore(v); return Object.assign({}, v, {migliore:b.v, ok:b.v>=v.min}); });
  return {voci:voci, fatti:voci.filter(function(v){ return v.ok; }).length};
}

/* ---------- sincronizzazione: le righe Markour in App_Log ---------- */
function mkRigaFoglio(r){
  return {id:r.id, w:r.w, date:r.date, day:r.day, ex:r.ex, gruppo:"markour", side:"", band:"", load:0,
    reps:(r.reps||[]).join("|"), serie:(r.reps||[]).length, tot:(r.reps||[]).reduce(function(a,b){ return a+b; }, 0), vol:0, carichi:"",
    rir:(r.rir==null? "" : r.rir), rirs:(r.rirs||[]).map(function(x){ return x==null? "" : x; }).join("|"), top:r.top? "Sì" : "No",
    note:r.note||"", rec:"", duro:"", dolz:r.dolz||"", tec:"",
    mk:r.mk, grad:r.grad, gi:r.gi, mis:r.mis, marg:(r.marg||[]).map(function(x){ return x==null? "" : x; }).join("|"), dol:r.dol||0, blocco:r.blocco||""};
}
function mkLista(v, vuoti){
  if(v===null || v===undefined || v==="") return vuoti? null : [];
  if(typeof v==="number") return [v];
  return String(v).split("|").map(function(x){ return x===""? null : +String(x).replace(",", "."); });
}
function mkDaFoglio(r){
  var reps=(mkLista(r.reps)||[]).filter(function(x){ return x!=null && isFinite(x); });
  var rirs=mkLista(r.rirs, true), marg=mkLista(r.marg, true);
  return {id:String(r.id||uid("m")), w:+r.w||weekOf(r.date), date:r.date, day:r.day||"MK", ex:r.ex||"", mk:String(r.mk), grad:String(r.grad||""),
    gi:+r.gi||0, mis:r.mis==="secondi"? "secondi" : "reps", reps:reps, rir:(r.rir===""||r.rir==null)? null : +r.rir, rirs:rirs, marg:marg,
    dol:+r.dol||0, dolz:r.dolz? String(r.dolz) : "", note:r.note||"", blocco:r.blocco? String(r.blocco) : "", top:r.top===true||r.top==="Sì"};
}
(function(){
  var payload=SYNC.payloadAll, adotta=SYNC.adopt;
  SYNC.payloadAll=function(){
    var p=payload.apply(this, arguments);
    p.log=(p.log||[]).concat((S.mk||[]).map(mkRigaFoglio));
    return p;
  };
  SYNC.adopt=function(d, t0){
    var mk=null;
    if(d && Array.isArray(d.log)){
      mk=d.log.filter(function(r){ return r && r.mk; });
      d=Object.assign({}, d, {log:d.log.filter(function(r){ return !(r && r.mk); })});
    }
    var esito=adotta.call(this, d, t0);
    if(mk) S.mk=this.fuse(mk.map(mkDaFoglio), S.mk||[], function(r){ return String(r.id||""); }, "App_Log");
    return esito;
  };
})();
/* gradini, attivazioni e storia dei passaggi: gruppo «markour» di App_Config */
CFG_GRUPPI.markour=function(){ return S.mkStato||{}; };
(function(){
  var applica=cfgApplica;
  cfgApplica=function(g, v){
    if(g==="markour"){ if(v && typeof v==="object" && !Array.isArray(v)) S.mkStato=v; return; }
    return applica(g, v);
  };
})();

/* ---------- 5.13: esercizi Markour nel ripianificatore ----------
   Approvato il 20/12/2026: gli esercizi Markour entrano nel piano tenendo
   l'equilibrio dei gruppi e gli attrezzi del giorno. MARKOUR_LIB (generato, con la fonte)
   li porta nella libreria di Rachide: catalogo, scheda tecnica, note del coach, serie
   indirette, esercizi per riempire i gruppi fuori casa (RIEMPI), sostituti fuori casa
   (LIB_ALT) e passo dopo in una catena (VARIANTI). Lo storico e' quello del piano (S.log),
   non S.mk: contano nelle serie per gruppo. Un nome gia' presente non si tocca, una catena
   o un sostituto gia' scritti nemmeno. */
var MK_LIB={};
function mkLibDi(id){ return Object.keys(MK_LIB).map(function(n){ return MK_LIB[n]; }).filter(function(x){ return x.mk.id===id; }); }
(function mkLibCarica(){
  (typeof MARKOUR_LIB!=="undefined"? MARKOUR_LIB : []).forEach(function(x){
    var n=x.n, l=x.lib;
    if(LIB[n] || !mkEx(x.mk.id)) return;
    LIB[n]=Object.assign({mk:x.mk.id}, l);
    MK_LIB[n]=x;
    var ex={g:l.g, t:l.t, eq:l.eq, pat:l.pat, lib:true, mk:x.mk.id};
    if(l.uni) ex.uni=true;
    if(!EX[n]) EX[n]=ex;
    var tec={}; ["da","nota","corpo","mov","m","m2","err","no"].forEach(function(k){ if(l[k]!==undefined) tec[k]=l[k]; });
    if(!TEC[n]) TEC[n]=tec;
    var td=tecDef(n), e0=((td && td.err)||[])[0]||["",""];
    if(!G[n]) G[n]={p:l.p, f:l.f, e:e0[0], c:e0[1]};
    if(x.ind && !IND[n]) IND[n]=x.ind;
    Object.keys(x.riempi||{}).forEach(function(g){ x.riempi[g].forEach(function(luogo){
      var r=RIEMPI[g]=RIEMPI[g]||{}; r[luogo]=r[luogo]||[]; if(r[luogo].indexOf(n)<0) r[luogo].push(n); }); });
    (x.sostituisce||[]).forEach(function(b){ if(!LIB_ALT[b] && !ALT[b]) LIB_ALT[b]={bande:n, corpo:n}; });
    if(x.dopo && !VARIANTI[x.dopo.da]) VARIANTI[x.dopo.da]={next:n, come:x.dopo.come};
  });
})();
/* sulla scheda tecnica di Rachide: il collegamento alla scheda Markour con la fonte */
(function(){
  var orig=tecScheda;
  tecScheda=function(n){
    var h=orig.apply(this, arguments), x=MK_LIB[n];
    if(!h || !x) return h;
    return '<div class="sm mt8">Dalla libreria Markour · <button class="b7 c-act" data-a="mkapri" data-v="'+esc(x.mk.id)+'">scheda «'+esc(x.mk.nome)+'» ›</button> · <a href="'+esc(x.mk.fonte)+'" target="_blank" rel="noopener">fonte</a></div>'+h;
  };
})();

/* 5.14: una voce del riscaldamento presa da Markour. La riga dice da quale scheda viene, la sua dose e la
   fonte; il testo fra virgolette e' quello della scheda. In guida (corta=true) niente bottone: aprire la
   scheda chiuderebbe il riscaldamento a tempo, resta il link alla fonte. */
function mkRiscRiga(id, dose, corta){
  var e=mkEx(id); if(!e) return "";
  var es=(e.esecuzione||[]).filter(function(t){ return t && !/non specificato/i.test(t); })[0]||"";
  es=es.replace(/\s*\((dichiarato|mostrato)[^)]*\)\.?$/i, "").replace(/:\s*con questo[^.]*rinforzi\.?$/i, "");
  var rx=(e.dosaggio_tipo||"").replace(/\s*\((dichiarato|mostrato)[^)]*\)\.?$/i, "");
  return '<div class="flag info mb8"><div><b>Da Markour</b> «'+esc(es)+'»'+
    '<div class="xs mut mt4">Dose Markour: '+esc(rx)+'. Qui: '+esc(dose||"")+'</div>'+
    '<div class="xs mt4">'+(corta? '' : '<button class="b7 c-act" data-a="mkapri" data-v="'+esc(id)+'">scheda «'+esc(e.nome_it)+'» ›</button> · ')+
    '<a href="'+esc(e.fonte)+'" target="_blank" rel="noopener">fonte</a> · figura e numeri sul corpo: Rachide</div></div></div>';
}

/* ---------- briefing per il coach: solo se c'e' attivita' Markour ---------- */
function mkBriefing(){
  var righe=(S.mk||[]), stati={};
  Object.keys(S.mkStato||{}).forEach(function(k){ if(k.charAt(0)!=="_") stati[k]=S.mkStato[k]; });
  var ids=Object.keys(MK_IDX).filter(function(id){
    var r=mkRighe(id); return mkSt(id).on===true || (r.length && s2d(today())-s2d(r[r.length-1].date)<=28*864e5); });
  var blocchi=MARKOUR_BLOCCHI.filter(function(b){ return righe.some(function(r){ return r.blocco===b.k; }); });
  if(!ids.length && !blocchi.length && !Object.keys(stati).length) return [];
  var L=["Libreria e percorsi Markour (fuori dalle sedute della settimana: non contano nelle serie per gruppo)"];
  ids.forEach(function(id){
    var e=mkEx(id), v=mkValuta(id), gi=v.gi, u=v.ult;
    var t="- "+e.nome_it+" ["+id+"]"+(e.rx.percorso? " · percorso" : "")+(mkAttivo(id)? "" : " · spento")+": gradino "+(gi+1)+"/"+e.progressioni.length+" «"+e.progressioni[gi].nome+"»";
    if(u) t+="; ultima "+u.date+": "+u.reps.join(", ")+(u.mis==="secondi"? " s" : " rip.")+(u.rir!=null? " (RIR "+u.rir+")" : "")+(u.dol? ", dolore "+u.dol+(u.dolz? " "+u.dolz.split(":")[0] : "") : "");
    if(v.avanza) t+="; proposta: passa a «"+e.progressioni[v.avanza.a].nome+"» ("+v.avanza.regola.nome+")";
    if(v.regredisci) t+="; proposta: "+v.regredisci.testo+" ("+v.regredisci.perche+")";
    L.push(t);
  });
  blocchi.forEach(function(b){
    L.push("- "+b.nome+": "+mkBloccoSettimana(b.k)+" giorni completi questa settimana (frequenza dichiarata: "+b.freq+")");
  });
  var sp=mkVia("spalle"), es=mkVia("estensione");
  if(sp) L.push("- Via libera spalle segnato dal "+sp.dal+(es? "; estensione a fine corsa dal "+es.dal : "; estensione a fine corsa non segnata"));
  var t=mkTest("parallele"); if(t) L.push("- Test tenuta alle parallele: "+t.v+" s il "+t.data);
  return L;
}
(function(){
  if(typeof briefing!=="function") return;
  var orig=briefing;
  briefing=function(){
    var t=orig.apply(this, arguments), L=mkBriefing();
    return L.length? t+"\n\n"+L.join("\n") : t;
  };
})();

/* ============================================================
   INTERFACCIA
   ============================================================ */
function mkBadgeEv(ev){
  if(ev==="catena del coach") return '<span class="mkev r">catena del coach</span>';
  return '<span class="mkev '+(ev==="mostrato"? "m" : "d")+'">'+(ev==="mostrato"? "mostrato" : "dichiarato")+'</span>'; }
function mkStatoTxt(id){
  var e=mkEx(id);
  if(!e.rx.proponibile) return "non proponibile";
  if(e.rx.percorso) return mkAttivo(id)? "percorso attivo" : (e.rx.catena==="da-definire"? "catena da definire" : mkPuoAttivare(id).ok? "percorso da attivare" : "bloccato: prerequisiti");
  return mkAttivo(id)? "" : "spento (spalle)";
}

/* ---------- libreria: Rachide | Markour ---------- */
(function(){
  var rachide=libreria;
  libreria=function(){
    var t='<div class="seg2 mt12" role="tablist">'+[["rachide","Rachide"],["markour","Markour"]].map(function(x){
      return '<button role="tab" aria-selected="'+(MK_UI.lib===x[0])+'" class="'+(MK_UI.lib===x[0]? "on" : "")+'" data-a="mklib" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div>';
    return t+(MK_UI.lib==="markour"? mkLibreria() : rachide());
  };
})();
function mkCerca(e){ return [e.nome_it, e.nome_originale, e.categoria, e.muscoli_principali.join(" "), e.attrezzatura.join(" ")].join(" ").toLowerCase(); }
function mkLibreria(){
  var lista=MARKOUR.filter(function(e){ return MK_UI.cat==="tutte" || e.categoria===MK_UI.cat; });
  var h='<div class="xs mut mt12">'+MARKOUR.length+' esercizi dallo studio del profilo @_markour_ (pacchetto del '+esc(MARKOUR_FONTE.pacchetto)+'). Ogni scheda ha la sua fonte; dove i contenuti tacciono lo dice.</div>';
  h+='<input type="search" id="mkq" placeholder="Cerca: nome, muscolo, attrezzo" value="'+esc(MK_UI.q)+'" class="mt12" aria-label="Cerca nella libreria Markour">';
  var n=function(c){ return MARKOUR.filter(function(e){ return e.categoria===c; }).length; };
  h+='<div class="libf"><div class="pills">'+[["tutte","Tutte"]].concat(MK_CAT).map(function(c){
    return '<button class="pill'+(MK_UI.cat===c[0]? " on" : "")+'" data-a="mkcat" data-v="'+esc(c[0])+'">'+c[1]+(c[0]==="tutte"? "" : " "+n(c[0]))+'</button>'; }).join("")+'</div></div>';
  h+='<div class="card mt8" id="mkgrid">'+lista.map(function(e){
    var gi=mkGi(e.id), st=mkStatoTxt(e.id);
    return '<button class="item" data-a="mkapri" data-v="'+esc(e.id)+'" data-s="'+esc(mkCerca(e))+'"><div class="badge">'+(gi+1)+'/'+e.progressioni.length+'</div>'+
      '<div class="t"><b>'+esc(e.nome_it)+'</b><span class="xs mut">'+esc(e.nome_originale+" · "+e.livello+(st? " · "+st : ""))+'</span></div><div class="ch">›</div></button>'; }).join("")+'</div>';
  h+='<div class="xs mut mkpie">Il numero a sinistra è il tuo gradino. Le sedute registrate qui non contano nella settimana e non cambiano il piano.</div>';
  if(MK_UI.q) setTimeout(function(){ mkFiltra(MK_UI.q); }, 0);
  return h;
}
function mkFiltra(q){
  MK_UI.q=q; q=String(q||"").toLowerCase().trim();
  [].forEach.call(document.querySelectorAll("#mkgrid .item"), function(b){ b.style.display=(!q || b.dataset.s.indexOf(q)>=0)? "" : "none"; });
}

/* ---------- scheda esercizio ---------- */
function mkLista2(arr, ord){
  var v=(arr||[]).filter(Boolean); if(!v.length) return '<div class="sm mut">'+MK_NS+'</div>';
  return '<'+(ord? "ol" : "ul")+' class="mkol">'+v.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</'+(ord? "ol" : "ul")+'>';
}
function mkFlagHtml(e){
  var h="";
  e.rx.flag.forEach(function(f){
    if(f.k==="reflusso") h+='<div class="flag disc">•<div><b>Reflusso</b> · '+esc(f.perche)+': non vicino a un pasto.</div></div>';
    else h+='<div class="flag stop">•<div><b>Cautela: '+esc(MK_FLAG[f.k]||f.k)+'</b> · '+(f.o==="markour"? "dalle note di sicurezza di Markour" : "regola Rachide: "+esc(f.perche))+'</div></div>';
  });
  if(e.rx.casa && e.rx.casa.ok===false) h+='<div class="flag disc">•<div>A casa manca: '+esc(e.rx.casa.manca)+'.</div></div>';
  if(e.rx.casa && e.rx.casa.ok===null) h+='<div class="flag info">•<div>Da verificare a casa: '+esc(e.rx.casa.manca)+'.</div></div>';
  if(e.rx.casa && e.rx.casa.nota) h+='<div class="flag info">•<div>'+esc(e.rx.casa.nota)+'</div></div>';
  return h;
}
function mkStoricoGr(id, gi){
  var r=mkDelGradino(id, gi).slice(-3).reverse(); if(!r.length) return "";
  return '<div class="xs mut mt4">Le tue ultime: '+r.map(function(x){ return esc(x.date)+" "+x.reps.join("-")+(x.mis==="secondi"? " s" : "")+(x.rir!=null? " RIR "+x.rir : "")+(x.dol? " · dolore "+x.dol : ""); }).join(" · ")+'</div>';
}
function mkProposteHtml(id){
  var e=mkEx(id), v=mkValuta(id), h="";
  if(v.dolore){
    h+='<div class="flag stop">•<div><b>Dolore '+v.dolore.v+'</b> nell\'ultima seduta: l\'avanzamento è sospeso.'+
      (v.dolore.forte? ' '+(v.dolore.sale? 'Il dolore sale da una seduta all\'altra: ' : '')+'sospendi questo esercizio e, se persiste, parlane con il professionista che ti segue.' : '')+'</div></div>';
  }
  if(v.avanza) h+='<div class="flag up">•<div><b>Proposta: passa a «'+esc(e.progressioni[v.avanza.a].nome)+'»</b><div class="xs">'+esc(v.avanza.regola.nome)+': '+esc(v.avanza.regola.testo)+'.</div>'+
    '<div class="row mt8"><button class="btn sm pri" data-a="mkav" data-v="'+esc(id)+'">Passa</button><button class="btn sm ghost" data-a="mkno" data-v="'+esc(id)+'" data-d="av">Non ora</button></div></div></div>';
  if(v.regredisci) h+='<div class="flag disc">•<div><b>Proposta: '+esc(v.regredisci.testo)+'</b><div class="xs">Perché: '+esc(v.regredisci.perche)+' (regola Rachide).</div>'+
    '<div class="row mt8">'+(v.regredisci.a!=null? '<button class="btn sm amb" data-a="mkre" data-v="'+esc(id)+'">Torna indietro</button>' : '')+
    '<button class="btn sm ghost" data-a="mkno" data-v="'+esc(id)+'" data-d="re">'+(v.regredisci.a!=null? "Non ora" : "Ho letto")+'</button></div></div></div>';
  if(!v.avanza && !v.regredisci && !v.dolore && v.n && v.fine) h+='<div class="flag info">•<div>Sei all\'ultimo gradino della catena.</div></div>';
  return h;
}
function mkScheda(id){
  var e=mkEx(id); if(!e) return;
  var gi=mkGi(id), cat=(MK_CAT.filter(function(c){ return c[0]===e.categoria; })[0]||[0,e.categoria])[1];
  var h='<div class="eyebrow amb">Libreria Markour · '+esc(cat)+' · '+esc(e.livello)+'</div><h2 class="mkh">'+esc(e.nome_it)+'</h2>';
  h+='<div class="xs mut">'+esc(e.nome_originale)+' · '+mkBadgeEv(e.evidenza)+' · <a href="'+esc(e.fonte)+'" target="_blank" rel="noopener">Fonte: il contenuto Instagram ›</a></div>';
  h+='<div class="xs mut mt4">Evidenza: «dichiarato» = Markour lo spiega; «mostrato» = ricavato da ciò che si vede nel video.</div>';
  if(!e.rx.proponibile) h+='<div class="flag disc">•<div><b>Non proponibile</b> · '+esc(e.rx.perche)+'</div></div>';
  h+=mkFlagHtml(e);
  if(e.rx.rachide.length) h+='<div class="sm mt8">In Rachide è lo stesso movimento di '+e.rx.rachide.map(function(n){
    return '<button class="b7 c-act" data-a="guida" data-n="'+esc(n)+'">'+esc(n)+'</button>'; }).join(", ")+': lo storico del piano resta lì.</div>';
  var nelPiano=mkLibDi(id);
  if(nelPiano.length) h+='<div class="sm mt8">Nel ripianificatore di Rachide: '+nelPiano.map(function(x){
    return '<button class="b7 c-act" data-a="guida" data-n="'+esc(x.n)+'">'+esc(x.n)+'</button>'+(x.mk.grad? ' (gradino '+(x.mk.gi+1)+')' : ''); }).join(", ")+
    '. Lì si registra come gli esercizi del piano e conta nelle serie per gruppo.</div>';
  /* azioni */
  var att=mkAttivo(id), pa=mkPuoAttivare(id);
  if(e.rx.proponibile){
    if(att){
      var pr=mkPuoRegistrare(id, gi);
      h+=pr.ok? '<button class="btn pri mt12" data-a="mkreg" data-v="'+esc(id)+'">Registra una seduta · gradino '+(gi+1)+'</button>' : '<div class="flag info">•<div>'+esc(pr.perche)+'</div></div>';
      if(e.rx.percorso || !e.rx.attivo) h+='<button class="btn ghost sm mt8" data-a="mkdis" data-v="'+esc(id)+'">'+(e.rx.percorso? "Metti in pausa il percorso" : "Spegni l'esercizio")+'</button>';
    } else if(pa.ok){
      h+='<button class="btn mt12" data-a="mkatt" data-v="'+esc(id)+'">'+(e.rx.percorso? "Attiva il percorso" : "Accendi l'esercizio")+'</button>';
      if(pa.avviso) h+='<div class="xs mut mt4">Prima di attivare ti chiedo conferma: '+esc(pa.avviso)+'</div>';
    } else h+='<div class="flag disc">•<div><b>'+(e.rx.percorso? "Percorso bloccato" : "Non attivabile")+'</b> · '+esc(pa.perche)+'</div></div>';
  }
  var pv=e.rx.prereq? mkPrereq(id) : null;
  if(pv){
    h+='<div class="eyebrow mt16">Prerequisiti</div><div class="card">'+pv.voci.map(function(v){
      var chi=v.o==="coach"? '<span class="mkev r">regola del coach</span>' : '<span class="mkev d">dichiarato</span>';
      var az="";
      if(v.via && !v.ok) az='<div class="row mt8"><input type="date" id="mkvia-'+esc(v.via)+'" value="'+mkIso(today())+'" aria-label="Data del via libera">'+
        '<button class="btn sm" data-a="mkvia" data-k="'+esc(v.via)+'" data-v="'+esc(id)+'">Segna il via libera</button></div>';
      if(v.via && v.ok) az='<button class="xs b7 c-act mt4" data-a="mkviano" data-k="'+esc(v.via)+'" data-v="'+esc(id)+'">Togli il via libera</button>';
      if(v.test) az='<div class="row mt8"><input type="number" inputmode="numeric" class="mksec" id="mktest-'+esc(v.test)+'" placeholder="s" aria-label="Secondi del test">'+
        '<button class="btn sm" data-a="mktest" data-k="'+esc(v.test)+'" data-v="'+esc(id)+'">Segna il test</button></div><div class="xs mut mt4">Con dolore a polsi o spalle non vale: fermati e non segnarlo.</div>';
      return '<div class="flag '+(v.ok? "up" : "info")+'">'+(v.ok? "✓" : "•")+'<div><b>'+esc(v.testo)+'</b> '+chi+' · '+esc(mkVoceStato(v))+(v.da? " ("+esc(v.da)+")" : "")+
        '<div class="xs">Come lo conto: '+esc(v.lettura)+'</div>'+az+'</div></div>'; }).join("")+
      '<div class="xs mut">Raggiunti i prerequisiti, il percorso parte dal gradino '+(pv.parte+1)+'.</div></div>';
  }
  var ro=mkRegoleOggi(id);
  if(!ro.ok && (att || e.rx.percorso)) h+='<div class="flag disc">•<div><b>Oggi non te lo propongo</b> · '+esc(ro.motivi.map(function(m){ return m.t; }).join("; "))+'. Se lo fai comunque, la decisione è tua.</div></div>';
  h+=mkProposteHtml(id);
  /* contenuto */
  h+='<div class="eyebrow mt16">Esecuzione</div>'+mkLista2(e.esecuzione, true);
  h+='<div class="eyebrow mt12">Errori comuni</div>'+mkLista2(e.errori_comuni.filter(function(x){ return !/^non specificat/i.test(x); }));
  h+='<div class="eyebrow mt12">Cue tecnici</div>'+mkLista2(e.cue_tecnici.filter(function(x){ return !/^non specificat/i.test(x); }));
  h+='<div class="eyebrow mt12">Dosaggio</div><div class="sm">'+esc(e.dosaggio_tipo||MK_NS)+'</div>';
  h+='<div class="xs mut mt4">Recupero: '+(e.rx.rec!=null? e.rx.rec+" s (dichiarato)" : MK_NS)+'</div>';
  h+='<div class="eyebrow mt12">Note di sicurezza</div><div class="sm">'+esc(e.note_sicurezza)+'</div>';
  h+='<div class="xs mut mt4">Muscoli: '+esc(e.muscoli_principali.join(", "))+' · attrezzi: '+esc(e.attrezzatura.join(", ")||"nessuno")+'</div>';
  /* gradini */
  if(e.rx.catena==="coach"){
    h+='<div class="eyebrow mt16">Gradini · catena del coach</div>';
    h+='<div class="xs mut">Markour dichiara i livelli e la dose, non le varianti né i criteri'+(e.rx.schema? ' (schema dichiarato: «'+esc(e.rx.schema.map(function(x){ return x.nome; }).join("; "))+'»)' : '')+
      '. I gradini sono le progressioni standard a corpo libero: ogni gradino dice se viene da Markour («dichiarato») o dal coach. Fonti divulgative, non studi: '+
      e.rx.fontiCatena.map(function(f){ return '<a href="'+esc(f.u)+'" target="_blank" rel="noopener">'+esc(f.t)+'</a>'; }).join(", ")+'.</div>';
  } else h+='<div class="eyebrow mt16">Gradini'+(e.progressioni_dichiarate? "" : " · progressioni "+MK_NS)+'</div>';
  e.progressioni.forEach(function(p, i){
    var g=e.rx.gr[i], reg=mkRegola(id, i), r=g.range, mis=mkMis(id, i);
    h+='<div class="mkgr'+(i===gi? " on" : "")+'"><div class="between"><b>'+(i+1)+'. '+esc(p.nome.replace(/^\d+\.\s*/, ""))+'</b>'+mkBadgeEv(p.evidenza)+'</div>'+
      (i===gi? '<div class="xs c-act">Sei qui'+(mkSt(id).dal? " dal "+esc(mkSt(id).dal) : "")+'</div>' : '')+
      '<div class="xs mut mt4">'+esc(p.cosa_cambia_rispetto_al_precedente)+'</div>'+mkLista2(p.esecuzione, true)+
      '<div class="sm mt4"><b>Criterio di passaggio:</b> '+esc(p.criterio_passaggio)+'</div>'+
      (r? '<div class="xs mut mt4">Misura: '+(mis==="secondi"? "secondi" : "ripetizioni")+' · '+mkRangeTxt(r)+' ('+esc(mkRangeOrig(r))+')</div>' : '<div class="xs mut mt4">Gradino prerequisito: si misura sulle sue voci.</div>')+
      (reg && i<e.progressioni.length-1 && e.rx.passaggi? '<div class="xs mt4"><span class="mkev '+(reg.k==="markour"? "d" : "r")+'">'+esc(reg.nome)+'</span> '+esc(reg.testo)+'</div>' : '')+
      mkStoricoGr(id, i)+
      (i!==gi && !e.rx.percorso && att? '<button class="xs b7 c-act mt4" data-a="mkgrad" data-v="'+esc(id)+'" data-i="'+i+'">Parto da questo gradino</button>' : '')+
      '</div>';
  });
  h+='<div class="eyebrow mt12">Regressioni</div>'+mkLista2(e.regressioni);
  var sto=mkSt(id).storia.slice(-5).reverse();
  if(sto.length) h+='<div class="eyebrow mt12">Passaggi</div>'+sto.map(function(s){
    return '<div class="xs mut">'+esc(s.data)+' · '+(s.tipo==="attiva"? "attivato, gradino «"+esc(s.aNome)+"»" : s.tipo==="disattiva"? "messo in pausa" :
      esc(s.daNome)+' → '+esc(s.aNome)+(s.regola? ' ('+esc(s.regola)+')' : ''))+'</div>'; }).join("");
  h+='<button class="btn ghost mt16" data-a="x">Chiudi</button>';
  sheet(h);
}

/* ---------- foglio di registrazione ---------- */
function mkRegApri(id){
  var e=mkEx(id), gi=mkGi(id), g=mkGr(id, gi), r=g.rx.range;
  MK_REG={id:id, gi:gi, n:Math.max(1, Math.min(6, r? r.s : 3)), vals:[], rirs:[], marg:[], dol:0, zona:"", note:""};
  mkRegSheet();
}
function mkRegLeggi(){
  if(!MK_REG) return;
  var v=function(x){ var el=document.getElementById(x); return el? el.value : ""; };
  for(var i=0;i<MK_REG.n;i++){ MK_REG.vals[i]=v("mkv"+i); MK_REG.rirs[i]=v("mkr"+i); MK_REG.marg[i]=v("mkm"+i); }
  MK_REG.zona=v("mkz"); MK_REG.note=v("mkn");
}
function mkRegSheet(){
  var o=MK_REG, e=mkEx(o.id), g=mkGr(o.id, o.gi), r=g.rx.range, u=mkMis(o.id, o.gi), reg=mkRegola(o.id, o.gi);
  var h='<div class="eyebrow amb">Registra · Markour</div><h2 class="mkh">'+esc(e.nome_it)+'</h2>';
  h+='<div class="sm">Gradino '+(o.gi+1)+' · '+esc(g.p.nome.replace(/^\d+\.\s*/, ""))+'</div>';
  if(r) h+='<div class="xs mut mt4">Obiettivo: '+mkRangeTxt(r)+' ('+esc(mkRangeOrig(r))+')</div>';
  if(reg && e.rx.passaggi) h+='<div class="xs mut">Per passare: '+esc(reg.nome)+' · '+esc(reg.testo)+'.</div>';
  if(u==="secondi") h+='<div class="mkcrono mt12"><span id="mkcr">'+(MK_CRONO.iv? "…" : "0")+'</span> s <button class="btn sm" data-a="mkcrono">'+(MK_CRONO.iv? "■ Ferma e scrivi" : "▶ Cronometro")+'</button></div>';
  h+='<div class="mt12">';
  for(var i=0;i<o.n;i++){
    h+='<div class="mkset"><span class="sm b7">'+(i+1)+'ª</span><input type="number" inputmode="numeric" id="mkv'+i+'" value="'+esc(o.vals[i]||"")+'" placeholder="'+(u==="secondi"? "secondi" : "ripetizioni")+'" aria-label="Serie '+(i+1)+'">';
    if(u==="reps") h+='<select id="mkr'+i+'" aria-label="RIR serie '+(i+1)+'"><option value="">RIR</option>'+[0,1,2,3,4,5].map(function(x){
      return '<option value="'+x+'"'+(String(o.rirs[i])===String(x)? " selected" : "")+'>RIR '+x+(x===5? "+" : "")+'</option>'; }).join("")+'</select>';
    else h+='<input type="number" inputmode="numeric" id="mkm'+i+'" value="'+esc(o.marg[i]||"")+'" placeholder="dal cedimento (s)" aria-label="Secondi dal cedimento tecnico, serie '+(i+1)+'">';
    h+='</div>';
  }
  h+='<div class="row mt8"><button class="btn sm ghost" data-a="mkserie" data-d="1">＋ serie</button>'+(o.n>1? '<button class="btn sm ghost" data-a="mkserie" data-d="-1">− serie</button>' : '')+'</div></div>';
  if(u==="secondi") h+='<div class="xs mut mt4">«Dal cedimento»: facoltativo, quanti secondi ti restavano prima di perdere la forma.</div>';
  else h+='<div class="xs mut mt4">RIR: quante ripetizioni ti restavano. Serve alla doppia progressione.</div>';
  h+='<div class="eyebrow mt16">Dolore durante l\'esercizio</div><div class="pills scala">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(x){
    return '<button class="pill'+(o.dol===x? " on" : "")+'" data-a="mkdol" data-v="'+x+'">'+x+'</button>'; }).join("")+'</div>';
  if(o.dol>0) h+='<select id="mkz" class="mt8" aria-label="Dove">'+ZONE.map(function(z){ return '<option value="'+z[0]+'"'+(o.zona===z[0]? " selected" : "")+'>'+esc(z[1])+'</option>'; }).join("")+'</select>';
  h+='<input type="text" id="mkn" class="mt12" placeholder="Note (facoltative)" value="'+esc(o.note)+'">';
  h+='<button class="btn pri mt16" data-a="mksalva">Salva</button><button class="btn ghost mt8" data-a="mkapri" data-v="'+esc(o.id)+'">Annulla</button>';
  sheet(h);
}
function mkCronoTick(){
  var el=document.getElementById("mkcr");
  if(!el || !MK_CRONO.iv){ clearInterval(MK_CRONO.iv); MK_CRONO.iv=0; return; }
  el.textContent=String(Math.floor((Date.now()-MK_CRONO.t0)/1000));
}
function mkCrono(){
  mkRegLeggi();
  if(!MK_CRONO.iv){ MK_CRONO.t0=Date.now(); MK_CRONO.iv=setInterval(mkCronoTick, 250)||1; mkRegSheet(); return; }
  var s=Math.round((Date.now()-MK_CRONO.t0)/1000); clearInterval(MK_CRONO.iv); MK_CRONO.iv=0;
  var i=MK_REG.vals.findIndex(function(v){ return !v; });
  if(i<0){ if(MK_REG.n<6){ MK_REG.n++; i=MK_REG.n-1; } else i=MK_REG.n-1; }
  MK_REG.vals[i]=String(s); mkRegSheet();
}
function mkSalvaReg(){
  mkRegLeggi();
  var o=MK_REG, res=mkRegistra({id:o.id, gi:o.gi, vals:o.vals, rirs:o.rirs, marg:o.marg, dol:o.dol, zona:o.zona, note:o.note});
  if(!res.ok){ toast(res.perche); return; }
  MK_REG=null; if(MK_CRONO.iv){ clearInterval(MK_CRONO.iv); MK_CRONO.iv=0; }
  var v=res.val;
  toast(v.dolore? "Salvato · avanzamento sospeso per dolore" : v.avanza? "Salvato · c'è una proposta di gradino" : "Salvato");
  mkScheda(res.riga.mk); render();
}

/* ---------- conferma di attivazione con l'avviso ---------- */
function mkAttivaUI(id, conferma){
  var r=mkAttiva(id, conferma);
  if(r.chiediConferma){
    var e=mkEx(id);
    sheet('<div class="eyebrow amb">'+(e.rx.percorso? "Attiva il percorso" : "Accendi l'esercizio")+'</div><h2 class="mkh">'+esc(e.nome_it)+'</h2>'+
      '<div class="flag stop">•<div><b>'+esc(r.avviso)+'</b></div></div>'+
      '<div class="xs mut">Nessuna diagnosi: è un avviso di cautela. Se senti dolore lo segni nella seduta e l\'app ti ferma.</div>'+
      '<button class="btn amb mt16" data-a="mkattok" data-v="'+esc(id)+'">Ho capito, attiva</button><button class="btn ghost mt8" data-a="mkapri" data-v="'+esc(id)+'">Annulla</button>');
    return;
  }
  if(!r.ok){ toast(r.perche); return; }
  toast("Attivato"); mkScheda(id); render();
}

/* ---------- Piano › Percorsi ---------- */
function viewPercorsi(){
  var sez=[["perc","Percorsi"],["mob","Mobilità"],["cons","Consigli"]];
  var h='<div class="pills mt12">'+sez.map(function(x){ return '<button class="pill'+(MK_UI.sez===x[0]? " on" : "")+'" data-a="mksez" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div>';
  if(MK_UI.sez==="mob") return h+mkMobilita();
  if(MK_UI.sez==="cons") return h+mkConsigli();
  return h+mkPercorsi();
}
function mkPercorsi(){
  var h='<div class="xs mut mt8">Percorsi a lungo termine dalla libreria Markour. Sono separati dalle sedute: non contano nella settimana, non toccano le àncora. Ogni gradino si apre col suo criterio e il passaggio lo confermi tu.</div>';
  h+=mkViaCard();
  var per=MARKOUR.filter(function(e){ return e.rx.percorso; });
  h+='<div class="card mt8">'+per.map(function(e){
    var gi=mkGi(e.id), att=mkAttivo(e.id), pa=mkPuoAttivare(e.id), v=att? mkValuta(e.id) : null;
    var stato= att? "gradino "+(gi+1)+"/"+e.progressioni.length+" · "+e.progressioni[gi].nome.replace(/^\d+\.\s*/, "") :
      pa.catena? "schema dichiarato · catena da definire" : pa.ok? "da attivare" : "bloccato: prerequisiti";
    var segni=e.rx.flag.filter(function(f){ return f.k!=="reflusso"; }).map(function(f){ return MK_FLAG[f.k]; }).join(", ");
    var pro=v && (v.avanza? " · proposta di gradino" : v.dolore? " · fermo per dolore" : v.regredisci? " · proposta di regressione" : "");
    if(att && !mkRegoleOggi(e.id).ok) pro=(pro||"")+" · oggi fermo";
    if(!att && e.rx.catena==="coach") stato+=" · catena del coach";
    return '<button class="item" data-a="mkapri" data-v="'+esc(e.id)+'"><div class="badge">'+(att? gi+1 : pa.ok? "+" : "–")+'</div>'+
      '<div class="t"><b>'+esc(e.nome_it)+'</b><span class="xs mut">'+esc(stato+(pro||"")+(segni? " · cautela: "+segni : ""))+'</span></div><div class="ch">›</div></button>'; }).join("")+'</div>';
  MARKOUR_TRAGUARDI.forEach(function(t){
    var g=mkTraguardo(t);
    h+='<div class="eyebrow mt16">Traguardo dichiarato · '+esc(t.nome)+'</div><div class="card"><div class="xs mut">Fonte: '+esc(t.fonte)+'. Il tuo meglio in una serie, dalla libreria e dal piano.</div>'+
      g.voci.map(function(v){ return '<div class="between mt8"><span class="sm">'+(v.ok? "✓ " : "")+esc(v.testo)+'</span><span class="sm b7 '+(v.ok? "c-ok" : "mut")+'">'+(v.migliore||0)+' / '+v.min+'</span></div>'; }).join("")+
      '<div class="xs mut mt8">'+g.fatti+' su '+g.voci.length+'. Come conto ogni voce è lettura Rachide: '+esc(g.voci.map(function(v){ return v.lettura; }).filter(function(x, i, a){ return a.indexOf(x)===i; }).join("; "))+'.</div></div>';
  });
  return h+'<div class="sesfondo"></div>';
}
function mkIso(d){ var a=String(d||"").split("/"); return a.length===3? a[2]+"-"+a[1]+"-"+a[0] : ""; }
function mkDaIso(v){ var a=String(v||"").split("-"); return a.length===3 && a[0].length===4? a[2]+"/"+a[1]+"/"+a[0] : ""; }
/* le voci di un blocco con la spunta di oggi: in Piano › Percorsi › Mobilità e nel foglio di Oggi */
function mkBloccoVoci(b, oggi){
  var gg=mkBloccoGiorno(b.k, oggi), h="";
  b.voci.forEach(function(v){
    var e=mkEx(v.id), on=mkVoceAttiva(v), fatto=mkBloccoRiga(b.k, v.id, v.gi, oggi), g=e.rx.gr[v.gi], mis=mkMis(v.id, v.gi);
    var nome=e.nome_it+(e.progressioni.length>1? " · "+e.progressioni[v.gi].nome : ""), ro=oggi===today()? mkRegoleOggi(v.id) : {ok:true, motivi:[]};
    h+='<div class="mkvoce"><div class="f1"><button class="sm b7 c-act" data-a="mkapri" data-v="'+esc(v.id)+'">'+esc(nome)+'</button>'+
      '<div class="xs mut">'+esc(v.ruolo)+(g.range? ' · '+mkRangeTxt(g.range)+' ('+esc(mkRangeOrig(g.range))+')' : '')+'</div>'+
      (!ro.ok && !fatto? '<div class="xs c-att">Oggi no: '+esc(ro.motivi.map(function(m){ return m.t; }).join("; "))+'</div>' : '')+'</div>';
    if(!on) h+='<span class="xs mut">spento (spalle)</span>';
    else{
      if(!fatto && mis==="secondi") h+='<input type="number" inputmode="numeric" id="mks-'+esc(b.k)+'-'+esc(v.id)+'-'+v.gi+'" class="mksec" placeholder="s" aria-label="Secondi">';
      h+='<button class="pill'+(fatto? " on" : "")+'" data-a="mkfatto" data-k="'+esc(b.k)+'" data-v="'+esc(v.id)+'" data-i="'+v.gi+'" aria-pressed="'+!!fatto+'">'+(fatto? "✓ fatto"+(fatto.reps.length? " "+fatto.reps[0]+" s" : "") : "fatto")+'</button>';
    }
    h+='</div>';
  });
  if(!gg.completo && gg.tot && !(oggi===today() && mkBloccoFermo(b.k))) h+='<button class="btn sm mt8" data-a="mktutto" data-k="'+esc(b.k)+'">Segna tutto fatto oggi</button>';
  if(gg.spente) h+='<div class="xs mut mt4">'+gg.spente+' voci spente per il flag spalle: non contano nella spunta.</div>';
  return h;
}
function mkMobilita(){
  var oggi=today(), w=weekOf(oggi);
  var h='<div class="xs mut mt8">Blocchi brevi, separati dal piano di forza. Spunta quello che fai oggi; i secondi sono facoltativi. Dalla 5.15 la routine gobba e la retrazione del mento compaiono anche in Oggi; dalla 5.16 la routine solo nei giorni con spazio.</div>';
  MARKOUR_BLOCCHI.forEach(function(b){
    var gg=mkBloccoGiorno(b.k, oggi), sett=mkBloccoSettimana(b.k, w);
    h+='<div class="eyebrow mt16">'+esc(b.nome)+(gg.completo? ' · <span class="c-ok">fatta oggi ✓</span>' : '')+'</div><div class="card">';
    h+='<div class="xs mut">Frequenza: '+esc(b.freq)+' ('+esc(b.freqFonte)+'). Questa settimana: '+sett+(sett===1? " giorno completo" : " giorni completi")+'.</div>';
    if(b.nota) h+='<div class="xs mut mt4">'+esc(b.nota)+'</div>';
    h+=mkBloccoVoci(b, oggi)+'</div>';
  });
  return h+'<div class="sesfondo"></div>';
}
function mkBloccoSheet(k){
  var b=mkBlocco(k); if(!b) return;
  var gg=mkBloccoGiorno(k, today());
  sheet('<div class="eyebrow amb" data-mkbs="'+esc(k)+'">Markour · '+esc(b.nome)+'</div><h2 class="mkh">'+esc(b.nome)+(gg.completo? ' ✓' : '')+'</h2>'+
    '<div class="xs mut">Frequenza: '+esc(b.freq)+' ('+esc(b.freqFonte)+'). Tocca il nome per la scheda e la fonte.</div>'+
    (b.nota? '<div class="xs mut mt4">'+esc(b.nota)+'</div>' : '')+
    '<div class="card mt8">'+mkBloccoVoci(b, today())+'</div><button class="btn ghost mt16" data-a="x">Chiudi</button>');
}
function mkBloccoSheetAperto(k){
  var sh=typeof document!=="undefined" && document.getElementById("sheet"), si=sh && document.getElementById("sheetIn");
  return !!(sh && si && sh.classList.contains("on") && si.querySelector('[data-mkbs="'+k+'"]'));
}

/* ---------- 5.15: Markour in Oggi (piano di integrazione approvato il 22/12/2026) ----------
   Giorni scelti dal coach: routine gobba dopo A, C e D (Markour: «almeno 3 volte a
   settimana»), retrazione del mento ogni giorno (dose dichiarata), L-sit dopo B e D
   quando il percorso e' attivo. Fuori dalle sedute: non contano nelle serie per gruppo. */
/* 5.16: la routine gobba e' facoltativa e segue gli spazi della settimana (43-spazi.js),
   non piu' un giorno fisso: niente dopo una seduta lunga o in una giornata gialla */
var MK_OGGI={lsit:["B","D"]};
function mkGiorniDi(d){ return d==="T1"? ["A","B"] : d==="T2"? ["C","D"] : [d]; }
function mkOggiVoci(fase, giorni){
  var gg=[]; (giorni||[]).forEach(function(d){ gg=gg.concat(mkGiorniDi(d)); });
  var su=function(l){ return gg.some(function(d){ return l.indexOf(d)>=0; }); };
  var out=[];
  if(spGobbaOggi() && !mkBloccoFermo("gobba")) out.push({k:"gobba", quando:"facoltativa, circa "+SP_GOB_MIN+"′: oggi c'è spazio"});
  out.push({k:"quotidiano", quando:"quando vuoi, anche seduto"});
  if(mkAttivo("l-sit") && su(MK_OGGI.lsit)) out.push({id:"l-sit", quando:fase==="fatta"? "adesso, dopo la seduta" : "a fine seduta"});
  return out;
}
function mkOggiCard(fase, giorni){
  if(typeof MARKOUR_BLOCCHI==="undefined") return "";
  var voci=mkOggiVoci(fase, giorni), oggi=today(), h="";
  voci.forEach(function(x){
    if(x.k){
      var b=mkBlocco(x.k), gg=mkBloccoGiorno(x.k, oggi); if(!b || !gg.tot) return;
      h+='<div class="mkvoce"><div class="f1"><b class="sm">'+esc(b.nome)+'</b><div class="xs mut">'+(gg.completo? "fatta ✓" : gg.fatti+" di "+gg.tot+" fatte")+' · '+esc(x.quando)+'</div>'+
        (!gg.completo && mkBloccoFermo(x.k)? '<div class="xs c-att">Oggi no: '+esc(mkBloccoFermo(x.k))+'</div>' : '')+'</div>'+
        '<button class="pill'+(gg.completo? " on" : "")+'" data-a="mkbs" data-k="'+esc(x.k)+'">'+(gg.completo? "✓ fatta" : "Apri")+'</button></div>';
    } else {
      var e=mkEx(x.id), gi=mkGi(x.id), ro=mkRegoleOggi(x.id), fatto=mkRighe(x.id).some(function(r){ return r.date===oggi; });
      h+='<div class="mkvoce"><div class="f1"><b class="sm">'+esc(e.nome_it)+' · percorso</b><div class="xs mut">gradino '+(gi+1)+' di '+e.progressioni.length+' · '+esc(e.progressioni[gi].nome)+' · '+esc(x.quando)+'</div>'+
        (!ro.ok && !fatto? '<div class="xs c-att">Oggi no: '+esc(ro.motivi.map(function(m){ return m.t; }).join("; "))+'</div>' : '')+'</div>'+
        (fatto? '<span class="pill on">✓ fatto</span>' : '<button class="pill" data-a="'+(ro.ok? "mkreg" : "mkapri")+'" data-v="'+esc(x.id)+'">'+(ro.ok? "Registra" : "Scheda")+'</button>')+'</div>';
    }
  });
  if(!h) return "";
  return '<div class="card"><div class="eyebrow amb">Markour di oggi</div>'+h+
    '<div class="xs mut mt8">Fuori dalle sedute: non contano nelle serie della settimana. La routine gobba compare nei giorni in cui hai spazio; esercizi e dosi di Markour, con la fonte nella scheda.</div></div>';
}
/* i giorni della seduta di oggi: fatta oggi, o quella del piano per oggi */
function mkGiorniOggi(fase, next){
  if(fase==="fatta") return S.sess.filter(function(x){ return x.date===today() && !isRest(x); }).map(function(x){ return x.day; });
  if(fase==="prima" && next){ var vp=(typeof voceDelPiano==="function")? voceDelPiano(next) : null; return (!vp || !vp.data || vp.data===today())? [next] : []; }
  return [];
}
function mkViaCard(){
  var sp=mkVia("spalle"), es=mkVia("estensione");
  var h='<div class="card mt8"><div class="between"><b class="sm">Via libera spalle</b>'+(sp? '<span class="xs c-ok">dal '+esc(sp.dal)+'</span>' : '<span class="xs mut">non segnato</span>')+'</div>'+
    '<div class="xs mut mt4">Regola del coach: i percorsi col flag spalle si attivano solo dopo il via libera di un professionista, con la data. Lo segni tu; nel repository non resta nulla.</div>';
  if(!sp) h+='<div class="row mt8"><input type="date" id="mkvia-spalle" value="'+mkIso(today())+'" aria-label="Data del via libera"><button class="btn sm" data-a="mkvia" data-k="spalle">Segna il via libera</button></div>';
  else{
    h+='<div class="between mt8"><span class="xs">Estensione della spalla a fine corsa (German hang, back lever)</span>'+(es? '<span class="xs c-ok">dal '+esc(es.dal)+'</span>' : '<span class="xs mut">non segnato</span>')+'</div>';
    if(!es) h+='<div class="row mt8"><input type="date" id="mkvia-estensione" value="'+mkIso(today())+'" aria-label="Data del via libera all\'estensione"><button class="btn sm" data-a="mkvia" data-k="estensione">Segna solo se il via libera la nomina</button></div>';
    h+='<button class="xs b7 c-act mt8" data-a="mkviano" data-k="spalle">Togli il via libera</button>';
  }
  return h+'</div>';
}
function mkMd(t){ return esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); }
function mkConsigli(){
  var C=MARKOUR_CONSIGLI;
  var h='<div class="xs mut mt8">Solo lettura: ciò che Markour dice o mostra su alimentazione e abitudini, con il livello di evidenza. Nessuna quantità prescritta: nei contenuti non è specificata e l\'app non la genera.</div>';
  var sez=[]; C.voci.forEach(function(v){ if(sez.indexOf(v.sez)<0) sez.push(v.sez); });
  sez.forEach(function(s){
    h+='<div class="eyebrow mt16">'+esc(s)+'</div><div class="card">'+C.voci.filter(function(v){ return v.sez===s; }).map(function(v){
      return '<div class="mkcons"><div class="sm">'+mkMd(v.t)+'</div><div class="mt4">'+mkBadgeEv(v.tipo)+' <span class="mkev r">'+esc(v.ev)+'</span></div></div>'; }).join("")+'</div>';
  });
  if(C.limite) h+='<div class="flag info">•<div>'+mkMd(C.limite)+'</div></div>';
  h+='<div class="xs mut mt8">Fonte: '+esc(MARKOUR_FONTE.metodo)+'.</div>';
  return h+'<div class="sesfondo"></div>';
}

/* ---------- tocchi ---------- */
function mkAzione(a, ds){
  ds=ds||{};
  var id=ds.v;
  if(a==="mklib"){ MK_UI.lib=id==="markour"? "markour" : "rachide"; render(); return true; }
  if(a==="mkcat"){ MK_UI.cat=id; render(); return true; }
  if(a==="mksez"){ MK_UI.sez=id; render(); return true; }
  if(a==="mkapri"){ MK_REG=null; mkScheda(id); return true; }
  if(a==="mkreg"){ mkRegApri(id); return true; }
  if(a==="mkserie"){ mkRegLeggi(); MK_REG.n=Math.max(1, Math.min(6, MK_REG.n+(+ds.d||0))); mkRegSheet(); return true; }
  if(a==="mkdol"){ mkRegLeggi(); MK_REG.dol=+id||0; mkRegSheet(); return true; }
  if(a==="mkcrono"){ mkCrono(); return true; }
  if(a==="mksalva"){ mkSalvaReg(); return true; }
  if(a==="mkatt"){ mkAttivaUI(id, false); return true; }
  if(a==="mkattok"){ mkAttivaUI(id, true); return true; }
  if(a==="mkdis"){ mkDisattiva(id); toast("In pausa: lo storico resta"); mkScheda(id); render(); return true; }
  if(a==="mkav"){ var v=mkValuta(id); if(v.avanza && mkCambiaGradino(id, v.avanza.a, "avanza", v.avanza.regola.nome)) toast("Nuovo gradino"); mkScheda(id); render(); return true; }
  if(a==="mkre"){ var w=mkValuta(id); if(w.regredisci && w.regredisci.a!=null && mkCambiaGradino(id, w.regredisci.a, "regredisce", "regola Rachide: "+w.regredisci.perche)) toast("Gradino precedente"); mkScheda(id); render(); return true; }
  if(a==="mkno"){ mkRifiuta(id, ds.d==="av"? "av" : "re"); mkScheda(id); return true; }
  if(a==="mkgrad"){ var e=mkEx(id), i=+ds.i;
    if(typeof confirm==="function" && !confirm("Parti dal gradino «"+e.progressioni[i].nome+"»? È una scelta tua: resta nella storia dei passaggi.")) return true;
    mkCambiaGradino(id, i, "scelta", "scelta tua"); mkScheda(id); render(); return true; }
  if(a==="mkfatto"){ var el=document.getElementById("mks-"+ds.k+"-"+id+"-"+ds.i), ap=mkBloccoSheetAperto(ds.k);
    mkSegnaBlocco(ds.k, id, +ds.i, el? el.value : ""); render(); if(ap) mkBloccoSheet(ds.k); return true; }
  if(a==="mktutto"){ var b=mkBlocco(ds.k), ap2=mkBloccoSheetAperto(ds.k);
    var ferme=mkFermiDolore(b.k);   /* 5.19: quelle ferme per dolore non si segnano da sole */
    b.voci.filter(mkVoceAttiva).forEach(function(x){ if(ferme.indexOf(x)<0 && !mkBloccoRiga(b.k, x.id, x.gi, today())) mkSegnaBlocco(b.k, x.id, x.gi, ""); });
    toast(b.nome+(ferme.length? ": segnata, tranne "+ferme.length+" per dolore" : ": fatta")); render(); if(ap2) mkBloccoSheet(ds.k); return true; }
  if(a==="mkbs"){ mkBloccoSheet(ds.k); return true; }
  if(a==="mkvia"){ var iv=document.getElementById("mkvia-"+ds.k), dal=mkDaIso(iv && iv.value)||today();
    if(s2d(dal)>s2d(today())){ toast("La data è nel futuro"); return true; }
    if(mkSegnaVia(ds.k, dal)) toast("Segnato: "+MK_VIA[ds.k].toLowerCase()+" dal "+dal); else toast("Prima il via libera spalle");
    if(id) mkScheda(id); render(); return true; }
  if(a==="mkviano"){ if(typeof confirm==="function" && !confirm("Togli il via libera? I percorsi col flag spalle tornano bloccati; lo storico resta.")) return true;
    mkTogliVia(ds.k); toast("Via libera tolto"); if(id) mkScheda(id); render(); return true; }
  if(a==="mktest"){ var it=document.getElementById("mktest-"+ds.k);
    if(!mkSegnaTest(ds.k, it && it.value)){ toast("Scrivi i secondi del test"); return true; }
    toast("Test segnato"); mkScheda(id); render(); return true; }
  return false;
}
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a; if(a.indexOf("mk")!==0) return;
  mkAzione(a, el.dataset);
});
document.addEventListener("input", function(ev){ var t=ev.target; if(t && t.id==="mkq") mkFiltra(t.value); });
