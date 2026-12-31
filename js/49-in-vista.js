/* ============================================================
   IN VISTA (5.20) — sette indicatori, scelti perche' portano a una decisione
   Un indicatore resta in vista solo se risponde a due domande: la massa sta
   arrivando? e se no, cosa cambio questa settimana?
   - tre risultati: forza, gruppi nel range, peso nel corridoio;
   - quattro leve che dipendono da te: sedute fatte, proteine, calorie, sonno.
   Gli altri si continuano a calcolare (foglio, briefing del coach, scheda «Tutti»)
   e compaiono in Settimana solo quando escono dal bersaglio.
   Nessun numero nuovo: legge kpiValori().
   ============================================================ */
var VISTA_RIS=["forza","serie_gruppo","pendenza"], VISTA_LEVE=["aderenza","proteine","kcal","sonno7"];
var VISTA_FUORI_MAX=3;
var VISTA_NOME={forza:"Forza", serie_gruppo:"Gruppi", pendenza:"Peso", aderenza:"Sedute fatte", proteine:"Proteine", kcal:"Calorie", sonno7:"Sonno"};
var VISTA_CL={ok:"c-ok", att:"c-att", ko:"c-stop", na:"mut"}, VISTA_SI={ok:"✓", att:"▲", ko:"✕", na:"○"};
/* la leva da muovere quando un risultato non va: prima quella legata, se e' fuori */
var VISTA_LEVA={pendenza:["kcal","proteine"], serie_gruppo:["aderenza"], forza:["sonno7","proteine","aderenza"]};

function vistaDef(id){ return KPI.filter(function(k){ return k.id===id; })[0]; }
function vistaFuori(val){
  var gr={ko:0, att:1};
  return KPI.filter(function(k){ return VISTA_RIS.indexOf(k.id)<0 && VISTA_LEVE.indexOf(k.id)<0 && val[k.id] && gr[val[k.id].stato]!=null; })
    .sort(function(a,b){ return gr[val[a.id].stato]-gr[val[b.id].stato]; });
}
function vistaElenco(ids){ return ids.map(function(id){ return VISTA_NOME[id].toLowerCase(); }).join(", ").replace(/, ([^,]*)$/, " e $1"); }
/* una frase: come va e da dove si comincia */
function vistaFrase(val){
  var st=function(id){ return val[id].stato; }, male=function(id){ return st(id)==="att" || st(id)==="ko"; };
  var con=VISTA_RIS.filter(function(id){ return st(id)!=="na"; }), giu=con.filter(male), leve=VISTA_LEVE.filter(male);
  if(!con.length) return {t:"Ancora presto per dirlo", m:"Servono due sedute per esercizio e qualche pesata al mattino.", c:"mut"};
  if(!giu.length) return {t:con.length===VISTA_RIS.length? "La massa sta arrivando" : "Finora bene", c:"c-ok",
    m:leve.length? "I risultati ci sono. Da tenere d'occhio: "+vistaElenco(leve)+"." : "Continua così: niente da cambiare."};
  var leva=null; giu.forEach(function(r){ if(!leva) leva=(VISTA_LEVA[r]||[]).filter(male)[0]||null; }); leva=leva||leve[0]||null;
  return {t:(con.length-giu.length)+" su "+con.length+" a posto", c:giu.some(function(id){ return st(id)==="ko"; })? "c-stop" : "c-att",
    m:"Da guardare: "+vistaElenco(giu)+". "+
      (leva? "Comincia da qui: "+VISTA_NOME[leva].toLowerCase()+"." : "Le leve sono a posto: serve tempo, o un'occhiata alla Revisione.")};
}
function vistaSotto(id, v){
  if(v.v==null) return id==="pendenza"? "servono pesate" : id==="forza"? "servono 2 sedute" : "manca il dato";
  if(id==="forza") return "esercizi in salita";
  if(id==="serie_gruppo") return "nel range"+(/^sett\. \d+/.test(v.txt)? ", "+/^sett\. \d+/.exec(v.txt)[0] : "");
  var c=pesoCorridoio(); return "g/sett, meta "+c[0]+"-"+c[1];
}
function vistaRis(id, v){
  var n=id==="pendenza" && v.v!=null? (v.v>0? "+" : "")+kfmt(v.v) : kpiBreve(vistaDef(id), v);
  return '<button class="vr" data-a="kpi" data-v="'+id+'"><span class="vk">'+VISTA_NOME[id]+'</span><b class="vn '+VISTA_CL[v.stato]+'">'+esc(n)+'</b>'+
    '<span class="vs">'+VISTA_SI[v.stato]+' '+esc(vistaSotto(id, v))+'</span></button>';
}
function vistaRiga(d, v, nome, meta_){
  return '<button class="vlv" data-a="kpi" data-v="'+d.id+'"><b class="vi '+VISTA_CL[v.stato]+'">'+VISTA_SI[v.stato]+'</b><span class="f1"><b>'+esc(nome)+'</b>'+
    '<span>'+esc(v.v==null? "manca il dato" : meta_)+'</span></span>'+kpiSpark(d.id)+'<b class="vv">'+esc(kpiBreve(d, v))+'</b></button>';
}
function cardVista(){
  var val=kpiValori(), f=vistaFrase(val), fuori=vistaFuori(val);
  var h='<div class="card vista"><div class="eyebrow">Massa muscolare</div><h2 class="ogt '+f.c+'">'+esc(f.t)+'</h2><div class="ogp mut m0">'+esc(f.m)+'</div>'+
    '<div class="vris">'+VISTA_RIS.map(function(id){ return vistaRis(id, val[id]); }).join("")+'</div></div>';
  h+='<div class="card"><div class="eyebrow">Le leve: cosa dipende da te</div>'+
    VISTA_LEVE.map(function(id){ var d=vistaDef(id); return vistaRiga(d, val[id], VISTA_NOME[id], "meta "+d.bersaglio); }).join("")+'</div>';
  if(fuori.length) h+='<div class="card"><div class="between"><div class="eyebrow amb">Fuori bersaglio</div>'+
      (fuori.length>VISTA_FUORI_MAX? '<button class="lnk xs" data-a="ptab" data-v="kpi">tutti e '+fuori.length+'</button>' : '')+'</div>'+
      fuori.slice(0, VISTA_FUORI_MAX).map(function(d){ return vistaRiga(d, val[d.id], d.nome, "meta "+d.bersaglio); }).join("")+'</div>';
  return h;
}

/* ---------- Oggi: la settimana in sette barrette, una per gruppo ---------- */
/* riempimento = serie fatte sul minimo; il contorno acceso dice chi c'e' arrivato */
function vistaGruppi(w){
  var tot=fattePerOggi(w), fermi=gruppiFermi();
  return '<span class="vgr" aria-hidden="true">'+Object.keys(TGT).map(function(g){
    var m=TGT[g][0], ferma=fermi.indexOf(g)>=0, q=ferma? 0 : m>0? Math.min(1, (tot[g]||0)/m) : 1, n=Math.round(q*20);
    return '<span class="vg'+(ferma? ' ri' : q>=1? ' ok' : '')+'"><svg viewBox="0 0 20 4" preserveAspectRatio="none"><rect width="20" height="4" class="b0"/><rect width="'+n+'" height="4" class="b1"/></svg><em>'+esc(g.slice(0,3))+'</em></span>'; }).join("")+'</span>';
}
