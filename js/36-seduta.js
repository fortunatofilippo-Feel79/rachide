/* ============================================================
   5.6 · LA SEDUTA A SCHERMO INTERO (proposta 47, approvata il 10/12/2026)
   Senza barra delle schede; «Riduci» lascia la seduta in una barra sopra
   le schede. Ogni esercizio: titolo, tecnica (aperta prima della prima
   serie, poi una riga che si apre), la tabella delle serie con la volta
   scorsa, kg, ripetizioni e RIR. Toccare il RIR chiude la serie: una
   serie uguale al piano e' un tocco solo (prima erano due: «Serie fatta»
   e poi il RIR). Il recupero e' una barra in basso che non copre la riga
   da compilare. La vista di prima resta a un tocco (S.sedutaClassica).
   ============================================================ */
var SES={ridotta:false, ed:null};

/* la seduta occupa lo schermo: niente barra delle schede */
function sesAttiva(){ return !!(S.draft && !S.sedutaClassica && !SES.ridotta && V==="oggi"); }

/* la volta scorsa, serie per serie («20×12»; a un lato «10·9») */
function sesPrima(e, def){
  var h=hist(e.n); if(!h.length) return null;
  var dt=h[h.length-1].date, rr=h.filter(function(r){ return r.date===dt; }), v=[];
  if(def.u){
    var s=rr.filter(function(r){ return r.side==="S"; })[0], dx=rr.filter(function(r){ return r.side==="D"; })[0];
    var rs=(s&&s.reps)||[], rd=(dx&&dx.reps)||[], n=Math.max(rs.length, rd.length);
    for(var j=0;j<n;j++) v.push((rs[j]!=null? rs[j] : "–")+"·"+(rd[j]!=null? rd[j] : "–"));
  } else {
    var r=rr[rr.length-1], cs=carichiDi(r);
    (r.reps||[]).forEach(function(x, k){ v.push((!def.b && cs[k])? dec(cs[k])+"×"+x : String(x)); });
  }
  return {data:dt.slice(0,5), v:v};
}
/* cosa si registra nella colonna del carico */
function sesTipo(e, def){
  var m=meta(e.n);
  if(def.b) return "banda";
  if(!m.sec && (def.L || e.load || (typeof usaPesi==="function" && usaPesi(e.n)))) return "kg";
  return "";
}
function sesRep(e, def){ return def.u? e.cur.S+"·"+e.cur.D : String(e.cur.v); }
/* la prossima serie in parole: «20 × 12», «banda verde · 10», «40 s» */
function sesSerieTesto(e, def){
  var k=sesTipo(e, def), r=sesRep(e, def)+(meta(e.n).sec? " s" : "");
  return k==="kg"? dec(e.load)+" × "+r : k==="banda"? "banda "+e.band+" · "+r : r;
}
/* cosa viene dopo il recupero */
function sesDopo(){
  var d=S.draft; if(!d) return "";
  var k=d.cur||0, n=d.ex.length;
  if(k<1 || k>n) return "";
  var e=d.ex[k-1], def=e.def||PLAN[d.day].ex[k-1];
  if(e.sets.length<def.s) return "poi serie "+(e.sets.length+1)+": "+sesSerieTesto(e, def);
  return k<n? "poi "+d.ex[k].n : "poi il riepilogo";
}

/* una riga di tecnica: il punto chiave, il tempo, l'errore da evitare */
function tecRiga(n){
  var t=(typeof tecDef==="function")? tecDef(n) : null; if(!t) return "";
  var pd=(typeof posDef==="function")? posDef(n) : null;
  var p=(pd && pd.co && pd.co.length)? pd.co[0][1] : (t.corpo[0]? t.corpo[0][1] : "");
  var tm=t.mov.filter(function(r){ return r[1]; })[0];
  var parti=[p, tm? tm[0].toLowerCase()+" "+tm[1] : "", t.err.length? t.err[0][1] : ""].filter(Boolean);
  return parti.map(function(x, i){ return i? x.charAt(0).toLowerCase()+x.slice(1) : x; }).join(" · ");
}
function sesTecnica(e, i, full){
  if(full) return "";
  /* 5.10: lo schema fermo sta gia' in cima (figSchema); la tecnica scritta resta qui, chiusa,
     e la figura animata resta in «Come si fa» */
  var sch=typeof figSchema==="function" && figHas(e.n);
  var t=(typeof tecHas==="function" && tecHas(e.n))? tecRiga(e.n) : "";
  var corpo=t? tecBreve(e.n, i) : (figHas(e.n) && !sch? '<div class="exfig" data-a="tip" data-i="'+i+'">'+figBox(e.n, {cls:"compatta"})+'</div>' : "");
  if(!corpo) return "";
  return '<details class="sestec"'+(e.sets.length || sch? '' : ' open')+'><summary><span><b>Tecnica</b> · '+esc(t || "la figura")+'</span><i aria-hidden="true">▾</i></summary>'+corpo+'</details>';
}

/* gli avvisi dell'esercizio: prima della prima serie, poi restano quelli che servono */
function sesAvvisi(e, i, def){
  var h="", m=meta(e.n);
  if(typeof SCALE!=="undefined" && SCALE[e.n]) h+='<div class="xs mt8"><b>'+esc(livelloTesto(e.n))+'</b></div>';
  var r=readiness(def), pg=progressioni(), scelta=!!(pg.scelta && pg.scelta.n===e.n);
  if(r.ready){
    if(r.cap) h+='<div class="flag info mt8"><b>'+(r.dischi? "Dischi" : r.fine? "Scala" : "Attrezzo")+'</b><div>'+esc(r.why.charAt(0).toUpperCase()+r.why.slice(1))+'.'+
      (r.dischi? ' <span class="mut">Quando li hai, aggiorna «Dischi di casa» in Coach → ⚙ Impostazioni: la salita riparte da sola.</span>' : '')+'</div></div>';
    else if(scelta) h+='<div class="flag up mt8"><b>↑</b><div><b>'+esc(pg.scelta.why)+'</b><br>'+esc(pg.scelta.come)+
      (pg.scelta.livello? '<button class="btn sm w100 mt8" data-a="livello" data-n="'+esc(e.n)+'" data-l="'+pg.scelta.livello+'">Passo al livello '+pg.scelta.livello+'</button>' : '')+'</div></div>';
    else if(pg.recupero) h+='<div class="xs mut mt8">Pronto per salire, ma oggi hai scelto di tenere i carichi: il recupero è basso.</div>';
    else h+='<div class="xs mut mt8">Pronto anche questo, ma resta in coda: una progressione alla volta.</div>';
  }
  if(e.piano) h+='<div class="flag up mt8"><b>⇅</b><div><b>Progressione per serie.</b> '+esc(pianoSerieTesto(e.piano).replace(/^./,function(c){ return c.toUpperCase(); }))+'. Dopo la serie '+e.piano.k+' il carico scende da solo; nella tabella lo vedi già.</div></div>';
  else if(r.serie) h+='<div class="xs mut mt8">Progressione per serie: '+esc(pianoSerieTesto(r.serie))+'.</div>';
  if(r.cedimento) h+='<div class="flag info mt8"><b>RIR</b><div>Top raggiunto a cedimento: per contare deve arrivare a RIR 1-2.</div></div>';
  if(r.hold) h+='<div class="flag info mt8"><b>In attesa</b><div>'+esc(r.hold)+'</div></div>';
  if(e.rientro) h+='<div class="flag info mt8"><b>↺</b><div><b>Rientro dopo '+e.rientro.gg+' giorni.</b> '+
    (e.rientro.taglio ? 'Oltre tre settimane: oggi un gradino sotto ('+e.load+' kg). La prossima seduta torni al carico di prima.'
                      : 'Stesso carico di prima: la prima serie fa da prova. Se chiudi a RIR 2 o più, resta qui.')+'</div></div>';
  if(typeof propNotaEsercizio==="function") h+=propNotaEsercizio(e, def);
  var cpt=(sesTipo(e, def)==="kg" && typeof caricoPartenzaTesto==="function")? caricoPartenzaTesto(def) : "";
  if(cpt) h+='<div class="xs mut mt8">'+esc(cpt)+'</div>';
  return h;
}

/* 5.10 · «Ancora»: il primo esercizio e i multiarticolari restano interi quando la seduta si
   accorcia (23-generatore.js, accorcia) e restano per un blocco di settimane, cambiati prima solo
   per stallo o dolore (32-revisione.js). Il badge rende visibile la regola, non ne crea una nuova. */
var ANCORA_ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.4"/><path d="M12 7.5V21M5 13H2.5a9.5 9.5 0 0 0 19 0H19M8 11h8"/></svg>';
function sesAncora(e, i){ return !e.extra && !!S.draft && S.draft.day!=="J" && (i===0 || meta(e.n).t==="comp"); }
function ancoraPerche(){
  var r=(typeof REG!=="undefined")? REG : {bloccoMin:4, bloccoMax:6};
  return "Resta intera se accorci; si cambia a fine blocco ("+r.bloccoMin+"–"+r.bloccoMax+" settimane), prima solo per stallo o dolore.";
}

/* la tabella: una riga per serie, con la volta scorsa */
function sesTabella(e, i, def, full){
  var m=meta(e.n), sets=e.sets, sec=!!m.sec, uni=!!def.u, k=sesTipo(e, def), pr=sesPrima(e, def);
  var ed=(SES.ed && SES.ed.i===i)? SES.ed : null, ora=!full || e.more;
  /* 5.10: per le serie a ripetizioni kg e ripetizioni stanno sempre aperti, grandi, con − e +;
     la banda si sceglie ancora toccandola, le tenute a tempo restano come prima */
  var gr=!sec, kgGr=gr && k==="kg";
  var cols=2+(pr? 1 : 0)+(k? 1 : 0)+(sec? 0 : 1);
  var cella=function(j){ return pr? '<td>'+esc(pr.v[j]||"–")+'</td>' : ''; };
  var h='<table class="stab"><thead><tr><th>#</th>'+(pr? '<th>'+pr.data+'</th>' : '')+(k? '<th>'+(k==="kg"? "kg" : "Banda")+'</th>' : '')+
    '<th>'+(sec? "Sec" : "Rep")+(uni? " S·D" : "")+'</th>'+(sec? '' : '<th>RIR</th>')+'</tr></thead><tbody>';
  sets.forEach(function(s, j){
    var top=uni? (s.S>=def.hi && s.D>=def.hi) : s.v>=def.hi;
    h+='<tr class="dn" role="button" tabindex="0" data-a="sesriga" data-i="'+i+'" data-j="'+j+'" aria-label="Serie '+(j+1)+': tocca per cambiarla">'+
      '<td>'+(j+1)+'</td>'+cella(j)+(k? '<td>'+(k==="kg"? dec(s.load!=null? s.load : e.load) : esc(e.band))+'</td>' : '')+
      '<td'+(top? ' class="c-ok b7"' : '')+'>'+(uni? s.S+"·"+s.D : s.v)+'</td>'+
      (sec? '' : '<td class="c-ok">✓ '+(s.rir==null? "?" : s.rir>=4? "4+" : s.rir)+'</td>')+'</tr>';
    if(ed && ed.k==="riga" && ed.j===j) h+='<tr class="ed"><td colspan="'+cols+'">'+
      (sec? '' : '<div class="rirl">RIR della serie '+(j+1)+'</div><div class="rirb">'+[0,1,2,3,4].map(function(v){
        return '<button class="'+(s.rir===v? "on" : "")+'" data-a="rir" data-i="'+i+'" data-j="'+j+'" data-v="'+v+'">'+(v===4? "4+" : v)+'</button>'; }).join("")+'</div>')+
      '<button class="btn sm ghost w100 mt8" data-a="undo" data-i="'+i+'" data-j="'+j+'">Togli la serie '+(j+1)+'</button></td></tr>';
  });
  if(ora){
    var j=sets.length;
    h+='<tr class="cu"><td>'+(full? "+" : j+1)+'</td>'+cella(j)+
      (k? '<td>'+(kgGr? '<b>'+dec(e.load)+'</b>' : '<button class="bx'+(ed && ed.k==="kg"? " on" : "")+'" data-a="sesed" data-i="'+i+'" data-k="kg" aria-label="Cambia '+(k==="kg"? "il carico" : "la banda")+'">'+(k==="kg"? dec(e.load) : esc(e.band))+'</button>')+'</td>' : '')+
      '<td>'+(gr? '<b>'+sesRep(e, def)+'</b>' : '<button class="bx'+(ed && ed.k==="rep"? " on" : "")+'" data-a="sesed" data-i="'+i+'" data-k="rep" aria-label="Cambia '+(sec? "i secondi" : "le ripetizioni")+'">'+sesRep(e, def)+'</button>')+'</td>'+
      (sec? '' : '<td class="c-act">?</td>')+'</tr>';
    if(gr){
      var pz=function(lab, meno, val, piu, al){ return '<div><div class="rirl">'+lab+'</div><div class="step big"><button data-a="'+meno+'" data-i="'+i+'" aria-label="'+al+' in meno">−</button><div class="val">'+val+'</div><button data-a="'+piu+'" data-i="'+i+'" aria-label="'+al+' in più">+</button></div></div>'; };
      var rr=def.lo===def.hi? def.lo : def.lo+"–"+def.hi;
      var kgP=kgGr? pz("kg"+(/manubri/i.test(e.n)? " per manubrio" : ""), "load-", dec(e.load)+'<small>kg</small>', "load+", "Carico") : "";
      h+='<tr class="ed sv"><td colspan="'+cols+'">'+(uni?
        kgP+'<div class="grid2 mt8">'+pz("Sinistra · "+rr, "l-", e.cur.S, "l+", "Una a sinistra")+pz("Destra · "+rr, "r-", e.cur.D, "r+", "Una a destra")+'</div>' :
        '<div class="grid2">'+(kgP || '<div class="rirl sv0">'+(k==="banda"? 'Banda: tocca il nome per cambiarla' : 'Corpo libero')+'</div>')+pz("ripetizioni · "+rr, "v-", e.cur.v, "v+", "Una ripetizione")+'</div>')+
        '</td></tr>';
    }
    if(ed && ed.k==="kg" && !kgGr) h+='<tr class="ed"><td colspan="'+cols+'">'+(k==="kg"?
      '<div class="step"><button data-a="load-" data-i="'+i+'" aria-label="Meno carico">−</button><div class="val">'+dec(e.load)+'<small>kg</small></div><button data-a="load+" data-i="'+i+'" aria-label="Più carico">+</button></div>' :
      '<div class="pills">'+BANDS.map(function(b){ return '<button class="pill '+(e.band===b? "on" : "")+'" data-a="band" data-i="'+i+'" data-v="'+b+'">'+b+'</button>'; }).join("")+'</div>')+'</td></tr>';
    if(ed && ed.k==="rep" && !gr) h+='<tr class="ed"><td colspan="'+cols+'">'+(uni?
      '<div class="grid2"><div><div class="rirl">Sinistra</div><div class="step"><button data-a="l-" data-i="'+i+'" aria-label="Meno a sinistra">−</button><div class="val">'+e.cur.S+'</div><button data-a="l+" data-i="'+i+'" aria-label="Più a sinistra">+</button></div></div>'+
      '<div><div class="rirl">Destra</div><div class="step"><button data-a="r-" data-i="'+i+'" aria-label="Meno a destra">−</button><div class="val">'+e.cur.D+'</div><button data-a="r+" data-i="'+i+'" aria-label="Più a destra">+</button></div></div></div>' :
      '<div class="step"><button data-a="v-" data-i="'+i+'" aria-label="Meno">−</button><div class="val">'+e.cur.v+(sec? '<small>s</small>' : '')+'</div><button data-a="v+" data-i="'+i+'" aria-label="Più">+</button></div>')+'</td></tr>';
    if(!sec) h+='<tr class="rr"><td colspan="'+cols+'"><div class="rirl">Quante ne avevi ancora? Toccare chiude la serie'+(m.t==="comp"? " · multiarticolare: 1-2" : "")+'</div>'+
      '<div class="rirb big">'+[0,1,2,3,4].map(function(v){ var tg=m.t==="comp" && (v===1 || v===2);
        return '<button'+(tg? ' class="tg"' : '')+' data-a="sesrir" data-i="'+i+'" data-v="'+v+'" aria-label="'+(v===0? "Zero, cedimento" : v===4? "4 o più" : v)+(tg? ", bersaglio" : "")+': chiude la serie">'+(v===4? "4+" : v)+'</button>'; }).join("")+'</div></td></tr>';
  }
  for(var q=sets.length+(ora? 1 : 0); q<def.s; q++){
    var lp=(e.piano && q>=e.piano.k)? e.piano.base : e.load;
    h+='<tr class="pe"><td>'+(q+1)+'</td>'+cella(q)+(k? '<td>'+(k==="kg"? dec(lp) : esc(e.band))+'</td>' : '')+'<td>'+sesRep(e, def)+'</td>'+(sec? '' : '<td>–</td>')+'</tr>';
  }
  return h+'</tbody></table>';
}

/* un esercizio */
function exTab(e, i, def){
  var m=meta(e.n), sets=e.sets, full=sets.length>=def.s, sec=!!m.sec, k=sesTipo(e, def);
  var rng=(def.lo===def.hi? def.lo : def.lo+"-"+def.hi)+(sec? " s" : "");
  var sub=esc(m.g)+' · '+def.s+' × '+rng+(def.u? ' per lato' : '')+(k==="kg"? ' · '+dec(e.load)+' kg' : k==="banda"? ' · banda '+esc(e.band) : '');
  var h='<div class="sescard'+(full? " fatto" : "")+(e.extra? " extra" : "")+'">';
  if(e.extra) h+='<div class="between mb8"><div class="eyebrow amb">Solo per oggi</div><button class="btn sm ghost" data-a="exrm" data-i="'+i+'">Togli</button></div>';
  var anc=sesAncora(e, i);
  h+='<div class="sestit"><div class="f1"><h2 class="m0">'+esc(e.n)+'</h2><div class="sm mut mt4">'+sub+'</div>'+
    (def.da? '<div class="xs c-act mt4">Al posto di: '+esc(def.da)+'</div>' : '')+'</div>'+
    '<div class="sesbt">'+((G[e.n] || def.tip || figHas(e.n) || (typeof tecHas==="function" && tecHas(e.n)))? '<button class="btn sm ghost" data-a="tip" data-i="'+i+'">Come si fa</button>' : '')+
    '<button class="btn sm dolbtn sq" data-a="doles" data-i="'+i+'" aria-label="Segnala dolore">⚠</button></div></div>';
  /* il badge a tutta larghezza: il perche' sta in una riga, non stretto accanto ai pulsanti */
  if(anc) h+='<div class="ancw mt8"><span class="anc">'+ANCORA_ICO+'Ancora</span>'+(sets.length? '' : '<span class="xs mut">'+esc(ancoraPerche())+'</span>')+'</div>';
  /* 5.10: lo schema fermo in cima, finche' l'esercizio e' aperto */
  if(!full && typeof figSchema==="function" && figHas(e.n)) h+=figSchema(e.n, {cls:"ses"});
  h+=sesTecnica(e, i, full);
  if(!full && !sets.length) h+=sesAvvisi(e, i, def);
  else if(!full && e.piano) h+='<div class="xs c-act mt8">⇅ '+esc(pianoSerieTesto(e.piano))+'</div>';
  if(def.swap && !full) h+='<div class="flag disc mt8"><b>⟳</b><div>'+esc(def.swap)+' mentre fai questo.</div></div>';
  h+=sesTabella(e, i, def, full);
  if(!full || e.more){
    if(sec){
      h+=holdBox(i, Object.assign({n:e.n}, def));
      h+='<button class="btn pri mt8" data-a="set" data-i="'+i+'">Serie '+(sets.length+1)+(full? " (extra)" : "")+' fatta</button>';
    } else h+='<div class="xs mut mt4">Il tocco sul RIR chiude la serie con '+(k==="kg"? 'i kg e le ripetizioni' : 'le ripetizioni')+' qui sopra. 0 = cedimento'+(m.t==="comp"? '; bordo spesso = bersaglio' : '')+'; da 4 in su la serie era comoda e conta mezza.</div>';
  }
  if(e.dol && dolMax(e.dol)>0){ var dm=dolMax(e.dol); h+='<div class="xs mt8 b7 '+(dm>=DOL_STOP? "c-stop" : dm>=DOL_CAMBIA? "c-att" : "c-ok")+'">Dolore segnato: '+esc(dolTesto(e.dol))+'</div>'; }
  var iv=intervalli(sets);
  if(iv.length) h+='<div class="xs mut mt8">Tempo fra le serie: '+iv.map(mmss).join(" · ")+' <span class="mut">(previsto '+mmss(REST[m.t]||60)+' + la serie)</span></div>';
  if(full){
    h+='<button class="btn sm ghost mt8" data-a="setmore" data-i="'+i+'">'+(e.more? "Basta così" : "Registra una serie in più")+'</button>';
    if(m.t==="comp" && e.rir===0) h+='<div class="flag disc mt8"><b>RIR</b><div>Cedimento su un composto. La prossima volta fermati quando la ripetizione rallenta: il top di oggi non vale per salire.</div></div>';
    if(def.u && !sec) h+='<div class="mt12"><div class="eyebrow">Lato più duro</div><div class="pills mt4">'+
      [["S","Sinistra"],["U","Uguali"],["D","Destra"]].map(function(x){ return '<button class="pill '+(e.duro===x[0]? "on" : "")+'" data-a="duro" data-i="'+i+'" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div></div>';
    if(!sec) h+='<div class="mt12"><div class="eyebrow">Com\'era l\'esecuzione?</div><div class="pills mt4">'+
      TEC_NOMI.map(function(t, q){ return '<button class="pill '+(e.tec===q? "on" : "")+'" data-a="tec" data-i="'+i+'" data-v="'+q+'">'+t+'</button>'; }).join("")+'</div>'+
      '<div class="xs mut mt4">Pulita: tutte uguali alla prima. Sbavature: le ultime cambiano forma. Sporca: slancio, ampiezza ridotta o una posizione persa.</div></div>';
    h+='<input type="text" placeholder="Nota (sensazioni, tecnica, dolore…)" value="'+esc(e.note)+'" data-note="'+i+'" class="mt8">';
  }
  return h+'</div>';
}

/* chiudere una serie: con il RIR (un tocco) o con «Serie fatta» (tenute a tempo, vista di prima) */
function serieChiudi(e, def, i, rir){
  suonoPronto(); suono("serie"); if(typeof hold!=="undefined" && hold && hold.i===i) hold=null;
  var rec0=recordLive(e, def);
  var sl=(!def.b && !meta(e.n).sec)? e.load : null;
  var s=def.u? {S:e.cur.S, D:e.cur.D, t:Date.now(), load:sl} : {v:e.cur.v, t:Date.now(), load:sl};
  if(rir!=null){ s.rir=rir; e.rir=rir; }
  e.sets.push(s);
  if(e.piano && e.sets.length===e.piano.k && e.load===e.piano.alto){ e.load=e.piano.base; toast("Dalla prossima serie "+dec(e.piano.base)+" kg (regola 78)"); }
  SES.ed=null;
  startRest(meta(e.n).t, e.n); save(); render();
  if(rec0) festeggia(rec0);
  else if(rir===0 && meta(e.n).t==="comp") toast("Cedimento su un composto: la regola è RIR 1-2");
}

/* il recupero: una barra in basso, con quello che viene dopo */
function sesRestBar(){
  if(!rest) return "";
  var cls=rest.late? " late" : rest.over? " over" : "";
  return '<div class="sesrest'+cls+'" role="timer" aria-live="off"><div class="wrap"><div class="sesrin">'+
    '<div><div class="xs" id="rlab">'+(rest.late? "Oltre il previsto" : rest.over? "Recupero finito" : "Recupero")+'</div><div class="rclk" id="rclock">'+restTxt()+'</div></div>'+
    '<div class="f1 sm mut">'+esc(sesDopo())+'</div>'+
    '<button class="btn sm ghost" data-a="rest+">+30 s</button><button class="btn sm" data-a="rest0">Salta</button></div></div></div>';
}

/* la seduta ridotta: una barra sopra le schede */
function sesBarra(){
  if(!S.draft || S.sedutaClassica || sesAttiva()) return "";
  var d=S.draft, n=d.ex.length, k=d.cur||0;
  var dove=k===0? "riscaldamento" : k<=n? "esercizio "+k+" di "+n : "riepilogo";
  return '<button class="sesbar" data-a="riprendi"><span class="f1"><b>'+(d.day==="J"? 'Jolly' : 'Seduta '+esc(d.day))+' in corso</b><span class="xs mut">'+dove+' · '+
    (rest? 'recupero <span id="rclock">'+restTxt()+'</span>' : Math.floor((Date.now()-d.t0)/60000)+'′')+'</span></span><b class="c-act">Riprendi ›</b></button>';
}

/* la serie da compilare resta sopra la barra del recupero */
function sesVisibile(){
  if(!sesAttiva() || S.vistaTutte || typeof document.querySelector!=="function") return;
  /* nelle tenute a tempo resta visibile il tasto della serie; nelle altre la riga del RIR */
  var r=document.querySelector('.sescard [data-a="set"]') || document.querySelector(".stab tr.rr") || document.querySelector(".stab tr.cu"); if(!r || !r.getBoundingClientRect) return;
  var bar=document.querySelector(".sesrest"), lim=(bar? bar.getBoundingClientRect().top : window.innerHeight)-8;
  var b=r.getBoundingClientRect(); if(b.bottom>lim) window.scrollBy(0, b.bottom-lim);
}

function viewSession(){
  if(S.sedutaClassica) return viewSessionClassica();
  var d=S.draft, p=PLAN[d.day], n=d.ex.length;
  var cur=(d.cur==null? 0 : d.cur); if(cur>n+1) cur=n+1; d.cur=cur;
  var wok=d.warm.every(Boolean), dischi=(p.dischi!=="solo bande")? '<div class="flag disc"><b>Dischi</b><div>'+esc(p.dischi)+' — cambiali <b>dentro</b> il recupero, non dopo.</div></div>' : '';
  var dove=S.vistaTutte? "tutta la seduta" : cur===0? "riscaldamento" : cur<=n? "esercizio "+cur+" di "+n : "riepilogo";
  var h='<div class="wrap sesw"><div class="sestop"><button class="lnk" data-a="riduci" aria-label="Riduci la seduta in una barra">‹ Riduci</button>'+
    '<span class="sm mut">'+esc(d.day==="J"? "Jolly" : d.day)+' · '+dove+'</span><span class="clock'+(sessEta().late? " warn" : "")+'" id="sclock">'+clockTxt()+'</span></div>';
  if(!S.vistaTutte) h+='<div class="sesprog">'+
    '<button class="'+(cur===0? "c" : wok? "d" : "")+'" data-a="fgo" data-k="0" aria-label="Riscaldamento"><i></i></button>'+
    d.ex.map(function(e, q){ return '<button class="'+(cur===q+1? "c" : exFull(d, q)? "d" : "")+'" data-a="fgo" data-k="'+(q+1)+'" aria-label="Esercizio '+(q+1)+': '+esc(e.n)+'"><i></i></button>'; }).join("")+
    '<button class="'+(cur===n+1? "c" : "")+'" data-a="fgo" data-k="'+(n+1)+'" aria-label="Riepilogo"><i></i></button></div>';

  var pieno=false, avanti="";
  if(S.vistaTutte){
    h+='<h2 class="my4-8">'+esc(p.name)+'</h2>'+coachCard(d.day)+warmCard(d)+dischi;
    d.ex.forEach(function(e, q){ h+=exTab(e, q, e.def||p.ex[q]); });
    h+='<button class="btn ghost mt4" data-a="exadd0">Aggiungi un esercizio solo per oggi</button>'+
      '<div class="mt16"><button class="btn pri" data-a="close">Chiudi la sessione</button><button class="btn ghost mt8" data-a="abort">Annulla</button></div>';
  } else if(cur===0){
    h+='<h2 class="my4-8">'+esc(p.name)+'</h2>'+coachCard(d.day)+warmCard(d)+dischi;
    pieno=wok; avanti=n? "Inizia: "+d.ex[0].n : "Riepilogo";
  } else if(cur<=n){
    var e=d.ex[cur-1];
    h+=exTab(e, cur-1, e.def||p.ex[cur-1]);
    pieno=exFull(d, cur-1); avanti=cur<n? "Avanti: "+d.ex[cur].n : "Riepilogo";
  } else h+=pannelloChiusura(d, p);
  if(!S.vistaTutte && cur<=n) h+='<div class="fnav"><button class="btn ghost" data-a="fgo" data-k="'+(cur-1)+'"'+(cur===0? ' disabled' : '')+'>‹ Indietro</button>'+
    '<button class="btn '+(pieno? "pri" : "")+'" data-a="fgo" data-k="'+(cur+1)+'"><span>'+esc(avanti)+' ›</span></button></div>';
  h+='<div class="sesalt"><button class="lnk sm" data-a="vista">'+(S.vistaTutte? "Un esercizio alla volta" : "Tutta la seduta")+'</button>'+
    '<button class="lnk sm" data-a="sesclassica">Vista di prima</button></div>';
  h+='<div class="sesfondo'+(rest? " r" : "")+'"></div></div>';
  return h+sesRestBar();
}
