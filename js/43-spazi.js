/* ============================================================
   SPAZI DELLA SETTIMANA (5.16)
   Richiesta del 22/12/2026: camminate ed esercizi fuori dalle
   sedute si propongono solo dove c'e' posto, seguendo il piano com'e'
   adesso, anche dopo che lo ha cambiato durante la settimana.

   Prima della 5.16 le camminate andavano nei giorni senza forza anche se
   erano segnati «occupato», e la routine gobba compariva dopo A, C e D
   qualunque fosse la durata della seduta.

   Lo spazio di un giorno = il tempo segnato in «Adatta la settimana» (o nella
   chiusura) meno la seduta: quella fatta coi minuti veri, quella prevista
   con la durata stimata sui tuoi recuperi. Un giorno occupato vale zero.
   Non si salva niente di calcolato: giorni, luogo, minuti e sedute si leggono
   ogni volta, quindi cambia da solo quando cambi la settimana.
   Le tue scelte (S.spazi) vincono sempre, anche in un giorno occupato:
     S.spazi = {settimana:{data:{cam:minuti|0, gob:1|0}}}   0 = non quel giorno
   L'app non legge il calendario: sa solo i giorni e i minuti che le dai.

   Scelte del progetto: 15′ il minimo per una camminata (AEROB.minCam: per
   l'OMS 2020 conta ogni durata), 45′ il massimo, 15′ stimati per la routine
   gobba, al massimo 3 volte a settimana e mai dopo una seduta oltre 75′.
   ============================================================ */
var SP_CAM_MAX=45, SP_GOB_MIN=15, SP_GOB_VOLTE=3, SP_GOB_SEDUTA=75;

function spScelte(w, data){ return ((S.spazi||{})[w]||{})[data] || {}; }
function spScegli(data, k, v){
  var w=weekOf(data); S.spazi=S.spazi||{}; S.spazi[w]=S.spazi[w]||{};
  var o=S.spazi[w][data]=Object.assign({}, S.spazi[w][data]||{});
  if(v==null) delete o[k]; else o[k]=v;
  if(!Object.keys(o).length) delete S.spazi[w][data];
  Object.keys(S.spazi).forEach(function(x){ if(+x<w-4) delete S.spazi[x]; });
  cfgTocca("settimane");
}
/* recupero basso, malanno o dolore forte: oggi niente di svelto. I giorni di fila e il carico
   alto riguardano i pesi: non fermano una camminata */
function spPrudente(){
  var st=statoOggi(); if(st.lvl>=2) return true;
  return (st.segnali||[]).some(function(x){ return x.lvl>=1 && ["recupero","malanno","notte"].indexOf(x.k)>=0; });
}
/* le sedute che restano, quelle del piano o quelle che l'app proporrebbe */
function spSedute(w, o){
  if(o && o.sedute) return o.sedute;
  if(pianoSett(w)) return seduteDelPiano(w).filter(function(e){ return e.stato==="oggi" || e.stato==="futura"; });
  return (typeof aerobProposte==="function")? aerobProposte(w) : [];
}
/* lo spazio di un giorno: {min, T, posto, seduta, fatta, testo} */
function spGiorno(w, data, o){
  o=o||{};
  var posto=(o.dispo||{})[data] || dispoGiorno(w, data), T=+((o.tempo||{})[data]) || tempoGiorno(w, data);
  var fatte=S.sess.filter(function(s){ return s.date===data && !isRest(s); }), oggi=data===today();
  var r={data:data, T:T, posto:posto, seduta:null, fatta:false, min:0, testo:""};
  var cam=(typeof aerobMin==="function")? aerobMin(data) : 0;
  if(fatte.length){
    var m=fatte.reduce(function(a, s){ return a+(+s.min||0); }, 0);
    r.fatta=true; r.sedMin=m; r.min=T-m-cam;
    r.testo=fatte.map(function(s){ return s.day; }).join(" e ")+" fatta in "+m+"′ su "+T+"′";
  } else if(posto==="no"){ r.testo="occupato"; r.min=0; }
  else {
    var e=spSedute(w, o).filter(function(x){ return x.data===data && !sedutaCoperta(w, x.d); })[0];
    if(e){ r.seduta=e; r.sedMin=Math.round(minutiSeduta(listaSeduta(e))); r.min=T-r.sedMin-cam; r.testo="seduta "+e.d+", "+r.sedMin+"′ su "+T+"′"; }
    else { r.min=T-cam; r.testo="libero "+T+"′"; }
  }
  /* oggi: a sera tardi il tempo segnato non c'e' piu' (2 ore prima di dormire, come consOraSvelta) */
  if(oggi && oraMin()>consLetto()-120-AEROB.minCam && r.min>0){ r.min=0; r.testo+=" · ormai è tardi"; }
  r.min=Math.max(0, Math.round(r.min));
  return r;
}
function spGiorni(w, o){ return dateSettimana(w).filter(function(d){ return giorniFa(d)<=0; }).map(function(d){ return spGiorno(w, d, o); }); }
function sp5(v){ return Math.floor(v/5)*5; }

/* le camminate negli spazi: prima quelle scelte da te, poi i giorni senza forza, poi quelli dopo
   una seduta senza gambe. Torna {cam:[{data,min,scelta}], fuori: minuti senza posto} */
function spCammina(w, resto, n, forza, o){
  var rango=function(d){ return forza[d]==null? 0 : forza[d]? 2 : 1; }, out=[], prud=spPrudente();
  var gg=spGiorni(w, o).filter(function(g){ return !(aerobMin(g.data)>0); });
  gg.forEach(function(g){ var c=spScelte(w, g.data).cam; if(c>0){ out.push({data:g.data, min:+c, scelta:true, lib:Math.max(+c, g.min), rango:rango(g.data)}); resto-=+c; } });
  var parte=Math.max(AEROB.minCam, Math.ceil(Math.max(0, resto)/Math.max(1, n-out.length)/5)*5);
  var liberi=gg.filter(function(g){ return spScelte(w, g.data).cam==null && sp5(g.min)>=AEROB.minCam && !(g.data===today() && prud); });
  liberi.sort(function(a, b){ return (rango(a.data)-rango(b.data)) || ((sp5(b.min)>=parte)-(sp5(a.min)>=parte)) || (s2d(a.data)-s2d(b.data)); });
  liberi.forEach(function(g){
    if(resto<=0) return;
    var m=Math.min(sp5(g.min), parte, Math.max(AEROB.minCam, Math.ceil(resto/5)*5), SP_CAM_MAX);
    out.push({data:g.data, min:m, scelta:false, lib:g.min, rango:rango(g.data)}); resto-=m;
  });
  /* quello che manca allunga le camminate dove c'e' ancora posto */
  out.forEach(function(c){ if(resto<=0 || c.scelta) return; var su=Math.min(sp5(c.lib), SP_CAM_MAX)-c.min; if(su>0){ su=Math.min(su, Math.ceil(resto/5)*5); c.min+=su; resto-=su; } });
  out.sort(function(a, b){ return s2d(a.data)-s2d(b.data); });
  return {cam:out, fuori:Math.max(0, resto)};
}
/* i giorni della routine gobba: facoltativa, solo se dopo seduta e camminata resta il tempo */
function spGobba(w, o){
  if(typeof mkBloccoSettimana!=="function") return [];
  var cam={}, prud=statoOggi().lvl>=1;
  aerobPiano(w, o && o.sedute, o).cam.forEach(function(c){ cam[c.data]=c.min; });
  var n=SP_GOB_VOLTE-mkBloccoSettimana("gobba", w), out=[];
  var gg=spGiorni(w, o).filter(function(g){ return !mkBloccoGiorno("gobba", g.data).completo; });
  gg.forEach(function(g){ if(spScelte(w, g.data).gob===1) out.push(g.data); });
  gg.forEach(function(g){
    if(out.length>=n || out.indexOf(g.data)>=0 || spScelte(w, g.data).gob===0) return;
    if(g.data===today() && prud) return;
    if((g.sedMin||0)>SP_GOB_SEDUTA || g.min-(cam[g.data]||0)<SP_GOB_MIN) return;
    out.push(g.data);
  });
  return out.sort(function(a, b){ return s2d(a)-s2d(b); });
}
function spGobbaOggi(){ var g=mkBloccoGiorno("gobba", today()); return g.fatti>0 || spGobba(weekOf(today())).indexOf(today())>=0; }

/* l'ora proposta: lontana dalla seduta di quel giorno e dalla notte */
function spOra(data, sed){
  if(data===today()) return consOraSvelta();
  var so=sed && sed.ora? hm(sed.ora) : null, lim=consLetto()-120;
  var c=[13*60+30, 18*60, 7*60].filter(function(t){ return t<=lim && (so==null || Math.abs(t-so)>=120); });
  return c.length? consHm(c[0]) : null;
}
function spGG(d){ return GG_NOME[ggDi(d)].toLowerCase()+" "+(+d.slice(0, 2)); }

/* ---------- la riga in Oggi e nel Piano ---------- */
function spRiga(w){
  w=w||weekOf(today());
  var p=aerobPiano(w); if(p.fatti>=p.t) return '<div class="xs mt8 c-ok">Camminate: '+p.fatti+' di '+p.t+'′, fatte ✓</div>';
  var pr=p.cam.filter(function(c){ return c.data!==today(); });
  return '<div class="xs mt8"><b>Camminate · '+p.fatti+' di '+p.t+'′.</b> '+
    (pr.length? 'Ci stanno: '+esc(pr.map(function(c){ return spGG(c.data)+' '+c.min+'′'; }).join(", "))+'. ' : p.oggi? '' : 'Nei giorni che restano non c\'è uno spazio. ')+
    (p.fuori>0? '<span class="c-att">'+p.fuori+'′ non trovano posto.</span> ' : '')+
    '<button class="lnk" data-a="spazi">Spazi della settimana</button></div>';
}

/* ---------- la scheda «Spazi della settimana» ---------- */
var SP={ora:0};
function spAdesso(T){
  var w=weekOf(today()), out=[], p=aerobPiano(w), prud=spPrudente(), mal=malOggi();
  if(mal==="corpo") return '<div class="flag stop mt8">✕<div>Hai segnato febbre o malessere: oggi riposo.</div></div>';
  var m=jollyManca(w), fatta=S.sess.some(function(s){ return s.date===today() && !isRest(s); }), e=consSeduta();
  if(e && !fatta) out.push('<div class="mkvoce"><div class="f1"><b class="sm">Seduta '+esc(e.d)+'</b><div class="xs mut">è quella di oggi: si adatta al tempo che hai</div></div><button class="pill" data-a="jolly" data-v="piano">Apri</button></div>');
  if(!(aerobMin(today())>0)) out.push('<div class="mkvoce"><div class="f1"><b class="sm">'+(prud? 'Camminata tranquilla' : 'Camminata svelta')+' · '+Math.min(T, SP_CAM_MAX)+'′</b><div class="xs mut">'+(prud? 'il recupero è basso: passo lento, non conta come svelta' : p.resto+'′ mancano al bersaglio · almeno 1 h dopo un pasto pieno')+'</div></div>'+
    (prud? '' : '<button class="pill" data-a="spora" data-v="cam">Mettila oggi</button>')+'</div>');
  if(m.length && !(e && !fatta) && !mal) out.push('<div class="mkvoce"><div class="f1"><b class="sm">Seduta jolly</b><div class="xs mut">indietro: '+esc(m.map(function(x){ return x.g.toLowerCase(); }).join(", "))+'</div></div><button class="pill" data-a="jolly">Apri</button></div>');
  if(T>=SP_GOB_MIN && statoOggi().lvl===0 && !mkBloccoGiorno("gobba", today()).completo) out.push('<div class="mkvoce"><div class="f1"><b class="sm">Routine gobba · circa '+SP_GOB_MIN+'′</b><div class="xs mut">facoltativa</div></div><button class="pill" data-a="spora" data-v="gob">Mettila oggi</button></div>');
  return '<div class="card mt8">'+(out.join("") || '<div class="sm mut">Oggi hai già fatto quello che serviva: riposa.</div>')+'</div>';
}
function spSheet(){
  var w=weekOf(today()), p=aerobPiano(w), gob=spGobba(w), cam={}; p.cam.forEach(function(c){ cam[c.data]=c; });
  var h='<div class="eyebrow glow">Spazi della settimana '+w+'</div><h2 class="my4-8">Dove ci sta il resto</h2>'+
    '<div class="sm mut">Il tempo che hai segnato meno le sedute. Se cambi la settimana, si ricalcola da solo.</div>'+
    '<div class="eyebrow mt12">Ho tempo adesso</div><div class="seg mt4 c4">'+[15,30,45,60].map(function(t){ return '<button class="'+(SP.ora===t?"on":"")+'" data-a="spt" data-v="'+t+'"><b>'+t+'′</b></button>'; }).join("")+'</div>'+
    (SP.ora? spAdesso(SP.ora) : '')+
    '<div class="eyebrow mt16">I giorni che restano</div><div class="card mt4">';
  spGiorni(w).forEach(function(g){
    var c=cam[g.data], go=gob.indexOf(g.data)>=0, fatta=aerobMin(g.data);
    h+='<div class="spg"><div class="between"><b class="sm">'+GG_NOME[ggDi(g.data)]+' '+(+g.data.slice(0, 2))+(g.data===today()? ' · oggi' : '')+'</b><span class="xs mut ta-r">'+esc(g.testo)+'</span></div>'+
      '<div class="pills mt4">'+(fatta? '<span class="pill on">✓ camminata '+fatta+'′</span>' :
        '<button class="pill'+(c? " on" : "")+'" data-a="spcam" data-date="'+g.data+'" aria-pressed="'+!!c+'">'+(c? '✓ cammino '+c.min+'′' : '+ camminata')+'</button>')+
      '<button class="pill'+(go? " on" : "")+'" data-a="spgob" data-date="'+g.data+'" aria-pressed="'+go+'">'+(go? '✓ routine gobba' : '+ routine gobba')+'</button></div></div>';
  });
  h+='</div>';
  if(p.fuori>0) h+='<div class="flag disc mt8">▲<div><b>'+p.fuori+'′ di camminata non trovano posto.</b> Tocca «+ camminata» in un giorno, anche occupato, oppure dai più tempo a un giorno. Se questa settimana non ci sta, va bene così: il bersaglio non sale e si riparte lunedì.</div></div>';
  else if(p.resto>0) h+='<div class="xs mt8 c-ok">Così arrivi a '+p.t+'′ di camminata.</div>';
  h+='<div class="xs mut mt8">Tocca per aggiungere o togliere: la tua scelta vince sulla proposta. L\'app non vede il tuo calendario, solo i giorni e i minuti che le dai.</div>'+
    (Object.keys((S.spazi||{})[w]||{}).length? '<button class="btn mt12" data-a="spreset">Torna alla proposta dell\'app</button>' : '')+
    '<button class="btn mt8" data-a="piano">Cambia giorni e tempo</button>'+
    '<button class="btn mt8" data-a="spics">Metti le camminate a calendario</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
/* le camminate come eventi: ora proposta, da spostare liberamente */
function spEventi(w, o){
  var url=(location.origin+location.pathname).replace(/index\.html$/,""), sed=spSedute(w, o);
  return aerobPiano(w, o && o.sedute, o).cam.map(function(c){
    var ora=spOra(c.data, sed.filter(function(e){ return e.data===c.data; })[0]); if(!ora) return "";
    return ["BEGIN:VEVENT","UID:rachide-cam-"+c.data.replace(/\//g, "")+"@rachide","DTSTAMP:"+icsData(new Date(),"00:00"),"SEQUENCE:"+Math.floor(Date.now()/60000),
      "DTSTART:"+icsData(s2d(c.data), ora),"DURATION:PT"+c.min+"M","TRANSP:TRANSPARENT","SUMMARY:"+icsTesto("Rachide · camminata svelta "+c.min+"′"),
      "DESCRIPTION:"+icsTesto(camTesto(c)+". L'ora è una proposta: spostala dove ti sta meglio, almeno 1 ora dopo un pasto pieno.\n"+url),"URL:"+url,"END:VEVENT"].join("\r\n");
  }).filter(Boolean);
}
function icsCammina(w){ return icsSedute(w, []).replace("END:VCALENDAR", function(){ return spEventi(w).concat(["END:VCALENDAR"]).join("\r\n"); }); }
/* per il coach e per Jarvis, che il calendario lo legge */
function spTestoCoach(w){
  var p=aerobPiano(w), g=spGobba(w);
  return "- spazi della settimana (5.16: tempo segnato meno seduta): "+spGiorni(w).map(function(x){ return ggDi(x.data)+" "+x.min+"′ ("+x.testo+")"; }).join(" · ")+
    " · camminate senza posto "+p.fuori+"′"+(g.length? " · routine gobba, facoltativa: "+g.map(ggDi).join(", ") : "");
}
async function spSalva(){ await save(); render(); spSheet(); if(SYNC.on()) doPush(false); }
document.addEventListener("click", function(ev){
  var el=ev.target.closest && ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a, v=el.dataset.v, d=el.dataset.date, w=weekOf(today());
  if(a==="spazi"){ SP.ora=0; spSheet(); return; }
  if(a==="spt"){ SP.ora=SP.ora===+v? 0 : +v; spSheet(); return; }
  if(a==="spcam"){ spToccaCam(d); spSalva(); return; }
  if(a==="spgob"){ spScegli(d, "gob", spGobba(w).indexOf(d)>=0? 0 : 1); spSalva(); return; }
  if(a==="spora"){ if(v==="cam") spScegli(today(), "cam", Math.min(SP.ora||30, SP_CAM_MAX)); else spScegli(today(), "gob", 1); SP.ora=0; closeSheet(); save(); render(); if(SYNC.on()) doPush(false); toast(v==="cam"? "Camminata messa a oggi" : "Routine messa a oggi"); return; }
  if(a==="spreset"){ if(S.spazi) delete S.spazi[w]; cfgTocca("settimane"); spSalva(); return; }
  if(a==="spics"){ download("rachide-camminate-sett"+w+".ics", icsCammina(w), "text/calendar"); toast("Apri il file: il Calendario ti chiede dove aggiungerlo"); return; }
});
/* tocco sul giorno: se la camminata c'e' la toglie, se no la mette (30′ o lo spazio che c'e') */
function spToccaCam(d){
  var w=weekOf(d), c=aerobPiano(w).cam.some(function(x){ return x.data===d; });
  if(c){ spScegli(d, "cam", 0); return; }
  var g=spGiorno(w, d), m=sp5(g.min); spScegli(d, "cam", m>=AEROB.minCam? Math.min(m, 30) : 30);
}
