/* ============================================================
   AGGIUNGI UN PASTO, ORGANIZZATO (4.17)
   Un foglio solo con quattro schede, per il pasto scelto:
   - Frequenti: «come l'ultima volta», i piatti che ripeti (le
     stesse voci nello stesso pasto almeno 2 volte in 90 giorni),
     le ricette, i preferiti (stella), le voci che usi di piu',
     i prodotti letti col codice;
   - Componi il piatto: proteina, carboidrato, verdura,
     condimento, frutta o altro. Per ogni parte prima i tuoi
     soliti, poi le scelte comuni; i grammi con − e +;
   - Catalogo: per categoria, con i preferiti e i piu' usati in
     testa, ricerca su tutto, i tuoi alimenti e le porzioni del
     coach;
   - Scrivi: la riga a parole (26-alimenti), che adesso non
     indovina: quello che riconosce solo in parte lo propone.
   «Crea alimento»: valori dell'etichetta per 100 g o a porzione,
   salvati in S.alimMiei e sul foglio (gruppo alimenti di
   App_Config) insieme ai preferiti (S.cibPref).
   Modello: preferiti con la porzione salvata, storico e ricette
   come nei logger piu' rapidi (MacroFactor, Favorite Foods 2025).
   ============================================================ */
var AGG={mk:"pra", tab:"freq", cat:"pro", q:"", piatto:{}, scegli:null};
var AGG_TAB=[["freq","Frequenti"],["comp","Componi"],["cat","Catalogo"],["scrivi","Scrivi"]];

/* le parti del piatto: da quali categorie della tabella e del coach si sceglie */
var PIATTO=[
  {k:"pro", n:"Proteina",      cats:["pro","lat"], coach:["prot"], base:["Petto di pollo (crudo)","Fesa di tacchino (cruda)","Merluzzo o nasello (crudo)","Uovo intero","Tonno al naturale (sgocciolato)","Salmone (crudo)","Manzo magro (crudo)","Bresaola"]},
  {k:"car", n:"Carboidrato",   cats:["cer","leg"], coach:["carb"], base:["Pasta di semola (cruda)","Riso bianco (crudo)","Patate (crude)","Pane comune","Gnocchi di patate","Cous cous (crudo)","Ceci cotti"]},
  {k:"ver", n:"Verdura",       cats:["ver"],       coach:[],       base:["Insalata","Zucchine","Verdure miste cotte","Spinaci o bietole","Broccoli o cavolfiore","Pomodori","Fagiolini"]},
  {k:"con", n:"Condimento",    cats:["gra"],       coach:["gras"], base:["Olio extravergine d'oliva","Parmigiano o Grana","Pesto","Avocado"]},
  {k:"alt", n:"Frutta o altro",cats:["fru","dol","bev"], coach:[], base:["Mela","Banana","Arancia","Kiwi"]}
];
/* categoria della tabella di una voce gia' mangiata (per i tuoi soliti nelle parti del piatto) */
var CIB_CAT_SLOT={prot:"pro", carb:"cer", gras:"gra", col:"dol", pia:"pia"};
function aggCatDi(n){
  var x=alimTrova(n); if(x) return x.cat;
  var c=cibFind(n); return c? (CIB_CAT_SLOT[c.cat]||"pia") : null;
}

/* ---------- preferiti e alimenti tuoi ---------- */
function cibPref(){ return Array.isArray(S.cibPref)? S.cibPref : []; }
function cibPrefHa(n){ return cibPref().indexOf(n)>=0; }
function cibPrefCambia(n){
  var l=cibPref().slice(), i=l.indexOf(n);
  if(i>=0) l.splice(i,1); else l.unshift(n);
  S.cibPref=l; cfgTocca("alimenti");
  return i<0;
}
function alimentoSalva(o){
  var n=String(o.n||"").trim(); if(!n) return "Dai un nome all'alimento";
  var porz=+o.porz||0, perPorz=!!o.perPorz, k=perPorz? (porz>0? 100/porz : 0) : 1;
  if(perPorz && !(porz>0)) return "Scrivi quanti grammi è una porzione";
  var p=(+o.p||0)*k, c=(+o.c||0)*k, g=(+o.g||0)*k;
  if(p<0||c<0||g<0) return "Valori non validi";
  if(p+c+g>100.5) return "Per 100 g proteine, carboidrati e grassi superano 100 g: controlla i numeri";
  if(p+c+g<=0) return "Scrivi almeno un valore";
  var r=function(x){ return Math.round(x*10)/10; };
  var x={n:n, cat:o.cat||"pia", p100:r(p), c100:r(c), g100:r(g), porz:porz>0? Math.round(porz) : 100, porzTxt:String(o.porzTxt||"").trim() || (porz>0? "1 porzione" : "100 g")};
  S.alimMiei=(Array.isArray(S.alimMiei)? S.alimMiei : []).filter(function(y){ return y.n.toLowerCase()!==n.toLowerCase(); });
  S.alimMiei.push(x); cfgTocca("alimenti");
  return x;
}
function alimentoTogli(n){ S.alimMiei=(S.alimMiei||[]).filter(function(y){ return y.n!==n; }); S.cibPref=cibPref().filter(function(y){ return y!==n; }); cfgTocca("alimenti"); }

/* ---------- quanto usi ogni alimento: conteggi e ultima quantita', 90 giorni ---------- */
function cibUso(){
  var now=new Date().setHours(23,59,59,999), out={};
  S.ben.forEach(function(b){
    if(!b.cibJ || !dataOk(b.date)) return;
    var t=s2d(b.date).getTime(), dd=(now-t)/86400000; if(dd<0||dd>90) return;
    var g; try{ g=JSON.parse(b.cibJ); }catch(e){ return; }
    MEALS.forEach(function(m){ (g[m.k]||[]).forEach(function(v){
      if(v.w || !v.n) return;
      var o=out[v.n]||(out[v.n]={n:v.n, cnt:0, last:0, gr:null, q:1});
      o.cnt++; if(t>=o.last){ o.last=t; o.gr=v.gr||null; o.q=v.q||1; }
    }); });
  });
  return out;
}
/* piatti che ripeti: le stesse voci (per nome) nello stesso pasto, almeno 2 volte in 90 giorni */
function piattiFrequenti(mk){
  var now=new Date().setHours(23,59,59,999), cur=cibDate(), per={};
  S.ben.forEach(function(b){
    if(!b.cibJ || b.date===cur || !dataOk(b.date)) return;
    var t=s2d(b.date).getTime(), dd=(now-t)/86400000; if(dd<0||dd>90) return;
    var g; try{ g=JSON.parse(b.cibJ); }catch(e){ return; }
    var it=(g[mk]||[]).filter(function(v){ return !v.w && v.n; }); if(it.length<2) return;
    var k=it.map(function(v){ return v.n; }).sort().join(" + ");
    var o=per[k]||(per[k]={k:k, n:0, last:0, voci:null});
    o.n++; if(t>o.last){ o.last=t; o.voci=it; }
  });
  var ric={}; cibRic().filter(function(r){ return r.m===mk; }).forEach(function(r){
    ric[(r.voci? r.voci.map(function(x){ return x.n; }) : r.v.map(function(x){ return x[0]; })).sort().join(" + ")]=1; });
  return Object.keys(per).map(function(k){ return per[k]; }).filter(function(o){ return o.n>=2 && !ric[o.k]; })
    .sort(function(a,b){ return (b.n-a.n)||(b.last-a.last); }).slice(0,6);
}
async function aggPiatto(mk, voci){
  var g=cibDay(), lst=g[mk]||(g[mk]=[]);
  voci.forEach(function(v){ var c=JSON.parse(JSON.stringify(v)); delete c.t; lst.push(cibNuova(c)); });
  return cibSave(g);
}

/* ---------- la testa del foglio: pasto, cosa c'e' gia', le schede ---------- */
function aggTesta(mk, tab){
  var g=cibDay(), it=g[mk]||[], t=cibSomma(it);
  return '<div class="between"><div><div class="eyebrow">'+esc(cibDate())+' · aggiungi</div>'+
      '<h2 style="margin:3px 0 0;font-size:18px">'+esc(meal(mk).n)+'</h2></div>'+
      '<button class="btn sm'+(it.length?' pri':' ghost')+'" data-a="pasto" data-m="'+mk+'" style="width:auto">'+(it.length? it.length+(it.length===1?' voce':' voci')+' · '+Math.round(kcalDi(t))+' kcal ›' : 'Il pasto ›')+'</button></div>'+
    '<div class="pills" style="flex-wrap:wrap;margin:8px 0 6px">'+MEALS.map(function(x){ return '<button class="pill'+(x.k===mk?" on":"")+'" data-a="aggpasto" data-m="'+x.k+'">'+esc(x.n.replace("Spuntino ","Spunt. "))+'</button>'; }).join("")+'</div>'+
    '<div class="ctabs" style="margin-bottom:10px">'+AGG_TAB.map(function(x){ return '<button class="pill'+(x[0]===tab?" on":"")+'" data-a="aggtab" data-m="'+mk+'" data-t="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div>';
}
function formAggiungi(mk, tab, cat){
  mk=mk||AGG.mk; AGG.mk=mk;
  if(tab) AGG.tab=tab;
  if(cat) AGG.cat=cat;
  if(AGG.tab==="scrivi"){ formScrivi(mk, ""); return; }
  if(AGG.tab!=="cat") AGG.scegli=null;
  var h=aggTesta(mk, AGG.tab);
  if(AGG.tab==="freq") h+=aggFrequenti(mk);
  else if(AGG.tab==="comp") h+=aggComponi(mk);
  else h+=aggCatalogo(mk);
  h+='<button class="btn ghost" style="margin-top:14px" data-a="x">Chiudi</button>';
  sheet(h);
}
/* primo foglio: i frequenti se ci sono, altrimenti il catalogo */
function aggApri(mk){
  var vuoto=!cibUltimo(mk) && !piattiFrequenti(mk).length && !cibStorico(mk).length && !cibPref().length && !cibRic().some(function(r){ return r.m===mk; });
  AGG.piatto={}; AGG.scegli=null;
  formAggiungi(mk, vuoto? "cat" : "freq");
}

/* ---------- Frequenti ---------- */
var _AGGF=[], _AGGP=[];
function aggVoceRiga(n, mk, sub, dx){
  var x=alimTrova(n), c=x? null : cibFind(n), st=cibPrefHa(n);
  var az= x? 'data-a="alimq" data-m="'+mk+'" data-n="'+esc(n)+'"' : c? 'data-a="cibadd" data-m="'+mk+'" data-n="'+esc(n)+'"' : '';
  if(!az) return "";
  /* a destra solo le calorie (o i blocchi): con la stella accanto la riga e' stretta */
  var v= x? {p:x.p100*x.porz/100, c:x.c100*x.porz/100, g:x.g100*x.porz/100, a:(x.a100||0)*x.porz/100} : c;
  var pcg= cibUnita()==="kcal"? Math.round(v.p)+"P "+Math.round(v.c)+"C "+Math.round(v.g)+"G" : "";
  var dest= dx || (cibUnita()==="kcal"? Math.round(kcalDi(v))+" kcal" : macTxt(v));
  sub=[sub || (x? x.porzTxt+" · "+x.porz+" g" : c.d||""), pcg].filter(Boolean).join(" · ");
  return '<div class="between"><button class="vx" style="padding:8px;color:'+(st?"var(--amb)":"var(--mut)")+'" data-a="cibpref" data-n="'+esc(n)+'" aria-label="'+(st?"togli dai preferiti":"aggiungi ai preferiti")+'" aria-pressed="'+st+'">'+(st?"★":"☆")+'</button>'+
    '<button class="item" style="flex:1;min-width:0" '+az+'><div class="t"><b>'+esc(n)+'</b><span class="xs mut">'+esc(sub)+'</span></div>'+
    '<div class="xs" style="font-weight:700;color:var(--glow);white-space:nowrap">'+dest+'</div></button></div>';
}
function aggFrequenti(mk){
  var h="", ul=cibUltimo(mk), pf=piattiFrequenti(mk), ric=cibRic().filter(function(r){ return r.m===mk; }), pref=cibPref();
  _AGGP=pf;
  if(ul) h+='<button class="btn" style="margin-bottom:10px;text-align:left" data-a="cibrip" data-m="'+mk+'"><b>Come '+(ul.n===1?'ieri':cibDayLabel(CIB_DAY+ul.n))+'</b> <span class="xs mut">'+
      esc(ul.voci.map(function(v){ return v.n; }).join(", ").slice(0,70))+' · '+macTxt(cibSomma(ul.voci))+'</span></button>';
  if(pf.length){
    h+='<div class="eyebrow" style="margin-bottom:6px">I tuoi piatti in '+esc(meal(mk).n.toLowerCase())+'</div><div class="card" style="padding:2px 12px;margin-bottom:12px">'+
      pf.map(function(o,i){ return '<button class="item" data-a="aggpf" data-m="'+mk+'" data-i="'+i+'"><div class="t"><b>'+esc(o.k)+'</b><span class="xs mut">'+o.n+' volte in 90 giorni</span></div>'+
        '<div class="xs" style="font-weight:700;color:var(--glow);white-space:nowrap">'+macTxt(cibSomma(o.voci))+'</div></button>'; }).join("")+'</div>';
  }
  if(ric.length){
    h+='<div class="eyebrow" style="margin-bottom:6px">Ricette</div><div class="card" style="padding:2px 12px;margin-bottom:12px">'+
      ric.map(function(r){ var tt=r.voci? cibSomma(r.voci) : cibSomma((r.v||[]).map(function(x){ var c=cibFind(x[0]); return c? {p:c.p, c:c.c, g:c.g, q:x[1]||1} : null; }).filter(Boolean));
        return '<div class="between"><button class="item" style="flex:1" data-a="cibric" data-m="'+mk+'" data-n="'+esc(r.n)+'"><div class="t"><b>'+esc(r.n)+(r.mia?' <span class="xs mut">· tua</span>':'')+'</b><span class="xs mut">'+
          esc((r.voci? r.voci.map(function(x){ return x.n; }) : r.v.map(function(x){ return x[0]; })).join(", "))+'</span></div>'+
          '<div class="xs" style="font-weight:700;color:var(--glow);white-space:nowrap">'+(tt? macTxt(tt) : '+')+'</div></button>'+
          (r.mia? '<button class="vx" style="padding:8px" data-a="ricvia" data-m="'+mk+'" data-n="'+esc(r.n)+'" aria-label="togli la ricetta">✕</button>' : '')+'</div>'; }).join("")+'</div>';
  }
  if(pref.length){
    var ph=pref.map(function(n){ return aggVoceRiga(n, mk); }).join("");
    if(ph) h+='<div class="eyebrow" style="margin-bottom:6px">Preferiti</div><div class="card" style="padding:2px 12px;margin-bottom:12px">'+ph+'</div>';
  }
  _CIBR=cibStorico(mk).filter(function(v){ return v.same>0 || v.cnt>=2; }).slice(0,8);
  if(_CIBR.length) h+='<div class="eyebrow" style="margin-bottom:6px">Usati spesso in '+esc(meal(mk).n.toLowerCase())+'</div><div class="card" style="padding:2px 12px;margin-bottom:12px">'+
    _CIBR.map(function(v,i){ return cibVoceBtn(v, mk, i, "r"); }).join("")+'</div>';
  if(typeof prodottiCard==="function") h+=prodottiCard(mk);
  if(!h) h='<div class="card flat" style="text-align:center;padding:14px"><div class="sm mut">Qui compariranno da soli i piatti che ripeti, le ricette e i tuoi preferiti (tocca ☆ nel catalogo).</div>'+
    '<button class="btn sm" style="margin-top:10px" data-a="aggtab" data-m="'+mk+'" data-t="cat">Apri il catalogo</button></div>';
  return h;
}

/* ---------- Componi il piatto ---------- */
function aggOpzioni(sl){
  var uso=cibUso(), vis={}, out=[];
  Object.keys(uso).map(function(k){ return uso[k]; }).filter(function(o){ var c=aggCatDi(o.n); return c && sl.cats.indexOf(c)>=0 || (cibFind(o.n) && sl.coach.indexOf(cibFind(o.n).cat)>=0); })
    .sort(function(a,b){ return (b.cnt-a.cnt)||(b.last-a.last); }).forEach(function(o){ if(!vis[o.n]){ vis[o.n]=1; out.push(o.n); } });
  cibPref().forEach(function(n){ var c=aggCatDi(n); if(c && sl.cats.indexOf(c)>=0 && !vis[n]){ vis[n]=1; out.unshift(n); } });
  sl.base.forEach(function(n){ if(!vis[n] && alimTrova(n)){ vis[n]=1; out.push(n); } });
  return out.slice(0,8);
}
/* la voce di una parte del piatto: per 100 g con i grammi, o porzione del coach con la quantita' */
function aggVoce(sel){
  if(!sel) return null;
  var x=alimTrova(sel.n);
  if(x) return voceDaCento(x, sel.gr);
  var c=cibFind(sel.n); if(!c) return null;
  return {n:c.n, d:c.d||"", p:c.p, c:c.c, g:c.g, q:sel.q||1};
}
function aggSeleziona(k, n){
  var x=alimTrova(n), u=cibUso()[n];
  AGG.piatto[k]= x? {n:n, gr:(u && u.gr) || x.porz} : {n:n, q:(u && u.q) || 1};
}
function aggComponi(mk){
  var h='<div class="xs mut" style="margin-bottom:8px">Una parte alla volta: tocca un alimento, regola i grammi, poi «Aggiungi il piatto». Le parti che non ti servono lasciale vuote.</div>', tot={p:0,c:0,g:0,a:0}, n=0;
  PIATTO.forEach(function(sl){
    var sel=AGG.piatto[sl.k], v=aggVoce(sel);
    h+='<div class="card" style="padding:10px 12px;margin-bottom:8px"><div class="between"><div class="eyebrow">'+esc(sl.n)+'</div>'+
      (v? '<div class="xs" style="font-weight:700;color:var(--glow)">'+macTxt(v, v.q||1)+'</div>' : '')+'</div>';
    if(v){
      n++; tot.p+=v.p*(v.q||1); tot.c+=v.c*(v.q||1); tot.g+=v.g*(v.q||1); tot.a+=(v.a||0)*(v.q||1);
      h+='<div class="between" style="margin-top:6px"><div class="sm" style="font-weight:600">'+esc(sel.n)+'</div>'+
        '<div class="vq"><button data-a="aggq" data-k="'+sl.k+'" data-d="-1" aria-label="meno">−</button>'+
        '<span class="sm" style="min-width:58px;text-align:center;display:inline-block">'+(sel.gr!=null? Math.round(sel.gr)+' g' : '×'+b1(sel.q||1))+'</span>'+
        '<button data-a="aggq" data-k="'+sl.k+'" data-d="1" aria-label="più">+</button>'+
        '<button class="vx" data-a="aggvia" data-k="'+sl.k+'" aria-label="togli">✕</button></div></div>';
    }
    h+='<div class="pills" style="flex-wrap:wrap;margin-top:8px">'+aggOpzioni(sl).filter(function(o){ return !sel || o!==sel.n; }).map(function(o){
        return '<button class="pill" data-a="aggsel" data-k="'+sl.k+'" data-n="'+esc(o)+'">'+esc(o.replace(/ \((crud[oa]|cott[oa]|sgocciolato)\)$/,""))+'</button>'; }).join("")+
      '<button class="pill" data-a="aggaltro" data-m="'+mk+'" data-k="'+sl.k+'">Altro…</button></div></div>';
  });
  if(n){
    h+='<div class="between" style="margin:6px 0 8px"><div class="sm mut">Il piatto</div><div class="sm" style="font-weight:700">'+macTxt(tot)+'</div></div>'+
      '<button class="btn pri" data-a="aggpiatto" data-m="'+mk+'">Aggiungi il piatto a '+esc(meal(mk).n.toLowerCase())+'</button>';
  }
  return h;
}
function aggPasso(sel){ var x=alimTrova(sel.n); if(!x) return 0.5; return x.porz>=150? 25 : x.porz>=40? 10 : 5; }
/* scelto dal catalogo per una parte del piatto */
function aggScelto(x, g){
  var k=AGG.scegli; AGG.scegli=null;
  if(k){ AGG.piatto[k]= x.p100!=null? {n:x.n, gr:g||x.porz} : {n:x.n, q:1}; }
  formAggiungi(AGG.mk, "comp");
}

/* ---------- Catalogo ---------- */
var AGG_CAT=ALIM_CAT.concat([["mio","I miei"],["coach","Del coach"]]);
function aggListaCat(cat){
  var uso=cibUso(), pref=cibPref();
  var ord=function(l){ return l.map(function(n,i){ return {n:n, i:i, s:(pref.indexOf(n)>=0? 1000 : 0)+((uso[n]||{}).cnt||0)}; })
    .sort(function(a,b){ return (b.s-a.s)||(a.i-b.i); }).map(function(o){ return o.n; }); };
  if(cat==="mio") return ord(alimMiei().map(function(x){ return x.n; }));
  if(cat==="coach") return ord(cibCat().map(function(x){ return x.n; }));
  return ord((ALIM[cat]||[]).map(function(r){ return r[0]; }).concat(alimMiei().filter(function(x){ return x.cat===cat; }).map(function(x){ return x.n; })));
}
function aggCatalogo(mk){
  var h='';
  if(AGG.scegli){ var sl=PIATTO.filter(function(p){ return p.k===AGG.scegli; })[0];
    h+='<div class="flag info" style="margin-bottom:8px"><b>i</b><div>Scegli la '+esc((sl? sl.n : "parte").toLowerCase())+' del piatto. <button class="lnk xs" data-a="aggtab" data-m="'+mk+'" data-t="comp">torna al piatto</button></div></div>'; }
  h+='<input type="search" id="aggq" placeholder="Cerca fra tutti gli alimenti" value="'+esc(AGG.q)+'" aria-label="Cerca un alimento">'+
    '<button class="btn sm ghost" style="margin:8px 0" data-a="alimcrea" data-m="'+mk+'">＋ Crea un alimento (valori dell\'etichetta)</button>'+
    '<div id="aggRis">'+aggRisultati(mk)+'</div>';
  return h;
}
function aggRisultati(mk){
  var q=String(AGG.q||"").trim(), h="";
  if(q){
    var r=alimCerca(q, mk, 20);
    if(!r.length) return '<div class="sm mut" style="margin:8px 0">Nessun alimento con «'+esc(q)+'». <button class="lnk sm" data-a="alimcrea" data-m="'+mk+'" data-n="'+esc(q)+'">Crealo</button></div>';
    return '<div class="card" style="padding:2px 12px">'+r.map(function(o){ return aggVoceRiga(o.n, mk, [o.d, ALIM_SRC[o.src]].filter(Boolean).join(" · ") || null); }).join("")+'</div>';
  }
  h+='<div class="ctabs">'+AGG_CAT.map(function(c){ return '<button class="pill'+(c[0]===AGG.cat?" on":"")+'" data-a="aggcat" data-m="'+mk+'" data-c="'+c[0]+'">'+c[1]+'</button>'; }).join("")+'</div>';
  var l=aggListaCat(AGG.cat);
  if(!l.length) return h+'<div class="sm mut" style="margin:8px 0">'+(AGG.cat==="mio"? 'Ancora nessun alimento tuo: «Crea un alimento» qui sopra, con i valori dell\'etichetta.' : 'Vuoto.')+'</div>';
  h+='<div class="card" style="padding:2px 12px">'+l.map(function(n){ return aggVoceRiga(n, mk); }).join("")+'</div>';
  if(AGG.cat==="mio") h+='<div class="xs mut" style="margin-top:6px">Per togliere un tuo alimento aprilo e tocca «Togli dai miei alimenti».</div>';
  else if(AGG.cat!=="coach") h+='<div class="xs mut" style="margin-top:8px">Valori medi per 100 g (CREA, USDA). Per un prodotto confezionato è più preciso il codice a barre. ★ = preferito: va in testa e nei Frequenti.</div>';
  return h;
}

/* ---------- Crea alimento ---------- */
var CREA={mk:"pra", testo:""};
function formCreaAlimento(mk, nome, testo){
  CREA={mk:mk||AGG.mk, testo:testo||""};
  var cat=AGG.cat && AGG_CAT.some(function(c){ return c[0]===AGG.cat && ALIM[c[0]]; })? AGG.cat : "pia";
  sheet('<div class="eyebrow glow">Alimento tuo</div><h2 style="margin:4px 0 10px;font-size:18px">Crea un alimento</h2>'+
    '<label class="fld"><span class="eyebrow">Nome</span><input type="text" id="caN" value="'+esc(nome||"")+'" placeholder="es. Pollo al curry di casa"></label>'+
    '<label class="fld"><span class="eyebrow">Categoria</span><select id="caC">'+ALIM_CAT.map(function(c){ return '<option value="'+c[0]+'"'+(c[0]===cat?" selected":"")+'>'+c[1]+'</option>'; }).join("")+'</select></label>'+
    '<label class="fld"><span class="eyebrow">I valori che hai sono</span><div class="pills" id="caPer"><button class="pill on" data-sd="100">per 100 g</button><button class="pill" data-sd="porz">per porzione</button></div></label>'+
    '<div class="grid3"><label class="fld"><span class="eyebrow">Proteine g</span><input type="number" step="0.1" inputmode="decimal" id="caP"></label>'+
      '<label class="fld"><span class="eyebrow">Carboidrati g</span><input type="number" step="0.1" inputmode="decimal" id="caCa"></label>'+
      '<label class="fld"><span class="eyebrow">Grassi g</span><input type="number" step="0.1" inputmode="decimal" id="caG"></label></div>'+
    '<div class="grid2"><label class="fld"><span class="eyebrow">Una porzione, grammi</span><input type="number" inputmode="numeric" id="caPz" placeholder="es. 300"></label>'+
      '<label class="fld"><span class="eyebrow">Si chiama</span><input type="text" id="caPt" placeholder="1 piatto, 1 vasetto…"></label></div>'+
    '<div class="xs mut" style="margin-top:6px">Dall\'etichetta: la colonna «per 100 g». Per un piatto fatto in casa va bene una stima a porzione: scegli «per porzione» e scrivi quanto pesa. Va sul foglio con gli altri tuoi alimenti.</div>'+
    '<button class="btn pri" style="margin-top:14px" data-a="caok">Salva l\'alimento</button>'+
    '<button class="btn ghost" style="margin-top:8px" data-a="aggtab" data-m="'+CREA.mk+'" data-t="'+(AGG.tab||"cat")+'">Indietro</button>');
}
function creaConferma(){
  var v=function(id){ var e=document.getElementById(id); return e? e.value : ""; };
  var per=document.querySelector("#caPer .pill.on");
  var r=alimentoSalva({n:v("caN"), cat:v("caC"), p:numero(v("caP")), c:numero(v("caCa")), g:numero(v("caG")), porz:numero(v("caPz")), porzTxt:v("caPt"), perPorz:!!(per && per.dataset.sd==="porz")});
  if(typeof r==="string"){ toast(r); return; }
  save(); if(SYNC.on()) doPush(false);
  toast("«"+r.n+"» salvato nei tuoi alimenti");
  if(CREA.testo){ formScrivi(CREA.mk, CREA.testo); return; }
  ALIMF.mk=CREA.mk; formQuanto(r.n);
}

/* ---------- tocchi ---------- */
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a;
  if(a==="aggtab"){ formAggiungi(el.dataset.m, el.dataset.t); return; }
  if(a==="aggapri"){ aggApri(el.dataset.m); return; }
  if(a==="aggpasto"){ formAggiungi(el.dataset.m, AGG.tab); return; }
  if(a==="aggcat"){ AGG.cat=el.dataset.c; var box=document.getElementById("aggRis"); if(box) box.innerHTML=aggRisultati(el.dataset.m); return; }
  if(a==="aggpf"){ var o=_AGGP[+el.dataset.i], mk=el.dataset.m; if(!o) return;
    aggPiatto(mk, o.voci).then(function(){ render(); formPasto(mk); toast("Aggiunto: "+o.k); }); return; }
  if(a==="aggsel"){ aggSeleziona(el.dataset.k, el.dataset.n); formAggiungi(AGG.mk, "comp"); return; }
  if(a==="aggvia"){ delete AGG.piatto[el.dataset.k]; formAggiungi(AGG.mk, "comp"); return; }
  if(a==="aggq"){ var s=AGG.piatto[el.dataset.k]; if(!s) return; var d=+el.dataset.d;
    if(s.gr!=null) s.gr=Math.max(5, s.gr+d*aggPasso(s)); else s.q=Math.max(0.5, (s.q||1)+d*0.5);
    formAggiungi(AGG.mk, "comp"); return; }
  if(a==="aggaltro"){ AGG.scegli=el.dataset.k; var sl=PIATTO.filter(function(p){ return p.k===el.dataset.k; })[0]; AGG.cat=sl? sl.cats[0] : AGG.cat; AGG.q="";
    AGG.tab="cat"; var mk2=el.dataset.m; var h=aggTesta(mk2, "cat")+aggCatalogo(mk2)+'<button class="btn ghost" style="margin-top:14px" data-a="x">Chiudi</button>'; sheet(h); return; }
  if(a==="aggpiatto"){ var mk3=el.dataset.m, voci=PIATTO.map(function(sl){ return aggVoce(AGG.piatto[sl.k]); }).filter(Boolean);
    if(!voci.length) return;
    (async function(){ for(var i=0;i<voci.length;i++) await cibAddVoce(mk3, voci[i]); })().then(function(){ AGG.piatto={}; render(); formPasto(mk3); toast("Piatto aggiunto: "+voci.length+(voci.length===1?" voce":" voci")); });
    return; }
  if(a==="cibpref"){ var on=cibPrefCambia(el.dataset.n); save(); if(SYNC.on()) doPush(false);
    el.textContent=on? "★" : "☆"; el.style.color=on? "var(--amb)" : "var(--mut)"; el.setAttribute("aria-pressed", on); toast(on? "Nei preferiti" : "Tolto dai preferiti"); return; }
  if(a==="alimcrea" && !el.dataset.i){ formCreaAlimento(el.dataset.m, el.dataset.n || AGG.q || "", ""); return; }
  if(a==="caok"){ creaConferma(); return; }
  if(a==="alimtogli"){ if(confirm("Togliere «"+el.dataset.n+"» dai tuoi alimenti?")){ alimentoTogli(el.dataset.n); save(); if(SYNC.on()) doPush(false); AGG.cat="mio"; formAggiungi(AGG.mk, "cat"); } return; }
});
document.addEventListener("input", function(ev){
  var t=ev.target; if(!t || t.id!=="aggq") return;
  AGG.q=t.value; var box=document.getElementById("aggRis"); if(box) box.innerHTML=aggRisultati(AGG.mk);
});
