/* ============================================================
   OGGI CORTO (5.18, proposta 60 approvata il 22/12/2026)
   Tre blocchi sempre uguali: cosa fare adesso, la giornata in ordine,
   una riga sulla settimana. Il resto e' a un tocco:
   - «Perché e dettagli» nel primo blocco: stato, esercizi, riscaldamento,
     modifiche, progressione, serie per gruppo;
   - il cibo si apre sotto la sua riga; camminata, consiglio e Markour in una scheda;
   - bilancio, sedute e chiusura nel Piano.
   Nessun numero nuovo: legge le stesse funzioni di prima.
   ============================================================ */
var OGGI={cibo:false, det:false};
var OG_ICO={
  mattina:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  cibo:'<path d="M7 3v7a2.5 2.5 0 0 0 2.5 2.5V21M12 3v7a2.5 2.5 0 0 1-2.5 2.5M9.5 3v6M17 21v-7h-2V7c0-2 1-4 2-4z"/>',
  cam:'<circle cx="13" cy="4.5" r="1.6"/><path d="M8 21l3-6 3 3v3M11 15l1-6 3 3 3 1M12 9l-3 1.5L8 13"/>',
  mk:'<path d="M4 20c0-7 3-9 8-9s6-3 6-7"/><path d="M15 6l3-2.5L20.5 6"/>',
  cons:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  sera:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  altro:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>'
};

/* ---------- blocco 1 · adesso ---------- */
/* lo stato in una riga. 5.25: in Oggi lo dice la testata (heroOggi, js/52) */
function ogStato(conSeduta){
  var st=statoOggi(), ok=!st.parziale && st.lvl===0;
  var cl=st.parziale? "" : ["c-ok","c-att","c-stop"][st.lvl]||"";
  var tit=st.parziale? (conSeduta? STO_PARZ : STO_PARZ_RIPOSO) : (conSeduta? STO_TIT : STO_TIT_RIPOSO)[st.lvl];
  var calo=(typeof hrvCaloLento==="function")? hrvCaloLento() : null;
  return '<button class="ogst" data-a="stotutti"><span><b class="'+cl+'">'+(st.parziale? "○" : STO_SIMB[st.lvl])+' '+tit+'</b>'+
    (ok? '' : ' <span class="mut">'+esc(st.parziale && st.manca[0]==="il mattino"? (conSeduta? "Manca il mattino: serie prudenti." : "Manca il mattino.") : stoFrase(st, conSeduta))+'</span>')+
    (calo && calo.calo? ' <span class="c-att">'+esc(hrvCaloTesto(calo))+'</span>' : '')+'</span><i>›</i></button>';
}
function ogMale(){
  var mo=malOggi();
  return '<div class="ogsegn"><button class="lnk ogmal" data-a="malapri">'+(mo? 'Malanno segnato: '+MAL_TIPI.filter(function(t){ return t[0]===mo; })[0][1].toLowerCase()+' · cambia' : 'Mi sento poco bene')+'</button><button class="lnk ogmal" data-a="zonaapri">Come sta il corpo?</button></div>';
}
/* gli indicatori con cui nasce lo stato: gli stessi tre di prima, dentro i dettagli */
function ogIndicatori(){
  return '<div class="ind3">'+statoOggi().segnali.slice().sort(function(a,b){ return (b.lvl==null? -1 : b.lvl)-(a.lvl==null? -1 : a.lvl); }).slice(0,3).map(function(x){
    return '<div><span class="ik">'+esc(STO_CORTO[x.k]||x.n)+'</span><b class="'+(x.lvl==null? "mut" : ["c-ok","c-att","c-stop"][x.lvl])+'">'+(x.lvl==null? "○" : STO_SIMB[x.lvl])+' '+esc(stoBreve(x))+'</b></div>'; }).join("")+'</div>';
}
function ogDettagli(tit, dentro){
  return dentro? '<details class="ogdet"'+(OGGI.det? ' open' : '')+'><summary data-a="ogdet">'+tit+'</summary>'+dentro+'</details>' : '';
}
function ogLuogoNome(l){ return {casa:"pesi", bande:"bande", corpo:"corpo libero"}[l]||l; }
function ogQuando(vp){ return GG_NOME[ggDi(vp.data)].toLowerCase()+' '+(+vp.data.slice(0,2)); }

/* la seduta di oggi, o la prossima se oggi si riposa */
function ogSeduta(w, next){
  var vp=voceDelPiano(next), futura=!!(vp && vp.data!==today() && vp.stato==="futura");
  var p=PLAN[next], lu=futura? ((S.luogo && S.luogo.date===today())? S.luogo.v : vp.l) : luogoOggi();
  var piano=(vp && vp.l===lu)? listaSeduta(vp) : listaPerOggi(next, lu);
  var lista=futura? piano : stoApplicaLista(piano), minN=Math.round(minutiSeduta(lista));
  var stato=[], sett=[];
  lista.forEach(function(x,k){ var y=piano[k]; if(!y) return; if(x.n!==y.n) stato.push(y.n+" → "+x.n); else if(x.s!==y.s) stato.push(x.n+" −"+(y.s-x.s)); });
  if(vp){ var base=eserciziPer(next, lu);
    piano.forEach(function(x){ var b=base.filter(function(y){ return y.n===x.n; })[0]; if(!b) sett.push("+ "+x.n); else if(x.s!==b.s) sett.push(x.n+" "+(x.s>b.s?"+":"−")+Math.abs(x.s-b.s)); });
    base.forEach(function(b){ if(!piano.some(function(x){ return x.n===b.n; })) sett.push("senza "+b.n); }); }
  return {w:w, d:next, vp:vp, futura:futura, l:lu, p:p, piano:piano, lista:lista, min:minN, stato:stato, sett:sett,
    riposo:!futura && malOggi()==="corpo" && stoDecisa("malriposo|"+today())==="ok"};
}
function ogDettagliSeduta(o, prog){
  var dischi=o.l==="casa" && o.p.dischi && o.p.dischi!=="solo bande";
  return ogIndicatori()+
    '<div class="ogp"><b>'+(o.futura? 'Esercizi del giorno '+o.d : 'Esercizi')+'</b> '+esc(o.lista.map(function(x){ return x.n.replace(/ manubri$| \(volume\)$/,""); }).join(" · "))+'</div>'+
    ((!o.futura && typeof riscRiga==="function")? riscRiga(o.d) : '')+
    (o.sett.length? '<div class="ogp"><b class="c-act">Adattata alla settimana'+(o.vp.t? ' · '+o.vp.t+'′' : '')+'</b> '+esc(o.sett.join(" · "))+'</div>' : '')+
    (o.stato.length? '<div class="ogp"><b class="c-ok">Cambiati per oggi</b> '+esc(o.stato.join(" · "))+'</div>' : '')+
    (dischi? '<div class="ogp"><b>Dischi</b> '+esc(o.p.dischi)+'</div>' : '')+
    (o.l!=="casa"? '<div class="ogp mut">'+(o.l==="bande"? 'Con le bande' : 'Senza attrezzi')+': stesso schema di movimento, stesse serie. I carichi di casa restano dove sono.</div>' : '')+
    coachBadge(o.d)+prog+
    ((!o.futura && typeof barreOggi==="function")? barreOggi(o.piano, o.w) : '');
}
/* esercizi e minuti in testa alla scheda: quelli del cursore, se l'hai spostato */
function ogtConta(o){ var x=S.draft? null : ogtPrepara(o).op[OGT.i]; return (x? x.n : o.lista.length)+((x? x.n : o.lista.length)===1? ' esercizio · ' : ' esercizi · ')+(x? x.min : o.min)+'′'; }
function ogAdesso(o, prog){
  var dec=(typeof rigaDecisioni==="function")? rigaDecisioni({w:o.w, d:o.d, vp:o.vp, futura:o.futura, l:o.l, piano:o.piano, lista:o.lista}) : '', aperte=/decrow aperta/.test(dec);
  var h='<div class="card hero-next og1">';
  if(o.futura){
    var sug=beneSuggerimentiOggi(statoOggi())[0];
    h+='<div class="eyebrow glow">Oggi niente pesi</div><h2 class="ogt">Giorno di recupero</h2>'+zoneRighe(o)+
      '<div class="ogp">Prossima seduta: <b>'+esc(ogQuando(o.vp))+'</b>, giorno '+o.d+' · '+esc(o.p.name)+', '+o.min+'′.</div>'+(aperte? dec : '')+
      '<button class="btn mt12" data-a="open" data-d="'+o.d+'" data-l="'+o.l+'">'+(S.draft? 'Riprendi la seduta '+S.draft.day : 'Anticipala a oggi')+'</button>'+
      '<div class="grid2 mt8"><button class="btn ghost" data-a="jolly" data-v="piano">Ho poco tempo</button><button class="btn ghost" data-a="ogluogo">Cambia attrezzi</button></div>'+
      ogMale()+
      ogDettagli("Perché e dettagli", (sug? '<div class="ogp"><b>'+esc(sug.t)+'</b> '+esc(sug.m)+'</div>' : '')+ogDettagliSeduta(o, prog)+(aperte? '' : dec));
    return h+'</div>';
  }
  h+='<div class="between"><div class="eyebrow glow">'+(o.vp? 'Oggi' : 'Prossima')+' · giorno '+o.d+' · '+ogLuogoNome(o.l)+'</div><div class="xs mut" id="ogtc">'+ogtConta(o)+'</div></div>'+
    '<h2 class="ogt">'+esc(o.p.name)+'</h2>'+zoneRighe(o)+(aperte? dec : '');
  if(o.riposo) h+='<div class="flag stop mt12">✕<div><b>Oggi riposo, autorizzato.</b> Febbre o malessere: la seduta la sposti dal Piano. Si riprende dopo 24 ore senza febbre, con una seduta corta.</div></div>'+
    '<button class="btn pri mt12" data-a="piano">Sposta la seduta</button><button class="btn ghost mt8" data-a="open" data-d="'+o.d+'" data-l="'+o.l+'">Allenati lo stesso</button>';
  else if(!o.lista.length) h+='<div class="flag disc mt12">⏸<div><b>Questa seduta è tutta sulla zona ferma.</b> La jolly la sostituisce con il resto del corpo.</div></div><button class="btn pri mt12" data-a="jolly">Allena il resto</button>';
  else h+=ogtHtml(o)+'<button class="btn pri ogvia" id="ogtb" data-a="open" data-d="'+o.d+'" data-l="'+o.l+'">'+(S.draft? 'Riprendi la seduta '+S.draft.day : 'Inizia'+(OGT.op.length>1 && OGT.i!==OGT.base? ' · '+OGT.op[OGT.i].min+'′' : ''))+'</button>'+
    '<div class="grid2 mt8"><button class="btn ghost" data-a="jolly" data-v="piano">Su misura</button><button class="btn ghost" data-a="ogluogo">Cambia attrezzi</button></div>';
  return h+ogMale()+ogDettagli("Perché e dettagli", ogDettagliSeduta(o, prog)+(aperte? '' : dec))+'</div>';
}
function ogLuogoSheet(){
  var w=weekOf(today()), o=ogSeduta(w, ogProssima(w));
  sheet('<div class="eyebrow">Giorno '+o.d+' · solo per oggi</div><h2 class="my4-12">Con cosa ti alleni?</h2>'+segLuogo(o.l, o.d)+
    '<div class="sm mut mt12">Gli esercizi cambiano con quelli equivalenti. Per un altro giorno usa «Adatta la settimana» in Settimana.</div>'+
    '<button class="btn ghost mt12" data-a="x">Chiudi</button>');
}

/* ---------- blocco 2 · la giornata in ordine ---------- */
/* x: k, t titolo, s sotto, st fatto|ora|dopo, a/v/m azione della riga, b etichetta, b2 azione diversa del tasto */
function ogRiga(x){
  var at=function(o){ return ' data-a="'+o.a+'"'+(o.v? ' data-v="'+esc(o.v)+'"' : '')+(o.m? ' data-m="'+esc(o.m)+'"' : '')+(o.k? ' data-k="'+esc(o.k)+'"' : ''); };
  var testo='<svg viewBox="0 0 24 24" aria-hidden="true">'+(OG_ICO[x.ico]||OG_ICO.altro)+'</svg><span class="ogx"><b>'+esc(x.t)+'</b>'+(x.s? '<span>'+x.s+'</span>' : '')+'</span>';
  var tasto=x.st==="fatto"? '<span class="ogok">✓</span>' : x.st==="ora"? '<span class="ogb">'+esc(x.b||"Apri")+'</span>' : '<span class="ogapri">'+esc(x.b||"Apri")+' ›</span>';
  if(x.b2) return '<div class="ogr '+x.st+'"><button class="ogm"'+at(x.az)+' aria-expanded="'+!!x.aperto+'">'+testo+'<i class="'+(x.aperto? "su" : "")+'">›</i></button><button class="ogb2"'+at(x.b2)+'>'+esc(x.b)+'</button></div>';
  return '<button class="ogr '+x.st+'"'+at(x.az)+'>'+testo+tasto+'</button>';
}
function ogCamminata(w){
  var p=aerobPiano(w), fatta=aerobMin(today()), conto=p.fatti+' di '+p.t+'′', ml=malOggi();
  if(fatta) return {st:"fatto", s:'oggi '+fatta+'′ · '+conto, az:{a:"ogcam"}};
  if(p.oggi) return {st:"ora", s:(ml==="corpo"? '<span class="c-stop">oggi no: febbre o malessere</span>' : (p.oggi.tipo==="intervalli"? 'a intervalli' : 'svelta')+' · '+p.oggi.min+'′')+' · '+conto, b:"Apri", az:{a:"ogcam"}};
  if(p.tranquilla) return {st:"ora", s:'a passo tranquillo · '+p.tranquilla.min+'′ · '+conto, b:"Apri", az:{a:"ogcam"}};
  if(p.resto<=0) return {st:"fatto", s:conto, az:{a:"spazi"}};
  var pr=p.cam.filter(function(c){ return c.data!==today(); })[0];
  return {st:"dopo", s:conto+' · '+(pr? 'proposta '+esc(spGG(pr.data)) : 'nessuno spazio')+(p.fuori>0? ' · <span class="c-att">'+p.fuori+'′ senza posto</span>' : ''), b:"Spazi", az:{a:"spazi"}};
}
function ogRighe(w, fase, giorniMk){
  var voci={}, out=[], ag={};
  agendaVoci().forEach(function(x){ ag[x.k]=x; });
  var st=function(x){ return x.fatto? "fatto" : x.dovuto? "ora" : "dopo"; };
  var da=function(k, ico, s, b){ var x=ag[k]; if(!x) return; out.push({k:k, ico:ico, t:x.t, s:x.fatto? "" : s, st:st(x), b:b||"Compila", az:{a:"ag", v:x.a, m:x.m}}); };
  da("altezza", "altro", "una volta sola");
  if(ag.mattina) out.push({k:"mattina", ico:"mattina", t:"Mattino", s:ag.mattina.fatto? "" : "1 minuto", st:st(ag.mattina), b:"Compila", az:{a:"ag", v:"benm"}});
  da("misure", "altro", "a digiuno · 3 minuti");
  da("mob", "altro", "dopo il riscaldamento · 5 minuti");
  da("sim", "altro", "durante la seduta · 1 minuto");
  var g=cibDay(today()), mang=Math.round(kcalDi(cibTot(g))), man=/manca (.+)$/.exec(ag.cibo.d);
  out.push({k:"cibo", ico:"cibo", t:"Pasti", s:kfmt(mang)+' di '+kfmt(cibTarget().kcal)+' kcal'+(man? ' · <span class="c-att">manca '+esc(man[1])+'</span>' : ''), st:st(ag.cibo),
    b:"Aggiungi", b2:{a:"ag", v:"cibo", m:man? ag.cibo.m : cibPastoOra(g)}, az:{a:"ogcibo"}, aperto:OGGI.cibo});
  out.push(Object.assign({k:"cam", ico:"cam", t:"Camminata svelta"}, ogCamminata(w)));
  var mk=(typeof MARKOUR_BLOCCHI!=="undefined")? mkOggiVoci(fase, giorniMk) : [];
  if(mk.length){ var nomi=mk.map(function(x){ return x.k? mkBlocco(x.k).nome : mkEx(x.id).nome_it; });
    var fatti=mk.filter(function(x){ return x.k? mkBloccoGiorno(x.k, today()).completo : mkRighe(x.id).some(function(r){ return r.date===today(); }); }).length;
    out.push({k:"mk", ico:"mk", t:"Markour di oggi", s:mk.map(function(x, i){ var f=x.k && !mkBloccoGiorno(x.k, today()).completo? mkBloccoFermo(x.k) : ""; return esc(nomi[i])+(f? ': <span class="c-att">oggi no, '+esc(f)+'</span>' : ''); }).join(" · "), st:fatti===mk.length? "fatto" : "dopo", b:"Apri", az:(mk.length===1 && mk[0].k)? {a:"mkbs", k:mk[0].k} : {a:"ogmk"}}); }
  var co=consInVista();
  if(co){ var rc=consRisposta(benOn(today())), detto=rc && rc.id===co.id;
    out.push({k:"cons", ico:"cons", t:"Consiglio di oggi", s:esc(co.t)+(detto && !rc.fatto? ' · non oggi' : ''), st:detto && rc.fatto? "fatto" : "dopo", b:"Leggi", az:{a:"ogcons"}}); }
  da("chiusura", "altro", "domenica · 2 minuti");
  if(ag.sera) out.push({k:"sera", ico:"sera", t:"Sera", s:ag.sera.fatto? "" : (ag.sera.dovuto? "30 secondi" : "alle "+orari().sera), st:st(ag.sera), b:"Compila", az:{a:"ag", v:"bens"}});
  return out;
}
function ogGiornata(w, fase, giorniMk){
  var n=agendaVoci().filter(function(x){ return x.dovuto && !x.fatto && x.k!=="seduta"; }).length;
  var h='<div class="card og2"><div class="between"><h2>Oggi, in ordine</h2><div class="sm b7 '+(n? "c-att" : "c-ok")+'">'+(n? n+' da registrare' : 'tutto registrato ✓')+'</div></div>';
  ogRighe(w, fase, giorniMk).forEach(function(x){ h+=ogRiga(x); if(x.k==="cibo" && OGGI.cibo) h+='<div class="ogin">'+cardCibo()+'</div>'; });
  return h+'</div>';
}

/* ---------- blocco 3 · la settimana in una riga ---------- */
function ogSettimana(w, o, stw, completa, fase){
  var fermi=gruppiFermi(), n=Object.keys(TGT).length-fermi.length, ora=n-stw.sotto.length, f=fineSettimana(o && fase==="prima"? o.lista : null, w), chiusa=completa || stw.stato==="piena";
  var vp=o && o.vp, sotto=ora===n? (fermi.length? 'Gli altri gruppi al minimo di serie' : 'Tutti i gruppi al minimo di serie')
    : (stw.aperte? (f.ok-fermi.length)+' su '+n+' con le sedute in piano' : 'mancano '+stw.sotto.join(", ").toLowerCase());
  if(fase==="fatta" && vp && vp.data && vp.data!==today()) sotto+=' · prossima '+o.d+' '+ogQuando(vp);
  var pr=riposoPesi(w); if(!fermi.length && Object.keys(pr).some(function(g){ return pr[g]<1; })) sotto+=' · minimi ridotti dal riposo';
  if(fermi.length) sotto+=' · a riposo '+fermi.join(", ").toLowerCase();
  return '<button class="card og3" data-a="pianosez" data-v="sett"><span><b>'+(chiusa? 'Settimana a posto ✓' : 'Settimana: '+ora+' gruppi su '+n+' al minimo')+'</b>'+
    '<span class="'+(!chiusa && f.ok-fermi.length<n? "c-att" : "mut")+'">'+esc(sotto)+'</span></span><i>›</i></button>';
}

/* la prossima seduta: quella del piano, altrimenti la prima non coperta */
function ogProssima(w){
  var giorni=giorniSettimana(w), next=giorni.filter(function(d){ return !sedutaCoperta(w, d); })[0], pn=prossimaDelPiano(w);
  return (pn && giorni.indexOf(pn.d)>=0 && !sedutaCoperta(w, pn.d))? pn.d : next;
}
/* avvisi che vengono prima di tutto: dati a rischio, versione, copia di riserva */
function ogAvvisi(){
  var h=cardProposta(true)+bannerVersione();
  if(Store.ok===false) h+=storageAlarm();
  if(!S.log.length && !S.ben.length)
    h+='<div class="card og0"><div class="eyebrow glow">Telefono nuovo o prima volta?</div><h2 class="my4-8">Riporta i tuoi dati</h2>'+
      '<div class="sm mut">Collega il foglio e incolla il codice di collegamento del vecchio telefono (⚙ → Telefono nuovo): storico, piano, settimane e impostazioni tornano da lì. In alternativa apri il backup .json.</div>'+
      '<div class="grid2 mt12"><button class="btn pri" data-a="scfg">Collega il foglio</button><button class="btn" data-a="imp">Apri un backup</button></div></div>';
  var bk=backupState();
  /* con lo storico gia' sul foglio basta il segno sulla rotella */
  if(bk.due && !bk.safe) h+='<div class="flag stop mt12"><b>⤓</b><div>'+
    ((bk.never? "Non hai ancora fatto un backup." : "Ultimo backup "+bk.days+" giorni fa")+(bk.since? " · "+bk.since+" sessioni registrate da allora." : "."))+
    ' <button class="lnk" data-a="dlj">Scaricalo ora</button></div></div>';
  return h;
}

/* 5.22: una volta sola, a chi usava le cinque pagine: dove sono finite le cose */
function mappaDa(){ try{ return !!S.sess.length && localStorage.getItem("rachide:mappa")!=="525"; }catch(e){ return false; } }
function mappaVista(){ try{ localStorage.setItem("rachide:mappa", "525"); }catch(e){} }
function mappaCard(){
  if(!mappaDa()) return "";
  return '<div class="card dove"><h2>Un riepilogo e tre aree</h2><dl>'+
    [["Settimana","Allenamento"],["Progressi","Allenamento › Progressi"],["Libreria","Allenamento › Libreria"],["Corpo","Benessere"],["Cibo","Alimentazione, e sempre in Oggi"],["Coach","la rotella ⚙ in alto"]].map(function(x){
      return '<dt>'+x[0]+'</dt><dd>'+x[1]+'</dd>'; }).join("")+'</dl><button class="btn mt12" data-a="mappaok">Ho capito</button></div>';
}
function viewOggi(){
  if(S.draft && !SES.ridotta) return viewSession();
  /* 5.3: al primo accesso del giorno il resto della settimana si allinea (proposta 51) */
  if(typeof ricalcoloDelGiorno==="function") ricalcoloDelGiorno();
  riposoTgt();   /* i minimi seguono il giorno: il riposo puo' essere finito stanotte */
  if(typeof aerobAvvia==="function") aerobAvvia();
  if(typeof rigaBenessereSett==="function") rigaBenessereSett();   /* segna l'indice della settimana: si legge in Corpo */
  var w=weekOf(today()), pk=picco(w), next=ogProssima(w), completa=!next, stw=statoSettimana(w);
  var finita=completa || (stw.ok && !stw.aperte), o=next? ogSeduta(w, next) : null;
  var sess=S.sess.filter(function(s){ return s.date===today() && !isRest(s); }), ls=sess[sess.length-1];
  var fase=ls? "fatta" : (!finita && !o.futura)? "prima" : "riposo";
  var h=topbar("Oggi", dayName(today())+" "+today()+(pk?" · picco":""))+heroOggi(w, fase)+'<div class="wrap">'+miraCarta()+mappaCard()+ogAvvisi()+zoneProposteCard();

  /* dolore di notte e carichi congelati restano in vista; la progressione sta nei dettagli */
  var prog=cardProg();
  if(/flag stop|Carichi congelati/.test(prog)){ h+=prog; prog=""; }
  h+=cardPianificaSettimana(w);

  /* 5.8: la settimana finisce con un gruppo sotto il minimo: la jolly a bisogni in vista */
  var mcJ=(!completa && fase!=="prima" && !malOggi())? jollyDaProporre(w) : [], comp="";
  if(mcJ.length) comp='<div class="card jcard"><div class="eyebrow amb">Completa la settimana</div>'+
    '<h2 class="my4-8">Mancano '+esc(mcJ.map(function(m){ var n=Math.ceil(m.min-m.t-0.01); return m.g.toLowerCase()+' '+n+' serie'; }).join(", "))+'</h2>'+
    '<div class="sm mut">La jolly propone solo gli esercizi che servono, nel tempo che hai.</div>'+
    '<div class="grid2 mt12"><button class="btn" data-a="jolly">Quanto tempo hai?</button><button class="btn ghost" data-a="piano">Un altro giorno</button></div></div>';
  var rischio=finita? "" : cardRischio(w, rischioSettimana(w));

  if(fase==="prima") h+=ogAdesso(o, prog);
  else if(fase==="fatta"){
    h+=comp+'<div class="card og1"><div class="eyebrow c-ok">Seduta di oggi fatta ✓</div><h2 class="ogt">'+esc(nomeSeduta(ls.day))+'</h2><div class="ogp mut">'+ls.min+' min · energia '+ls.en+'</div>'+
      ogMale()+(o && !finita? ogDettagli("La prossima seduta", ogDettagliSeduta(Object.assign({}, o, {futura:true}), prog)) : '')+'</div>';
    if(comp) rischio="";
  } else {
    /* giorno senza seduta: saltata o gruppo indietro, la jolly in testa (regola 81) */
    var libero=!malOggi() && dispoGiorno(w, today())!=="no", salt=saltate(w), rs=(!completa && libero)? rischioSettimana(w) : {serve:0};
    var jol=libero && !completa && (salt.length || rs.serve);
    if(jol){ rischio="";
      h+='<div class="card jcard"><div class="eyebrow amb">Seduta jolly</div><h2 class="my4-8">'+(salt.length? 'Saltata: '+esc(salt.map(function(e){ return e.d+" ("+GG_NOME[ggDi(e.data)].toLowerCase()+")"; }).join(", ")) : 'Un gruppo resta indietro')+'</h2>'+
        '<div class="sm mut">'+(rs.serve? 'A fine settimana '+esc(rs.gruppi.join(", "))+' '+(rs.gruppi.length>1?'resterebbero':'resterebbe')+' sotto il mantenimento. ' : '')+'L\'app costruisce la seduta dai gruppi più indietro. Facoltativa.</div>'+
        '<button class="btn mt12" data-a="jolly">Quanto tempo hai?</button></div>'; }
    else if(libero) h+=comp;
    if(completa) h+='<div class="card og1"><div class="eyebrow c-ok">Settimana completa</div><h2 class="ogt">'+(stw.stato==="piena"? "Tutti i gruppi al minimo" : "Tutte le sedute del piano fatte")+'</h2>'+
        '<div class="ogp mut">Il recupero fa parte del programma quanto le sessioni.</div>'+jollyExtra()+ogMale()+'</div>';
    else if(finita) h+=((jol || comp)? '' : cardSettimanaFatta(w, stw, next))+'<div class="card og1">'+ogMale()+'</div>';
    else h+=ogAdesso(o, prog);
  }

  h+=cardAttivita()+ogGiornata(w, fase, mkGiorniOggi(fase, next));
  h+=rigaRicalcolo()+rischio+ogSettimana(w, o, stw, completa, fase);
  /* 5.16: lo scarico si propone da venerdi', o quando e' gia' scelto */
  if([5,6,0].indexOf(new Date().getDay())>=0 || scaricoSett(w) || scaricoSett(w+1)) h+=cardScarico();
  if(new Date().getDay()!==0) h+=cardChiusura(w, completa);   /* la domenica e' una riga della giornata */
  return h+'<div class="ogfine"></div></div>';
}

document.addEventListener("click", function(ev){
  var el=ev.target.closest && ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a;
  if(a==="ogdet"){ OGGI.det=!OGGI.det; return; }            /* si apre da solo: qui si ricorda per il prossimo disegno */
  if(a==="ogcibo"){ OGGI.cibo=!OGGI.cibo; render(); return; }
  if(a==="ogluogo"){ ogLuogoSheet(); return; }
  if(a==="ogcam"){ sheet(cardCamminata()+'<button class="btn ghost mt12" data-a="x">Chiudi</button>'); return; }
  if(a==="ogmk"){ var w=weekOf(today()), n=ogProssima(w), f=S.sess.some(function(s){ return s.date===today() && !isRest(s); })? "fatta" : "prima";
    sheet(mkOggiCard(f, mkGiorniOggi(f, n))+'<button class="btn ghost mt12" data-a="x">Chiudi</button>'); return; }
  if(a==="ogcons"){ sheet(cardConsiglio()+'<button class="btn ghost mt12" data-a="x">Chiudi</button>'); return; }
  /* scelte fatte dentro una scheda di Oggi: la scheda si chiude */
  if(a==="consok" || a==="consno" || a==="luogo") closeSheet();
});
