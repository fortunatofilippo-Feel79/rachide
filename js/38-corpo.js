/* ============================================================
   5.7 · CORPO COME PANNELLO DI PARAMETRI (proposta 49, approvata il 10/12/2026)
   In testa il benessere della settimana; poi una griglia di otto
   parametri: HRV, FC a riposo, HybridCharge, sonno, stress, peso,
   dolore, vita/altezza. Ogni casella: valore (media di 7 giorni dove ha
   senso), norma, stato con simbolo e andamento dei 7 giorni. Il tocco apre
   grafico, giorni e modifica. Fabbisogno, mobilita', simmetria, passi e
   camminate in fondo, come righe. Valori e soglie sono quelli dei KPI
   (kpiValori): il pannello non ha regole sue.
   ============================================================ */
/* 5.10 (prototipo approvato il 12/12/2026): le caselle in tre famiglie, sotto ogni numero
   il periodo e la fonte; l'andamento con la fascia o il limite e i giorni senza dato segnati;
   il dettaglio a 28 giorni con le linee di riferimento con nome e numero e il tocco sul grafico.
   fam: mis = misure del corpo, dev = punteggio del dispositivo, voto = come ti senti.
   src: da dove viene il dato (docs/DATI_E_KPI.md, «Cosa registri»). rado: misure non quotidiane. */
var CPAR=[
  {k:"hrv",    n:"HRV",           kpi:"hrv7",         campo:"hrv",   fam:"mis",  src:"Zepp"},
  {k:"fc",     n:"FC a riposo",   kpi:"fc7",          campo:"rhr",   fam:"mis",  src:"Zepp"},
  {k:"sonno",  n:"Sonno",         kpi:"sonno7",       campo:"sonno", fam:"mis",  src:"Zepp"},
  {k:"peso",   n:"Peso",          kpi:"pendenza",     campo:"peso",  fam:"mis",  src:"bilancia, a digiuno", rado:true},
  {k:"vita",   n:"Vita/altezza",  kpi:"vita_altezza", campo:null,    fam:"mis",  src:"metro", rado:true, largo:true},
  {k:"hc",     n:"HybridCharge",  kpi:null,           campo:"hc",    fam:"dev",  src:"Zepp", largo:true},
  {k:"stress", n:"Stress",        kpi:"stress7",      campo:"stress", fam:"voto", src:"tuo voto della sera"},
  {k:"dolore", n:"Dolore",        kpi:"dolore",       campo:"dolm",  fam:"voto", src:"tuo voto del mattino"}
];
var CPAR_FAM=[
  {k:"mis",  t:"Misure del corpo",          s:"Fonte e periodo sotto ogni numero."},
  {k:"dev",  t:"Punteggio del dispositivo", s:"Zepp lo calcola da sonno, HRV e FC: si confronta solo con la tua norma e non entra nell'indice."},
  {k:"voto", t:"Come ti senti",             s:"I tuoi voti, la sera e al mattino."}
];
var CPAR_STATO={ok:["✓","nella norma","c-ok"], att:["▲","da guardare","c-att"], ko:["✕","fuori norma","c-stop"], na:["○","manca il dato","mut"]};

/* i 7 giorni, dal piu' vecchio a oggi */
function cparSerie(p){
  var v=[];
  if(p.k==="vita"){
    var alt=S.profilo && +S.profilo.altezza;
    (S.mis||[]).filter(function(m){ return m.vita && dataOk(m.date); }).sort(function(a, b){ return s2d(a.date)-s2d(b.date); }).slice(-7)
      .forEach(function(m){ v.push(alt? m.vita/alt : m.vita); });
    return v;
  }
  for(var i=6;i>=0;i--) v.push(cparGiorno(p, benOn(stoGiorno(i))));
  return v;
}
/* il valore di un giorno: null se manca o non e' plausibile; il dolore e' il massimo del mattino */
function cparGiorno(p, b){
  if(!b) return null;
  if(p.k==="dolore"){ var dc=(b.dolmz!=null && b.dolmz!=="") || (b.dolm!=null && b.dolm!==""); return dc? dolMax(dolDi(b, "dolmz", "dolm")) : null; }
  var x=benVal(b, p.campo); if(x==null || x==="") return null;
  if(typeof PLAUS!=="undefined" && PLAUS[p.campo] && !plaus(p.campo, x)) return null;
  return +x;
}
/* fascia o limiti di un parametro, con nome e numero: gli stessi delle norme scritte nelle caselle */
function cparRif(p){
  if(p.k==="hrv"){ var hs=hrvStato(today()); return hs? {band:[hs.basso, hs.alto], bandT:"tua fascia "+hs.basso+"-"+hs.alto} : {}; }
  if(p.k==="fc"){ var fn=rhrNorma(today()); return fn? {ref:[{y:fn, t:"norma "+fn}, {y:r1(fn*1.05), t:"limite +5% "+dec(r1(fn*1.05))}]} : {}; }
  if(p.k==="hc"){ var hc=hcStato(today()); return hc? {ref:[{y:hc.norma, t:"tua norma "+hc.norma}]} : {}; }
  if(p.k==="sonno") return {ref:[{y:7, t:"almeno 7 h"}]};
  if(p.k==="stress") return {ref:[{y:1.5, t:"limite 1,5"}]};
  if(p.k==="dolore") return {ref:[{y:2, t:"mattina fino a 2"}]};
  if(p.k==="vita") return (S.profilo && +S.profilo.altezza)? {ref:[{y:0.5, t:"limite 0,5"}]} : {};
  return {};
}
/* il periodo e la fonte sotto il numero: quanti giorni ci sono davvero nella media */
function cparPeriodo(p){
  var quando=function(d){ var g=giorniFa(d); return g===0? "oggi" : g===1? "ieri" : ggBreve(d); };
  if(p.k==="peso"){ var pb=S.ben.filter(function(b){ return b.peso>0 && dataOk(b.date); }).sort(function(a, b){ return s2d(b.date)-s2d(a.date); })[0];
    return (pb? "ultima pesata "+quando(pb.date) : "nessuna pesata")+" · "+p.src; }
  if(p.k==="vita"){ var mv=(S.mis||[]).filter(function(m){ return m.vita && dataOk(m.date); }).sort(function(a, b){ return s2d(b.date)-s2d(a.date); })[0];
    return (mv? "misura di "+quando(mv.date)+", ogni 14 giorni" : "nessuna misura")+" · "+p.src; }
  var n=cparSerie(p).filter(function(x){ return x!=null; }).length;
  return (n? "media 7 g · "+n+(p.k==="dolore"? " mattine" : p.k==="stress"? " sere" : p.k==="sonno" || p.k==="hrv"? " notti" : " mattine")+" su 7" : "nessun dato in 7 giorni")+" · "+p.src;
}
/* l'andamento nella casella: 7 giorni (le ultime 7 misure se il dato e' rado), fascia o limite,
   le linee spezzate dove manca un giorno e un cerchio ambra vuoto in basso per quel giorno */
function cparSpark(p){
  /* misure non quotidiane (peso, vita): le ultime misure collegate, senza buchi; caselle larghe: stessa altezza */
  var v=cparSerie(p).filter(function(x){ return !p.rado || x!=null; }), rf=cparRif(p), W=p.largo? 320 : 150, H=34, P=5, ok=v.filter(function(x){ return x!=null; });
  if(!ok.length) return '<svg viewBox="0 0 '+W+' '+H+'" class="csp" aria-hidden="true"></svg>';
  var lims=ok.concat(rf.band||[]).concat((rf.ref||[]).slice(0, 1).map(function(r){ return r.y; }));
  var lo=Math.min.apply(null, lims), hi=Math.max.apply(null, lims); if(hi===lo){ hi+=1; lo-=1; } var pad=(hi-lo)*0.12; lo-=pad; hi+=pad;
  var X=function(i){ return r1(P+i/Math.max(1, v.length-1)*(W-2*P)); }, Y=function(y){ return r1(P+(hi-y)/(hi-lo)*(H-2*P)); };
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="csp" aria-hidden="true">';
  if(rf.band) s+='<rect x="0" width="'+W+'" y="'+Y(rf.band[1])+'" height="'+r1(Math.max(1, Y(rf.band[0])-Y(rf.band[1])))+'" class="cspb"/>';
  (rf.ref||[]).slice(0, 1).forEach(function(r){ s+='<line x1="0" x2="'+W+'" y1="'+Y(r.y)+'" y2="'+Y(r.y)+'" class="cspr"/>'; });
  var seg=[], cur=[];
  v.forEach(function(y, i){ if(y==null){ if(cur.length) seg.push(cur); cur=[]; } else cur.push(X(i)+","+Y(y)); }); if(cur.length) seg.push(cur);
  seg.forEach(function(g){ s+=g.length>1? '<polyline points="'+g.join(" ")+'" class="cspl"/>' : '<circle cx="'+g[0].split(",")[0]+'" cy="'+g[0].split(",")[1]+'" r="1.8" class="cspp"/>'; });
  v.forEach(function(y, i){ if(y==null) s+='<circle cx="'+X(i)+'" cy="'+(H-3)+'" r="2" class="cspm"/>'; });
  var li=v.length-1; while(li>0 && v[li]==null) li--;
  if(v[li]!=null) s+='<circle cx="'+X(li)+'" cy="'+Y(v[li])+'" r="3.2" class="cspd"/>';
  return s+'</svg>';
}
/* valore, norma e stato di un parametro, dagli stessi calcoli dei KPI */
function cparDati(p, val){
  var kv=p.kpi? val[p.kpi] : null, st=kv? kv.stato : "na";
  if(p.k==="hrv"){ var hs=hrvStato(today());
    return {v:hs && hs.m7v!=null? String(hs.m7v) : "–", u:"ms", no:hs? "fascia "+hs.basso+"-"+hs.alto : "fascia dopo 14 notti", st:st}; }
  if(p.k==="fc"){ var f7=mediaUltimi("rhr", 7), fn=rhrNorma(today());
    return {v:f7? String(Math.round(f7)) : "–", u:"bpm", no:fn? "norma "+fn+" · fino a +5%" : "norma dopo 3 mattine", st:st}; }
  if(p.k==="hc"){ var hc=hcStato(today()), ul=cparSerie(p).filter(function(x){ return x!=null; }).pop();
    return {v:hc? String(hc.m7) : ul!=null? String(ul) : "–", u:"", no:hc? "tua norma "+hc.norma : "norma dopo 14 mattine",
      st:hc? (hc.trend==="sotto"? "att" : "ok") : "na"}; }
  if(p.k==="sonno"){ var s7=mediaUltimi("sonno", 7);
    return {v:s7==null? "–" : sonnoTxt(s7), u:"", no:"almeno 7 h", st:st}; }
  if(p.k==="stress"){ var t7=mediaUltimi("stress", 7);
    return {v:t7==null? "–" : dec(r1(t7)), u:"su 3", no:"sotto 1,5", st:st}; }
  if(p.k==="peso"){ var pe=ultimoPeso(), sl=weightSlope(), cor=pesoCorridoio();
    return {v:pe? dec(pe) : "–", u:"kg", no:sl.ok? (sl.g>0? "+" : "")+kfmt(sl.g)+" g/sett · corridoio "+cor[0]+"-"+cor[1] : "pendenza: servono più pesate", st:st}; }
  if(p.k==="dolore"){ var dg=dolGiorni(7).filter(function(g){ return g.compilato; }), dm=dg.length? media(dg.map(function(g){ return g.max; })) : null;
    return {v:dm==null? "–" : dec(r1(dm)), u:"su 10", no:"mattina fino a 2, seduta fino a 5", st:st}; }
  if(p.k==="vita"){ var alt=S.profilo && +S.profilo.altezza;
    return {v:kv && kv.v!=null? dec(kv.v) : "–", u:"", no:alt? "sotto 0,5" : "manca l'altezza", st:st}; }
  return {v:"–", u:"", no:"", st:"na"};
}
function cparCasella(p, val){
  var d=cparDati(p, val), s=CPAR_STATO[d.st]||CPAR_STATO.na, per=cparPeriodo(p);
  return '<button class="par'+(p.largo? ' largo' : '')+'" data-a="cpar" data-v="'+p.k+'" aria-label="'+esc(p.n)+': '+esc(d.v+(d.u? " "+d.u : ""))+', '+s[1]+'. '+esc(d.no)+'. '+esc(per)+'">'+
    '<span class="parh"><span class="parn">'+esc(p.n)+'</span><span class="pars '+s[2]+'">'+s[0]+' '+s[1]+'</span></span>'+
    '<span class="parv">'+esc(d.v)+(d.u && d.v!=="–"? '<small> '+esc(d.u)+'</small>' : '')+'</span>'+
    '<span class="parsp">'+cparSpark(p)+'</span>'+
    '<span class="parno">'+esc(d.no)+'</span><span class="parper">'+esc(per)+'</span></button>';
}
/* le righe in fondo: valore e stato, il dettaglio a un tocco */
function cparTesto(v, pre, suf){ return v && v.txt && v.txt!=="–"? {stato:v.stato, txt:pre+v.txt+suf} : v; }
function cparRiga(a, v, t, val){
  var k=val? val.stato : "na", s=CPAR_STATO[k]||CPAR_STATO.na;
  return '<button class="crow" data-a="'+a+'" data-v="'+v+'"><span class="f1"><b>'+esc(t)+'</b><span class="sm '+s[2]+'">'+s[0]+' '+esc(val && val.txt && val.txt!=="–"? val.txt : s[1])+'</span></span><b class="mut" aria-hidden="true">›</b></button>';
}
function corpoPannello(){
  var ix=beneIndice(); beneSegna(ix.indice);
  var val=kpiValori(), stb=ix.indice==null? "na" : ix.indice>=80? "ok" : ix.indice>=60? "att" : "ko";
  var deboli=ix.aree.filter(function(a){ return a.punti!=null && a.punti<80; }).sort(function(a, b){ return a.punti-b.punti; }).slice(0, 2);
  var h='<button class="card cbene" data-a="cbene"><span class="cbn '+CPAR_STATO[stb][2]+'">'+(ix.indice==null? "–" : ix.indice)+'</span>'+
    '<span class="f1"><b>Benessere: '+esc(ix.titolo.toLowerCase())+'</b><span class="sm mut">'+
      (deboli.length? 'Da guardare: '+deboli.map(function(a){ return a.n.toLowerCase()+' ('+a.punti+')'; }).join(" e ") : ix.indice==null? 'servono dati in tre aree' : 'nessuna area fuori posto')+'</span>'+
      '<span class="sm c-act">Cosa fare e i tuoi dati letti insieme ›</span></span></button>';
  CPAR_FAM.forEach(function(f){
    h+='<h3 class="cfam">'+esc(f.t)+'<small>'+esc(f.s)+'</small></h3><div class="pargrid">'+
      CPAR.filter(function(p){ return p.fam===f.k; }).map(function(p){ return cparCasella(p, val); }).join("")+'</div>';
  });
  h+='<div class="eyebrow mt16 mb8">Altro</div><div class="card crows">'+
    cparRiga("kpi", "camminate", "Camminate dopo i pasti", cparTesto(val.camminate, "", " al giorno"))+
    cparRiga("kpi", "svelta", "Camminata svelta", cparTesto(val.svelta, "", " giorni"))+
    cparRiga("ccard", "passi", "Passi e ipopnea", cparTesto(val.passi, "", " passi al giorno"))+
    cparRiga("ccard", "mob", "Mobilità", cparTesto(val.mobilita, "differenza fra i lati ", ""))+
    cparRiga("ccard", "sim", "Simmetria", val.asimmetria)+
    cparRiga("ccard", "fab", "Fabbisogno", {stato:"na", txt:"formula e dati a confronto"})+
    cparRiga("ccard", "oggi", "Benessere di oggi e giorni registrati", {stato:mattinaFatta(benOn(today()))? "ok" : "na", txt:mattinaFatta(benOn(today()))? "mattino fatto" : "mattino da compilare"})+
    '</div>';
  return h;
}
/* ---------- il dettaglio di un parametro (5.10) ----------
   In alto la linea di 7 o 28 giorni con la fascia o i limiti (nome e numero), i giorni senza
   dato segnati, il tocco che dice giorno e valore; sotto come si calcola, i numeri giorno per
   giorno, i 7 giorni da correggere e, chiusi, i riquadri di prima. */
var CPAR_PER=28, CPAR_G=null;
var CPAR_FMT={hrv:[0, " ms"], fc:[0, " bpm"], hc:[0, ""], sonno:[1, " h"], stress:[1, " su 3"], dolore:[1, " su 10"], peso:[1, " kg"], vita:[2, ""]};
function cparNum(p, v){ var f=CPAR_FMT[p.k]||[1, ""], m=Math.pow(10, f[0]); return String(Math.round(v*m)/m).replace(".", ","); }
function cparFmt(p, v){ if(v==null) return "manca il dato"; return p.k==="sonno"? sonnoTxt(v) : cparNum(p, v)+(CPAR_FMT[p.k]||["", ""])[1]; }
function cparGrafico(p, n){
  var gg=[], tx=[], pts=[], alt=S.profilo && +S.profilo.altezza;
  for(var i=n-1;i>=0;i--){
    var dt=stoGiorno(i), y=null;
    if(p.k==="vita"){ var m=(S.mis||[]).filter(function(q){ return q.vita && q.date===dt; })[0]; y=m? (alt? m.vita/alt : +m.vita) : null; }
    else y=cparGiorno(p, benOn(dt));
    gg.push(i===0? "oggi" : ggBreve(dt)); tx.push(cparFmt(p, y));
    if(y!=null || !p.rado) pts.push({x:n-1-i, y:y});
  }
  CPAR_G={k:p.k, giorni:gg, testo:tx};
  var rf=cparRif(p), nOk=pts.filter(function(q){ return q.y!=null; }).length;
  var g=gLine(pts, {w:340, h:210, xr:[0, n-1], band:rf.band, bandT:rf.bandT, ref:rf.ref, buchi:!p.rado, dots:!!p.rado,
    fmt:function(v){ return cparNum(p, v); }, fmtv:function(v){ return cparFmt(p, v); },
    xl:[{x:0, l:gg[0]}, {x:n-1, l:"oggi"}], tap:{a:"cpunto", k:p.k},
    alt:p.n+", ultimi "+n+" giorni, "+nOk+" valori", vuoto:"Servono almeno due "+(p.rado? "misure" : "giorni con il dato")+" in "+n+" giorni per la linea."});
  return '<div class="card cdet">'+g+
    '<div class="sm mt4" id="cptip" aria-live="polite">Tocca il grafico: giorno e valore.</div>'+
    '<div class="xs mut mt4">Fonte: '+esc(p.src)+(p.rado? '' : ' · ○ in basso = giorno senza dato')+'</div></div>';
}
/* il tocco sul grafico: la linea verticale sul giorno e, sotto, giorno e valore */
function cparPunto(el){
  var g=CPAR_G, i=+el.getAttribute("data-v"), x=el.getAttribute("data-x"); if(!g || isNaN(i)) return;
  var l=document.getElementById("gxh"); if(l){ l.setAttribute("x1", x); l.setAttribute("x2", x); }
  var t=document.getElementById("cptip"); if(t) t.textContent=g.giorni[i]+" · "+g.testo[i];
}
function cparApri(k){
  var p=CPAR.filter(function(x){ return x.k===k; })[0]; if(!p) return;
  var val=kpiValori(), d=cparDati(p, val), s=CPAR_STATO[d.st]||CPAR_STATO.na, def=p.kpi? KPI.filter(function(x){ return x.id===p.kpi; })[0] : null;
  var n=CPAR_PER===7? 7 : 28;
  var h='<div class="eyebrow">Corpo</div><h2 class="my4-8">'+esc(p.n)+' · '+esc(d.v)+(d.u && d.v!=="–"? ' '+esc(d.u) : '')+'</h2>'+
    '<div class="sm '+s[2]+'">'+s[0]+' '+s[1]+'</div><div class="sm mut mt4">'+esc(d.no)+' · '+esc(cparPeriodo(p))+'</div>'+
    '<div class="seg c2 mt12" role="group" aria-label="Periodo">'+[7, 28].map(function(g){ return '<button class="'+(g===n? "on" : "")+'" data-a="cparper" data-v="'+g+'" data-k="'+p.k+'" aria-pressed="'+(g===n)+'"><b>'+g+' giorni</b></button>'; }).join("")+'</div>'+
    cparGrafico(p, n);
  if(def) h+='<div class="card"><div class="eyebrow">Come si calcola</div><div class="sm mt4">'+esc(def.come)+'.</div><div class="sm mt8"><b>Bersaglio:</b> '+esc(def.bersaglio)+'</div></div>';
  else if(p.k==="hc") h+='<div class="card"><div class="eyebrow">Come si legge</div><div class="sm mt4">'+esc(CPAR_FAM[1].s)+' Media dei 7 giorni contro la tua norma (mediana dei 60 giorni prima, almeno 14 mattine); da 10 punti sotto si legge «sotto il tuo solito».</div></div>';
  var G=CPAR_G;
  h+='<details class="altro"><summary>I numeri, giorno per giorno</summary><table class="ctab mt8"><thead><tr><th>Giorno</th><th>'+esc(p.n)+'</th></tr></thead><tbody>'+
    G.giorni.map(function(g, i){ return '<tr><td>'+esc(g)+'</td><td'+(G.testo[i]==="manca il dato"? ' class="mut"' : '')+'>'+esc(G.testo[i])+'</td></tr>'; }).reverse().join("")+'</tbody></table></details>';
  if(p.campo){
    h+='<div class="eyebrow mt12 mb8">Ultimi 7 giorni · tocca per correggere</div><div class="card crows">';
    for(var i=0;i<7;i++){
      var dt=stoGiorno(i), b=benOn(dt), x=b? benVal(b, p.campo) : null;
      var txt=x==null || x===""? "–" : p.k==="sonno"? sonnoTxt(+x) : p.k==="dolore"? dolTesto(dolDi(b, "dolmz", "dolm")) || "0" : dec(x);
      h+='<button class="crow" data-a="ben" data-d="'+esc(dt)+'"><span class="f1"><b>'+(i===0? "Oggi" : ggBreve(dt))+'</b></span><span class="sm">'+esc(txt)+'</span><b class="mut" aria-hidden="true">›</b></button>';
    }
    h+='</div><button class="btn sm ghost w100 mt8" data-a="benadd">＋ Aggiungi un giorno saltato</button>';
  }
  /* i riquadri di prima restano, chiusi: storia lunga, misure, dolore per zona */
  var prima=(k==="hrv" || k==="hc")? cardRecuperoGrafico() : k==="peso"? cardSpinta() : k==="dolore"? cardDolore() : k==="vita"? cardMisure() : def? '<div class="card">'+kpiGrafico(p.kpi)+'</div>' : "";
  if(prima) h+='<details class="altro mt12"><summary>'+(k==="peso"? "Pendenza e corridoio" : k==="dolore"? "Dolore per zona" : k==="vita"? "Tutte le misure" : "Le settimane")+'</summary>'+prima+'</details>';
  sheet(h+'<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
function ccardApri(v){
  var c={passi:cardPassi, mob:cardMobilita, sim:cardSimmetria, fab:cardFabbisogno, oggi:cardBenOggi}[v]; if(!c) return;
  sheet(c()+'<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
