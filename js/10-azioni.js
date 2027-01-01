
/* ---------- azioni ---------- */
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a, i=+el.dataset.i, j=+el.dataset.j, v=el.dataset.v, d=S.draft;
  var e = d ? d.ex[i] : null;
  var def = d ? ((e && e.def) ? e.def : PLAN[d.day].ex[i]) : null;
  window._sy = window.scrollY;

  if(a==="nav"){ vaiA(v); render(); return; }
  if(a==="corpog"){ CORPO.g=v; CORPO.acc=null; render(); return; }
  if(a==="mappaok"){ mappaVista(); render(); return; }
  if(a==="cimp"){ COACH_IMP=!COACH_IMP; window._sy=0; render(); return; }
  if(a==="csto"){ COACH_STO=!COACH_STO; render(); return; }
  if(a==="pianosez"){ vaiA("es"); render(); return; }
  if(a==="libsez"){ LIB_SEZ=v; V="lib"; window._sy=0; render(); return; }
  /* con una seduta in corso, Inizia la riprende: non ne apre un'altra sopra */
  if(a==="open"){ if(S.draft){ SES.ridotta=false; V="oggi"; window._sy=0; closeSheet(); render(); return; } startSession(el.dataset.d, false, false, el.dataset.l||undefined, el.id==="ogtb"? ogtScelta(el.dataset.d, el.dataset.l) : null); if(el.id==="ogtb") ogtSegna(); return; }
  if(a==="riduci"){ SES.ridotta=true; SES.ed=null; window._sy=0; render(); return; }
  if(a==="riprendi"){ SES.ridotta=false; V="oggi"; window._sy=0; render(); return; }
  if(a==="sesclassica"){ S.sedutaClassica=!S.sedutaClassica; SES.ed=null; window._sy=0; save(); render();
    toast(S.sedutaClassica? "Vista di prima: per tornare alla tabella c'è «Vista nuova» in fondo" : "Vista nuova: tocca il RIR per chiudere la serie"); return; }
  if(a==="sesed"){ var kk=el.dataset.k; SES.ed=(SES.ed && SES.ed.i===i && SES.ed.k===kk)? null : {i:i, k:kk}; render(); return; }
  if(a==="sesriga"){ SES.ed=(SES.ed && SES.ed.i===i && SES.ed.k==="riga" && SES.ed.j===j)? null : {i:i, k:"riga", j:j}; render(); return; }
  if(a==="sesrir"){ serieChiudi(e, def, i, +v); return; }
  if(a==="warm"){ d.warm[i]=!d.warm[i]; render(); return; }
  if(a==="wall"){ var all=d.warm.every(Boolean); d.warm=d.warm.map(()=>!all); render(); return; }
  if(a==="tip"){ guideSheet(def.n, def.tip); return; }
  if(a==="gwarm"){ guideSheet(warmNome(i, d? d.day : "A"), warmTesto(i, d? d.day : "A")); return; }
  if(a==="guida"){ guideSheet(el.dataset.n, ""); return; }
  if(a==="errtip"){ erroreTipico(el.dataset.n); return; }
  if(a==="figvel"){ Fig.vel=+v||1; Fig.pausa=false; Fig.riparti(); return; }
  if(a==="figpausa"){ Fig.pausa=!Fig.pausa; el.textContent=Fig.pausa?"Riprendi":"Pausa"; return; }
  if(a==="luogo"){ S.luogo={v:v, date:today()}; save(); render(); return; }
  if(a==="picco"){ var wk=weekOf(today()); S.picco=S.picco||{}; if(S.picco[wk]) delete S.picco[wk]; else S.picco[wk]=true; cfgTocca("picco"); save(); render();
    toast(S.picco[wk]? "Settimana di picco: bersaglio 2 sedute essenziali" : "Bersaglio di nuovo a 4 sedute"); return; }
  if(a==="libf"){ LIBF.eq=v; render(); return; }
  if(a==="libazz"){ LIBF={eq:"tutti", pat:"", mu:"", sed:""}; LIB_Q=""; render(); return; }
  if(a==="kpi"){ kpiSheet(v); return; }
  if(a==="ptab"){ progTab(v); return; }
  if(a==="progoff"){ PROG_OFF=+v||0; render(); return; }
  if(a==="lift"){ liftSheet(el.dataset.n); return; }
  if(a==="posf"){ posScegli(v); return; }
  if(a==="piano"){ pianoApri(); return; }
  if(a==="pricalcola"){ pianoRicalcola(); return; }
  if(a==="pundo"){ if(pianoAnnulla()){ save(); render(); toast("Settimana come prima: oggi non la riadatto più"); } return; }
  if(a==="pundok"){ if(S.pianoUndo){ delete S.pianoUndo; save(); render(); } return; }
  if(a==="dispoP"||a==="dispoT"){ dispoTocca(el); return; }
  if(a==="corpo30"){ avvia30(); return; }
  if(a==="jolly"){ jollyApri(v); return; }
  if(a==="jt"){ JS.t=+v; JS.lista=null; jollySheet(); return; }
  if(a==="jl"){ JS.i=+v||0; JS.lista=null; jollySheet(); return; }
  if(a==="jp"){ JS.pasto=!JS.pasto; JS.lista=null; jollySheet(); return; }
  if(a==="jm"){ JS.modo=v; jollySheet(); return; }
  if(a==="jsm"||a==="jsp"||a==="jsx"||a==="jsa"||a==="jr"){ jollyModifica(a, v); return; }
  if(a==="jaltro"){ closeSheet(); pianoApri(); return; }
  if(a==="jgo"){ jollyAvvia(); return; }
  if(a==="catinfo"){ sheet('<div class="eyebrow glow">La catena</div><h2 class="my4-8">Come si conta una settimana</h2>'+
    '<div class="flag info" style="border-color:var(--ok)"><b class="c-ok">Piena</b><div>Tutti e 7 i gruppi al minimo di serie dure (10, core 6), con qualsiasi numero di sedute.</div></div>'+
    '<div class="flag info"><b>Mantenimento</b><div>Ogni gruppo almeno a un terzo del minimo (4 serie, core 2). Conta nella catena (barra a righe); dopo 3 di fila l\'app avvisa.</div></div>'+
    '<div class="flag stop"><b>Sotto</b><div>Un gruppo è rimasto sotto il terzo. Se manca poco, una seduta jolly da 15-30′ basta.</div></div>'+
    '<div class="xs mut mt8">A parità di serie la frequenza conta poco (Pelland 2026); un terzo della dose ha mantenuto la massa nei più giovani, non del tutto negli over 60 (Bickel 2011). Regola 7.</div>'+
    '<button class="btn ghost mt12" data-a="x">Chiudi</button>'); return; }
  if(a==="p30"){ piano30(); return; }
  if(a==="pposto"){ var dd=el.dataset.date; PS.dispo[dd]=v; if(PS.forza[dd] && !modOk(v, PS.forza[dd])) delete PS.forza[dd];
    Object.keys(PS.fissa).forEach(function(k){ if(PS.fissa[k]===dd && v==="no") delete PS.fissa[k]; }); pianoCalcola(); pianoSheet(); return; }
  if(a==="ptempo"){ PS.tempo[el.dataset.date]=+v; pianoCalcola(); pianoSheet(); return; }
  if(a==="pstrut"){ pianoStruttura(+v); return; }
  if(a==="ukk"){ ukkSheet(); return; }
  if(a==="aerobinfo"){ aerobInfo(); return; }
  if(a==="ukksalva"){ var ur=ukkSalva((document.getElementById("ukkT")||{}).value, (document.getElementById("ukkF")||{}).value);
    if(ur.err){ toast(ur.err); return; } save(); if(SYNC.on()) doPush(false); closeSheet(); render(); toast("VO₂max stimato "+dec(ur.vo2)+" ml/kg/min"); return; }
  if(a==="pmin"){ pianoMinuti(v==="misto"? v : +v, el.dataset.date); return; }
  if(a==="pdispo1"){ var d1=el.dataset.date, w1=weekOf(d1); if(giorniFa(d1)>0) return; S.dispo=S.dispo||{}; var cc=["casa","fuori","fuori0","no"], cur=dispoGiorno(w1,d1);
    S.dispo[w1]=S.dispo[w1]||{}; S.dispo[w1][d1]=cc[(cc.indexOf(cur)+1)%4]; cfgTocca("settimane"); save(); render(); toast(GG_NOME[ggDi(d1)]+" "+d1.slice(0,5)+": "+({casa:"a casa",fuori:"fuori con le bande",fuori0:"fuori senza attrezzi",no:"occupato"}[S.dispo[w1][d1]])+". Adatta la settimana per ricalcolare"); return; }
  if(a==="psl"){ pianoFissaTutto(); PS.forza[PS.sedute[i].data]=v; pianoCalcola(); pianoSheet(); return; }
  if(a==="psave"){ pianoSalva(); closeSheet(); render(); toast("Piano della settimana salvato"); return; }
  if(a==="pics"){ pianoSalva(); download("rachide-sedute-sett"+PS.w+".ics", icsSedute(PS.w, PS.sedute), "text/calendar"); closeSheet(); render(); toast("Apri il file: il Calendario ti chiede dove aggiungerlo"); return; }
  if(a==="pics0"){ var w0=weekOf(today()); download("rachide-sedute-sett"+w0+".ics", icsSedute(w0, seduteDelPiano(w0).filter(function(e){ return e.stato==="oggi"||e.stato==="futura"||e.stato==="saltata"; })), "text/calendar"); toast("Apri il file: il Calendario ti chiede dove aggiungerlo"); return; }
  if(a==="dz"){ dolTocca(el.dataset.p, el.dataset.z); return; }
  if(a==="dv"){ dolValore(el.dataset.p, el.dataset.z, +v); return; }
  if(a==="dnone"){ dolNessuno(el.dataset.p); return; }
  if(a==="doles"){ dolEsercizio(i); return; }
  if(a==="dolesok"){ dolEsercizioSalva(i); return; }
  if(a==="scan"){ scanApri(el.dataset.m); return; }
  if(a==="scanman"){ scanManuale(); return; }
  if(a==="scanmanok"){ var nn=document.getElementById("scann"); SCAN.letto=false; scanTrovato(nn? nn.value : ""); if(!SCAN.letto) toast("Il numero non è un codice a barre valido: controlla le cifre"); return; }
  if(a==="prodg"){ PROD_G=+v; formProdotto(el.dataset.n, +v); return; }
  if(a==="prodadd"){ prodottoAggiungi(el.dataset.n); return; }
  if(a==="prodedit"){ formEtichetta(el.dataset.n, (S.prodotti||{})[el.dataset.n], ""); return; }
  if(a==="etsave"){ etichettaSalva(el.dataset.n); return; }
  if(a==="prodapri"){ SCAN.mk=el.dataset.m; PROD_G=null; formProdotto(el.dataset.n); return; }
  if(a==="sgen"){ var k=document.getElementById("syK"); if(k){ k.value=segretoCasuale(); copy(k.value, "Frase copiata: incollala nello script"); } return; }
  if(a==="ics"){ download("rachide-promemoria.ics", icsPromemoria(), "text/calendar"); toast("Apri il file: il Calendario ti chiede dove aggiungerlo"); return; }
  if(a==="suoni"){ S.suoni=!suoniOn(); cfgTocca("suoni"); save(); render(); if(S.suoni) setTimeout(function(){ suono("serie"); }, 50); return; }
  if(a==="schermo"){ S.schermoAcceso=(S.schermoAcceso===false); cfgTocca("suoni"); save(); render(); toast(S.schermoAcceso? "Lo schermo resta acceso mentre guardi gli esercizi e ti alleni" : "Lo schermo si spegne come sempre"); return; }
  if(a==="silenz"){ S.suoniSilenzioso=(S.suoniSilenzioso===false); cfgTocca("suoni"); save(); render(); return; }
  if(a==="vol"){ S.volume=v; cfgTocca("suoni"); save(); render(); suono("fine"); return; }
  if(a==="suonoprova"){ provaSuoni(); return; }
  if(a==="ag"){ agendaApri(v, el.dataset.m); return; }
  if(a==="saveprof"){ saveProfilo(); return; }
  if(a==="profilo"){ formProfilo(); return; }
  if(a==="wgo"){ warmGuidato(0); return; }
  if(a==="wgnext"){ warmFatto(WG? WG.i : 0); warmAvanti(); return; }
  if(a==="wgprev"){ if(WG && WG.i>0){ WG={i:WG.i-1, t0:Date.now(), pausa:0, fermo:null}; warmPasso(); } return; }
  if(a==="wgpausa"){ if(!WG) return; if(WG.fermo){ WG.pausa+=Date.now()-WG.fermo; WG.fermo=null; el.textContent="Pausa"; Fig.pausa=false; } else { WG.fermo=Date.now(); el.textContent="Riprendi"; Fig.pausa=true; } return; }
  if(a==="wgstop"){ WG=null; Fig.pausa=false; closeSheet(); render(); return; }
  if(a==="hold"){ holdStart(i, v); return; }
  if(a==="holdok"){ holdStop(true); return; }
  if(a==="hold0"){ holdStop(false); return; }
  if(a==="full"){ var f=document.getElementById("gfull"); if(f) f.style.display = f.style.display==="none"?"block":"none"; return; }
  if(a==="x"){ CIB_DAY=0; WG=null; Fig.pausa=false; closeSheet(); render(); return; }
  if(a==="band"){ e.band=v; save(); render(); return; }
  if(a==="load+"||a==="load-"){
    var st=stepOf(e.n), nv=e.load+(a==="load+"?st:-st);
    e.load=Math.max(0,nv);
    save(); render();
    if(a==="load+" && e.load>caricoDisponibile(e.n)) toast("Oltre i dischi di casa ("+dec(caricoDisponibile(e.n))+" kg): se li hai comprati, aggiorna «Dischi di casa» in ⚙ → Impostazioni");
    return;
  }
  if(a==="v+"||a==="v-"){ e.cur.v=Math.max(0,e.cur.v+(a==="v+"?(meta(e.n).sec?5:1):(meta(e.n).sec?-5:-1))); render(); return; }
  if(a==="l+"||a==="l-"){ e.cur.S=Math.max(0,e.cur.S+(a==="l+"?(meta(e.n).sec?5:1):(meta(e.n).sec?-5:-1))); render(); return; }
  if(a==="r+"||a==="r-"){ e.cur.D=Math.max(0,e.cur.D+(a==="r+"?(meta(e.n).sec?5:1):(meta(e.n).sec?-5:-1))); render(); return; }
  if(a==="set"){ serieChiudi(e, def, i, null); return; }
  if(a==="undo"){ e.sets.splice(j,1); SES.ed=null; if(e.piano && e.sets.length<e.piano.k) e.load=e.piano.alto; save(); render(); return; }
  if(a==="rir"){ var jj=el.dataset.j!==undefined ? +el.dataset.j : e.sets.length-1; if(e.sets[jj]) e.sets[jj].rir=+v; SES.ed=null;
    /* il RIR dell'esercizio e' quello dell'ultima serie che lo ha */
    for(var q=e.sets.length-1;q>=0;q--){ if(e.sets[q].rir!=null){ e.rir=e.sets[q].rir; break; } }
    save(); render(); suono("conto");
    if(+v===0 && meta(e.n).t==="comp") toast("Cedimento su un composto: la regola è RIR 1-2"); return; }
  if(a==="duro"){ e.duro=v; save(); render(); return; }
  if(a==="fgo"){ var nk=+el.dataset.k; if(nk<0) nk=0; d.cur=nk; window._sy=0; save(); render(); return; }
  if(a==="vista"){ S.vistaTutte=!S.vistaTutte; window._sy=0; save(); render(); return; }
  if(a==="rest+"){ rest.end+=30000; if(rest.end>Date.now()) rest.over=false; if(rest.end-Date.now()>-30000) rest.late=false; render(); return; }
  if(a==="rest0"){ stopRest(); render(); return; }
  if(a==="abort"){ if(confirm("Annullare la sessione? I dati non vengono salvati.")){ S.draft=null; stopRest(); save(); render(); } return; }
  if(a==="setmore"){ e.more=!e.more; save(); render(); return; }
  if(a==="cnok"){ coachFatto(el.dataset.id); return; }
  if(a==="cnadd"){ extraAdd(el.dataset.n, true); return; }
  if(a==="exadd0"){ formExtra(); return; }
  if(a==="exadd"){ extraAdd(el.dataset.n, el.dataset.p==="1"); return; }
  if(a==="exrm"){ extraDel(i); return; }
  if(a==="close"){ closeSession(); return; }
  if(a==="savesess"){ commitSession(); return; }
  if(a==="restday"){ restForm(); return; }
  if(a==="saverest"){ saveRest(); return; }
  if(a==="freeze"){ var n=+el.dataset.w||3; S.freeze={until:weekOf(today())+n-1, note:"Fase di stabilizzazione"}; cfgTocca("freeze"); save(); render(); toast("Carichi congelati fino alla settimana "+S.freeze.until); return; }
  if(a==="unfreeze"){ S.freeze=null; cfgTocca("freeze"); save(); render(); toast("Congelamento rimosso"); return; }
  if(a==="mis"){ formMis(); return; }
  /* 5.7: il tasto + (proposta 48) */
  if(a==="piu"){ piuApri(); return; }
  if(a==="piudol"){ piuDolore(); return; }
  if(a==="piucam"){ piuCamminata(); return; }
  if(a==="benm"||a==="bens"){ agendaApri(a); return; }
  /* 5.7: Corpo come pannello (proposta 49) */
  if(a==="cpar"){ cparApri(v); return; }
  if(a==="cparper"){ CPAR_PER=+v; cparApri(el.dataset.k); return; }
  if(a==="cpunto"){ cparPunto(el); return; }
  if(a==="ccard"){ ccardApri(v); return; }
  if(a==="cbene"){ sheet(cardBenessere()+'<button class="btn ghost mt12" data-a="x">Chiudi</button>'); return; }
  if(a==="savemis"){ saveMis(); return; }
  if(a==="ben"){ formBen(el.dataset.d||null, false, el.dataset.m||undefined); return; }
  if(a==="chiusw"){ formChiusura(); return; }
  if(a==="savechiusw"){ saveChiusura(); return; }
  if(a==="pasto"){ formPasto(el.dataset.m, el.dataset.c); return; }
  if(a==="alcq"){ var ne=document.getElementById("alcq_"+el.dataset.k); if(ne) ne.textContent=Math.max(0, Math.min(12, (+ne.textContent||0)+(+el.dataset.v||0))); return; }
  if(a==="cibcond"){ var mkc=el.dataset.m, fc=el.dataset.f; cibCondimento(mkc, +el.dataset.v||0).then(function(){ render(); if(fc) formPasto(mkc); }); return; }
  if(a==="cibsalta"){ cibSalta(el.dataset.m).then(function(){ closeSheet(); render(); }); return; }
  if(a==="cibday"){ CIB_DAY=+el.dataset.v||0; render(); formPasto(el.dataset.m, el.dataset.c); return; }
  if(a==="cibadd"){ if(typeof AGG!=="undefined" && AGG.scegli){ var cx=cibFind(el.dataset.n); if(cx) aggScelto(cx); return; }
    cibAdd(el.dataset.m, el.dataset.n).then(function(){ render(); formPasto(el.dataset.m); toast(el.dataset.n+" aggiunto"); }); return; }
  if(a==="cibric"){ cibAddRic(el.dataset.m, el.dataset.n).then(function(){ render(); formPasto(el.dataset.m); }); return; }
  if(a==="cibq"){ cibQ(el.dataset.m, +el.dataset.i, +el.dataset.d).then(function(){ render(); formPasto(el.dataset.m); }); return; }
  if(a==="cibdel"){ cibDel(el.dataset.m, +el.dataset.i).then(function(){ render(); formPasto(el.dataset.m); }); return; }
  if(a==="cibrec"){
    var src=el.dataset.s==="s" ? _CIBS : _CIBR, vv=src[+el.dataset.i];
    if(vv) cibAddVoce(el.dataset.m, vv).then(function(){ render(); formPasto(el.dataset.m); });
    return;
  }
  if(a==="cibprot"){ var cp=_CIBP, mkp=el.dataset.m; if(!cp) return;
    cibAddVoce(cp.k, cp.v).then(function(){ render(); formPasto(mkp); toast(cp.v.n+" aggiunto allo "+meal(cp.k).n.toLowerCase()); }); return; }
  if(a==="ricsalva"){ formRicetta(el.dataset.m); return; }
  if(a==="ricok"){ var rn=document.getElementById("ricNome"), mkr=el.dataset.m;
    if(!rn || !rn.value.trim()){ toast("Dai un nome alla ricetta"); return; }
    if(ricettaSalva(mkr, rn.value)){ save(); if(SYNC.on()) doPush(false); formPasto(mkr); toast("Ricetta salvata"); } return; }
  if(a==="ricvia"){ if(confirm("Togliere la ricetta «"+el.dataset.n+"»?")){ ricettaTogli(el.dataset.n); save(); if(SYNC.on()) doPush(false); formPasto(el.dataset.m); } return; }
  if(a==="cibrip"){ cibRipeti(el.dataset.m).then(function(){ render(); formPasto(el.dataset.m); }); return; }
  if(a==="cibcal"){
    S.cibOff=+el.dataset.v||0; S.cibOffTs=today(); cfgTocca("cibo");
    save().then(function(){ render(); toast("Target aggiornato: "+cibTarget().kcal+" kcal"); });
    return;
  }
  if(a==="cibz"){ if(confirm("Azzerare questa giornata?")) cibReset().then(render); return; }
  if(a==="benadd"){ var y=new Date(); y.setDate(y.getDate()-1); formBen(d2s(y), true); return; }
  if(a==="saveben"){ saveBen(el.dataset.d||null); return; }
  if(a==="bendel"){ delBen(el.dataset.d); return; }
  if(a==="esess"){ editSess(el.dataset.id); return; }
  if(a==="esesssave"){ saveSessEdit(el.dataset.id); return; }
  if(a==="esessdel"){ delSess(el.dataset.id); return; }
  if(a==="aggiorna"){ aggiornaApp(); return; }
  if(a==="swagg"){ swApplica(); return; }
  if(a==="purga"){ purgaSheet(); return; }
  if(a==="purgago"){ purgaVai(); return; }
  if(a==="sett"){ formChiusura(); return; }
  if(a==="mob"){ formMob(); return; }
  if(a==="savemob"){ saveMob(); return; }
  if(a==="mobhow"){ mobHow(el.dataset.k); return; }
  if(a==="mobback"){ formMob(); return; }
  if(a==="mini"){ miniSheet(el.dataset.d); return; }
  if(a==="minigo"){ startSession(el.dataset.d, true); closeSheet(); return; }
  if(a==="sim"){ formSim(); return; }
  if(a==="savesim"){ saveSim(); return; }
  if(a==="brief"){ copy(briefing(),"Briefing copiato. Col foglio collegato il coach lo legge anche da App_Coach."); return; }
  if(a==="tsv"){ copy(tsv(),"Righe copiate. Incolla in Log_Esercizi."); return; }
  if(a==="dlj"){
    download("rachide-"+today().replace(/\//g,"-")+".json", JSON.stringify(S), "application/json");
    S.lastBackup=today(); save(); closeSheet(); render();
    toast("Backup scaricato. Spostalo su Drive."); return; }
  if(a==="dlt"){ download("log-"+today().replace(/\//g,"-")+".tsv", tsv(), "text/tab-separated-values"); return; }
  if(a==="imp"){ importer(); return; }
  if(a==="stest"){ storageTest(); return; }
  if(a==="scfg"){ syncForm(); return; }
  if(a==="ssave"){ syncSave(); return; }
  if(a==="snuovo"){ sheetTelefonoNuovo(); return; }
  if(a==="scodcopia"){ copy(codiceCollegamento(), "Codice copiato: mettilo dove tieni le password"); return; }
  if(a==="sdiag"){ syncDiag(); return; }
  if(a==="spull"){ doPull(true); return; }
  if(a==="spush"){ doPush(true); return; }
  if(a==="pprev"){ patchPreview(); return; }
  if(a==="pincolla"){ patchIncolla(); return; }
  if(a==="propvedi"){ var pa=propAttiva(); if(pa) patchPreview(pa.testo, pa.id); return; }
  if(a==="propno"){ if(S.prop) S.propFatta=S.prop.id; cfgTocca("proposta"); save(); render(); toast("Proposta scartata: scrivi al Coach cosa non va"); return; }
  if(a==="propcheck"){ propCheck(true); return; }
  if(a==="livello"){ var ln=el.dataset.n, ll=+el.dataset.l; if(SCALE[ln] && ll>=1 && ll<=SCALE[ln].length){ passaLivello(ln, ll); _PGC=null; save(); render(); toast(ln+": livello "+ll+" da oggi"); if(SYNC.on()) doPush(false); } return; }
  if(a==="dischi"){ var dv=Math.max(5, Math.min(60, dischiCasa()+(+el.dataset.v||0))); S.dischi=dv; cfgTocca("impostazioni"); save(); PLAN=buildPlan(); render(); toast("Dischi di casa: "+dec(dv)+" kg per manubrio"); if(SYNC.on()) doPush(false); return; }
  if(a==="passo1"){ S.passo1=!S.passo1; cfgTocca("passo1"); save(); PLAN=buildPlan(); render(); toast(S.passo1?"Gradino 1 kg per manubrio":"Gradino 2 kg"); if(SYNC.on()) doPush(false); return; }
  if(a==="ridotta"){ startSession(el.dataset.d, false, true); return; }
  if(a==="papply"){ patchApply(); return; }
  if(a==="prev"){ if(confirm("Annullare l'ultima modifica al piano?")){ S.patches.pop(); cfgTocca("patches"); PLAN=buildPlan(); save(); render(); toast("Modifica annullata"); } return; }
});
/* selezione singola dentro i pannelli: un solo gestore per tutti i form */
document.addEventListener("click", function(ev){
  var gg=ev.target.closest("[data-gg]");
  if(gg && gg.classList.contains("pill")){ gg.classList.toggle("on"); return; }
  var sdp=ev.target.closest("[data-sd]");
  if(sdp){ var cw=document.getElementById("bCittaW"); if(cw) cw.style.display = sdp.dataset.sd==="Fuori" ? "block" : "none"; }
  var axp=ev.target.closest("#bAlc [data-x]");
  if(axp){ var aq=document.getElementById("bAlcQ"); if(aq) aq.classList.toggle("hide", axp.dataset.x!=="1"); }
  /* nt = dolore di notte, sv = camminata svelta: senza qui i loro «Sì» non si potevano scegliere.
     5.9: tp = camminata continua o a intervalli, pc = percorso solito */
  var keys=["en","sig","r","c","p","x","q","s","st","me","sd","mo","dl","do","nt","sv","rn","tp","pc","ml"];
  for(var i=0;i<keys.length;i++){
    var b=ev.target.closest("[data-"+keys[i]+"]");
    if(b && b.classList.contains("pill")){
      [].forEach.call(b.parentNode.children, p=>p.classList.remove("on"));
      b.classList.add("on"); return;
    }
  }
});
document.addEventListener("input", function(ev){
  var t=ev.target;
  if(t.id==="libq"){ libFiltra(t.value); return; }
  if(t.id==="libpat"||t.id==="libmu"||t.id==="libsed"){ LIBF[t.id.slice(3)]=t.value; render(); return; }
  if(t.dataset && t.dataset.o){ salvaOrario(t.dataset.o, t.value); return; }
  if(t.dataset.note!==undefined && S.draft){ S.draft.ex[+t.dataset.note].note=t.value; save(); }
});

/* ---------- sessione ---------- */
function restForm(){
  var w=weekOf(today()), tutte=S.sess.filter(function(s){ return s.w===w; });
  var liberi=giorniSettimana(w).filter(function(d){ return !sedutaCoperta(w, d); });
  if(!liberi.length){ toast("La settimana è già coperta."); return; }
  sheet('<div class="eyebrow amb">Riposo programmato</div><h2 class="my4-8">Un giorno deciso a tavolino</h2>'+
    '<div class="sm mut">Non è una sessione saltata: è recupero previsto. Non conta come mancata e abbassa il bersaglio della settimana. Così l\'aderenza resta onesta.</div>'+
    '<label class="fld"><span class="eyebrow">Quale giorno copri</span><div class="pills" id="rDay">'+
      liberi.map(function(d,i){ return '<button class="pill'+(i===0?" on":"")+'" data-q="'+d+'">'+d+'</button>'; }).join("")+'</div></label>'+
    '<label class="fld"><span class="eyebrow">Motivo (per te, fra un mese)</span><textarea id="rNote" placeholder="Es. trasferta Brescia, HRV bassa, scelta a monte"></textarea></label>'+
    '<button class="btn pri mt16" data-a="saverest">Segna riposo</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
async function saveRest(){
  var w=weekOf(today());
  var dsel=document.querySelector("#rDay .pill.on");
  var day=dsel?dsel.dataset.q:null;
  if(!day){ toast("Scegli il giorno."); return; }
  S.sess.push({id:uid("s"), w:w, date:today(), day:day, sede:"—", mod:"Riposo",
    min:0, en:0, warm:false, sig:false,
    note:document.getElementById("rNote").value||"Riposo programmato"});
  var okS=await save(); closeSheet(); window._sy=0; render();
  if(SYNC.on()){
    var sent=await doPush(false);
    toast(sent? "Riposo registrato sul foglio" : "Riposo salvato: usa ⚙ → Invia tutto");
  } else toast(okS?"Riposo registrato":"Riposo NON salvato");
}

/* ============================================================
   MODIFICA DEI GIORNI PASSATI
   Correggere o cancellare una sessione / un giorno di benessere.
   Perché una modifica sopravviva alla sincronizzazione serve lo
   script del foglio v2 (sa modificare e cancellare, non solo aggiungere).
   ============================================================ */
function verWarn(){
  if(!SYNC.on()) return "";
  if((SYNC.ver||1)>=2) return "";
  return '<div class="flag stop mt12">⚠<div><b>Script del foglio non aggiornato.</b> Questa modifica resta solo nell\'app e sparisce alla prossima sincronizzazione. Aggiorna lo script (te l\'ho dato) perché diventi definitiva.</div></div>';
}
function isoDay(s){ /* "gg/mm/aaaa" → "aaaa-mm-gg" per input date */
  var m=String(s||"").match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m? m[3]+"-"+m[2]+"-"+m[1] : "";
}
function fromIso(s){ /* "aaaa-mm-gg" → "gg/mm/aaaa" */
  var m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m? m[3]+"/"+m[2]+"/"+m[1] : s;
}
function editSess(id){
  var s=S.sess.filter(function(x){ return x.id===id; })[0]; if(!s){ toast("Sessione non trovata"); return; }
  var rest=isRest(s);
  sheet('<div class="eyebrow amb">Modifica sessione</div><h2 class="my4-12">'+nomeSeduta(s.day)+' · '+s.date+'</h2>'+
    '<label class="fld"><span class="eyebrow">Data</span><input type="date" id="eDate" value="'+isoDay(s.date)+'"></label>'+
    (rest? '<div class="sm mut mt12">Questo è un riposo programmato. Puoi cambiarne la data, la nota, o cancellarlo.</div>'
         : '<div class="grid2 mt12">'+
           '<label class="fld"><span class="eyebrow">Durata (min)</span><input type="number" id="eMin" value="'+(s.min||"")+'"></label>'+
           '<label class="fld"><span class="eyebrow">Energia 1-5</span><input type="number" id="eEn" value="'+(s.en||"")+'"></label></div>'+
           '<label class="fld"><span class="eyebrow">Segnale articolare</span><div class="pills" id="eSig">'+
             '<button class="pill '+(s.sig?"":"on")+'" data-sig="0">No</button><button class="pill '+(s.sig?"on":"")+'" data-sig="1">Sì</button></div></label>')+
    '<label class="fld"><span class="eyebrow">Note</span><textarea id="eNote">'+esc(s.note||"")+'</textarea></label>'+
    verWarn()+
    '<button class="btn pri mt16" data-a="esesssave" data-id="'+id+'">Salva le modifiche</button>'+
    '<button class="btn ghost" style="margin-top:8px;color:var(--alert)" data-a="esessdel" data-id="'+id+'">Cancella la sessione</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>'+
    (rest?"":'<div class="xs mut mt12">Le ripetizioni e i carichi dei singoli esercizi non si modificano da qui: dimmelo se ti serve e lo aggiungo.</div>'));
}
async function saveSessEdit(id){
  var s=S.sess.filter(function(x){ return x.id===id; })[0]; if(!s) return;
  var nd=fromIso(document.getElementById("eDate").value); if(!/^\d{2}\/\d{2}\/\d{4}$/.test(nd)){ toast("Data non valida"); return; }
  var oldDate=s.date;
  s.date=nd; s.w=weekOf(nd);
  if(!isRest(s)){
    var mn=document.getElementById("eMin").value, en=document.getElementById("eEn").value;
    var sg=document.querySelector("#eSig .pill.on");
    s.min=mn===""?0:+mn; s.en=en===""?0:+en; s.sig= sg? sg.dataset.sig==="1":false;
  }
  s.note=document.getElementById("eNote").value;
  segnaRiga("sess", s.id);
  /* se ho spostato la data, riallineo anche le righe di log di quella sessione */
  if(nd!==oldDate){
    S.log.forEach(function(r){ if(r.date===oldDate && r.day===s.day){ r.date=nd; r.w=weekOf(nd); segnaRiga("log", r.id); } });
  }
  var okS=await save(); closeSheet(); render();
  if(SYNC.on()) doPush(false);
  toast(okS?"Sessione aggiornata":"NON salvato: vedi Coach");
}
async function delSess(id){
  var s=S.sess.filter(function(x){ return x.id===id; })[0]; if(!s) return;
  if(!confirm("Cancellare la sessione del "+s.date+" (giorno "+s.day+")? Anche le righe di esercizio di quel giorno verranno rimosse.")) return;
  var logIds=S.log.filter(function(r){ return r.date===s.date && r.day===s.day; }).map(function(r){ return r.id; });
  S.sess=S.sess.filter(function(x){ return x.id!==id; });
  S.log =S.log.filter(function(r){ return !(r.date===s.date && r.day===s.day); });
  await save(); closeSheet(); render();
  if(SYNC.on()){
    toast(await togliDalFoglio({sess:[id], log:logIds})? "Sessione cancellata dal foglio" : "Cancellata qui: dal foglio appena torna la rete");
  } else toast("Sessione cancellata");
}
async function delBen(date){
  if(!confirm("Cancellare il benessere del "+date+"?")) return;
  S.ben=S.ben.filter(function(x){ return x.date!==date; });
  if(S.dirtyBen) delete S.dirtyBen[date];
  await save(); closeSheet(); render();
  if(SYNC.on()){
    toast(await togliDalFoglio({ben:[date]})? "Giorno cancellato dal foglio" : "Cancellato qui: dal foglio appena torna la rete");
  } else toast("Giorno cancellato");
}
/* La sessione minima non e' un ripiego: e' il modo di non rompere
   la catena quando la giornata e' storta. Due esercizi, riscaldamento
   compreso. Conta come sessione fatta, perche' quello che protegge
   non e' il volume di oggi ma l'identita' di chi si allena. */
function miniSheet(day){
  var p=PLAN[day], keep=eserciziPer(day, luogoOggi()).slice(0,2).map(function(x){ return x.n; });
  sheet('<div class="eyebrow amb">Sessione minima</div><h2 class="my4-8">Giorno '+day+' \u00b7 due esercizi</h2>'+
    '<div class="sm">Riscaldamento completo, poi solo <b>'+esc(keep.join(" e "))+'</b>. Quindici minuti.</div>'+
    '<div class="sm mut mt8">Conta come sessione fatta e non spezza la catena. '+
    'Gli altri esercizi restano nel piano: non li stai saltando, li stai rimandando.</div>'+
    '<div class="xs mut mt8">Se poi ti accorgi di stare bene, continua pure oltre i due: puoi loggare tutto.</div>'+
    '<button class="btn pri mt16" data-a="minigo" data-d="'+day+'">Inizia la minima</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
/* versione ridotta (45'): i primi 4 esercizi del giorno, cioe' i composti.
   Gli altri restano nel piano e si possono aggiungere da «Aggiungi un esercizio».
   Il luogo (casa, bande, corpo libero) sostituisce gli esercizi con le alternative:
   ogni voce porta con se' la sua prescrizione (def), cosi' nulla si sfasa col piano. */
function startSession(day, mini, rid, luogo, lista0){
  var p=PLAN[day];
  luogo = (p.sede!=="Casa") ? "bande" : (luogo || luogoOggi());
  var lista = lista0 || ((!mini && !rid && typeof listaPerOggi==="function") ? listaPerOggi(day, luogo) : eserciziPer(day, luogo, rid));
  /* le proposte dello stato di oggi che hai autorizzato: esercizi cambiati, serie in meno, carico sceso */
  /* 5.8: la jolly a bisogni (J) e' gia' fatta su misura: le proposte di oggi riguardano l'altra seduta */
  if(!mini && day!=="J" && typeof stoApplicaLista==="function") lista=stoApplicaLista(lista);
  if(mini || day==="J") lista=zoneCambia(lista);   /* 5.24: anche qui una zona in attenzione cambia gli esercizi */
  /* 5.20: la zona a riposo vale anche per la seduta minima, la jolly e la trasferta */
  lista=riposoLista(lista, today());
  if(!lista.length){ toast("Oggi questa seduta è tutta sulla zona ferma: apri la jolly, in Settimana, per il resto del corpo"); return; }
  S.draft={day:day, date:today(), t0:Date.now(), mini:!!mini, rid:!!rid, luogo:luogo, warm:warmDi(day).map(()=>false),
    ex:lista.map(function(x){
      var m=meta(x.n), load=x.b?0:suggestLoad(x);
      /* regola 78: progressione per serie in corso, o appena scelta come salita del giorno */
      var kgR=x.rientroZ? riposoCarico(x) : null; if(kgR!=null) load=kgR;
      var ps=(!x.b && !m.sec && load>0 && !x.rientroZ)? pianoSerie(x) : null;
      if(!ps && !x.rientroZ && !x.b && !m.sec && load>0 && !mini){ var pg0=progressioni(); if(pg0.scelta && pg0.scelta.n===x.n){ var rr0=readiness(x); if(rr0.serie) ps=rr0.serie; } }
      if(ps) load=ps.alto;
      var rt=(!x.b && !m.sec && load>0 && kgR==null)? rientro(x.n) : null;
      if(rt && rt.taglio) load=Math.max(0, load-stepOf(x.n));
      var scesoDa=null;
      if(typeof stoCarico==="function"){ var giu=stoCarico(x, load); if(giu<load){ scesoDa=load; load=giu; } }
      var piano=(ps && !ps.tutte && ps.base!==ps.alto && load===ps.alto)? ps : null;
      return {n:x.n, def:Object.assign({}, x, scesoDa? {scesoDa:scesoDa} : {}), load: load, piano:piano, tec:null, band: x.b?lastBand(x.n,x.b):"", rientro:rt,
        sets:[], rir:null, note:"", duro:null,
        cur: x.u ? (m.sec ? {S:x.hi, D:x.lo} : {S:Math.min(lastSideRep(x.n,"S",x.lo),x.hi), D:Math.min(lastSideRep(x.n,"D",x.lo),x.hi)}) : {v:(m.sec?x.hi:x.lo)}};
    }), cur:0};
  V="oggi"; window._sy=0; save(); render();
}
/* secondi fra una serie salvata e la successiva: recupero + durata della serie.
   Le pause oltre 10 minuti non sono recuperi e restano fuori. */
function intervalli(sets){
  var out=[];
  for(var k=1;k<(sets||[]).length;k++){
    var a=sets[k-1].t, b=sets[k].t;
    if(a && b){ var s=(b-a)/1000; if(s>10 && s<600) out.push(s); }
  }
  return out;
}
function recMedio(sets){ var iv=intervalli(sets); return iv.length? Math.round(iv.reduce((x,y)=>x+y,0)/iv.length) : null; }
function startRest(t, n){ var sec=REST[t]||60; rest={end:Date.now()+sec*1000, sec:sec, lbl:mmss(sec)+" · "+n, over:false}; }
function stopRest(){ rest=null; }
function closeSession(){
  var d=S.draft, min=Math.max(1,Math.round((Date.now()-d.t0)/60000));
  var logged=d.ex.filter(e=>e.sets.length).length;
  var pastoDaDiario=(typeof cibOraPasto==="function")? cibOraPasto(d.date, oraDa(d.t0)) : null;
  sheet('<div class="eyebrow">Chiudi la sessione</div><h2 style="margin:4px 0 12px">'+nomeSeduta(d.day)+' · '+logged+'/'+d.ex.length+' esercizi</h2>'+
    '<label class="fld"><span class="eyebrow">Data</span><input type="date" id="fDate" value="'+isoDay(d.date)+'"></label>'+
    '<label class="fld"><span class="eyebrow">Durata (min)</span><input type="number" id="fMin" value="'+min+'"></label>'+
    '<label class="fld"><span class="eyebrow">Energia</span><div class="pills" id="fEn">'+
      [1,2,3,4,5].map(v=>'<button class="pill" data-en="'+v+'">'+v+'</button>').join("")+'</div></label>'+
    '<div class="grid2"><label class="fld"><span class="eyebrow">Iniziata alle</span><input type="time" id="fOra" value="'+oraDa(d.t0)+'"></label>'+
    '<label class="fld"><span class="eyebrow">Ultimo pasto pieno alle</span><input type="time" id="fPasto" value="'+esc(d.pasto||pastoDaDiario||"")+'"></label></div>'+
    '<div class="xs mut mt4">L\'ora d\'inizio viene dal cronometro'+(pastoDaDiario && !d.pasto? ', quella del pasto dal diario del cibo' : '')+'. Il pasto pieno va finito almeno 2 ore prima (regola 52): serve a leggere il bruciore.</div>'+
    dolEditor("s", dolDaSeduta(d), "Dolore durante la seduta · il massimo per zona")+
    '<div class="xs mut mt4">Da 3, o se sale fra le serie, la prossima volta cambi esercizio su quella zona; sopra 5 si ferma la serie (regola 15). Le zone segnate sugli esercizi sono già qui.</div>'+
    '<label class="fld"><span class="eyebrow">Note</span><textarea id="fNote" placeholder="Cosa è successo oggi"></textarea></label>'+
    '<button class="btn pri mt16" data-a="savesess">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Torna indietro</button>');
}
async function commitSession(){
  var d=S.draft, p=PLAN[d.day];
  var de=document.getElementById("fDate"); if(de){ var nd=fromIso(de.value); if(/^\d{2}\/\d{2}\/\d{4}$/.test(nd)) d.date=nd; }
  var w=weekOf(d.date);
  var en=document.querySelector("#fEn .pill.on");
  var dm=Object.assign({}, DOLED.s||dolDaSeduta(d)), dol=Object.keys(dm).length? dolMax(dm) : null;
  d.ex.forEach(function(e,i){
    var def=e.def||p.ex[i]; if(!e.sets.length) return;
    var cs=e.sets.map(function(st){ return st.load!=null? st.load : e.load; });
    var lmax=cs.length? Math.max.apply(null,cs) : e.load, carichi=cs.some(function(x){ return x!==cs[0]; })? cs : null;
    if(def.u){
      ["S","D"].forEach(function(sd){
        var reps=e.sets.map(s=>s[sd]);
        S.log.push({id:uid("l"), w:w, date:d.date, day:d.day, ex:e.n, side:sd, band:e.band, load:lmax, carichi:carichi,
          reps:reps, rir:e.rir, rirs:e.sets.map(function(s){ return s.rir==null? null : s.rir; }), top:isTop(reps, def.hi, def.sPiano||def.s), note:e.note, rec:recMedio(e.sets), duro:e.duro||"", dolz:dolStr(e.dol||{}), tec:(e.tec==null? null : e.tec)});
      });
    } else {
      var reps=e.sets.map(s=>s.v);
      S.log.push({id:uid("l"), w:w, date:d.date, day:d.day, ex:e.n, side:"", band:e.band, load:lmax, carichi:carichi,
        reps:reps, rir:e.rir, rirs:e.sets.map(function(s){ return s.rir==null? null : s.rir; }), top:isTop(reps, def.hi, def.sPiano||def.s), note:e.note, rec:recMedio(e.sets), dolz:dolStr(e.dol||{}), tec:(e.tec==null? null : e.tec)});
    }
  });
  var lu=d.luogo||"casa";
  S.sess.push({id:uid("s"), w:w, date:d.date, day:d.day, sede:(lu==="casa"? p.sede : "Trasferta"),
    mod:(d.mini?"Minima":(d.rid?"Ridotta":(p.ess?"Essenziale":(lu==="corpo"?"Corpo libero":((lu==="bande"||p.sede!=="Casa")?"Bande":"Pesi"))))),
    min:+document.getElementById("fMin").value||0, en:en?+en.dataset.en:0,
    warm:d.warm.every(Boolean), sig: (dol!=null && dol>=DOL_CAMBIA), dol:dol, dolz:dolStr(dm),
    ora:valOra("fOra")||oraDa(d.t0), pasto:valOra("fPasto"),
    note:document.getElementById("fNote").value});
  /* 5.3: dopo ogni seduta (jolly compresa) i giorni dopo si riadattano, con le regole di stabilita' */
  if(typeof settimanaRiadatta==="function") settimanaRiadatta("seduta");
  S.draft=null; stopRest(); hold=null; WG=null; var okS=await save(); closeSheet(); vaiA("es"); corpoAccendi(d.date); render(); suono("salvata");
  var sNuova=S.sess[S.sess.length-1], oreP=orePasto(sNuova);
  if(oreP!=null && oreP<2) setTimeout(function(){ toast("Pasto pieno a "+dec(r1(oreP))+" ore dall'inizio: la regola 52 chiede almeno 2"); }, 5200);
  if(dol!=null && dol>=DOL_CAMBIA) setTimeout(function(){ toast(dolTesto(dm)+": annotato. In Oggi trovi cosa propongo per quella zona"); }, 2600);
  if(SYNC.on()){
    var sent=await doPush(false);
    toast(sent? "Sessione salvata sul foglio" : "Foglio non raggiunto: usa ⚙ → Invia tutto");
    if(!sent) setTimeout(fallbackSheet, 700);
  } else {
    toast(okS?"Sessione salvata":"Sessione NON salvata");
    if(!okS) setTimeout(fallbackSheet, 700);
  }
  var bk=backupState();
  if(bk.due) setTimeout(function(){
    sheet('<div class="eyebrow amb">Prima di chiudere</div><h2 class="my4-12">Fai il backup</h2>'+
      '<div class="sm">'+(bk.never? "Non ne hai ancora fatto uno. " : "L'ultimo è di "+bk.days+" giorni fa. ")+
      'Da allora hai registrato <b>'+bk.since+' sessioni</b>: è quello che perderesti se il telefono cancellasse i dati del sito.</div>'+
      '<button class="btn pri mt16" data-a="dlj">Scarica il backup</button>'+
      '<button class="btn ghost mt8" data-a="x">Più tardi</button>');
  }, 900);
}

/* ---------- form misure / benessere / simmetria ---------- */
/* 5.16 (proposta 56): due letture per ogni circonferenza (regola 66) e una domanda prima di
   salvare un numero strano. Prima il modulo accettava qualunque valore. I limiti sono larghi:
   servono a fermare un errore di battitura, non a giudicare. Scelte del progetto. */
var MIS_CAMPI=[["torace","Torace",[60,150]],["bic","Bicipite",[15,60]],["coscia","Coscia",[30,90]],["vita","Vita",[50,150]]];
var MIS_LETTURE=1, MIS_SALTO=2, MIS_GIORNI=45;
function formMis(){
  /* il peso di stamattina e' gia' nel benessere: non si riscrive */
  var bo=benOn(today()), pm=(bo && bo.peso)? bo.peso : "", l=ultimoValido(S.mis);
  var inp=function(id, ph, val){ return '<input type="number" step="0.1" inputmode="decimal" id="'+id+'" placeholder="'+ph+'" value="'+(val||"")+'">'; };
  sheet('<div class="eyebrow">Misure</div><h2 class="my4-12">'+today()+'</h2>'+
    '<div class="sm mut mb8">Al mattino a digiuno, stesso metro, vita all\'ombelico. Misura due volte: l\'app fa la media.</div>'+
    '<label class="fld"><span class="eyebrow">Peso (kg)'+(pm? ' · da stamattina' : '')+'</span>'+inp("m_peso", "", pm)+'</label>'+
    MIS_CAMPI.map(function(c){ var u=l && l[c[0]]; return '<div class="fld"><span class="eyebrow">'+c[1]+' (cm)'+(u? ' · ultima '+dec(u) : '')+'</span><div class="grid2">'+
      inp("m_"+c[0], "1ª lettura")+inp("m_"+c[0]+"2", "2ª lettura")+'</div></div>'; }).join("")+
    '<label class="fld"><span class="eyebrow">Note</span><input type="text" id="m_note"></label>'+
    '<button class="btn pri mt16" data-a="savemis">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
function misMedia(a, b){ return a==null? b : b==null? a : Math.round((a+b)/2*10)/10; }
/* cosa non torna: letture distanti, numeri fuori scala, salti dall'ultima misura */
function controlloMis(r, letture){
  var a=[], l=ultimoValido(S.mis.filter(function(x){ return x.date!==r.date; })), gg=l? giorniDa(l.date) : 999;
  if(r.peso!=null) a=a.concat(controlloBen({date:r.date, peso:r.peso}));
  MIS_CAMPI.forEach(function(c){ var v=r[c[0]], x=letture && letture[c[0]]; if(v==null) return;
    if(v<c[2][0] || v>c[2][1]) a.push(c[1]+" "+dec(v)+" cm: fuori scala, forse un errore di battitura");
    else if(x && x[0]!=null && x[1]!=null && Math.abs(x[0]-x[1])>MIS_LETTURE) a.push(c[1]+": le due letture distano "+dec(r1(Math.abs(x[0]-x[1])))+" cm, rifalle");
    else if(l && l[c[0]] && gg<=MIS_GIORNI && Math.abs(v-l[c[0]])>MIS_SALTO) a.push(c[1]+" "+dec(v)+" cm: "+dec(r1(Math.abs(v-l[c[0]])))+" cm dall'ultima ("+dec(l[c[0]])+", "+gg+" giorni fa)");
  });
  return a;
}
async function saveMis(){
  var g=function(id){ var e=document.getElementById(id), v=e? e.value : ""; return v===""? null : +String(v).replace(",", "."); };
  var r={w:weekOf(today()), date:today(), peso:g("m_peso")}, lett={};
  MIS_CAMPI.forEach(function(c){ var x=[g("m_"+c[0]), g("m_"+c[0]+"2")]; lett[c[0]]=x; r[c[0]]=misMedia(x[0], x[1]); });
  r.note=document.getElementById("m_note").value;
  if(r.peso==null && MIS_CAMPI.every(function(c){ return r[c[0]]==null; })){ toast("Nessun valore inserito"); return; }
  var avv=controlloMis(r, lett);
  if(avv.length && !confirm("Da controllare:\n- "+avv.join("\n- ")+"\n\nSalvo lo stesso?")) return;
  S.mis=S.mis.filter(function(x){ return x.date!==r.date; }); S.mis.push(r); segnaRiga("mis", r.date);
  var okS=await save(); if(SYNC.on()) doPush(false); closeSheet(); render(); toast(okS?"Misure salvate":"NON salvate: il dispositivo rifiuta la scrittura");
}
/* Benessere in due momenti, ognuno con i suoi campi:
   mattina (al risveglio, da Zepp): HRV, FC, HybridCharge, sonno, peso, dove hai dormito, alcol, bruciore della notte (4.16), dolori
   sera (prima di dormire): bruciore del giorno (dopo cena compreso), camminate, camminata svelta (regola 76), respirazione, stress, testa, note.
   Senza momento (correzione di un giorno passato) si vedono tutti. Ogni modulo
   salva solo i campi che mostra: gli altri restano come sono. */
function pillScala(id, key, max, sel, da){
  var h='<div class="pills scala" id="'+id+'">';
  for(var v=(da||0); v<=max; v++) h+='<button class="pill '+(sel===v?"on":"")+'" data-'+key+'="'+v+'">'+v+'</button>';
  return h+'</div>';
}
function formBen(date, isAdd, momento){
  var dt=date||today(), editDate = isAdd || dt!==today();
  var b = isAdd ? {} : (S.ben.filter(x=>x.date===dt)[0]||{});
  var ie = benIeri(dt) || {};
  var hi=function(v){ return (v===null||v===undefined||v==="")? "" : '<span class="hint">ieri '+esc(v)+'</span>'; };
  var ph=function(v){ return (v===null||v===undefined||v==="")? "" : ' placeholder="ieri '+esc(v)+'"'; };
  var sede = b.sede || ie.sede || "Casa";
  var mat = momento!=="sera", ser = momento!=="mattina";
  var titolo = isAdd ? "Aggiungi un giorno" : (dt!==today()? "Modifica · "+dt : (momento==="mattina"?"Mattino · ":momento==="sera"?"Sera · ":"")+dt);
  var h='<div class="eyebrow">Benessere'+(momento? ' · '+(mat?"al risveglio, 1 minuto":"prima di dormire, 30 secondi") : '')+'</div><h2 class="my4-12">'+titolo+'</h2>'+
    (isAdd?'<div class="sm mut mb8">Un giorno saltato: scegli la data e compila. È un dato nuovo, si aggiunge al foglio senza problemi.</div>':"")+
    (editDate?'<label class="fld"><span class="eyebrow">Data</span><input type="date" id="bDate" value="'+isoDay(dt)+'"></label>':'<input type="hidden" id="bDate" value="'+isoDay(dt)+'">');
  if(mat){
    h+='<div class="eyebrow glow mt8">Da Zepp · nell\'ordine in cui li trovi</div>'+
    '<div class="grid3">'+
      '<label class="fld"><span class="eyebrow">HRV notte</span><input type="number" inputmode="numeric" id="bHrv" value="'+(b.hrv||"")+'"'+ph(ie.hrv)+'></label>'+
      '<label class="fld"><span class="eyebrow">FC riposo</span><input type="number" inputmode="numeric" id="bRhr" value="'+(b.rhr||"")+'"'+ph(ie.rhr)+'></label>'+
      '<label class="fld"><span class="eyebrow">HybridCharge risveglio</span><input type="number" inputmode="numeric" min="0" max="100" id="bHc" value="'+(b.hc==null?"":b.hc)+'"'+ph(ie.hc)+'></label></div>'+
    '<div class="scala">Scrivi il valore <b>al risveglio</b> (Wake), non quello del momento: quello del momento cambia con l\'ora in cui guardi e non si confronta da un giorno all\'altro. Fasce di Zepp: <b>0-59</b> scarso · <b>60-79</b> discreto · <b>80-100</b> buono. Lo calcola da sonno, HRV e FC: l\'app lo legge insieme a quei numeri, non in più.</div>'+
    '<div class="grid2">'+
      '<label class="fld"><span class="eyebrow">Sonno ore.minuti</span><input type="text" inputmode="decimal" id="bSonno" value="'+sonnoHM(b.sonno)+'"'+(ph(sonnoHM(ie.sonno))||' placeholder="6.40"')+'></label>'+
      '<label class="fld"><span class="eyebrow glow">Peso mattino kg</span><input type="number" step="0.1" inputmode="decimal" id="bPeso" value="'+(b.peso||"")+'"'+ph(ie.peso)+'></label></div>'+
    '<div class="xs mut mt8">In grigio il valore di ieri: i numeri non si precompilano, così non copi per sbaglio quelli vecchi. In trasferta il peso lascialo vuoto.</div>'+
    '<label class="fld"><span class="eyebrow">Dove hai dormito</span><div class="pills" id="bSede">'+
      '<button class="pill '+(sede!=="Fuori"?"on":"")+'" data-sd="Casa">Casa</button><button class="pill '+(sede==="Fuori"?"on":"")+'" data-sd="Fuori">Fuori casa</button></div></label>'+
    '<div id="bCittaW" style="display:'+(sede==="Fuori"?"block":"none")+'"><input type="text" id="bCitta" placeholder="Dove (es. Parma)" value="'+esc(b.citta||(sede==="Fuori"?(ie.citta||""):""))+'"></div>'+
    '<label class="fld"><span class="eyebrow">Alcol ieri sera</span><div class="pills" id="bAlc">'+
      '<button class="pill '+(b.alc?"":"on")+'" data-x="0">No</button><button class="pill '+(b.alc?"on":"")+'" data-x="1">Sì</button></div></label>'+
    alcCampo(dt, !!b.alc)+
    '<label class="fld"><span class="eyebrow">Bruciore di stomaco stanotte · 0 nessuno · 3 forte'+hi(ie.refln)+'</span><div class="pills" id="bRefN">'+
      [0,1,2,3].map(v=>'<button class="pill '+(b.refln===v?"on":"")+'" data-rn="'+v+'">'+v+'</button>').join("")+'</div></label>'+
    '<div class="scala">Solo la notte appena passata, da quando sei andato a letto: bruciore, acido in gola, tosse o risvegli per il reflusso. <b>0</b> niente · <b>1</b> lieve, non ti ha svegliato · <b>2</b> ti ha disturbato o svegliato una volta · <b>3</b> forte: più risvegli, ti sei dovuto alzare o prendere qualcosa. Quello del giorno lo segni stasera.</div>'+
    dolEditorMattino(b, isAdd? null : dt, "Dolore stamattina · dove e quanto"+(ie.dolm? " (ieri "+dolTesto(dolDi(ie,"dolmz","dolm"))+")" : ""))+
    '<label class="fld"><span class="eyebrow">Dolore di notte · ti ha svegliato o non passava da sdraiato</span><div class="pills" id="bNotte">'+
      '<button class="pill '+(b.dolnotte?"":"on")+'" data-nt="0">No</button><button class="pill '+(b.dolnotte?"on":"")+'" data-nt="1">Sì</button></div></label>'+
    /* 5.11 · Mi sento poco bene */
    '<label class="fld"><span class="eyebrow">Ti senti poco bene?</span><div class="pills" id="bMal">'+
      MAL_TIPI.map(function(t){ return '<button class="pill '+(malDi(b)===t[0]?"on":"")+'" data-ml="'+t[0]+'">'+t[1]+'</button>'; }).join("")+'</div></label>'+
    '<div class="scala">'+MAL_SPIEGA+'</div>';
  }
  if(ser){
    h+='<label class="fld"><span class="eyebrow">Bruciore di stomaco di giorno · 0 nessuno · 3 forte'+hi(ie.refl)+'</span><div class="pills" id="bRefl">'+
      [0,1,2,3].map(v=>'<button class="pill '+(b.refl===v?"on":"")+'" data-r="'+v+'">'+v+'</button>').join("")+'</div></label>'+
    '<div class="scala"><b>0</b> niente · <b>1</b> lieve: un episodio breve, non ti disturba · <b>2</b> bruciore o rigurgito più volte, o che ti disturba · <b>3</b> forte: ti fa smettere quello che fai, cambiare posizione o prendere qualcosa. Conta da stamattina a adesso, <b>anche dopo cena</b>. La notte la segni domattina.</div>'+
    '<label class="fld"><span class="eyebrow">Camminate dopo i pasti · bersaglio 2'+hi(ie.camm)+'</span><div class="pills" id="bCam">'+
      [0,1,2].map(v=>'<button class="pill '+(b.camm===v?"on":"")+'" data-c="'+v+'">'+v+'</button>').join("")+'</div></label>'+
    campoSvelta(b, dt)+'<div class="scala">È diversa dalle camminate lente dopo i pasti qui sopra: quelle non contano qui.</div>'+
    '<label class="fld"><span class="eyebrow">Respirazione 4-7</span><div class="pills" id="bResp">'+
      '<button class="pill '+(b.resp?"":"on")+'" data-p="0">No</button><button class="pill '+(b.resp?"on":"")+'" data-p="1">Sì</button></div></label>'+
    '<label class="fld"><span class="eyebrow">Stress · 0 nessuno · 3 marcato'+hi(ie.stress)+'</span><div class="pills" id="bStr">'+
      [0,1,2,3].map(v=>'<button class="pill '+(b.stress===v?"on":"")+'" data-st="'+v+'">'+v+'</button>').join("")+'</div></label>'+
    '<div class="scala"><b>0</b> tranquilla, stacchi senza sforzo · <b>1</b> normale: impegni gestiti · <b>2</b> pesante: tensione nel corpo o fatichi a staccare · <b>3</b> ti senti sopraffatto. Valuta la giornata intera, non il momento.</div>'+
    '<label class="fld"><span class="eyebrow">Mente · 1 svuotata · 5 carica'+hi(ie.mente)+'</span><div class="pills" id="bMen">'+
      [1,2,3,4,5].map(v=>'<button class="pill '+(b.mente===v?"on":"")+'" data-me="'+v+'">'+v+'</button>').join("")+'</div></label>'+
    '<div class="scala"><b>1</b> svuotata: tutto pesa, anche le cose piacevoli costano fatica · <b>2</b> scarica: vai avanti ma senza voglia, poca pazienza, ti distrai · <b>3</b> il tuo solito · <b>4</b> carica: motivato, ti concentri con facilità · <b>5</b> piena: entusiasmo e lucidità in più. Valuta la testa e l\'umore della giornata, non il corpo: gambe stanche e testa presente è 4.</div>'+
    '<label class="fld"><span class="eyebrow">Note</span><input type="text" id="bNote" value="'+esc(b.note||"")+'"></label>';
  }
  h+=((!isAdd && dt!==today())?verWarn():"")+
    '<button class="btn pri mt16" data-a="saveben"'+((!isAdd && dt!==today())?' data-d="'+esc(dt)+'"':'')+'>Salva</button>'+
    ((!isAdd && dt!==today())?'<button class="btn ghost mt8" data-a="bendel" data-d="'+esc(dt)+'">Cancella questo giorno</button>':"")+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>';
  sheet(h);
}
async function saveBen(origDate){
  var c=function(sel){ return !!document.querySelector(sel); };
  var pick=function(sel,at,prev){ if(!c(sel)) return prev; var e=document.querySelector(sel+" .pill.on"); return e?+e.dataset[at]:null; };
  var g=function(id,prev){ var el=document.getElementById(id); if(!el) return prev; var v=el.value; return v===""?null:+String(v).replace(",","."); };
  var de=document.getElementById("bDate"), dt=de? fromIso(de.value) : today();
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(dt)){ toast("Data non valida"); return; }
  var prev=S.ben.filter(function(x){ return x.date===dt; })[0] || (origDate? S.ben.filter(function(x){ return x.date===origDate; })[0] : null) || {};
  var sedeEl=document.querySelector("#bSede .pill.on"), cit=document.getElementById("bCitta"), nt=document.getElementById("bNote");
  var rec=Object.assign({}, prev, {date:dt, w:weekOf(dt),
    refl:pick("#bRefl","r",prev.refl==null?null:prev.refl), refln:pick("#bRefN","rn",prev.refln==null?null:prev.refln), camm:pick("#bCam","c",prev.camm==null?null:prev.camm),
    resp: c("#bResp")? pick("#bResp","p")===1 : !!prev.resp, alc: c("#bAlc")? pick("#bAlc","x")===1 : !!prev.alc,
    dolnotte: c("#bNotte")? pick("#bNotte","nt")===1 : !!prev.dolnotte,
    svelta: c("#bSv")? pick("#bSv","sv")===1 : (prev.svelta==null? null : !!prev.svelta),
    hrv:g("bHrv",prev.hrv==null?null:prev.hrv), rhr:g("bRhr",prev.rhr==null?null:prev.rhr), hc:g("bHc",prev.hc==null?null:prev.hc),
    sonno:(function(){ var el=document.getElementById("bSonno"); if(!el) return prev.sonno==null?null:prev.sonno; return el.value===""? null : sonnoOre(el.value); })(), peso:g("bPeso",prev.peso==null?null:prev.peso),
    stress:pick("#bStr","st",prev.stress==null?null:prev.stress), mente:pick("#bMen","me",prev.mente==null?null:prev.mente),
    dolm: c("#ded-m")? dolMattinoCampi().dolm : (prev.dolm==null?null:prev.dolm),
    dolmz: c("#ded-m")? dolMattinoCampi().dolmz : (prev.dolmz||""),
    passi:(prev.passi===undefined?null:prev.passi), ipo:(prev.ipo===undefined?null:prev.ipo),
    mal: c("#bMal")? (function(){ var e=document.querySelector("#bMal .pill.on"); return e? e.dataset.ml : ""; })() : (prev.mal||""),
    sede: c("#bSede")? (sedeEl? sedeEl.dataset.sd : (prev.sede||"")) : (prev.sede||""),
    citta: c("#bSede")? ((sedeEl && sedeEl.dataset.sd==="Fuori" && cit)? cit.value.trim() : "") : (prev.citta||""),
    note: nt? nt.value : (prev.note||"")});
  /* 5.9: minuti, FC media, tipo e percorso della camminata svelta */
  if(typeof aerobDaForm==="function") aerobDaForm(rec);
  var avv=controlloBen(rec);
  if(avv.length && !confirm("Valori insoliti:\n- "+avv.join("\n- ")+"\n\nSalvo lo stesso?")) return;
  var delDate = (origDate && origDate!==dt) ? origDate : null; /* data cambiata: la vecchia riga va rimossa */
  var alcN=alcDalModulo(rec.alc);   /* 5.9.2: quanto e cosa, nel fuori pasto della sera prima */
  S.ben = S.ben.filter(x=>x.date!==dt && x.date!==(delDate||dt)); S.ben.push(rec);
  benTouch(dt); if(delDate && S.dirtyBen) delete S.dirtyBen[delDate];
  if(alcN) alcSegna(dt, alcN);
  var okS=await save(); closeSheet(); render();
  if(SYNC.on()){ doPush(false); if(delDate) await togliDalFoglio({ben:[delDate]}); }
  toast(okS?"Benessere salvato":"NON salvato: apri la rotella ⚙");
}
var SIMQ=[["Floor Press","I due manubri arrivano in alto insieme?"],["Box Squat","Il peso è uguale sui due piedi? (5 squat a occhi chiusi)"],
  ["RDL","I due lati scendono alla stessa profondità? (senza carico, col test del muro)"],["Bird-dog","I due lati sono ugualmente stabili?"]];
function purgaSheet(){
  var n=conteggiaRotte();
  sheet('<div class="eyebrow amb">Conferma</div><h2 class="my4-8">Rimuovere '+n+' righe?</h2>'+
    '<div class="sm">Hanno la data mancante o illeggibile: l\'app non pu\u00f2 collocarle in nessuna settimana, '+
    'quindi non sono gi\u00e0 visibili da nessuna parte.</div>'+
    '<div class="sm mut mt8">L\'operazione tocca solo la copia sul telefono. '+
    'Il foglio cambia solo quando premi Invia tutto.</div>'+
    '<div class="flag disc mt12">\u26a0<div>Se non hai ancora scaricato il backup, annulla e fallo prima.</div></div>'+
    '<button class="btn amb mt16" data-a="purgago">S\u00ec, rimuovile</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
async function purgaVai(){
  var tolte=0;
  ["log","sess","mis","ben","sim","mob"].forEach(function(k){
    if(!Array.isArray(S[k])) return;
    var prima=S[k].length;
    S[k]=S[k].filter(function(r){ return dataOk(r.date); });
    tolte += prima - S[k].length;
  });
  var okS=await save();
  closeSheet(); render();
  toast(okS? tolte+" righe rimosse" : "NON salvato: apri la rotella ⚙");
}
/* --- modulo B: test di mobilità, ogni 28 giorni --- */
function formMob(){
  var l=mobLast();
  var h='<div class="eyebrow">Mobilità</div><h2 style="margin:4px 0 4px">'+today()+'</h2>'+
    '<div class="sm mut" style="margin-bottom:4px">Stessa ora, stesse scarpe (o senza), dopo il riscaldamento. Tocca il nome per la procedura.</div>';
  MOB.forEach(function(t){
    h+='<div class="card" style="margin:10px 0;padding:12px">'+
       '<button class="between" style="width:100%;text-align:left" data-a="mobhow" data-k="'+t.k+'">'+
       '<div class="sm b6">'+esc(t.n)+' <span class="mut xs">'+t.u+'</span></div>'+
       '<div class="ch" style="color:var(--dim);font-size:17px">?</div></button>';
    if(t.bi) h+='<div class="grid2 mt8">'+
       '<label class="fld m0"><span class="eyebrow c-att">Sinistra</span><input type="number" step="0.5" inputmode="decimal" id="mb_'+t.k+'_s" placeholder="'+((l&&l[t.k+"_s"]!=null)? "era "+dec(l[t.k+"_s"]) : "")+'"></label>'+
       '<label class="fld m0"><span class="eyebrow glow">Destra</span><input type="number" step="0.5" inputmode="decimal" id="mb_'+t.k+'_d" placeholder="'+((l&&l[t.k+"_d"]!=null)? "era "+dec(l[t.k+"_d"]) : "")+'"></label></div>';
    else h+='<label class="fld" style="margin:8px 0 0"><span class="eyebrow">Valore</span><input type="number" step="0.5" inputmode="decimal" id="mb_'+t.k+'" placeholder="'+((l&&l[t.k]!=null)? "era "+dec(l[t.k]) : "")+'"></label>';
    h+='</div>';
  });
  h+='<label class="fld"><span class="eyebrow">Note</span><input type="text" id="mbNote"></label>'+
     (l?'<div class="xs mut mt8">In grigio l\'ultima rilevazione ('+esc(l.date)+'): scrivi quello che misuri oggi.</div>':"")+
     '<button class="btn pri mt16" data-a="savemob">Salva</button>'+
     '<button class="btn ghost mt8" data-a="x">Annulla</button>';
  sheet(h);
}
async function saveMob(){
  var g=function(id){ var e=document.getElementById(id); if(!e) return null; var v=e.value; return v===""?null:+v; };
  var rec={date:today(), w:weekOf(today()), note:document.getElementById("mbNote").value};
  var any=false;
  MOB.forEach(function(t){
    if(t.bi){ rec[t.k+"_s"]=g("mb_"+t.k+"_s"); rec[t.k+"_d"]=g("mb_"+t.k+"_d");
              if(rec[t.k+"_s"]!==null||rec[t.k+"_d"]!==null) any=true; }
    else { rec[t.k]=g("mb_"+t.k); if(rec[t.k]!==null) any=true; }
  });
  if(!any){ toast("Nessun valore inserito"); return; }
  if(!Array.isArray(S.mob)) S.mob=[];
  S.mob = S.mob.filter(function(x){ return x.date!==rec.date; });
  S.mob.push(rec);
  S.mob.sort(function(a,b){ return s2d(a.date)-s2d(b.date); });
  var okS=await save(); if(SYNC.on()) doPush(false);
  closeSheet(); render(); toast(okS?"Mobilità salvata":"NON salvata: apri la rotella ⚙");
}
function mobHow(k){
  var t=MOB.filter(function(x){ return x.k===k; })[0]; if(!t) return;
  sheet('<div class="eyebrow">Come si misura</div><h2 class="my4-12">'+esc(t.n)+'</h2>'+
    '<div class="sm">'+esc(t.how)+'</div>'+
    '<div class="xs mut mt12">'+(t.up?"Più alto è meglio.":"Più basso è meglio.")+
    (t.bi?" Il confronto fra i due lati conta più del valore assoluto.":"")+'</div>'+
    '<button class="btn ghost mt16" data-a="mobback">Torna ai test</button>');
}

function formSim(){
  sheet('<div class="eyebrow">Check simmetria · settimana '+weekOf(today())+'</div>'+
    SIMQ.map(function(q,i){
      return '<div class="mt16"><div style="font-weight:650">'+q[0]+'</div><div class="sm mut">'+q[1]+'</div>'+
        '<div class="pills" id="q'+i+'" style="margin-top:6px">'+["Sì","No","Non verificato"].map(o=>'<button class="pill" data-q="'+o+'">'+o+'</button>').join("")+'</div>'+
        '<div class="pills" id="s'+i+'"><button class="pill" data-s="Sinistro">Limita sx</button><button class="pill" data-s="Destro">Limita dx</button><button class="pill" data-s="Uguale">Uguale</button></div></div>';
    }).join("")+
    '<button class="btn pri mt16" data-a="savesim">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
async function saveSim(){
  SIMQ.forEach(function(q,i){
    var a=document.querySelector("#q"+i+" .pill.on"), s=document.querySelector("#s"+i+" .pill.on");
    S.sim.push({date:today(), w:weekOf(today()), ex:q[0], q:q[1], a:a?a.dataset.q:"", side:s?s.dataset.s:""});
  });
  var okS=await save(); closeSheet(); render(); toast(okS?"Check salvato":"NON salvato: apri la rotella ⚙");
}
async function storageTest(){
  var n=S.log.length, canary="rachide:test:"+Date.now();
  var lines=[], pass=true;
  var m=await Store.detect(); lines.push("Supporto rilevato: "+(m==="artifact"?"storage di Claude":m==="device"?"memoria del browser":"NESSUNO"));
  if(m==="none"){ pass=false; lines.push("Nessun meccanismo di salvataggio disponibile."); }
  else{
    try{ var v=await Store.probe(canary,"prova-"+n);
      lines.push(v==="prova-"+n ? "Scrittura e rilettura di prova: riuscite" : "Rilettura di prova: FALLITA");
      if(v!=="prova-"+n) pass=false;
    }catch(e){ pass=false; lines.push("Errore in scrittura: "+(e&&e.message||e)); }
  }
  var okS=await save();
  lines.push(okS ? "Salvataggio reale dei tuoi dati: riuscito ("+Math.round(Store.bytes/1024)+" KB)" : "Salvataggio reale: FALLITO");
  if(!okS) pass=false;
  sheet('<div class="eyebrow '+(pass?"glow":"amb")+'">Verifica salvataggio</div>'+
    '<h2 class="my4-12">'+(pass?"Funziona":"Non funziona")+'</h2>'+
    lines.map(l=>'<div class="flag '+(/FALLIT|NESSUN|Errore/.test(l)?"stop":"info")+'">•<div>'+esc(l)+'</div></div>').join("")+
    (pass?'<div class="sm mut mt12">Chiudi e riapri l\'app: il contenuto deve restare '+S.sess.length+' sessioni e '+S.log.length+' righe di log.</div>'
        :'<div class="sm mt12">Finché è così, l\'unico archivio affidabile è il backup .json. Scaricalo prima di chiudere.</div>')+
    '<button class="btn pri mt16" data-a="dlj">Scarica il backup</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>');
  render();
}
async function syncDiag(){
  sheet('<div class="eyebrow amb">Diagnostica collegamento</div><div class="sm mut mt8">Sto provando…</div>');
  var res=await SYNC.diagnose();
  var framed=res[0] && res[0].bad;
  var netKo=res.filter(r=>/bloccat/.test(r.v)).length>=1;
  var segretoKo=res.filter(r=>/segreto non valido/.test(r.v)).length>=1;
  var tuttoOk=res.filter(r=>r.bad).length===0;
  var verdetto = segretoKo
    ? "Il foglio risponde, quindi rete e deployment funzionano. Rifiuta solo la frase segreta: quella nell'app non è quella dello script. In Apps Script esegui la funzione installa: nel log di esecuzione trovi la frase giusta. Incollala qui in Modifica (secondo campo) e Salva e prova."
    : (framed && netKo)
    ? "Questo contenitore impedisce all'app di contattare Google. Non è un problema del tuo foglio: è l'ambiente. Serve pubblicare l'app su un indirizzo proprio."
    : netKo ? "La rete verso Google non passa. Controlla che il deployment sia attivo e l'accesso impostato su Chiunque."
    : tuttoOk ? "Il collegamento funziona."
    : "Qualcosa non torna: guarda le righe rosse qui sopra.";
  sheet('<div class="eyebrow amb">Diagnostica collegamento</div>'+
    res.map(r=>'<div class="flag '+(r.bad?"stop":"info")+'"><b>'+esc(r.t)+'</b><div>'+esc(r.v)+'</div></div>').join("")+
    '<div class="flag disc mt12"><b>Verdetto</b><div>'+esc(verdetto)+'</div></div>'+
    '<div class="sm mut mt12">Controprova decisiva: apri lo stesso indirizzo in Safari. Se lì vedi i dati in JSON, il foglio è a posto e il problema è solo dove gira l\'app.</div>'+
    '<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
function syncForm(){
  var c=S.sync||{};
  sheet('<div class="eyebrow glow">Collegamento al foglio</div><h2 class="my4-12">Collega questo telefono</h2>'+
    '<div class="sm mut">Li ottieni installando lo script nel foglio: Estensioni → Apps Script, incolli il codice, esegui installa e poi il deployment come app web.</div>'+
    '<div class="flag info mt8">•<div><b>Telefono nuovo?</b> Incolla nel primo campo il <b>codice di collegamento</b> (inizia con RACHIDE1:) preso dal vecchio telefono in ⚙ → Telefono nuovo: basta quello. Va bene anche il link di prova con <b>?k=</b> stampato da <i>verifica</i>.</div></div>'+
    '<label class="fld"><span class="eyebrow">Codice di collegamento, oppure indirizzo del deployment (finisce con /exec)</span>'+
    '<input type="text" id="syU" value="'+esc(c.url||"")+'" placeholder="https://script.google.com/macros/s/…/exec"></label>'+
    '<label class="fld"><span class="eyebrow">Frase segreta (la stessa dello script)</span>'+
    '<input type="text" id="syK" value="'+esc(c.secret||"")+'" autocomplete="off" autocapitalize="off" spellcheck="false"></label>'+
    '<button class="btn sm ghost w100 mt8" data-a="sgen">Genera una frase segreta robusta (32 caratteri)</button>'+
    '<div class="xs mut mt8">Con lo script v3 la frase non viaggia nell\'indirizzo. Generane una nuova, mettila nelle proprietà dello script (SEGRETO) e ridistribuisci.</div>'+
    '<button class="btn pri mt16" data-a="ssave">Salva e prova</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
/* ---------- telefono nuovo: un codice solo con indirizzo e frase segreta ---------- */
var CODICE_PRE="RACHIDE1:";
function codiceCollegamento(){
  var c=S.sync||{}; if(!c.url) return "";
  return CODICE_PRE+btoa(unescape(encodeURIComponent(JSON.stringify({u:c.url, k:c.secret||""})))).replace(/=+$/,"");
}
function leggiCodice(txt){
  var m=String(txt||"").match(/RACHIDE1:([A-Za-z0-9+\/_-]+)/); if(!m) return null;
  try{ var b=m[1].replace(/-/g,"+").replace(/_/g,"/"); while(b.length%4) b+="=";
    var o=JSON.parse(decodeURIComponent(escape(atob(b)))); return (o && o.u)? {url:o.u, secret:o.k||""} : null; }catch(e){ return null; }
}
function sheetTelefonoNuovo(){
  var cod=codiceCollegamento(); if(!cod){ toast("Prima collega il foglio"); return; }
  sheet('<div class="eyebrow glow">Telefono nuovo</div><h2 class="my4-8">Il codice di collegamento</h2>'+
    '<div class="sm">Contiene l\'indirizzo del foglio e la frase segreta. Sul telefono nuovo lo incolli in <b>Collega il foglio</b> e torna tutto: storico, piano, settimane, cibo, impostazioni.</div>'+
    '<textarea id="codT" readonly style="margin-top:10px;min-height:86px;font-size:13px">'+esc(cod)+'</textarea>'+
    '<button class="btn pri mt12" data-a="scodcopia">Copia il codice</button>'+
    '<div class="flag disc mt12">⚠<div>Chi ha il codice può leggere e scrivere il tuo foglio. Tienilo dove tieni le password (Portachiavi, gestore password o una nota bloccata), non mandarlo in chat a nessuno.</div></div>'+
    '<div class="eyebrow" style="margin:14px 0 4px">Sul telefono nuovo</div>'+
    '<ol class="poslist"><li><i>1</i><span>Apri l\'indirizzo dell\'app nel browser (Safari su iPhone) e aggiungila alla schermata Home.</span></li>'+
    '<li><i>2</i><span>Apri l\'app dalla Home, tocca <b>Collega il foglio</b> e incolla il codice nel primo campo.</span></li>'+
    '<li><i>3</i><span>Tocca <b>Salva e prova</b>: in pochi secondi tornano tutti i dati.</span></li></ol>'+
    '<div class="xs mut mt8">Su iPhone l\'app sulla Home ha una memoria separata da Safari: il codice va incollato dentro l\'app aperta dalla Home, non nella pagina di Safari.</div>'+
    '<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}
async function syncSave(){
  var u=document.getElementById("syU").value.trim(), k=document.getElementById("syK").value.trim();
  /* codice di collegamento dal vecchio telefono: contiene indirizzo e frase */
  var cod=leggiCodice(u)||leggiCodice(k); if(cod){ u=cod.url; k=cod.secret; }
  /* se hanno incollato il link completo, estraggo il segreto e pulisco l'URL */
  var m=u.match(/[?&]k=([^&#\s]*)/);
  if(m){ k=decodeURIComponent(m[1]); u=u.split("?")[0]; }
  u=u.replace(/\s+/g,""); k=k.trim();
  if(!/^https:\/\/script\.google\.com\/.*\/exec$/.test(u)){ toast("L'URL deve iniziare con https://script.google.com e finire con /exec"); return; }
  S.sync={url:u, secret:k}; await save(); closeSheet(); render();
  doPull(true);
}
/* Letture e scritture sul foglio passano in fila, una alla volta. Prima due
   invii potevano incrociarsi (il vecchio arrivare dopo il nuovo) e una lettura
   partita all'apertura poteva tornare dopo che avevi gia' aggiunto un pasto. */
var SQ={p:Promise.resolve(), attesa:null};
function inFila(fn){ var r=SQ.p.then(fn, fn); SQ.p=r.catch(function(){}); return r; }
function doPull(loud){
  if(!SYNC.on()) return Promise.resolve();
  return inFila(function(){ return _pullNow(loud); });
}
function doPush(loud){
  if(!SYNC.on()) return Promise.resolve(false);
  if(loud) return inFila(function(){ return _pushNow(true); });
  /* piu' richieste ravvicinate diventano un solo invio: parte con lo stato piu' recente */
  if(SQ.attesa) return SQ.attesa;
  SQ.attesa = inFila(function(){ SQ.attesa=null; return _pushNow(false); });
  return SQ.attesa;
}
async function _pullNow(loud){
  if(!SYNC.on()) return;
  SYNC.busy=true; SYNC.err=""; if(loud) toast("Leggo dal foglio…");
  try{
    var t0=Date.now();
    var d=await SYNC.pull();
    var vuoto = !(d.log&&d.log.length) && !(d.sess&&d.sess.length);
    if(vuoto && S.log.length){
      SYNC.state="vuoto"; SYNC.busy=false;
      if(loud) sheet('<div class="eyebrow amb">Il foglio è vuoto</div>'+
        '<div class="sm mt8">Nel foglio non c\'è ancora niente, ma in memoria hai '+S.log.length+' righe. Le mando su prima di rendere il foglio la fonte dei dati?</div>'+
        '<button class="btn pri mt16" data-a="spush">Invia tutto al foglio</button>'+
        '<button class="btn ghost mt8" data-a="x">Non ora</button>');
      return;
    }
    SYNC.adopt(d, t0); PLAN=buildPlan(); await save(); render();
    if(SYNC.repaired>0 && loud) toast(SYNC.repaired+" righe nel foglio sono da riscrivere: vedi Coach");
    if(SYNC.pending>0 || attesaTutte()){ var np=SYNC.pending; await _pushNow(false); if(loud && np) toast("Allineato: "+np+" righe locali mandate al foglio"); }
    else if(loud) toast("Letto dal foglio: "+S.log.length+" righe, "+S.sess.length+" sessioni");
  }catch(e){ SYNC.state="errore"; SYNC.err=String(e.message||e); render();
    if(loud){ toast("Lettura fallita"); setTimeout(syncDiag, 500); } }
  SYNC.busy=false;
}
async function _pushNow(loud){
  if(!SYNC.on()) return false;
  SYNC.busy=true; SYNC.err=""; if(loud) toast("Scrivo sul foglio…");
  var snap=Object.assign({}, S.dirtyBen||{});
  try{
    /* script v3: solo le righe cambiate (o tutto, se lo chiedi), piu' impostazioni e KPI */
    var v3=(S.syncVer||1)>=3, pl=v3? payloadV3(!!loud) : SYNC.payloadAll();
    var invio=Object.assign({}, pl); delete invio._impronte; delete invio._coach;
    var r=await SYNC.push(invio);
    /* App_Coach: il briefing conta come inviato solo se lo script (3.3+) l'ha scritto */
    if(v3 && !(r && r.added && ("coach" in r.added))) delete pl._coach;
    if(v3) dopoInvioV3(pl);
    /* confermato dal foglio: tolgo il segno solo alle giornate non cambiate nel frattempo */
    Object.keys(snap).forEach(function(k){ if(S.dirtyBen && S.dirtyBen[k]===snap[k]) delete S.dirtyBen[k]; });
    /* piano: gli esercizi tolti dal piano spariscono anche da App_Piano */
    if(!v3) try{
      var ids=pianoRows().map(function(x){ return x.id; });
      var via=(S.pianoIds||[]).filter(function(x){ return ids.indexOf(x)<0; });
      if(via.length) await SYNC.pushDelete({piano:via});
      S.pianoIds=ids;
    }catch(e){}
    await save();
    SYNC.state="ok"; SYNC.last=new Date(); SYNC.busy=false; render();
    var n=r.added? Object.keys(r.added).reduce((a,k)=>a+(r.added[k]||0),0) : 0;
    if(loud){ closeSheet(); toast(n? "Aggiunte "+n+" righe nuove al foglio" : "Il foglio era già aggiornato"); }
    return true;
  }catch(e){
    SYNC.state="errore"; SYNC.err=String(e.message||e); SYNC.busy=false; render();
    if(loud) toast("Scrittura fallita: "+SYNC.err);
    return false;
  }
}
var _pend=null, _pendId=null;
/* ---------- proposta della settimana, dal foglio ---------- */
function hashOps(ops){
  /* senza le chiavi interne (_ts, _k) che buildPlan aggiunge alle operazioni */
  var s=JSON.stringify(ops||[], function(k,v){ return k.charAt(0)==="_" ? undefined : v; }), h=0;
  for(var i=0;i<s.length;i++){ h=((h<<5)-h+s.charCodeAt(i))|0; }
  return String(h);
}
/* la proposta resta in vista finche' non la applichi o la scarti; se l'hai gia'
   incollata a mano (stesse operazioni), non ricompare */
function propAttiva(){
  var p=S.prop; if(!p || !p.id || p.id===S.propFatta) return null;
  try{ var ops=JSON.parse(p.testo).ops, h=hashOps(ops);
    if((S.patches||[]).some(function(pt){ return hashOps(pt.ops)===h; })) return null;
  }catch(e){ return null; }
  return p;
}
async function propCheck(force){
  if(!SYNC.on()) return;
  var now=Date.now();
  if(!force && S.propTs && now-S.propTs < 3*3600000) return;
  S.propTs=now;
  var p=await SYNC.proposta();
  if(p===undefined){ S.propScript=false; await save(); if(force){ render(); toast("Il foglio non passa ancora le proposte"); } return; }
  S.propScript=true;
  S.prop = (p && p.id && p.testo) ? {id:String(p.id), data:String(p.data||""), testo:String(p.testo)} : null;
  await save(); render();
  if(force) toast(propAttiva() ? "C'è una proposta nuova" : "Nessuna proposta nuova");
}
/* un tocco: legge gli appunti, li mette nel riquadro e apre l'anteprima */
async function patchIncolla(){
  var txt="";
  try{ txt=await navigator.clipboard.readText(); }
  catch(e){ toast("Non riesco a leggere gli appunti: incolla a mano nel riquadro"); return; }
  txt=String(txt||"").trim();
  var a=txt.indexOf("{"), b=txt.lastIndexOf("}");
  if(a<0 || b<a){ toast("Negli appunti non c'è un codice del coach"); return; }
  var t=document.getElementById("patchT"); if(t) t.value=txt.slice(a, b+1);
  patchPreview();
}
/* Controllo della patch sul piano in vigore, voce per voce: una modifica che non
   trova il suo esercizio non fa nulla, e senza avviso passerebbe inosservata.
   Simula in sequenza solo aggiunte e tolte, che cambiano cosa trovano le voci dopo. */
function patchControllo(pt){
  var P=clone(PLAN);
  return (pt.ops||[]).map(function(o){
    var strut=["set","del","add","dischi"].indexOf(o.op)>=0, day=o.d ? P[o.d] : null, msg=null;
    if(strut || (o.op==="nota" && o.d)){
      if(!day || day.jolly || day.tb) msg=!day? "il giorno «"+o.d+"» non esiste" : day.tb? "le sedute total body si costruiscono da A-D: cambia la seduta da cui viene l'esercizio" : "J è la seduta jolly: i suoi esercizi li sceglie l'app ogni volta";
      else if((o.op==="set"||o.op==="del") && !day.ex.some(function(e){ return e.n===o.n; })) msg="«"+o.n+"» non c'è nel giorno "+o.d;
      else if(o.op==="add" && (!o.ex || day.ex.some(function(e){ return e.n===o.ex.n; }))) msg=o.ex ? "«"+o.ex.n+"» c'è già nel giorno "+o.d : "esercizio mancante";
    }
    if(o.op==="seduta"){
      if(!sedKeyOk(o.d)) msg="il nome della seduta deve essere una lettera (es. «F»), non T1/T2/E1/E2";
      else if(!P[o.d] && !o.ex) msg="seduta nuova senza esercizi (ex)";
      else if(o.ex && !o.ex.every(function(x){ return x && x.n; })) msg="un esercizio della seduta non ha il nome (n)";
    }
    if(o.op==="togliseduta"||o.op==="rimettiseduta"||o.op==="sostituisci"||o.op==="ordine"){
      if(!day || day.jolly || day.tb) msg=!day? "il giorno «"+o.d+"» non esiste" : day.tb? "le sedute total body si costruiscono da A-D: cambia la seduta da cui viene l'esercizio" : "J è la seduta jolly: i suoi esercizi li sceglie l'app ogni volta";
      else if(o.op==="togliseduta" && !/^[TE]\d/.test(o.d) && Object.keys(P).filter(function(d){ return !/^[TE]\d/.test(d) && !P[d].via && !P[d].extra && !P[d].jolly && !P[d].tb; }).length<=1) msg="è l'ultima seduta di casa: non si toglie";
      else if(o.op==="sostituisci"){ var cn=typeof o.con==="string"? o.con : (o.con&&o.con.n);
        if(!day.ex.some(function(e){ return e.n===o.n; })) msg="«"+o.n+"» non c'è nel giorno "+o.d;
        else if(!cn) msg="manca l'esercizio che entra (con)";
        else if(day.ex.some(function(e){ return e.n===cn; })) msg="«"+cn+"» c'è già nel giorno "+o.d; }
    }
    if(o.op==="regole"){
      var cc=Object.keys(o).filter(function(k){ return k!=="op" && !(k in REG_DEF) && k!=="tgt"; });
      if(cc.length) msg="regola sconosciuta: "+cc.join(", ")+" (valide: "+Object.keys(REG_DEF).join(", ")+", tgt)";
      else if(o.tgt && Object.keys(o.tgt).some(function(g){ return !TGT[g]; })) msg="gruppo sconosciuto in tgt (validi: "+Object.keys(TGT).join(", ")+")";
      else if(o.prio && (!Array.isArray(o.prio) || o.prio.some(function(g){ return !TGT[g]; }))) msg="prio deve essere un elenco di gruppi: "+Object.keys(TGT).join(", ");
    }
    if(o.op==="riscaldamento"){
      if(o.d && o.d!=="*" && !P[o.d]) msg="il giorno «"+o.d+"» non esiste";
      else if(!o.base && o.v && !o.v.every(function(x){ return x && x.n; })) msg="ogni voce del riscaldamento vuole il nome (n)";
      else if(o.avvicinamento!=null && typeof o.avvicinamento!=="boolean") msg="avvicinamento vuole true o false";
    }
    if(o.op==="obiettivi") msg=obControllo(o);
    if(o.op==="riposo") msg=riposoControllo(o);
    if(o.op==="attivita"){
      if(typeof ATT_TIPI!=="undefined" && !ATT_TIPI[String(o.tipo||"").toLowerCase()]) msg="tipo sconosciuto (validi: "+Object.keys(ATT_TIPI).join(", ")+")";
      else if(o.giorni && o.giorni.some(function(g){ return GG.indexOf(g)<0; })) msg="giorni come lun, mar, mer, gio, ven, sab, dom";
    }
    if(!msg && ["seduta","togliseduta","rimettiseduta","sostituisci","ordine"].indexOf(o.op)>=0) applyOp(P, o);
    if(o.op==="esercizio"){
      if(!o.n) msg="manca il nome (n)";
      else if(o.come && !figHas(o.come)) msg="«"+o.come+"» non ha una figura da prestare: scegli un esercizio che ce l'ha";
    }
    if(!msg && day){
      if(o.op==="del") day.ex=day.ex.filter(function(e){ return e.n!==o.n; });
      if(o.op==="add") day.ex.push(o.ex);
    }
    return msg;
  });
}
function patchPreview(raw, pid){
  if(typeof raw!=="string"){ var ta=document.getElementById("patchT"); raw=ta ? ta.value.trim() : ""; }
  if(!raw){ toast("Incolla prima il codice"); return; }
  try{
    var p=JSON.parse(raw);
    if(!p.ops || !p.ops.length) throw 0;
    var bad=p.ops.filter(o=>["cibo","ricetta","stima","nota","kcal","target","settimana","esercizio","seduta","regole","attivita","obiettivi","riposo"].indexOf(o.op)<0 && !(o.op==="riscaldamento" && (!o.d || o.d==="*")) && !PLAN[o.d] && !p.ops.some(q=>q.op==="seduta" && q.d===o.d));
    if(bad.length) throw 0;
    _pend=p; _pendId=pid||null;
    var ctl=patchControllo(p), nko=ctl.filter(Boolean).length;
    sheet('<div class="eyebrow amb">Aggiornamento del piano</div><h2 style="margin:3px 0 10px">'+esc(p.nota||"Modifica")+'</h2>'+
      (nko ? '<div class="flag stop"><div><b>'+nko+(nko===1?' voce non trova':' voci non trovano')+' il suo esercizio</b>: non cambiano nulla. Il resto si applica. Scrivilo al Coach.</div></div>' : '')+
      previewPatch(p).map((l,i)=> ctl[i]
        ? '<div class="flag stop">✕<div>'+esc(l)+' · '+esc(ctl[i])+'</div></div>'
        : '<div class="flag info">•<div>'+esc(l)+'</div></div>').join("")+
      '<div class="xs mut mt12">Puoi annullarla in qualsiasi momento dallo storico. I dati già registrati non vengono toccati.</div>'+
      '<button class="btn pri mt16" data-a="papply">Applica</button>'+
      '<button class="btn ghost mt8" data-a="x">Annulla</button>');
  }catch(e){ toast("Codice non valido. Copialo per intero, dalla graffa aperta a quella chiusa."); }
}
function patchApply(){
  if(!_pend) return;
  S.patches = S.patches||[];
  S.patches.push({ts:today(), nota:_pend.nota||"", ops:_pend.ops});
  cfgTocca("patches");
  (_pend.ops||[]).forEach(function(o){
    if(o.op==="kcal"){ S.cibOff=+o.off||0; S.cibOffTs=today(); cfgTocca("cibo"); }
    /* il coach puo' spostare il corridoio del peso: {"op":"target","peso":[150,250]} */
    if(o.op==="riposo") riposoOp(o);
    if(o.op==="settimana") pianoApplica(o);
    if(o.op==="target" && Array.isArray(o.peso) && o.peso.length===2 && miraK()!=="massa"){ S.mira=Object.assign({}, S.mira, {corr:[+o.peso[0], +o.peso[1]]}); cfgTocca("mira"); }
    else if(o.op==="target" && Array.isArray(o.peso) && o.peso.length===2){ S.target=Object.assign({}, S.target||{}, {peso:[+o.peso[0], +o.peso[1]]}); cfgTocca("target"); }
  });
  if(_pendId){ S.propFatta=_pendId; cfgTocca("proposta"); }
  PLAN=buildPlan(); _pend=null; _pendId=null; save(); closeSheet(); render();
  /* le voci di cibo convertite dalla patch vanno subito sul foglio */
  if(SYNC.on()) doPush(false);
  toast("Piano aggiornato");
}
function importer(){
  sheet('<div class="eyebrow">Ripristina backup</div>'+
    '<div class="sm mut" style="margin:8px 0 12px">Sostituisce tutto quello che c\'è ora: log, sessioni, misure, benessere e modifiche al piano.</div>'+
    '<label class="fld"><span class="eyebrow">Scegli il file .json</span>'+
    '<input type="file" accept=".json,application/json" id="impF" style="padding:10px"></label>'+
    '<div class="eyebrow" style="margin:14px 0 5px">oppure incolla il contenuto</div>'+
    '<textarea id="impT" style="min-height:110px" placeholder=\'{"log":[…]}\'></textarea>'+
    '<button class="btn pri mt12" onclick="doImport()">Ripristina</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
  importer2();
}
function importer2(){
  var f=document.getElementById("impF");
  if(f) f.addEventListener("change", function(){
    var file=this.files[0]; if(!file) return;
    var r=new FileReader();
    r.onload=function(){ document.getElementById("impT").value=r.result; toast("File letto: premi Ripristina"); };
    r.readAsText(file);
  });
}
function doImport(){
  try{
    var o=JSON.parse(document.getElementById("impT").value);
    if(!o.log||!o.sess) throw 0;
    S=Object.assign({log:[],sess:[],mis:[],ben:[],sim:[],mob:[],patches:[],draft:null,seeded:true,intent:null}, o);
    if(!Array.isArray(S.mob)) S.mob=[];
    migraSonno();
    S.lastBackup=today(); S.installed=S.installed||today();
    PLAN=buildPlan(); save(); closeSheet(); render(); toast("Backup ripristinato");
  }catch(e){ toast("File non valido: controlla di aver incollato tutto il .json"); }
}


/* foto del codice a barre e grammi esatti del prodotto */
document.addEventListener("change", function(ev){
  var t=ev.target;
  if(t.id==="scanf" && t.files && t.files[0]){ scanFoto(t.files[0]); return; }
  if(t.id==="prodgr"){ var g=num(t.value); if(g && g>0){ PROD_G=g; formProdotto(t.dataset.n, g); } return; }
});

/* il giorno di una seduta, dal menu a tendina del pianificatore */
document.addEventListener("change", function(ev){
  var t=ev.target;
  if(t.classList && t.classList.contains("psd") && PS){ var se=PS.sedute[+t.dataset.ps];
    /* la seduta spostata resta dove l'hai messa; le altre si riorganizzano attorno */
    PS.fissa={}; PS.fissa[se.d]=t.value; PS.pref=PS.sedute.filter(function(x){ return x!==se && x.data!==t.value; }).map(function(x){ return {data:x.data, d:x.d, ora:x.ora}; });
    pianoCalcola(); pianoSheet(); }
});
