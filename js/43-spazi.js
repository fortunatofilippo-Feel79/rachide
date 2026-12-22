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

/* ---------- 5.17 · che cosa dice lo storico ----------
   La proposta guarda anche come vanno di solito i tuoi giorni. Sono abitudini lette nei tuoi
   dati, non cause: servono a scegliere fra due giorni, non a vietarne uno.
   - giorno difficile: nelle ultime 8 settimane, in quel giorno della settimana, almeno il 75%
     delle mattine compilate (minimo 4) aveva un segnale di recupero. Va in fondo alla fila;
   - ultimi 7 giorni con 3 mattine cosi', o meno di 60′ a settimana nelle ultime 4: camminate
     da 30′ al massimo, niente recuperi in blocco;
   - ora: quella in cui ti alleni di solito nei giorni liberi; con una seduta, un'ora dopo il
     tuo pranzo tipico o prima della cena. Sempre a 1 ora da un pasto principale (regola 76).
   Soglie: scelte del progetto. */
var SP_STO_GIORNI=56, SP_STO_MIN=4, SP_STO_QUOTA=0.75, SP_CAM_PIANO=30;
function spStorico(data){
  var g=ggDi(data), n=0, k=0;
  S.ben.forEach(function(b){ if(!dataOk(b.date) || ggDi(b.date)!==g || !mattinaFatta(b)) return; var f=giorniFa(b.date); if(f<1 || f>SP_STO_GIORNI) return;
    n++; if(recovery(b.date).lvl>=1) k++; });
  return {n:n, bassi:k, difficile:n>=SP_STO_MIN && k/n>=SP_STO_QUOTA};
}
function spStoTesto(st){ return st.difficile? "di solito recupero basso, "+st.bassi+" su "+st.n : ""; }
function spCamMax(w){
  var bassi=0, min=0; for(var i=0;i<7;i++) if(recovery(stoGiorno(i)).lvl>=1) bassi++;
  for(var k=1;k<=4;k++) min+=aerobSett(w-k);
  return bassi>=3 || min/4<60? SP_CAM_PIANO : SP_CAM_MAX;
}
function spMediana(v, min){ return v.length>=min? Math.round(mediana(v)) : null; }
function spPasto(k){   /* l'ora tipica dell'ultima voce di un pasto, ultimi 28 giorni */
  return spMediana(S.ben.filter(function(b){ return dataOk(b.date) && giorniFa(b.date)>=1 && giorniFa(b.date)<=28; }).map(function(b){
    var t=(cibDay(b.date)[k]||[]).map(function(x){ return x.t; }).filter(Boolean).sort(); return t.length? hm(t[t.length-1]) : null; }).filter(function(x){ return x!=null; }), 5);
}
function spOraSolita(){ return spMediana(S.sess.filter(function(s){ return !isRest(s) && s.ora && dataOk(s.date) && giorniFa(s.date)<=SP_STO_GIORNI; }).map(function(s){ return hm(s.ora); }), 5); }
/* se manca posto, o ne resta solo in un giorno difficile: i giorni migliori in cui liberare mezz'ora */
function spLibera(w, p){
  if(!(p.fuori>0) && !p.cam.some(function(c){ return !c.scelta && spStorico(c.data).difficile; })) return [];
  var forza=aerobForza(w), scelti=p.cam.map(function(c){ return c.data; });
  var r=function(d){ return forza[d]==null? 0 : forza[d]? 2 : 1; };
  var q=function(d){ var x=spStorico(d); return x.n>=SP_STO_MIN? x.bassi/x.n : 0.5; };
  return dateSettimana(w).filter(function(d){ return giorniFa(d)<0 && scelti.indexOf(d)<0 && spScelte(w, d).cam==null && !(aerobMin(d)>0) && r(d)<2 && !spStorico(d).difficile; })
    .sort(function(a, b){ return (r(a)-r(b)) || (q(a)-q(b)) || (s2d(a)-s2d(b)); }).slice(0, 2);
}

/* le camminate negli spazi: prima quelle scelte da te, poi i giorni senza forza, poi quelli dopo
   una seduta senza gambe. Torna {cam:[{data,min,scelta}], fuori: minuti senza posto} */
function spCammina(w, resto, n, forza, o){
  var rango=function(d){ return forza[d]==null? 0 : forza[d]? 2 : 1; }, out=[], prud=spPrudente(), mx=spCamMax(w), diff={};
  dateSettimana(w).forEach(function(d){ diff[d]=spStorico(d).difficile; });
  /* un giorno difficile viene dopo un giorno con una seduta senza gambe, prima di uno con le gambe */
  var punti=function(d){ return rango(d)+(diff[d]? 1.5 : 0); };
  var gg=spGiorni(w, o).filter(function(g){ return !(aerobMin(g.data)>0); });
  gg.forEach(function(g){ var c=spScelte(w, g.data).cam; if(c>0){ out.push({data:g.data, min:+c, scelta:true, lib:Math.max(+c, g.min), rango:rango(g.data)}); resto-=+c; } });
  var parte=Math.max(AEROB.minCam, Math.ceil(Math.max(0, resto)/Math.max(1, n-out.length)/5)*5);
  var liberi=gg.filter(function(g){ return spScelte(w, g.data).cam==null && sp5(g.min)>=AEROB.minCam && !(g.data===today() && prud); });
  liberi.sort(function(a, b){ return (punti(a.data)-punti(b.data)) || ((sp5(b.min)>=parte)-(sp5(a.min)>=parte)) || (s2d(a.data)-s2d(b.data)); });
  liberi.forEach(function(g){
    if(resto<=0) return;
    var m=Math.min(sp5(g.min), parte, Math.max(AEROB.minCam, Math.ceil(resto/5)*5), mx);
    out.push({data:g.data, min:m, scelta:false, lib:g.min, rango:rango(g.data)}); resto-=m;
  });
  /* quello che manca allunga le camminate dove c'e' ancora posto */
  out.forEach(function(c){ if(resto<=0 || c.scelta) return; var su=Math.min(sp5(c.lib), mx)-c.min; if(su>0){ su=Math.min(su, Math.ceil(resto/5)*5); c.min+=su; resto-=su; } });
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
  gg.slice().sort(function(a, b){ return (spStorico(a.data).difficile-spStorico(b.data).difficile) || (s2d(a.data)-s2d(b.data)); }).forEach(function(g){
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
  var so=sed && sed.ora? hm(sed.ora) : null, lim=consLetto()-120, col=spPasto("col"), pra=spPasto("pra"), cen=spPasto("cen"), sol=spOraSolita();
  if(pra==null) pra=12*60+30; if(cen==null) cen=20*60;
  var arr=function(t){ return Math.ceil(t/15)*15; };
  /* a 1 ora dai pasti principali: dopo averlo finito, e 45′ di cammino prima del successivo */
  var libera=function(t){ return !(col!=null && t>col-30 && t<col+60) && !(t>pra-60 && t<pra+60) && !(t>cen-60 && t<cen+60); };
  var c=(so==null && sol!=null? [arr(sol)] : []).concat([arr(pra+60), arr(cen-75), 18*60, 7*60]).filter(function(t){ return t<=lim && libera(t) && (so==null || Math.abs(t-so)>=120); });
  return c.length? consHm(c[0]) : null;
}
function spQuando(c){ var o=spOra(c.data, spSedute(weekOf(c.data)).filter(function(e){ return e.data===c.data; })[0]); return spGG(c.data)+(o? " verso le "+o : "")+", "+c.min+"′"; }
function spGG(d){ return GG_NOME[ggDi(d)].toLowerCase()+" "+(+d.slice(0, 2)); }

/* ---------- la riga in Oggi e nel Piano ---------- */
function spRiga(w){
  w=w||weekOf(today());
  var p=aerobPiano(w); if(p.fatti>=p.t) return '<div class="xs mt8 c-ok">Camminate: '+p.fatti+' di '+p.t+'′, fatte ✓</div>';
  var pr=p.cam.filter(function(c){ return c.data!==today(); }), li=spLibera(w, p), dif=pr.filter(function(c){ return !c.scelta && spStorico(c.data).difficile; });
  return '<div class="xs mt8"><b>Camminate · '+p.fatti+' di '+p.t+'′.</b> '+
    (pr.length? 'Proposta: '+esc(pr.map(spQuando).join("; "))+'. ' : p.oggi? '' : 'Nei giorni che restano non c\'è uno spazio. ')+
    (p.fuori>0? '<span class="c-att">'+p.fuori+'′ non trovano posto.</span> ' : '')+
    (dif.length? 'Attenzione: '+esc(dif.map(function(c){ return spGG(c.data)+' '+spStoTesto(spStorico(c.data)); }).join("; "))+'. ' : '')+
    (li.length? 'Meglio, se liberi mezz\'ora: <b>'+esc(li.map(spGG).join(" o "))+'</b>. ' : '')+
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
    '<div class="sm mut">La proposta usa il tempo che hai segnato, le sedute e come vanno di solito i tuoi giorni. Se cambi la settimana, si ricalcola da sola.</div>'+
    '<div class="eyebrow mt12">Ho tempo adesso</div><div class="seg mt4 c4">'+[15,30,45,60].map(function(t){ return '<button class="'+(SP.ora===t?"on":"")+'" data-a="spt" data-v="'+t+'"><b>'+t+'′</b></button>'; }).join("")+'</div>'+
    (SP.ora? spAdesso(SP.ora) : '')+
    '<div class="eyebrow mt16">I giorni che restano</div><div class="card mt4">';
  spGiorni(w).forEach(function(g){
    var c=cam[g.data], go=gob.indexOf(g.data)>=0, fatta=aerobMin(g.data);
    var sto=spStoTesto(spStorico(g.data)), ora=c? spOra(g.data, g.seduta) : null;
    h+='<div class="spg"><div class="between"><b class="sm">'+GG_NOME[ggDi(g.data)]+' '+(+g.data.slice(0, 2))+(g.data===today()? ' · oggi' : '')+'</b><span class="xs mut ta-r">'+esc(g.testo)+'</span></div>'+
      (sto || ora? '<div class="xs mut mt4">'+esc([ora? "verso le "+ora : "", sto].filter(Boolean).join(" · "))+'</div>' : '')+
      '<div class="pills mt4">'+(fatta? '<span class="pill on">✓ camminata '+fatta+'′</span>' :
        '<button class="pill'+(c? " on" : "")+'" data-a="spcam" data-date="'+g.data+'" aria-pressed="'+!!c+'">'+(c? '✓ cammino '+c.min+'′' : '+ camminata')+'</button>')+
      '<button class="pill'+(go? " on" : "")+'" data-a="spgob" data-date="'+g.data+'" aria-pressed="'+go+'">'+(go? '✓ routine gobba' : '+ routine gobba')+'</button></div></div>';
  });
  h+='</div>';
  var li=spLibera(w, p);
  if(li.length) h+='<div class="card mt8"><div class="eyebrow glow">I giorni migliori da liberare</div><div class="sm mut mt4">Fra i giorni senza gambe, quelli con meno mattine di recupero basso nello storico. Basta mezz\'ora.</div><div class="pills mt8">'+
    li.map(function(d){ return '<button class="pill" data-a="spcam" data-date="'+d+'">+ '+esc(spGG(d))+' · 30′</button>'; }).join("")+'</div></div>';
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
    (p.cam.length? " · proposte: "+p.cam.map(spQuando).join("; ") : "")+" · camminate senza posto "+p.fuori+"′"+(spLibera(w, p).length? " · giorni migliori da liberare: "+spLibera(w, p).map(spGG).join(", ") : "")+
    " · giorni difficili nello storico: "+(dateSettimana(w).filter(function(d){ return spStorico(d).difficile; }).map(function(d){ var s=spStorico(d); return ggDi(d)+" "+s.bassi+"/"+s.n; }).join(", ")||"nessuno")+(g.length? " · routine gobba, facoltativa: "+g.map(ggDi).join(", ") : "");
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
