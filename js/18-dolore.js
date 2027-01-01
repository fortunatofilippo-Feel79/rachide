/* ============================================================
   DOLORE — in qualsiasi zona, con un numero da 0 a 10
   Al mattino (residuo), durante la seduta (il massimo) e sul
   singolo esercizio (il «flag» della guida tecnica).
   Regola 15 del Libro (scelta del 21/11/2026): 0-2 che il giorno dopo
   non peggiora, avanti; da 3, o se sale fra le serie, si cambia
   esercizio su quella zona e si annota; se si ripete, fisioterapista.
   Sopra 5 si ferma la serie. Il pain-monitoring model (Silbernagel
   2007) accetta fino a 5, ma nasce per la riabilitazione dei tendini:
   qui, senza tetti di carico e con la spalla sinistra che ha gia'
   ceduto, la soglia piu' prudente e' 3.
   Formato sul foglio: "zona:valore;zona:valore", piu' il massimo.
   ============================================================ */
var ZONE=[["collo","Collo"],["dorsale","Tra le scapole"],["costole","Costole / gibbo"],["lombare","Lombare"],
  ["spalla_sx","Spalla sx"],["spalla_dx","Spalla dx"],["gomito_sx","Gomito sx"],["gomito_dx","Gomito dx"],
  ["polso_sx","Polso o mano sx"],["polso_dx","Polso o mano dx"],["anca_sx","Anca sx"],["anca_dx","Anca dx"],
  ["ginocchio_sx","Ginocchio sx"],["ginocchio_dx","Ginocchio dx"],["caviglia_sx","Caviglia o piede sx"],["caviglia_dx","Caviglia o piede dx"],
  ["altro","Altro"]];
var ZONE_GRUPPI=[["Tronco",["collo","dorsale","costole","lombare"]],["Braccia",["spalla_sx","spalla_dx","gomito_sx","gomito_dx","polso_sx","polso_dx"]],
  ["Gambe",["anca_sx","anca_dx","ginocchio_sx","ginocchio_dx","caviglia_sx","caviglia_dx"]],["",["altro"]]];
/* sinistra e destra valgono uguale per decidere gli esercizi: un movimento a due braccia carica
   entrambe le spalle, qualunque sia il lato segnato nella scheda (5.20) */
function zonaBase(z){ return String(z||"").replace(/_(sx|dx)$/, ""); }
function zoneLati(no){
  var out=[]; (no||[]).forEach(function(z){ var b=zonaBase(z);
    (b===z? [z] : [b+"_sx", b+"_dx"]).forEach(function(x){ if(out.indexOf(x)<0) out.push(x); }); });
  return out;
}
/* per le schede: «Spalle» una volta sola quando ci sono tutti e due i lati */
function zoneNomi(no){
  var visti={}, l=zoneLati(no); return l.map(function(z){ var b=zonaBase(z); if(visti[b]) return ""; visti[b]=1;
    return b===z? zonaNome(z) : zonaNome(z).replace(/ sx$/, ""); }).filter(Boolean);
}
function zonaNome(z){ var x=ZONE.filter(function(y){ return y[0]===z; })[0]; return x? x[1] : z; }

/* ---------- formato ---------- */
function dolParse(s){
  var m={}; String(s||"").split(";").forEach(function(p){ var a=p.split(":"); var v=+a[1]; if(a[0] && isFinite(v)) m[a[0].trim()]=v; }); return m;
}
/* conZeri: tiene anche gli zeri detti da te («spalla_dx:0» = e' passato), che un campo vuoto non dice */
function dolStr(m, conZeri){
  return Object.keys(m||{}).filter(function(z){ return m[z]>0 || (conZeri && m[z]===0); }).sort(function(a,b){ return m[b]-m[a]; })
    .map(function(z){ return z+":"+m[z]; }).join(";");
}
function dolMax(m){ var v=Object.keys(m||{}).map(function(z){ return m[z]; }); return v.length? Math.max.apply(null, v) : 0; }
function dolTesto(m){ return Object.keys(m||{}).filter(function(z){ return m[z]>0; }).sort(function(a,b){ return m[b]-m[a]; })
  .map(function(z){ return zonaNome(z)+" "+m[z]; }).join(" · "); }
/* le zone di un record; i dati di prima (solo spalla sinistra) si leggono come tali */
function dolDi(rec, campoZ, campoNum){
  if(!rec) return {};
  if(rec[campoZ]) return dolParse(rec[campoZ]);
  var v=rec[campoNum]; if(v!=null && v!=="" && +v>0){ var m={}; m.spalla_sx=+v; return m; }
  return {};
}
/* conversione una volta sola: il vecchio numero della spalla diventa una zona */
function dolMigra(){
  var n=0;
  (S.ben||[]).forEach(function(b){ if(!b.dolmz && b.dolm!=null && b.dolm!=="" && +b.dolm>0){ b.dolmz="spalla_sx:"+(+b.dolm); n++; } });
  (S.sess||[]).forEach(function(s){ if(!s.dolz && s.dol!=null && s.dol!=="" && +s.dol>0){ s.dolz="spalla_sx:"+(+s.dol); n++; } });
  return n;
}

/* ---------- 5.20 · un dolore resta aperto finche' non dici che e' passato ----------
   Prima bastava salvare il mattino senza toccare il dolore: il campo vuoto valeva 0 e un 8 in
   seduta spariva il giorno dopo. Ora per ogni zona vale l'ultima cosa che hai detto: un
   valore da 3 in su la apre, un valore sotto 3 detto al mattino (anche 0) la chiude. Il campo non
   compilato non dice niente. Dopo DOL_APERTO giorni senza risposta la domanda smette. */
var DOL_APERTO=28;
function dolTutte(alGiorno){
  var fine=alGiorno||today(), t1=s2d(fine).getTime(), ev=[], st={};
  var in_=function(d){ if(!dataOk(d)) return false; var g=Math.round((t1-s2d(d).getTime())/86400000); return g>=0 && g<=DOL_APERTO; };
  (S.ben||[]).forEach(function(b){ if(in_(b.date)) ev.push({t:s2d(b.date).getTime(), o:0, d:b.date, m:dolDi(b,"dolmz","dolm")}); });
  (S.sess||[]).forEach(function(s){ if(in_(s.date) && !isRest(s)) ev.push({t:s2d(s.date).getTime(), o:1, d:s.date, m:dolDi(s,"dolz","dol")}); });
  ev.sort(function(a,b){ return a.t-b.t || a.o-b.o; });
  ev.forEach(function(e){ Object.keys(e.m).forEach(function(z){ var v=e.m[z];
    if(v>=3) st[z]={v:v, d:e.d, sed:!!e.o, da:e.o? "seduta del "+e.d.slice(0,5) : e.d===today()? "stamattina" : "mattino del "+e.d.slice(0,5)};
    else if(!e.o) delete st[z]; }); });
  /* il via libera chiude il dolore di prima: solo uno segnato da quel giorno in poi riapre la zona */
  if(typeof mieiRiposi==="function") mieiRiposi().forEach(function(r){ if(!r.via) return;
    Object.keys(st).forEach(function(z){ if(zonaBase(z)===zonaBase(r.z) && s2d(st[z].d)<s2d(r.via)) delete st[z]; }); });
  return st;
}
/* 5.24: quelle a cui non hai gia' risposto «libera» nel semaforo (js/51-semaforo.js) */
function dolAperte(alGiorno){
  var st=dolTutte(alGiorno);
  Object.keys(st).forEach(function(z){ var d=zonaDec(z); if(d && d.st==="lib" && zonaVista(d, st[z])) delete st[z]; });
  return st;
}
/* al mattino si chiede delle zone in attenzione e dei dolori ancora aperti; di una zona ferma no: decidi tu quando cambia */
function dolDaChiedere(giorno){
  var g=giorno||today(), ap=dolAperte(g), oggi=dolDi(benOn(g),"dolmz","dolm"), out={};
  Object.keys(ap).concat(zoneAttenzione()).forEach(function(z){ if(oggi[z]==null && !zonaFerma(z)) out[z]=ap[z]||{v:null, da:"in attenzione"}; });
  return out;
}

/* ---------- editor: zone + intensita', con la mappa del corpo ---------- */
var DOLED={}, DOLTOC={}, DOLCHI={};   /* valori, toccato, zone aperte da chiedere (solo al mattino) */
/* ore: d'inizio dal cronometro, ultimo pasto (regola 52), dolore notturno (regola 19) */
function oraDa(ts){ if(!ts) return ""; var d=new Date(ts); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
function oraTesto(v){ var s=String(v==null?"":v).trim(), f=parseFloat(s);
  if(typeof v==="number" && v>0 && v<1 || /^0?\.\d{3,}$/.test(s)){ var t=Math.round(f*1440); return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0"); }   /* frazione di giorno dal foglio */
  var m=s.match(/^(\d{1,2})[:.](\d{2})/); if(m && +m[1]<24 && +m[2]<60) return m[1].padStart(2,"0")+":"+m[2];
  return ""; }
function valOra(id){ var el=document.getElementById(id); return el? oraTesto(el.value) : ""; }
function minDi(o){ var m=String(o||"").match(/^(\d{2}):(\d{2})$/); return m? (+m[1])*60+(+m[2]) : null; }
function orePasto(s){ var a=minDi(s && s.ora), p=minDi(s && s.pasto); if(a==null || p==null) return null; var d=a-p; if(d<0) d+=1440; return Math.round(d/6)/10; }
function dolNotteRecente(){ var oggi=today(); return [0,1,2].some(function(i){ var d=new Date(s2d(oggi).getTime()-i*86400000), b=benOn(d2s(d)); return !!(b && b.dolnotte); }); }
var DOL_CAMBIA=3, DOL_STOP=6;   /* regola 15: da 3 si cambia esercizio, sopra 5 si ferma la serie */
function dolColore(v){ return v>=DOL_STOP ? "var(--alert)" : v>=DOL_CAMBIA ? "var(--amb)" : "var(--ok)"; }
/* o (5.24): {col:fn(zona), sel} disegna gli stati del semaforo invece dei numeri */
function dolMappaSVG(pref, m, o){
  var N="var(--surf2)";
  var corpo=function(cx){ return '<circle cx="'+cx+'" cy="16" r="9" fill="'+N+'"/><rect x="'+(cx-17)+'" y="27" width="34" height="50" rx="10" fill="'+N+'"/>'+
    '<rect x="'+(cx-27)+'" y="29" width="9" height="44" rx="4.5" fill="'+N+'"/><rect x="'+(cx+18)+'" y="29" width="9" height="44" rx="4.5" fill="'+N+'"/>'+
    '<rect x="'+(cx-15)+'" y="76" width="13" height="58" rx="6" fill="'+N+'"/><rect x="'+(cx+2)+'" y="76" width="13" height="58" rx="6" fill="'+N+'"/>'; };
  /* davanti: la tua sinistra e' a destra dell'immagine; dietro: a sinistra */
  var F=60, B=170, P={
    collo:[[B,27]], dorsale:[[B,40]], costole:[[B+9,52]], lombare:[[B,68]],
    spalla_sx:[[F+20,31],[B-20,31]], spalla_dx:[[F-20,31],[B+20,31]], gomito_sx:[[F+23,52]], gomito_dx:[[F-23,52]],
    polso_sx:[[F+23,71]], polso_dx:[[F-23,71]], anca_sx:[[F+9,80]], anca_dx:[[F-9,80]],
    ginocchio_sx:[[F+8,104]], ginocchio_dx:[[F-8,104]], caviglia_sx:[[F+8,130]], caviglia_dx:[[F-8,130]]};
  var s='<svg viewBox="0 0 230 150" class="dolmap" role="img" aria-label="'+(o? "Il corpo: tocca una zona" : "Mappa del dolore")+'"'+(o? ' data-a="zonamappa"' : '')+'>'+corpo(F)+corpo(B);
  Object.keys(P).forEach(function(z){
    var v=m[z], on=v!=null, sel=o && o.sel===z;
    P[z].forEach(function(q){
      s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+(on?7:5.5)+'" fill="'+(on? (o? o.col(v) : dolColore(v)) : "var(--bg)")+'" stroke="'+(sel? "var(--bone)" : on?"var(--bg)":"var(--dim)")+'" stroke-width="'+(sel? 2.5 : 1.5)+'"'+(o? '' : ' data-a="dz"')+' data-p="'+pref+'" data-z="'+z+'" style="cursor:pointer"/>';
      if(on && !o) s+='<text x="'+q[0]+'" y="'+(q[1]+3)+'" text-anchor="middle" font-size="8" font-weight="800" fill="#0A0F14" pointer-events="none">'+v+'</text>';
    });
  });
  s+='<text x="'+F+'" y="147" text-anchor="middle" class="lb">DAVANTI</text><text x="'+B+'" y="147" text-anchor="middle" class="lb">DIETRO</text></svg>';
  return s;
}
function dolEditorDentro(pref){
  var m=DOLED[pref]||{}, zs=Object.keys(m), ch=DOLCHI[pref]||{}, h="";
  /* prima la domanda sulle zone ancora aperte: il numero dell'altra volta non si copia */
  Object.keys(ch).forEach(function(z){
    h+='<div class="dolriga dolchi"><div class="between"><b>'+esc(zonaNome(z))+': quanto fa male?</b><span class="mut">'+(ch[z].v==null? '' : 'era '+ch[z].v+'/10')+'</span></div><div class="pills scala">';
    for(var v=0; v<=10; v++) h+='<button class="pill'+(m[z]===v?" on":"")+'" data-a="dv" data-p="'+pref+'" data-z="'+z+'" data-v="'+v+'">'+v+'</button>';
    h+='</div><div class="xs mut">0 = passato · '+esc(ch[z].da)+'</div></div>'; });
  h+='<div class="dolwrap">'+dolMappaSVG(pref, m)+'<div class="xs mut" style="text-align:center;margin-top:-2px">Tocca il punto, poi scegli quanto. Sinistra e destra sono le tue.</div></div>';
  ZONE_GRUPPI.forEach(function(g){
    h+=(g[0]? '<div class="kar mt8">'+g[0]+'</div>' : '')+'<div class="pills" style="flex-wrap:wrap;padding:0">'+g[1].map(function(z){
      return '<button class="pill'+(m[z]!=null?" on":"")+'" data-a="dz" data-p="'+pref+'" data-z="'+z+'">'+esc(zonaNome(z))+'</button>'; }).join("")+'</div>';
  });
  zs.filter(function(z){ return !ch[z]; }).forEach(function(z){
    h+='<div class="dolriga"><div class="sm" style="font-weight:650">'+esc(zonaNome(z))+' <span style="color:'+dolColore(m[z])+'">'+m[z]+'/10</span></div><div class="pills scala" style="padding:0">';
    for(var v=1; v<=10; v++) h+='<button class="pill'+(m[z]===v?" on":"")+'" data-a="dv" data-p="'+pref+'" data-z="'+z+'" data-v="'+v+'">'+v+'</button>';
    h+='</div></div>';
  });
  h+= zs.length ? '<button class="btn sm ghost w100 mt8" data-a="dnone" data-p="'+pref+'">Nessun dolore</button>'
    : pref!=="m"? '<div class="xs mt8 c-ok">Nessun dolore segnato.</div>'
    : DOLTOC.m? '<div class="xs mt8 c-ok">✓ Nessun dolore, detto da te.</div>'
    : '<button class="btn sm w100 mt8" data-a="dnone" data-p="m">Nessun dolore</button><div class="xs mut mt4">Se non tocchi niente il dolore resta «non compilato», non zero.</div>';
  if(dolMax(m)>=DOL_STOP) h+='<div class="flag stop mt8">⚠<div>Sopra 5: se sei in seduta, ferma la serie. Le salite di carico si fermano finché non rientra.</div></div>';
  else if(dolMax(m)>=DOL_CAMBIA) h+='<div class="flag disc mt8">⚠<div>Da 3: per questa zona passa a un altro esercizio e annotalo. Se si ripete, fisioterapista (regola 15).</div></div>';
  return h;
}
function dolEditor(pref, mappa, titolo, o){
  o=o||{}; DOLED[pref]=Object.assign({}, mappa||{}); DOLTOC[pref]=!!o.detto || Object.keys(DOLED[pref]).length>0; DOLCHI[pref]=o.chiedi||{};
  return '<div class="fld"><span class="eyebrow">'+esc(titolo)+'</span><div id="ded-'+pref+'">'+dolEditorDentro(pref)+'</div></div>';
}
function dolAggiorna(pref){ var c=document.getElementById("ded-"+pref); if(c) c.innerHTML=dolEditorDentro(pref); }
/* il mattino: chiede delle zone aperte e ricorda se «nessun dolore» l'hai gia' detto */
function dolEditorMattino(b, giorno, titolo){
  return dolEditor("m", dolDi(b,"dolmz","dolm"), titolo, {detto:!!(b && b.dolm!=null && b.dolm!==""), chiedi:giorno? dolDaChiedere(giorno) : {}});
}
/* i due campi da salvare: vuoti se non hai detto niente */
function dolMattinoCampi(){
  var m=DOLED.m||{}; if(!DOLTOC.m) return {dolm:null, dolmz:""};
  return {dolm:dolMax(m), dolmz:dolStr(m, true)};
}
function dolTocca(pref, z){ DOLTOC[pref]=true; var m=DOLED[pref]=DOLED[pref]||{}; if(m[z]!=null) delete m[z]; else m[z]=3; dolAggiorna(pref); }
function dolValore(pref, z, v){ DOLTOC[pref]=true; var m=DOLED[pref]=DOLED[pref]||{}; m[z]=v; dolAggiorna(pref); }
/* «Nessun dolore» risponde anche alle zone aperte: passate */
function dolNessuno(pref){ DOLTOC[pref]=true; DOLED[pref]={}; Object.keys(DOLCHI[pref]||{}).forEach(function(z){ DOLED[pref][z]=0; }); dolAggiorna(pref); }

/* ---------- il flag sull'esercizio ---------- */
function dolEsercizio(i){
  var d=S.draft, e=d && d.ex[i]; if(!e) return;
  sheet('<div class="eyebrow amb">Durante · '+esc(e.n)+'</div><h2 class="my4-8">Dove senti dolore?</h2>'+
    '<div class="sm mut">Resta segnato su questo esercizio e finisce nella chiusura della seduta.</div>'+
    dolEditor("e", e.dol||{}, "Zona e intensità, 0-10")+
    '<button class="btn pri mt16" data-a="dolesok" data-i="'+i+'">Salva</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>');
}
function dolEsercizioSalva(i){
  var d=S.draft, e=d && d.ex[i]; if(!e) return;
  e.dol=Object.assign({}, DOLED.e||{});
  var mx=dolMax(e.dol);
  save(); closeSheet(); render();
  if(mx>=DOL_STOP){ suono("tardi"); toast("Sopra 5: ferma la serie. Annotato sull'esercizio"); }
  else if(mx>=DOL_CAMBIA){ suono("tardi"); toast("Da 3: cambia esercizio per questa zona. Annotato"); }
  else toast(mx? "Dolore annotato: "+dolTesto(e.dol) : "Nessun dolore su questo esercizio");
}
/* dalla seduta: il massimo per zona tra gli esercizi */
function dolDaSeduta(d){
  var m={}; (d.ex||[]).forEach(function(e){ Object.keys(e.dol||{}).forEach(function(z){ m[z]=Math.max(m[z]||0, e.dol[z]); }); });
  return m;
}

/* ---------- analisi ---------- */
function dolGiorni(giorni){
  /* per ogni giorno: massimo al mattino e zone */
  return S.ben.filter(function(b){ return dataOk(b.date) && giorniDa(b.date)>=0 && giorniDa(b.date)<giorni; })
    .map(function(b){ var m=dolDi(b,"dolmz","dolm"); return {date:b.date, m:m, max:dolMax(m), compilato:(b.dolmz!=null&&b.dolmz!=="")||(b.dolm!=null&&b.dolm!=="")}; });
}
function dolZoneFrequenti(giorni, soglia){
  var c={};
  dolGiorni(giorni).forEach(function(g){ Object.keys(g.m).forEach(function(z){ if(g.m[z]>=(soglia||1)) c[z]=(c[z]||0)+1; }); });
  S.sess.filter(function(s){ return dataOk(s.date) && giorniDa(s.date)<giorni; }).forEach(function(s){
    var m=dolDi(s,"dolz","dol"); Object.keys(m).forEach(function(z){ if(m[z]>=(soglia||1)) c[z]=(c[z]||0)+1; }); });
  return Object.keys(c).sort(function(a,b){ return c[b]-c[a]; }).map(function(z){ return {z:z, n:c[z]}; });
}
function dolDiagnosi(){
  var out=[];
  S.sess.filter(function(s){ return dataOk(s.date) && giorniDa(s.date)<=14; }).forEach(function(s){
    var m=dolDi(s,"dolz","dol"), dopo=d2s(new Date(s2d(s.date).getTime()+86400000)), mm=dolDi(benOn(dopo),"dolmz","dolm");
    Object.keys(m).forEach(function(z){
      if(m[z]>=DOL_CAMBIA) out.push({k:"segnale", t:"Dolore "+zonaNome(z).toLowerCase()+" "+m[z]+"/10 · "+s.date.slice(0,5),
        m:(m[z]>=DOL_STOP? "Sopra 5" : "Da 3")+" durante la seduta (giorno "+s.day+"). Alla prossima seduta cambia gli esercizi che caricano questa zona e niente salite su quelli finché al mattino non è sotto 3. Se si ripete, al fisioterapista (regola 15)."});
      if(mm[z]!=null && mm[z]>=3 && mm[z]>=m[z]) out.push({k:"segnale", t:zonaNome(z)+" non rientrata · "+dopo.slice(0,5),
        m:"Il mattino dopo la seduta era "+mm[z]+"/10, non meno di durante ("+m[z]+"). Il carico di quel giorno era troppo: la prossima volta tieni i carichi fermi."});
    });
  });
  dolZoneFrequenti(14, 3).filter(function(x){ return x.n>=3; }).forEach(function(x){
    out.push({k:"segnale", t:"Dolore ricorrente: "+zonaNome(x.z).toLowerCase()+" · "+x.n+" volte in 14 giorni",
      m:"Tre o più rilevazioni da 3/10 in su in due settimane. Non è un dato da compensare da solo: portalo al fisioterapista con le date (sono nel foglio)."});
  });
  return out;
}
