/* ============================================================
   STATO DI OGGI — tutti i segnali insieme, e che cosa propongono
   Decisione del 14/11/2026: l'app non blocca piu' niente da sola.
   Legge recupero, sonno, stress, dolore, carico recente e cibo,
   dice come stai e PROPONE una modifica alla seduta; la modifica
   vale solo se la autorizzi. Anche scendere di carico e' una
   proposta, quando sei salito e l'esecuzione non tiene.
   Fondamento:
   - guidare l'allenamento con l'HRV rende piu' o meno come un piano
     fisso, con meno giornate andate a vuoto (Duking 2021; Manresa-
     Rocamora 2021): per questo e' una proposta e non un blocco;
   - la crescita non dipende dal carico se la serie arriva vicino al
     cedimento (Lopez 2021): scendere di un gradino per rifare bene
     il movimento costa poco in massa, qualcosa in forza massima;
   - la tecnica che conta e' movimento controllato, ampiezza piena,
     2-8 secondi a ripetizione (Androulakis-Korakakis 2024).
   Le soglie sono scelte del progetto, da rivedere col coach.
   ============================================================ */
var STO_TIT=["Via libera","Avanti con giudizio","Giornata da gestire"];
/* 5.0: senza seduta oggi il titolo parla di recupero, non di allenamento (niente "avanti" seguito da "recupera") */
var STO_TIT_RIPOSO=["Recupero nella norma","Recupero: un segnale da guardare","Recupero da gestire"];
var STO_COL=["var(--ok)","var(--amb)","var(--alert)"];
var STO_DOLORE=3;          /* dolore al mattino da cui una zona conta per la seduta (regola 15) */
var STO_CARICO=1.3;        /* serie dure dei 7 giorni rispetto alla media delle 4 settimane prima */
var STO_KCAL=0.8;          /* ieri sotto questa quota del target: energia bassa */
var STO_SCENDI_SEDUTE=3;   /* una salita e' "recente" per queste sedute */
var TEC_NOMI=["Pulita","Qualche sbavatura","Sporca"];

/* ---------- le decisioni: accettata, rifiutata, non ancora ---------- */
function stoDecisa(id){ var p=(S.proposte||{})[id]; return p? p.r : null; }
function stoDecidi(id, r){
  S.proposte=S.proposte||{};
  if(r==null) delete S.proposte[id]; else S.proposte[id]={r:r, d:today()};
  /* le decisioni vecchie non servono piu' */
  Object.keys(S.proposte).forEach(function(k){ var d=S.proposte[k].d; if(!dataOk(d) || giorniDa(d)>45) delete S.proposte[k]; });
  cfgTocca("proposte");
}
function stoGiorno(n){ var d=new Date(); d.setDate(d.getDate()-n); return d2s(d); }

/* ---------- i segnali ---------- */
function stoRighe(da, a){   /* righe del log fra 'da' e 'a' giorni fa (compresi) */
  return S.log.filter(function(r){ if(!dataOk(r.date)) return false; var g=giorniDa(r.date); return g>=da && g<=a; });
}
function segnaliOggi(){
  var out=[], oggi=today(), b=benOn(oggi);
  /* 1 · recupero: HRV e FC a riposo, sonno, stress, alcol */
  if(b && (b.hrv||b.rhr||b.sonno||(b.hc!=null&&b.hc!=="")||b.stress!=null)){
    var rc=recovery(oggi);
    out.push({k:"recupero", n:"Recupero", lvl:rc.lvl, t: rc.lvl? rc.parts.join(" · ") : "nella norma"+(b.hrv? " · HRV "+b.hrv : "")+(b.sonno? " · sonno "+sonnoTxt(b.sonno) : "")+(rc.hc!=null? " · HybridCharge "+rc.hc : ""), nota:rc.hint});
  } else out.push({k:"recupero", n:"Recupero", lvl:null, t:"compila il benessere del mattino: senza, lo stato è una lettura a metà"});
  /* 2 · sonno delle ultime 3 notti: una notte corta si regge, tre no */
  var s3=benFinestra("sonno", oggi, 3, true);
  if(s3.length>=2){ var ms=media(s3);
    out.push({k:"sonno", n:"Sonno, 3 notti", lvl: ms<6 ? 2 : ms<SONNO_BASSO ? 1 : 0, t:sonnoTxt(ms)+" di media"}); }
  /* 3 · testa: stress e come ti senti */
  var st=benFinestra("stress", oggi, 3, true), me=benFinestra("mente", oggi, 3, true);
  if(st.length || me.length){
    var mst=st.length? media(st) : null, mme=me.length? media(me) : null;
    var lv=(mst!=null && mst>=STRESS_ALTO) || (mme!=null && mme<=2) ? 1 : 0;
    out.push({k:"testa", n:"Stress e mente", lvl:lv, t:(mst!=null? "stress "+dec(r1(mst))+" su 3" : "")+(mst!=null&&mme!=null? " · " : "")+(mme!=null? "mente "+dec(r1(mme))+" su 5" : "")});
  }
  /* 4a · dolore notturno: medico, non coach (regola 19) */
  if(dolNotteRecente()) out.push({k:"notte", n:"Dolore di notte", lvl:2, t:"medico, non coach (regola 19): progressioni ferme finché non ne parli col medico"});
  /* 4 · dolore: stamattina, l'ultima seduta se non e' rientrato, le zone che tornano */
  var zone=stoZone(), zk=Object.keys(zone);
  if(zk.length){ var mx=Math.max.apply(null, zk.map(function(z){ return zonaFerma(z)? 1 : zone[z].v; }));   /* zona gia' a riposo: il resto si allena */
    out.push({k:"dolore", n:"Dolore", lvl: mx>5 ? 2 : 1, t:zk.map(function(z){ return zonaNome(z).toLowerCase()+" "+zone[z].v+"/10 ("+zone[z].da+")"; }).join(" · ")}); }
  else if(b && ((b.dolmz!=null && b.dolmz!=="") || (b.dolm!=null && b.dolm!==""))) out.push({k:"dolore", n:"Dolore", lvl:0, t:"niente da segnalare"});
  /* 5 · carico: quanto hai lavorato in 7 giorni rispetto al tuo solito */
  var d7=serieDure(stoRighe(0,6)).dure, base=serieDure(stoRighe(7,34)).dure/4;
  if(base>=8){ var rap=d7/base;
    out.push({k:"carico", n:"Carico, 7 giorni", lvl: rap>=STO_CARICO ? 1 : 0, t:dec(r1(d7))+" serie dure · solito "+dec(r1(base))+(rap>=STO_CARICO? " (+"+Math.round((rap-1)*100)+"%)" : "")}); }
  var fila=0; for(var i=1;i<=3;i++){ if(S.sess.some(function(s){ return s.date===stoGiorno(i) && !isRest(s); })) fila++; else break; }
  if(fila>=2) out.push({k:"fila", n:"Giorni di fila", lvl:1, t:"ti sei allenato negli ultimi "+fila+" giorni"});
  /* 6 · energia: quanto hai mangiato ieri */
  var ieri=stoGiorno(1), ci=cibOn(ieri), kc=Math.round(kcalDi(ci)), tg=cibTarget();
  if(kc>0 && !(typeof cibStimato==="function" && cibStimato(ieri))){
    var gi=cibDay(ieri), princ=["col","pra","cen"].filter(function(k){ return (gi[k]||[]).length; }).length;
    if(princ>=2) out.push({k:"cibo", n:"Cibo di ieri", lvl: kc<tg.kcal*STO_KCAL ? 1 : 0, t:kfmt(kc)+" kcal su "+kfmt(tg.kcal)+" · proteine "+Math.round(ci.p)+" g"});
  }
  /* 5.11 · malanno segnato oggi, o ripresa dopo la febbre */
  var ms=malSegnale(); if(ms) out.unshift(ms);
  /* 7 · reflusso della sera prima: conta per plank e posizioni a testa in giu' */
  var bi=benOn(ieri), bo=benOn(today());
  if(bo && bo.refln>=2) out.push({k:"reflusso", n:"Bruciore stanotte", lvl:1, t:bo.refln+" su 3"});
  else if(bi && bi.refl>=2) out.push({k:"reflusso", n:"Bruciore ieri", lvl:1, t:bi.refl+" su 3"});
  return out;
}
/* zone con dolore che conta oggi: {zona:{v, da}} */
function stoZone(){
  /* 5.20: ogni zona resta quella dell'ultima volta finche' non dici che e' passata (dolAperte) */
  var z=dolAperte();
  /* le zone che tornano: tre volte in 14 giorni */
  dolZoneFrequenti(14, 3).forEach(function(x){ if(x.n>=3 && !z[x.z]) z[x.z]={v:3, da:x.n+" volte in 14 giorni"}; });
  return z;
}
function statoOggi(){
  var sg=segnaliOggi(), con=sg.filter(function(x){ return x.lvl!=null; });
  var rossi=con.filter(function(x){ return x.lvl>=2; }), gialli=con.filter(function(x){ return x.lvl===1; });
  var lvl = rossi.length || gialli.length>=3 ? 2 : gialli.length ? 1 : 0;
  var perche = lvl===0 ? (con.length? "Nessun segnale fuori posto: la seduta resta quella del piano." : "Mancano i dati di oggi.")
    : rossi.concat(gialli).map(function(x){ return x.n.toLowerCase(); }).join(", ");
  /* 5.10 · stato onesto: il verde solo con la lettura del corpo di stanotte. Basta la stessa
     coppia che usa recovery() (HRV e FC a riposo, oppure HybridCharge che ne fa le veci);
     senza, il livello resta 0 (nessuna proposta cambia) ma il titolo dice «Dati parziali». */
  var manca=stoMancaCorpo(), parziale=lvl===0 && manca.length>0;
  return {lvl:lvl, titolo:parziale? STO_PARZ : STO_TIT[lvl], segnali:sg, perche:perche, letti:con.length,
    parziale:parziale, manca:manca, col:parziale? "var(--amb)" : STO_COL[lvl]};
}
var STO_PARZ="Dati parziali", STO_PARZ_RIPOSO="Recupero: dati parziali";
/* che cosa manca della lettura del corpo di stanotte; vuoto se basta per giudicare */
function stoMancaCorpo(){
  var b=benOn(today()); if(!b) return ["il mattino"];
  var hrv=plaus("hrv", b.hrv), fc=plaus("rhr", b.rhr), hc=b.hc!=null && b.hc!=="" && plaus("hc", +b.hc);
  if((hrv && fc) || hc) return [];
  return [!hrv && "HRV", !fc && "FC a riposo"].filter(Boolean);
}

/* ---------- 5.11 · Mi sento poco bene (richiesta di Filippo del 20/12/2026) ----------
   Due risposte, con la regola pratica di medicina dello sport «sopra o sotto il collo»:
   - "collo": solo naso chiuso o che cola, mal di gola, starnuti. Allenarsi leggero si puo':
     un allenamento moderato durante un raffreddore da rinovirus non ne ha cambiato durata e
     gravita' (Weidner 1998). Proposte: seduta piu' corta e carichi dell'ultima volta.
   - "corpo": febbre, brividi, dolori diffusi, tosse col petto, nausea o diarrea. Proposta: oggi
     niente seduta. Con la febbre non si riprende prima che sia passata, e poi gradualmente
     (Dick e Diehl 2014); di solito dopo 24 ore senza febbre e senza antipiretici (Special
     Olympics 2024).
   - ripresa: nei 3 giorni dopo l'ultimo "corpo", se oggi stai bene, seduta corta e carichi fermi.
   Come sempre l'app propone e tu autorizzi. Niente jolly finche' il malanno e' segnato.
   Dolore al petto, battito irregolare o fiato corto dopo una febbre: medico, non coach. */
var MAL_TIPI=[["","No"],["collo","Sopra il collo"],["corpo","Febbre o tutto il corpo"]];
var MAL_RIPRESA=3;
var MAL_SPIEGA='<b>Sopra il collo</b>: naso chiuso o che cola, mal di gola, starnuti. <b>Febbre o tutto il corpo</b>: febbre, brividi, dolori muscolari diffusi, tosse col petto, nausea o diarrea.';
function malDi(b){ var v=b && b.mal; return (v==="collo" || v==="corpo")? v : ""; }
function malOggi(){ return malDi(benOn(today())); }
/* giorni dall'ultima giornata con febbre o malessere generale (1..MAL_RIPRESA), se oggi stai bene */
function malRipresa(){
  if(malOggi()) return 0;
  for(var i=1;i<=MAL_RIPRESA;i++){ if(malDi(benOn(stoGiorno(i)))==="corpo") return i; }
  return 0;
}
function malSegnale(){
  var m=malOggi(), r=malRipresa();
  if(m==="corpo") return {k:"malanno", n:"Malanno", lvl:2, t:"febbre o sintomi in tutto il corpo: oggi riposo"};
  if(m==="collo") return {k:"malanno", n:"Malanno", lvl:1, t:"sintomi sopra il collo: seduta leggera"};
  if(r) return {k:"malanno", n:"Ripresa", lvl:1, t:"febbre "+(r===1? "ieri" : r+" giorni fa")+": ripresa graduale"};
  return null;
}
/* per i carichi fermi: vale come il recupero basso (proposta «fermi») */
function malFermi(){ var s=malSegnale(); return s? {lvl:2, parts:[s.n+": "+s.t], hint:s.n+": "+s.t} : null; }
/* il tasto in Oggi: segna o togli il malanno di oggi, anche senza il resto del mattino */
function malApri(){
  var m=malOggi();
  sheet('<div class="eyebrow amb">Mi sento poco bene</div><h2 class="my4-8">Come ti senti oggi?</h2>'+
    '<div class="sm mut">'+MAL_SPIEGA+'</div>'+
    MAL_TIPI.map(function(t){ return '<button class="btn '+(m===t[0]? 'pri ' : '')+'mt8" data-a="malsegna" data-v="'+t[0]+'">'+(t[0]? t[1] : 'Sto bene')+'</button>'; }).join("")+
    '<div class="xs mut mt12">Cambia lo stato di oggi e le proposte sulla seduta; decidi sempre tu. Dolore al petto, battito irregolare o fiato corto: medico, non coach.</div>'+
    '<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
async function malSegna(v){
  var dt=today(), b=benOn(dt);
  if(!b){ b={date:dt, w:weekOf(dt)}; S.ben.push(b); }
  b.mal=(v==="collo" || v==="corpo")? v : "";
  benTouch(dt);
  var ok=await save(); closeSheet(); render(); if(SYNC.on()) doPush(false);
  toast(!ok? "NON salvato: vedi la scheda Coach" : b.mal? "Segnato: lo stato di oggi ne tiene conto" : "Tolto: oggi stai bene");
}

/* ---------- scendere di carico: quando ha senso proporlo ----------
   Solo dopo una salita recente (ultime 3 sedute di quell'esercizio) e solo se
   l'esecuzione non tiene: la segni tu a fine esercizio (pulita, sbavature, sporca),
   oppure lo dicono i numeri (sotto il minimo del range, dolore sull'esercizio,
   un lato che cede, cedimento su un composto). Uno stallo senza questi segni
   resta materia della diagnosi, non di questa proposta. */
function scendiCandidato(x){
  var m=meta(x.n); if(x.b || m.sec) return null;
  var h=hist(x.n).filter(function(r){ return r.load>0 && dataOk(r.date); }); if(!h.length) return null;
  var cur=h[h.length-1].load, prev=null, da=h.length;
  for(var i=h.length-1;i>=0;i--){ if(h[i].load!==cur){ prev=h[i].load; break; } da=i; }
  if(prev===null || cur<=prev) return null;
  var righe=h.slice(da), date=[]; righe.forEach(function(r){ if(date.indexOf(r.date)<0) date.push(r.date); });
  if(date.length>STO_SCENDI_SEDUTE) return null;
  var segni=[], punti=0, lo=x.lo||0;
  var tecMax=Math.max.apply(null, righe.map(function(r){ return r.tec==null? -1 : +r.tec; }));
  var tecSb=date.filter(function(d){ return righe.some(function(r){ return r.date===d && r.tec>=1; }); }).length;
  if(tecMax>=2){ segni.push("esecuzione segnata come sporca"); punti+=2; }
  else if(tecSb>=2){ segni.push("sbavature in "+tecSb+" sedute"); punti+=2; }
  else if(tecSb===1){ segni.push("qualche sbavatura nell'ultima esecuzione"); punti+=1; }
  var sotto=date.filter(function(d){ return righe.some(function(r){ return r.date===d && (r.reps||[]).some(function(v){ return v<lo; }); }); }).length;
  if(lo && sotto>=2){ segni.push("sotto le "+lo+" ripetizioni in "+sotto+" sedute"); punti+=2; }
  else if(lo && sotto===1){ segni.push("una seduta sotto le "+lo+" ripetizioni"); punti+=1; }
  var dol=0; righe.forEach(function(r){ var v=dolMax(dolParse(r.dolz||"")); if(v>dol) dol=v; });
  if(dol>=4){ segni.push("dolore "+dol+"/10 durante l'esercizio"); punti+=2; }
  if(m.t==="comp" && righe.some(function(r){ return r.rir===0; })){ segni.push("serie chiuse a cedimento"); punti+=1; }
  if(x.u){ var sb=false; date.forEach(function(d){ var S_=righe.filter(function(r){ return r.date===d && r.side==="S"; })[0], D_=righe.filter(function(r){ return r.date===d && r.side==="D"; })[0];
      if(S_ && D_){ var a=S_.reps.reduce(function(p,q){ return p+q; },0), c=D_.reps.reduce(function(p,q){ return p+q; },0); if(Math.abs(a-c)>=4) sb=true; } });
    if(sb){ segni.push("un lato cede molto prima dell'altro"); punti+=1; } }
  /* salita senza le due sedute al top che la regola chiede */
  var prima=h.slice(0,da).filter(function(r){ return r.load===prev; }), dPrima=[];
  prima.forEach(function(r){ if(dPrima.indexOf(r.date)<0) dPrima.push(r.date); });
  var ult2=dPrima.slice(-2), topPrima=ult2.length===2 && ult2.every(function(d){ return prima.some(function(r){ return r.date===d && r.top; }); });
  if(!topPrima){ segni.push("eri salito senza due sedute chiuse al top"); punti+=1; }
  if(punti<2) return null;
  return {n:x.n, cur:cur, prev:prev, segni:segni, sedute:date.length};
}

/* ---------- le proposte per la seduta di oggi ---------- */
function stoAlternativa(x, zona){
  var al=ALT[x.n]; if(!al) return null;
  var ok=["bande","corpo"].map(function(k){ return al[k]; }).filter(function(a){
    return a && a!==x.n && !esCarica(a, zona); });
  return ok[0]||null;
}
function proposteOggi(lista){
  var out=[], oggi=today(), st=statoOggi(), sg={};
  st.segnali.forEach(function(x){ sg[x.k]=x; });
  lista=lista||[];
  /* 0 · 5.11: febbre o malessere in tutto il corpo: oggi niente seduta, e nient'altro da decidere */
  if(malOggi()==="corpo"){
    out.push({id:"malriposo|"+oggi, tipo:"riposo", t:"Oggi niente seduta: riposo",
      perche:"Hai segnato febbre o sintomi in tutto il corpo. Allenarsi con la febbre può peggiorare la malattia: si riprende quando è passata da 24 ore senza antipiretici, e gradualmente.",
      effetto:"Oggi non ti alleni: la seduta la sposti dal Piano a un altro giorno, oppure resta da fare e la settimana si riadatta. Niente jolly e niente camminata svelta finché non passa. Dolore al petto, battito irregolare o fiato corto: medico, non coach."});
    return out;
  }
  /* 1 · carichi fermi oggi: due segnali di recupero insieme, o un malanno (5.11) */
  var rb=recoveryOggi() || malFermi();
  if(rb) out.push({id:"fermi|"+oggi, tipo:"fermi", t:"Oggi tieni i carichi dell'ultima volta",
    perche:(rb.hint||rb.parts.join(" · ")), effetto:"Le salite di carico restano in coda fino alla prossima seduta. Le ripetizioni le fai come vengono."});
  /* 2 · accorcia: giornata rossa, oppure due segnali fra sonno, testa, carico, cibo, giorni di fila */
  var deb=["malanno","sonno","testa","carico","cibo","fila"].filter(function(k){ return sg[k] && sg[k].lvl>=1; });
  if(lista.length>1 && (st.lvl>=2 || deb.length>=2 || (sg.malanno && sg.malanno.lvl>=1))){
    /* 5.3 (proposta 52): la seduta accorciata la sceglie la settimana, non la posizione in lista */
    var cr=stoCorta(lista), s0=serieTot(lista), m0=Math.round(minutiSeduta(lista));
    if(cr.serie<s0) out.push({id:"accorcia|"+oggi, tipo:"accorcia", t:"Seduta più corta: "+cr.serie+" serie invece di "+s0+", circa "+cr.min+"′",
      perche:"Segnali: "+(deb.length? deb.map(function(k){ return sg[k].n.toLowerCase()+" ("+sg[k].t+")"; }).join("; ") : st.perche)+".",
      effetto:"Carichi uguali, circa "+Math.max(0, m0-cr.min)+" minuti in meno: "+accorciaTesto(cr.cambi)+". Primo esercizio e multiarticolari restano interi; il resto si taglia dove la settimana ne ha meno bisogno.",
      con:cr.lista, senza:lista});
  }
  /* 2b · 5.7: l'ultima seduta della settimana lascia un gruppo sotto il minimo. Il ricalcolo non
     tocca mai la seduta di oggi (decidi tu): qui la propone rifatta con i dati di oggi, nel tempo
     che hai. Verificata sulla settimana 45 vera: A in 60', bicipiti da 9 a 12, 7 su 7. */
  var ch=stoChiudi(lista);
  if(ch) out.push({id:"chiudi|"+oggi, tipo:"chiudi", t:"Chiudi la settimana oggi: "+fineTesto(ch.f1),
    perche:"Oggi è l'ultima seduta della settimana e senza cambi resta "+fineTesto(ch.f0).replace(/^\d+ su \d+ · /, "")+". La seduta era stata preparata prima delle ultime sedute fatte.",
    effetto:"Stesso tempo (circa "+ch.min+"′ su "+ch.T+"′), carichi uguali: "+accorciaTesto(ch.cambi)+".",
    con:ch.lista, senza:lista});
  /* 3 · una zona che fa male: cambia gli esercizi che la caricano, dove c'e' un'alternativa */
  var zone=stoZone();
  Object.keys(zone).forEach(function(z){
    if(zonaFerma(z)) return;   /* a riposo: quegli esercizi non ci sono gia' */
    /* 5.20 · sopra 5 non si cambia esercizio, si toglie: vale subito, a meno che tu dica di no */
    if(zone[z].v>=DOL_STOP){
      var via=lista.filter(function(x){ return esCarica(x.n, z, true); }); if(!via.length) return;
      out.push({id:"zona|"+z+"|"+oggi, tipo:"zona", stop:true, zona:z, cambi:[], restano:[], via:via.map(function(x){ return x.n; }),
        con:lista.filter(function(x){ return via.indexOf(x)<0; }), senza:lista,
        t:zonaNome(z)+" "+zone[z].v+"/10: "+(via.length===1? "tolto 1 esercizio" : "tolti "+via.length+" esercizi"),
        perche:"Segnalata "+zone[z].da+". Sopra 5 la zona si ferma (regola 15): un esercizio diverso la caricherebbe lo stesso.",
        effetto:"Oggi senza "+via.map(function(x){ return x.n; }).join(", ")+". Vale già, finché non dici che è passato o non li rimetti. Se si ripete, fisioterapista."});
      return;
    }
    var toccati=lista.filter(function(x){ return esCarica(x.n, z); });
    if(!toccati.length) return;
    var cambi=[], restano=[];
    toccati.forEach(function(x){ var a=stoAlternativa(x, z); if(a) cambi.push([x.n, a]); else restano.push(x.n); });
    var conZ=lista.map(function(x){ var c=cambi.filter(function(q){ return q[0]===x.n; })[0]; return c? Object.assign(altDef(c[1]), {n:c[1], s:x.s}) : x; });
    out.push({id:"zona|"+z+"|"+oggi, tipo:"zona", zona:z, cambi:cambi, restano:restano, con:conZ, senza:lista,
      t:zonaNome(z)+" "+zone[z].v+"/10: "+(cambi.length? "cambia "+cambi.length+" esercizi"+(cambi.length===1?"o":"") : "attenzione su "+restano.length+" esercizi"+(restano.length===1?"o":"")),
      perche:"Segnalata "+zone[z].da+". Questi esercizi la caricano: "+toccati.map(function(x){ return x.n; }).join(", ")+".",
      effetto:(cambi.length? "Per oggi: "+cambi.map(function(c){ return c[0]+" → "+c[1]; }).join("; ")+". " : "")+
        (restano.length? "Restano come sono, con un avviso sulla scheda: "+restano.join(", ")+". " : "")+"Regola 15: da 3/10 si cambia esercizio, sopra 5 ci si ferma."});
  });
  /* 4 · scendi di un gradino: salita recente ed esecuzione che non tiene */
  lista.forEach(function(x){
    var c=scendiCandidato(x); if(!c) return;
    var id="scendi|"+c.n+"|"+c.cur, dc=(S.proposte||{})[id];
    if(dc && dc.r==="no" && giorniDa(dc.d)<14) return;   /* hai detto no: non la ripropongo per due settimane */
    out.push({id:id, tipo:"scendi", ex:c.n, cur:c.cur, prev:c.prev,
      t:c.n+": torna a "+c.prev+" kg",
      perche:"Sei a "+c.cur+" kg da "+c.sedute+" sedut"+(c.sedute===1?"a":"e")+" e: "+c.segni.join("; ")+".",
      effetto:"Due sedute a "+c.prev+" kg con l'esecuzione pulita fino al top del range, poi risali. Per la crescita cambia poco se le serie restano vicine al limite; quello che perdi è un po' di forza massima, per poco."});
  });
  return out;
}
function serieTot(lista){ return (lista||[]).reduce(function(a,x){ return a+(x.s||0); }, 0); }
/* 5.3: la seduta accorciata. Serie: mai piu' di quante ne lascerebbe il taglio di una serie
   per esercizio (stoAccorcia, la regola fino alla 5.2). Tempo: si parte da 15 minuti meno del
   minore fra tempo a disposizione e stima e si sale di 5 alla volta, mai oltre i minuti della
   regola vecchia, finche' la settimana non finisce almeno come con la regola vecchia
   (prima i gruppi sotto il mantenimento, poi quelli sotto il minimo, poi le serie che mancano). */
var _CORTA={k:"", v:null};
function cortaQualita(tot){
  var g=Object.keys(TGT), mant=0, sotto=0, buco=0;
  g.forEach(function(k){ var t=tot[k]||0; if(t<minMant(k)-0.01) mant++; if(t<TGT[k][0]-0.01){ sotto++; buco+=TGT[k][0]-t; } });
  return [mant, sotto, Math.round(buco*2)/2];
}
function cortaMeglio(a, b){ for(var i=0;i<a.length;i++){ if(a[i]!==b[i]) return a[i]<b[i]? 1 : -1; } return 0; }
function stoCorta(lista){
  var w=weekOf(today()), k=JSON.stringify((lista||[]).map(function(x){ return [x.n, x.s]; }))+"|"+S.log.length+"|"+today()+"|"+JSON.stringify((pianoSett(w)||{}).sedute||[])+"|"+JSON.stringify((S.dispo||{})[w]||{});
  k+="|"+riposoFirma(); if(_CORTA.k===k) return _CORTA.v;
  var B=tempoGiorno(w, today()), est=minutiSeduta(lista), vecchia=stoAccorcia(lista), fatte=fattePerOggi(w);
  var Tmin=Math.max(15, Math.round(Math.min(B, est)-15)), Tmax=Math.max(Tmin, Math.round(minutiSeduta(vecchia)));
  var o={cap:serieTot(vecchia), fatte:fatte, ultima:ultimaDellaSettimana(w), luogo:(typeof luogoOggi==="function"? luogoOggi() : "casa")};
  /* 5.7 (verifica della settimana tipo 45): fino al tempo della regola vecchia si prova ogni
     gradino di 5 minuti; vince la versione migliore per la settimana (meno gruppi sotto il
     mantenimento, poi sotto il minimo, poi il buco piu' piccolo) e, a parita', la piu' corta.
     Prima vinceva la prima buona quanto la regola vecchia: 48' con i bicipiti a 9 quando
     51' chiudevano 7 su 7. */
  var vs=[];
  for(var T=Tmin; T<=Tmax; T+=5){ var x=accorciaBil(lista, Object.assign({T:T}, o)); x.T=T; vs.push(x); }
  var v=vs[0];
  vs.forEach(function(x){ if(cortaMeglio(cortaQualita(x.tot), cortaQualita(v.tot))>0) v=x; });
  _CORTA={k:k, v:v};
  return v;
}
/* 5.7: la seduta di oggi rifatta dal generatore con le sedute gia' fatte, se e' l'ultima della
   settimana e lascia un gruppo sotto il minimo. Solo se la settimana migliora e sta nel tempo. */
var _CHIUDI={k:null, v:null};
function stoChiudi(lista){
  if(!lista || lista.length<2) return null;
  var w=weekOf(today()), e=seduteDelPiano(w).filter(function(x){ return x.stato==="oggi"; })[0];
  if(!e || !ultimaDellaSettimana(w)) return null;
  var k=JSON.stringify(lista.map(function(x){ return [x.n, x.s]; }))+"|"+S.log.length+"|"+today()+"|"+JSON.stringify((pianoSett(w)||{}).sedute||[])+"|"+JSON.stringify((S.dispo||{})[w]||{})+"|"+JSON.stringify((S.tempo||{})[w]||{})+"|"+(S.patches||[]).length;
  k+="|"+riposoFirma(); if(_CHIUDI.k===k) return _CHIUDI.v;
  var v=null, f0=fineSettimana(lista, w);
  if(f0.sotto.length){
    /* due candidate: la seduta rifatta dal generatore con le sedute gia' fatte, e la stessa
       seduta riequilibrata sulla settimana con le serie del piano e tutto il tempo di oggi.
       Vince la migliore per la settimana fra quelle che stanno nel tempo; a parita' la piu' corta. */
    var T=tempoGiorno(w, today()), cand=[];
    var g=generaSettimana(w, {fisse:[{data:today(), d:e.d, l:e.l}]});
    var x=(g && g.sedute||[]).filter(function(s){ return s.data===today() && s.d===e.d; })[0];
    if(x) cand.push(listaSeduta(Object.assign({}, e, {agg:x.agg, ser:x.ser, via:x.via})));
    cand.push(accorciaBil(lista, {T:T, cap:serieTot(lista), fatte:fattePerOggi(w), ultima:true, luogo:e.l||"casa"}).lista);
    var best=null;
    cand.forEach(function(nl){
      var f1=fineSettimana(nl, w), m=minutiSeduta(nl);
      if(m>T*TOLL+0.5 || cortaMeglio(cortaQualita(f1.tot), cortaQualita(f0.tot))<=0) return;
      var c=cortaMeglio(cortaQualita(f1.tot), best? cortaQualita(best.f1.tot) : [99,99,99]);
      if(!best || c>0 || (c===0 && m<best.m)) best={nl:nl, f1:f1, m:m};
    });
    if(best){
      var nl=best.nl, cambi=[];
      lista.forEach(function(a){ var b=nl.filter(function(y){ return y.n===a.n; })[0];
        if(!b || !(b.s>0)) cambi.push({n:a.n, tipo:"via"}); else if((b.s||0)!==(a.s||0)) cambi.push({n:a.n, tipo:"serie", da:a.s, a:b.s}); });
      nl.forEach(function(b){ if(b.s>0 && !lista.some(function(a){ return a.n===b.n; })) cambi.push({n:b.n, tipo:"nuovo", a:b.s}); });
      v={lista:nl.filter(function(y){ return y.s>0; }), f0:f0, f1:best.f1, cambi:cambi, min:Math.round(best.m), T:T};
    }
  }
  _CHIUDI={k:k, v:v};
  return v;
}
/* una serie in meno su tutto tranne il primo esercizio, mai sotto 2 (fino alla 5.2; resta come tetto delle serie) */
function stoAccorcia(lista){
  return lista.map(function(x,i){ return i===0 ? Object.assign({}, x) : Object.assign({}, x, {s:Math.max(Math.min(2, x.s||2), (x.s||2)-1)}); });
}
/* la seduta con le proposte che hai autorizzato */
function stoApplicaLista(lista){
  if(!lista || !lista.length) return lista||[];
  var out=lista.map(function(x){ return Object.assign({}, x); }), oggi=today();
  if(stoDecisa("chiudi|"+oggi)==="ok"){ var ch=stoChiudi(lista);
    if(ch) out=ch.lista.map(function(x){ var c=Object.assign({}, x); if(!lista.some(function(y){ return y.n===x.n; })) c.perChiudi=true; return c; }); }
  var zone=stoZone();
  Object.keys(zone).forEach(function(z){
    var dz=stoDecisa("zona|"+z+"|"+oggi); if(zonaFerma(z)) return;
    if(zone[z].v>=DOL_STOP){ if(dz!=="no") out=out.filter(function(x){ return !esCarica(x.n, z, true); }); return; }
    if(dz!=="ok") return;
    out=out.map(function(x){
      if(!esCarica(x.n, z)) return x;
      var a=stoAlternativa(x, z); if(!a || out.some(function(y){ return y.n===a; })) return Object.assign(x, {zona:z});
      return Object.assign(altDef(a), {n:a, s:x.s, da:x.n, zona:z, perZona:true});
    });
  });
  if(stoDecisa("accorcia|"+oggi)==="ok"){
    var prima=out;
    out=stoCorta(out).lista.map(function(x){ var y=prima.filter(function(z){ return z.n===x.n; })[0], c=Object.assign({}, x);
      if(!y) c.perAccorcia=true; else if((c.s||0)<(y.s||0)) c.corta=true; return c; });
  }
  return out;
}
/* il carico con cui partire: quello suggerito, o il gradino sotto se hai accettato di scendere */
function stoCarico(x, load){
  if(!load || x.b) return load;
  var id="scendi|"+x.n+"|"+load;
  if(stoDecisa(id)!=="ok") return load;
  var c=scendiCandidato(x);
  return (c && c.cur===load) ? c.prev : load;
}
/* avvisi sulla scheda dell'esercizio, in seduta */
function propNotaEsercizio(e, def){
  var h="";
  if(def.perZona) h+='<div class="flag info mt8"><b>⟲</b><div>Oggi al posto di '+esc(def.da)+': la zona '+esc(zonaNome(def.zona).toLowerCase())+' era segnalata.</div></div>';
  else if(def.zona) h+='<div class="flag disc mt8"><b>⚠</b><div>Carica la zona '+esc(zonaNome(def.zona).toLowerCase())+', segnalata oggi. Fino a 5/10 continua; se sale, ferma la serie e tocca ⚠ Dolore.</div></div>';
  if(def.scesoDa) h+='<div class="flag info mt8"><b>↓</b><div><b>'+e.load+' kg invece di '+def.scesoDa+'.</b> Due sedute pulite fino al top del range, poi risali.</div></div>';
  if(def.corta) h+='<div class="xs mut mt8">Seduta accorciata: meno serie, carico invariato.</div>';
  if(def.perChiudi) h+='<div class="xs mut mt8">Entrato oggi per chiudere la settimana: il gruppo era sotto il minimo.</div>';
  if(def.perAccorcia) h+='<div class="xs mut mt8">Entrato nella seduta accorciata: il gruppo era l\'unico sotto il minimo della settimana.</div>';
  return h;
}

/* ---------- 5.3 · l'effetto sulla settimana, prima del si' (proposta 51) ---------- */
function stoEffetto(p){
  if(!p.con || !p.senza || typeof fineSettimana!=="function") return "";
  var a=fineSettimana(p.con), b=fineSettimana(p.senza);
  if(fineTesto(a)===fineTesto(b)) return '<div class="xs" style="margin-top:4px;color:var(--mut)"><b>'+fineEtichetta(a)+'.</b> Uguale con e senza: '+esc(fineTesto(a))+'.</div>';
  return '<div class="xs mt4"><b>'+fineEtichetta(a)+'.</b> <span style="color:'+(a.ok>=b.ok?'var(--ok)':'var(--amb)')+'">'+(a.ok>=b.ok?'✓':'▲')+' Con il sì: '+esc(fineTesto(a))+'</span> · <span style="color:'+(b.ok>a.ok?'var(--ok)':'var(--amb)')+'">'+(b.ok>a.ok?'✓':'▲')+' senza: '+esc(fineTesto(b))+'</span></div>';
}
/* ---------- la scheda in Oggi ---------- */
function stoProposta(p){
  var d=stoDecisa(p.id);
  var h='<div class="prop" style="margin-top:10px'+(d==="ok"? ";border-color:var(--ok)" : d==="no"? ";opacity:.7" : "")+'">'+
    '<div class="sm b7">'+esc(p.t)+'</div>'+
    '<div class="xs mut mt4"><b>Perché.</b> '+esc(p.perche)+'</div>'+
    '<div class="xs mut mt4"><b>Cosa cambia.</b> '+esc(p.effetto)+'</div>'+stoEffetto(p);
  if(!d) h+='<div class="grid2 mt8"><button class="btn sm pri" data-a="stook" data-id="'+esc(p.id)+'">'+(p.stop? 'Va bene' : 'Autorizzo')+'</button>'+
    '<button class="btn sm ghost" data-a="stono" data-id="'+esc(p.id)+'">'+(p.stop? 'Rimettili' : 'No, resto sul piano')+'</button></div>';
  else h+='<div class="between mt8"><div class="xs" style="font-weight:700;color:'+(d==="ok"?"var(--ok)":"var(--mut)")+'">'+(d==="ok"? "Autorizzata ✓" : "Rifiutata: resta il piano")+'</div>'+
    '<button class="lnk sm" data-a="stox" data-id="'+esc(p.id)+'">Cambia idea</button></div>';
  return h+'</div>';
}
/* ---------- 5.5 · il verdetto in Oggi (proposta 45) ----------
   Il titolo, una frase e tre indicatori; tutti i segnali si aprono con «Tutti i segnali».
   Le proposte sulla seduta stanno nella coda delle decisioni (proposta 46). */
var STO_SIMB={0:"✓", 1:"▲", 2:"✕"};
var STO_CORTO={malanno:"Malanno", recupero:"Recupero", sonno:"Sonno", testa:"Testa", notte:"Notte", dolore:"Dolore", carico:"Carico 7 gg", fila:"Di fila", cibo:"Cibo ieri", reflusso:"Bruciore"};
function stoBreve(x){
  if(x.lvl==null) return "da compilare";
  if(x.k==="recupero" && !x.lvl){ var b=benOn(today()); return b && b.hrv? "HRV "+b.hrv+" · nella norma" : "nella norma"; }
  if(x.k==="carico"){ var m=/\(\+(\d+)%\)/.exec(x.t); return m? "+"+m[1]+"% sul solito" : "nel solito"; }
  if(x.k==="fila"){ var n=/(\d+) giorni/.exec(x.t); return n? n[1]+" giorni di fila" : x.t; }
  if(x.k==="cibo"){ return x.t.split(" · ")[0]; }
  return x.t.split(" · ").slice(0,2).join(" · ");
}
function stoFrase(st, conSeduta){
  var rc=st.segnali.filter(function(x){ return x.k==="recupero"; })[0], fuori=st.segnali.filter(function(x){ return x.lvl>=1; });
  if(st.parziale){
    var cosa=st.manca[0]==="il mattino"? "Manca il mattino: senza HRV e FC di stanotte lo stato è a metà."
      : (st.manca.length>1? "Mancano " : "Manca ")+st.manca.map(function(m){ return m==="HRV"? "l'HRV" : "la "+m; }).join(" e ")+" di stanotte: lo stato è a metà.";
    return cosa+(conSeduta===false? "" : " Seduta come da piano, RIR prudente sulle prime serie.");
  }
  if(!st.letti) return "Mancano i dati di oggi: compila il mattino.";
  var a=[];
  if(rc && rc.lvl===0) a.push("Recupero nella norma");
  var r2=fuori.filter(function(x){ return x.lvl>=2; }), r1=fuori.filter(function(x){ return x.lvl===1; });
  if(r2.length) a.push("pesa: "+r2.map(function(x){ return x.n.toLowerCase(); }).join(", "));
  if(r1.length) a.push("da guardare: "+r1.map(function(x){ return x.n.toLowerCase(); }).join(", "));
  if(!fuori.length) a.push(a.length? "il resto anche" : "tutti i segnali nella norma");
  var f=a.join(" · "); return f.charAt(0).toUpperCase()+f.slice(1)+".";
}
function cardVerdetto(conSeduta){
  var st=statoOggi(), col=st.col;
  var ord=st.segnali.slice().sort(function(a,b){ var la=a.lvl==null? -1 : a.lvl, lb=b.lvl==null? -1 : b.lvl;
    if(lb!==la) return lb-la; var pr={recupero:0, sonno:1, carico:2}; return (pr[a.k]!=null? pr[a.k] : 9)-(pr[b.k]!=null? pr[b.k] : 9); });
  var tre=ord.slice(0,3);
  var h='<div class="card verd" style="border-color:'+col+'"><div class="between"><div class="eyebrow" style="color:'+col+'">Stato di oggi</div>'+
    '<button class="lnk sm" data-a="stotutti">Tutti i segnali</button></div>'+
    '<h2 class="verd-t">'+(st.parziale? (conSeduta? STO_PARZ : STO_PARZ_RIPOSO) : (conSeduta? STO_TIT : STO_TIT_RIPOSO)[st.lvl])+'</h2>'+
    '<div class="sm mut">'+esc(stoFrase(st, conSeduta))+'</div>';
  if(tre.length) h+='<div class="ind3">'+tre.map(function(x){ var c=x.lvl==null? "mut" : ["c-ok","c-att","c-stop"][x.lvl];
    return '<div><span class="ik">'+esc(STO_CORTO[x.k]||x.n)+'</span><b class="'+c+'">'+(x.lvl==null? "○" : STO_SIMB[x.lvl])+' '+esc(stoBreve(x))+'</b></div>'; }).join("")+'</div>';
  var cl=(typeof hrvCaloLento==="function")? hrvCaloLento() : null;
  if(cl && cl.calo) h+='<div class="xs mt8 c-att">▲ '+esc(hrvCaloTesto(cl))+'</div>';
  if(!st.segnali.some(function(x){ return x.k==="recupero" && x.lvl!=null; })) h+='<button class="btn sm w100 mt12" data-a="ben" data-m="mattina">Compila il mattino</button>';
  /* 5.11: il malanno si segna anche a meta' giornata */
  var mo=malOggi();
  h+='<button class="lnk sm mt8" data-a="malapri">'+(mo? 'Malanno segnato: '+MAL_TIPI.filter(function(t){ return t[0]===mo; })[0][1].toLowerCase()+' · cambia' : 'Mi sento poco bene')+'</button>';
  if(!conSeduta){
    var sug=(typeof beneSuggerimentiOggi==="function")? beneSuggerimentiOggi(st) : [];
    sug.forEach(function(s){ h+='<div class="xs mt8"><b>'+esc(s.t)+'</b> <span class="mut">'+esc(s.m)+'</span></div>'; });
  }
  return h+'</div>';
}
/* tutti i segnali, in un foglio */
function stoTutti(){
  var st=statoOggi(), h='<div class="eyebrow" style="color:'+st.col+'">Stato di oggi</div><h2 class="my4-8">'+st.titolo+'</h2>'+
    (st.parziale? '<div class="sm c-att mb8">▲ '+esc(stoFrase(st, false))+'</div>' : '');
  st.segnali.forEach(function(x){
    var c = x.lvl==null ? "var(--dim)" : STO_COL[x.lvl];
    h+='<div class="strow"><i style="background:'+c+'"></i><span class="sn">'+(x.lvl==null? "○" : STO_SIMB[x.lvl])+' '+esc(x.n)+'</span><span class="sv">'+esc(x.t)+'</span></div>';
  });
  var rcn=st.segnali.filter(function(x){ return x.k==="recupero" && x.nota; })[0];
  if(rcn) h+='<div class="xs mut mt8">'+esc(rcn.nota)+'</div>';
  h+='<button class="lnk sm mt12" data-a="stoinfo">Come lo calcolo?</button><button class="btn ghost mt12" data-a="x">Chiudi</button>';
  sheet(h);
}
/* cardStato (fino alla 5.4) e' diventata cardVerdetto + la coda delle decisioni (js/35-decisioni.js) */
function stoInfo(){
  sheet('<div class="eyebrow glow">Stato di oggi</div><h2 class="my4-8">Come lo calcolo</h2>'+
    '<div class="sm">Metto insieme i dati che registri e li leggo uno accanto all\'altro. Ogni riga ha un colore: verde è nella norma, giallo è da tenere d\'occhio, rosso pesa da solo.</div>'+
    '<div class="gsez"><div class="eyebrow">I segnali</div><div class="sm">'+
    '<b>Recupero</b>: HRV sotto la tua fascia e FC a riposo sopra la norma insieme, oppure stress alto con sonno corto. Fascia e norma usano solo le notti dopo l\'ultimo cambio di misura ('+CAMBIO_MISURA+'). '+
    '<b>HRV in calo lento</b>: media dei 14 giorni più del '+Math.round(CALO_LENTO*100)+'% sotto il riferimento fisso (mediana delle prime '+RIF_NOTTI+' notti dopo il cambio). È solo un avviso. '+
    '<b>Sonno</b>: media delle ultime 3 notti sotto '+dec(SONNO_BASSO)+' ore (rosso sotto 6). '+
    '<b>Stress e mente</b>: stress da '+STRESS_ALTO+' in su o mente a 2 o meno, su 3 giorni. '+
    '<b>Dolore</b>: una zona da '+DOL_CAMBIA+'/10 al mattino o in seduta resta aperta finché non dici che è passata (sotto 3); il campo vuoto non vale zero. Conta anche una zona segnata tre volte in 14 giorni. Sopra 5 gli esercizi che la caricano escono dalla seduta. '+
    '<b>Carico</b>: serie dure degli ultimi 7 giorni oltre il '+Math.round(STO_CARICO*100)+'% della tua media. '+
    '<b>Cibo</b>: ieri sotto l\''+Math.round(STO_KCAL*100)+'% delle calorie previste. '+
    '<b>Reflusso</b>: 2 o 3 ieri sera. '+
    '<b>Malanno</b> (Mi sento poco bene): sopra il collo è giallo, seduta leggera; febbre o tutto il corpo è rosso, oggi riposo; nei 3 giorni dopo la febbre, ripresa graduale.</div></div>'+
    '<div class="gsez"><div class="eyebrow">Il giudizio</div><div class="sm">Un rosso, o tre gialli insieme, fanno una giornata da gestire. Un giallo solo: avanti con giudizio.</div></div>'+
    '<div class="gsez"><div class="eyebrow">Le proposte</div><div class="sm">Niente cambia da solo: ogni modifica alla seduta è una proposta che autorizzi o rifiuti, e puoi cambiare idea finché non inizi. Le tue decisioni vanno nel briefing del coach.</div></div>'+
    '<div class="gsez"><div class="eyebrow">Perché proposte e non blocchi</div><div class="sm">Regolare l\'allenamento sull\'HRV rende più o meno come un piano fisso, con meno giornate a vuoto (<a href="https://pubmed.ncbi.nlm.nih.gov/34489178/" target="_blank" rel="noopener" class="c-act">Düking 2021</a>; <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8507742/" target="_blank" rel="noopener" class="c-act">Manresa-Rocamora 2021</a>): il segnale aiuta, ma non basta a decidere al posto tuo. '+
    'Scendere di un gradino quando l\'esecuzione non tiene costa poco: la crescita non dipende dal carico se la serie arriva vicino al limite (<a href="https://pubmed.ncbi.nlm.nih.gov/33433148/" target="_blank" rel="noopener" class="c-act">Lopez 2021</a>). Le soglie sono scelte del progetto: il coach le può cambiare.</div></div>'+
    '<button class="btn mt16" data-a="x">Chiudi</button>');
}
/* per il coach: stato e decisioni, in una riga */
function stoTestoCoach(){
  var st=statoOggi(), L=[];
  L.push("Stato di oggi: "+st.titolo.toLowerCase()+" · "+st.segnali.map(function(x){ return x.n+": "+x.t+(x.lvl>=1? " ["+(x.lvl>=2?"rosso":"giallo")+"]" : ""); }).join(" · "));
  var dec_=Object.keys(S.proposte||{}).filter(function(k){ return giorniDa(S.proposte[k].d)<=14; }).sort(function(a,b){ return s2d(S.proposte[b].d)-s2d(S.proposte[a].d); });
  if(dec_.length) L.push("Proposte dell'app, ultimi 14 giorni: "+dec_.map(function(k){ var p=S.proposte[k], a=k.split("|");
    return p.d.slice(0,5)+" "+a[0]+(a[0]==="scendi"? " "+a[1]+" da "+a[2]+" kg" : a[0]==="zona"? " "+a[1] : a[0]==="kcal"? " target a "+a[1] : a[0]==="prot"? " proteine a "+a[1]+" g" : "")+" → "+(p.r==="ok"?"autorizzata":"rifiutata"); }).join("; "));
  return L;
}

document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a;
  if(a==="stook"||a==="stono"||a==="stox"){
    window._sy=window.scrollY;
    var id=el.dataset.id, sulTarget=/^(kcal|prot)\|/.test(id), fatto="";
    stoDecidi(id, a==="stook"? "ok" : a==="stono"? "no" : null);
    /* le proposte sul target del cibo si applicano subito; quelle sulla seduta quando la apri */
    if(a==="stook" && sulTarget && typeof fabApplica==="function") fatto=fabApplica(id);
    /* 5.3: la decisione cambia la seduta di oggi; i giorni dopo si riadattano, se serve */
    var rc=(!sulTarget && typeof settimanaRiadatta==="function")? settimanaRiadatta("decisione") : null;
    save(); render(); if(SYNC.on()) doPush(false);
    toast((a==="stook"? (fatto || "Autorizzata: vale per la seduta di oggi") : a==="stono"? (sulTarget? "Rifiutata: il target resta com'è" : "Rifiutata: resta il piano") : "Proposta riaperta: la seduta torna quella del piano")+(rc? " · settimana riadattata" : ""));
    return;
  }
  if(a==="stoinfo"){ stoInfo(); return; }
  if(a==="malapri"){ malApri(); return; }
  if(a==="malsegna"){ malSegna(el.dataset.v); return; }
  if(a==="stotutti"){ stoTutti(); return; }
  if(a==="tec"){
    var d=S.draft, e=d && d.ex[+el.dataset.i]; if(!e) return;
    window._sy=window.scrollY;
    e.tec = (e.tec===+el.dataset.v) ? null : +el.dataset.v; save(); render(); return;
  }
});
