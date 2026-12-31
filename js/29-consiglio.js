/* ============================================================
   CONSIGLIO DEL GIORNO (proposta 36, approvata il 24/11/2026)
   Ogni mattina, dopo il benessere, Oggi mostra UN consiglio:
   cosa fare oggi, la tecnica per riuscirci, il dato che lo fa
   scattare e la fonte. Regole fisse, niente testo generato:
   - senza il mattino compilato non c'e' consiglio;
   - prima i segnali di stamattina, nell'ordine di CONS_OGGI;
   - poi i KPI in rosso, poi in giallo, nell'ordine della regola 68
     (cibo, recupero, abitudini, allenamento), a rotazione per giorno;
   - tutto in verde: un consiglio per tenere l'area piu' debole.
   Mai sul dolore notturno (regola 19: medico). Sul bruciore di stomaco si cerca la causa
   escludendo quelle gia' a posto (4.16).
   La risposta (Fatto / Non oggi) va nella colonna cons di App_Benessere.
   5.11 (richiesta di Filippo del 20/12/2026: «che tengano conto del giorno in cui mi trovo e
   dello stato generale di salute, coerentemente con il piano di allenamento»): il consiglio
   legge anche la giornata (consContesto). E' lo schema degli interventi «al momento giusto»
   delle app di salute (JITAI, Nahum-Shani 2018): poche variabili esplicite (seduta di oggi,
   domani, camminata in piano, stato di oggi, malanno, giorno della settimana) e regole fisse che
   scelgono il consiglio e la sua versione:
   - i consigli sulla seduta (come chiudere le serie, RIR, durata) solo nei giorni di seduta;
   - con lo stato giallo o rosso, un malanno o la ripresa, niente consigli che spingono;
   - lo stesso segnale cambia testo se oggi c'e' la seduta, se e' gia' fatta o se e' riposo;
   - fra i KPI da migliorare vince quello su cui puoi agire oggi, poi la rotazione per giorno.
   ============================================================ */

/* ---------- ore della tua giornata ---------- */
function consHm(min){ min=((Math.round(min)%1440)+1440)%1440; return ("0"+Math.floor(min/60)).slice(-2)+":"+("0"+(min%60)).slice(-2); }
function consLetto(){ var l=hm(orari().letto); return l<12*60? l+24*60 : l; }   /* quando vai a letto (4.16); dopo mezzanotte conta come tardi */
function consCaffe(){ return consHm(consLetto()-6*60); }              /* Drake 2013: niente caffeina 6 ore prima del sonno */
function consCena(){                                                   /* la tua ora tipica di fine cena, o 3 ore prima di dormire */
  var v=S.ben.filter(function(b){ return dataOk(b.date) && giorniDa(b.date)>=0 && giorniDa(b.date)<28; })
    .map(function(b){ var o=(typeof cenaOra==="function")? cenaOra(b) : null; return o? hm(o) : null; }).filter(function(x){ return x!=null; });
  var limite=consLetto()-3*60;
  if(v.length>=4){ var m=Math.round(mediana(v)); return {ora:consHm(Math.min(m, limite)), tipica:consHm(m), tardi: m>limite}; }
  return {ora:consHm(limite), tipica:null, tardi:false};
}
function consSeduta(){ var pe=(typeof pianoDelGiorno==="function")? pianoDelGiorno(today()) : null; return (pe && pe.stato==="oggi")? pe : null; }
/* un'ora libera per la camminata svelta: lontana dalla seduta, almeno 2 ore prima di dormire, non gia' passata */
function consOraSvelta(){
  var pe=consSeduta(), so=pe && pe.ora? hm(pe.ora) : null, ora=oraMin(), lim=consLetto()-120;
  var c=[18*60+30, 13*60+30, 7*60].filter(function(t){ return t<=lim && t>ora+20 && (so==null || Math.abs(t-so)>=120); });
  return c.length? consHm(c[0]) : null;
}
/* ---------- 5.11 · il contesto del giorno ----------
   La seduta di oggi e' quella che Oggi mostra in testa (stessa regola di viewOggi): la prossima
   che manca, se non e' in programma un altro giorno e la settimana non e' gia' chiusa. */
function consProssima(w){
  var giorni=giorniSettimana(w), next=giorni.filter(function(d){ return !sedutaCoperta(w, d); })[0], pN=prossimaDelPiano(w);
  if(pN && giorni.indexOf(pN.d)>=0 && !sedutaCoperta(w, pN.d)) next=pN.d;
  if(!next || !PLAN[next]) return null;
  var vp=voceDelPiano(next), futura=!!(vp && vp.data!==today() && vp.stato==="futura");
  return {d:next, futura:futura, l:(futura? vp.l : luogoOggi()), ora:(vp && vp.data===today() && vp.ora) || ""};
}
var CONS_LUOGO={casa:"", bande:" con le bande", corpo:" a corpo libero"};
function consContesto(){
  var oggi=today(), w=weekOf(oggi), b=benOn(oggi)||{};
  var fatta=S.sess.some(function(s){ return s.date===oggi && !isRest(s); });
  var stw=statoSettimana(w), pr=fatta? null : consProssima(w);
  var sed=(pr && !pr.futura && !(stw.ok && !stw.aperte))? pr : null;
  var mal=(typeof malOggi==="function")? malOggi() : "", rip=(typeof malRipresa==="function")? malRipresa() : 0;
  var malR=mal==="corpo" && stoDecisa("malriposo|"+oggi)==="ok";
  if(malR) sed=null;
  var dd=d2s(new Date(s2d(oggi).getTime()+86400000)), pd=pianoDelGiorno(dd);
  var dom=(pd && pd.stato==="futura")? {d:pd.d, ora:pd.ora||""} : null;
  var ap=(typeof aerobPiano==="function")? aerobPiano(w) : null, cam=(ap && ap.oggi && !(aerobMin(oggi)>0) && mal!=="corpo")? ap.oggi : null;
  var st=statoOggi(), gg=dateSettimana(w).indexOf(oggi)+1;
  var tipo=sed? "seduta" : fatta? "fatta" : "riposo", parti=[];
  parti.push(sed? "seduta "+sed.d+(sed.ora? " alle "+sed.ora : "")+(CONS_LUOGO[sed.l]||"") : fatta? "seduta di oggi fatta" : malR? "riposo per malanno" : "niente seduta");
  if(cam) parti.push("camminata "+cam.min+"′");
  if(dom) parti.push("domani "+dom.d);
  parti.push("stato "+(st.parziale? "a metà" : ["verde","giallo","rosso"][st.lvl]));
  if(mal) parti.push(mal==="corpo"? "febbre o malessere" : "raffreddore"); else if(rip) parti.push("ripresa dopo la febbre");
  if(gg>0) parti.push("giorno "+gg+" di 7");
  return {tipo:tipo, sed:sed, fatta:fatta, domani:dom, cam:cam, st:st, fuori:b.sede==="Fuori", gg:gg, mal:mal, ripresa:rip, malR:malR,
    prudente: st.lvl>=1 || !!mal || !!rip, riga:parti.join(" · ")};
}
/* l'ora dello spuntino in piu': 90 minuti prima della seduta, se ha l'ora */
function consSpuntinoQuando(x){
  if(x && x.tipo==="seduta" && x.sed.ora) return " verso le "+consHm(hm(x.sed.ora)-90)+", un'ora e mezza prima della seduta";
  if(x && x.tipo==="fatta") return " dopo la seduta";
  return "";
}
/* i tuoi alimenti */
function consProteico(){
  var v=cibStorico("col").concat(cibStorico("sm"), cibStorico("sp")).filter(function(x){ return x.p>=15 && !x.a; })
    .sort(function(a,b){ return (b.cnt-a.cnt)||(b.p-a.p); })[0];
  return v? v.n : "yogurt greco o latte proteico";
}
function consSpuntino(){
  var v=cibStorico("sm").concat(cibStorico("sp")).filter(function(x){ var k=kcalDi(x); return k>=200 && k<=450 && !x.a; })
    .sort(function(a,b){ return b.cnt-a.cnt; })[0];
  return v? v.n+" ("+Math.round(kcalDi(v))+" kcal)" : "pane e bresaola, o yogurt greco con frutta secca";
}

/* ---------- bruciore di stomaco: si cerca la causa, escludendo quelle gia' a posto (4.16) ----------
   Il bruciore della notte si legge sulla cena di ieri; quello del giorno (dopo cena compreso) sui
   pasti e sulla giornata di ieri. Le cause si guardano in quest'ordine e quelle gia' in regola si
   dicono: un consiglio su qualcosa che hai gia' fatto non serve.
   1 alcol · 2 ora della cena (solo per la notte: 3 ore prima di dormire, ACG 2022) · 3 cena piu'
   grande del tuo solito · 4 grassi a cena · 5 qualcosa dopo cena · 6 seduta la sera · 7 stress
   alto · 8 nessuna camminata dopo i pasti. Nessuna causa: testiera rialzata e fianco sinistro
   per la notte (ACG 2022; Schuitenmaker 2022), cena a due tempi per il giorno. */
var REFL_SOGLIA=2;
function consOre(min){ var h=Math.floor(min/60), m=Math.round(min%60); return h+(m? " h "+m+"′" : " ore"); }
function reflDopo(dt){ return d2s(new Date(s2d(dt).getTime()+86400000)); }
/* la cena di un giorno: ora di fine, calorie e grassi */
function reflCena(dt){
  var g=cibDay(dt), it=(g.cen||[]).filter(function(v){ return !v.w; }); if(!it.length) return null;
  var t=cibSomma(it), b=benOn(dt);
  return {ora:cenaOra(b), kcal:Math.round(kcalDi(t)), g:Math.round(t.g), voci:it};
}
/* le tue cene tipiche: mediana delle calorie e dei grassi nelle 4 settimane prima di quel giorno */
function reflCeneTipiche(dt){
  var k=[], gr=[], t0=s2d(dt).getTime();
  S.ben.forEach(function(b){ if(!dataOk(b.date)) return; var d=(t0-s2d(b.date).getTime())/86400000; if(d<1 || d>28) return;
    var ce=reflCena(b.date); if(ce && ce.kcal>0){ k.push(ce.kcal); gr.push(ce.g); } });
  return k.length>=4? {kcal:Math.round(mediana(k)), g:Math.round(mediana(gr)), n:k.length} : null;
}
function reflCause(dt, notte){
  var b=benOn(dt)||{}, dopo=benOn(reflDopo(dt))||{}, ce=reflCena(dt), tip=reflCeneTipiche(dt), letto=consLetto();
  var cause=[], ok=[];
  /* 1 · alcol: segnato il mattino dopo, o nei pasti */
  var alc=cibSomma([].concat.apply([], MEALS.map(function(m){ return cibDay(dt)[m.k]||[]; }))).a;
  if(dopo.alc || alc>0) cause.push({k:"alcol", t:"alcol ieri sera", m:"Stasera niente alcol: rilassa la valvola fra stomaco ed esofago.", tec:"Decidi adesso cosa bevi al suo posto."});
  if(ce && ce.ora){
    /* 2 · ora della cena, per il bruciore della notte */
    var gap=letto-hm(ce.ora);
    if(notte){
      if(gap<180) cause.push({k:"ora", t:"cena finita alle "+ce.ora+", "+consOre(Math.max(0,gap))+" prima di dormire", m:"Cena finita entro le "+consHm(letto-180)+": 3 ore prima di andare a letto.", tec:"Metti la sveglia per la cena alle "+consHm(letto-210)+"."});
      else ok.push("cena finita alle "+ce.ora+", "+consOre(gap)+" prima di dormire: l'orario va bene");
    }
    /* 3 · cena piu' grande del solito */
    var grande = tip? (ce.kcal>Math.max(tip.kcal*1.2, tip.kcal+150)) : ce.kcal>=950;
    if(grande){ var sposta=Math.round((ce.kcal-(tip? tip.kcal : 750))/50)*50;
      cause.push({k:"grande", t:"cena di "+kfmt(ce.kcal)+" kcal"+(tip? ", il tuo solito è "+kfmt(tip.kcal) : ""),
        m:"Stasera cena più piccola"+(tip? ", sulle "+kfmt(tip.kcal)+" kcal" : "")+": sposta circa "+Math.max(150,sposta)+" kcal di carboidrati allo spuntino del pomeriggio, così il totale del giorno resta quello.",
        tec:"Prepara adesso lo spuntino del pomeriggio."}); }
    else if(tip) ok.push("cena di "+kfmt(ce.kcal)+" kcal, nel tuo solito");
    /* 4 · grassi a cena */
    if(ce.g>=Math.max(28, tip? tip.g*1.3 : 28)) cause.push({k:"grassi", t:ce.g+" g di grassi a cena"+(tip? " (di solito "+tip.g+")" : ""),
      m:"Grassi a pranzo, non a cena: stasera un cucchiaino d'olio a crudo, niente fritti, formaggi o salumi.", tec:"Scegli adesso il secondo di stasera: magro."});
    else ok.push("grassi a cena nella norma ("+ce.g+" g)");
    /* 5 · qualcosa dopo cena */
    var dopoCena=[].concat(cibDay(dt).ex||[], cibDay(dt).sp||[]).filter(function(v){ return v.t && v.t>ce.ora; });
    if(dopoCena.length) cause.push({k:"dopo", t:"mangiato dopo cena ("+dopoCena.map(function(v){ return v.n; }).join(", ")+")", m:"Dopo cena niente da mangiare: se hai fame, anticipa lo spuntino al pomeriggio.", tec:"Cucina chiusa dopo cena."});
  }
  /* 6 · seduta la sera, nelle 3 ore prima di dormire */
  var sed=S.sess.filter(function(x){ return x.date===dt && !isRest(x) && x.ora && hm(x.ora)>=letto-180; })[0];
  if(sed) cause.push({k:"seduta", t:"seduta alle "+sed.ora, m:"Seduta prima di cena o il mattino: plank e posizioni a testa in giù a stomaco pieno spingono l'acido in su.", tec:"Sposta la prossima seduta serale prima delle "+consHm(letto-240)+"."});
  /* 7 · stress */
  if(b.stress!=null && b.stress>=STRESS_ALTO) cause.push({k:"stress", t:"stress "+b.stress+" ieri", m:"Sospiro ciclico 5′ prima di cena: due inspirazioni dal naso, una espirazione lunga dalla bocca.", tec:"Prima di sederti a tavola, sempre."});
  /* 8 · camminate */
  if(b.camm===0) cause.push({k:"camm", t:"nessuna camminata dopo i pasti", m:"10′ a piedi dopo cena, a passo tranquillo.", tec:"«Se mi alzo da tavola, allora 10′ fuori»."});
  else if(b.camm>=1) ok.push("camminata dopo i pasti fatta");
  return {cause:cause, ok:ok, cena:ce, tipiche:tip};
}
/* quante volte nelle ultime 3 settimane: per la soglia del medico (Montreal: 2 giorni a settimana) */
function reflSettimane(){
  var w=[0,0,0];
  for(var i=0;i<21;i++){ var b=benOn(stoGiorno(i)), v=reflDi(b); if(v!=null && v>=REFL_SOGLIA) w[Math.floor(i/7)]++; }
  return w;
}
function reflConsiglio(c){
  var ieri=stoGiorno(1), notte=c.b.refln!=null && c.b.refln>=REFL_SOGLIA, r=reflCause(ieri, notte), x=r.cause[0], out;
  if(x){
    var altre=r.cause.slice(1).map(function(y){ return y.t; });
    out={t:notte? "Bruciore stanotte: "+x.t : "Bruciore ieri: "+x.t, m:x.m+(altre.length? " Da guardare anche: "+altre.join("; ")+"." : ""), tec:x.tec, causa:x.k};
  } else if(notte){
    out={t:"Bruciore di notte, con la cena già in regola", causa:"posizione",
      m:"Testiera del letto più alta di 15-20 cm (spessori sotto i piedi del letto: i cuscini in più piegano solo il collo) e dormi sul fianco sinistro: a sinistra l'acido risale meno e scende prima.",
      tec:"Se ti svegli sul fianco destro, girati a sinistra."};
    c._fonti=["acg","schuit"];
  } else {
    out={t:"Bruciore dopo i pasti, con la cena già in regola", causa:"due_tempi",
      m:"Pasti più piccoli e più spesso: stasera porta una parte dei carboidrati allo spuntino del pomeriggio. Dopo cena 10′ a piedi o seduto dritto, non sdraiato sul divano.",
      tec:"Prepara adesso lo spuntino del pomeriggio."};
    c._fonti=["acg","buffey"];
  }
  if(r.ok.length) out.ok="Già a posto: "+r.ok.join("; ")+".";
  var sw=reflSettimane();
  if(sw.every(function(n){ return n>=2; })) out.m+=" Da 3 settimane succede almeno 2 giorni a settimana: parlane col medico.";
  return out;
}

/* ---------- 1 · i segnali di stamattina, in ordine ---------- */
var CONS_OGGI=[
  /* 5.11 · Mi sento poco bene: viene prima di tutto */
  {id:"malanno", n:"Malanno", fonti:["weidner98","dick14","soi24"],
   se:function(c){ var s=(typeof malSegnale==="function")? malSegnale() : null; return s? s.n.toLowerCase()+": "+s.t : null; },
   f:function(c){ var m=malOggi(), r=malRipresa(), pe=c.ctx && c.ctx.sed;
     if(m==="corpo") return {t:"Febbre o malessere: oggi riposo",
       m:"Niente seduta e niente camminata svelta"+(pe? ": la seduta "+pe.d+" la sposti dal Piano" : "")+". Bevi più del solito. Riprendi dopo 24 ore senza febbre e senza antipiretici, con una seduta corta. Dolore al petto, battito irregolare o fiato corto: medico, non coach.",
       tec:"Autorizza «Oggi niente seduta» nello Stato di oggi, così il resto della giornata si adegua."};
     if(m==="collo") return {t:"Raffreddore: "+(pe? "seduta leggera" : "movimento leggero"),
       m:(pe? "Sintomi solo sopra il collo: la seduta "+pe.d+" si può fare leggera, più corta, con i carichi dell'ultima volta e RIR 3 sulle serie." : "Sintomi solo sopra il collo: oggi al massimo una camminata a passo tranquillo.")+" Se arrivano febbre o dolori in tutto il corpo, ti fermi.",
       tec:pe? "Autorizza «Seduta più corta» e «Tieni i carichi» nello Stato di oggi." : "Stasera a letto alla solita ora, o prima."};
     return {t:"Ripresa dopo la febbre",
       m:"La febbre era "+(r===1? "ieri" : r+" giorni fa")+": se sei senza febbre da 24 ore senza antipiretici, "+(pe? "la seduta "+pe.d+" corta e con i carichi dell'ultima volta" : "una camminata tranquilla")+". La progressione riparte dalla prossima.",
       tec:"Se durante lo sforzo ti senti peggio di ieri, ti fermi lì."}; }},
  {id:"recupero", n:"Recupero", fonti:["piano","gollwitzer"],
   se:function(c){ var r=recovery(today()); return r.lvl>=1 && r.parts.some(function(p){ return /^HRV |^FC riposo|^HybridCharge/.test(p); }) ? r.parts.join(" · ") : null; },
   f:function(c){ var x=c.ctx||{}; return {t:"Giornata da tenere",
     m: x.tipo==="seduta"? "La seduta "+x.sed.d+" resta, senza record: carichi dell'ultima volta e RIR 2-3 sulle prime serie (lo Stato di oggi te lo propone). La camminata svelta diventa lenta (20-30′)."
       : x.tipo==="fatta"? "Seduta fatta: il resto della giornata è recupero. Niente camminata svelta, stasera a letto alla solita ora o prima."
       : "Oggi riposo vero: al massimo una camminata lenta (20-30′), niente intervalli. Il corpo sta ancora recuperando.",
     tec:"Scrivilo ora: «se finisco il lavoro, allora 20′ a passo lento»."}; }},
  {id:"sonno", n:"Sonno della notte", fonti:["drake","brooks"],
   se:function(c){ return (c.b.sonno!=null && c.b.sonno<SONNO_BASSO)? "sonno "+sonnoTxt(c.b.sonno) : null; },
   f:function(c){ return {t:"Notte corta: proteggi la prossima",
     m:"Ultimo caffè entro le "+consCaffe()+". Se puoi, un pisolino entro le 15. Stasera a letto 30′ prima del solito."+
       ((c.ctx && c.ctx.tipo==="seduta")? " In seduta "+c.ctx.sed.d+" RIR prudente sulle prime serie." : (c.ctx && c.ctx.domani)? " Domani c'è la seduta "+c.ctx.domani.d+"." : ""),
     tec:"Pisolino a sveglia: 15′ sdraiato, poi in piedi. Oltre i 30′ peggiora."}; }},
  {id:"alcol", n:"Alcol", fonti:["piano"],
   se:function(c){ return c.b.alc? "alcol ieri sera" : null; },
   f:function(c){ var x=c.ctx||{}; return {t:"Ieri alcol: oggi niente",
     m:"Niente alcol stasera"+(x.tipo==="seduta"? " e in seduta "+x.sed.d+" non cercare i record" : "")+": l'alcol abbassa l'HRV della notte dopo."+(x.domani? " Domani c'è la seduta "+x.domani.d+"." : ""),
     tec:"Decidi adesso cosa bevi stasera al posto dell'alcol."}; }},
  {id:"stress", n:"Stress e mente", fonti:["balban"],
   se:function(c){ var i=c.ieri; if(!i) return null; return (i.stress!=null && i.stress>=STRESS_ALTO)? "stress "+i.stress+" ieri sera" : (i.mente!=null && i.mente<=2)? "mente "+i.mente+" ieri sera" : null; },
   f:function(c){ return {t:"Cinque minuti per scaricare",
     m:"Sospiro ciclico per 5′: due inspirazioni dal naso (la seconda breve, a riempire), poi una espirazione lunga e lenta dalla bocca. Ripeti.",
     tec:"Legalo a un gesto fisso: subito dopo pranzo, prima di tornare al lavoro."}; }},
  {id:"reflusso", n:"Bruciore di stomaco", fonti:["acg","montreal"],
   se:function(c){ var n=c.b.refln, g=c.ieri? c.ieri.refl : null;
     if(n!=null && n>=REFL_SOGLIA) return "bruciore stanotte "+n+"/3"+(g!=null && g>=REFL_SOGLIA? ", e ieri durante il giorno "+g+"/3" : "");
     return (g!=null && g>=REFL_SOGLIA)? "bruciore ieri durante il giorno "+g+"/3" : null; },
   f:function(c){ return reflConsiglio(c); }},
  {id:"cibo", n:"Cibo di ieri", fonti:["piano"],
   se:function(c){ var s=c.st.segnali.filter(function(x){ return x.k==="cibo" && x.lvl>=1; })[0]; return s? s.t : null; },
   f:function(c){ var x=c.ctx||{}; return {t:"Recupera il cibo di ieri",
     m:"Una porzione in più di carboidrati a colazione e "+((x.tipo==="seduta" && x.sed.ora)? "nel pasto prima della seduta delle "+x.sed.ora : "a pranzo")+". Non spostare tutto a cena: peggiora il reflusso.",
     tec:"Prepara stasera la colazione di domani."}; }},
  {id:"fuori", n:"Notte fuori casa", fonti:["piano"],
   se:function(c){ return c.b.sede==="Fuori"? "notte fuori"+(c.b.citta? " ("+c.b.citta+")" : "") : null; },
   f:function(c){ var x=c.ctx||{}, s=x.tipo==="seduta"; return {t:"Fuori casa: proteine e "+(s? "seduta corta" : "movimento"),
     m:(s? "La seduta "+x.sed.d+((CONS_LUOGO[x.sed.l]||" con le bande"))+": stesso schema, stesse serie. " : x.tipo==="fatta"? "Seduta fatta. " : "Oggi niente seduta: 20′ a piedi in un'ora libera. ")+"A ogni pasto fuori ordina un secondo di proteine.",
     tec:s? "Decidi ora a che ora ti alleni e mettilo in agenda." : "Scegli adesso dove mangi a pranzo, con un secondo di proteine."}; }},
  {id:"dolore", n:"Dolore", fonti:["piano","silbernagel"],
   se:function(c){ var m=dolDi(c.b,"dolmz","dolm"), z=Object.keys(m).filter(function(k){ return m[k]>=3; });
     return z.length? z.map(function(k){ return zonaNome(k).toLowerCase()+" "+m[k]+"/10"; }).join(", ")+" stamattina" : null; },
   f:function(c){ var x=c.ctx||{}; return {t:"Dolore: muoviti senza provocarlo",
     m: x.tipo==="seduta"? "Riscaldamento completo. In seduta "+x.sed.d+", se arriva a 3/10 cambi esercizio (regola 15): lo Stato di oggi ti propone le alternative. Fuori seduta muoviti senza provocarlo."
       : "Oggi niente seduta: muoviti senza provocarlo, 10′ di mobilità dolce dove non fa male.",
     tec:"Segnalo subito col pulsante Dolore: le date servono al fisioterapista."}; }}
];

/* ---------- 2 · i KPI da migliorare, nell'ordine della regola 68 ---------- */
var CONS_KPI={
  proteine:   {fonti:["morton","aragon"], oggi:function(x){ return x.tipo!=="riposo"; }, f:function(c){ var g=Math.round((ultimoPeso()||66)*0.4), x=c.ctx||{}; return {t:"Proteine a colazione",
    m:"Colazione con circa "+g+" g di proteine (0,4 g/kg), per esempio con "+consProteico()+(x.tipo!=="riposo"? ", e altrettante nel pasto dopo la seduta" : "")+".", tec:"Mettilo in vista la sera prima."}; }},
  pendenza:   {fonti:["iraki"], oggi:function(x){ return x.tipo==="seduta" && !!x.sed.ora; }, f:function(c){ return c.v.v<0 || c.v.v<(pesoCorridoio()[0])? {t:"Peso sotto il corridoio: uno spuntino in più",
    m:"Oggi uno spuntino in più"+consSpuntinoQuando(c.ctx)+": "+consSpuntino()+".", tec:"Pre-impegno: mettilo nello zaino già stamattina."}
    : {t:"Peso sopra il corridoio: la sera più leggera", m:"Niente bis a cena e mezza porzione di carboidrati la sera.", tec:"Porzione nel piatto, pentola in cucina."}; }},
  kcal:       {fonti:["iraki"], oggi:function(x){ return x.tipo==="seduta" && !!x.sed.ora; }, f:function(c){ return c.v.v<0? {t:"Calorie sotto il target: uno spuntino in più",
    m:"Oggi uno spuntino in più"+consSpuntinoQuando(c.ctx)+": "+consSpuntino()+".", tec:"Pre-impegno: mettilo nello zaino già stamattina."}
    : {t:"Calorie sopra il target: la sera più leggera", m:"Niente bis a cena e mezza porzione di carboidrati la sera.", tec:"Porzione nel piatto, pentola in cucina."}; }},
  giorni_cibo:{fonti:["gollwitzer"], f:function(){ return {t:"Registra ogni pasto",
    m:"Subito dopo ogni pasto, 20 secondi: «come l'ultima volta» o una delle tue ricette.", tec:"«Se mi alzo da tavola, allora registro»."}; }},
  vita_altezza:{fonti:["nice","sandercock"], f:function(){ var o=consOraSvelta(); return {t:"Vita: camminata svelta e niente alcol",
    m:"Oggi 30′ di camminata svelta"+(o? " alle "+o : "")+" e niente alcol stasera.", tec:"Se-allora con l'ora già scritta."}; }},
  /* 5.11: vita/torace in salita oltre l'errore di misura (vtStato) */
  vita_torace:{fonti:["barrios16","iraki"], f:function(c){ var ko=c.v && c.v.stato==="ko"; return {t:ko? "Vita/torace in salita: surplus più basso" : "Vita/torace salito: rimisura bene",
    m:(ko? "Da tre misure la vita cresce più del torace e il peso non scende: per due settimane niente bis a cena e mezza porzione di carboidrati la sera. "
      : "Un solo salto può essere la misura: prima di cambiare il cibo, conferma. ")+"Prossima misura al mattino a digiuno, stesso metro, torace a fine espirazione normale.",
    tec:"Metti in agenda la prossima misura fra 14 giorni, alla stessa ora."}; }},
  hrv7:       {fonti:["plews","sandercock"], f:function(c){ var o=consOraSvelta(), x=(c&&c.ctx)||{}; return {t:"HRV bassa in settimana: tieni",
    m:(x.tipo==="seduta"? "La seduta "+x.sed.d+" resta, senza record. " : "")+"Settimana da tenere, non da spingere: "+(x.mal||x.ripresa? "camminata tranquilla" : "camminata svelta"+(o? " alle "+o : "")+" (regola 76)")+" e a letto alla stessa ora.", tec:"Metti una sveglia anche per andare a letto."}; }},
  fc7:        {fonti:["piano"], f:function(){ return {t:"FC a riposo alta: due giorni tranquilli",
    m:"Niente serie a cedimento per due giorni. Se compaiono sintomi di malanno, fai la seduta da 15′.", tec:"Decidi adesso la versione corta, così non devi pensarci dopo."}; }},
  sonno7:     {fonti:["aasm","drake"], oggi:function(x){ return !!x.domani; }, f:function(c){ var x=(c&&c.ctx)||{}; return {t:"Più sonno questa settimana",
    m:"Schermi spenti alle "+consHm(consLetto()-30)+" e ultimo caffè entro le "+consCaffe()+"."+(x.domani? " Domani c'è la seduta "+x.domani.d+": stasera conta." : ""), tec:"Stessa ora per 7 sere di fila."}; }},
  stress7:    {fonti:["balban"], f:function(){ return {t:"Stress in settimana: sospiro ciclico",
    m:"Sospiro ciclico per 5′ ogni giorno: due inspirazioni dal naso, una espirazione lunga dalla bocca.", tec:"Sempre dopo lo stesso gesto, per esempio dopo pranzo."}; }},
  reflusso7:  {fonti:["acg","montreal"], f:function(){ var ce=consCena(), r=reflCause(stoGiorno(1), true);
    if(ce.tardi) return {t:"Bruciore in settimana: anticipa la cena",
      m:"Cena finita entro le "+ce.ora+" (di solito finisci alle "+ce.tipica+"); i grassi nella prima parte della giornata.",
      tec:"In Progressi → Corpo, la lettura «Ora della cena e bruciore» ti dice se funziona."};
    return {t:"Bruciore in settimana: l'ora della cena va già bene",
      m:"Le tue cene finiscono "+(ce.tipica? "di solito alle "+ce.tipica : "in tempo")+", 3 ore o più prima di dormire. Guarda le altre leve: cena più piccola con una parte dei carboidrati al pomeriggio, grassi a pranzo, 10′ a piedi dopo cena"+(r.cause.length? "; ieri: "+r.cause.map(function(y){ return y.t; }).join(", ") : "")+".",
      tec:"In Progressi → Corpo, «I tuoi dati letti insieme» ti dice quale leva conta per te."}; }},
  dolore:     {fonti:["piano","silbernagel"], f:function(){ return {t:"Dolore ricorrente: al fisioterapista con le date",
    m:"Porta al fisioterapista le date del dolore (sono nel foglio). In seduta usa le alternative che l'app propone.", tec:"Prepara l'elenco delle date oggi."}; }},
  passi:      {fonti:["paluch","buffey"], f:function(){ return {t:"Più passi: dopo i pasti",
    m:"10-15′ a piedi dopo pranzo e dopo cena: sono circa 3.000 passi.", tec:"«Se finisco di mangiare, allora esco 10′»."}; }},
  ipopnea:    {fonti:["piano"], f:function(){ return {t:"Ipopnea alta: niente alcol la sera",
    m:"Niente alcol la sera. Se resta sopra 5 per settimane, mostralo al medico: il wearable non fa diagnosi.", tec:"Segna la data in cui ne parli."}; }},
  mobilita:   {fonti:["piano"], oggi:function(x){ return x.tipo==="seduta"; }, f:function(c){ var x=(c&&c.ctx)||{}; return {t:"Mobilità: lavora il lato limitato",
    m:x.tipo==="seduta"? "5′ di mobilità sul lato limitato dopo la seduta "+x.sed.d+"." : "5′ di mobilità sul lato limitato oggi, anche senza seduta.", tec:x.tipo==="seduta"? "Sempre dopo l'ultimo esercizio, prima di sederti." : "Legala a un gesto fisso: dopo la doccia del mattino."}; }},
  completezza:{fonti:["gollwitzer"], f:function(){ return {t:"Registra il mattino appena sveglio",
    m:"HRV, FC, HybridCharge, sonno e peso appena sveglio: un minuto.", tec:"«Se spengo la sveglia, allora apro Rachide»."}; }},
  camminate:  {fonti:["buffey"], f:function(){ return {t:"Una camminata dopo cena",
    m:"10′ a piedi dopo cena, a passo tranquillo.", tec:"«Se mi alzo da tavola, allora 10′ fuori»."}; }},
  svelta:     {fonti:["piano","sandercock","gollwitzer"], muove:true, oggi:function(x){ return !!x.cam || x.tipo==="riposo"; }, f:function(){ var o=consOraSvelta(); return {t:"Camminata svelta di oggi",
    m:"30′ svelta"+(o? " alle "+o : " in un'ora libera")+", almeno 1 h dopo un pasto pieno, al ritmo in cui parli ma non canti (regola 76).", tec:"Se-allora con l'ora già scritta: «alle "+(o||"…")+" esco a camminare»."}; }},
  /* 5.9: le camminate nel piano */
  aerob_min:  {fonti:["who2020","garber11"], muove:true, oggi:function(x){ return !!x.cam; }, f:function(){ var p=(typeof aerobPiano==="function")? aerobPiano(weekOf(today())) : null, c=p && p.cam[0];
    return {t:"Camminata svelta: recupera i minuti",
    m:(p? "Questa settimana "+p.fatti+" di "+p.t+"′. " : "")+(c? "La prossima: "+GG_NOME[ggDi(c.data)].toLowerCase()+" "+c.min+"′, " : "Una camminata da 30′, ")+"all'aperto, almeno 1 h dopo un pasto pieno.", tec:"Mettila in agenda come una seduta, con l'ora."}; }},
  vo2:        {fonti:["oja91","laukkanen00","nemoto07"], f:function(){ return {t:"VO₂max sceso: guarda le ultime 4 settimane",
    m:"Un test più basso di 3 o più è oltre l'errore del metodo. Controlla che il percorso e l'ora siano gli stessi; se i minuti di camminata sono calati, rimettili, poi rifai il test fra 4 settimane.", tec:"Stesso percorso, stessa ora, scarpe uguali."}; }},
  fc_cam:     {fonti:["murtagh15","plews"], f:function(){ return {t:"FC della camminata più alta",
    m:"Sul percorso solito il cuore lavora di più delle 4 settimane prima: può essere caldo, stanchezza o un periodo con poco sonno. Guarda HRV e FC a riposo prima di aumentare.", tec:"Una settimana al bersaglio di adesso, senza salire."}; }},
  bruciore_cam:{fonti:["clark89","acg"], f:function(){ return {t:"Bruciore nei giorni di camminata",
    m:"Cammina almeno 2 h dopo un pasto pieno, a un ritmo in cui parli, e niente intervalli finché il bruciore non torna giù: la progressione resta ferma. Se continua, parlane col medico.", tec:"Prima il ritmo, poi i minuti."}; }},
  mente:      {fonti:["balban"], f:function(){ return {t:"Testa giù: una pausa vera",
    m:"Sospiro ciclico 5′ e una pausa vera a metà giornata, lontano dallo schermo.", tec:"Mettila in agenda come un appuntamento."}; }},
  resp:       {fonti:["gollwitzer"], f:function(){ return {t:"Respirazione 4-7 stasera",
    m:"Respirazione 4-7 appena ti metti a letto.", tec:"Legata a quel gesto, sempre lo stesso."}; }},
  forza:      {fonti:["acsm09","piano"], f:function(){ var f=(typeof forzaStato==="function")? forzaStato() : null, g=f&&f.giu[0], sl=weightSlope();
    return {t:"Forza ferma: prima le cause",
    m:(sl.ok && sl.stato==="sotto"? "Il peso è sotto il corridoio: è la causa più probabile, si sistema col cibo (regola 10). " : "")+
      (g? g.n+" è "+REV_STATO[g.stato]+": accetta o rifiuta la proposta nella seduta preparata prima della sua seduta." : "Chiudi il top del range con RIR 1-2: è quello che fa salire il carico."),
    tec:"Guarda Progressi → Allenamento → Revisione prima della seduta."}; }},
  aderenza:   {fonti:["gollwitzer"], f:function(){ var pe=consSeduta(); return {t:"La prossima seduta con l'ora",
    m:(pe? "Oggi seduta "+pe.d+(pe.ora? " alle "+pe.ora : "")+"." : "Fissa adesso giorno e ora della prossima seduta.")+" Se manca tempo, la versione da 15′ vale.", tec:"Se-allora con l'ora della seduta."}; }},
  serie_gruppo:{fonti:["schoenfeld"], f:function(){ return {t:"Gruppi fuori range",
    m:"Prima della prossima seduta apri «Adatta la settimana»: sistema le serie dei gruppi che mancano.", tec:"Un minuto, prima di cambiarti."}; }},
  serie_dure: {fonti:["carichi"], quando:"seduta", spinge:true, f:function(){ return {t:"Serie più vicine al limite",
    m:"Nelle ultime serie chiediti «ne farei ancora 3?». Se la risposta è sì, la serie era comoda.", tec:"Segna il RIR a ogni serie."}; }},
  top_range:  {fonti:["piano"], quando:"seduta", f:function(){ return {t:"Segna il RIR di ogni serie",
    m:"Senza RIR l'app non può farti salire: segnalo a ogni serie.", tec:"Subito, prima di appoggiare i pesi."}; }},
  record:     {fonti:["piano"], quando:"seduta", f:function(){ return {t:"Segna il RIR di ogni serie",
    m:"Senza RIR l'app non può farti salire: segnalo a ogni serie.", tec:"Subito, prima di appoggiare i pesi."}; }},
  cedimenti:  {fonti:["piano"], quando:"seduta", f:function(){ return {t:"Composti: fermati prima",
    m:"Sui composti chiudi a RIR 1-2, mai a cedimento.", tec:"Conta ad alta voce le ultime due ripetizioni."}; }},
  durata:     {fonti:["singer"], quando:"seduta", f:function(){ return {t:"Seduta più corta",
    m:"Recuperi a timer e telefono lontano fra le serie.", tec:"Timer dell'app sempre acceso."}; }},
  asimmetria: {fonti:["piano"], quando:"seduta", f:function(){ return {t:"Parti dal lato debole",
    m:"Negli esercizi a un lato parti dal lato debole; l'altro si ferma allo stesso numero.", tec:"Il lato debole è quello che l'app segna come «più duro»."}; }}
};
var CONS_ORDINE=["proteine","pendenza","kcal","giorni_cibo","vita_altezza","vita_torace",
  "hrv7","fc7","sonno7","stress7","reflusso7","dolore","passi","ipopnea","mobilita",
  "completezza","camminate","svelta","aerob_min","bruciore_cam","vo2","fc_cam","mente","resp",
  "forza","aderenza","serie_gruppo","serie_dure","top_range","record","cedimenti","durata","asimmetria"];
/* tutto in verde: un gesto per tenere l'area piu' debole dell'indice */
var CONS_TIENI={
  recupero:"a letto alla stessa ora anche nel fine settimana", testa:"sospiro ciclico 5′ dopo pranzo",
  corpo:"5′ di mobilità dopo la seduta", movimento:"camminata svelta da 30′ (regola 76)",
  cibo:"proteine a ogni pasto principale", digestione:"cena finita 3 ore prima di dormire e 10′ a piedi dopo"
};

/* ---------- la scelta ---------- */
function consValori(){
  var val=kpiValori(), out={};
  CONS_ORDINE.forEach(function(id){
    if(id==="mente" || id==="resp"){ var e=beneExtra(id); if(e) out[id]={v:e.v, txt:e.txt, stato:e.stato}; }
    else if(val[id]) out[id]=val[id];
  });
  return out;
}
/* 5.11: un consiglio sul KPI vale oggi? (seduta, giornata prudente, malanno) */
function consVale(id, x){
  var d=CONS_KPI[id]; if(!d) return false;
  if(d.quando==="seduta" && x.tipo!=="seduta") return false;
  if(d.spinge && x.prudente) return false;
  if(d.muove && (x.mal || x.ripresa)) return false;
  return true;
}
function consOggiConta(id, x){ var d=CONS_KPI[id]; return (d.quando==="seduta" && x.tipo==="seduta") || (d.oggi && d.oggi(x))? 1 : 0; }
function consiglioOggi(){
  var oggi=today(), b=benOn(oggi);
  /* senza il mattino niente consiglio, tranne quando hai segnato un malanno (5.11) */
  if(!mattinaFatta(b) && !(typeof malOggi==="function" && malOggi())) return null;
  var ieri=benOn(stoGiorno(1)), ctx=consContesto(), c={b:b, ieri:ieri, st:ctx.st, ctx:ctx};
  var conGiorno=function(o){ o.giorno=ctx.riga; return o; };
  /* 1 · segnali di stamattina */
  for(var i=0;i<CONS_OGGI.length;i++){
    var x=CONS_OGGI[i], d=x.se(c);
    if(d){ var fx=x.f(c); return conGiorno(Object.assign({id:x.id, n:x.n, dato:d, fonti:c._fonti||x.fonti, tipo:"oggi"}, fx)); }
  }
  /* 2 · KPI in rosso, poi in giallo: prima quelli che valgono oggi, poi quelli su cui oggi
     puoi agire; fra pari, a rotazione per giorno */
  var val=consValori(), giorno=Math.floor(s2d(oggi).getTime()/86400000);
  var scegli=function(st){ return CONS_ORDINE.filter(function(id){ return val[id] && val[id].stato===st && consVale(id, ctx); }); };
  var lista=scegli("ko"); if(!lista.length) lista=scegli("att");
  if(lista.length){
    var top=Math.max.apply(null, lista.map(function(id){ return consOggiConta(id, ctx); }));
    var pari=lista.filter(function(id){ return consOggiConta(id, ctx)===top; });
    var id=pari[giorno%pari.length], def=CONS_KPI[id], kd=KPI.filter(function(k){ return k.id===id; })[0];
    var nome=kd? kd.nome : (id==="mente"? "Mente" : "Respirazione 4-7");
    return conGiorno(Object.assign({id:id, n:nome, dato:nome+": "+val[id].txt+(val[id].stato==="ko"? " (fuori)" : " (attenzione)"), fonti:def.fonti, tipo:"kpi", altri:lista.length-1}, def.f({v:val[id], ctx:ctx})));
  }
  /* 3 · tutto in verde */
  var ix=beneIndice(), deb=ix.aree.filter(function(a){ return a.punti!=null; }).sort(function(a,b){ return a.punti-b.punti; })[0];
  if(!deb) return null;
  var gesto=(deb.k==="corpo" && ctx.tipo!=="seduta")? "5′ di mobilità oggi, anche senza seduta" : CONS_TIENI[deb.k];
  return conGiorno({id:"tieni_"+deb.k, n:deb.n, tipo:"tieni", dato:"tutti i KPI in verde; l'area meno forte è "+deb.n.toLowerCase()+" ("+deb.punti+"/100)", fonti:["piano"],
    t:"Tutto in verde: tieni", m:"Per tenere "+deb.n.toLowerCase()+": "+gesto+".", tec:"Stesso momento della giornata, ogni giorno."});
}

/* 5.23: in Oggi il consiglio compare se nasce da un segnale di stamattina, o se non l'hai gia'
   visto negli ultimi 7 giorni. Lo stesso consiglio non torna ogni mattina. Il briefing lo ha sempre. */
var CONS_PAUSA=7;
function consInVista(){
  var c=consiglioOggi(); if(!c || c.tipo==="oggi") return c;
  var v={}; try{ v=JSON.parse(localStorage.getItem("rachide:consvisti")||"{}")||{}; }catch(e){ return c; }
  var da=v[c.id], g=da? Math.round((s2d(today())-s2d(da))/86400000) : null;
  if(g===0) return c;
  if(g!=null && g>0 && g<CONS_PAUSA) return null;
  v[c.id]=today(); try{ localStorage.setItem("rachide:consvisti", JSON.stringify(v)); }catch(e){}
  return c;
}

/* ---------- risposta: Fatto / Non oggi ---------- */
function consRisposta(b){
  var v=b && b.cons ? String(b.cons).split(":") : null;
  return v && v.length===2 ? {id:v[0], fatto:v[1]==="1"} : null;
}
async function consSegna(id, fatto){
  var dt=today(), b=benOn(dt); if(!b) return;
  b.cons=id+":"+(fatto?1:0); benTouch(dt);
  var ok=await save(); if(SYNC.on()) doPush(false);
  render(); toast(!ok? "NON salvato: apri la rotella ⚙" : fatto? "Segnato come fatto" : "Va bene, domani un altro");
}
/* per il briefing: il consiglio di oggi e le risposte dei 7 giorni */
function consTestoCoach(){
  var c=consiglioOggi(), fatti=0, risposte=0;
  for(var i=0;i<7;i++){ var r=consRisposta(benOn(stoGiorno(i))); if(r){ risposte++; if(r.fatto) fatti++; } }
  return "- Consiglio del giorno: "+(c? c.t+" ("+c.dato+(c.giorno? "; giornata: "+c.giorno : "")+")" : "nessuno (mattino non compilato)")+
    " | ultimi 7 giorni: "+(risposte? fatti+" fatti su "+risposte+" risposte" : "nessuna risposta");
}

/* ---------- la scheda in Oggi ---------- */
function consFonti(k){
  return (k||[]).map(function(f){ var x=FONTI[f]; if(!x) return ""; var t=x.t.split(" · ")[0];
    return x.u? '<a href="'+esc(x.u)+'" target="_blank" rel="noopener" class="c-act">'+esc(t)+'</a>' : esc(t); }).filter(Boolean).join(" · ");
}
function cardConsiglio(){
  var c=consiglioOggi(); if(!c) return "";
  var r=consRisposta(benOn(today())), detto = r && r.id===c.id;
  var h='<div class="card" style="border-color:var(--glow)"><div class="between"><div class="eyebrow glow">Consiglio di oggi</div>'+
    (detto? '<div class="xs" style="font-weight:700;color:'+(r.fatto?"var(--ok)":"var(--mut)")+'">'+(r.fatto? "fatto ✓" : "non oggi")+'</div>' : '')+'</div>'+
    '<h2 style="margin:5px 0 6px;font-size:17px">'+esc(c.t)+'</h2>'+
    '<div class="sm">'+esc(c.m)+'</div>'+
    '<div class="sm mt8"><b>Come:</b> '+esc(c.tec)+'</div>'+
    (c.ok? '<div class="xs mt8 c-ok">'+esc(c.ok)+'</div>' : '')+
    '<div class="xs mut mt8">Perché: '+esc(c.dato)+(c.altri? ' · altri '+c.altri+' da migliorare, a turno nei prossimi giorni' : '')+'</div>'+
    (c.giorno? '<div class="xs mut mt4">Il tuo giorno: '+esc(c.giorno)+'</div>' : '')+
    '<div class="xs mut mt4">Fonte: '+consFonti(c.fonti)+'</div>';
  if(!detto) h+='<div class="grid2 mt12"><button class="btn sm" data-a="consok" data-id="'+esc(c.id)+'">Fatto</button>'+
    '<button class="btn sm ghost" data-a="consno" data-id="'+esc(c.id)+'">Non oggi</button></div>';
  return h+'</div>';
}
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  if(el.dataset.a==="consok"){ consSegna(el.dataset.id, true); return; }
  if(el.dataset.a==="consno"){ consSegna(el.dataset.id, false); return; }
});
