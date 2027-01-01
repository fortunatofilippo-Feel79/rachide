/* ============================================================
   TRAGUARDI E SCARICO (5.16, proposta 57 approvata il 22/12/2026)

   1. Traguardi: gli obiettivi a scadenza del coach, con partenza, oggi e
      arrivo. I numeri NON stanno nel codice (il repository e' pubblico):
      arrivano con l'operazione {"op":"obiettivi"} e restano fra le
      modifiche del piano, sul foglio.
   2. Scarico (regola 9): dopo 8 settimane senza scarico, o con 3
      multiarticolari in calo e 3 giorni rossi in 14, l'app propone una
      settimana col 40% di serie in meno e gli stessi carichi. Decidi tu.
      Fonti: consenso Delphi di Bell 2023 (Sports Med Open 9:87); chi gareggia
      scarica in media ogni 5-6 settimane per circa una settimana (indagine su atleti
      2024, PMC10948666). Le 8 settimane e il 40% sono scelte del progetto.
   ============================================================ */

/* ---------- 1 · traguardi ---------- */
var OBIETTIVI=null;
function obStato(ok, att){ return ok? "ok" : att? "att" : "na"; }
function obVoce(v, O){
  var m=ultimoValido(S.mis), W0=weekOf(O.dal), wOra=weekOf(today()), num1=function(x){ return x==null? "–" : dec(r1(x)); };
  if(v.k==="peso"){
    var ps=benFinestra("peso", today(), 7, true), x=ps.length? media(ps) : null, a=v.a||[];
    var st=x==null? "na" : x>a[1]? "ko" : x>=a[0]? "ok" : "na", gg=Math.round((s2d(O.al)-s2d(today()))/86400000);
    var sl=weightSlope(), sale=st==="ok" && gg>21 && sl.ok && sl.g>pesoCorridoio()[1];
    return {t:"Peso, media 7 giorni", da:num1(v.da)+" kg", ora:num1(x)+" kg", a:a.join("-").replace(/\./g, ",")+" kg", stato:sale? "att" : st,
      nota: st==="ko"? "oltre il traguardo: parlane col coach prima di continuare a salire" : sale? "già nel traguardo con "+Math.floor(gg/7)+" settimane d'anticipo e sale ancora sopra il corridoio" : ""};
  }
  if(v.k==="vita" || v.k==="vt"){
    var y=m && m.vita? (v.k==="vita"? m.vita : (m.torace? m.vita/m.torace : null)) : null, f=v.k==="vita"? num1 : function(z){ return z==null? "–" : z.toFixed(3).replace(".", ","); };
    return {t:v.k==="vita"? "Vita" : "Vita/torace", da:f(v.da), ora:f(y)+(v.k==="vita" && y!=null? " cm" : ""), a:"fino a "+String(v.max).replace(".", ","), stato:y==null? "na" : y>v.max? "ko" : "ok", nota:m && y!=null? "misura del "+m.date.slice(0, 5) : ""};
  }
  if(v.k==="carico"){
    var h=histAll(v.n).filter(function(r){ return dataOk(r.date); }), u=h[h.length-1], cc=u? carichiDi(u) : [], mn=cc.length? Math.min.apply(null, cc) : null;
    var ok=mn!=null && mn>=v.a && (!v.rip || u.reps.every(function(q){ return q>=v.rip; })) && !(u.rir===0);
    return {t:v.n, da:v.da!=null? num1(v.da)+" kg" : "–", ora:u? cc.filter(function(q, i){ return cc.indexOf(q)===i; }).map(num1).join("/")+" kg · "+u.reps.join("-") : "–", a:num1(v.a)+" kg"+(v.rip? " × "+v.rip : ""), stato:obStato(ok), nota:""};
  }
  var ww=[]; for(var w=W0; w<Math.min(wOra, weekOf(O.al)+1); w++) ww.push(w);
  if(v.k==="piene"){
    var n=ww.filter(function(q){ return statoSettimana(q).stato==="piena"; }).length;
    return {t:"Settimane piene", da:"0", ora:n+" su "+ww.length, a:"almeno "+v.a, stato:obStato(n>=v.a), nota:""};
  }
  if(v.k==="reflusso"){
    var c=ww.filter(function(q){ var b=S.ben.filter(function(z){ return z.w===q && reflDi(z)!=null; }).map(reflDi); return b.length && media(b)<=v.max; }).length;
    var tot=weekOf(O.al)-W0+1, max=c+Math.max(0, tot-ww.length);
    return {t:"Settimane con bruciore fino a "+num1(v.max), da:"0", ora:c+" su "+ww.length, a:"almeno "+v.a, stato:c>=v.a? "ok" : max<v.a? "ko" : "na", nota:max<v.a? "non più raggiungibile entro la data: da rivedere col coach" : ""};
  }
  return null;
}
function cardTraguardi(){
  var O=OBIETTIVI; if(!O || !(O.voci||[]).length || !dataOk(O.dal) || !dataOk(O.al)) return "";
  if(miraK()!=="massa" && !(dataOk(O._ts) && s2d(O._ts)>s2d(S.mira.dal))) return "";   /* 5.26: erano i traguardi dell'obiettivo di prima */
  var gg=Math.round((s2d(O.al)-s2d(today()))/86400000), SI={ok:"✓", att:"▲", ko:"✕", na:"○"}, CL={ok:"c-ok", att:"c-att", ko:"c-stop", na:"mut"};
  return '<div class="card"><div class="between"><div class="eyebrow glow">Traguardi al '+esc(O.al.slice(0, 5))+'</div><div class="xs mut">'+(gg>0? 'mancano '+gg+' giorni' : 'scaduti')+'</div></div>'+
    O.voci.map(function(v){ var r=null; try{ r=obVoce(v, O); }catch(e){} if(!r) return "";
      return '<div class="spg"><div class="between"><b class="sm">'+esc(r.t)+'</b><b class="sm '+CL[r.stato]+'">'+SI[r.stato]+' '+esc(r.ora)+'</b></div>'+
        '<div class="xs mut">partenza '+esc(r.da)+' · arrivo '+esc(r.a)+(r.nota? ' · '+esc(r.nota) : '')+'</div></div>'; }).join("")+'</div>';
}
function obControllo(o){
  if(!dataOk(o.dal) || !dataOk(o.al)) return "servono dal e al, come gg/mm/aaaa";
  if(!Array.isArray(o.voci) || !o.voci.length) return "mancano le voci";
  var ko=o.voci.filter(function(v){ return !v || ["peso","vita","vt","carico","piene","reflusso"].indexOf(v.k)<0; });
  return ko.length? "voce sconosciuta (valide: peso, vita, vt, carico, piene, reflusso)" : null;
}

/* ---------- 2 · la settimana di scarico ---------- */
var SC_SETT=8, SC_QUOTA=0.6, SC_BASSA=0.65;
function scaricoSett(w){ return !!(S.scarico||{})[w]; }
/* uno scarico c'e' stato se lo hai scelto, se era di picco, o se le serie dure sono state
   al massimo il 65% della media delle 4 settimane prima */
function scaricoFatto(w){
  if(scaricoSett(w) || picco(w)) return true;
  var d=function(x){ return serieDure(S.log.filter(function(r){ return r.w===x; })).dure; };
  var p=[1,2,3,4].map(function(i){ return d(w-i); }).filter(function(x){ return x>0; });
  return p.length>=3 && d(w)<=SC_BASSA*media(p);
}
function scaricoDa(){
  var ora=weekOf(today()), prime=S.log.map(function(r){ return +r.w; }).filter(function(x){ return x>0; });
  if(!prime.length) return 0;
  var w0=Math.min.apply(null, prime), n=0;
  for(var w=ora-1; w>=w0; w--){ if(scaricoFatto(w)) break; n++; }
  return n;
}
/* quando proporlo: {w: la settimana, perche} oppure null */
function scaricoProposta(){
  var ora=weekOf(today()); if(scaricoSett(ora) || scaricoSett(ora+1)) return null;
  var w=S.sess.some(function(s){ return s.w===ora && !isRest(s); }) || new Date().getDay()===0 ? ora+1 : ora;
  if(stoDecisa("scarico|"+w)==="no") return null;
  var n=scaricoDa(); if(n>=SC_SETT) return {w:w, perche:n+" settimane di fila senza una settimana leggera"};
  var giu=forzaStato().giu.length, rossi=0;
  for(var i=0;i<14;i++) if(recovery(stoGiorno(i)).lvl>=2) rossi++;
  return giu>=3 && rossi>=3? {w:w, perche:giu+" multiarticolari in calo e "+rossi+" mattine con recupero basso in 14 giorni"} : null;
}
function cardScarico(){
  var ora=weekOf(today()), att=scaricoSett(ora)? ora : scaricoSett(ora+1)? ora+1 : 0;
  if(att) return '<div class="flag info mt12"><b>↓</b><div><b>Settimana '+att+' di scarico.</b> Circa il 40% di serie in meno, stessi carichi, nessuna salita. <button class="lnk" data-a="scno" data-w="'+att+'">Annulla</button></div></div>';
  var p=scaricoProposta(); if(!p) return "";
  return '<div class="card"><div class="eyebrow amb">Settimana di scarico · regola 9</div><h2 class="my4-8">Alleggerisci la settimana '+p.w+'?</h2>'+
    '<div class="sm mut">'+esc(p.perche.replace(/^./, function(c){ return c.toUpperCase(); }))+'. Stessi esercizi e stessi carichi, circa il 40% di serie in meno: serve a togliere fatica, non a perdere forza.</div>'+
    '<div class="grid2 mt12"><button class="btn" data-a="scsi" data-w="'+p.w+'">Sì, scarico</button><button class="btn ghost" data-a="scdopo" data-w="'+p.w+'">Non ora</button></div></div>';
}
function scRiduci(lista){ return (lista||[]).map(function(x){ return x.sc? x : Object.assign({}, x, {s:Math.max(1, Math.round((x.s||1)*SC_QUOTA)), sc:true}); }); }
var _listaSedutaSc=listaSeduta;
listaSeduta=function(e){ var l=_listaSedutaSc(e); return (e && e.data && scaricoSett(weekOf(e.data)))? scRiduci(l) : l; };
var _listaPerOggiSc=listaPerOggi;
listaPerOggi=function(day, luogo){ var l=_listaPerOggiSc(day, luogo); return scaricoSett(weekOf(today()))? scRiduci(l) : l; };
/* il generatore sceglie giorni e sedute, ma nello scarico non riempie i gruppi */
var _generaSc=generaSettimana;
generaSettimana=function(w, o){
  var g=_generaSc(w, o); if(!scaricoSett(w)) return g;
  g.tot=Object.assign({}, g.fatte);
  g.sedute=g.sedute.map(function(e){ var x=Object.assign({}, e, {agg:[], ser:{}, cambi:(e.cambi||[]).filter(function(c){ return c.tipo==="via"; })});
    /* con meno serie il tempo basta quasi sempre: tornano gli esercizi tolti per stare nei minuti */
    if((x.via||[]).length && minutiSeduta(listaSeduta(Object.assign({}, x, {via:[]})))<=(x.t||TEMPO_STD)*TOLL){ x.via=[]; x.cambi=[]; }
    var l=listaSeduta(x); x.min=Math.round(minutiSeduta(l)); sommaGruppi(g.tot, contributi(l)); return x; });
  return g;
};
var _riadattaSc=settimanaRiadatta;
settimanaRiadatta=function(m){ return scaricoSett(weekOf(today()))? null : _riadattaSc(m); };
var _statoPrevSc=statoPrevisto;
statoPrevisto=function(w, sedute, bil){ var s=_statoPrevSc(w, sedute, bil); return s==="rotta" && scaricoSett(w)? "tenuta" : s; };
var _jollyProSc=jollyDaProporre;
jollyDaProporre=function(w){ return scaricoSett(w||weekOf(today()))? [] : _jollyProSc(w); };
var _frozenSc=frozen;
frozen=function(){ return _frozenSc() || scaricoSett(weekOf(today())); };
var _revProSc=revProposte;
revProposte=function(day){ return scaricoSett(weekOf(today()))? [] : _revProSc(day); };
var _propOggiSc=proposteOggi;
proposteOggi=function(lista){ var p=_propOggiSc(lista); return scaricoSett(weekOf(today()))? p.filter(function(x){ return x.tipo!=="chiudi" && x.tipo!=="accorcia"; }) : p; };

document.addEventListener("click", function(ev){
  var el=ev.target.closest && ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a, w=+el.dataset.w; if(["scsi","scno","scdopo"].indexOf(a)<0) return;
  if(a==="scdopo") stoDecidi("scarico|"+w, "no");
  else { S.scarico=S.scarico||{}; if(a==="scsi") S.scarico[w]=1; else delete S.scarico[w]; cfgTocca("settimane"); }
  save(); render(); if(SYNC.on()) doPush(false);
  toast(a==="scsi"? "Settimana "+w+" di scarico: serie ridotte, carichi uguali" : a==="scno"? "Scarico annullato" : "Va bene, resta com'è");
});
