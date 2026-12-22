/* ============================================================
   MOTORE
   ============================================================ */
var KEY = "rachide:v1";
var S = {log:[], sess:[], mis:[], ben:[], sim:[], mob:[], patches:[], draft:null, seeded:false, dirtyBen:{}, benTs:{},
         lastBackup:null, installed:null, intent:null};

/* ---------- storage ----------
   Regola: non fidarsi mai della scrittura. Ogni salvataggio viene
   riletto e confrontato. Se non torna indietro uguale, l'app lo dice
   invece di far finta di niente. */
var Store = {
  mode:"?", ok:null, last:null, bytes:0, err:"", fallback:false,
  async probe(k,v){
    if(this.mode==="artifact"){ await window.storage.set(k,v); var r=await window.storage.get(k); return r&&r.value; }
    if(this.mode==="device"){ localStorage.setItem(k,v); return localStorage.getItem(k); }
    return null;
  },
  async detect(){
    if(typeof window!=="undefined" && window.storage && window.storage.set){
      this.mode="artifact";
      try{ if(await this.probe(KEY+":probe","1")==="1") return this.mode; }
      catch(e){ this.err="artifact: "+(e&&e.message||e); }
    }
    if(this.mode==="artifact") this.fallback=true;
    this.mode="device";
    try{ if(await this.probe(KEY+":probe","1")==="1"){ localStorage.removeItem(KEY+":probe"); return this.mode; } }
    catch(e){ this.err=(this.err?this.err+" · ":"")+"device: "+(e&&e.message||e); }
    this.mode="none";
    return this.mode;
  },
  async get(){
    try{
      if(this.mode==="artifact"){ var r=await window.storage.get(KEY); return r? JSON.parse(r.value):null; }
      if(this.mode==="device"){ var v=localStorage.getItem(KEY); return v? JSON.parse(v):null; }
    }catch(e){ this.err="lettura: "+(e&&e.message||e); }
    return null;
  },
  async set(o){
    if(this.mode==="none"){ this.ok=false; return false; }
    try{
      o.savedAt = new Date().toISOString();
      var s=JSON.stringify(o); this.bytes=s.length;
      if(this.mode==="artifact") await window.storage.set(KEY,s); else localStorage.setItem(KEY,s);
      /* rilettura di verifica */
      var back = this.mode==="artifact" ? (await window.storage.get(KEY)||{}).value : localStorage.getItem(KEY);
      if(!back || back.length!==s.length){ this.ok=false; this.err="verifica fallita"; return false; }
      this.ok=true; this.last=new Date(); this.err=""; return true;
    }catch(e){ this.ok=false; this.err="scrittura: "+(e&&e.message||e); return false; }
  }
};
async function save(){ var r=await Store.set(S);
  if(!r && !Store._shown && typeof PLAN!=="undefined" && PLAN){ Store._shown=true; render(); }
  return r; }

/* ---------- date ---------- */
var W0 = new Date(2026,6,13); /* lunedì della settimana 24 */
function d2s(d){ var p=n=>String(n).padStart(2,"0"); return p(d.getDate())+"/"+p(d.getMonth()+1)+"/"+d.getFullYear(); }
function s2d(s){ var a=String(s).split("/"); return new Date(+a[2],+a[1]-1,+a[0]); }
/* Una data non valida rendeva NaN ogni confronto: l'ordinamento diventava
   imprevedibile e la riga rotta poteva finire in fondo, mascherando quella
   buona. Qui le righe rotte vengono spinte sempre all'inizio, mai in coda. */
function dataOk(v){
  var a=String(v||"").split("/");
  if(a.length!==3) return false;
  var g=+a[0], m=+a[1], y=+a[2];
  if(!(g>=1&&g<=31&&m>=1&&m<=12&&y>=2000&&y<=2100)) return false;
  var t=new Date(y,m-1,g);
  return !isNaN(t.getTime()) && t.getDate()===g && t.getMonth()===m-1 && t.getFullYear()===y;
}
function ordinaData(arr){
  return arr.slice().sort(function(a,b){
    var A=dataOk(a.date)?s2d(a.date).getTime():-Infinity;
    var B=dataOk(b.date)?s2d(b.date).getTime():-Infinity;
    return A-B;
  });
}
function ultimoValido(arr){
  if(!arr || !arr.length) return null;
  for(var i=arr.length-1;i>=0;i--) if(dataOk(arr[i].date)) return arr[i];
  return null;
}
function conteggiaRotte(){
  var n=0;
  [S.log,S.sess,S.mis,S.ben,S.sim,S.mob].forEach(function(a){
    (a||[]).forEach(function(r){ if(!dataOk(r.date)) n++; });
  });
  return n;
}
function weekOf(s){ return 24 + Math.floor((s2d(s)-W0)/604800000); }
function today(){ return d2s(new Date()); }
function dayName(s){ return ["Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"][s2d(s).getDay()]; }
function ago(s){ var n=Math.round((new Date().setHours(0,0,0,0)-s2d(s))/86400000);
  return n===0?"oggi":n===1?"ieri":n+" giorni fa"; }

/* ---------- seed ---------- */
function parse(txt, keys){
  return txt.trim().split("\n").filter(l=>l.trim()).map(function(l){
    var p=l.split("|"), o={};
    keys.forEach(function(k,i){ o[k]= p[i]===undefined?"":p[i].trim(); });
    return o;
  });
}
function seed(){
  S.log = parse(SEED_LOG,["w","date","day","ex","side","band","load","reps","rir","top","note"]).map(function(r,i){
    return {id:"h"+i, w:+r.w, date:r.date, day:r.day, ex:r.ex, side:r.side, band:r.band,
      load: r.load?+r.load:0, reps: r.reps?r.reps.split(".").map(Number):[],
      rir: r.rir===""?null:+r.rir, top: r.top==="1", note:r.note};
  });
  S.sess = parse(SEED_SESS,["w","date","day","sede","mod","min","en","warm","sig","note"]).map(function(r,i){
    return {id:"s"+i, w:+r.w, date:r.date, day:r.day, sede:r.sede, mod:r.mod, min:+r.min||0,
      en:+r.en||0, warm:r.warm==="1", sig:r.sig==="1", note:r.note};
  });
  S.mis = parse(SEED_MIS,["w","date","peso","torace","bic","coscia","vita","note"]).map(function(r){
    return {w:+r.w, date:r.date, peso:+r.peso||null, torace:+r.torace||null, bic:+r.bic||null,
      coscia:+r.coscia||null, vita:+r.vita||null, note:r.note};
  });
  S.ben = parse(SEED_BEN,["date","w","refl","resp","camm","hrv","read","sonno","alc","note"]).map(function(r){
    return {date:r.date, w:+r.w, refl:r.refl===""?null:+r.refl, resp:r.resp==="1",
      camm:r.camm===""?null:+r.camm, hrv:+r.hrv||null, read:+r.read||null,
      sonno:sonnoOre(r.sonno), alc:r.alc==="1", note:r.note};
  });
  S.seeded = true;
  S.sonnoV = 2;
}
/* Lo stato salvato si tiene sempre, anche senza serie registrate. Prima un telefono
   con solo cibo e benessere (o appena collegato al foglio) ripartiva vuoto a ogni
   avvio, e perdeva anche il collegamento. Ritorna true se c'era uno stato. */
function statoDaSalvato(saved){
  var ok = !!(saved && typeof saved==="object" && !Array.isArray(saved));
  if(ok) S=Object.assign(S, saved); else seed();
  ["log","sess","mis","ben","sim","mob","patches","mk"].forEach(function(k){ if(!Array.isArray(S[k])) S[k]=[]; });
  if(!S.dirtyBen) S.dirtyBen={};
  if(!S.benTs) S.benTs={};
  if(ok) migraSonno();
  return ok;
}
/* il sonno salvato prima della 4.8 era scritto in ore.minuti: si converte una volta sola */
function migraSonno(){
  if(S.sonnoV===2) return false;
  (S.ben||[]).forEach(function(b){ if(b && b.sonno!==null && b.sonno!==undefined && b.sonno!=="") b.sonno=sonnoOre(b.sonno); });
  S.sonnoV=2; return true;
}

/* ---------- lettura storico ---------- */
var ALIAS={"Reverse Fly":["Reverse Fly manubri","Reverse Fly leggero"]};
var PLAN_W0=30; /* prima settimana del Piano Unico v5 */
function meta(n){ return EX[n] || {g:"—", t:"compl"}; }
function hist(name, side){
  var names=[name];
  return S.log.filter(r=>names.indexOf(r.ex)>=0 && (side===undefined || r.side===side))
              .sort((a,b)=>s2d(a.date)-s2d(b.date));
}
/* storico esteso: include i nomi con cui l'esercizio era loggato prima del piano v5 */
function histAll(name){
  var names=[name].concat(ALIAS[name]||[]);
  return S.log.filter(r=>names.indexOf(r.ex)>=0).sort((a,b)=>s2d(a.date)-s2d(b.date));
}
/* Carico di lavoro = l'ultimo usato. Dopo una salita si resta sul carico nuovo
   anche se le ripetizioni calano: e' la doppia progressione, si risale nel range.
   Si torna al carico precedente solo se la seduta al carico nuovo e' crollata
   (una serie sotto il 75% del minimo del range: il peso era troppo).
   Nessun tetto di carico (decisione di Filippo del 21/11/2026): ne' d'attrezzo ne'
   per la spalla. Dove servono piu' dischi lo dice la progressione (readiness).
   (Prima: ogni seduta non chiusa al top sopra il carico di piano riportava
   al carico di piano, e la progressione tornava indietro.) */
function suggestLoad(def){
  var m=meta(def.n), h=hist(def.n).filter(r=>r.load>0), out;
  if(!h.length) out = def.L||0;
  else {
    var last=h[h.length-1], cur=last.load, prev=null;
    for(var i=h.length-1;i>=0;i--){ if(h[i].load!==cur){ prev=h[i].load; break; } }
    out=cur;
    if(prev!==null && cur>prev){
      var dataUltima=last.date, minimo=Infinity;
      h.forEach(function(r){ if(r.date===dataUltima && r.load===cur) (r.reps||[]).forEach(function(x){ if(x<minimo) minimo=x; }); });
      var soglia=Math.floor((def.lo||0)*0.75);
      if(minimo!==Infinity && minimo<soglia) out=prev;
    }
  }
  return out;
}
/* dischi di casa: fino a quanti kg arriva un manubrio (Profilo, di fabbrica 20).
   Per il Box Squat il carico e' la somma dei due manubri. */
var DISCHI_STD=20;
function dischiCasa(){ var v=+S.dischi; return v>0? v : DISCHI_STD; }
function caricoDisponibile(n){ return meta(n).tot? 2*dischiCasa() : dischiCasa(); }
/* Rientro dopo una pausa (trasferte, settimane piene). La forza regge per circa
   tre settimane senza allenamento, poi cala (McMaster 2013, Sports Med 43:367).
   8-21 giorni: stesso carico, la prima serie fa da prova.
   Oltre 21 giorni: un gradino sotto per questa sola seduta. */
var RIENTRO_AVVISO=8, RIENTRO_TAGLIO=21;
function rientro(n, oggi){
  var h=histAll(n); if(!h.length) return null;
  var ultima=null;
  for(var i=h.length-1;i>=0;i--){ if(dataOk(h[i].date)){ ultima=h[i].date; break; } }
  if(!ultima) return null;
  var rif=oggi? s2d(oggi) : new Date(new Date().setHours(0,0,0,0));
  var gg=Math.round((rif-s2d(ultima))/86400000);
  if(gg<RIENTRO_AVVISO) return null;
  return {gg:gg, taglio: gg>RIENTRO_TAGLIO, ultima:ultima};
}
function lastLoad(name, fallback){
  var h = hist(name).filter(r=>r.load>0);
  return h.length ? h[h.length-1].load : (fallback||0);
}
function lastBand(name, fallback){
  var h = hist(name).filter(r=>r.band);
  return h.length ? h[h.length-1].band : (fallback||"");
}
function lastTwo(name){
  var h = hist(name), seen=[], out=[];
  for(var i=h.length-1;i>=0 && out.length<2;i--){
    if(seen.indexOf(h[i].date)<0){ seen.push(h[i].date); out.push(h[i]); }
  }
  return out;
}
/* soglia doppia progressione: top del range su ≥3 serie su 4, o 3 su 3, o 2 su 2 */
function isTop(reps, hi, sets){
  if(!reps || !reps.length) return false;
  var need = sets>=3 ? 3 : sets;
  return reps.filter(r=>r>=hi).length >= Math.min(need, reps.length) && reps.length>=Math.min(sets,need);
}

/* gradino di carico: con i dischi da 0,5 kg si sale di 1 kg per manubrio.
   Dal 29/11/2026 la spalla non e' un vincolo (Filippo): per ogni dolore vale la regola 15. */
function stepOf(n){
  var m=meta(n);
  if(S.passo1 && !m.band && !m.sec) return Math.min(1, m.step||2);
  return m.step||2;
}

/* ---------- carico di ogni serie (proposta 38, regola 78) ----------
   Una riga del log ha il carico piu' alto in load e, se le serie non sono tutte
   uguali, i carichi di ogni serie in carichi (es. [10,8,8,8]). */
function carichiDi(r){
  var n=(r.reps||[]).length;
  if(r.carichi && r.carichi.length===n) return r.carichi.slice();
  var a=[]; for(var i=0;i<n;i++) a.push(r.load||0);
  return a;
}
function caricoMisto(r){ var c=carichiDi(r); return c.length>1 && c.some(function(x){ return x!==c[0]; }); }
function volumeRiga(r){ var c=carichiDi(r); return (r.reps||[]).reduce(function(a,x,j){ return a+(c[j]||0)*x; },0); }
/* regola 78: oltre questo salto relativo il gradino sale una serie alla volta */
var SALTO_SERIE=0.10;
/* progressione per serie in corso: {alto, base, k} = le prime k serie ad alto, le altre a base.
   Si legge dall'ultima seduta con carichi diversi. Se le serie al carico alto arrivano al
   minimo del range per 2 sedute di fila (stesso alto, stesso k), sale una serie in piu'.
   Con tutte le serie al carico alto torna la regola 1 (tutte:true). */
function pianoSerie(exDef){
  if(!exDef || exDef.b) return null;
  var m=meta(exDef.n); if(m.sec) return null;
  var h=histAll(exDef.n).filter(function(r){ return r.load>0 && dataOk(r.date); }); if(!h.length) return null;
  var dates=[]; h.forEach(function(r){ if(dates.indexOf(r.date)<0) dates.push(r.date); });
  var ses=function(d){ return h.filter(function(r){ return r.date===d; }); };
  var ultima=ses(dates[dates.length-1]);
  if(!ultima.some(caricoMisto)) return null;
  var c=carichiDi(ultima[0]), alto=Math.max.apply(null,c), base=Math.min.apply(null,c);
  var k=c.filter(function(x){ return x===alto; }).length, s=exDef.s||c.length;
  var sale = dates.length>=2 && dates.slice(-2).every(function(d){
    return ses(d).every(function(r){
      var cc=carichiDi(r), a=Math.max.apply(null,cc), kk=cc.filter(function(x){ return x===a; }).length;
      if(a!==alto || kk!==k) return false;
      return cc.every(function(x,j){ return x!==a || (r.reps[j]||0)>=(exDef.lo||0); });
    });
  });
  if(sale) k++;
  if(k>=s) return {alto:alto, base:alto, k:s, tutte:true, sale:sale};
  return {alto:alto, base:base, k:k, sale:sale};
}
function pianoSerieTesto(p){
  if(!p) return "";
  if(p.tutte) return "tutte le serie a "+dec(p.alto)+" kg: da qui vale la regola 1";
  return (p.k===1? "serie 1" : "serie 1-"+p.k)+" a "+dec(p.alto)+" kg, le altre a "+dec(p.base)+" kg (regola 78)";
}

/* ---------- il motore di progressione ---------- */
function readiness(exDef){
  var n=exDef.n, m=meta(n), h=histAll(n), out={ready:false, why:"", cap:false};
  if(exDef.hold){ out.hold=exDef.hold; return out; }
  var ps=pianoSerie(exDef);
  if(ps && !ps.tutte){ out.serie=ps; out.why=pianoSerieTesto(ps); return out; }
  /* scala a livelli: conta solo lo storico dal giorno in cui sei passato al livello in corso */
  var dalLiv=(typeof livelloDal==="function")? livelloDal(n) : null;
  if(dalLiv){ var t0=s2d(dalLiv).getTime(); h=h.filter(function(r){ return s2d(r.date).getTime()>=t0; }); }
  if(!h.length) return out;
  var dates=[...new Set(h.map(r=>r.date))].slice(-2);
  if(dates.length<2) return out;
  /* le due sedute devono essere allo stesso carico di adesso: due top a carichi
     diversi (28 poi 30) non dicono ancora che 30 e' consolidato */
  var cur0 = exDef.b ? lastBand(n, exDef.b) : suggestLoad(exDef);
  var alCarico=function(r){ return exDef.b ? (r.band||"")===cur0 : ((r.load||0)===(cur0||0)); };
  var ok = dates.every(function(d){
    var rows=h.filter(r=>r.date===d);
    if(!rows.every(alCarico)) return false;
    if(exDef.u){ return rows.every(r=>isTop(r.reps, exDef.hi, exDef.s)); }
    return rows.some(r=>isTop(r.reps, exDef.hi, exDef.s));
  });
  if(!ok) return out;
  /* regola dell'11/10: sui composti il top vale per salire solo a RIR 1-2.
     Un top raggiunto a cedimento (RIR 0) resta un buon dato, non una promozione. */
  if(m.t==="comp"){
    var ced=dates.filter(function(d){ return h.some(function(r){ return r.date===d && r.rir===0; }); });
    if(ced.length){ out.cedimento=ced.length; return out; }
  }
  var cur = exDef.b ? lastBand(n, exDef.b) : suggestLoad(exDef);
  if(exDef.b){
    var i=BANDS.indexOf(cur);
    /* 5.15 · banda che aiuta (trazioni e dip con banda): la banda toglie peso, quindi
       si sale togliendo aiuto, con la banda piu' leggera; chiusa la gialla, l'esercizio libero */
    if(m.aiuta){
      var libero=(typeof TEC!=="undefined" && TEC[n] && TEC[n].da) || "l'esercizio";
      if(i<=0) return {ready:true, cap:true, libero:true, why:"range chiuso con la banda più leggera: prova "+libero+" senza banda"};
      return {ready:true, why:"banda "+cur+" → "+BANDS[i-1]+", più leggera: ti aiuta meno", next:BANDS[i-1]};
    }
    /* oltre la rossa si sommano due bande; finite anche quelle serve una banda piu' dura */
    if(i>=BANDS.length-1){ return {ready:true, cap:true, attrezzo:true, why:"servono bande piu' dure: oltre "+cur+" non ne hai. Intanto ritorno in 3 s e 2 s di tenuta"}; }
    return {ready:true, why:"banda "+cur+" → "+BANDS[i+1], next:BANDS[i+1]};
  }
  if(!cur && typeof SCALE!=="undefined" && SCALE[n]){
    var lv=livelloDi(n), sc=SCALE[n];
    if(lv>=sc.length) return {ready:true, cap:true, fine:true, why:"sei all'ultimo livello della scala: aggiungi fino a 3 ripetizioni per serie, poi una serie"};
    return {ready:true, why:"livello "+(lv+1)+": "+sc[lv].t, livello:lv+1};
  }
  if(!cur) return {ready:true, why:"passa alla variante successiva della scala"};
  var step = stepOf(n), nx = cur+step, disp = caricoDisponibile(n), sp = "";
  if(nx>disp){
    /* nessun tetto: se i dischi di casa non bastano, l'app lo dice e propone come salire intanto */
    return {ready:true, cap:true, dischi:true, next:nx, disp:disp,
      why:"servono dischi: "+nx+" kg"+(m.tot? " in tutto" : " per manubrio")+", oggi arrivi a "+disp+". Intanto rallenta la discesa a 3 s o aggiungi 1 s di pausa"+sp};
  }
  /* regola 78: salto oltre il 10% del carico -> sale prima una serie sola */
  if((exDef.s||0)>=2 && cur>0 && step/cur>SALTO_SERIE){
    var p78={alto:nx, base:cur, k:1};
    return {ready:true, why:cur+" → "+nx+" kg sulla prima serie, le altre a "+cur+" (regola 78)"+sp, next:nx, serie:p78};
  }
  return {ready:true, why:cur+" → "+nx+" kg"+sp, next:nx};
}


/* ============================================================
   PIANO FLESSIBILE — dove ti alleni e quanto tempo hai
   ============================================================ */
/* definizione di un'alternativa: dal giorno di trasferta se c'e', altrimenti ALTDEF */
function altDef(n){
  var trovata=null;
  ["T1","T2"].forEach(function(d){ if(trovata || !PLAN || !PLAN[d]) return;
    PLAN[d].ex.forEach(function(x){ if(!trovata && x.n===n) trovata=x; }); });
  if(trovata) return Object.assign({}, trovata);
  var a=ALTDEF[n];
  if(a) return Object.assign({n:n, s:3}, a);
  return extraDef(n);
}
/* gli esercizi della seduta: il giorno del piano, adattato al luogo e al tempo */
var RIDOTTA_N=4, RIDOTTA_MIN=45;
function eserciziPer(day, luogo, rid){
  var p=PLAN[day]; if(!p) return [];
  var lista = rid ? p.ex.slice(0, RIDOTTA_N) : p.ex;
  /* in casa c'e' tutto: pesi, bande e corpo libero. Fuori casa niente pesi: con le bande
     o a corpo libero. Le sedute di trasferta (T1, T2) sono gia' con le bande: senza bande
     passano al corpo libero. */
  if(!luogo || luogo==="casa") return lista.slice();
  if(p.sede!=="Casa" && luogo!=="corpo") return lista.slice();
  var visti={}, out=[];
  lista.forEach(function(x){
    /* esercizi della libreria senza sostituto scritto: uno con lo stesso schema e l'attrezzo che hai (31-libreria.js) */
    var m=ALT[x.n], a = (m && (luogo in m)) ? m[luogo] : (typeof libAlt==="function"? libAlt(x.n, luogo, libEqVero(x)) : x.n);
    if(!a) return;
    /* stesso sostituto per due esercizi: si sommano le serie (al massimo 5), il volume non si perde */
    if(visti[a]){ var gia=out.filter(function(y){ return y.n===a; })[0]; if(gia) gia.s=Math.min(5, (gia.s||3)+(x.s||3)); return; }
    visti[a]=1;
    if(a===x.n){ out.push(Object.assign({}, x)); return; }
    out.push(Object.assign(altDef(a), {n:a, s:x.s, da:x.n}));
  });
  return out;
}
/* luogo scelto per oggi: quello toccato oggi, altrimenti dal benessere (notte fuori = bande) */
function luogoOggi(){
  if(S.luogo && S.luogo.date===today()) return S.luogo.v;
  var pe=(typeof pianoDelGiorno==="function") ? pianoDelGiorno(today()) : null;
  if(pe && pe.stato!=="saltata") return pe.l;
  if(typeof dispoGiorno==="function"){ var dv=((S.dispo||{})[weekOf(today())]||{})[today()]; if(dv==="fuori") return "bande"; if(dv==="fuori0") return "corpo"; }
  var b=benOn(today());
  return (b && b.sede==="Fuori") ? "bande" : "casa";
}
/* settimana di picco: due sedute essenziali invece di quattro */
function picco(w){ return !!(S.picco && S.picco[w]); }
/* 5.9: con 2 o 3 sedute scelte per la settimana, le sedute total body */
function giorniSettimana(w){ return picco(w) ? ["E1","E2"] : ((typeof sedutePerStruttura==="function" && sedutePerStruttura(w)) || giorniBase()); }
/* le sedute di casa della settimana: A-D e quelle nuove del coach (F, G...), meno quelle tolte
   (via) e quelle facoltative (extra). Le trasferte (T1, T2) e il picco (E1, E2) restano a parte. */
function giorniBase(){
  if(!PLAN) return ["A","B","C","D"];
  var g=Object.keys(PLAN).filter(function(d){ return !/^[TE]\d/.test(d) && !PLAN[d].via && !PLAN[d].extra && !PLAN[d].tb && !PLAN[d].jolly && (PLAN[d].ex||[]).length; });
  g.sort(function(a,b){ return a.length-b.length || (a<b? -1 : a>b? 1 : 0); });
  return g.length? g : ["A","B","C","D"].filter(function(d){ return PLAN[d]; });
}
/* tutte le sedute che si possono aprire: quelle di casa, le facoltative, il picco, le trasferte */
function giorniTutti(){
  if(!PLAN) return ["A","B","C","D","E1","E2","T1","T2"];
  var extra=Object.keys(PLAN).filter(function(d){ return !/^[TE]\d/.test(d) && !PLAN[d].via && PLAN[d].extra && !PLAN[d].tb; }).sort();
  return giorniBase().concat(extra, ["E1","E2","T1","T2"].filter(function(d){ return PLAN[d] && !PLAN[d].via; }));
}
function bersaglio(w, riposi){ return Math.max(1, giorniSettimana(w).length - (riposi||0)); }

/* un'impostazione cambiata qui: la memoria sul foglio deve sapere che e' piu' recente */
function cfgTocca(k){ S.cfgTs=S.cfgTs||{}; S.cfgTs[k]=Date.now(); }
