/* ============================================================
   DATI E KPI — cosa misurare, quando, e con quale bersaglio
   Il dizionario KPI sta in 01-dati.js. Qui si calcolano i valori,
   si disegna il cruscotto e l'agenda di cosa registrare oggi.
   ============================================================ */

/* ---------- serie indirette: valgono mezza serie (Pelland 2024) ---------- */
var IND={
  "Floor Press manubri":["Tricipiti","Spalle"], "Floor Press (volume)":["Tricipiti","Spalle"],
  "Push-up":["Tricipiti","Spalle"], "Push-up piedi rialzati":["Tricipiti","Spalle"], "Push-up piedi rialzati con banda":["Tricipiti","Spalle"],
  "Chest Press manubri":["Tricipiti","Spalle"], "Incline Press manubri":["Tricipiti","Spalle"], "Push-up piedi rialzati o deficit":["Tricipiti","Spalle"],
  "Shoulder Press manubri":["Tricipiti"], "Shoulder press con banda":["Tricipiti"], "Pike push-up":["Tricipiti"],
  "Push-up stretti":["Petto"],
  "Rematore manubri":["Bicipiti"], "Rematore manubri (volume)":["Bicipiti"], "Rematore un braccio manubrio":["Bicipiti"],
  "Band row seduto":["Bicipiti"], "Band row un braccio":["Bicipiti"], "Rematore al telaio della porta":["Bicipiti"], "Band pull-down":["Bicipiti"],
  "Face pull":["Dorso"], "Reverse Fly":["Dorso"], "Band pull-apart":["Dorso"], "Y-T-W a busto inclinato":["Dorso"]
};
/* ---------- serie dure ----------
   L'unita' di volume non e' l'attrezzo ma lo sforzo: con carichi leggeri la crescita
   muscolare e' simile a quella coi carichi pesanti SE le serie sono vicine al cedimento
   (Schoenfeld 2017). Una serie chiusa a RIR 0-3 conta 1; chiusa a RIR 4 o piu' (serie
   comoda) conta 0,5. Senza RIR (dati di prima, tenute) conta 1.
   La soglia e' una scelta del progetto, non di una fonte. */
var RIR_DURA=3, PESO_LEGGERA=0.5;
function pesoSerie(r, j){
  var v=(r.rirs && r.rirs[j]!=null && r.rirs[j]!=="") ? +r.rirs[j] : null;
  if(v==null || meta(r.ex).sec) return 1;
  return v>RIR_DURA ? PESO_LEGGERA : 1;
}
function serieRiga(r){ var n=0; (r.reps||[]).forEach(function(x,j){ n+=pesoSerie(r,j); }); return r.side ? n/2 : n; }
/* un esercizio unilaterale e' UNA serie per il muscolo: le righe sx e dx descrivono lo stesso lavoro */
function serieGruppo(righe){
  var grp={};
  righe.forEach(function(r){
    var g=meta(r.ex).g, n=serieRiga(r);
    grp[g]=(grp[g]||0)+n;
    (IND[r.ex]||[]).forEach(function(g2){ grp[g2]=(grp[g2]||0)+n*0.5; });
  });
  Object.keys(grp).forEach(function(g){ grp[g]=Math.round(grp[g]*2)/2; });
  return grp;
}
/* quante serie sono dure sul totale (conteggio grezzo, senza il fattore indiretto) */
function serieDure(righe){
  var tot=0, dure=0;
  righe.forEach(function(r){ if(meta(r.ex).sec) return;
    var f=r.side? 0.5 : 1; (r.reps||[]).forEach(function(x,j){ tot+=f; if(pesoSerie(r,j)===1) dure+=f; }); });
  return {tot:tot, dure:dure, pct: tot? Math.round(dure/tot*100) : null};
}

/* ---------- carico sollevato, per modalita' ----------
   pesi: kg esatti (carico x ripetizioni).
   bande: kg stimati dalla banda (BANDKG, valore nominale) con un fattore perche' la
          tensione reale dipende da quanto la allunghi: stima del progetto.
   corpo libero: kg stimati come quota del tuo peso. Solo per il push-up c'e' una
          misura (Suprak 2011: circa 69-75% del peso); le altre quote sono stime
          del progetto, da affinare. Le tenute e il core non hanno un carico. */
var BAND_K=0.7;
var QUOTA_PESO={"Push-up":0.72, "Push-up stretti":0.72, "Push-up piedi rialzati":0.8, "Push-up piedi rialzati con banda":0.8,
  "Pike push-up":0.7, "Rematore al telaio della porta":0.45, "Box squat alla sedia 3s":0.85, "Bulgarian split squat 3s":0.85,
  "Affondi indietro":0.85, "Hip hinge una gamba":0.8, "Hip thrust a una gamba":0.6, "Calf raise monopodalico":1, "Calf raise":1, "Calf raise (BW)":1};
function caricoRiga(r){
  var reps=(r.reps||[]).reduce(function(a,b){ return a+b; },0), m=meta(r.ex);
  if(m.sec || m.t==="core" || !reps) return {tipo:"", kg:0};
  if(r.band) return {tipo:"bande", kg:(BANDKG[r.band]||0)*BAND_K*reps, stima:true};
  if(r.load>0) return {tipo:"pesi", kg:volumeRiga(r)};
  var q=QUOTA_PESO[r.ex], pe=ultimoPeso()||66;
  if(q) return {tipo:"corpo", kg:q*pe*reps*(r.side?0.5:1), stima:true};
  return {tipo:"", kg:0};
}
function caricoSettimana(righe){
  var o={pesi:0, bande:0, corpo:0};
  righe.forEach(function(r){ var c=caricoRiga(r); if(c.tipo) o[c.tipo]+=c.kg; });
  return {pesi:Math.round(o.pesi), bande:Math.round(o.bande), corpo:Math.round(o.corpo), tot:Math.round(o.pesi+o.bande+o.corpo)};
}

/* ---------- cambio della misura (proposta 33, regola 8) ----------
   Il 07/11/2026 il Helio Ring e' passato al firmware 2.9.0.1 (HybridCharge al posto
   di Readiness; ultimo Readiness registrato il 06/11). Dopo un cambio di sensore o
   di firmware HRV e FC a riposo non si confrontano con le notti di prima: fascia,
   mediane e norme usano solo le notti dalla stessa parte del cambio. */
var CAMBIO_MISURA="07/11/2026";
var CAMPI_MISURA={hrv:true, rhr:true};
function stessaMisura(campo, rif, data){
  if(!CAMBIO_MISURA || !CAMPI_MISURA[campo]) return true;
  var c=s2d(CAMBIO_MISURA).getTime();
  return (s2d(rif).getTime()>=c) === (s2d(data).getTime()>=c);
}
/* riferimento fisso: mediana delle prime 28 notti dopo il cambio, poi bloccato.
   Con 14-27 notti e' provvisorio; sotto le 14 non c'e'. */
var RIF_NOTTI=28, RIF_MIN=14, CALO_LENTO=0.15;
function hrvRiferimento(){
  if(!CAMBIO_MISURA) return null;
  var c=s2d(CAMBIO_MISURA).getTime();
  var v=S.ben.filter(function(b){ return b.hrv && dataOk(b.date) && plaus("hrv", b.hrv) && s2d(b.date).getTime()>=c; })
    .sort(function(a,b){ return s2d(a.date)-s2d(b.date); }).slice(0, RIF_NOTTI).map(function(b){ return +b.hrv; });
  if(v.length<RIF_MIN) return null;
  return {v:Math.round(mediana(v)), n:v.length, provv:v.length<RIF_NOTTI};
}
/* calo lento: media dei 14 giorni piu' del 15% sotto il riferimento fisso.
   E' solo un avviso: non entra nel giorno rosso e non propone di fermare i carichi. */
function hrvCaloLento(date){
  date=date||today();
  var r=hrvRiferimento(); if(!r) return null;
  var u=benFinestra("hrv", date, 14, true); if(u.length<7) return null;
  var m=media(u);
  return {rif:r.v, provv:r.provv, n:r.n, m14:Math.round(m), scarto:Math.round((m/r.v-1)*100), calo: m < r.v*(1-CALO_LENTO)};
}
function hrvCaloTesto(c){
  return "HRV in calo lento: media dei 14 giorni "+c.m14+" contro il riferimento "+c.rif+(c.provv?" (provvisorio)":"")+", "+c.scarto+"%. "+
    "Non cambia la seduta: guarda sonno, alcol, stress e malanni; se dura, parlane col medico.";
}

/* HybridCharge nel tempo: media dei 7 giorni contro la tua norma (mediana dei 60 giorni
   precedenti, almeno 14 mattine). Le fasce di Zepp sono uguali per tutti, la norma e' tua.
   Solo lettura: non entra nello stato di oggi ne' nell'indice, per non contare due volte
   sonno, HRV e FC da cui e' calcolato. */
var HC_SCARTO=10;
function hcStato(date){
  date=date||today();
  var base=benFinestra("hc", date, 60, false); if(base.length<14) return null;
  var u=benFinestra("hc", date, 7, true); if(u.length<4) return null;
  var norma=Math.round(mediana(base)), m7=Math.round(media(u)), d=m7-norma;
  return {m7:m7, norma:norma, scarto:d, n:base.length, trend: d<=-HC_SCARTO? "sotto" : d>=HC_SCARTO? "sopra" : "dentro"};
}
function hcTesto(x){
  if(!x) return "";
  return "HybridCharge, 7 giorni: "+x.m7+" · tua norma "+x.norma+" ("+(x.scarto>0?"+":"")+x.scarto+")"+
    (x.trend==="sotto"? ": sotto il tuo solito, guarda sonno, stress e carico della settimana" : x.trend==="sopra"? ": sopra il tuo solito" : "");
}

/* ---------- serie storiche del benessere ---------- */
/* bruciore di stomaco (4.16): refln = la notte appena passata (si segna al mattino),
   refl = il giorno, dopo i pasti e fino a quando vai a letto (si segna la sera).
   Prima della 4.16 refl contava giorno e notte insieme: refln vuoto e refl vale per tutti e due.
   Il bruciore di un giorno, per KPI e grafici, e' il piu' alto dei due. */
function reflDi(b){
  if(!b) return null;
  var a=(b.refl==null||b.refl==="")? null : +b.refl, n=(b.refln==null||b.refln==="")? null : +b.refln;
  return a==null? n : n==null? a : Math.max(a, n);
}
/* il valore di un campo del benessere: "reflmax" e' il bruciore del giorno, gli altri sono le colonne */
/* in breve: «notte 2 · giorno 0», o il valore solo prima della 4.16 */
function reflTxt(b){ if(!b) return "–"; if(b.refln==null||b.refln==="") return b.refl==null? "–" : String(b.refl); return "notte "+b.refln+" · giorno "+(b.refl==null?"–":b.refl); }
function benVal(b, campo){ return campo==="reflmax"? reflDi(b) : b[campo]; }
function benFinestra(campo, fino, giorni, incluso){
  var t1=s2d(fino).getTime()+(incluso?86400000:0), t0=s2d(fino).getTime()-giorni*86400000+(incluso?86400000:0);
  return S.ben.filter(function(b){
    var v=benVal(b, campo);
    if(v==null || v==="" || !dataOk(b.date)) return false;
    if(PLAUS[campo] && !plaus(campo, v)) return false;
    if(!stessaMisura(campo, fino, b.date)) return false;
    var t=s2d(b.date).getTime(); return t>=t0 && t<t1;
  }).map(function(b){ return +benVal(b, campo); });
}
/* HRV: fascia normale dei 60 giorni precedenti sul logaritmo, media mobile a 7 giorni (Plews) */
function hrvStato(date){
  date=date||today();
  var base=benFinestra("hrv", date, 60, false).map(Math.log);
  if(base.length<14) return null;
  var mu=media(base), sd=Math.sqrt(media(base.map(function(x){ return (x-mu)*(x-mu); })));
  sd=Math.max(sd, 0.05);
  var ult=benFinestra("hrv", date, 7, true).map(Math.log);
  var m7=ult.length>=3 ? media(ult) : null;
  var b=benOn(date), oggi=(b && b.hrv && plaus("hrv", b.hrv)) ? Math.log(b.hrv) : null;
  return {mu:mu, sd:sd, norma:Math.round(Math.exp(mu)), basso:Math.round(Math.exp(mu-0.5*sd)), alto:Math.round(Math.exp(mu+0.5*sd)),
    m7:m7, m7v: m7==null? null : Math.round(Math.exp(m7)), n7:ult.length,
    oggiBasso: oggi!=null && oggi < mu-sd,
    trend: m7==null ? null : (m7 < mu-0.5*sd ? "sotto" : (m7 > mu+0.5*sd ? "sopra" : "dentro"))};
}
/* FC a riposo: mediana degli ultimi 60 giorni (prima: di tutto lo storico, che cambia con la forma) */
function rhrNorma(exclDate){
  var d=exclDate||today(), v=benFinestra("rhr", d, 60, false);
  if(v.length>=3) return Math.round(mediana(v));
  return medBase("rhr", exclDate);
}

/* ---------- valori dei KPI ---------- */
function ultimoPeso(){
  var p=S.ben.filter(function(b){ return b.peso>0 && dataOk(b.date); }).sort(function(a,b){ return s2d(b.date)-s2d(a.date); })[0];
  if(p) return p.peso;
  var m=ultimoValido(S.mis); return m && m.peso ? m.peso : null;
}
/* 5.11 · vita/torace (richiesta di Filippo del 20/12/2026): in fase di massa conta l'andamento.
   Non e' un indice di salute validato (la salute la dice vita/altezza, NICE): niente soglia fissa.
   Rumore: misurandosi da soli si sbaglia da 0,2 a 1,9 cm (Barrios 2016); con un torace di circa
   100 cm, 1 cm di vita sposta il rapporto di 0,01. Sotto 0,01 e' stabile.
   Giallo: sale piu' di 0,01 dall'ultima misura. Rosso: sale da tre misure, piu' di 0,01 in tutto,
   nessun passo in discesa, e il peso non scende: il surplus e' troppo aggressivo. */
var VT_RUMORE=0.01;
function vtMisure(){
  return (S.mis||[]).filter(function(m){ return m.vita>0 && m.torace>0 && dataOk(m.date); })
    .sort(function(a,b){ return s2d(a.date)-s2d(b.date); })
    .map(function(m){ return {date:m.date, vita:+m.vita, torace:+m.torace, peso:m.peso>0? +m.peso : null, vt:Math.round(m.vita/m.torace*1000)/1000}; });
}
function vtFmt(x){ return dec((+x).toFixed(3)); }
function vtStato(){
  var p=vtMisure(), n=p.length;
  if(!n) return {v:null, txt:"servono vita e torace nella stessa misura", stato:"na", p:p};
  var u=p[n-1];
  if(n<2) return {v:u.vt, txt:vtFmt(u.vt)+" · con la prossima misura si vede l'andamento", stato:"na", p:p};
  var a=p[n-2], z=n>=3? p[n-3] : null, d=Math.round((u.vt-a.vt)*1000)/1000;
  var ko=!!(z && u.vt-z.vt>VT_RUMORE+1e-9 && u.vt>=a.vt && a.vt>=z.vt && !(z.peso!=null && u.peso!=null && u.peso<z.peso));
  var att=!ko && d>VT_RUMORE+1e-9;
  var cm=function(x, y){ var v=Math.round((y-x)*10)/10; return v===0? "uguale" : (v>0?"+":"−")+dec(Math.abs(v))+" cm"; };
  var txt=vtFmt(u.vt)+" · "+(d===0? "uguale all'ultima misura" : (d>0?"+":"−")+vtFmt(Math.abs(d))+" dall'ultima misura")+
    (ko? " · sale da tre misure" : att? " · oltre l'errore di misura" : (d<-VT_RUMORE-1e-9? " · in calo" : " · stabile"))+
    " · vita "+cm(a.vita, u.vita)+", torace "+cm(a.torace, u.torace);
  return {v:u.vt, d:d, txt:txt, stato:ko? "ko" : att? "att" : "ok", p:p};
}
/* le ultime misure in tabella, la piu' recente in alto: si vede quale delle due si e' mossa */
function vtTabella(p){
  return '<table class="ctab mt8"><thead><tr><th>Misura</th><th>Vita</th><th>Torace</th><th>V/T</th><th>Peso</th></tr></thead><tbody>'+
    p.slice(-8).reverse().map(function(m){ return '<tr><td>'+esc(m.date.slice(0,5))+'</td><td>'+dec(m.vita)+'</td><td>'+dec(m.torace)+'</td><td>'+vtFmt(m.vt)+'</td><td>'+(m.peso? dec(m.peso) : '–')+'</td></tr>'; }).join("")+
    '</tbody></table>';
}
function pesoCorridoio(){ return (S.target && S.target.peso) || PESO_TGT; }
function mediaUltimi(campo, giorni){ var v=benFinestra(campo, today(), giorni||7, true); return v.length? media(v) : null; }
function statoSoglia(def, v){
  if(v==null || isNaN(v)) return "na";
  if(def.verso==="su") return v>=def.ok ? "ok" : v>=def.att ? "att" : "ko";
  if(def.verso==="giu") return v<=def.ok ? "ok" : v<=def.att ? "att" : "ko";
  if(def.verso==="scarto") return Math.abs(v)<=def.ok ? "ok" : Math.abs(v)<=def.att ? "att" : "ko";
  if(def.verso==="scarto+") return v<=def.ok ? "ok" : v<=def.att ? "att" : "ko";
  return "na";
}
function kpiValori(){
  /* i KPI settimanali si leggono sull'ultima settimana conclusa: quella in corso
     sembrerebbe sempre in ritardo. Se la settimana in corso e' gia' a bersaglio, vale lei. */
  var w=weekOf(today()), ws=weeks(), wq = weekDone(w).ok ? w : w-1;
  if(ws.indexOf(wq)<0) wq = ws.filter(function(x){ return x<=w; }).pop() || w;
  var sw="sett. "+wq+" · ";
  var k=kpi(wq), out={}, D={}; KPI.forEach(function(x){ D[x.id]=x; });
  var put=function(id, v, txt, stato){ out[id]={v:v, txt:txt, stato: stato || statoSoglia(D[id], v)}; };
  put("aderenza", (ws.length && k.previste)? k.ader : null, sw+k.n+" su "+k.previste+(k.previste!==k.target? " previste dal piano" : ""));
  var nel=0, fuori=[]; conSettimana(wq, function(){ Object.keys(TGT).forEach(function(g){ var v=k.grp[g]||0, t=TGT[g]; if(v>=t[0] && v<=t[1]) nel++; else fuori.push(g+" "+dec(v)); }); });
  put("serie_gruppo", (ws.length? nel : null), sw+nel+" su "+Object.keys(TGT).length+(fuori.length? " · fuori: "+fuori.join(", ") : ""));
  put("serie_dure", k.dure.pct, k.dure.pct==null? "–" : sw+k.dure.pct+"% ("+dec(k.dure.dure)+" su "+dec(k.dure.tot)+")");
  put("top_range", k.top, k.top==null? "–" : sw+k.top+"%");
  var cN=0, c0=0; ws.slice(-2).forEach(function(x){ var kk=kpi(x); cN+=kk.rirN; c0+=kk.rir0; });
  put("cedimenti", cN? c0 : null, cN? c0+" su "+cN : "nessun RIR registrato");
  var lim=Date.now()-28*86400000, rec=prBoard().filter(function(x){ return s2d(x.date).getTime()>=lim; }).length;
  put("record", ws.length? rec : null, String(rec));
  put("durata", k.dur, k.dur? sw+k.dur+" min" : "–");
  put("asimmetria", ws.length? k.asim : null, sw+k.asim+"%");
  var sl=weightSlope(), cor=pesoCorridoio(), pe=ultimoPeso();
  var lett = pe ? Math.round(pe*2.5)+"-"+Math.round(pe*5)+" g per il tuo peso" : "";
  var slb=weightSlopeBreve();
  put("pendenza", sl.ok? sl.g : null, sl.ok? (sl.g>0?"+":"")+sl.g+" g/sett in 28 giorni · corridoio "+cor[0]+"-"+cor[1]+(lett?" · letteratura "+lett:"")+(slb.ok? " · ultimi 14 giorni "+(slb.g>0?"+":"")+slb.g : "") : (sl.why||"dati insufficienti"),
      !sl.ok? "na" : (sl.g>=cor[0] && sl.g<=cor[1]) ? "ok" : "att");
  var cw=cibWeek(), tg=cibTarget();
  if(cw && !cw.n) cw=null;   /* solo giornate con voci ancora stimate: non bastano */
  var prot = (cw && pe) ? r1(cw.p*BLK.p/pe) : null;
  put("proteine", prot, prot==null? "–" : dec(prot)+" g/kg ("+Math.round(cw.p*BLK.p)+" g)");
  var kc = cw ? cw.kcal : null;
  var sc = (kc && cw.n>=4) ? Math.round((kc/tg.kcal-1)*100) : null;
  put("kcal", sc, kc? kc+" kcal su "+tg.kcal+(cw.n<4? " · solo "+cw.n+" giornate complete" : " ("+(sc>0?"+":"")+sc+"%) · "+cw.n+" giornate complete") : "–");
  var gc=S.ben.filter(function(b){ return (b.cibP||b.cibC||b.cibG) && dataOk(b.date) && giorniDa(b.date)>=0 && giorniDa(b.date)<7; }).length;
  put("giorni_cibo", gc, gc+" su 7");
  var m=ultimoValido(S.mis), alt=S.profilo && +S.profilo.altezza;
  var whtr=(m && m.vita && alt) ? Math.round(m.vita/alt*1000)/1000 : null;
  put("vita_altezza", whtr, whtr==null? (alt? "manca la vita" : "inserisci l'altezza") : String(whtr).replace(".",","));
  var vts=vtStato(); put("vita_torace", vts.v, vts.txt, vts.stato);
  var hs=hrvStato(today());
  put("hrv7", hs&&hs.m7v, hs? (hs.m7v==null? "servono 3 notti in 7 giorni" : hs.m7v+" · fascia "+hs.basso+"-"+hs.alto) : "servono 14 notti in 60 giorni",
      !hs||hs.trend==null ? "na" : hs.trend==="sotto" ? "att" : "ok");
  var f7=mediaUltimi("rhr",7), fn=rhrNorma(today()), fsc=(f7&&fn)? Math.round((f7/fn-1)*100) : null;
  put("fc7", fsc, f7? Math.round(f7)+" bpm · norma "+fn : "–");
  var s7=mediaUltimi("sonno",7); put("sonno7", s7==null?null:r1(s7), s7==null? "–" : sonnoTxt(s7));
  var st7=mediaUltimi("stress",7); put("stress7", st7==null?null:r1(st7), st7==null? "–" : dec(r1(st7)));
  var rf7=mediaUltimi("reflmax",7); put("reflusso7", rf7==null?null:r1(rf7), rf7==null? "–" : dec(r1(rf7)));
  var dg=dolGiorni(7).filter(function(g){ return g.compilato; }), dm=dg.length? media(dg.map(function(g){ return g.max; })) : null;
  var ds=S.sess.filter(function(s){ return dataOk(s.date) && giorniDa(s.date)<14; }).map(function(s){ return dolMax(dolDi(s,"dolz","dol")); }).filter(function(v){ return v>0; });
  var dsMax=ds.length? Math.max.apply(null, ds) : null, zf=dolZoneFrequenti(14, 1)[0];
  put("dolore", dm==null? dsMax : r1(dm), (dm==null?"mattina –":"mattina "+dec(r1(dm)))+(dsMax==null?"":" · seduta max "+dsMax)+(zf? " · più spesso: "+zonaNome(zf.z).toLowerCase() : ""),
      (dsMax!=null && dsMax>5) ? "ko" : statoSoglia(D.dolore, dm==null? null : dm));
  var pw=S.ben.filter(function(b){ return b.passi; }).slice(-1)[0];
  put("passi", pw? pw.passi : null, pw? kfmt(pw.passi) : "–");
  var ip=S.ben.filter(function(b){ return b.ipo!=null && b.ipo!==""; }).slice(-1)[0];
  put("ipopnea", ip? +ip.ipo : null, ip? dec(ip.ipo)+"/h" : "–");
  var ml=mobLast(), dmax=null;
  if(ml) MOB.filter(function(t){ return t.bi; }).forEach(function(t){ var d=mobAsym(ml,t.k); if(d!==null) dmax=Math.max(dmax||0, Math.abs(d)); });
  put("mobilita", dmax, dmax==null? "–" : dec(dmax));
  var mat=0; for(var i=0;i<7;i++){ var dd=new Date(); dd.setDate(dd.getDate()-i); if(mattinaFatta(benOn(d2s(dd)))) mat++; }
  put("completezza", mat, mat+" su 7");
  var cm=mediaUltimi("camm",7); put("camminate", cm==null?null:r1(cm), cm==null? "–" : dec(r1(cm)));
  var sv=sveltaSettimana(); put("svelta", sv.segnate? sv.fatte : null, sv.segnate? sv.fatte+" su 7" : "–");
  if(typeof aerobKpi==="function") aerobKpi(put);
  return out;
}
/* camminata svelta (regola 76): quante negli ultimi 7 giorni, e quante sere l'hanno segnata (Si' o No) */
function sveltaSettimana(fino){
  var f=fino? s2d(fino) : new Date(), fatte=0, segnate=0;
  for(var i=0;i<7;i++){ var d=new Date(f.getTime()); d.setDate(d.getDate()-i); var b=benOn(d2s(d));
    if(b && b.svelta!=null){ segnate++; if(b.svelta) fatte++; } }
  return {fatte:fatte, segnate:segnate};
}
function giorniDa(s){ return Math.round((new Date().setHours(0,0,0,0)-s2d(s).getTime())/86400000); }

/* ---------- il cruscotto ---------- */
var STATO_COL={ok:"var(--ok)", att:"var(--amb)", ko:"var(--alert)", na:"var(--dim)"};
function cardCruscotto(){
  var val=kpiValori(), aree=[], h='<div class="card"><div class="between"><div class="eyebrow glow">Cruscotto</div>';
  var cont={ok:0,att:0,ko:0}; KPI.forEach(function(d){ var s=val[d.id].stato; if(cont[s]!=null) cont[s]++; });
  h+='<div class="xs b7"><span class="c-ok">'+cont.ok+' ok</span> · <span class="c-att">'+cont.att+'</span> · <span class="c-stop">'+cont.ko+'</span></div></div>';
  KPI.forEach(function(d){ if(aree.indexOf(d.area)<0) aree.push(d.area); });
  aree.forEach(function(a){
    h+='<div class="kar">'+esc(a)+'</div>';
    KPI.filter(function(d){ return d.area===a; }).forEach(function(d){
      var v=val[d.id];
      h+='<button class="krow" data-a="kpi" data-v="'+d.id+'"><i style="background:'+STATO_COL[v.stato]+'"></i>'+
         '<span class="kn">'+esc(d.nome)+'</span>'+kpiSpark(d.id)+'<span class="kv">'+esc(kpiBreve(d,v))+'</span></button>';
    });
  });
  h+='<div class="xs mut mt8">Tocca una riga per la definizione, il bersaglio e la fonte. Grigio = dato non ancora sufficiente.</div></div>';
  return h;
}
/* il valore in poche cifre, per la riga del cruscotto */
function kpiBreve(d,v){
  if(v.v==null) return "–";
  var u=d.unita||"", x=v.v;
  if(d.id==="serie_gruppo") return x+"/7";
  if(d.id==="pendenza") return (x>0?"+":"")+kfmt(x)+" g/sett";
  if(d.id==="kcal") return (x>0?"+":"")+x+"%";
  if(d.id==="fc7") return String(v.txt).split(" · ")[0];
  if(d.id==="passi") return kfmt(x);
  if(d.id==="vita_altezza" || d.id==="vita_torace") return dec(x);
  if(u==="%") return x+"%";
  if(u.charAt(0)==="/") return dec(x)+u;
  return dec(x)+(u? " "+u : "");
}
function kpiSheet(id){
  var d=KPI.filter(function(x){ return x.id===id; })[0]; if(!d) return;
  var v=kpiValori()[id], fonti=(d.fonti||[d.fonte]).map(function(f){ return FONTI[f]; }).filter(Boolean);
  sheet('<div class="eyebrow">'+esc(d.area)+' · '+esc(d.freq)+'</div><h2 class="my4-12">'+esc(d.nome)+'</h2>'+
    '<div class="stat"><div class="v" style="color:'+STATO_COL[v.stato]+'">'+esc(v.txt)+'</div></div>'+
    '<div class="gsez"><div class="eyebrow glow">Andamento</div>'+kpiGrafico(id)+'</div>'+
    '<div class="gsez"><div class="eyebrow glow">Come si calcola</div><div class="sm">'+esc(d.come)+'</div></div>'+
    '<div class="gsez"><div class="eyebrow c-ok">Bersaglio</div><div class="sm">'+esc(d.bersaglio)+'</div></div>'+
    '<div class="gsez"><div class="eyebrow amb">Fonte</div>'+fonti.map(function(f){
      return '<div class="sm">'+(f.u? '<a href="'+esc(f.u)+'" target="_blank" rel="noopener" class="c-act">'+esc(f.t)+'</a>' : esc(f.t))+'</div>'; }).join("")+'</div>'+
    '<div class="xs mut mt12">Chiave per il foglio e per il coach: <b>'+esc(d.id)+'</b> (scheda App_KPI).</div>'+
    '<button class="btn mt16" data-a="x">Chiudi</button>');
}
/* righe per il foglio: definizione e valore attuale, una per KPI */
function kpiRows(){
  var val=kpiValori(), oggi=today();
  return KPI.map(function(d){ var v=val[d.id], f=FONTI[d.fonte]||{};
    return {k:d.id, area:d.area, nome:d.nome, unita:d.unita, frequenza:d.freq, come:d.come, bersaglio:d.bersaglio,
      fonte:f.t||"", link:f.u||"", valore:(v.v==null?"":v.v), testo:v.txt, stato:{ok:"ok",att:"attenzione",ko:"fuori",na:"dati insufficienti"}[v.stato], agg:oggi}; });
}

/* ---------- agenda: cosa registrare oggi, e quando ---------- */
function oraMin(){ var d=new Date(); return d.getHours()*60+d.getMinutes(); }
function hm(s){ var a=String(s||"0:0").split(":"); return (+a[0]||0)*60+(+a[1]||0); }
/* letto (4.16): quando vai a dormire, circa. Serve a cena, caffe' e camminata; la sera e' l'ora del modulo */
function orari(){ return Object.assign({mattina:"07:30", sera:"21:30", domenica:"18:00", letto:"22:30"}, S.orari||{}); }
function mattinaFatta(b){ return !!(b && (b.hrv||b.rhr||b.sonno||b.hc!=null&&b.hc!==""||b.peso)); }
function seraFatta(b){ return !!(b && (b.refl!=null || b.stress!=null || b.mente!=null || b.camm!=null || b.svelta!=null)); }
function simDue(){ var w=weekOf(today()); return w>=31 && (w-31)%4===0 && !(S.sim||[]).some(function(x){ return x.w===w; }); }
function simOggi(w){
  var pe=pianoDelGiorno(today());
  return (pe && pe.stato==="oggi") || S.sess.some(function(s){ return s.date===today() && !isRest(s); }) || !seduteDelPiano(w).some(function(e){ return e.stato==="futura"; });
}
function agendaVoci(){
  var oggi=today(), b=benOn(oggi), now=oraMin(), o=orari(), dom=new Date().getDay()===0, w=weekOf(oggi), v=[];
  var pe=pianoDelGiorno(oggi);
  if(pe && pe.stato==="oggi") v.push({k:"seduta", t:"Seduta "+pe.d+" · "+PLAN[pe.d].name, q:(pe.ora||"")+" · "+({casa:"a casa",bande:"con le bande",corpo:"a corpo libero"}[luogoOggi()]||""), d:(function(){ var l=(pe.l===luogoOggi())? listaSeduta(pe) : listaPerOggi(pe.d, luogoOggi()); l=stoApplicaLista(l); return l.length+(l.length===1?" esercizio":" esercizi")+", circa "+Math.round(minutiSeduta(l))+" minuti"; })(),
    fatto:false, dovuto: now>=hm(pe.ora||"07:30")-60, a:"seduta", m:pe.d});
  v.push({k:"mattina", t:"Benessere del mattino", q:"al risveglio · 1 minuto", d:"HRV, FC a riposo, HybridCharge, sonno, peso, bruciore e dolori della notte",
    fatto:mattinaFatta(b), dovuto: now>=hm(o.mattina)-90, a:"benm"});
  /* dovuti solo i tre pasti principali; gli spuntini sono facoltativi */
  var g=cibDay(oggi), attesi=[["col",600],["pra",900],["cen",1320]].filter(function(x){ return now>=x[1]; }).map(function(x){ return x[0]; });
  var regi=MEALS.filter(function(m){ return m.k!=="ex" && !m.fac && ((g[m.k]||[]).length || pastoSaltato(g, m.k)); }).length;
  var spu=MEALS.filter(function(m){ return m.fac && (g[m.k]||[]).length; }).length;
  var manca=attesi.filter(function(k){ return !(g[k]||[]).length && !pastoSaltato(g, k); });
  v.push({k:"cibo", t:"Pasti", q:"dopo ogni pasto · 20 secondi", d: regi+" pasti principali su 3"+(spu? " + "+spu+(spu>1?" spuntini":" spuntino") : "")+(manca.length? " · manca "+manca.map(function(k){ return meal(k).n.toLowerCase(); }).join(", ") : ""),
    fatto: !manca.length && regi>0, dovuto: attesi.length>0, a:"cibo", m: manca[0]||"col"});
  v.push({k:"sera", t:"Benessere della sera", q:"prima di dormire · 30 secondi", d:"Bruciore del giorno, camminate, camminata svelta, stress, testa",
    fatto:seraFatta(b), dovuto: now>=hm(o.sera)-90, a:"bens"});
  if(dom){
    /* la domenica in un modulo solo: tre domande, i giorni, passi e ipopnea da Zepp */
    v.push({k:"chiusura", t:"Chiusura della settimana", q:"domenica · 2 minuti", d:"Tre domande, i giorni della settimana dopo, passi e ipopnea da Zepp",
      fatto:!!(S.chiusure||{})[w], dovuto: now>=hm(o.domenica)-120, a:"chiusw"});
  }
  var lm=ultimoValido(S.mis), gm=lm? giorniDa(lm.date) : 99;
  if(gm>=14) v.push({k:"misure", t:"Misure", q:"al mattino, a digiuno · 3 minuti", d:"Peso, vita, torace, braccio, coscia"+(lm?" · ultime "+gm+" giorni fa":""), fatto:false, dovuto:true, a:"mis"});
  if(S.mob && S.mob.length && mobDue()) v.push({k:"mob", t:"Test di mobilità", q:"dopo il riscaldamento · 5 minuti", d:"Quattro test, due lati", fatto:false, dovuto:true, a:"mob"});
  /* 5.18: si fa durante la seduta: nei giorni senza seduta aspetta, salvo che non ce ne siano piu' in settimana */
  if(simDue() && simOggi(w)) v.push({k:"sim", t:"Check simmetria", q:"durante la seduta · 1 minuto", d:"Quattro domande sui due lati", fatto:false, dovuto:true, a:"sim"});
  if(!(S.profilo && S.profilo.altezza)) v.push({k:"altezza", t:"La tua altezza", q:"una volta sola", d:"Serve per il rapporto vita/altezza", fatto:false, dovuto:true, a:"profilo"});
  return v;
}
function agendaConta(){ return agendaVoci().filter(function(x){ return x.dovuto && !x.fatto; }).length; }
function cardAgenda(){
  var v=agendaVoci(), da=v.filter(function(x){ return x.dovuto && !x.fatto; }).length;
  var h='<div class="card agenda"><div class="between"><div class="eyebrow '+(da?"amb":"")+'">Da registrare oggi</div>'+
    '<div class="xs" style="font-weight:700;color:'+(da?"var(--amb)":"var(--ok)")+'">'+(da? da+" da fare" : "tutto fatto ✓")+'</div></div>';
  v.forEach(function(x){
    var st = x.fatto ? "fatto" : x.dovuto ? "ora" : "dopo";
    h+='<button class="ag '+st+'" data-a="ag" data-v="'+x.a+'"'+(x.m?' data-m="'+x.m+'"':'')+'>'+
       '<span class="agi">'+(x.fatto?"✓":x.dovuto?"●":"○")+'</span>'+
       '<span class="agt"><b>'+esc(x.t)+'</b><span>'+esc(x.q)+(x.fatto?"":" · "+esc(x.d))+'</span></span>'+
       '<span class="agq">'+(x.fatto?"fatto":x.dovuto?"Compila":"più tardi")+'</span></button>';
  });
  return h+'</div>';
}
function agendaApri(a, m){
  if(a==="benm") return formBen(today(), false, "mattina");
  if(a==="bens") return formBen(today(), false, "sera");
  if(a==="cibo") return formPasto(m||"col");
  if(a==="chiusw") return formChiusura();
  if(a==="sett") return formChiusura();
  if(a==="mis") return formMis();
  if(a==="mob") return formMob();
  if(a==="sim") return formSim();
  if(a==="profilo") return formProfilo();
  if(a==="seduta"){ V="oggi"; startSession(m, false, false, luogoOggi()); return; }
}
/* badge sull'icona dell'app (dove il sistema lo permette) */
function aggiornaBadge(){
  try{
    if(!navigator.setAppBadge) return;
    var n=agendaConta();
    if(n) navigator.setAppBadge(n).catch(function(){}); else if(navigator.clearAppBadge) navigator.clearAppBadge().catch(function(){});
  }catch(e){}
}

/* ---------- profilo: i pochi dati fissi ---------- */
function formProfilo(){
  var p=S.profilo||{}, pe=ultimoPeso();
  sheet('<div class="eyebrow">Profilo</div><h2 class="my4-12">Dati fissi</h2>'+
    '<label class="fld"><span class="eyebrow">Altezza (cm)</span><input type="number" inputmode="numeric" id="pAlt" value="'+(p.altezza||"")+'" placeholder="es. 170"></label>'+
    '<div class="xs mut mt8">Serve al rapporto vita/altezza (NICE: sotto 0,5). Il peso arriva dalle pesate del mattino'+(pe?': ultimo '+dec(pe)+' kg':'')+'.</div>'+
    '<button class="btn pri mt16" data-a="saveprof">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
async function saveProfilo(){
  var a=num(document.getElementById("pAlt").value);
  if(a!=null && (a<120 || a>220)){ toast("Altezza in centimetri, tra 120 e 220"); return; }
  S.profilo=Object.assign({}, S.profilo||{}, {altezza:a}); cfgTocca("profilo");
  var ok=await save(); closeSheet(); render(); if(SYNC.on()) doPush(false);
  toast(ok? "Profilo salvato" : "NON salvato: vedi la scheda Coach");
}
