/* ============================================================
   GUIDA — come si fa, quando serve
   Scheda tecnica con la figura animata, riscaldamento guidato a
   tempo, timer per le tenute, libreria degli esercizi, suoni.
   ============================================================ */

/* ---------- suoni ----------
   Su iPhone l'audio del web tace col tasto silenzioso, a meno di chiedere la
   sessione "playback" (Safari 17+, WebKit bug 237322). Si chiede solo se lo vuoi. */
function suoniOn(){ return S.suoni!==false; }
function suono(tipo){
  if(!suoniOn()) return;
  suonoPronto();
  var T={serie:[[1200,0.06]], conto:[[880,0.05]], via:[[660,0.08],[990,0.12]], fine:[[880,0.18]],
    tardi:[[660,0.16],[660,0.16]], step:[[740,0.1],[988,0.14]], bersaglio:[[988,0.12],[1318,0.18]],
    salvata:[[523,0.1],[659,0.1],[784,0.1],[1046,0.22]], record:[[660,0.12],[880,0.12],[1100,0.2]]}[tipo]||[[880,0.12]];
  try{
    if(!_AC) return; var t=_AC.currentTime+0.01;
    T.forEach(function(n){
      var o=_AC.createOscillator(), g=_AC.createGain();
      o.type="sine"; o.frequency.value=n[0];
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(S.volume==="basso"?0.08:0.24,t+0.015);
      g.gain.exponentialRampToValueAtTime(0.0001,t+n[1]);
      o.connect(g); g.connect(_AC.destination); o.start(t); o.stop(t+n[1]+0.02);
      t+=n[1]+0.05;
    });
  }catch(e){}
}
/* sostituisce il vecchio bip: stesso significato, suoni con un nome */
function bip(n){ suono(n===3?"record":n===2?"tardi":"fine"); }
var _suonoPronto0 = suonoPronto;
suonoPronto = function(){
  try{ if(S.suoniSilenzioso!==false && navigator.audioSession && navigator.audioSession.type!=="playback") navigator.audioSession.type="playback"; }catch(e){}
  _suonoPronto0();
};

/* ---------- la scheda "Come si fa" ---------- */
/* da quale esercizio di casa viene un'alternativa (per dire cosa sostituisce) */
function sostituisce(n){
  var out=[]; Object.keys(ALT).forEach(function(k){ var m=ALT[k]; if(m.bande===n||m.corpo===n) out.push(k); }); return out;
}
function chipsEsercizio(n){
  var m=meta(n), c=[];
  if(m.g && m.g!=="—") c.push(m.g);
  c.push(m.band?"con banda":m.sec?"a tempo":({comp:"multiarticolare",compl:"complementare",iso:"isolamento",core:"core"}[m.t]||""));
  if(m.uni) c.push("un lato alla volta");
  if(m.tot) c.push("carico: i due manubri insieme");
  var li=(typeof libInfo==="function")? libInfo(n) : null;
  if(li){ if(li.eq) c.unshift(libEqNome(li.eq)); if(li.pat && LIB_PAT[li.pat]) c.push(LIB_PAT[li.pat].toLowerCase()); if(li.liv) c.push(["","base","intermedio","avanzato"][li.liv]); }
  var h='<div class="chips">'+c.filter(Boolean).map(function(x){ return '<span>'+esc(x)+'</span>'; }).join("")+'</div>';
  if(li) li.av.forEach(function(k){ if(LIB_AV[k]) h+='<div class="flag disc mt8"><b>!</b><div>'+esc(LIB_AV[k])+'</div></div>'; });
  return h;
}
function guideSheet(n, tip, giorno){
  /* scheda: quella dell'esercizio; per una variante senza scheda propria, quella dell'esercizio di cui usa la figura */
  var fi=figuraDi(n), gDa=(!G[n] && fi.tipo==="simile" && G[fi.da])? fi.da : null, g=G[n] || (gDa? G[gDa] : null);
  var h='<div class="eyebrow amb">Come si fa</div><h2 style="margin:3px 0 6px;font-size:20px">'+esc(n)+'</h2>';
  if(EX[n]) h+=chipsEsercizio(n);
  /* 5.14: una voce del riscaldamento presa da Markour porta la sua scheda e la fonte */
  var wmk=WARM.filter(function(w){ return w.n===n && w.mk; })[0];
  if(wmk && typeof mkRiscRiga==="function") h+=mkRiscRiga(wmk.mk, wmk.mkDose, false);
  /* 5.10: lo schema fermo in tre fotogrammi in cima alla scheda (prototipo approvato il 12/12/2026);
     partenza, arrivo, animazione ed errore tipico restano nella figura grande qui sotto */
  if(figHas(n) && typeof figSchema==="function") h+=figSchema(n, {cls:"lib"});
  /* scheda sul corpo: come ti metti, come ti muovi, cosa senti, quando sbagli. La figura passa in fondo, chiusa. */
  var tec=(typeof tecHas==="function") && tecHas(n);
  if(tec){
    if(tip) h+='<div class="flag info"><b>Oggi</b><div>'+esc(tip)+'</div></div>';
    h+=tecScheda(n);
    if(figHas(n)) h+='<details class="altro mt12"><summary>Figura: partenza, arrivo e animazione</summary><div class="mt8">'+posBlock(n)+'</div>'+
      (fi.tipo==="simile"? '<div class="xs mut mt4">Figura di «'+esc(fi.da)+'»: il movimento è lo stesso.</div>' : '')+'</details>';
  }
  if(!tec && figHas(n)) h+=posBlock(n);
  if(tec){ /* il resto della scheda vecchia non serve */ }
  else if(fi.tipo==="simile") h+='<div class="xs mut" style="margin:6px 0 2px">Figura di «'+esc(fi.da)+'»: il movimento è lo stesso'+(gDa? ', e anche la scheda qui sotto è la sua.' : '.')+'</div>';
  else if(fi.tipo==="nessuna" && (g||tip)) h+='<div class="xs mut" style="margin:6px 0 2px">Questo esercizio non ha ancora una figura: segui il testo. Il coach lo vede nel briefing.</div>';
  if(tip && !tec) h+='<div class="flag info"><b>Oggi</b><div>'+esc(tip)+'</div></div>';
  if(g && !tec){
    h+='<div class="gsez"><div class="eyebrow glow">Posizione e movimento</div><div class="sm">'+esc(g.p)+'</div></div>';
    h+='<div class="gsez"><div class="eyebrow c-ok">Devi sentire</div><div class="sm">'+esc(g.f)+'</div></div>';
    var pd=posDef(n);
    if(pd && pd.no && pd.no.length) h+='<div class="gsez"><div class="eyebrow c-stop">NON devi sentire fastidio qui</div><div class="chips mt4">'+
      zoneNomi(pd.no).map(function(z){ return '<span class="no">'+esc(z)+'</span>'; }).join("")+'</div>'+
      '<div class="xs mut mt4">Se lo senti: ferma la serie e tocca ⚠ Dolore, segnando zona e intensità.</div></div>';
    h+='<div class="gsez"><div class="eyebrow c-stop">Stai sbagliando se</div><div class="sm">'+esc(g.e)+'</div></div>';
    h+='<div class="gsez"><div class="eyebrow amb">Correzione</div><div class="sm">'+esc(g.c)+'</div></div>';
  } else if(!tec && !tip && !figHas(n)){ h+='<div class="sm mut">Nessuna scheda tecnica per questo esercizio.</div>'; }
  var al=ALT[n], so=sostituisce(n);
  if(al && (al.bande||al.corpo)){
    h+='<div class="gsez"><div class="eyebrow">Fuori casa</div><div class="altrow">'+
      (al.bande? '<button class="btn sm" data-a="guida" data-n="'+esc(al.bande)+'">Bande · '+esc(al.bande)+'</button>' : '')+
      (al.corpo? '<button class="btn sm" data-a="guida" data-n="'+esc(al.corpo)+'">Corpo libero · '+esc(al.corpo)+'</button>' : '')+'</div></div>';
  }
  if(so.length) h+='<div class="xs mut mt12">Sostituisce fuori casa: '+esc(so.join(", "))+'.</div>';
  if(EX[n] && !S.draft && typeof sedAggiungiA==="function") h+='<button class="btn mt16" data-a="libadd" data-n="'+esc(n)+'">＋ Aggiungi a una seduta</button>';
  h+='<button class="btn'+(EX[n] && !S.draft? ' ghost' : '')+'" style="margin-top:'+(EX[n] && !S.draft? 8 : 16)+'px" data-a="x">Chiudi</button>';
  Fig.vel=1; Fig.pausa=false;
  sheet(h);
  posAggiorna();
}
function erroreTipico(n){
  var box=document.getElementById("errbox"); if(!box) return;
  if(box.style.display==="block"){ box.style.display="none"; stopAnim(); return; }
  box.style.display="block"; box.innerHTML=animBlock(n); startAnim(n);
}

/* ---------- riscaldamento guidato ---------- */
var WG=null;
/* una seduta nuova del coach (F, G...) prende l'attivazione di A (parte alta) o di B (gambe), da cosa allena */
function attivDi(day){
  var A=WARM[warmIAtt()];
  if(A && A.var && A.var[day]) return day;
  var p=PLAN && PLAN[day], gambe=0, tot=0;
  ((p && p.ex)||[]).forEach(function(x){ var g=meta(x.n).g; if(g==="Core") return; tot++; if(g==="Gambe") gambe++; });
  return (tot && gambe*2>=tot)? "B" : "A";
}
function warmNome0(i, day){ var x=WARM[i]; return (x.fig && x.fig[attivDi(day)]) ? x.fig[attivDi(day)] : x.n; }
function warmTesto0(i, day){ var x=WARM[i]; return x.var? x.var[attivDi(day)] : x.d; }
/* il riscaldamento di una seduta: quello di base (blocco scoliosi + attivazione del giorno) o quello
   scritto dal coach con {"op":"riscaldamento"} per quella seduta o per tutte (32-revisione.js) */
var WARM_X={}, WARM_AVV={};   /* WARM_AVV: serie di avvicinamento accese/spente dal coach, per seduta o "*" (5.0.1) */
function warmDi(day){
  var x=WARM_X[day] || WARM_X["*"];
  if(x && x.length) return x.map(function(v, i){
    var ia=warmIAtt();
    if(v.n==="Attivazione del giorno") return {n:v.n, d:v.d||warmTesto0(ia, day), sec:+v.sec||WARM_SEC[ia]||75, fig:warmNome0(ia, day)};
    return {n:v.n, d:v.d||"", sec:+v.sec||60, fig:v.n}; });
  /* bl: a che blocco appartiene la voce; mk: la scheda Markour da cui viene. Le voci solo:"alto" (spalle)
     entrano solo se la seduta ha spinte o tirate: la lista dipende dal piano, non dal momento */
  var out=[], alto=warmAlto(day);
  WARM.forEach(function(w, i){
    if(w.solo==="alto" && !alto) return;
    var o={n:w.n, d:warmTesto0(i, day), sec:WARM_SEC[i]||60, fig:warmNome0(i, day), bl:w.bl||"oggi"};
    if(w.mk){ o.mk=w.mk; o.mkDose=w.mkDose||""; }
    out.push(o);
  });
  return out;
}
function warmNome(i, day){ var x=warmDi(day)[i]; return x? x.fig : ""; }
function warmTesto(i, day){ var x=warmDi(day)[i]; return x? x.d : ""; }
function warmMin(day){ return Math.max(1, Math.round(warmDi(day).reduce(function(a,x){ return a+x.sec; }, 0)/60)); }
function warmGuidato(i){
  var d=S.draft; if(!d) return;
  suonoPronto();
  WG={i:i||0, t0:Date.now(), pausa:0, fermo:null};
  warmPasso();
}
function warmPasso(){
  var d=S.draft; if(!d || !WG) return;
  var wl=warmDi(d.day), i=WG.i, x=wl[i], nome=x.fig, dur=x.sec||60, testo=x.d;
  var h='<div class="between"><div class="eyebrow amb">Riscaldamento guidato · '+(i+1)+' di '+wl.length+'</div>'+
    '<div class="xs mut">'+({gen:"per scaldarti", sch:"blocco schiena", mk:"spalle, da Markour"}[x.bl] || "per la seduta di oggi")+'</div></div>'+
    '<h2 style="margin:4px 0 2px;font-size:20px">'+esc(x.n)+'</h2>'+
    '<div class="sm mut mb8">'+esc(testo)+'</div>'+
    (x.mk && typeof mkRiscRiga==="function"? mkRiscRiga(x.mk, x.mkDose, true) : '')+
    figBox(nome, {cls:"grande"})+
    (posDef(nome)? '<ul class="wgcheck">'+posDef(nome).co.map(function(c){ return '<li>'+esc(c[1])+'</li>'; }).join("")+'</ul>' : '')+
    '<div class="wgtimer"><svg viewBox="0 0 44 44" class="ring"><circle cx="22" cy="22" r="19" class="rb"/><circle cx="22" cy="22" r="19" class="rf" id="wgring" stroke-dasharray="119.4" stroke-dashoffset="0"/></svg>'+
    '<div><div class="rclk" id="wgclock">'+mmss(dur)+'</div><div class="xs mut" id="wgnext">'+(i<wl.length-1? "Poi: "+esc(wl[i+1].n) : "Ultimo blocco")+'</div></div></div>'+
    '<div class="grid3 mt12"><button class="btn sm ghost" data-a="wgprev"'+(i===0?" disabled":"")+'>‹ Indietro</button>'+
    '<button class="btn sm" data-a="wgpausa" id="wgpb">Pausa</button>'+
    '<button class="btn sm ghost" data-a="wgnext">Avanti ›</button></div>'+
    '<button class="btn ghost mt12" data-a="wgstop">Chiudi la guida</button>';
  sheet(h);
  Fig.riparti();
  suono("step");
}
function warmTick(){
  if(!WG || !S.draft) return;
  var sh=document.getElementById("sheet"); if(!sh || !sh.classList.contains("on") || !document.getElementById("wgclock")){ WG=null; return; }
  if(WG.fermo) return;
  var wx=warmDi(S.draft.day)[WG.i], dur=((wx&&wx.sec)||60)*1000, el=Date.now()-WG.t0-WG.pausa, left=Math.max(0, dur-el);
  var c=document.getElementById("wgclock"), r=document.getElementById("wgring");
  if(c) c.textContent=mmss(left/1000);
  if(r) r.setAttribute("stroke-dashoffset", (119.4*(1-left/dur)).toFixed(1));
  var s=Math.ceil(left/1000);
  if(s<=3 && s>0 && WG.ultimo!==s){ WG.ultimo=s; suono("conto"); }
  if(left<=0){ warmFatto(WG.i); warmAvanti(); }
}
function warmFatto(i){ var d=S.draft; if(d && d.warm) d.warm[i]=true; save(); }
function warmAvanti(){
  if(!WG) return;
  if(WG.i>=warmDi(S.draft.day).length-1){ WG=null; closeSheet(); suono("salvata"); toast("Riscaldamento completato"); render(); return; }
  WG={i:WG.i+1, t0:Date.now(), pausa:0, fermo:null}; warmPasso();
}

/* ---------- timer per le tenute (plank, side plank, isometrie) ---------- */
var hold=null;
function holdStart(i, lato){
  var d=S.draft, e=d && d.ex[i]; if(!e) return;
  var def=e.def||PLAN[d.day].ex[i];
  suonoPronto();
  var target = def.u ? (lato==="D" ? def.lo : def.hi) : def.hi;
  if(def.u && !def.asym) target=def.hi;
  hold={i:i, lato:lato||"v", t0:Date.now()+3000, target:target, fase:"pre", ultimo:4};
  render();
}
function holdStop(salva){
  var d=S.draft; if(!hold || !d){ hold=null; return; }
  var e=d.ex[hold.i], sec=Math.max(0, Math.round((Date.now()-hold.t0)/1000));
  if(salva && hold.fase==="run" && e){
    if(hold.lato==="S"||hold.lato==="D") e.cur[hold.lato]=sec; else e.cur.v=sec;
    /* 5.6: nella vista nuova lo Stop di una tenuta senza lati chiude la serie (un tocco) */
    if(!S.sedutaClassica && hold.lato!=="S" && hold.lato!=="D" && typeof serieChiudi==="function"){
      var ii=hold.i; hold=null; serieChiudi(e, e.def||PLAN[d.day].ex[ii], ii, null); toast(sec+" secondi: serie salvata"); return; }
    toast(sec+" secondi: controlla e tocca «Serie fatta»");
  }
  hold=null; render();
}
function holdTick(){
  if(!hold) return;
  var now=Date.now(), el=document.getElementById("hclock");
  if(hold.fase==="pre"){
    var s=Math.ceil((hold.t0-now)/1000);
    if(s<=0){ hold.fase="run"; suono("via"); }
    else if(s!==hold.ultimo){ hold.ultimo=s; suono("conto"); }
    if(el) el.textContent = s>0 ? String(s) : "Via";
    return;
  }
  var sec=Math.floor((now-hold.t0)/1000);
  if(el) el.textContent=mmss(sec);
  if(sec===hold.target && !hold.ok){ hold.ok=true; suono("bersaglio"); var b=document.getElementById("hbox"); if(b) b.classList.add("ok"); }
}
function holdBox(i, def){
  var m=meta(def.n||""); if(!m.sec && !def.sec) return "";
  if(hold && hold.i===i){
    return '<div class="hold'+(hold.ok?" ok":"")+'" id="hbox"><div><div class="eyebrow">'+(hold.lato==="S"?"Sinistra · ":hold.lato==="D"?"Destra · ":"")+'bersaglio '+hold.target+' s</div>'+
      '<div class="rclk" id="hclock">'+(hold.fase==="pre"?"3":"0:00")+'</div></div>'+
      '<div class="row"><button class="btn sm ghost" data-a="hold0">Annulla</button><button class="btn sm pri" data-a="holdok">Stop</button></div></div>';
  }
  if(def.u) return '<div class="grid2 mt8"><button class="btn sm" data-a="hold" data-i="'+i+'" data-v="S">▶ Timer sinistra</button>'+
    '<button class="btn sm" data-a="hold" data-i="'+i+'" data-v="D">▶ Timer destra</button></div>';
  return '<button class="btn sm w100 mt8" data-a="hold" data-i="'+i+'">▶ Timer con conto alla rovescia</button>';
}

/* ---------- libreria: tutti gli esercizi, quando ti serve ----------
   Filtri: attrezzo, schema di movimento, muscolo, seduta. La scheda di ogni
   esercizio e' quella di 24-tecnica.js; quelli nuovi stanno in 31-libreria.js. */
var LIBF={eq:"tutti", pat:"", mu:"", sed:""}, LIB_Q="";
function libIndice(){
  var idx={}, add=function(n, tag){ if(!n) return; (idx[n]=idx[n]||{n:n, tag:{}}).tag[tag]=1; };
  ["Cat-cow","Rotazioni toraciche","Bird-dog con pausa 3s","Respirazione costale asimmetrica","Glute bridge","Band pull-apart"].forEach(function(n){ add(n,"risc"); });
  Object.keys(PLAN||{}).forEach(function(d){
    if(PLAN[d].via) return;
    PLAN[d].ex.forEach(function(x){
      add(x.n, /^T/.test(d)?"trasf":/^E/.test(d)?"picco":d);
      var al=ALT[x.n]; if(al){ add(al.bande,"trasf"); add(al.corpo,"trasf"); }
    });
  });
  (typeof libTutti==="function"? libTutti() : []).forEach(function(n){ add(n, "tutti"); });
  return Object.keys(idx).filter(function(k){ return typeof LIB_ESCLUSI==="undefined" || LIB_ESCLUSI.indexOf(k)<0; }).map(function(k){
    var x=idx[k], t=tecHas(k)? tecDef(k) : null, i=(typeof libInfo==="function")? libInfo(k) : {eq:"", pat:""};
    x.eq=i.eq; x.pat=i.pat; x.liv=i.liv; x.lib=i.lib; x.mu=t? (t.m||[]).concat(t.m2||[]) : []; x.m=t? t.m||[] : [];
    return x;
  }).sort(function(a,b){ return a.n.localeCompare(b.n, "it"); });
}
function libPasso(x){
  if(LIBF.eq!=="tutti" && x.eq!==LIBF.eq) return false;
  if(LIBF.pat && x.pat!==LIBF.pat) return false;
  if(LIBF.mu && x.mu.indexOf(LIBF.mu)<0) return false;
  if(LIBF.sed && !x.tag[LIBF.sed]) return false;
  return true;
}
function libCerca(x){ var m=meta(x.n); return (x.n+" "+(m.g||"")+" "+libEqNome(x.eq)+" "+(LIB_PAT[x.pat]||"")+" "+tecMuscoli(x.mu).join(" ")).toLowerCase(); }
function libCard(x, azione){
  var m=meta(x.n), t=tecHas(x.n)? tecDef(x.n) : null;
  var fig=figHas(x.n)? figMini(x.n) : '<div class="figmini mappa">'+(t? tecMappa(t.m, t.m2) : '')+'</div>';
  return '<button class="libc" data-a="'+(azione||"guida")+'" data-n="'+esc(x.n)+'" data-s="'+esc(libCerca(x))+'">'+fig+
    '<b>'+esc(x.n)+'</b><span>'+esc(x.tag.risc? "riscaldamento" : [libEqNome(x.eq), m.g&&m.g!=="—"? m.g : ""].filter(Boolean).join(" · "))+'</span></button>';
}
/* 5.7: la scheda Esercizi diventa Piano, in tre parti (proposta 48):
   la settimana, le sedute, la libreria degli esercizi */
/* 5.22: la pagina Settimana, prima «Piano»: il calendario e i gruppi, poi le sedute */
function viewEsercizi(){
  var w=weekOf(today()), st=statoSettimana(w), n=S.sess.filter(function(s){ return s.w===w && !isRest(s); }).length;
  return topbar("Allenamento", "Settimana "+w+(picco(w)? " · picco" : "")+" · "+n+(n===1? " seduta fatta" : " sedute fatte")+" · "+STATO_SETT[st.stato].t)+alleTabs()+heroAlle(w)+
    '<div class="wrap">'+miraRiga("alle")+numeriAlle(w)+pianoSettimana()+cardTrend("alle")+'<h2 class="ah2">Le sedute</h2>'+pianoSedute()+'<div class="sesfondo"></div></div>';
}
/* 5.22: la pagina Libreria. Esercizi, Percorsi e Mobilita' (Markour), Letture (le sue frasi) */
var LIB_SEZ="es";
function viewLibreria(){
  var sez=[["es","Esercizi"],["perc","Percorsi"],["mob","Mobilità"],["cons","Letture"]];
  var h=topbar("Allenamento", "Libreria: come si fa")+alleTabs()+'<div class="wrap"><div class="seg4 mt12" role="tablist" aria-label="Sezioni della Libreria">'+sez.map(function(x){
    return '<button role="tab" aria-selected="'+(LIB_SEZ===x[0])+'" class="'+(LIB_SEZ===x[0]?"on":"")+'" data-a="libsez" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div>';
  return h+(LIB_SEZ==="perc"? mkPercorsi() : LIB_SEZ==="mob"? mkMobilita() : LIB_SEZ==="cons"? mkConsigli() : libreria())+'</div>';
}
function pianoBase(){
  var w=weekOf(today()), giorni=giorniSettimana(w);
  var fatte=S.sess.filter(function(s){ return s.w===w && !isRest(s); });
  var next=giorni.filter(function(d){ return !sedutaCoperta(w, d); })[0];
  var pNext=prossimaDelPiano(w);
  if(pNext && giorni.indexOf(pNext.d)>=0 && !sedutaCoperta(w, pNext.d)) next=pNext.d;
  return {w:w, giorni:giorni, fatte:fatte, next:next, completa:!next, stw:statoSettimana(w)};
}
function pianoSettimana(){
  var b=pianoBase();
  return '<div class="mt12">'+cardSettimana(b.w, b.fatte, b.giorni, b.completa, b.stw)+cardChiusura(b.w, b.completa)+'</div>';
}
function pianoSedute(){
  var b=pianoBase();
  /* 5.11: la jolly sempre a portata, anche a settimana chiusa (non con un malanno segnato stamattina) */
  var mal=(typeof malOggi==="function") && malOggi();
  return '<div class="sm mut mt12">Tocca una seduta per farla adesso, anche se non è quella del giorno.</div>'+
    (mal? '' : '<div class="card mt8"><button class="item" data-a="jolly"><div class="badge">J</div><div class="t"><b>Jolly · dai gruppi più indietro</b>'+
      '<span class="xs mut">15-90′ · casa, bande o corpo libero · l\'app sceglie gli esercizi dalla settimana</span></div><div class="ch">›</div></button></div>')+
    '<div class="mt8">'+listaSedute(b.next, b.w)+'</div>'+
    '<button class="btn mt12" data-a="sedlista">✎ Modifica le sedute del piano</button>';
}
function libreria(){
  var tutti=libIndice(), lista=tutti.filter(libPasso);
  var h='<div class="xs mut mt12">'+tutti.length+' esercizi con la scheda: come ti metti, come ti muovi, cosa senti.</div>';
  h+='<input type="search" id="libq" placeholder="Cerca: nome, muscolo, attrezzo" value="'+esc(LIB_Q)+'" class="mt12" aria-label="Cerca un esercizio">';
  var pill=function(f){ return '<button class="pill'+(LIBF.eq===f[0]?" on":"")+'" data-a="libf" data-v="'+f[0]+'">'+f[1]+'</button>'; };
  h+='<div class="libf"><div class="pills">'+[["tutti","Tutti"]].concat(LIB_EQ).map(pill).join("")+'</div></div>';
  var sel=function(id, etichetta, cur, opz){ return '<label class="libsel"><span class="xs mut">'+etichetta+'</span><select id="'+id+'" aria-label="'+etichetta+'"><option value="">Tutti</option>'+
    opz.map(function(o){ return '<option value="'+esc(o[0])+'"'+(cur===o[0]?" selected":"")+'>'+esc(o[1])+'</option>'; }).join("")+'</select></label>'; };
  var sedute=[["risc","Riscaldamento"]].concat(giorniBase().map(function(d){ return [d, d+" · "+PLAN[d].name]; }),
    giorniTutti().filter(function(d){ return PLAN[d].extra; }).map(function(d){ return [d, d+" · "+PLAN[d].name]; }), [["picco","Picco"],["trasf","Trasferta e fuori casa"]]);
  h+='<div class="libsels">'+sel("libpat","Schema",LIBF.pat,Object.keys(LIB_PAT).map(function(k){ return [k, LIB_PAT[k]]; }))+
    sel("libmu","Muscolo",LIBF.mu,Object.keys(TEC_MUSC).map(function(k){ return [k, TEC_MUSC[k]]; }))+
    sel("libsed","Seduta",LIBF.sed,sedute)+'</div>';
  var filtri=LIBF.eq!=="tutti" || LIBF.pat || LIBF.mu || LIBF.sed;
  h+='<div class="between" style="margin:10px 0 2px"><div class="xs mut" id="libn">'+lista.length+(lista.length===1?" esercizio":" esercizi")+'</div>'+
    (filtri? '<button class="xs b7 c-act" data-a="libazz">Togli i filtri</button>' : '')+'</div>';
  h+='<div class="libgrid" id="libgrid">'+lista.map(function(x){ return libCard(x); }).join("")+'</div>';
  if(!lista.length) h+='<div class="sm mut" style="margin:12px 0">Nessun esercizio con questi filtri.</div>';
  h+='<div class="xs mut" style="margin:12px 0 4px">Tocca un esercizio: la scheda completa, i muscoli che lavorano, gli errori e come correggerli. Da lì puoi aggiungerlo a una seduta.</div>';
  h+='<div class="eyebrow" style="margin:16px 0 6px">I tre segnali che fermano la serie</div><div class="card">';
  STOPS.forEach(function(s){ h+='<div class="flag stop">•<div>'+esc(s)+'</div></div>'; });
  h+='</div><div style="height:24px"></div>';
  setTimeout(function(){ if(LIB_Q) libFiltra(LIB_Q); }, 0);
  return h;
}
function libFiltra(q){
  LIB_Q=q; q=String(q||"").toLowerCase().trim();
  var n=0;
  [].forEach.call(document.querySelectorAll("#libgrid .libc"), function(b){ var ok=(!q || b.dataset.s.indexOf(q)>=0); b.style.display = ok ? "" : "none"; if(ok) n++; });
  var c=document.getElementById("libn"); if(c) c.textContent=n+(n===1?" esercizio":" esercizi");
}

/* orologio fine per guida e timer: 4 volte al secondo, solo quando servono */
setInterval(function(){ if(WG) warmTick(); if(hold) holdTick(); }, 250);

/* ---------- schermo acceso mentre guardi un esercizio o ti alleni ----------
   Screen Wake Lock API: Safari su iPhone da iOS 16.4, nelle app aggiunte alla Home da iOS 18.4;
   Chrome e Android da tempo. Lo schermo resta acceso con la scheda Come si fa aperta, durante la
   seduta, il riscaldamento guidato e i timer; torna normale appena chiudi. Si spegne in Coach. */
var WAKE={lock:null, chiede:false, ok:!!(typeof navigator!=="undefined" && navigator.wakeLock && navigator.wakeLock.request), err:""};
function wakeServe(){
  if(S.schermoAcceso===false) return false;
  if(S.draft && V==="oggi") return true;
  if((typeof WG!=="undefined" && WG) || (typeof hold!=="undefined" && hold)) return true;
  return !!document.querySelector("#sheet.on #posblock, #sheet.on .figbox");
}
function wakeAggiorna(){
  if(!WAKE.ok) return;
  var serve=wakeServe() && document.visibilityState==="visible";
  if(serve && !WAKE.lock && !WAKE.chiede){
    WAKE.chiede=true;
    navigator.wakeLock.request("screen").then(function(l){
      WAKE.lock=l; WAKE.err="";
      l.addEventListener("release", function(){ WAKE.lock=null; });
    }).catch(function(e){ WAKE.err=(e && e.message)||"rifiutato"; }).then(function(){ WAKE.chiede=false; });
  } else if(!serve && WAKE.lock){
    var l=WAKE.lock; WAKE.lock=null; l.release().catch(function(){});
  }
}
/* dopo ogni tocco (il permesso di tenere acceso lo schermo si chiede durante un gesto),
   al ritorno nell'app e ogni secondo e mezzo per accorgersi di quando chiudi */
document.addEventListener("click", function(){ wakeAggiorna(); });
document.addEventListener("visibilitychange", wakeAggiorna);
setInterval(wakeAggiorna, 1500);
