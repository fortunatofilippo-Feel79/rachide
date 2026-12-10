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
var CPAR=[
  {k:"hrv",    n:"HRV",           kpi:"hrv7",         campo:"hrv"},
  {k:"fc",     n:"FC a riposo",   kpi:"fc7",          campo:"rhr"},
  {k:"hc",     n:"HybridCharge",  kpi:null,           campo:"hc"},
  {k:"sonno",  n:"Sonno",         kpi:"sonno7",       campo:"sonno"},
  {k:"stress", n:"Stress",        kpi:"stress7",      campo:"stress"},
  {k:"peso",   n:"Peso",          kpi:"pendenza",     campo:"peso"},
  {k:"dolore", n:"Dolore",        kpi:"dolore",       campo:"dolm"},
  {k:"vita",   n:"Vita/altezza",  kpi:"vita_altezza", campo:null}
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
  for(var i=6;i>=0;i--){ var b=benOn(stoGiorno(i)), x=b? benVal(b, p.campo) : null; v.push(x==null || x===""? null : +x); }
  return v;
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
  var d=cparDati(p, val), s=CPAR_STATO[d.st]||CPAR_STATO.na;
  return '<button class="par" data-a="cpar" data-v="'+p.k+'" aria-label="'+esc(p.n)+': '+esc(d.v+(d.u? " "+d.u : ""))+', '+s[1]+'">'+
    '<span class="parn">'+esc(p.n)+'</span>'+
    '<span class="parv">'+esc(d.v)+(d.u && d.v!=="–"? '<small> '+esc(d.u)+'</small>' : '')+'</span>'+
    '<span class="pars '+s[2]+'">'+s[0]+' '+s[1]+'</span>'+
    '<span class="parno">'+esc(d.no)+'</span>'+
    '<span class="parsp '+s[2]+'">'+gSpark(cparSerie(p), {color:"currentColor"})+'</span></button>';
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
  h+='<div class="pargrid">'+CPAR.map(function(p){ return cparCasella(p, val); }).join("")+'</div>';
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
/* il dettaglio di un parametro: stato, grafico, i giorni (tocca per correggere) */
function cparApri(k){
  var p=CPAR.filter(function(x){ return x.k===k; })[0]; if(!p) return;
  var val=kpiValori(), d=cparDati(p, val), s=CPAR_STATO[d.st]||CPAR_STATO.na, def=p.kpi? KPI.filter(function(x){ return x.id===p.kpi; })[0] : null;
  var h='<div class="eyebrow">Corpo</div><h2 class="my4-8">'+esc(p.n)+' · '+esc(d.v)+(d.u && d.v!=="–"? ' '+esc(d.u) : '')+'</h2>'+
    '<div class="sm '+s[2]+'">'+s[0]+' '+s[1]+'</div><div class="sm mut mt4">'+esc(d.no)+'</div>'+
    (def? '<div class="xs mut mt8">'+esc(def.come)+'. Bersaglio: '+esc(def.bersaglio)+'.</div>' : '');
  if(k==="hrv" || k==="hc") h+=cardRecuperoGrafico();
  else if(k==="peso") h+=cardSpinta();
  else if(k==="dolore") h+=cardDolore();
  else if(k==="vita") h+=cardMisure();
  else if(def) h+='<div class="card">'+kpiGrafico(p.kpi)+'</div>';
  if(p.campo){
    h+='<div class="eyebrow mt12 mb8">Ultimi 7 giorni · tocca per correggere</div><div class="card crows">';
    for(var i=0;i<7;i++){
      var dt=stoGiorno(i), b=benOn(dt), x=b? benVal(b, p.campo) : null;
      var txt=x==null || x===""? "–" : p.k==="sonno"? sonnoTxt(+x) : p.k==="dolore"? dolTesto(dolDi(b, "dolmz", "dolm")) || "0" : dec(x);
      h+='<button class="crow" data-a="ben" data-d="'+esc(dt)+'"><span class="f1"><b>'+(i===0? "Oggi" : ggBreve(dt))+'</b></span><span class="sm">'+esc(txt)+'</span><b class="mut" aria-hidden="true">›</b></button>';
    }
    h+='</div><button class="btn sm ghost w100 mt8" data-a="benadd">＋ Aggiungi un giorno saltato</button>';
  }
  sheet(h+'<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
function ccardApri(v){
  var c={passi:cardPassi, mob:cardMobilita, sim:cardSimmetria, fab:cardFabbisogno, oggi:cardBenOggi}[v]; if(!c) return;
  sheet(c()+'<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
