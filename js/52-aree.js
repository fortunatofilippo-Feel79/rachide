/* ============================================================
   TRE AREE E UN RIEPILOGO (5.25, scelta di Filippo dell'1/01/2027)
   Quattro pagine: Oggi (riepilogo e cose da compilare), Allenamento,
   Alimentazione, Benessere. Ogni area ha un colore e lo stesso schema:
   una frase che dice come va, una figura, tre numeri, poi il dettaglio.
   Allenamento tiene insieme Settimana, Progressi e Libreria, che restano le
   stesse viste (V = es, prog, lib). Nessun numero nuovo: legge kpiValori(),
   corpoStato(), cibWeek(), beneIndice() e statoOggi().
   ============================================================ */
var AREE={
  oggi:{n:"Oggi", v:"oggi"}, alle:{n:"Allenamento", v:"es"},
  alim:{n:"Alimentazione", v:"cibo"}, bene:{n:"Benessere", v:"bene"}
};
/* carboidrati e grassi: la media puo' stare a ±15% dal target. Scelta del progetto: il registro e' una stima */
var MACRO_TOLL=0.15;
function areaDi(v){ return ({oggi:"oggi", cibo:"alim", bene:"bene", coach:"oggi", mira:"oggi"})[v] || "alle"; }

/* ---------- i pezzi comuni ---------- */
function heroArea(t, sotto, fig, az){
  var dentro='<h2 class="hh">'+esc(t)+'</h2>'+(sotto? '<p>'+esc(sotto)+'</p>' : '');
  return '<section class="ahero"><div class="wrap">'+(az? '<button class="hbtn" data-a="'+az+'">'+dentro+'</button>' : dentro)+(fig? '<div class="hfig">'+fig+'</div>' : '')+'</div></section>';
}
/* tre numeri per area; il tocco apre definizione, bersaglio e andamento */
function treNumeri(l){
  return '<div class="k3">'+l.map(function(x){ var s=VISTA_CL[x.st]||"mut";
    return '<button data-a="'+(x.a||"kpi")+'" data-v="'+x.id+'"><span>'+esc(x.n)+'</span><b>'+esc(x.v)+'</b><i class="'+s+'">'+(VISTA_SI[x.st]||"○")+' '+esc(x.t)+'</i></button>'; }).join("")+'</div>';
}
function kpiNum(id, n, val, testi){
  var v=val[id], t=Object.assign({ok:"a posto", att:"da guardare", ko:"fuori", na:"manca il dato"}, testi||{});
  return {id:id, n:n, v:v.v==null? "–" : kpiBreve(vistaDef(id), v), st:v.stato, t:v.v==null? t.na : t[v.stato]};
}
function anello(r, q, cl){ var l=2*Math.PI*r, p=Math.max(0, Math.min(1, q||0));
  return '<circle cx="110" cy="110" r="'+r+'" class="an0 '+cl+'"/>'+(p>0.005? '<circle cx="110" cy="110" r="'+r+'" class="an1 '+cl+'" stroke-dasharray="'+r1(l*p)+' '+r1(l)+'" transform="rotate(-90 110 110)"/>' : ''); }

/* ---------- gli andamenti: uno per volta, a tutta larghezza ---------- */
var TREND_DEF={
  alle:[["forza","Forza"],["serie_gruppo","Gruppi"],["aderenza","Sedute"]],
  alim:[["kcal","Calorie"],["proteine","Proteine"],["pendenza","Peso"]],
  bene:[["sonno7","Sonno"],["hrv7","HRV"],["fc7","Battito"],["stress7","Stress"],["dolore","Dolore"]]
};
var TREND={alle:"forza", alim:"kcal", bene:"sonno7"};
function cardTrend(k){
  var id=TREND[k], forza=id==="forza";
  return '<h2 class="ah2">Andamento</h2><div class="pills fwrap" role="group" aria-label="Quale andamento">'+TREND_DEF[k].map(function(x){
      return '<button class="pill'+(x[0]===id? " on" : "")+'" aria-pressed="'+(x[0]===id)+'" data-a="trend" data-k="'+k+'" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div>'+
    (forza? cardForza() || '<div class="card sm mut">Servono due sedute con lo stesso esercizio.</div>' : '<div class="card">'+kpiGrafico(id)+'<button class="lnk sm mt8" data-a="kpi" data-v="'+id+'">Come si calcola e bersaglio ›</button></div>')+
    (k==="alle"? '<button class="btn ghost w100" data-a="nav" data-v="prog">Tutti i progressi ›</button>' : '');
}
document.addEventListener("click", function(ev){
  var el=ev.target.closest && ev.target.closest('[data-a="trend"]'); if(!el) return;
  TREND[el.dataset.k]=el.dataset.v; window._sy=window.scrollY; render();
});

/* ---------- Oggi: il riepilogo ---------- */
function gruppiConta(w){ var st=corpoStato(w), a=Object.keys(st).filter(function(g){ return !st[g].ferma; });
  return {st:st, attivi:a, ok:a.filter(function(g){ return st[g].v>=st[g].min-0.01; }), manca:a.filter(function(g){ return st[g].v<st[g].min-0.01; })}; }
function heroOggi(w, fase){
  var con=fase==="prima", st=statoOggi(), g=gruppiConta(w), tot=kcalDi(cibTot(cibDay(today()))), tg=cibTarget(), ix=beneIndice();
  var t=st.parziale? (con? STO_PARZ : STO_PARZ_RIPOSO) : (con? STO_TIT : STO_TIT_RIPOSO)[st.lvl];
  var m=st.parziale? (st.manca[0]==="il mattino"? "Manca il mattino"+(con? ": serie prudenti." : ".") : stoFrase(st, con)) : st.lvl? stoFrase(st, con) : "Nessun segnale fuori posto.";
  var calo=(typeof hrvCaloLento==="function")? hrvCaloLento() : null; if(calo && calo.calo) m+=" "+hrvCaloTesto(calo);
  var f=S.sess.filter(function(s){ return s.w===w && !isRest(s); }).length;
  var fig='<svg viewBox="0 0 220 220" class="anelli" role="img" aria-label="Gruppi al minimo '+g.ok.length+' su '+g.attivi.length+'; calorie di oggi '+Math.round(tot)+' su '+tg.kcal+'; benessere '+(ix.indice==null? "senza dati" : ix.indice+" su 100")+'">'+
    anello(96, g.attivi.length? g.ok.length/g.attivi.length : 0, "q-alle")+anello(76, tot/tg.kcal, "q-alim")+anello(56, (ix.indice||0)/100, "q-bene")+
    '<text x="110" y="114" text-anchor="middle" font-size="34" font-weight="800">'+f+'</text><text x="110" y="134" text-anchor="middle" font-size="14">'+(f===1? "seduta" : "sedute")+'</text></svg>';
  var riga=function(v, cl, n, x){ return '<button data-a="nav" data-v="'+v+'"><i class="p-'+cl+'"></i><b>'+n+'</b><span>'+esc(x)+' ›</span></button>'; };
  fig+='<div class="hleg">'+riga("es", "alle", "Allenamento", g.ok.length+" gruppi su "+g.attivi.length)+riga("cibo", "alim", "Alimentazione", kfmt(tot)+" di "+kfmt(tg.kcal)+" kcal")+
    riga("corpo", "bene", "Benessere", ix.indice==null? "servono dati" : ix.indice+" su 100")+'</div>';
  return heroArea(t, m, fig, "stotutti");
}

/* ---------- Allenamento ---------- */
function alleTabs(){
  return '<div class="atabs" role="tablist" aria-label="Sezioni di Allenamento"><div class="wrap">'+[["es","Settimana"],["prog","Progressi"],["lib","Libreria"]].map(function(x){
    return '<button role="tab" aria-selected="'+(V===x[0])+'" class="'+(V===x[0]? "on" : "")+'" data-a="nav" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div></div>';
}
function heroAlle(w){
  var g=gruppiConta(w), m=g.manca, t, s, lista=function(a){ return a.join(", ").toLowerCase().replace(/, ([^,]*)$/, " e $1"); };
  var arr=m.filter(function(x){ return g.st[x].stato==="rotta"; }).length;
  if(!g.attivi.length){ t="Tutto a riposo"; s="Nessun gruppo da allenare finché le zone sono ferme."; }
  else if(!m.length){ t="Tutti i gruppi al minimo"; s="La settimana è a posto: quello che aggiungi è in più."; }
  else { t=m.length<=3? (m.length===1? "Manca " : "Mancano ")+lista(m) : g.ok.length? g.ok.length+" gruppi su "+g.attivi.length+" al minimo" : "La settimana è da costruire";
    s=arr===m.length? "Con le sedute in piano ci arrivi." : arr? "Con le sedute in piano ne recuperi "+arr+" su "+m.length+"." : "Le sedute in piano non bastano: guarda la settimana."; }
  return heroArea(t, s, mappaCorpo(g.st, {tocca:true, acc:CORPO.acc, scelto:corpoScelto(g.st)}));
}
function numeriAlle(w){
  var val=kpiValori(), g=gruppiConta(w), f=S.sess.filter(function(s){ return s.w===w && !isRest(s); }).length;
  var tot=Math.max(f, f+seduteDelPiano(w).filter(function(e){ return (e.stato==="oggi" || e.stato==="futura") && !sedutaCoperta(w, e.d); }).length);
  var buco=g.manca.some(function(x){ return g.st[x].stato==="buco"; });
  return treNumeri([kpiNum("forza", "Forza", val, {ok:miraStabile()? "stabile" : "in salita", att:miraStabile()? "un calo" : "a tratti", ko:miraStabile()? "in calo" : "ferma", na:"servono 2 sedute"}),
    {id:"serie_gruppo", n:"Gruppi", v:g.ok.length+"/"+g.attivi.length, st:!g.manca.length? "ok" : buco? "att" : "na", t:!g.manca.length? "al minimo" : buco? "non bastano" : "in arrivo"},
    {id:"aderenza", n:"Sedute", v:f+"/"+tot, st:tot && f>=tot? "ok" : "na", t:tot && f>=tot? "fatte" : "questa settimana"}]);
}

/* ---------- Alimentazione ---------- */
/* mangi abbastanza? i macro sono in equilibrio? Risponde con la media delle giornate complete */
function ciboGiudizio(){
  var c=cibWeek(), tg=cibTarget(), ok=!!(c && c.n>=4), o={ok:ok, n:c? c.n : 0, tg:tg};
  if(!ok){ o.t="Ancora pochi giorni completi"; o.m=(o.n===1? "Uno" : o.n? String(o.n) : "Nessuno")+" negli ultimi 7: ne servono 4 con colazione, pranzo e cena. Una stima basta."; o.macro={st:"na", v:"–", t:"servono 4 giorni"}; return o; }
  var p=c.p*BLK.p, cc=c.c*BLK.c, g=c.g*BLK.g, d=c.kcal-tg.kcal, k=kpiValori(), sk=k.kcal.stato;
  o.kcal=c.kcal; o.p=p; o.c=cc; o.g=g;
  o.t=sk==="ok"? "Mangi abbastanza" : d<0? (sk==="ko"? "Mangi troppo poco" : "Mangi un po' poco") : (sk==="ko"? "Mangi troppo" : "Mangi un po' di più");
  var fuori=[[cc/tg.c-1, "carboidrati"], [g/tg.g-1, "grassi"]].filter(function(x){ return Math.abs(x[0])>MACRO_TOLL; }).sort(function(a, b){ return Math.abs(b[0])-Math.abs(a[0]); });
  o.macro=fuori.length? {st:"att", v:(fuori[0][0]>0? "+" : "−")+Math.round(Math.abs(fuori[0][0])*100)+"%", t:fuori[0][1]} : {st:"ok", v:"in linea", t:"equilibrio"};
  o.m="Media di "+c.n+" giorni: "+kfmt(c.kcal)+" kcal, "+(Math.abs(d)<1? "come il target" : kfmt(Math.abs(d))+(d<0? " sotto" : " sopra")+" il target")+". "+
    (k.proteine.stato==="ok"? "Proteine a posto" : "Proteine da guardare")+(fuori.length? ", "+(fuori[0][0]>0? "troppi " : "pochi ")+fuori[0][1]+"." : ", macro in equilibrio.");
  /* 5.26: la media dei 7 giorni guarda ancora il target di prima */
  if(S.mira && S.mira.era && S.mira.era!==miraK() && miraGiorni()<7) o.t="Target nuovo: la media lo segue fra "+(7-miraGiorni())+(miraGiorni()===6? " giorno" : " giorni");
  return o;
}
function figMacro(o){
  var v=o.ok? [o.p, o.c, o.g] : [o.tg.p, o.tg.c, o.tg.g], k=[v[0]*4, v[1]*4, v[2]*9], tot=k[0]+k[1]+k[2]||1, l=2*Math.PI*84, da=0, s='';
  k.forEach(function(x, i){ var q=l*x/tot; s+='<circle cx="110" cy="110" r="84" class="mc mc'+i+'" stroke-dasharray="'+r1(Math.max(0, q-4))+' '+r1(l)+'" stroke-dashoffset="'+r1(-da)+'" transform="rotate(-90 110 110)"/>'; da+=q; });
  s='<svg viewBox="0 0 220 220" class="anelli" role="img" aria-label="Da dove vengono le calorie">'+s+'<text x="110" y="112" text-anchor="middle" font-size="36" font-weight="800">'+kfmt(o.ok? o.kcal : o.tg.kcal)+'</text><text x="110" y="134" text-anchor="middle" font-size="14">'+(o.ok? "kcal al giorno" : "kcal, il target")+'</text></svg>';
  return s+'<div class="hleg">'+[["Proteine", v[0], o.tg.p], ["Carboidrati", v[1], o.tg.c], ["Grassi", v[2], o.tg.g]].map(function(x, i){
    return '<div><i class="mp'+i+'"></i><b>'+x[0]+'</b><span>'+Math.round(x[1])+(o.ok? ' di '+Math.round(x[2]) : '')+' g</span></div>'; }).join("")+'</div>';
}
function viewCibo(){
  var o=ciboGiudizio(), val=kpiValori(), pe=val.pendenza;
  return topbar("Alimentazione", dayName(today())+" "+today())+heroArea(o.t, o.m, figMacro(o))+'<div class="wrap">'+miraRiga("alim")+
    treNumeri([{id:"kcal", n:"Calorie", v:o.ok? kfmt(o.kcal) : "–", st:val.kcal.stato, t:o.ok? "di "+kfmt(o.tg.kcal) : "servono 4 giorni"},
      {id:"proteine", n:"Proteine", v:o.ok? Math.round(o.p)+" g" : "–", st:o.ok? val.proteine.stato : "na", t:o.ok? "di "+Math.round(o.tg.p)+" g" : "servono 4 giorni"},
      {id:"fab", a:"ccard", n:"Carbo e grassi", v:o.macro.v, st:o.macro.st, t:o.macro.t}])+
    '<h2 class="ah2">Il registro</h2>'+cardCibo()+cardTrend("alim")+
    '<div class="card crows">'+cparRiga("kpi", "pendenza", "Peso", {stato:pe.stato, txt:pe.v==null? "servono più pesate" : (pe.v>0? "+" : "")+kfmt(pe.v)+" g a settimana"})+
      cparRiga("ccard", "fab", "Fabbisogno", {stato:"na", txt:"formula e dati a confronto"})+'</div>'+
    '<div class="xs mut">Il registro è una stima: conta la media della settimana, e il peso dice se è giusta.</div><div class="sesfondo"></div></div>';
}

/* ---------- Benessere ---------- */
function viewBenessere(){
  var ix=beneIndice(), val=kpiValori(), st={}; ZONE.forEach(function(x){ st[x[0]]=zonaStato(x[0]); });
  var deboli=ix.aree.filter(function(a){ return a.punti!=null && a.punti<80; }).sort(function(a, b){ return a.punti-b.punti; }).slice(0, 2).map(function(a){ return a.n.toLowerCase(); });
  var rg=zoneRighe();
  return topbar("Benessere", dayName(today())+" "+today())+
    heroArea(ix.titolo, ix.indice==null? "Servono dati in almeno tre aree: comincia dal mattino e dalla sera." : ix.indice+" su 100 questa settimana. "+(deboli.length? "Da guardare: "+deboli.join(", ")+"." : "Nessuna area fuori posto."),
      dolMappaSVG("h", st, {col:function(s){ return ZST[s].c; }, sel:""})+'<div class="hnota">Tocca una zona per cambiarne lo stato</div>')+
    '<div class="wrap">'+treNumeri([kpiNum("sonno7", "Sonno", val), kpiNum("hrv7", "HRV", val, {ok:"nella fascia", att:"sotto la fascia", na:"servono notti"}), kpiNum("dolore", "Dolore", val, {ok:"sotto controllo"})])+
    '<h2 class="ah2">Le zone del corpo</h2><div class="card czone">'+(rg || '<div class="sm mut">Tutte libere: si allenano come sempre.</div>')+'</div>'+cardTrend("bene")+
    '<h2 class="ah2">La settimana</h2>'+corpoPannello()+'<div class="sesfondo"></div></div>';
}
