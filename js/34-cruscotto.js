/* ============================================================
   CRUSCOTTO 5.0 — tre risultati, le cause, i controlli
   Decisione di Filippo del 05/12/2026: obiettivo massa muscolare.
   - In alto i tre risultati che dicono se la massa sta arrivando:
     forza sui multiarticolari, peso nel corridoio, serie per gruppo.
   - Sotto i comportamenti che li producono (le cause).
   - Tutto il resto e' un controllo: si vede solo quando esce dal bersaglio.
   La forza e' un risultato perche' nei principianti e negli intermedi la
   sovraccarico progressivo e' il motore della crescita (ACSM 2009); la
   soglia della percentuale di esercizi in salita e' una scelta del progetto.
   Forza, carichi chiave e stato per esercizio leggono il piano di oggi e lo
   stesso giudizio della revisione (revEsercizio): una sola verita'.
   ============================================================ */

/* ---------- i multiarticolari del piano ---------- */
function liftPiano(){
  var visti={}, out=[];
  giorniBase().forEach(function(d){ ((((PLAN||{})[d])||{}).ex||[]).forEach(function(x){
    if(!x || !x.n || visti[x.n] || meta(x.n).sec) return;
    if(revFascia(x)!==0) return;
    visti[x.n]=1; out.push({n:x.n, d:d, b:!!x.b});
  }); });
  return out;
}
/* le sedute dell'esercizio dal suo ingresso nel blocco attuale (come la revisione) */
function liftSedute(n){
  var h=histAll(n).filter(function(r){ return dataOk(r.date); });
  if(!h.length) return [];
  var dd=[...new Set(h.map(function(r){ return r.date; }))].sort(function(a,b){ return s2d(a)-s2d(b); }), da=revInizio(n, dd);
  var per={};
  h.forEach(function(r){ if(s2d(r.date)<s2d(da)) return; var o=per[r.date]||(per[r.date]={d:r.date, v:0, load:0}); o.v=Math.max(o.v, revValore(r)); o.load=Math.max(o.load, r.load||0); });
  return Object.keys(per).sort(function(a,b){ return s2d(a)-s2d(b); }).map(function(d){ return per[d]; });
}
var FORZA_SU=["salita","tetto"], FORZA_GIU=["stallo","calo"];
function forzaStato(){
  var xs=liftPiano().map(function(l){ return Object.assign({d:l.d}, revEsercizio(l.n)); });
  var val=xs.filter(function(r){ return r.stato!=="nuovo" && r.sedute>=2; });
  var su=val.filter(function(r){ return FORZA_SU.indexOf(r.stato)>=0; }), giu=val.filter(function(r){ return FORZA_GIU.indexOf(r.stato)>=0; });
  var dl=val.map(function(r){ return r.delta; }).filter(function(v){ return v!=null; });
  return {tutti:xs, val:val, su:su, giu:giu, pct: val.length? Math.round(su.length/val.length*100) : null,
    delta: dl.length? Math.round(mediana(dl)) : null};
}

/* ---------- KPI forza ---------- */
var _kpiValori0=kpiValori;
kpiValori=function(){
  var out=_kpiValori0(), D=KPI.filter(function(x){ return x.id==="forza"; })[0], f=forzaStato();
  var nomi=function(xs){ return xs.map(function(r){ return r.n+" ("+REV_STATO[r.stato]+")"; }).join(", "); };
  out.forza={v:f.pct, txt: f.pct==null? "servono 2 sedute sui multiarticolari del piano" :
      f.su.length+" su "+f.val.length+" in salita"+(f.delta!=null? " · mediana "+(f.delta>0?"+":"")+f.delta+"% in 4 settimane" : "")+(f.giu.length? " · da guardare: "+nomi(f.giu) : ""),
    stato: f.pct==null? "na" : (f.giu.length>=2 ? "ko" : statoSoglia(D, f.pct))};
  return out;
};
var _kpiBreve0=kpiBreve;
kpiBreve=function(d,v){
  if(d.id==="forza" && v.v!=null){ var f=forzaStato(); return f.su.length+"/"+f.val.length; }
  return _kpiBreve0(d,v);
};

/* ---------- il cruscotto in tre livelli ---------- */
function krow(d, v){
  return '<button class="krow" data-a="kpi" data-v="'+d.id+'"><i style="background:'+STATO_COL[v.stato]+'"></i>'+
    '<span class="kn">'+esc(d.nome)+'</span>'+kpiSpark(d.id)+'<span class="kv">'+esc(kpiBreve(d,v))+'</span></button>';
}
cardCruscotto=function(){
  var val=kpiValori(), per=function(r){ return KPI.filter(function(d){ return (d.ruolo||"controllo")===r; }); };
  var ris=per("risultato"), cau=per("causa"), con=per("controllo");
  var fuori=con.filter(function(d){ return val[d.id].stato==="att" || val[d.id].stato==="ko"; });
  var bene=con.filter(function(d){ return fuori.indexOf(d)<0; });
  var h='<div class="card"><div class="eyebrow glow">Risultati · '+(miraK()==="massa"? "massa muscolare" : miraOra().n.toLowerCase())+'</div>';
  h+=ris.map(function(d){ return krow(d, val[d.id]); }).join("");
  h+='<div class="xs mut mt8">Se questi tre sono verdi '+(miraK()==="massa"? "la massa sta arrivando" : "l\'obiettivo procede")+'. Se uno non lo è, la causa è quasi sempre qui sotto.</div></div>';
  h+='<div class="card"><div class="eyebrow">Cause · cosa li muove</div>';
  h+=cau.map(function(d){ return krow(d, val[d.id]); }).join("")+'</div>';
  h+='<div class="card"><div class="between"><div class="eyebrow '+(fuori.length?"amb":"")+'">Controlli</div>'+
    '<div class="xs" style="font-weight:700;color:'+(fuori.length?"var(--amb)":"var(--ok)")+'">'+(fuori.length? fuori.length+" fuori bersaglio" : "tutto in regola")+'</div></div>';
  h+=fuori.map(function(d){ return krow(d, val[d.id]); }).join("");
  if(bene.length){
    var nOk=bene.filter(function(d){ return val[d.id].stato==="ok"; }).length;
    h+='<details class="altro"'+(fuori.length? '' : ' style="margin-top:6px"')+'><summary>'+nOk+' in regola'+(bene.length-nOk? ' · '+(bene.length-nOk)+' senza dati' : '')+'</summary>'+
      bene.map(function(d){ return krow(d, val[d.id]); }).join("")+'</details>';
  }
  h+='<div class="xs mut mt8">I controlli si accendono solo quando escono dal bersaglio. Tocca una riga per la definizione, il bersaglio e la fonte.</div></div>';
  return h;
};

/* ---------- Forza: dal piano di oggi, con il giudizio della revisione ---------- */
var STATO_FORZA_COL={salita:"var(--ok)", tetto:"var(--ok)", fermo:"var(--dim)", stallo:"var(--amb)", calo:"var(--alert)", nuovo:"var(--dim)"};
cardForza=function(){
  var f=forzaStato(); if(!f.tutti.length) return "";
  var h='<div class="card"><div class="between"><div class="eyebrow">Forza · multiarticolari del piano</div><div class="xs mut">'+(f.pct==null? "" : f.su.length+" su "+f.val.length+" in salita")+'</div></div>';
  f.tutti.forEach(function(r){
    var ss=liftSedute(r.n), vals=ss.map(function(o){ return o.v; });
    h+='<button class="forza" data-a="lift" data-n="'+esc(r.n)+'"><span class="fn">'+esc(r.n.replace(" manubri","").replace(" manubrio",""))+
      '<small style="display:block;color:'+STATO_FORZA_COL[r.stato==="riposo"? "riposo" : r.sedute<2? "nuovo" : r.stato]+'">'+esc(r.stato==="riposo"? "a riposo: non si giudica" : r.sedute<2? (r.sedute? "1 seduta nel blocco: si giudica dalla prossima" : "nuovo nel piano") : REV_STATO[r.stato])+'</small></span>'+(vals.length>=2? gSpark(vals.slice(-14),{}) : '<span></span>')+
      '<span class="fv"><b>'+(r.delta==null? "–" : (r.delta>0?"+":"")+r.delta+"%")+'</b><small class="mut">4 settimane</small></span></button>';
  });
  return h+'<div class="xs mut mt8">Lo stesso giudizio della revisione delle sedute. Forza stimata con Epley, carico × (1 + ripetizioni/30), sulla serie migliore di ogni seduta, dall\'ingresso dell\'esercizio nel blocco attuale; a corpo libero conta le ripetizioni. Tocca una riga per l\'andamento.</div></div>';
};
var _liftSheet0=liftSheet;
liftSheet=function(n){
  var ss=liftSedute(n); if(ss.length<2) return _liftSheet0(n);
  var r=revEsercizio(n), pesi=ss.some(function(o){ return o.load>0; });
  var pts=ss.map(function(o,i){ return {x:i, y:o.v, l:o.d.slice(0,5)}; });
  sheet('<div class="eyebrow glow">'+(pesi? "Forza stimata" : "Ripetizioni migliori")+' · '+esc(REV_STATO[r.stato])+'</div><h2 style="margin:4px 0 8px;font-size:20px">'+esc(n)+'</h2>'+
    '<div class="gwrap">'+gLine(pts,{unit: pesi? " kg" : "", dec:1, alt:"Andamento di "+n, area:true})+'</div>'+
    '<div class="xs mut mt8">'+esc(r.dato)+'. Ogni punto è una seduta dal blocco attuale.</div>'+
    '<button class="btn mt16" data-a="x">Chiudi</button>');
};
function cardCarichiChiave(){
  var righe=liftPiano().filter(function(l){ return !l.b; }).map(function(l){
    var ss=liftSedute(l.n).filter(function(o){ return o.load>0; }); if(!ss.length) return "";
    var a=ss[0].load, b=ss[ss.length-1].load, dd=Math.round((b-a)*10)/10, tot=!!meta(l.n).tot;
    return '<tr><td>'+esc(l.n.replace(" manubri","").replace(" manubrio",""))+'</td><td class="n">'+dec(b)+' kg'+(tot?'*':'')+'</td><td class="n mut">'+dec(a)+'</td>'+
      '<td class="n" style="color:'+(dd>0?"var(--ok)":dd<0?"var(--amb)":"var(--dim)")+'">'+(dd>0?"+"+dec(dd):dd? dec(dd) : "=")+'</td></tr>';
  }).filter(Boolean);
  if(!righe.length) return "";
  return '<div class="card"><div class="eyebrow">Carichi chiave</div><table class="mt8">'+
    '<tr><th>Esercizio</th><th class="n">Oggi</th><th class="n">Inizio blocco</th><th class="n">Δ</th></tr>'+righe.join("")+'</table>'+
    (liftPiano().some(function(l){ return meta(l.n).tot; })? '<div class="xs mut mt8">* totale dei due manubri.</div>' : '')+'</div>';
}

/* ---------- Revisione: stato per esercizio + cio' che la diagnosi vede fuori dagli esercizi ---------- */
function cardEsercizi(){
  var visti={}, per={};
  giorniBase().forEach(function(d){ ((((PLAN||{})[d])||{}).ex||[]).forEach(function(x){ if(!x||!x.n||visti[x.n]||meta(x.n).sec) return; visti[x.n]=1; var r=revEsercizio(x.n), k=r.stato==="riposo"? "riposo" : r.sedute<2? "nuovo" : r.stato; (per[k]=per[k]||[]).push({r:r, d:d}); }); });
  var ord=["calo","stallo","fermo","tetto","salita","riposo","nuovo"], n=0;
  var h='<div class="card"><div class="between"><div class="eyebrow">Stato degli esercizi</div><button class="xs b7 c-act" data-a="revperche">Come decide</button></div>';
  ord.forEach(function(s){ var xs=per[s]; if(!xs) return; n+=xs.length;
    h+='<div class="eyebrow" style="margin:10px 0 4px;color:'+STATO_FORZA_COL[s]+'">'+esc(s==="nuovo"? "da valutare: meno di 2 sedute nel blocco" : REV_STATO[s])+' · '+xs.length+'</div>';
    h+=xs.map(function(o){ return '<div class="between sm" style="padding:4px 0;gap:8px"><span>'+esc(o.r.n)+' <span class="xs mut">'+o.d+'</span></span><span class="xs mut ta-r">'+esc(o.r.dato.split(" · ").slice(-1)[0])+'</span></div>'; }).join("");
  });
  if(!n) return "";
  return h+'<div class="xs mut mt8">È lo stesso giudizio che usa la seduta preparata in Oggi: un esercizio in stallo o in calo diventa una proposta di cambio prima della sua seduta.</div></div>';
}

/* ---------- le parti di Progressi (5.22): Sintesi, Allenamento, Corpo, Tutti i dati ----------
   Allenamento ha a sua volta Muscoli, Forza, Revisione e Sedute */
function progSegni(dg){
  var n=(dg||[]).length+forzaStato().giu.length, g=(dg||[]).some(function(x){ return DIAG_GRAVE.indexOf(x.k)>=0; }) || forzaStato().giu.length;
  return n? '<i class="'+(g? "g" : "")+'" aria-label="'+n+' da leggere"></i>' : '';
}
function progTabs(dg){
  var T=[["sett","Sintesi"],["all","Dettaglio"],["kpi","Tutti i dati"]];
  return '<div class="ptabs" role="tablist" aria-label="Sezioni di Progressi">'+T.map(function(t){
    return '<button role="tab" aria-selected="'+(PROG_TAB===t[0])+'" class="'+(PROG_TAB===t[0]?"on":"")+'" data-a="ptab" data-v="'+t[0]+'">'+t[1]+
      (t[0]==="all"? progSegni(dg) : '')+'</button>'; }).join("")+'</div>';
}
function progSotto(dg){
  return '<div class="pills mt12 psotto" role="tablist" aria-label="Dettaglio dell\'allenamento">'+[["mus","Muscoli"],["forza","Forza"],["diag","Revisione"],["sed","Sedute"]].map(function(t){
    return '<button role="tab" aria-selected="'+(PROG_ALL===t[0])+'" class="pill'+(PROG_ALL===t[0]?" on":"")+'" data-a="ptab" data-v="'+t[0]+'">'+t[1]+(t[0]==="diag"? progSegni(dg) : '')+'</button>'; }).join("")+'</div>';
}
