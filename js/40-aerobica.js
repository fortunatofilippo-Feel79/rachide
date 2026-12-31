/* ============================================================
   5.9 · LE CAMMINATE NEL PIANO E I KPI AEROBICI
   Decisione di Filippo del 10/12/2026: solo camminata svelta all'aperto. La corsa no
   (il medico l'ha sconsigliata per il reflusso: e' l'attivita' che ne da' di piu', la bici
   meno, Clark 1989); niente cyclette ne' tapis roulant.
   - Si parte dalla regola 76: 3 × 30′ = 90′ a settimana.
   - Ogni 2 settimane +10′, fino a 150′ (il minimo dell'OMS, Bull 2020), solo se le due
     settimane prima hanno fatto i minuti, il bruciore della sera nei giorni di camminata
     non e' salito e il recupero tiene. Progressione graduale: Garber 2011 (ACSM).
   - Dalla 5a settimana una camminata diventa a intervalli (5 × 3′ veloce + 3′ lento, anche
     in salita: Nemoto 2007, VO2 di picco +9% e forza delle gambe +13-17%), dalla 7a due se
     il bersaglio e' almeno 120′. Mai il giorno prima di una seduta con le gambe.
   - Nei giorni senza forza o dopo una seduta senza gambe; almeno 1 h dopo un pasto pieno.
   KPI: minuti a settimana; test dei 2 km (UKK) ogni 4 settimane con il VO2max stimato
   (Oja 1991; formula Eurofit, Oja e Tuxworth 1995; errore 3-5 ml/kg/min, Laukkanen 2000:
   conta la tendenza); FC media delle camminate sul percorso solito; bruciore nei giorni
   di camminata. FC a riposo e HRV ci sono gia'. Effetto atteso: camminare alza il VO2max
   di circa 3 ml/kg/min (Murtagh 2015); +1 MET = −13% di mortalita' (Kodama 2009).
   Lo Zepp (Amazfit Active 2, Helio Ring) stima il VO2max solo nella corsa all'aperto:
   per questo il test dei 2 km.
   I dati: S.aerob (gruppo «settimane» del foglio) = {w0, cam:{data:{min,fc,tipo,perc}}, test:[...]}
   ============================================================ */
var AEROB={inizio:90, passo:10, max:150, ogni:2, interv1:4, interv2:6, interv2Min:120, minCam:15};
var UKK_GIORNI=28;
var CAM_TIPI={continua:"Continua", intervalli:"Intervalli", test:"Test 2 km"};

function aerobDati(){ return S.aerob || {}; }
function aerobScrivi(){ S.aerob=S.aerob||{}; S.aerob.cam=S.aerob.cam||{}; S.aerob.test=S.aerob.test||[]; return S.aerob; }
/* la settimana da cui parte la progressione: la prima in cui l'app ha mostrato le camminate */
function aerobW0(){ var w=+aerobDati().w0; return w>0? w : weekOf(today()); }
function aerobAvvia(){ if(!(+aerobDati().w0>0)){ aerobScrivi().w0=weekOf(today()); cfgTocca("settimane"); } }

/* i minuti di camminata svelta di un giorno: quella registrata con i minuti, quella del coach
   (attivita'), o il «Sì» della sera di prima della 5.9 (regola 76: 30′) */
function camDi(data){ return (aerobDati().cam||{})[data] || null; }
function aerobMin(data){
  var c=camDi(data); if(c && +c.min>0) return +c.min;
  var a=(typeof attFatta==="function")? attFatta(data, "camminata svelta") : null; if(a>0) return +a;
  var b=benOn(data); return (b && b.svelta)? 30 : 0;
}
function aerobSett(w){ return dateSettimana(w).reduce(function(a, d){ return a+aerobMin(d); }, 0); }
function aerobGiorniCam(w){ return dateSettimana(w).filter(function(d){ return aerobMin(d)>=AEROB.minCam; }); }

/* una settimana chiusa tiene se: minuti fatti, bruciore della sera nei giorni di camminata
   arrivato a 2 al massimo una volta, recupero basso (HRV/FC) al massimo un giorno */
function aerobVerifica(w, t){
  var cam=aerobGiorniCam(w), perche=[];
  var fatti=aerobSett(w); if(fatti<t-5) perche.push(fatti+" di "+t+"′");
  var br=cam.filter(function(d){ var b=benOn(d); return b && b.refl!=null && +b.refl>=2; }).length;
  if(br>1) perche.push("bruciore a 2 o più in "+br+" giorni di camminata");
  var rec=dateSettimana(w).filter(function(d){ return (typeof recovery==="function") && recovery(d).lvl>=2; }).length;
  if(rec>1) perche.push("recupero basso in "+rec+" giorni");
  return {ok:!perche.length, perche:perche, fatti:fatti, bruciore:br};
}
/* il bersaglio di ogni settimana da w0 a wFino: +10′ ogni 2 settimane se le due prima hanno tenuto */
function aerobStoria(wFino){
  var w0=aerobW0(), t=AEROB.inizio, out=[], wNow=weekOf(today());
  for(var w=w0; w<=wFino; w++){
    if(w-w0>=AEROB.ogni && (w-w0)%AEROB.ogni===0 && t<AEROB.max){
      var prima=out.slice(-AEROB.ogni);
      if(prima.length===AEROB.ogni && prima.every(function(r){ return r.ok; })) t=Math.min(AEROB.max, t+AEROB.passo);
    }
    var r={w:w, t:t, fatti:aerobSett(w)};
    if(w<wNow){ var v=aerobVerifica(w, t); r.ok=v.ok; r.perche=v.perche; }
    out.push(r);
  }
  return out;
}
function aerobTarget(w){ var st=aerobStoria(w); return st.length? st[st.length-1].t : AEROB.inizio; }
/* quante camminate a intervalli nella settimana w */
function aerobIntervalli(w){
  var w0=aerobW0(), st=aerobStoria(w), r=st[st.length-1], prima=st.slice(-1-AEROB.ogni, -1);
  var tiene=prima.length===AEROB.ogni && prima.every(function(x){ return x.ok; });
  if(!r || !tiene) return 0;
  if(w-w0>=AEROB.interv2 && r.t>=AEROB.interv2Min) return 2;
  return w-w0>=AEROB.interv1? 1 : 0;
}
/* t minuti in camminate da 30-40′: 3 fino a 120′, poi 4, a 150′ cinque da 30 */
function aerobDurate(t){
  var n=t<=120? 3 : t<=140? 4 : 5, base=Math.floor(t/n/5)*5, r=t-base*n, out=[];
  for(var i=0;i<n;i++){ var x=base; if(r>0){ x+=5; r-=5; } out.push(x); }
  return out;
}
/* le sedute di forza della settimana, fatte e in programma: data -> lavora le gambe?
   sedute: quelle della scheda «Adatta la settimana» non ancora salvate. Senza un piano salvato
   valgono quelle che proporrebbe l'app (calcolate una volta per giorno e per sedute fatte) */
var _AF={k:null, v:null};
function aerobProposte(w){
  var k=w+"|"+today()+"|"+S.sess.length+"|"+JSON.stringify((S.dispo||{})[w]||{})+"|"+JSON.stringify((S.tempo||{})[w]||{})+"|"+strutturaDi(w);
  if(_AF.k!==k){ var g=null; try{ g=generaSettimana(w); }catch(e){ g=null; } _AF={k:k, v:g? g.sedute : []}; }
  return _AF.v;
}
function aerobForza(w, sedute){
  var m={}, gambe=function(d){ var p=PLAN && PLAN[d]; if(!p || !p.ex) return true; return (contributi(p.ex).Gambe||0)>=4; };
  S.sess.forEach(function(s){ if(s.w===w && !isRest(s)) m[s.date]=gambe(s.day); });
  var prev=sedute || ((typeof pianoSett==="function" && pianoSett(w))? seduteDelPiano(w).filter(function(e){ return e.stato==="oggi" || e.stato==="futura"; }) : aerobProposte(w));
  (prev||[]).forEach(function(e){ if(giorniFa(e.data)<=0) m[e.data]=gambe(e.d); });
  return m;
}
function domani(d){ var x=s2d(d); x.setDate(x.getDate()+1); return d2s(x); }
/* il piano delle camminate che restano nella settimana. Dalla 5.16 solo negli spazi veri
   (43-spazi.js): tempo segnato meno seduta, mai in un giorno occupato se non lo scegli tu.
   o = {dispo, tempo} di «Adatta la settimana», prima di salvare. fuori = minuti senza posto;
   tranquilla = oggi c'e' spazio ma il recupero e' basso: passo lento, non conta come svelta */
function aerobPiano(w, sedute, o){
  o=Object.assign({}, o||{}, sedute? {sedute:sedute} : {});
  var t=aerobTarget(w), fatti=aerobSett(w), resto=Math.max(0, t-fatti), dur=aerobDurate(t);
  var fatteN=aerobGiorniCam(w).length, nI=aerobIntervalli(w);
  var fatteI=dateSettimana(w).filter(function(d){ var c=camDi(d); return c && c.tipo==="intervalli"; }).length;
  var forza=aerobForza(w, sedute), oggi=today();
  var sp=resto>0? spCammina(w, resto, dur.length-fatteN, forza, o) : {cam:[], fuori:0};
  var iRestano=Math.max(0, nI-fatteI);
  var cam=sp.cam.map(function(c){
    var tipo="continua";
    if(iRestano>0 && c.rango===0 && !forza[domani(c.data)] && c.lib>=35){ tipo="intervalli"; iRestano--; }
    return {data:c.data, min:tipo==="intervalli"? Math.max(c.min, 35) : c.min, tipo:tipo, dopoForza:c.rango>0, scelta:c.scelta, lib:c.lib};
  });
  var og=cam.filter(function(c){ return c.data===oggi; })[0]||null, tr=null;
  if(resto>0 && !og && weekOf(oggi)===w && spScelte(w, oggi).cam!==0 && !(aerobMin(oggi)>0) && spPrudente() && malOggi()!=="corpo" && spGiorno(w, oggi, o).min>=AEROB.minCam) tr={data:oggi, min:20};
  return {w:w, t:t, fatti:fatti, resto:resto, cam:cam, fuori:sp.fuori, intervalli:nI, oggi:og, tranquilla:tr};
}
function camTesto(c){
  return c.tipo==="intervalli"? "intervalli: 5′ tranquilli, poi 5 × (3′ veloce + 3′ lento), anche in salita" :
    "svelta "+c.min+"′, al ritmo in cui parli ma non canti";
}

/* ---------- il test dei 2 km (UKK) ---------- */
/* VO2max in ml/kg/min: tempo in minuti, FC alla fine, eta', BMI (Oja e Tuxworth 1995, Eurofit) */
function ukkVo2(min, fc, eta, bmi, sesso){
  var v=(sesso==="F")? 116.2-2.98*min-0.11*fc-0.14*eta-0.39*bmi : 184.9-4.65*min-0.22*fc-0.26*eta-1.05*bmi;
  return Math.round(v*10)/10;
}
function ukkProfilo(){
  var p=S.profilo||{}, alt=+p.altezza, peso=(typeof ultimoPeso==="function")? ultimoPeso() : null, eta=(typeof fabEta==="function")? fabEta() : null;
  var manca=[]; if(!(alt>0)) manca.push("l'altezza"); if(!eta) manca.push("l'anno di nascita"); if(!(peso>0)) manca.push("il peso");
  return {alt:alt, peso:peso, eta:eta, sesso:p.sesso||"M", bmi:(alt>0 && peso>0)? Math.round(peso/Math.pow(alt/100, 2)*10)/10 : null, manca:manca};
}
function ukkTest(){ return (aerobDati().test||[]).slice().sort(function(a, b){ return s2d(a.data)-s2d(b.data); }); }
function ukkDovuto(){ var t=ukkTest(), u=t[t.length-1]; return !u || giorniFa(u.data)>=UKK_GIORNI; }
/* il tempo scritto come 18:30, 18'30, 18.30 (minuti e secondi) oppure 18,5 o 18 (minuti) */
function ukkTempo(s){
  s=String(s||"").trim(); var m=/^(\d{1,2})(?:[:'′ ]|\.(?=\d\d$))(\d{1,2})$/.exec(s);
  if(m) return +m[2]<60? +m[1]+(+m[2])/60 : null;
  var n=+s.replace(",", "."); return n>0? n : null;
}
function ukkSheet(){
  var pr=ukkProfilo(), t=ukkTest(), u=t[t.length-1];
  var h='<div class="eyebrow glow">Test dei 2 km · ogni 4 settimane</div><h2 class="my4-8">Quanto è in forma il cuore</h2>'+
    '<div class="sm mut">Lo Zepp stima il VO₂max solo correndo all\'aperto: camminando lo stima questo test, sviluppato dall\'istituto UKK per adulti sani (Oja 1991).</div>'+
    '<ol class="sm ukkol">'+
      '<li>Percorso piano e misurato di 2 km, sempre lo stesso. Almeno 1 h dopo un pasto pieno.</li>'+
      '<li>5′ di camminata tranquilla per scaldarti.</li>'+
      '<li>Avvia l\'allenamento «Camminata» sull\'Amazfit e cammina i 2 km più veloce che puoi, a ritmo costante. Niente corsa.</li>'+
      '<li>Appena arrivi, guarda la frequenza cardiaca sull\'orologio: è quella che serve, non la media.</li>'+
    '</ol>';
  if(pr.manca.length) h+='<div class="flag disc mt8">⚠<div>Per il calcolo servono '+esc(pr.manca.join(", "))+': aggiungi'+(pr.manca.length>1?'li':'lo')+' nel profilo (Progressi → Corpo) o nel benessere del mattino.</div></div>';
  h+='<div class="grid2 mt12"><label class="fld"><span class="eyebrow">Tempo · min:sec</span><input type="text" inputmode="decimal" id="ukkT" placeholder="18:30"></label>'+
    '<label class="fld"><span class="eyebrow">FC all\'arrivo · bpm</span><input type="number" inputmode="numeric" id="ukkF" placeholder="130"></label></div>'+
    '<div class="xs mut mt4">Età '+(pr.eta||"–")+' · BMI '+(pr.bmi!=null? dec(pr.bmi) : "–")+(u? ' · ultimo test '+u.data.slice(0, 5)+': '+dec(u.vo2)+' ml/kg/min' : '')+'. Con i betabloccanti la FC non è affidabile e il test non vale.</div>'+
    '<button class="btn pri mt16" data-a="ukksalva"'+(pr.manca.length? ' disabled' : '')+'>Calcola e salva</button><button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
function ukkSalva(tStr, fc, data){
  var pr=ukkProfilo(), min=ukkTempo(tStr); fc=+fc; data=data||today();
  if(pr.manca.length) return {err:"Servono "+pr.manca.join(", ")};
  if(!(min>=10 && min<=40)) return {err:"Tempo non valido: scrivilo come 18:30"};
  if(!(fc>=60 && fc<=200)) return {err:"FC non valida"};
  var vo2=ukkVo2(min, fc, pr.eta, pr.bmi, pr.sesso), a=aerobScrivi();
  a.test=a.test.filter(function(x){ return x.data!==data; });
  a.test.push({data:data, min:Math.round(min*100)/100, fc:fc, eta:pr.eta, bmi:pr.bmi, vo2:vo2});
  /* il test e' anche una camminata svelta */
  if(!a.cam[data]) a.cam[data]={min:Math.round(min)+5, fc:fc, tipo:"test", perc:false};
  cfgTocca("settimane");
  return {vo2:vo2};
}

/* ---------- registrare la camminata: minuti, FC media, tipo, percorso ---------- */
function campoSvelta(b, dt){
  var c=camDi(dt)||{}, w=weekOf(dt), t=aerobTarget(w), f=aerobSett(w);
  return '<label class="fld"><span class="eyebrow">Camminata svelta · '+f+' di '+t+'′ questa settimana</span><div class="pills" id="bSv">'+
      '<button class="pill '+(b.svelta?"":"on")+'" data-sv="0">No</button><button class="pill '+(b.svelta?"on":"")+'" data-sv="1">Sì</button></div></label>'+
    '<div class="grid2"><label class="fld"><span class="eyebrow">Minuti</span><input type="number" inputmode="numeric" id="bSvMin" value="'+(c.min||"")+'" placeholder="30"></label>'+
      '<label class="fld"><span class="eyebrow">FC media · Zepp</span><input type="number" inputmode="numeric" id="bSvFc" value="'+(c.fc||"")+'" placeholder="bpm"></label></div>'+
    '<div class="pills mt4" id="bSvTipo"><button class="pill '+(c.tipo==="intervalli"?"":"on")+'" data-tp="0">Continua</button><button class="pill '+(c.tipo==="intervalli"?"on":"")+'" data-tp="1">A intervalli</button></div>'+
    '<div class="pills mt4" id="bSvPerc"><button class="pill '+(c.perc?"":"on")+'" data-pc="0">Altro percorso</button><button class="pill '+(c.perc?"on":"")+'" data-pc="1">Percorso solito</button></div>'+
    '<div class="scala">Al ritmo in cui parli ma non canti, almeno 1 h dopo un pasto pieno. La FC media sul percorso solito misura l\'efficienza: se scende a parità di percorso, il cuore lavora meno.</div>';
}
/* dal modulo del benessere: con i minuti la camminata e' fatta; «No» la toglie */
function aerobDaForm(rec){
  var el=document.getElementById("bSvMin"); if(!el) return;
  var min=+String(el.value||"").replace(",", "."), fcEl=document.getElementById("bSvFc"), fc=fcEl? +fcEl.value : 0;
  var tp=document.querySelector("#bSvTipo .pill.on"), pc=document.querySelector("#bSvPerc .pill.on");
  var a=aerobScrivi(), dt=rec.date;
  if(min>0 && rec.svelta!==false) rec.svelta=true;
  if(min>0 && rec.svelta){
    a.cam[dt]={min:Math.round(min), fc:fc>0? Math.round(fc) : null, tipo:(tp && tp.dataset.tp==="1")? "intervalli" : "continua", perc:!!(pc && pc.dataset.pc==="1")};
  } else if(rec.svelta===false) delete a.cam[dt];
  cfgTocca("settimane");
}

/* ---------- Oggi: la camminata del giorno ---------- */
function cardCamminata(){
  var w=weekOf(today()), p=aerobPiano(w), c=p.oggi, fatta=aerobMin(today());
  /* il test dei 2 km al posto di una camminata continua, in un giorno senza forza */
  /* 5.16: e' una prova al massimo, quindi solo con lo stato verde e completo */
  var so=statoOggi(), test=ukkDovuto() && !ukkProfilo().manca.length && c && c.tipo!=="intervalli" && !c.dopoForza && so.lvl===0 && !so.parziale;
  if(!c && !fatta){
    if(p.tranquilla) return '<div class="card"><div class="eyebrow glow">Camminata di oggi</div><h2 class="my4-8">A passo tranquillo · '+p.tranquilla.min+'′</h2>'+
      '<div class="sm mut">Il recupero è basso: oggi niente ritmo svelto. Le camminate svelte sono negli altri giorni.</div>'+spRiga(w)+'</div>';
    return p.resto>0? '<div class="card flat">'+spRiga(w)+'</div>' : "";
  }
  var h='<div class="card"><div class="between"><div class="eyebrow glow">Camminata di oggi</div><div class="xs mut fw8">'+p.fatti+' di '+p.t+'′</div></div>';
  /* 5.11: con un malanno la camminata svelta aspetta */
  var ml=(typeof malOggi==="function")? malOggi() : "";
  if(ml && !fatta) h+='<div class="flag '+(ml==="corpo"? 'stop' : 'disc')+' mt8">'+(ml==="corpo"? '✕' : '▲')+'<div>'+(ml==="corpo"? '<b>Oggi niente camminata svelta:</b> febbre o malessere. Riprendi quando è passata.' : '<b>Raffreddore:</b> se cammini, a passo tranquillo e senza intervalli.')+'</div></div>';
  if(fatta) return h+'<div class="sm mt4 c-ok"><b>Fatta ✓ · '+fatta+'′</b>'+((camDi(today())||{}).fc? ' · FC media '+camDi(today()).fc : '')+'</div>'+
    '<button class="btn sm ghost w100 mt8" data-a="piucam">Correggi</button></div>';
  h+='<h2 class="my4-8">'+(test? 'Test dei 2 km' : c.tipo==="intervalli"? 'A intervalli · '+c.min+'′' : 'Svelta · '+c.min+'′')+'</h2>'+
    '<div class="sm mut">'+(test? 'Sono passate 4 settimane dall\'ultimo test (o non l\'hai ancora fatto): oggi la camminata è il test, così vedi se il cuore migliora.' : esc(camTesto(c))+'.')+
    ' All\'aperto, almeno 1 h dopo un pasto pieno.'+(c.scelta? ' L\'hai messa tu in questo giorno.' : ' Oggi c\'è spazio: '+esc(spGiorno(w, today()).testo)+'.')+(consOraSvelta()? ' Verso le '+consOraSvelta()+'.' : '')+'</div>'+
    /* 5.10: in Oggi il solo pulsante pieno e' «Inizia» della seduta; qui pulsanti normali */
    '<div class="grid2 mt12">'+(test? '<button class="btn" data-a="ukk">Fai il test</button>' : '<button class="btn" data-a="piucam">Registra</button>')+
    '<button class="btn ghost" data-a="spazi">Spostala</button></div>'+
    '<button class="lnk xs mt8" data-a="aerobinfo">Come sale il bersaglio</button></div>';
  return h;
}
function aerobInfo(){
  var w=weekOf(today()), st=aerobStoria(w), r=st[st.length-1], prima=st.slice(-1-AEROB.ogni, -1), p=aerobPiano(w);
  var h='<div class="eyebrow glow">Camminate · settimana '+w+'</div><h2 class="my4-8">Bersaglio '+r.t+'′, fatti '+r.fatti+'′</h2>'+
    '<div class="sm mut">Si parte da 3 × 30′ (regola 76). Ogni 2 settimane il bersaglio sale di 10′, fino a 150′ (il minimo dell\'OMS), se nelle due settimane prima hai fatto i minuti, il bruciore della sera nei giorni di camminata è arrivato a 2 al massimo una volta e il recupero ha tenuto. Dalla 5ª settimana una camminata è a intervalli, dalla 7ª due (da 120′).</div>';
  if(prima.length) h+='<div class="eyebrow mt12">Le settimane prima</div>'+prima.map(function(x){
    return '<div class="sm mt4">Settimana '+x.w+': '+x.fatti+' di '+x.t+'′ · '+(x.ok? '<span class="c-ok">tiene</span>' : '<span class="c-amb">'+esc((x.perche||[]).join(", "))+'</span>')+'</div>'; }).join("");
  if(p.cam.length) h+='<div class="eyebrow mt12">Le prossime</div><div class="sm mt4">'+esc(p.cam.map(function(c){ return GG_NOME[ggDi(c.data)]+' '+(+c.data.slice(0, 2))+' '+(c.tipo==="intervalli"? 'intervalli' : c.min+'′'); }).join(" · "))+'</div>';
  h+='<div class="xs mut mt12">Solo dove c\'è spazio: il tempo che hai segnato meno la seduta, prima nei giorni senza forza; gli intervalli mai il giorno prima delle gambe. Fonti: OMS 2020; Garber 2011 (progressione graduale); Nemoto 2007 (intervalli); Clark 1989 (la corsa dà più reflusso).</div>'+
    '<button class="btn mt12" data-a="ukk">Test dei 2 km</button><button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
/* una riga per «Adatta la settimana» */
function aerobRigaPiano(w, sedute, o){
  var p=aerobPiano(w, sedute, o);
  if(!p.cam.length && p.fuori>0) return '<div class="xs mt8 c-att"><b>Camminate · '+p.fatti+' di '+p.t+'′:</b> con questi giorni non c\'è spazio.</div>';
  if(!p.cam.length) return p.fatti>=p.t? '<div class="xs mt8 c-ok">Camminate: '+p.fatti+' di '+p.t+'′, fatte ✓</div>' : '';
  return '<div class="xs mt8 c-act"><b>Camminate · '+p.fatti+' di '+p.t+'′:</b> '+esc(p.cam.map(function(c){ return GG_NOME[ggDi(c.data)]+' '+(+c.data.slice(0, 2))+' '+(c.tipo==="intervalli"? 'intervalli '+c.min+'′' : c.min+'′'); }).join(" · "))+(p.fuori>0? ' <span class="c-att">· '+p.fuori+'′ senza posto</span>' : '')+'</div>';
}

/* ---------- i KPI ---------- */
function camUltimi(giorni){
  var out=[]; for(var i=0;i<giorni;i++){ var d=new Date(); d.setDate(d.getDate()-i); out.push(d2s(d)); } return out;
}
function aerobMin7(){ return camUltimi(7).reduce(function(a, d){ return a+aerobMin(d); }, 0); }
/* FC media delle camminate continue sul percorso solito: ultime 4 settimane contro le 4 prima */
function fcCamminate(){
  var pts=Object.keys(aerobDati().cam||{}).map(function(d){ var c=camDi(d); return {d:d, c:c}; })
    .filter(function(x){ return dataOk(x.d) && x.c.perc && x.c.tipo==="continua" && x.c.fc>0; })
    .sort(function(a, b){ return s2d(a.d)-s2d(b.d); });
  var ora=pts.filter(function(x){ return giorniFa(x.d)<28; }), prima=pts.filter(function(x){ return giorniFa(x.d)>=28 && giorniFa(x.d)<56; });
  var m=function(a){ return a.length? Math.round(media(a.map(function(x){ return x.c.fc; }))) : null; };
  return {pts:pts, ora:m(ora), prima:m(prima), n:ora.length};
}
/* bruciore della sera (0-3) nei giorni di camminata e negli altri, ultime 4 settimane */
function brucioreCamminate(){
  var cam=[], altri=[];
  camUltimi(28).forEach(function(d){ var b=benOn(d); if(!b || b.refl==null) return; (aerobMin(d)>=AEROB.minCam? cam : altri).push(+b.refl); });
  return {cam:cam.length? Math.round(media(cam)*10)/10 : null, altri:altri.length? Math.round(media(altri)*10)/10 : null, n:cam.length};
}
function aerobKpi(put){
  var m7=aerobMin7(), t=aerobTarget(weekOf(today()));
  put("aerob_min", m7, m7+"′ · bersaglio della settimana "+t+"′");
  var ts=ukkTest(), u=ts[ts.length-1], pr=ts[ts.length-2];
  put("vo2", u? u.vo2 : null, u? dec(u.vo2)+" ml/kg/min · "+u.data.slice(0, 5)+(pr? " · prima "+dec(pr.vo2) : "") : "fai il test dei 2 km",
    !u? "na" : (pr && u.vo2<pr.vo2-3)? "att" : "ok");
  var fc=fcCamminate();
  put("fc_cam", fc.ora, fc.ora==null? "registra la FC sul percorso solito" : fc.ora+" bpm"+(fc.prima!=null? " · 4 settimane prima "+fc.prima : ""),
    fc.ora==null || fc.prima==null? "na" : fc.ora<=fc.prima+2? "ok" : "att");
  var br=brucioreCamminate();
  put("bruciore_cam", br.cam, br.cam==null? "–" : dec(br.cam)+" nei giorni di camminata · "+(br.altri==null? "–" : dec(br.altri))+" negli altri",
    br.cam==null? "na" : (br.cam>=1 || (br.altri!=null && br.cam>br.altri+0.5))? "att" : "ok");
}
