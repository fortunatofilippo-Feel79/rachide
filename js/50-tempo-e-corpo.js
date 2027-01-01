/* ============================================================
   IL TEMPO E IL CORPO (5.23)
   1. «Quanto tempo hai?» in Oggi: un cursore. La seduta di oggi si ricompone nel tempo scelto e
      accanto c'e' l'effetto sulla settimana. Accorcia accorciaBil (js/23): tiene i multiarticolari
      e toglie dove la settimana lo sopporta; con piu' tempo aggiunge solo ai gruppi sotto il minimo.
   2. In Settimana il corpo si accende con le serie: spento a zero, pieno al minimo. Toccando un
      gruppo si legge quante serie mancano e quale seduta le copre. Le barre restano sotto.
   Nessun calcolo nuovo: serie, minimi e previsioni sono quelli di fineSettimana e bilancio.
   ============================================================ */

/* ---------- 1 · il cursore ---------- */
var OGT={k:"", op:[], i:0, base:0};
/* i gruppi al minimo dopo la seduta, senza contare quelli a riposo */
function ogtFine(lista, o){
  var f=fineSettimana(lista, o.w, o.d), r=gruppiFermi().length;
  return {ok:f.ok-r, n:f.n-r, et:fineEtichetta(f)};
}
function ogtOpzioni(o){
  var fatte=fattePerOggi(o.w, o.d), ult=ultimaDellaSettimana(o.w), out=[];
  var voce=function(grezza, piena){
    var l=piena? o.lista : stoApplicaLista(grezza); if(!l.length) return;
    out.push({lista:piena? null : grezza, n:l.length, min:Math.round(minutiSeduta(l)), fine:ogtFine(l, o), piena:!!piena});
  };
  var corta=function(T, u){ return accorciaBil(o.piano, {T:T, fatte:fatte, luogo:o.l, data:today(), ultima:u}).lista; };
  TEMPI.forEach(function(T){ if(T<o.min-4) voce(corta(T, ult)); });
  voce(o.piano, true);
  var piena=out[out.length-1];
  /* piu' tempo del piano: vale la pena solo se un gruppo in piu' arriva al minimo */
  TEMPI.forEach(function(T){ if(T<=o.min+4 || piena.fine.ok>=piena.fine.n) return;
    var p=out.length; voce(corta(T, true)); if(out.length>p && out[p].fine.ok<=out[p-1].fine.ok) out.pop(); });
  /* due tempi che danno la stessa durata sono una scelta sola */
  return out.sort(function(a, b){ return a.min-b.min; }).filter(function(x, i, a){ return x.piena || !a.some(function(y, j){ return j!==i && Math.abs(y.min-x.min)<3 && (y.piena || j<i); }); });
}
function ogtPrepara(o){
  var k=[today(), o.w, o.d, o.l, o.min, S.log.length, JSON.stringify(o.piano.map(function(x){ return [x.n, x.s]; })), JSON.stringify(o.lista.map(function(x){ return [x.n, x.s]; })),
    JSON.stringify((pianoSett(o.w)||{}).sedute||[]), JSON.stringify(TGT)].join("|");
  if(OGT.k===k) return OGT;
  var op=ogtOpzioni(o), b=0; op.forEach(function(x, i){ if(x.piena) b=i; });
  OGT={k:k, op:op, i:b, base:b, d:o.d, l:o.l};
  return OGT;
}
/* la riga sotto il cursore: cosa cambia nella settimana, e il confronto che serve per scegliere */
function ogtTesto(i){
  var x=OGT.op[i], f=x.fine, h='<b>'+x.n+(x.n===1? " esercizio" : " esercizi")+'.</b> '+f.et+': <b class="'+(f.ok<f.n? "c-att" : "c-ok")+'">'+f.ok+(f.ok===1? " gruppo" : " gruppi")+' su '+f.n+'</b> al minimo.';
  var piu=OGT.op.filter(function(y){ return y.min>x.min && y.fine.ok>f.ok; })[0], pari=OGT.op.filter(function(y){ return y.min<x.min && y.fine.ok>=f.ok; })[0];
  return h+(piu? ' <span class="mut">Con '+piu.min+'′: '+piu.fine.ok+' su '+piu.fine.n+'.</span>' : pari? ' <span class="mut">Bastano '+pari.min+'′ per lo stesso risultato.</span>' : '');
}
function ogtHtml(o){
  if(S.draft) return "";
  var t=ogtPrepara(o); if(t.op.length<2) return "";
  var x=t.op[t.i];
  return '<div class="ogt5"><div class="between"><label for="ogtr" class="b7">Quanto tempo hai?</label><b class="ogtm" id="ogtm">'+x.min+'′</b></div>'+
    '<input type="range" id="ogtr" min="0" max="'+(t.op.length-1)+'" step="1" value="'+t.i+'" aria-valuetext="'+x.min+' minuti">'+
    '<div class="ogtl" aria-hidden="true">'+t.op.map(function(y){ return '<span>'+y.min+'′</span>'; }).join("")+'</div>'+
    '<div class="sm" id="ogtt" aria-live="polite">'+ogtTesto(t.i)+'</div></div>';
}
/* la lista scelta col cursore per questa seduta; null = quella del piano */
function ogtScelta(d, l){
  var x=OGT.op[OGT.i];
  return (x && !x.piena && OGT.d===d && OGT.l===l && OGT.k.indexOf(today())===0)? x.lista.map(function(e){ return Object.assign({}, e); }) : null;
}
/* la seduta accorciata ricorda i suoi minuti: il riscaldamento si regola su quelli */
function ogtSegna(){ var x=OGT.op[OGT.i]; if(S.draft && x && x.min<OGT.op[OGT.base].min){ S.draft.tempo=x.min; save(); render(); } }
function ogtMuovi(v){
  OGT.i=Math.max(0, Math.min(OGT.op.length-1, +v||0));
  var x=OGT.op[OGT.i], q=function(id){ return document.getElementById(id); }; if(!x) return;
  q("ogtm").textContent=x.min+"′"; q("ogtt").innerHTML=ogtTesto(OGT.i); q("ogtr").setAttribute("aria-valuetext", x.min+" minuti");
  var c=q("ogtc"); if(c) c.textContent=x.n+(x.n===1? " esercizio · " : " esercizi · ")+x.min+"′";
  var b=q("ogtb"); if(b) b.textContent="Inizia · "+x.min+"′";
}
document.addEventListener("input", function(ev){ if(ev.target && ev.target.id==="ogtr") ogtMuovi(ev.target.value); });

/* ---------- 2 · il corpo che si accende ---------- */
var CORPO={g:"", acc:null};
/* spento a zero serie, pieno al minimo */
function corpoLuce(v, min){ return min>0? Math.round((0.16+0.80*Math.min(1, v/min))*100)/100 : 0.16; }
function corpoStato(w){
  var restano=seduteDelPiano(w).filter(function(e){ return (e.stato==="oggi"||e.stato==="futura") && !sedutaCoperta(w, e.d); }), bil=bilancio(w, restano), st={};
  Object.keys(TGT).forEach(function(g){
    var b=bil.gruppi[g], ferma=gruppoFermo(g);
    st[g]={v:b.fatte, min:b.min, proj:b.tot, ferma:ferma, luce:corpoLuce(b.fatte, b.min),
      stato:ferma? "fermo" : b.fatte>b.max+0.01? "sopra" : b.fatte>=b.min-0.01? "ok" : b.tot>=b.min-0.01? "rotta" : "buco",
      sed:restano.filter(function(e){ return (contributi(listaSeduta(e))[g]||0)>0; }).map(function(e){ return e.d; })};
  });
  return st;
}
/* il gruppo da leggere per primo: quello toccato, altrimenti il piu' lontano dal minimo */
function corpoScelto(st){
  if(CORPO.g && st[CORPO.g]) return CORPO.g;
  return Object.keys(st).filter(function(g){ return !st[g].ferma; }).sort(function(a, b){ return st[a].v/(st[a].min||1)-st[b].v/(st[b].min||1); })[0] || Object.keys(st)[0];
}
function corpoFrase(g, x){
  var n=function(v){ return dec(Math.round(v*2)/2); }, manca=x.min-x.v;
  if(x.ferma) return "A riposo: nessun minimo da raggiungere.";
  if(x.stato==="sopra") return n(x.v)+" serie: oltre la fascia, basta così.";
  if(manca<=0.01) return n(x.v)+" serie: minimo raggiunto.";
  return n(x.v)+" di "+x.min+" serie. "+(x.sed.length? "Previste con "+(x.sed.length>1? "le sedute " : "la seduta ")+x.sed.join(", ").replace(/, ([^,]+)$/, " e $1")+": "+n(x.proj)+"." : "Nessuna seduta in piano la copre.");
}
function corpoCard(w, senza){
  var st=corpoStato(w), g=corpoScelto(st), acc=CORPO.acc, nomi=acc? Object.keys(acc).filter(function(x){ return st[x]; }) : [];
  var gg=Object.keys(st), attivi=gg.filter(function(x){ return !st[x].ferma; }), ok=attivi.filter(function(x){ return st[x].v>=st[x].min-0.01; }).length;
  var h='<div class="corpo5"><div class="between"><div class="eyebrow">Il corpo si accende con le serie</div><div class="sm b7 '+(ok<attivi.length? "mut" : "c-ok")+'">'+ok+' su '+attivi.length+' al minimo</div></div>';
  if(nomi.length) h+='<div class="sm c-ok b7 mt4">Appena allenati: '+esc(nomi.join(", ").toLowerCase())+'</div>';
  if(!senza) h+=mappaCorpo(st, {tocca:true, acc:acc, scelto:g});   /* 5.25: in Allenamento la figura sta in testa */
  h+='<div class="cgrp">'+gg.map(function(x){ var s=st[x];
    return '<button data-a="corpog" data-v="'+x+'" aria-pressed="'+(x===g)+'" class="'+s.stato+(x===g? " on" : "")+'"><span>'+x+'</span><b>'+(s.ferma? "riposo" : dec(Math.round(s.v*2)/2)+'<small>/'+s.min+'</small>')+'</b></button>'; }).join("")+'</div>'+
    '<div class="cdet" aria-live="polite"><b>'+g+'</b> <span class="mut">'+esc(corpoFrase(g, st[g]))+'</span></div>';
  h+='<div class="mmleg mt8"><span><i class="l-ok"></i>al minimo</span><span><i class="l-ro"></i>in arrivo col piano</span><span><i class="l-bu"></i>non basta</span></div>';
  return h+'</div>';
}
/* dopo una seduta salvata: i gruppi che si accendono, una volta sola */
function corpoAccendi(data){
  var tot=serieGruppo(S.log.filter(function(r){ return r.date===data; })), o={}, n=0;
  Object.keys(TGT).forEach(function(g){ if((tot[g]||0)>0){ o[g]=1; n++; } });
  CORPO.acc=n? o : null; CORPO.g="";
}
