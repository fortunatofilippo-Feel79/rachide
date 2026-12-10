/* =========================================================================
   5.5 · LA CODA DELLE DECISIONI (proposta 46, approvata il 10/12/2026)
   Una coda sola per quello che si decide prima della seduta: la tua giornata
   (luogo, minuti, giorni dopo), le proposte dallo stato di oggi, la seduta
   preparata. Niente cambia finché non decidi; fino a Inizia puoi cambiare idea
   e seduta e settimana si ricalcolano (5.3). In Oggi resta una riga sola:
   «1 decisione: seduta più corta ›».
   ========================================================================= */
var DEC={aperta:false};

/* la seduta che Oggi mostra: giorno, voce del piano, luogo, lista del piano e lista con le decisioni */
function sedutaDiOggi(){
  var w=weekOf(today()), giorni=giorniSettimana(w);
  var next=giorni.filter(function(d){ return !sedutaCoperta(w, d); })[0];
  var pNext=prossimaDelPiano(w);
  if(pNext && giorni.indexOf(pNext.d)>=0 && !sedutaCoperta(w, pNext.d)) next=pNext.d;
  if(!next || !PLAN[next]) return null;
  var vp=voceDelPiano(next), futura=!!(vp && vp.data!==today() && vp.stato==="futura");
  var lu=futura? ((S.luogo && S.luogo.date===today())? S.luogo.v : vp.l) : luogoOggi();
  var piano=(vp && vp.l===lu)? listaSeduta(vp) : listaPerOggi(next, lu);
  return {w:w, d:next, vp:vp, futura:futura, l:lu, piano:piano, lista: futura? piano : stoApplicaLista(piano)};
}

var DEC_BREVE={chiudi:"la seduta che chiude la settimana", sost:"un cambio di esercizio", range:"un cambio di ripetizioni", piu:"una serie in più", nuovo:"un esercizio in più", meno:"una serie in meno"};
/* le decisioni aperte (in parole brevi) e quante ne hai prese oggi */
function decisioniDi(o){
  var aperte=[], prese=0;
  if(!o.futura) proposteOggi(o.piano).forEach(function(p){
    if(stoDecisa(p.id)) prese++; else aperte.push(p.t.split(":")[0].toLowerCase()); });
  if(typeof revProposte==="function") revProposte(o.d).forEach(function(x){ aperte.push(DEC_BREVE[x.tipo] || x.t); });
  if(typeof revDecOggi==="function") prese+=revDecOggi(o.d).length;
  return {aperte:aperte, prese:prese};
}
/* la riga nella card della seduta */
function rigaDecisioni(o){
  var k=decisioniDi(o), n=k.aperte.length, t;
  if(n) t=n+(n===1? " decisione: " : " decisioni: ")+k.aperte.slice(0,2).join(", ")+(n>2? "…" : "");
  else if(k.prese) t=k.prese+(k.prese===1? " decisione presa" : " decisioni prese")+" · puoi cambiare idea";
  else t="La tua giornata · nessuna proposta";
  return '<button class="decrow'+(n? " aperta" : "")+'" data-a="decapri"><span>'+esc(t)+'</span><b>›</b></button>';
}

var DISPO_TESTO={casa:"libero, a casa", fuori:"fuori, con le bande", fuori0:"fuori, senza niente", no:"occupato"};
function ggBreve(d){ return GG_NOME[ggDi(d)].slice(0,3).toLowerCase()+" "+(+d.slice(0,2)); }
function decisioniHtml(o){
  var w=o.w, oggi=today(), min=Math.round(minutiSeduta(o.lista));
  var h='<div class="eyebrow">'+(o.futura? 'Prossima seduta' : 'Oggi')+'</div><h2 class="my4-8">Decisioni per la seduta '+o.d+'</h2>'+
    '<div class="sm mut">Niente cambia finché non decidi. Fino a Inizia puoi cambiare idea: seduta e settimana si ricalcolano.</div>';
  /* 1 · la tua giornata: luogo e minuti di oggi, i giorni dopo */
  var T=o.futura? (o.vp.t||tempoGiorno(w, o.vp.data)) : tempoGiorno(w, oggi), ora=o.vp && o.vp.ora;
  h+='<div class="decsez">La tua giornata</div>'+
    '<div class="decg"><div><b>'+(o.futura? ggBreve(o.vp.data) : 'Oggi')+' · '+MOD_NOME[o.l].toLowerCase()+' · '+T+'′</b>'+(ora? '<span>'+esc(ora)+' nel piano</span>' : '')+'</div>'+
    '<button class="btn sm" data-a="piano">Cambia</button></div>';
  var dopo=dateSettimana(w).filter(function(d){ return giorniFa(d)<0 && (!o.futura || d!==o.vp.data); });
  if(dopo.length){
    var sed=seduteDelPiano(w), gruppi=[];
    dopo.forEach(function(d){
      var e=sed.filter(function(x){ return x.data===d && x.stato==="futura"; })[0];
      var t=e? "seduta "+e.d+" · "+MOD_NOME[e.l].toLowerCase()+(e.t? " "+e.t+"′" : "") : (DISPO_TESTO[dispoGiorno(w, d)]||dispoGiorno(w, d));
      var g=gruppi[gruppi.length-1];
      if(g && g.t===t && !e) g.d.push(d); else gruppi.push({t:t, d:[d]});
    });
    h+='<div class="decg"><div>'+gruppi.map(function(g){ return '<b>'+g.d.map(ggBreve).join(", ")+'</b> '+esc(g.t); }).join("<br>")+'</div>'+
      '<button class="btn sm" data-a="piano">Cambia</button></div>';
  }
  /* 2 · dallo stato di oggi */
  if(!o.futura){
    var pr=proposteOggi(o.piano);
    h+='<div class="decsez">Dal tuo stato di oggi</div>'+
      (pr.length? pr.map(stoProposta).join("") : '<div class="xs mut">Nessuna proposta: lo stato di oggi non chiede cambi.</div>');
  }
  /* 3 · dalla revisione delle sedute */
  if(typeof revisioneCorpo==="function") h+='<div class="decsez between"><span>Dalla revisione delle sedute</span><button class="xs b7 c-act" data-a="revperche">Come decide</button></div>'+revisioneCorpo(o.d, o.l);
  if(!o.futura && typeof fineSettimana==="function"){
    var f=fineSettimana(o.lista);
    h+='<div class="xs mt12" style="color:'+(f.sotto.length? 'var(--amb)' : 'var(--ok)')+'"><b>'+(f.sotto.length? '▲ ' : '✓ ')+fineEtichetta(f)+':</b> '+esc(fineTesto(f))+'</div>';
  }
  h+='<button class="btn pri mt12" data-a="open" data-d="'+o.d+'" data-l="'+o.l+'">'+(S.draft? 'Riprendi la seduta '+S.draft.day : o.futura? 'Anticipala a oggi' : 'Inizia · '+o.d+' in '+min+'′')+'</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>';
  return h;
}
function decisioniApri(){
  var o=sedutaDiOggi(); if(!o) return;
  sheet(decisioniHtml(o)); DEC.aperta=true;
}
/* dopo ogni decisione render() ridisegna Oggi: se la coda e' aperta, si ridisegna anche lei */
function decisioniAggiorna(){
  if(!DEC.aperta) return;
  var sh=document.getElementById("sheet"); if(!sh || !sh.classList.contains("on")){ DEC.aperta=false; return; }
  var o=(V==="oggi" && !S.draft)? sedutaDiOggi() : null;
  if(!o){ closeSheet(); return; }
  var inn=document.getElementById("sheetIn"), y=inn.scrollTop, y2=sh.scrollTop;
  inn.innerHTML='<div class="handle"></div>'+decisioniHtml(o); inn.scrollTop=y; sh.scrollTop=y2;
}
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  if(el.dataset.a==="decapri"){ window._sy=window.scrollY; decisioniApri(); return; }
});
