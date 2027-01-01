/* ============================================================
   MODULO E — CIBO
   La giornata e' fatta di pasti, non di un totale. Ogni pasto e'
   un contenitore di voci; ogni voce e' un alimento del catalogo
   con una quantita', oppure una descrizione a parole in attesa
   che il coach la converta.
   I dati vivono sulla riga benessere del giorno (campo cibJ),
   come passi e ipopnea: nessuna tab nuova sul foglio.
   cibP/cibC/cibG restano come totali derivati, ricalcolati a ogni
   modifica, cosi' il foglio e il briefing leggono numeri semplici.
   ============================================================ */
var BLK     = {p:26, c:58, g:11};
var BLK_TGT = {p:5,  c:6,  g:6};

/* i pasti del Piano_Alimentare, con il loro atteso in grammi.
   Gli spuntini sono facoltativi (fac): conta il totale del giorno, non il numero di pasti
   (Schoenfeld, Aragon, Krieger 2015). Un pasto si puo' segnare come saltato (g.salta). */
var MEALS=[
  {k:"col", n:"Colazione",           p:26, c:70,  g:14},
  {k:"sm",  n:"Spuntino mattina",    p:13, c:35,  g:7, fac:true},
  {k:"pra", n:"Pranzo",              p:39, c:105, g:21},
  {k:"sp",  n:"Spuntino pomeriggio", p:13, c:35,  g:7, fac:true},
  {k:"cen", n:"Cena",                p:39, c:105, g:21},
  {k:"ex",  n:"Fuori pasto",         p:0,  c:0,   g:0}
];
function meal(k){ return MEALS.filter(function(m){ return m.k===k; })[0] || MEALS[5]; }

/* catalogo: un alimento = una porzione di riferimento in grammi di macro */
var CIBI=[
  {cat:"col", n:"Milk Pro High Protein", d:"bottiglia 330ml",   p:35, c:13, g:1},
  {cat:"col", n:"Milk Pro mezza",        d:"165ml",             p:18, c:6,  g:0},
  {cat:"col", n:"Mukky",                 d:"150ml",             p:10, c:5,  g:0},
  {cat:"col", n:"Biscotti Protein G",    d:"6 biscotti (~65g)", p:9,  c:34, g:13},
  {cat:"col", n:"Mandorle",              d:"7 pezzi (~8g)",     p:2,  c:2,  g:4},
  {cat:"col", n:"Avena",                 d:"70g",               p:9,  c:45, g:5},
  {cat:"col", n:"Yogurt greco 0%",       d:"250g",              p:25, c:10, g:0},
  {cat:"prot", n:"Pollo",            d:"petto 150g cotto",   p:33, c:0,  g:4},
  {cat:"prot", n:"Tacchino",         d:"fesa 150g cotta",    p:34, c:0,  g:3},
  {cat:"prot", n:"Pesce bianco",     d:"180g",               p:36, c:0,  g:2},
  {cat:"prot", n:"Salmone",          d:"150g cotto",         p:33, c:0,  g:13},
  {cat:"prot", n:"Tonno naturale",   d:"scatoletta 80g",     p:18, c:0,  g:1},
  {cat:"prot", n:"Tonno grande",     d:"scatoletta 120g",    p:26, c:0,  g:1},
  {cat:"prot", n:"Bresaola",         d:"80g",                p:26, c:0,  g:2},
  {cat:"prot", n:"Uova",             d:"3 grandi",           p:18, c:1,  g:15},
  {cat:"prot", n:"Albume",           d:"200g",               p:22, c:2,  g:0},
  {cat:"prot", n:"Fiocchi di latte", d:"200g",               p:24, c:6,  g:8},
  {cat:"prot", n:"Legumi cotti",     d:"250g",               p:16, c:40, g:3},
  {cat:"prot", n:"Whey isolate",     d:"1 misurino",         p:26, c:2,  g:1},
  {cat:"carb", n:"Riso",     d:"80g a crudo",  p:6,  c:62, g:1},
  {cat:"carb", n:"Pasta",    d:"80g a crudo",  p:10, c:60, g:1},
  {cat:"carb", n:"Patate",   d:"300g",         p:6,  c:60, g:0},
  {cat:"carb", n:"Pane",     d:"100g",         p:9,  c:52, g:1},
  {cat:"carb", n:"Banana",   d:"1 media",      p:1,  c:25, g:0},
  {cat:"carb", n:"Mela o pera", d:"1 media",   p:0,  c:20, g:0},
  {cat:"gras", n:"Olio EVO",     d:"1 cucchiaio", p:0, c:0, g:12},
  {cat:"gras", n:"Frutta secca", d:"20g",         p:4, c:1, g:11},
  {cat:"gras", n:"Avocado",      d:"50g",         p:1, c:1, g:7},
  {cat:"gras", n:"Parmigiano",   d:"20g",         p:7, c:0, g:7},
  {cat:"pia", n:"Pizza",          d:"margherita intera",    p:26, c:116, g:33},
  {cat:"pia", n:"Lasagne",        d:"porzione ristorante",  p:26, c:58,  g:33},
  {cat:"pia", n:"Hamburger e patatine", d:"",               p:26, c:116, g:44},
  {cat:"pia", n:"Cotoletta",      d:"o altro fritto",       p:26, c:29,  g:33},
  {cat:"pia", n:"Risotto",        d:"porzione",             p:6,  c:58,  g:22},
  {cat:"pia", n:"Dolce",          d:"al ristorante",        p:2,  c:58,  g:22},
  {cat:"pia", n:"Primo in mensa", d:"pasta o riso condito", p:10, c:70,  g:14},
  {cat:"pia", n:"Secondo magro",  d:"griglia, in mensa",    p:32, c:0,   g:8},
  {cat:"pia", n:"Contorno",       d:"verdure con olio",     p:2,  c:8,   g:10}
];
var CIB_CAT=[["col","Colazione"],["prot","Proteine"],["carb","Carbo"],["gras","Grassi"],["pia","Piatti"]];

/* ricette = combinazioni di voci del catalogo, smontabili dopo l'inserimento */
var RICETTE=[
  {n:"Colazione Parma",     m:"col", v:[["Milk Pro High Protein",1],["Mandorle",1],["Biscotti Protein G",1]]},
  {n:"Colazione Gallarate", m:"col", v:[["Milk Pro mezza",1],["Mukky",1],["Mandorle",1],["Biscotti Protein G",1]]},
  {n:"Pranzo tipo casa",    m:"pra", v:[["Pesce bianco",1],["Riso",1],["Olio EVO",1]]},
  {n:"Cena tipo casa",      m:"cen", v:[["Tacchino",1],["Patate",1],["Olio EVO",1]]},
  {n:"Mensa Parma",         m:"pra", v:[["Primo in mensa",1],["Secondo magro",1],["Contorno",1]]}
];

/* alimenti e ricette aggiunti dalle patch del coach */
var CIBX=[], CIBR=[];
function cibCat(){ return CIBI.concat(CIBX); }
function cibRic(){ return RICETTE.concat(CIBR, typeof ricetteMie==="function"? ricetteMie() : []); }
function cibFind(n){ return cibCat().filter(function(x){ return x.n===n; })[0]; }

/* ---------- giorno di lavoro ---------- */
var CIB_DAY=0;
function cibDayLabel(n){
  if(!n) return "oggi"; if(n===1) return "ieri";
  var d=new Date(); d.setDate(d.getDate()-n);
  var g=["dom","lun","mar","mer","gio","ven","sab"][d.getDay()];
  return g+" "+("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2);
}
function cibDayPills(mk,cat){
  var h="";
  for(var n=0;n<=6;n++){
    h+='<button class="pill'+(CIB_DAY===n?" on":"")+'" data-a="cibday" data-v="'+n+'" data-m="'+mk+'" data-c="'+cat+'">'+
       (n===0?"Oggi":n===1?"Ieri":cibDayLabel(n))+'</button>';
  }
  return h;
}
function cibDate(){
  if(!CIB_DAY) return today();
  var d=new Date(); d.setDate(d.getDate()-CIB_DAY); return d2s(d);
}

/* ---------- lettura e scrittura della giornata ---------- */
function cibVuoto(){ return {col:[],sm:[],pra:[],sp:[],cen:[],ex:[],salta:[]}; }
function pastoSaltato(g, k){ return (g.salta||[]).indexOf(k)>=0; }
/* segna o toglie "saltato oggi" su un pasto vuoto */
async function cibSalta(k){
  var g=cibDay(); g.salta=g.salta||[];
  var i=g.salta.indexOf(k); if(i>=0) g.salta.splice(i,1); else if(!(g[k]||[]).length) g.salta.push(k);
  return cibSave(g);
}
function cibDay(date){
  var b=benOn(date||cibDate());
  if(!b) return cibVuoto();
  if(b.cibJ){
    try{ return Object.assign(cibVuoto(), JSON.parse(b.cibJ)); }catch(e){}
  }
  var g=cibVuoto();
  if(b.cibL){                                   /* migrazione dalla versione a elenco */
    String(b.cibL).split(";").filter(Boolean).forEach(function(v){
      var a=v.split("|");
      g.ex.push({n:a[0], p:+a[1]||0, c:+a[2]||0, g:+a[3]||0, q:1});
    });
  }
  return g;
}
function cibSomma(items){
  var t={p:0,c:0,g:0,a:0};
  (items||[]).forEach(function(v){ var q=v.q||1; t.p+=(v.p||0)*q; t.c+=(v.c||0)*q; t.g+=(v.g||0)*q; t.a+=(v.a||0)*q; });   /* a = alcol in grammi */
  return t;
}
function cibTot(g){
  var t={p:0,c:0,g:0,a:0};
  MEALS.forEach(function(m){
    var s=cibSomma(g[m.k]); t.p+=s.p; t.c+=s.c; t.g+=s.g; t.a+=s.a;
  });
  return t;
}
/* scrive la giornata nella riga benessere (la crea se manca), senza salvare */
function cibScrivi(g, dt){
  var b=benOn(dt);
  if(!b){
    b={date:dt, w:weekOf(dt), refl:null, resp:false, camm:null, hrv:null, hc:null,
       sonno:null, alc:false, peso:null, rhr:null, stress:null, mente:null,
       passi:null, ipo:null, note:""};
    S.ben.push(b);
  }
  var t=cibTot(g);
  b.cibJ=JSON.stringify(g); b.cibL="";
  b.cibP=Math.round(t.p); b.cibC=Math.round(t.c); b.cibG=Math.round(t.g);
  if(t.a>0 || b.cibA) b.cibA=Math.round(t.a);
  benTouch(dt);
  return b;
}
async function cibSave(g,date){
  var dt=date||cibDate();
  cibScrivi(g, dt);
  var ok=await save();
  if(SYNC.on()) doPush(false);
  if(!ok) toast("NON salvato: apri la rotella ⚙");
  return ok;
}
function cibOn(date){
  var b=benOn(date||cibDate());
  return {p:(b&&b.cibP)||0, c:(b&&b.cibC)||0, g:(b&&b.cibG)||0, a:(b&&b.cibA)||0};
}
function cibBlk(o){ return {p:o.p/BLK.p, c:o.c/BLK.c, g:o.g/BLK.g}; }
function b1(n){ return (Math.round(n*10)/10).toString().replace(".",","); }
function q1(n){ return n===1 ? "" : " \u00d7"+b1(n); }

/* ---------- target, ricalibrato sui dati raccolti ---------- */
function cibTarget(){
  var off=S.cibOff||0;                       /* scostamento in kcal, deciso da te */
  var carbOff=Math.round(off/4);             /* lo assorbono i carboidrati */
  return {p:130, c:350+carbOff, g:70, kcal:2550+off, off:off};
}
function cibProposta(){
  if(typeof weightSlope!=="function") return null;
  var sl=weightSlope();
  if(!sl || !sl.ok) return null;
  /* con abbastanza giornate registrate per intero la proposta parte dal dispendio misurato (scheda Fabbisogno) */
  /* se i dati non tornano (fabReale().plausibile false) decide la sola pendenza, come prima del fabbisogno */
  if(typeof fabReale==="function"){ var fr=fabReale(); if(fr.ok && fr.plausibile) return null; }
  var off=S.cibOff||0;
  if(S.cibOffTs){
    var giorni=(new Date().getTime()-s2d(S.cibOffTs).getTime())/86400000;
    if(giorni<14) return null;               /* una proposta ogni due settimane, non di piu' */
  }
  /* regola del Piano alimentare: si ricalibra solo dopo due letture di fila fuori corridoio */
  var cor=pesoCorridoio(), pr=weightSlope(new Date().setHours(23,59,59,999)-7*86400000);
  if(!pr || !pr.ok) return null;
  if(sl.g<cor[0] && pr.g<cor[0]) return {dir:1,  kcal:off+150, txt:"Pendenza "+sl.g+" g a settimana (una settimana fa "+pr.g+"): sotto il corridoio "+corT(cor)+" per due letture di fila."};
  if(sl.g>cor[1] && pr.g>cor[1]) return {dir:-1, kcal:off-150, txt:"Pendenza "+(sl.g>0?"+":"")+sl.g+" g a settimana (una settimana fa "+(pr.g>0?"+":"")+pr.g+"): sopra il corridoio "+corT(cor)+" per due letture di fila."};
  return null;
}

/* ---------- voci ---------- */
/* ---------- l'alcol della sera, dall'aggiornamento del mattino (5.9.2) ----------
   Il mattino segnava solo «alcol sì/no» e il cibo non lo sapeva: le calorie della
   serata restavano fuori dal diario, dal KPI e dal fabbisogno. Ora il mattino chiede
   quanto e cosa, e lo mette nel fuori pasto della sera prima con i valori del catalogo
   (un bicchiere, una birra piccola o un bicchierino: circa 12 g di alcol, l'unità
   alcolica dell'ISS). Le voci hanno alm:1 e si riscrivono a ogni salvataggio del
   mattino, non si sommano. L'alcol scritto a mano nel cibo non si tocca. */
var ALC_TIPI=[["vino","Vino","bicchiere da 125 ml"],["birra","Birra","bottiglia piccola da 33 cl"],
  ["cocktail","Aperitivo o cocktail","spritz, gin tonic"],["super","Superalcolico","bicchierino: amaro, grappa"]];
function alcSera(dataMattino){ var d=s2d(dataMattino); d.setDate(d.getDate()-1); return d2s(d); }
/* quanto e' gia' segnato per quella sera: dal mattino (per tipo) e a mano (grammi) */
function alcConteggi(dataMattino){
  var g=cibDay(alcSera(dataMattino)), out={manuale:0};
  ALC_TIPI.forEach(function(t){ out[t[0]]=0; });
  MEALS.forEach(function(m){ (g[m.k]||[]).forEach(function(v){
    if(v.alm){ var t=ALC_TIPI.filter(function(x){ return x[1]===v.n; })[0]; if(t) out[t[0]]+=v.q||1; }
    else if(v.a>0) out.manuale+=(v.a||0)*(v.q||1);
  }); });
  out.manuale=Math.round(out.manuale);
  return out;
}
/* riscrive le voci del mattino nella sera prima; true se qualcosa e' cambiato. Non salva:
   salva chi chiama (il modulo del mattino) */
function alcSegna(dataMattino, conteggi){
  var dt=alcSera(dataMattino), g=cibDay(dt), prima=JSON.stringify(g);
  g.ex=(g.ex||[]).filter(function(v){ return !v.alm; });
  ALC_TIPI.forEach(function(t){
    var n=Math.round(+(conteggi && conteggi[t[0]])||0), x=alimTrova(t[1]);
    if(n<=0 || !x) return;
    var v=voceDaCento(x, x.porz); delete v.gr;
    v.d=t[2]+" · dal mattino"; v.q=n; v.alm=1;
    g.ex.push(v);
  });
  if(JSON.stringify(g)===prima) return false;
  cibScrivi(g, dt);
  return true;
}
/* il pezzo del modulo del mattino, sotto «Alcol ieri sera» */
function alcCampo(dataMattino, aperto){
  var c=alcConteggi(dataMattino), h='<div id="bAlcQ" class="alcq'+(aperto? '' : ' hide')+'">';
  if(c.manuale) return h+'<div class="xs mut">Ieri sera hai già '+c.manuale+' g di alcol nel cibo: non lo aggiungo di nuovo.</div></div>';
  h+='<div class="xs mut mb8">Quanto? Va nel fuori pasto di ieri, con le sue calorie. Un bicchiere, una birra piccola o un bicchierino valgono circa 12 g di alcol.</div>';
  ALC_TIPI.forEach(function(t){
    h+='<div class="alcr"><span class="f1"><b class="sm">'+t[1]+'</b> <span class="xs mut">'+t[2]+'</span></span>'+
      '<button class="pill" data-a="alcq" data-k="'+t[0]+'" data-v="-1" aria-label="meno">−</button>'+
      '<b class="alcn" id="alcq_'+t[0]+'">'+c[t[0]]+'</b>'+
      '<button class="pill" data-a="alcq" data-k="'+t[0]+'" data-v="1" aria-label="più">+</button></div>';
  });
  return h+'</div>';
}
/* le quantita' scelte nel modulo; null se il modulo non le mostra */
function alcDalModulo(si){
  if(typeof document==="undefined" || !document.getElementById("alcq_vino")) return null;
  var out={};
  ALC_TIPI.forEach(function(t){ var e=document.getElementById("alcq_"+t[0]); out[t[0]]= si && e? (+e.textContent||0) : 0; });
  return out;
}

/* ---------- condimento dimenticato (5.9.2) ----------
   Nei piatti pronti del catalogo il condimento c'e'; nei pasti scritti per ingredienti
   (pasta, carne, pesce, verdure) l'olio di cottura e il sugo restano fuori se non li
   segni. Sui dati veri era circa un pranzo o una cena su quattro. Sotto il pasto: un
   tocco per aggiungere 1 o 2 cucchiai d'olio (10 g l'uno, la porzione del catalogo),
   oppure «va bene così» (cond, nella giornata). Mai un blocco. */
var CIB_BASE=/\b(pasta|riso|pastina|cous ?cous|farro|orzo|quinoa|gnocchi|polenta|pollo|cosce|tacchino|manzo|vitello|maiale|fettina|filetto|bistecca|lonza|salmone|merluzzo|nasello|orata|branzino|spigola|platessa|sogliola|pesce|gamberi|calamari|seppie|polpo|uova|uovo|verdur\w*|zucchin\w*|melanzan\w*|peperon\w*|spinaci|bietol\w*|broccol\w*|cavol\w*|fagiolin\w*|insalata|lattuga|rucola|carot\w*|patate|ceci|lenticch\w*|fagiol\w*|piselli|legumi)\b/;
var CIB_PIATTO=/\b(con|al|allo|alla|alle|ai|agli|in)\b|brodo|fritt|impanat|cotolett|forno|arrost|zuppa|minestr|vellutat|risott|lasagn|gratin|gateau|sformat|polpett|spezzatin|stufat|frittat|parmigian|\bsod[oie]\b|lessat|bollit|\bpure|mensa|ristorante|pizza|panin|piadin|kebab|sushi|poke|hamburger|nugget|stinco/;
var CIB_CONDITO=/\b(olio|burro|sugo|sughi|pesto|ragu|maionese|condimento|salsa|panna|besciamella|margarina|strutto|lardo|pancetta|guanciale)\b/;
var CIB_OLIO="Olio extravergine d'oliva";
function cibVoceDaCondire(v){
  if(!v || v.w || v.bc || v.alm || /\u00b7/.test(v.n||"")) return false;   /* stime, prodotti col codice, alcol */
  var x=alimTrova(v.n); if(x && (x.cat==="pia" || x.cat==="bev")) return false;  /* piatti pronti: condimento compreso */
  var n=alimNorma(v.n);
  return CIB_BASE.test(n) && !CIB_PIATTO.test(n);
}
function cibCondManca(g, mk){
  if(mk!=="pra" && mk!=="cen") return false;
  var it=g[mk]||[]; if(!it.length || (g.cond||[]).indexOf(mk)>=0) return false;
  if(it.some(function(v){ return CIB_CONDITO.test(alimNorma(v.n)); })) return false;
  return it.some(cibVoceDaCondire);
}
function cibCondRiga(mk, foglio){
  var f=foglio? ' data-f="1"' : '';
  return '<div class="cond mt8"><div class="xs"><b>'+esc(meal(mk).n)+'</b>: niente olio né sugo segnati. Se c\'erano, aggiungili: contano.</div>'+
    '<div class="pills mt4"><button class="pill" data-a="cibcond" data-m="'+mk+'" data-v="1"'+f+'>+ 1 cucchiaio d\'olio</button>'+
    '<button class="pill" data-a="cibcond" data-m="'+mk+'" data-v="2"'+f+'>+ 2</button>'+
    '<button class="pill" data-a="cibcond" data-m="'+mk+'" data-v="0"'+f+'>Va bene così</button></div></div>';
}
async function cibCondimento(mk, n){
  var g=cibDay();
  if(!n){ g.cond=g.cond||[]; if(g.cond.indexOf(mk)<0) g.cond.push(mk); return cibSave(g); }
  var x=alimTrova(CIB_OLIO); if(!x) return false;
  var v=voceDaCento(x, 10*n); v.d=(n===1? "1 cucchiaio" : n+" cucchiai")+" · "+v.d;
  (g[mk]||(g[mk]=[])).push(cibNuova(v));
  return cibSave(g);
}

/* ora della voce (hh:mm), solo per le voci aggiunte oggi: l'ultimo pasto pieno
   prima della seduta (regola 52) si legge da qui invece di riscriverlo */
function cibOraOra(){ var d=new Date(); return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2); }
function cibNuova(v){ if(cibDate()===today() && !v.t) v.t=cibOraOra(); return v; }
async function cibAdd(mk, nome, qta){
  var g=cibDay(), x=cibFind(nome);
  if(!x) return false;
  var lst=g[mk]||(g[mk]=[]);
  var gia=lst.filter(function(v){ return v.n===nome && !v.w; })[0];
  if(gia) gia.q=(gia.q||1)+(qta||1);
  else lst.push(cibNuova({n:x.n, d:x.d, p:x.p, c:x.c, g:x.g, q:qta||1}));
  return cibSave(g);
}
async function cibAddRic(mk, nome){
  var r=cibRic().filter(function(x){ return x.n===nome; })[0];
  if(!r) return false;
  var g=cibDay(), lst=g[mk]||(g[mk]=[]);
  /* ricetta tua: le voci con i loro valori, cosi' come le avevi salvate */
  if(r.voci){ r.voci.forEach(function(v){ var c=JSON.parse(JSON.stringify(v)); delete c.t; lst.push(cibNuova(c)); }); return cibSave(g); }
  r.v.forEach(function(pair){
    var x=cibFind(pair[0]); if(!x) return;
    var gia=lst.filter(function(v){ return v.n===x.n && !v.w; })[0];
    if(gia) gia.q=(gia.q||1)+pair[1];
    else lst.push(cibNuova({n:x.n, d:x.d, p:x.p, c:x.c, g:x.g, q:pair[1]}));
  });
  return cibSave(g);
}
/* Voce descritta a parole. Vale una stima provvisoria finche' il coach non la
   converte: quanto manca a chiudere quel pasto, che e' il caso piu' probabile
   quando descrivi il piatto principale. Resta marcata come provvisoria. */
/* La stima provvisoria parte dal pasto tipo moltiplicato per la porzione che
   scegli (piccola, normale, abbondante): prevedibile, e vicina al vero per il
   piatto principale. Fuori pasto si usa lo spuntino come riferimento. */
var PORZ=[["Piccola",0.5],["Normale",1],["Abbondante",1.4]];
async function cibAddLibero(mk, testo, fatt){
  if(!testo) return false;
  var g=cibDay(), m=meal(mk), f=fatt||1;
  var base = m.p ? m : meal("sm");
  /* il secondo piatto dello stesso pasto non vale un pasto intero:
     la stima provvisoria e' quanto manca a chiudere il pasto, con un minimo del 15% */
  var gia = cibSomma(g[mk]||[]);
  var st={p:Math.round(Math.max(base.p*0.15, base.p-gia.p)*f),
          c:Math.round(Math.max(base.c*0.15, base.c-gia.c)*f),
          g:Math.round(Math.max(base.g*0.15, base.g-gia.g)*f)};
  (g[mk]||(g[mk]=[])).push(cibNuova({n:testo, p:st.p, c:st.c, g:st.g, q:1, w:1}));
  return cibSave(g);
}
/* una voce gia' nota (dal tuo storico o dal catalogo), con i suoi valori */
async function cibAddVoce(mk, v){
  var g=cibDay(), lst=g[mk]||(g[mk]=[]);
  var gia=lst.filter(function(x){ return !x.w && x.n===v.n && x.p===v.p && x.c===v.c && x.g===v.g; })[0];
  if(gia) gia.q=(gia.q||1)+(v.q||1);
  else { var nv={n:v.n, d:v.d||"", p:v.p, c:v.c, g:v.g, q:v.q||1};
    if(v.bc) nv.bc=v.bc;      /* bc: prodotto letto col codice a barre */
    if(v.a) nv.a=v.a;         /* a: alcol in grammi */
    if(v.gr) nv.gr=v.gr;      /* gr: grammi di una voce pesata */
    lst.push(cibNuova(nv)); }
  return cibSave(g);
}
function cibIeri(){ var d=s2d(cibDate()); d.setDate(d.getDate()-1); return d2s(d); }
/* «come l'ultima volta»: il giorno piu' recente (fino a 14 giorni prima) in cui quel pasto c'era */
function cibUltimo(mk){
  var d=s2d(cibDate());
  for(var n=1;n<=14;n++){ d.setDate(d.getDate()-1); var ds=d2s(d), it=cibDay(ds)[mk]||[];
    if(it.length) return {date:ds, n:n, voci:it}; }
  return null;
}
async function cibRipeti(mk){
  var u=cibUltimo(mk); if(!u) return false;
  var g=cibDay(), lst=g[mk]||(g[mk]=[]);
  u.voci.forEach(function(v){ var c=JSON.parse(JSON.stringify(v)); delete c.t; lst.push(cibNuova(c)); });
  return cibSave(g);
}
/* ---------- ricette tue: un pasto che ripeti, salvato con i suoi valori ---------- */
function ricetteMie(){ return Array.isArray(S.ricette)? S.ricette : []; }
function ricettaSalva(mk, nome){
  nome=String(nome||"").trim(); var it=(cibDay()[mk]||[]).filter(function(v){ return !v.w; });
  if(!nome || it.length<1) return false;
  var voci=it.map(function(v){ var c=JSON.parse(JSON.stringify(v)); delete c.t; return c; });
  S.ricette=ricetteMie().filter(function(r){ return r.n.toLowerCase()!==nome.toLowerCase(); });
  S.ricette.push({n:nome, m:mk, voci:voci, mia:1});
  cfgTocca("ricette"); return true;
}
function ricettaTogli(nome){ S.ricette=ricetteMie().filter(function(r){ return r.n!==nome; }); cfgTocca("ricette"); }
/* il pasto che di solito registri a quest'ora */
function cibPastoOra(g){
  var h=new Date().getHours()+new Date().getMinutes()/60;
  if(CIB_DAY){ g=g||cibDay(); var vuoto=["col","pra","cen"].filter(function(k){ return !(g[k]||[]).length && !pastoSaltato(g,k); })[0]; return vuoto||"ex"; }
  return h<10.5? "col" : h<12? "sm" : h<15.5? "pra" : h<19? "sp" : "cen";
}
/* ora dell'ultimo pasto pieno prima di un'ora data (hh:mm), dal diario del cibo */
function cibOraPasto(date, prima){
  var g=cibDay(date), lim=hm(prima||"23:59"), best=null;
  ["col","pra","cen"].forEach(function(k){
    var it=g[k]||[], kc=kcalDi(cibSomma(it)); if(kc<300) return;      /* pieno: almeno 300 kcal */
    it.forEach(function(v){ if(v.t && hm(v.t)<=lim && (!best || hm(v.t)>hm(best))) best=v.t; });
  });
  return best;
}
/* cosa mangi davvero: le voci delle ultime 4 settimane, con i valori gia'
   convertiti. Prima quelle usate in questo pasto, poi le piu' frequenti. */
function cibStorico(mk){
  var now=new Date().setHours(23,59,59,999), map={}, cur=cibDate();
  S.ben.forEach(function(b){
    if(!b.cibJ || b.date===cur || !dataOk(b.date)) return;
    var t=s2d(b.date).getTime(), dd=(now-t)/86400000; if(dd<0||dd>28) return;
    var g; try{ g=JSON.parse(b.cibJ); }catch(e){ return; }
    MEALS.forEach(function(m){ (g[m.k]||[]).forEach(function(v){
      if(v.w || !v.n) return;
      var k=v.n+"|"+v.p+"|"+v.c+"|"+v.g;
      var o=map[k]||(map[k]={n:v.n, d:v.d||"", p:+v.p||0, c:+v.c||0, g:+v.g||0, cnt:0, same:0, last:0});
      if(v.a) o.a=+v.a; if(v.gr) o.gr=+v.gr; if(v.bc) o.bc=v.bc;
      o.cnt++; if(m.k===mk) o.same++; if(t>o.last) o.last=t;
    }); });
  });
  return Object.keys(map).map(function(k){ return map[k]; })
    .sort(function(a,b){ return (b.same-a.same)||(b.cnt-a.cnt)||(b.last-a.last); });
}
function cibVoceBtn(v, mk, i, src){
  return '<button class="item" data-a="cibrec" data-m="'+mk+'" data-i="'+i+'" data-s="'+src+'">'+
    '<div class="t"><b>'+esc(v.n)+'</b><span class="xs mut">'+esc(v.d||"")+'</span></div>'+
    '<div class="xs" style="font-weight:700;color:var(--glow);white-space:nowrap">'+macTxt(v)+'</div></button>';
}
var _CIBR=[], _CIBS=[];
async function cibDel(mk, i){ var g=cibDay(); (g[mk]||[]).splice(i,1); return cibSave(g); }
async function cibQ(mk, i, d){
  var g=cibDay(), v=(g[mk]||[])[i]; if(!v) return false;
  v.q=Math.round(((v.q||1)+d)*2)/2;
  if(v.q<=0) g[mk].splice(i,1);
  return cibSave(g);
}
async function cibReset(){
  var b=benOn(cibDate()); if(!b) return true;
  b.cibJ=""; b.cibL=""; b.cibP=0; b.cibC=0; b.cibG=0;
  benTouch(b.date);
  var ok=await save(); if(SYNC.on()) doPush(false);
  return ok;
}
/* voci ancora da convertire, per il briefing */
function cibDaStimare(giorni){
  var out=[], lim=giorni||14, now=new Date().setHours(23,59,59,999);
  S.ben.forEach(function(b){
    if(!b.cibJ) return;
    var dd=(now-s2d(b.date).getTime())/86400000;
    if(dd<0||dd>lim) return;
    var g=cibDay(b.date);
    MEALS.forEach(function(m){
      (g[m.k]||[]).forEach(function(v){ if(v.w) out.push({date:b.date, m:m.n, n:v.n}); });
    });
  });
  return out;
}
/* il coach converte una voce libera: stessa descrizione, stessi valori */
function cibRisolvi(nome, p, c, gg){
  var n=0, key=String(nome).toLowerCase().trim();
  S.ben.forEach(function(b){
    if(!b.cibJ) return;
    var g=cibDay(b.date), tocc=false;
    MEALS.forEach(function(m){
      (g[m.k]||[]).forEach(function(v){
        if(v.w && String(v.n).toLowerCase().trim()===key){
          v.p=p; v.c=c; v.g=gg; delete v.w; tocc=true; n++;
        }
      });
    });
    if(tocc){
      var t=cibTot(g);
      b.cibJ=JSON.stringify(g);
      b.cibP=Math.round(t.p); b.cibC=Math.round(t.c); b.cibG=Math.round(t.g);
      benTouch(b.date);
    }
  });
  return n;
}

/* Il residuo va detto con i numeri. La versione a parole aveva tre soli
   gradini e restava ferma su "due + due + due" per mezza giornata: sembrava
   che aggiungere un pasto non cambiasse niente. */
function cibHint(r, g){
  g = g || cibVuoto();
  var resto=[], oltre=[];
  if(r.p>=0.3) resto.push(b1(r.p)+"P"); else if(r.p<=-0.5) oltre.push("P +"+b1(-r.p));
  if(r.c>=0.3) resto.push(b1(r.c)+"C"); else if(r.c<=-0.5) oltre.push("C +"+b1(-r.c));
  if(r.g>=0.3) resto.push(b1(r.g)+"G"); else if(r.g<=-0.5) oltre.push("G +"+b1(-r.g));

  var main = resto.length ? "Restano "+resto.join(" \u00b7 ") : "Giornata chiusa.";
  if(resto.length && typeof cibUnita==="function" && cibUnita()==="kcal"){
    var gr={p:Math.max(0,r.p)*BLK.p, c:Math.max(0,r.c)*BLK.c, g:Math.max(0,r.g)*BLK.g};
    main="Restano circa "+kfmt(Math.round((4*gr.p+4*gr.c+9*gr.g)/10)*10)+" kcal \u00b7 "+[["P",gr.p],["C",gr.c],["G",gr.g]].filter(function(x){ return x[1]>=5; })
      .map(function(x){ return Math.round(x[1])+" g "+x[0]; }).join(" \u00b7 ");
  }
  var vuoti = MEALS.filter(function(m){ return m.k!=="ex" && m.p && !m.fac && !(g[m.k]||[]).length && !pastoSaltato(g, m.k); });
  var senzaSpuntini = MEALS.filter(function(m){ return m.fac && !(g[m.k]||[]).length; }).length===2;
  var sub = "";
  if(resto.length && vuoti.length){
    var nomi = vuoti.map(function(m){ return m.n.toLowerCase(); });
    sub = "Devi ancora registrare " + (nomi.length>1
      ? nomi.slice(0,-1).join(", ")+" e "+nomi[nomi.length-1]
      : nomi[0]) + ".";
  } else if(resto.length){
    sub = "I pasti principali sono registrati: quello che manca va aggiunto a un pasto o come fuori pasto.";
  }
  if(r.p>=0.5 && senzaSpuntini && !(g.cen||[]).length)
    sub = (sub?sub+" ":"") + "Se oggi salti gli spuntini, non spostare tutto a cena: una cena più grande peggiora il reflusso. Basta anche uno spuntino proteico piccolo (yogurt greco, latte proteico).";
  if(oltre.length){
    sub = (sub?sub+" ":"") + "Sopra il target: " + oltre.join(", ") +
      (r.g<=-1.5 ? ". Grassi alti, occhio al reflusso stanotte." : ".");
  }
  return {main:main, sub:sub};
}
/* giornata registrata per intero: colazione, pranzo e cena fatti o segnati come saltati,
   nessuna voce stimata, almeno 1200 kcal (sotto e' quasi sempre un pasto dimenticato).
   E' la stessa regola del fabbisogno: KPI calorie e dispendio contano le stesse giornate. */
function giornataCompleta(b){
  if(!b || !(b.cibJ||b.cibL) || !dataOk(b.date)) return false;
  if(cibStimato(b.date)) return false;
  var d=cibDay(b.date);
  if(!["col","pra","cen"].every(function(k){ return (d[k]||[]).length || pastoSaltato(d, k); })) return false;
  return kcalGiorno(b)>=1200;
}
/* media degli ultimi 7 giorni chiusi. Prima contava ogni giorno con almeno un pasto,
   compreso oggi a meta': la media scendeva da sola ogni pomeriggio e un pranzo dimenticato
   valeva come un giorno di dieta. Ora entrano solo le giornate complete; oggi entra quando
   e' completa, e finche' non lo e' i 7 giorni finiscono ieri. Le giornate con una voce
   ancora stimata restano fuori: la stima provvisoria vale «quanto manca a chiudere il pasto»,
   quindi porterebbe la media sul target da sola. */
function cibWeek(){
  var inizio=giornataCompleta(benOn(today()))? 0 : 1;
  var n=0, st=0, inc=0, s={p:0,c:0,g:0,k:0};
  S.ben.forEach(function(b){
    if(!(b.cibP||b.cibC||b.cibG) || !dataOk(b.date)) return;
    var d=giorniDa(b.date);
    if(d<0 || d>inizio+6) return;
    if(cibStimato(b.date)){ st++; return; }
    if(d<inizio) return;                       /* oggi, ancora aperto */
    if(!giornataCompleta(b)){ inc++; return; }
    n++; s.p+=b.cibP||0; s.c+=b.cibC||0; s.g+=b.cibG||0; s.k+=kcalGiorno(b);
  });
  if(!n) return (st||inc)? {n:0, stime:st, incomplete:inc, oggi:!inizio, p:0, c:0, g:0, kcal:0} : null;
  return {n:n, stime:st, incomplete:inc, oggi:!inizio, p:s.p/n/BLK.p, c:s.c/n/BLK.c, g:s.g/n/BLK.g, kcal:Math.round(s.k/n)};
}

/* ============================================================
   INTERFACCIA
   ============================================================ */
function cibBarra(lab, val, tgt, intero){
  var pct=Math.max(0,Math.min(100, val/tgt*100));
  var over=val>tgt*1.15;
  var col= over ? "var(--amb)" : val>=tgt*0.9 ? "var(--ok)" : "var(--glow)";
  var f=function(n){ return intero? kfmt(n) : b1(n); };
  return '<div class="mrow"><span class="mlab">'+lab+'</span>'+
    '<span class="mbar"><i style="width:'+pct+'%;background:'+col+'"></i></span>'+
    '<span class="mval"'+(over?' style="color:var(--amb)"':'')+'>'+f(val)+'</span>'+
    '<span class="mtgt">/'+f(tgt)+'</span></div>';
}

function cardCibo(){
  var g=cibDay(), tot=cibTot(g), b=cibBlk(tot), tg=cibTarget();
  var tb={p:tg.p/BLK.p, c:tg.c/BLK.c, g:tg.g/BLK.g};
  var r={p:tb.p-b.p, c:tb.c-b.c, g:tb.g-b.g};
  var vuoto=!(tot.p||tot.c||tot.g);

  var kc=cibUnita()==="kcal", mang=Math.round(kcalDi(tot));
  var h='<div class="card"><div class="between">'+
    '<div class="eyebrow">Cibo \u00b7 '+cibDayLabel(CIB_DAY)+'</div>'+
    '<button class="lnk xs" data-a="cibunita">'+(kc? "mostra in blocchi" : "mostra in calorie")+'</button></div>';
  h+='<div class="between" style="margin-top:6px;align-items:baseline"><div><span class="num" style="font-size:28px">'+kfmt(mang)+'</span> <span class="sm mut">di '+kfmt(tg.kcal)+' kcal'+
    (tg.off?' <span class="c-att">('+(tg.off>0?"+":"")+tg.off+')</span>':'')+'</span></div>'+
    '<div class="xs mut">'+(mang<tg.kcal? 'mancano '+kfmt(tg.kcal-mang) : 'oltre di '+kfmt(mang-tg.kcal))+'</div></div>';

  if(SYNC.on() && benDaInviare(cibDate()))
    h+='<div class="xs mt4 c-att">Salvato sul telefono, non ancora sul foglio: lo invio appena c\'\u00e8 rete.</div>';
  h+= kc ? '<div class="macro">'+cibBarra("P g",Math.round(tot.p),tg.p,true)+cibBarra("C g",Math.round(tot.c),tg.c,true)+cibBarra("G g",Math.round(tot.g),tg.g,true)+'</div>'
         : '<div class="macro">'+cibBarra("P",b.p,tb.p)+cibBarra("C",b.c,tb.c)+cibBarra("G",b.g,tb.g)+'</div>';
  if(tot.a>0) h+='<div class="xs mut mt4">Alcol: '+Math.round(tot.a)+' g, '+Math.round(tot.a*7)+' kcal già contate nel totale.</div>';

  /* la striscia dei pasti: la giornata letta come sequenza */
  h+='<div class="rail">';
  MEALS.forEach(function(m){
    var it=g[m.k]||[], t=cibSomma(it), pieno=!!it.length;
    var att=m.p+m.c+m.g, fat=t.p+t.c+t.g;
    var salt=!pieno && pastoSaltato(g, m.k);
    var stato = !pieno ? (salt? " salt" : "") : (att && fat>att*1.25 ? " over" : " done");
    var attesa = it.some(function(v){ return v.w; });
    h+='<button class="meal'+stato+'" data-a="pasto" data-m="'+m.k+'">'+
       '<span class="mdot"></span>'+
       '<span class="mname">'+m.n+(attesa?' <b class="pend">?</b>':'')+'</span>'+
       '<span class="mmac">'+(pieno? macTxt(t) : (m.k==="ex"?'\u2013': salt? 'saltato' : m.fac? 'facoltativo' : 'da fare'))+'</span>'+
       '</button>';
  });
  h+='</div>';
  ["pra","cen"].forEach(function(k){ if(cibCondManca(g, k)) h+=cibCondRiga(k, false); });
  var mkOra=cibPastoOra(g);
  /* 5.10: in Oggi il solo pulsante pieno e' «Inizia» della seduta */
  h+='<div class="grid2 mt12"><button class="btn sm" data-a="aggapri" data-m="'+mkOra+'">＋ Aggiungi a '+esc(meal(mkOra).n.toLowerCase())+'</button>'+
    '<button class="btn sm" data-a="alimscrivi" data-m="'+mkOra+'">Scrivi</button></div>';

  var hint=cibHint(r,g);
  h+='<div class="sm" style="margin-top:12px;font-weight:700;color:'+
     ((r.p<=0.4&&r.c<=0.4&&r.g<=0.4)?"var(--ok)":"var(--bone)")+'">'+esc(hint.main)+'</div>';
  if(hint.sub) h+='<div class="xs mut mt4">'+esc(hint.sub)+'</div>';

  var w=cibWeek();
  if(w && w.n) h+='<div class="xs mut mt8">Media degli ultimi 7 giorni '+(w.oggi? 'con oggi' : 'fino a ieri')+': '+(kc? kfmt(w.kcal)+' kcal \u00b7 '+Math.round(w.p*BLK.p)+' g di proteine' : b1(w.p)+'P \u00b7 '+b1(w.c)+'C \u00b7 '+b1(w.g)+'G')+' su '+
    w.n+' giornat'+(w.n>1?"e":"a")+' complet'+(w.n>1?"e":"a")+(w.n<4?'. Troppo poche per fidarsi.':'. Il target \u00e8 settimanale.')+'</div>';
  if(w && w.incomplete) h+='<div class="xs mut mt4">'+w.incomplete+' giornat'+(w.incomplete>1?"e":"a")+' incomplet'+(w.incomplete>1?"e":"a")+' (manca un pasto principale o sono meno di 1200 kcal): fuori dalla media. Se un pasto l\'hai saltato, segnalo come saltato.</div>';
  if(w && w.stime) h+='<div class="xs mt4 c-att">'+w.stime+' giornat'+(w.stime>1?"e":"a")+' con voci ancora stimate: fuori dalla media finch\u00e9 non sono convertite.</div>';
  if(typeof fabRiga==="function") h+=fabRiga();

  var pr=cibProposta();
  if(pr) h+='<div class="prop"><div class="sm b6">'+esc(pr.txt)+'</div>'+
    '<div class="xs mut" style="margin:4px 0 9px">Proposta: '+(pr.dir>0?"+":"")+'150 kcal, assorbite dai carboidrati.</div>'+
    '<div class="grid2"><button class="btn sm" data-a="cibcal" data-v="'+pr.kcal+'">Adegua</button>'+
    '<button class="btn sm ghost" data-a="cibcal" data-v="'+(S.cibOff||0)+'">Lascia com\'\u00e8</button></div></div>';

  if(!vuoto) h+='<button class="btn sm ghost" style="width:100%;margin-top:9px" data-a="cibz">Azzera '+cibDayLabel(CIB_DAY)+'</button>';
  h+='</div>';
  return h;
}

function formPasto(mk, cat){
  /* una categoria chiesta (vecchi pulsanti «Tabella a grammi» e «Porzioni del coach»): va nel catalogo */
  if(cat && typeof formAggiungi==="function"){ formAggiungi(mk, "cat", cat==="alim"? null : (ALIM[cat]? cat : "coach")); return; }
  var m=meal(mk), g=cibDay(), it=g[mk]||[], t=cibSomma(it);

  var h='<div class="between"><div><div class="eyebrow">'+esc(cibDate())+'</div>'+
    '<h2 style="margin:3px 0 0;font-size:17px">'+esc(m.n)+'</h2></div>'+
    '<div class="ta-r"><div class="num" style="font-size:15px">'+macTxt(t)+'</div>'+
    (m.p? '<div class="xs mut">atteso '+macTxt(m)+'</div>':'')+
    '</div></div>';

  h+='<div class="daysw">'+cibDayPills(mk,cat)+'</div>';

  /* 1 · cosa c'e' gia' */
  if(it.length){
    h+='<div class="card" style="padding:2px 12px;margin:10px 0">';
    it.forEach(function(v,i){
      var q=v.q||1;
      h+='<div class="vrow'+(v.w?" attesa":"")+'">'+
         '<div class="vtxt"><b>'+esc(v.n)+q1(q)+'</b>'+
         (v.w? '<span class="xs c-att">stima provvisoria, in attesa</span>'
             : '<span class="xs mut">'+esc(v.d||"")+(v.d?' · ':'')+macTxt(v, q)+(v.t?' · '+esc(v.t):'')+'</span>')+
         '</div>'+
         '<div class="vq"><button data-a="cibq" data-m="'+mk+'" data-i="'+i+'" data-d="-0.5" aria-label="meno">−</button>'+
         '<button data-a="cibq" data-m="'+mk+'" data-i="'+i+'" data-d="0.5" aria-label="più">+</button>'+
         '<button class="vx" data-a="cibdel" data-m="'+mk+'" data-i="'+i+'" aria-label="togli">✕</button></div></div>';
    });
    h+='</div>';
    if(cibCondManca(g, mk)) h+=cibCondRiga(mk, true);
    var pq=cibProtPasto(mk, t);
    if(pq){
      h+='<div class="xs" style="margin:-4px 0 6px;color:var(--amb)">'+esc(pq)+'</div>';
      var sp=cibSpuntinoProteico(mk);
      if(sp) h+='<button class="btn sm" style="width:100%;margin-bottom:10px;text-align:left" data-a="cibprot" data-m="'+mk+'" data-t="'+sp.k+'">＋ '+esc(sp.v.n)+' <span class="xs mut">('+Math.round(sp.v.p*(sp.v.q||1))+' g di proteine) allo '+esc(meal(sp.k).n.toLowerCase())+'</span></button>';
      else if(mk==="cen") h+='<div class="xs mut" style="margin:-2px 0 10px">Dopo cena niente spuntino (reflusso): recuperale domani a colazione.</div>';
    }
    if(it.filter(function(v){ return !v.w; }).length>=2 && mk!=="ex")
      h+='<button class="btn sm ghost" style="width:100%;margin-bottom:10px" data-a="ricsalva" data-m="'+mk+'">Salva questo pasto come ricetta</button>';
  } else {
    var sal=pastoSaltato(g, mk);
    h+='<div class="card flat" style="margin:10px 0;text-align:center;padding:14px"><div class="sm mut">'+(sal? 'Segnato come saltato.' : 'Niente registrato per questo pasto.')+'</div>'+
      (mk!=="ex"? '<button class="btn sm ghost mt8" data-a="cibsalta" data-m="'+mk+'">'+(sal? 'Togli «saltato»' : (m.fac? 'Oggi non lo faccio' : 'L\'ho saltato'))+'</button>' : '')+'</div>';
  }

  /* 2 · aggiungere: un foglio solo, organizzato (30-aggiungi.js), e le due scorciatoie */
  var ul=cibUltimo(mk);
  h+='<button class="btn pri mb8" data-a="aggapri" data-m="'+mk+'">＋ Aggiungi: frequenti, componi, catalogo</button>';
  if(ul) h+='<button class="btn" style="margin-bottom:8px;text-align:left" data-a="cibrip" data-m="'+mk+'"><b>Come '+(ul.n===1?'ieri':cibDayLabel(CIB_DAY+ul.n))+'</b> <span class="xs mut">'+
      esc(ul.voci.map(function(v){ return v.n; }).join(", ").slice(0,60))+' · '+macTxt(cibSomma(ul.voci))+'</span></button>';
  h+='<div class="grid2"><button class="btn" data-a="alimscrivi" data-m="'+mk+'">Scrivi</button><button class="btn" data-a="scan" data-m="'+mk+'">'+
     '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8"/></svg>Codice a barre</button></div>';
  h+='<button class="btn ghost mt16" data-a="x">Chiudi</button>';
  sheet(h);
}
/* proteine del pasto: ~0,4 g/kg a pasto principale (Schoenfeld e Aragon 2018). Solo un avviso, solo sotto 0,25 g/kg */
var PROT_PASTO=0.4;
function cibProtPasto(mk, t){
  var m=meal(mk); if(m.fac || mk==="ex") return "";
  var pe=(typeof ultimoPeso==="function" && ultimoPeso()) || 0; if(!pe) return "";
  var obi=Math.round(pe*PROT_PASTO);
  if(t.p >= pe*0.25 || kcalDi(t)<250) return "";
  return "Proteine del pasto "+Math.round(t.p)+" g: per la crescita conviene arrivare a circa "+obi+" g (0,4 g/kg a pasto). Basta uno yogurt greco o un latte proteico.";
}
/* lo spuntino proteico giusto, fra quelli che usi gia': dopo colazione quello della mattina,
   dopo pranzo quello del pomeriggio; dopo cena niente (reflusso). Solo se lo spuntino e' ancora vuoto. */
var _CIBP=null;
function cibSpuntinoProteico(mk){
  var k = mk==="col"? "sm" : mk==="pra"? "sp" : null; _CIBP=null;
  if(!k || cibDate()!==today()) return null;
  var g=cibDay(); if((g[k]||[]).length || pastoSaltato(g, k)) return null;
  var denso=function(v){ var kc=kcalDi(v); return v.p>=12 && kc>0 && 4*v.p/kc>=0.35 && v.g<=12; };
  var mie=cibStorico("sm").concat(cibStorico("sp")).filter(function(v){ return !v.a && denso(v); })
    .sort(function(a,b){ return (b.cnt-a.cnt) || (b.p-a.p); });
  var v=mie[0];
  if(!v){ var x=["Yogurt greco 0%","Milk Pro High Protein","Fiocchi di latte","Whey isolate"].map(cibFind).filter(Boolean)[0];
    if(x) v={n:x.n, d:x.d, p:x.p, c:x.c, g:x.g, q:1}; }
  if(!v) return null;
  _CIBP={k:k, v:v};
  return _CIBP;
}
/* nome per la ricetta tua */
function formRicetta(mk){
  var it=(cibDay()[mk]||[]).filter(function(v){ return !v.w; });
  sheet('<div class="eyebrow">'+esc(meal(mk).n)+'</div><h2 style="margin:3px 0 10px;font-size:17px">Salva come ricetta</h2>'+
    '<div class="sm mut">'+esc(it.map(function(v){ return v.n+q1(v.q||1); }).join(", "))+' · '+macTxt(cibSomma(it))+'</div>'+
    '<label class="fld"><span class="eyebrow">Nome</span><input type="text" id="ricNome" maxlength="40" placeholder="Es. Pranzo in ufficio"></label>'+
    '<div class="xs mut">La ritrovi in cima al pasto, si aggiunge con un tocco con gli stessi valori. Va sul foglio con le impostazioni.</div>'+
    '<button class="btn pri mt16" data-a="ricok" data-m="'+mk+'">Salva</button>'+
    '<button class="btn ghost mt8" data-a="pasto" data-m="'+mk+'">Indietro</button>');
  setTimeout(function(){ var t=document.getElementById("ricNome"); if(t) t.focus(); }, 60);
}
