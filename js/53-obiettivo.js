/* ============================================================
   L'OBIETTIVO (5.26, richiesta di Filippo dell'1/01/2027)
   Uno per volta, sopra le tre aree: massa, forza, definizione, mantenimento.
   Ogni obiettivo spiega a cosa serve, come agisce su allenamento, cibo e
   benessere, come si capisce se funziona e quando frenare. Sceglierlo cambia
   davvero i calcoli che ci sono gia':
   - serie per gruppo (TGT), ripetizioni e serie degli esercizi, pausa (REST);
   - corridoio del peso, calorie e proteine.
   Prima si vedono le modifiche, poi si dice di si'. Senza scelta vale la massa,
   cioe' l'app di sempre. Storico, zone e carichi non si toccano.
   S.mira = {k, dal, al, sett, peso, kg:{esercizio:carico}, prima:{prot}, era, sto:[...]}
   ============================================================ */
var MIRE={
  massa:{n:"Massa", s:"Costruire muscolo", ok:"La massa sta arrivando", tgt:null, rip:"8-12", pausa:150, peso:[150,250], kg:1.6, sett:12,
    serve:"Ad aumentare il muscolo, accettando che salga anche un po' di peso. È la scelta giusta quando recuperi bene e puoi allenarti con costanza.",
    alle:"Da 10 a 20 serie a settimana per gruppo, vicino al limite. Conta il lavoro totale: prima si riempiono i gruppi rimasti indietro.",
    alim:"Un po' più del fabbisogno, circa 200 kcal, e almeno 1,6 g di proteine per kg. Il resto soprattutto carboidrati.",
    bene:"Il muscolo cresce mentre recuperi: con sonno e recupero bassi i carichi restano fermi.",
    kpi:["Gruppi: tutti al minimo di serie","Peso: fra 150 e 250 g in più a settimana","Forza: almeno metà degli esercizi principali in salita"],
    stop:"Se il giro vita cresce più in fretta del torace, conviene ridurre le calorie in più.",
    fonti:["acsm26","iraki","morton"], nota:"Serie per gruppo e proteine hanno studi solidi; il ritmo del peso è una scelta prudente del piano."},
  forza:{n:"Forza", s:"Alzare carichi maggiori", ok:"La forza sale", tgt:[6,12], core:[4,8], rip:"4-6", pausa:180, peso:[-100,100], kg:1.6, sett:8,
    serve:"Ad alzare di più negli esercizi principali. Serve quando i carichi sono fermi da settimane, o dopo un periodo di massa.",
    alle:"Negli esercizi principali coi manubri 4-6 ripetizioni, 3 serie e 3 minuti di pausa. Il carico sale un gradino per volta. Gli altri esercizi restano uguali, con meno serie.",
    alim:"Calorie pari al fabbisogno e proteine come per la massa: non serve salire di peso.",
    bene:"È l'obiettivo più severo con le articolazioni. Una zona in attenzione tiene le ripetizioni alte di prima.",
    kpi:["Forza: esercizi principali in salita","Peso: stabile","Dolore: nessuna zona ferma"],
    stop:"Se una zona passa a ferma, o due esercizi calano, conviene tornare a ripetizioni più alte. Con bande e corpo libero il carico ha un tetto, quindi fuori casa rende meno.",
    fonti:["acsm26"], nota:"Gli studi indicano carichi intorno all'80% del massimo e 2-3 serie. Le 4-6 ripetizioni e le 6-12 serie a settimana sono una scelta del progetto."},
  defin:{n:"Definizione", s:"Perdere grasso, tenere muscolo", ok:"La definizione procede", tgt:[10,14], core:[6,10], rip:"6-10", pausa:150, peso:[-400,-200], kg:2.2, sett:8,
    serve:"A scendere di grasso conservando il muscolo che hai. Ha senso dopo la massa, o se il giro vita è salito troppo.",
    alle:"Stessi carichi di prima e qualche serie in meno: il peso sul manubrio dice al corpo di tenere il muscolo.",
    alim:"Circa 330 kcal sotto il fabbisogno, mai oltre 500. Proteine alte, circa 2,2 g per kg.",
    bene:"Con meno cibo si recupera peggio: sonno e stress contano di più, e se la forza cala l'app consiglia di fermare il taglio.",
    kpi:["Peso: fra 200 e 400 g in meno a settimana","Forza: stabile, senza cali","Giro vita: in discesa"],
    stop:"Se due esercizi principali calano, conviene tornare al fabbisogno: si sta perdendo la cosa sbagliata.",
    fonti:["murphy","iraki"], nota:"Circa 500 kcal in meno al giorno bloccano la crescita di massa magra, non della forza. Il taglio più piccolo è una scelta del progetto."},
  mant:{n:"Mantenimento", s:"Non perdere nulla", ok:"Stai mantenendo", tgt:[4,8], core:[2,6], rip:"le stesse", pausa:150, peso:[-100,100], kg:1.6, sett:8,
    serve:"A conservare i risultati nei periodi pieni: lavoro, viaggi, esami, vacanze. Non è una pausa, è la dose minima.",
    alle:"Due sedute a settimana per tutto il corpo, 2-3 serie per esercizio, stesso carico di prima. Si taglia il tempo, non il peso.",
    alim:"Calorie pari al fabbisogno e almeno 1,6 g di proteine per kg. Basta registrare i pasti principali.",
    bene:"È il momento di recuperare sonno e fastidi lasciati indietro.",
    kpi:["Sedute: 2 a settimana","Peso: stabile","Forza: stabile, senza cali"],
    stop:"Dopo 8 settimane l'app chiede se vuoi ripartire con un altro obiettivo.",
    fonti:["spiering"], nota:"Nei giovani basta una seduta a settimana, se il carico resta quello; con l'età ne possono servire due. La dose usata qui è più prudente, scelta del progetto."}
};
var MIRA_ORD=["massa","forza","defin","mant"], MIRA_SETT=[8,12,16], MIRA_TAGLIO=500, MIRA_BMI=18.5;
var MIRA_V="", MIRA_W=0;   /* quale si sta guardando, e per quante settimane */

function miraK(){ return (S.mira && MIRE[S.mira.k])? S.mira.k : "massa"; }
function miraOra(){ return MIRE[miraK()]; }
/* un corridoio in parole: 150-250, oppure da -400 a -200 */
function corT(c){ var f=function(x){ return x<0? "−"+kfmt(-x) : kfmt(x); }; return c[0]<0? "da "+f(c[0])+" a "+(c[1]>0? "+" : "")+f(c[1]) : c[0]+"-"+c[1]; }
function miraCorr(k){ return k==="massa"? ((S.target && S.target.peso) || PESO_TGT) : (k===miraK() && S.mira.corr) || MIRE[k].peso; }
pesoCorridoio=function(){ return miraCorr(miraK()); };
function miraSurplus(c){ return Math.round((c[0]+c[1])/2/7*FAB_KCAL_G/10)*10; }

/* ---------- cosa cambia nel piano: la chiama buildPlan, prima delle total body ---------- */
/* quello che il coach ha scritto dopo la scelta dell'obiettivo vale piu' dell'obiettivo */
function miraDelCoach(){
  var o={es:{}, gr:{}}, dal=S.mira && S.mira.dal; if(!dal) return o;
  (S.patches||[]).forEach(function(p){ (p.ops||[]).forEach(function(x){ var d=x._ts||p.ts;
    if(!dataOk(d) || s2d(d)<=s2d(dal)) return;
    if(x.op==="regole" && x.tgt) Object.keys(x.tgt).forEach(function(g){ o.gr[g]=1; });
    if(x.op==="set") o.es[x.n]=1;
    if(x.op==="add" && x.ex) o.es[x.ex.n]=1;
    if(x.op==="sostituisci") o.es[typeof x.con==="string"? x.con : (x.con||{}).n]=1;
    if(x.op==="seduta" && Array.isArray(x.ex)) x.ex.forEach(function(e){ if(e) o.es[e.n]=1; }); }); });
  return o;
}
function miraEs(x, k, toc){
  var m=meta(x.n), comp=m.t==="comp"; if(x.hold || (toc && toc[x.n])) return x;
  if(k==="mant"){ x.s=Math.min(x.s, comp? 3 : 2); return x; }
  if(!comp || m.sec || x.sec || x.b || m.band || !(+x.L>0)) return x;
  if(k==="forza"){ if(zoneAttenzione().some(function(z){ return esCarica(x.n, z); })) return x; x.s=Math.min(x.s, 3); x.lo=4; x.hi=6; }
  if(k==="defin"){ x.hi=Math.min(x.hi, 10); x.lo=Math.min(x.lo, 6); }
  return x;
}
function miraPiano(P){
  var k=miraK(), m=MIRE[k]; REST.comp=m.pausa; miraKpi(k);
  if(k==="massa") return P;
  var c=miraDelCoach();
  Object.keys(TGT).forEach(function(g){
    var b=TGT_BASE[g], suo=!b || TGT[g][0]!==b[0] || TGT[g][1]!==b[1];
    if(suo && (c.gr[g] || TGT[g][0]===0)) return;      /* fermo, o deciso dal coach dopo la scelta */
    TGT[g]=(g==="Core"? m.core : m.tgt).slice(); });
  Object.keys(P).forEach(function(d){ if(!/^[TE]\d$/.test(d)) (P[d].ex||[]).forEach(function(x){ miraEs(x, k, c.es); }); });
  return P;
}
/* soglie e testi dei KPI che dipendono dall'obiettivo */
function miraStabile(k){ k=k||miraK(); return k==="defin" || k==="mant"; }
var _MK=null;
function miraKpi(k){
  var d={}; KPI.forEach(function(x){ d[x.id]=x; });
  if(!_MK) _MK={p:[d.proteine.ok, d.proteine.att, d.proteine.bersaglio], f:d.forza.bersaglio, g:d.serie_gruppo.bersaglio, w:d.pendenza.bersaglio};
  var def=k==="defin", p=d.proteine;
  p.ok=def? 2 : _MK.p[0]; p.att=def? 1.6 : _MK.p[1]; p.bersaglio=def? "≥ 2,0 g/kg" : _MK.p[2];
  d.forza.bersaglio=miraStabile(k)? "nessun esercizio in calo" : _MK.f;
  d.serie_gruppo.bersaglio=k==="massa"? _MK.g : "7 gruppi su 7 nel range "+MIRE[k].tgt.join("-")+", core "+MIRE[k].core.join("-");
  d.pendenza.bersaglio=k==="massa"? _MK.w : "corridoio "+corT(miraCorr(k))+" g/sett";
}
function miraGiorni(){ return S.mira && dataOk(S.mira.dal)? giorniDa(S.mira.dal) : 999; }
(function(){
  /* un giudizio sul mese passato con il metro nuovo sarebbe falso: i primi giorni l'app lo dice */
  var kv=kpiValori; kpiValori=function(){
    var o=kv.apply(this, arguments), k=miraK(), g=miraGiorni(), nuovo=S.mira && S.mira.era && S.mira.era!==k;
    if(miraStabile(k) && o.forza.v!=null){ var f=forzaStato(), n=f.val.length-f.giu.length;
      o.forza={v:Math.round(n/f.val.length*100), txt:n+" su "+f.val.length+" stabili o in salita"+(f.giu.length? " · da guardare: "+f.giu.map(function(r){ return r.n; }).join(", ") : ""), stato:f.giu.length>=2? "ko" : f.giu.length? "att" : "ok"}; }
    if(nuovo && g<14 && o.pendenza.v!=null) o.pendenza=Object.assign({}, o.pendenza, {stato:"na", txt:o.pendenza.txt+" · obiettivo nuovo: si giudica dopo 14 giorni"});
    var w=/^sett\. (\d+)/.exec(o.serie_gruppo.txt||"");
    if(nuovo && w && +w[1]<weekOf(S.mira.dal)) o.serie_gruppo=Object.assign({}, o.serie_gruppo, {stato:"na", txt:o.serie_gruppo.txt+" · con l'obiettivo di prima"});
    return o; };
  var kb=kpiBreve; kpiBreve=function(d, v){
    if(d.id==="forza" && v.v!=null && miraStabile()){ var f=forzaStato(); return (f.val.length-f.giu.length)+"/"+f.val.length; }
    return kb(d, v); };
  /* mantenimento: due sedute, dalla settimana della scelta; un'altra struttura scelta a mano vince */
  var sd=strutturaDi; strutturaDi=function(w){
    if(miraK()==="mant" && w>=(S.mira.w||0) && (S.struttura||{})[w]===undefined) return 2;
    return sd(w); };
  var si=strutturaImposta; strutturaImposta=function(w, n){ si(w, n); if(miraK()==="mant" && !TB_CHIAVI[n]) S.struttura[w]=0; };
  /* la forza dipende dalle zone: cambiato il semaforo, si rifanno le ripetizioni */
  var zs=zonaScegli; zonaScegli=function(){ var r=zs.apply(this, arguments); if(r && miraK()==="forza") PLAN=buildPlan(); return r; };
  /* dal foglio o da un altro telefono: il piano si rifa' */
  var ca=cfgApplica; cfgApplica=function(g, v){ var p=JSON.stringify(S.mira||null), r=ca(g, v); if(JSON.stringify(S.mira||null)!==p) PLAN=buildPlan(); return r; };
})();

/* ---------- calorie e proteine ---------- */
function miraProt(k){ var pe=ultimoPeso(), base=(S.mira && S.mira.prima && S.mira.prima.prot) || (miraK()==="massa" && S.cibProt) || FAB_PROT_PIANO;
  return pe? Math.max(base, Math.ceil(MIRE[k].kg*pe/5)*5) : base; }
/* dal dispendio misurato, se c'e'; altrimenti si sposta il target di oggi della differenza fra i due corridoi */
function miraKcal(k){
  var q=fabQuadro(), ora=cibTarget().kcal, sur=miraSurplus(miraCorr(k)), dati=q.fonte==="dati";
  if(k===miraK()) return {kcal:ora, da:""};
  var v=dati? q.dispendio+sur : ora+sur-miraSurplus(pesoCorridoio()), b=q.formula.ok? q.formula.bmr : 0;
  v=Math.round(Math.max(v, b)/FAB_PASSO)*FAB_PASSO;
  return {kcal:v, da:dati? "dal consumo misurato con i tuoi dati" : "spostando il target di oggi: con 10 giornate complete di cibo il conto parte dal tuo consumo"};
}
function miraBMI(){ var a=S.profilo && +S.profilo.altezza, p=ultimoPeso(); return a && p? p/Math.pow(a/100, 2) : null; }
/* perche' non si puo' scegliere adesso, oppure "" */
function miraBlocco(k){
  if(S.draft) return "Prima chiudi la seduta in corso.";
  if(k==="defin" && miraBMI()!=null && miraBMI()<MIRA_BMI) return "Il tuo peso è già basso per la tua altezza: perdere ancora non è una buona idea senza un medico.";
  return "";
}

/* ---------- scegliere ---------- */
function miraCarichi(){
  var o={}; liftPiano().forEach(function(l){ var h=histAll(l.n).filter(function(r){ return dataOk(r.date) && r.load>0; }), u=h[h.length-1]; if(u) o[l.n]=u.load; }); return o; }
function miraPeso(){ var v=benFinestra("peso", today(), 7, true); return v.length? r1(media(v)) : null; }
function miraScegli(k, sett){
  if(!MIRE[k] || miraBlocco(k)) return false;
  var era=miraK(), v=S.mira||{}, stesso=era===k, kc=miraKcal(k).kcal, pr=miraProt(k), w=weekOf(today());
  sett=+sett||MIRE[k].sett;
  var sto=(v.sto||[]).slice(); if(v.dal) sto.push({k:era, dal:v.dal, al:today()});
  var prima=v.prima || {prot:S.cibProt||0};
  var fine=s2d(today()); fine.setDate(fine.getDate()+sett*7);
  S.mira={k:k, dal:today(), al:d2s(fine), sett:sett, peso:miraPeso(), kg:miraCarichi(), prima:prima, era:stesso? (v.era||"") : era, w:strutturaLibera(w)? w : w+1, sto:sto.slice(-12)};
  if(stesso && v.corr) S.mira.corr=v.corr;
  if(!stesso){ S.cibOff=kc-FAB_KCAL_PIANO; S.cibOffTs=today(); S.cibProt=pr; cfgTocca("cibo"); }
  cfgTocca("mira"); PLAN=buildPlan();
  if(!stesso){ if(TREND.alim!=="pendenza" && k!=="forza") TREND.alim="pendenza"; if(typeof settimanaRiadatta==="function") settimanaRiadatta("obiettivo "+MIRE[k].n.toLowerCase()); }
  return true;
}
/* le modifiche, prima del si': [cosa, adesso, dopo] */
function miraCambi(k){
  var a=miraOra(), b=MIRE[k], tg=cibTarget(), serie=function(q){ return (q==="massa"? TGT_BASE.Petto : MIRE[q].tgt).join("-"); };
  return [["Serie per gruppo a settimana", serie(miraK()), serie(k)],
    ["Ripetizioni, esercizi principali", miraK()==="mant"? "quelle del piano" : a.rip, k==="mant"? "quelle del piano" : b.rip],
    ["Pausa, esercizi principali", mmss(a.pausa), mmss(b.pausa)],
    ["Sedute a settimana", miraK()==="mant"? "2" : "come scegli tu", k==="mant"? "2" : "come scegli tu"],
    ["Calorie al giorno", kfmt(tg.kcal), kfmt(miraKcal(k).kcal)],
    ["Proteine al giorno", tg.p+" g", (k===miraK()? tg.p : miraProt(k))+" g"],
    ["Peso, g a settimana", corT(pesoCorridoio()), corT(miraCorr(k))]];
}

/* ---------- a che punto sei ---------- */
/* {da, ora, a, q 0..1, resta} oppure null se non c'e' una partenza */
function miraCorso(){
  var k=miraK(), m=S.mira, dal=m && m.dal, al=m && m.al, r=null;
  var sett=function(d1, d2){ return Math.max(0, Math.floor(ripGiorni(d1, d2)/7)); }, kgT=function(x){ return dec(r1(x))+" kg"; };
  if(!m){ /* massa senza partenza: valgono i traguardi del coach, se ci sono */
    var O=OBIETTIVI, v=O && (O.voci||[]).filter(function(x){ return x.k==="peso" && Array.isArray(x.a) && +x.da; })[0];
    if(!v || !dataOk(O.al)) return null;
    m={peso:+v.da, sett:0}; al=O.al; r=+v.a[0];
  }
  var ora=miraPeso(), c=miraCorr(k), gg=Math.max(0, ripGiorni(today(), al)), resta=gg<=0? "periodo finito" : gg<14? "mancano "+gg+" giorni" : "mancano "+Math.round(gg/7)+" settimane";
  if((k==="massa" || k==="defin") && m.peso){
    var a=r || m.peso+(c[0]+c[1])/2*m.sett/1000, q=ora==null || a===m.peso? 0 : (ora-m.peso)/(a-m.peso);
    return {da:kgT(m.peso), ora:ora==null? "–" : kgT(ora), a:kgT(a), q:Math.max(0, Math.min(1, q)), resta:resta, fine:gg<=0};
  }
  if(k==="forza" && m.kg && Object.keys(m.kg).length){
    var es=Object.keys(m.kg), su=es.filter(function(n){ return histAll(n).some(function(x){ return dataOk(x.date) && s2d(x.date)>=s2d(dal) && x.load>m.kg[n]; }); });
    return {da:"0", ora:su.length+(su.length===1? " esercizio salito" : " esercizi saliti"), a:String(es.length), q:su.length/es.length, resta:resta, fine:gg<=0};
  }
  var f=Math.min(m.sett, sett(dal, today()));
  return {da:"0", ora:f+(f===1? " settimana" : " settimane"), a:String(m.sett), q:m.sett? f/m.sett : 0, resta:resta, fine:gg<=0};
}
/* quando frenare, con i dati di adesso */
function miraFreno(){
  var k=miraK(), c=S.mira && miraCorso();
  if(c && c.fine) return "Il periodo è finito: scegli come continuare.";
  if(miraGiorni()<14 || k==="massa") return "";
  var g=forzaStato().giu;
  if(k==="defin" && g.length>=2) return "Due esercizi principali calano: conviene tornare al fabbisogno con Mantenimento.";
  if(k==="forza" && (g.length>=2 || riposiAttivi().length)) return riposiAttivi().length? "C'è una zona ferma: per ora Massa o Mantenimento sono più adatti." : "Due esercizi principali calano: conviene tornare a ripetizioni più alte con Massa.";
  return "";
}

/* ---------- la riga in Oggi e nelle aree ---------- */
function miraCarta(){
  var m=miraOra(), c=miraCorso(), f=miraFreno();
  return '<button class="card mcar" data-a="mira"><span class="between"><span class="eyebrow">Il tuo obiettivo</span><span class="sm mut">'+(c? esc(c.resta) : "imposta la partenza")+' ›</span></span><b class="mcn">'+m.n+'</b>'+
    (c? '<span class="mibar"><i style="width:'+Math.round(c.q*100)+'%"></i></span><span class="between sm mut"><span>'+esc(c.da)+'</span><b class="c-bone">'+esc(c.ora)+'</b><span>'+esc(c.a)+'</span></span>' : '<span class="sm mut">'+m.s+'</span>')+
    (f? '<span class="sm c-att">▲ '+esc(f)+'</span>' : '')+'</button>';
}
function miraRiga(area){
  var k=miraK(), m=MIRE[k], t=area==="alle"? (TGT_BASE && k==="massa"? "10-20" : m.tgt.join("-"))+" serie per gruppo, "+(k==="mant"? "due sedute" : m.rip+" ripetizioni")
    : kfmt(cibTarget().kcal)+" kcal e "+cibTarget().p+" g di proteine";
  return '<button class="mrig" data-a="mira"><span><b>Obiettivo '+m.n.toLowerCase()+'</b>: '+esc(t)+'</span><i>›</i></button>';
}

/* ---------- la pagina ---------- */
function miraFonti(m){ return m.fonti.map(function(id){ var f=FONTI[id]; return f? '<a href="'+f.u+'" target="_blank" rel="noopener">'+esc(f.t.split(" · ")[0])+'</a>' : ""; }).filter(Boolean).join(" · "); }
function viewMira(){
  var ora=miraK(), k=MIRE[MIRA_V]? MIRA_V : ora, m=MIRE[k], suo=k===ora, c=miraCorso(), bl=miraBlocco(k), sett=MIRA_W||m.sett, kc=miraKcal(k);
  var h=topbar("Obiettivo", "Uno per volta, sopra le tre aree")+
    '<section class="ahero"><div class="wrap"><h2 class="hh">'+miraOra().n+'</h2><p>'+miraOra().s+(c? '. '+esc(c.resta.replace(/^./, function(x){ return x.toUpperCase(); }))+'.' : '.')+'</p>'+
    (c? '<div class="mcor"><span class="mibar"><i style="width:'+Math.round(c.q*100)+'%"></i></span><div class="between sm"><span>'+esc(c.da)+'</span><b>'+esc(c.ora)+'</b><span>'+esc(c.a)+'</span></div></div>' : '')+'</div></section><div class="wrap">';
  var fr=miraFreno(); if(fr) h+='<div class="flag mt12"><b>▲</b><div>'+esc(fr)+'</div></div>';
  h+='<div class="mscel" role="group" aria-label="Quale obiettivo guardare">'+MIRA_ORD.map(function(x){ return '<button class="'+(x===k? "on" : "")+'" aria-pressed="'+(x===k)+'" data-a="miravedi" data-v="'+x+'"><b>'+MIRE[x].n+'</b><span>'+(x===ora? "in corso" : MIRE[x].s)+'</span></button>'; }).join("")+'</div>';
  h+='<h2 class="ah2">A cosa serve</h2><p class="m0">'+m.serve+'</p><h2 class="ah2">Come agisce</h2><div class="card mag">'+
    [["alle","Allenamento"],["alim","Alimentazione"],["bene","Benessere"]].map(function(x){ return '<div><i class="p-'+x[0]+'"></i><div><b>'+x[1]+'</b><p>'+m[x[0]]+'</p></div></div>'; }).join("")+'</div>';
  h+='<h2 class="ah2">'+(suo? "Nel tuo piano adesso" : "Cosa cambia nel tuo piano")+'</h2><div class="card"><table class="mtab">'+(suo? '' : '<thead><tr><th></th><th>adesso</th><th>dopo</th></tr></thead>')+'<tbody>'+
    miraCambi(k).map(function(r){ return '<tr><th scope="row">'+r[0]+'</th>'+(suo? '' : '<td>'+esc(r[1])+'</td>')+'<td class="'+(!suo && r[1]!==r[2]? "c-act" : "")+'"><b>'+esc(r[2])+'</b></td></tr>'; }).join("")+'</tbody></table>'+
    (suo? '' : '<div class="xs mut mt8">Calorie calcolate '+kc.da+'.'+(k==="defin"? ' Con problemi ai reni, senti il medico prima di alzare le proteine.' : '')+(ora==="forza" && k==="massa"? ' Il primo giorno scendi di carico finché riesci a fare almeno 8 ripetizioni.' : '')+' Storico, carichi e zone del corpo restano.</div>')+'</div>';
  h+='<h2 class="ah2">Come capisci se funziona</h2><div class="card mkp">'+m.kpi.map(function(x){ var p=x.split(": "); return '<div><b>'+p[0]+'</b><span>'+p[1]+'</span></div>'; }).join("")+'</div>'+
    '<h2 class="ah2">Quando frenare</h2><p class="m0">'+m.stop+'</p>';
  h+='<h2 class="ah2">Per quanto tempo</h2><div class="pills fwrap">'+MIRA_SETT.map(function(n){ return '<button class="pill'+(n===sett? " on" : "")+'" aria-pressed="'+(n===sett)+'" data-a="mirasett" data-v="'+n+'">'+n+' settimane</button>'; }).join("")+'</div>';
  h+=bl? '<div class="flag info mt16"><b>!</b><div>'+bl+'</div></div>' : '<button class="btn '+(suo? "ghost" : "pri")+' mt16" data-a="mirasi" data-v="'+k+'">'+(suo? (S.mira? "Riparti da oggi" : "Parti da oggi") : "Passa a "+m.n.toLowerCase())+'</button>';
  if(!suo) h+='<button class="btn ghost mt8" data-a="miravedi" data-v="'+ora+'">Resto su '+miraOra().n.toLowerCase()+'</button>';
  h+='<div class="xs mut mt16">Fonti: '+miraFonti(m)+'. '+m.nota+'</div>';
  var st=(S.mira && S.mira.sto)||[];
  if(st.length) h+='<h2 class="ah2">Prima di questo</h2><div class="card sm">'+st.slice().reverse().map(function(x){ return '<div class="spg"><b>'+(MIRE[x.k]||{n:x.k}).n+'</b> <span class="mut">dal '+esc(x.dal)+' al '+esc(x.al)+'</span></div>'; }).join("")+'</div>';
  return h+'<button class="btn ghost mt16" data-a="nav" data-v="oggi">Torna a Oggi</button><div class="sesfondo"></div></div>';
}
document.addEventListener("click", async function(ev){
  var el=ev.target.closest && ev.target.closest('[data-a^="mira"]'); if(!el) return;
  var a=el.dataset.a, v=el.dataset.v;
  if(a==="mira"){ MIRA_V=""; MIRA_W=0; vaiA("mira"); render(); return; }
  if(a==="miravedi"){ MIRA_V=v; MIRA_W=0; window._sy=window.scrollY; render(); return; }
  if(a==="mirasett"){ MIRA_W=+v; window._sy=window.scrollY; render(); return; }
  if(a==="mirasi"){ var era=miraK(); if(!miraScegli(v, MIRA_W)) return;
    MIRA_V=""; MIRA_W=0; await save(); window._sy=0; render(); if(SYNC.on()) doPush(false);
    toast(era===v? "Si riparte da oggi" : "Obiettivo: "+MIRE[v].n.toLowerCase()+". Piano, calorie e proteine sono aggiornati"); }
});
