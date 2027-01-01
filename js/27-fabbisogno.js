/* ============================================================
   FABBISOGNO — quanto consumi, e quanto mangiare per crescere
   Due letture, una accanto all'altra:
   1. la formula: metabolismo a riposo di Mifflin-St Jeor per un
      fattore di attivita'. E' l'equazione che sbaglia meno fra le
      piu' usate, ma sul singolo l'errore puo' superare il 10%
      (Frankenfield 2005): serve a partire, non a decidere.
   2. i tuoi dati: calorie medie delle giornate registrate per
      intero, meno l'energia che e' finita nel peso che hai messo
      (o tolto). E' il bilancio energetico letto al contrario, come
      fanno le app a dispendio adattivo. Vale solo con abbastanza
      giornate complete e una pendenza del peso affidabile.
   Il target resta quello del piano alimentare del coach: l'app
   propone di spostarlo e tu autorizzi.
   Scelte del progetto: calorie e peso sugli stessi 28 giorni (prima la
   pendenza era quella dei 14 giorni contro 28 giorni di pasti, e un
   weekend gonfiava il risultato). Il dispendio dai dati e' una forbice:
   7,7 kcal per grammo di peso se l'aumento fosse tutto grasso, 5,6 se
   fosse meta' grasso e meta' muscolo, acqua e glicogeno (Hall 2011:
   grasso 9,4 kcal/g, tessuto magro 1,8). Le proposte sul target usano
   7,7, come prima. Se anche il valore piu' alto della forbice sta sotto
   1,3 volte il metabolismo a riposo il quadro non e' credibile: sotto
   persino la vita sedentaria (FAO/WHO/UNU 2004: 1,40-1,69). Di solito
   e' cibo non segnato o acqua: l'app lo dice e non propone tagli dalle
   calorie; resta la regola sulla sola pendenza (cibProposta).
   Proteine almeno 1,6 g per kg (Morton 2018).
   ============================================================ */
var FAB_KCAL_G=7.7, FAB_KCAL_G_MISTO=5.6, FAB_PAL_MIN=1.3, FAB_FINESTRA=28, FAB_MIN_GIORNI=10, FAB_PASSO=50, FAB_SOGLIA=100, FAB_MAX=150;   /* regola 10: al massimo 150 kcal per volta, una modifica ogni 14 giorni (anche quella del Coach: cibOffTs) */
var FAB_PROT_KG=1.6, FAB_KCAL_PIANO=2550, FAB_PROT_PIANO=130, FAB_GRASSI=70;
var FAB_LAVORO=[["sed","Seduto","scrivania, auto",1.4],["misto","In piedi a tratti","ti muovi durante il giorno",1.55],["attivo","Fisico","in piedi o in movimento quasi sempre",1.75]];

/* target del piano: calorie spostate dalla proposta autorizzata, proteine sul peso se le hai alzate; i carboidrati assorbono */
cibTarget=function(){
  var off=S.cibOff||0, p=S.cibProt||FAB_PROT_PIANO, kcal=FAB_KCAL_PIANO+off;
  return {p:p, c:Math.round((kcal-4*p-9*FAB_GRASSI)/4), g:FAB_GRASSI, kcal:kcal, off:off};
};

function fabEta(){ var a=S.profilo && +S.profilo.anno; return a? new Date().getFullYear()-a : null; }
function fabSeduteSett(){ var n=S.sess.filter(function(s){ return !isRest(s) && dataOk(s.date) && giorniDa(s.date)>=0 && giorniDa(s.date)<28; }).length; return n/4; }
function fabPassi(){ var b=S.ben.filter(function(x){ return x.passi && dataOk(x.date) && giorniDa(x.date)<35; }).slice(-1)[0]; return b? +b.passi : null; }
/* 1 · la formula */
function fabFormula(){
  var pr=S.profilo||{}, peso=ultimoPeso(), alt=+pr.altezza, eta=fabEta(), manca=[];
  if(!peso) manca.push("una pesata"); if(!alt) manca.push("l'altezza"); if(!eta) manca.push("l'anno di nascita"); if(!pr.sesso) manca.push("il sesso"); if(!pr.lavoro) manca.push("il tipo di giornata");
  if(manca.length) return {ok:false, manca:manca};
  var bmr=10*peso+6.25*alt-5*eta+(pr.sesso==="F"? -161 : 5);
  var lav=FAB_LAVORO.filter(function(x){ return x[0]===pr.lavoro; })[0]||FAB_LAVORO[0];
  var sed=Math.min(5, fabSeduteSett()), passi=fabPassi();
  var pal=lav[3]+0.025*sed+(passi==null? 0 : passi<5000? -0.05 : passi>=10000? 0.05 : 0);
  return {ok:true, bmr:Math.round(bmr), pal:Math.round(pal*100)/100, tdee:Math.round(bmr*pal/10)*10, peso:peso, eta:eta, sedute:r1(sed), passi:passi, lavoro:lav[1]};
}
/* giornate registrate per intero (giornataCompleta, la stessa regola del KPI calorie), da ieri a 28 giorni fa */
function fabGiorni(){
  return S.ben.filter(function(b){
    if(!dataOk(b.date)) return false;
    var g=giorniDa(b.date); if(g<1 || g>FAB_FINESTRA) return false;
    return giornataCompleta(b);
  }).map(function(b){ return {date:b.date, kcal:kcalGiorno(b), p:b.cibP||0}; });
}
/* 2 · i tuoi dati: calorie e peso sugli stessi 28 giorni */
function fabReale(){
  var gg=fabGiorni(), sl=weightSlope(undefined, FAB_FINESTRA);
  if(gg.length<FAB_MIN_GIORNI) return {ok:false, n:gg.length, why:gg.length+" giornat"+(gg.length===1?"a":"e")+" registrat"+(gg.length===1?"a":"e")+" per intero negli ultimi "+FAB_FINESTRA+" giorni: ne servono "+FAB_MIN_GIORNI};
  if(!sl.ok) return {ok:false, n:gg.length, why:"pendenza del peso non ancora affidabile ("+(sl.why||"poche pesate")+")"};
  var k=gg.map(function(x){ return x.kcal; }), m=media(k), var_=media(k.map(function(x){ return (x-m)*(x-m); })), se=Math.sqrt(var_/k.length);
  var daPeso=sl.g/7*FAB_KCAL_G, daPesoM=sl.g/7*FAB_KCAL_G_MISTO;
  var t1=Math.round((m-daPeso)/10)*10, t2=Math.round((m-daPesoM)/10)*10;
  var lo=Math.min(t1, t2), hi=Math.max(t1, t2);
  var f=fabFormula(), bmr=f.ok? f.bmr : null;
  return {ok:true, n:gg.length, mangiato:Math.round(m), pendenza:sl.g, daPeso:Math.round(daPeso), daPesoMisto:Math.round(daPesoM), tdee:t1, tdeeLo:lo, tdeeHi:hi,
    margine:Math.round((2*se+80)/10)*10, sporca:!!sl.noisy, prot:Math.round(media(gg.map(function(x){ return x.p; }))),
    bmr:bmr, plausibile: bmr==null || hi>=FAB_PAL_MIN*bmr};
}
function fabForbice(r){ return r.tdeeLo===r.tdeeHi? kfmt(r.tdee) : kfmt(r.tdeeLo)+"–"+kfmt(r.tdeeHi); }
/* quanto sopra il dispendio per stare nel corridoio di crescita */
function fabSurplus(){ var c=pesoCorridoio(); return Math.round((c[0]+c[1])/2/7*FAB_KCAL_G/10)*10; }
function fabQuadro(){
  var f=fabFormula(), r=fabReale(), tg=cibTarget(), peso=ultimoPeso(), sur=fabSurplus();
  var usa=r.ok && r.plausibile;
  var disp = usa? r.tdee : f.ok? f.tdee : null;
  var q={formula:f, reale:r, target:tg, peso:peso, surplus:sur, dispendio:disp, fonte: usa? "dati" : f.ok? "formula" : null, incoerente: r.ok && !r.plausibile, proposte:[]};
  /* calorie: solo dai tuoi dati credibili, e non piu' di una volta ogni due settimane */
  var fresca = S.cibOffTs && dataOk(S.cibOffTs) && giorniDa(S.cibOffTs)<14;
  if(usa && !fresca){
    var nuovo=Math.round((r.tdee+sur)/FAB_PASSO)*FAB_PASSO, diff=nuovo-tg.kcal;
    if(Math.abs(diff)>FAB_MAX){ diff=diff>0? FAB_MAX : -FAB_MAX; nuovo=tg.kcal+diff; }
    if(Math.abs(diff)>=FAB_SOGLIA){ var id="kcal|"+nuovo;
      if(!(stoDecisa(id)==="no" && giorniDa(S.proposte[id].d)<14)) q.proposte.push({id:id, tipo:"kcal", v:nuovo,
        t:"Porta il target a "+kfmt(nuovo)+" kcal ("+(diff>0?"+":"")+diff+")",
        perche:"Negli ultimi "+FAB_FINESTRA+" giorni hai mangiato in media "+kfmt(r.mangiato)+" kcal e il peso si è mosso di "+(r.pendenza>0?"+":"")+r.pendenza+" g a settimana: consumi fra "+fabForbice(r).replace("–"," e ")+" kcal (± "+r.margine+"). Per "+(miraK()==="massa"? "crescere di "+pesoCorridoio().join("-")+" g a settimana" : "un peso "+corT(pesoCorridoio())+" g a settimana")+" servono circa "+sur+" kcal in più.",
        effetto:"Il target passa da "+kfmt(tg.kcal)+" a "+kfmt(nuovo)+" kcal. La differenza va sui carboidrati; proteine e grassi restano. Rispetto a quello che mangi oggi ("+kfmt(r.mangiato)+" kcal) sono "+(nuovo-r.mangiato>=0?"+":"")+kfmt(nuovo-r.mangiato)+" kcal al giorno"+
          (r.mangiato<tg.kcal*0.92 && nuovo>r.mangiato? ": il punto non è il numero sul piano, è arrivarci." : ".")}); }
  }
  /* proteine: almeno 1,6 g per kg del peso di adesso */
  if(peso){ var minP=Math.ceil(miraOra().kg*peso/5)*5;
    if(tg.p<minP){ var idp="prot|"+minP;
      if(!(stoDecisa(idp)==="no" && giorniDa(S.proposte[idp].d)<28)) q.proposte.push({id:idp, tipo:"prot", v:minP,
        t:"Porta le proteine a "+minP+" g al giorno",
        perche:"Pesi "+dec(peso)+" kg: "+tg.p+" g sono "+dec(r1(tg.p/peso))+" g per kg, sotto "+(miraOra().kg>FAB_PROT_KG? "i "+dec(miraOra().kg)+" dell'obiettivo definizione." : "gli 1,6 che la letteratura indica come soglia utile per la massa (Morton 2018)."),
        effetto:"Proteine da "+tg.p+" a "+minP+" g; le calorie non cambiano, i carboidrati scendono di "+(minP-tg.p)+" g."}); }
  }
  return q;
}
/* la riga dentro la scheda Cibo */
function fabRiga(){
  var q=fabQuadro(); if(q.dispendio==null) return '<div class="xs mut mt8">Fabbisogno: completa il profilo per una stima. <button class="lnk" data-a="profilo">Apri il profilo</button></div>';
  var h;
  if(q.fonte==="dati") h='<div class="xs mut mt8">Fabbisogno stimato dai tuoi dati: <b class="c-bone">'+fabForbice(q.reale)+' kcal</b> · target '+kfmt(q.target.kcal)+'. <button class="lnk" data-a="fabinfo">Dettagli</button></div>';
  else h='<div class="xs mut mt8">Fabbisogno stimato dalla formula: <b class="c-bone">'+kfmt(q.dispendio)+' kcal</b> · target '+kfmt(q.target.kcal)+', '+(q.target.kcal===q.dispendio? 'uguale' : kfmt(Math.abs(q.target.kcal-q.dispendio))+(q.target.kcal>q.dispendio? ' sopra' : ' sotto'))+'. <button class="lnk" data-a="fabinfo">Dettagli</button></div>'+
    (q.incoerente? '<div class="xs mt4 c-att">I tuoi dati non tornano: darebbero '+fabForbice(q.reale)+' kcal, meno di quanto consuma una giornata sedentaria. Probabile cibo non segnato o acqua (alcol, sale, fine settimana).</div>' : '');
  q.proposte.forEach(function(p){ h+=stoProposta(p); });
  return h;
}
/* la scheda in Corpo */
function cardFabbisogno(){
  var q=fabQuadro(), f=q.formula, r=q.reale, tg=q.target;
  var h='<div class="card"><div class="between"><div class="eyebrow glow">Fabbisogno e target</div><button class="btn sm ghost" data-a="profilo">Profilo</button></div>';
  h+='<div class="grid3 mt12">'+
    mini("Dalla formula", f.ok? kfmt(f.tdee)+' <small>kcal</small>' : "–")+
    mini("Dai tuoi dati", r.ok? fabForbice(r)+' <small>kcal</small>' : "–")+
    mini("Target", kfmt(tg.kcal)+' <small>kcal</small>')+'</div>';
  if(f.ok) h+='<div class="xs mut mt8"><b>Formula.</b> A riposo '+kfmt(f.bmr)+' kcal ('+dec(f.peso)+' kg, '+f.eta+' anni) × attività '+dec(f.pal)+' ('+f.lavoro.toLowerCase()+', '+dec(f.sedute)+' sedute a settimana'+(f.passi? ', '+kfmt(f.passi)+' passi' : '')+').</div>';
  else h+='<div class="xs" style="margin-top:8px;color:var(--amb)">Per la formula manca: '+esc(f.manca.join(", "))+'. <button class="lnk" data-a="profilo">Completa il profilo</button></div>';
  if(r.ok) h+='<div class="xs mut mt8"><b>Dati.</b> Negli stessi '+FAB_FINESTRA+' giorni: '+r.n+' giornate complete con '+kfmt(r.mangiato)+' kcal in media, peso '+(r.pendenza>0?"+":"")+r.pendenza+' g a settimana. '+
    'Nel peso sono finite '+(r.daPeso>0?"+":"")+r.daPeso+' kcal al giorno se fosse tutto grasso, '+(r.daPesoMisto>0?"+":"")+r.daPesoMisto+' se fosse metà muscolo, acqua e glicogeno: da qui la forbice. Margine ± '+r.margine+(r.sporca? ', pendenza calcolata anche su pesate di rientro' : '')+'.</div>';
  else h+='<div class="xs mut mt8"><b>Dati.</b> Non ancora: '+esc(r.why)+'. Contano solo le giornate con colazione, pranzo e cena registrati (o segnati come saltati) e senza voci stimate.</div>';
  h+='<div class="xs mut mt8"><b>Target.</b> '+tg.p+' g proteine'+(q.peso? ' ('+dec(r1(tg.p/q.peso))+' g/kg)' : '')+' · '+tg.c+' g carboidrati · '+tg.g+' g grassi. Per crescere di '+pesoCorridoio().join("-")+' g a settimana servono circa '+q.surplus+' kcal sopra il dispendio.</div>';
  if(q.incoerente) h+='<div class="flag disc mt8"><b>≠</b><div>Quadro non coerente: anche il valore più alto, '+kfmt(r.tdeeHi)+' kcal, è sotto '+dec(FAB_PAL_MIN)+' volte il tuo metabolismo a riposo ('+kfmt(r.bmr)+'), cioè sotto una giornata sedentaria. Di solito è cibo non segnato (condimenti, bevande, assaggi) o acqua: alcol, sale, fine settimana, più glicogeno. Finché non torna, nessuna proposta dalle calorie: resta quella sulla sola pendenza del peso.</div></div>';
  else if(f.ok && r.ok){ var dist=f.tdee<r.tdeeLo? r.tdeeLo-f.tdee : f.tdee>r.tdeeHi? f.tdee-r.tdeeHi : 0;
    if(dist>250) h+='<div class="flag info mt8"><b>≠</b><div>Formula e dati distano '+kfmt(dist)+' kcal. Vale il dato misurato su di te, se le giornate sono registrate per intero; altrimenti la differenza è cibo non segnato.</div></div>'; }
  q.proposte.forEach(function(p){ h+=stoProposta(p); });
  if(!q.proposte.length && q.dispendio!=null && !q.incoerente) h+='<div class="xs mt8 c-ok">Nessuna modifica da proporre al target.</div>';
  h+='<button class="lnk xs mt8" data-a="fabinfo">Come lo calcolo e con quali fonti</button></div>';
  return h;
}
function fabInfo(){
  sheet('<div class="eyebrow glow">Fabbisogno</div><h2 class="my4-8">Come lo calcolo</h2>'+
    '<div class="gsez"><div class="eyebrow">1 · La formula, per partire</div><div class="sm">Metabolismo a riposo di Mifflin-St Jeor (10 × peso + 6,25 × altezza − 5 × età, + 5 per gli uomini, − 161 per le donne), moltiplicato per un fattore di attività: 1,4 se lavori seduto, 1,55 se ti muovi, 1,75 se il lavoro è fisico; + 0,025 per ogni seduta a settimana; ± 0,05 per i passi. '+
    'È l\'equazione che sbaglia meno tra le più usate, ma sul singolo l\'errore può superare il 10% (<a href="https://pure.psu.edu/en/publications/comparison-of-predictive-equations-for-resting-metabolic-rate-in-/" target="_blank" rel="noopener" class="c-act">Frankenfield 2005</a>). I fattori di attività sono una scelta del progetto.</div></div>'+
    '<div class="gsez"><div class="eyebrow">2 · I tuoi dati, quando bastano</div><div class="sm">Calorie medie delle giornate registrate per intero negli ultimi '+FAB_FINESTRA+' giorni, meno l\'energia finita nel peso negli stessi '+FAB_FINESTRA+' giorni. Servono almeno '+FAB_MIN_GIORNI+' giornate complete e una pendenza affidabile. '+
    'È lo stesso principio delle app a dispendio adattivo (<a href="https://macrofactor.com/algorithm-accuracy/" target="_blank" rel="noopener" class="c-act">MacroFactor</a>). '+
    'Un grammo di grasso vale circa 9,4 kcal, uno di tessuto magro 1,8 (<a href="https://pubmed.ncbi.nlm.nih.gov/21872751/" target="_blank" rel="noopener" class="c-act">Hall 2011</a>), e ogni grammo di glicogeno porta con sé circa 3 g d\'acqua (<a href="https://doi.org/10.1007/s00421-015-3175-z" target="_blank" rel="noopener" class="c-act">Fernández-Elías 2015</a>): per questo il risultato è una forbice, fra 7,7 kcal al grammo (aumento quasi tutto grasso) e 5,6 (metà grasso, metà muscolo, acqua e glicogeno). Il margine tiene conto di quanto variano le tue giornate.</div></div>'+
    '<div class="gsez"><div class="eyebrow">Quando i dati non tornano</div><div class="sm">Se anche il valore più alto della forbice sta sotto '+dec(FAB_PAL_MIN)+' volte il metabolismo a riposo, il quadro non è credibile: una vita sedentaria vale 1,40-1,69 (<a href="https://www.fao.org/4/y5686e/y5686e07.htm" target="_blank" rel="noopener" class="c-act">FAO/WHO/UNU 2004</a>). Di solito manca cibo nel diario: anche negli studi chi registra sottostima, per gli uomini dello studio OPEN del 12-14% (<a href="https://pure.johnshopkins.edu/en/publications/using-intake-biomarkers-to-evaluate-the-extent-of-dietary-misrepo/" target="_blank" rel="noopener" class="c-act">Subar 2003</a>). Oppure c\'è acqua in più. In quel caso l\'app non propone tagli dalle calorie.</div></div>'+
    '<div class="gsez"><div class="eyebrow">3 · Il target</div><div class="sm">Dispendio più il surplus che serve a stare nel corridoio di crescita del piano. Se il target attuale dista più di '+FAB_SOGLIA+' kcal ti propongo di spostarlo, al massimo di '+FAB_MAX+' per volta e non più di una volta ogni due settimane. Le proteine non scendono sotto 1,6 g per kg. I grassi restano a '+FAB_GRASSI+' g: è la scelta del piano per il reflusso.</div></div>'+
    '<div class="gsez"><div class="eyebrow">Cosa lo rende affidabile</div><div class="sm">Registrare tutti e tre i pasti principali, pesare dove puoi invece di stimare, pesarti al mattino almeno 3 volte a settimana. Una giornata con una voce ancora «stimata» non entra nel calcolo.</div></div>'+
    '<button class="btn mt16" data-a="x">Chiudi</button>');
}
/* autorizzare una proposta sul target la applica subito */
function fabApplica(id){
  var a=id.split("|"), v=+a[1];
  if(a[0]==="kcal"){ S.cibOff=v-FAB_KCAL_PIANO; S.cibOffTs=today(); cfgTocca("cibo"); return "Target a "+kfmt(v)+" kcal"; }
  if(a[0]==="prot"){ S.cibProt=v; cfgTocca("cibo"); return "Proteine a "+v+" g"; }
  return "";
}
/* il profilo: i pochi dati fissi che servono a formula e KPI */
formProfilo=function(){
  var p=S.profilo||{}, pe=ultimoPeso();
  var pills=function(id, opz, sel){ return '<div class="pills" id="'+id+'" style="flex-wrap:wrap">'+opz.map(function(o){ return '<button class="pill'+(sel===o[0]?" on":"")+'" data-pv="'+o[0]+'">'+o[1]+(o[2]? ' <span class="mut" style="font-weight:400">· '+o[2]+'</span>' : '')+'</button>'; }).join("")+'</div>'; };
  sheet('<div class="eyebrow">Profilo</div><h2 class="my4-12">Dati fissi</h2>'+
    '<div class="grid2"><label class="fld m0"><span class="eyebrow">Altezza (cm)</span><input type="number" inputmode="numeric" id="pAlt" value="'+(p.altezza||"")+'" placeholder="es. 170"></label>'+
    '<label class="fld m0"><span class="eyebrow">Anno di nascita</span><input type="number" inputmode="numeric" id="pAnno" value="'+(p.anno||"")+'" placeholder="es. 1979"></label></div>'+
    '<div class="eyebrow" style="margin:12px 0 6px">Sesso (per la formula del metabolismo)</div>'+pills("pSesso", [["M","Uomo"],["F","Donna"]], p.sesso)+
    '<div class="eyebrow" style="margin:12px 0 6px">La tua giornata tipo, allenamento escluso</div>'+pills("pLav", FAB_LAVORO, p.lavoro)+
    '<div class="xs mut mt8">L\'altezza serve al rapporto vita/altezza; il resto alla stima del fabbisogno. Il peso arriva dalle pesate del mattino'+(pe?': ultimo '+dec(pe)+' kg':'')+'.</div>'+
    '<button class="btn pri mt16" data-a="saveprof">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
};
saveProfilo=async function(){
  var a=num(document.getElementById("pAlt").value), an=num(document.getElementById("pAnno").value);
  if(a!=null && (a<120 || a>220)){ toast("Altezza in centimetri, tra 120 e 220"); return; }
  var ora=new Date().getFullYear();
  if(an!=null && (an<ora-100 || an>ora-14)){ toast("Anno di nascita a quattro cifre"); return; }
  var s=document.querySelector("#pSesso .pill.on"), l=document.querySelector("#pLav .pill.on");
  S.profilo=Object.assign({}, S.profilo||{}, {altezza:a, anno:an, sesso:s? s.dataset.pv : (S.profilo||{}).sesso||"", lavoro:l? l.dataset.pv : (S.profilo||{}).lavoro||""}); cfgTocca("profilo");
  var ok=await save(); closeSheet(); render(); if(SYNC.on()) doPush(false);
  toast(ok? "Profilo salvato" : "NON salvato: apri la rotella ⚙");
};
document.addEventListener("click", function(ev){
  var pv=ev.target.closest("[data-pv]");
  if(pv){ [].forEach.call(pv.parentNode.querySelectorAll(".pill"), function(b){ b.classList.toggle("on", b===pv); }); return; }
  var el=ev.target.closest("[data-a]"); if(!el) return;
  if(el.dataset.a==="fabinfo"){ fabInfo(); return; }
});
