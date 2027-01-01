/* ============================================================
   IL SEMAFORO DELLE ZONE (5.24, chiesto l'1/01/2027)
   Prima c'erano due sistemi: il dolore segnato e la zona a riposo, ognuno con le sue domande.
   Ora ogni zona ha un solo stato, che resta finche' non lo cambi:
     libera      si allena come sempre
     attenzione  gli esercizi che la caricano si cambiano; dove non c'e' alternativa restano, senza salite
     ferma       quegli esercizi escono, il resto del corpo continua (motore: js/47-zona-riposo.js)
   Il dolore propone (3-5 attenzione, da 6 ferma, 0-2 libera), tu decidi. Una sola eccezione, per
   prudenza: con un dolore da 6 a cui non hai risposto, oggi quegli esercizi restano fuori.
   Dove sta: S.riposi per «ferma» (serve la storia, per il rientro), S.zone per l'ultima scelta:
     S.zone[z]={st:"lib"|"att"|"fer", d:giorno, k:dolore a cui rispondeva, da:"tu"|"coach"}
   Sinistra e destra valgono uguale per gli esercizi, come nella 5.20.
   ============================================================ */
var ZST={
  lib:{t:"Libera", d:"Si allena come sempre", c:"var(--ok)"},
  att:{t:"Attenzione", d:"Cambia gli esercizi che la caricano", c:"var(--amb)"},
  fer:{t:"Ferma", d:"Li toglie, il resto continua", c:"var(--alert)"}
};
function zonaDec(z){ return (S.zone && S.zone[z]) || null; }
function zonaChiave(p){ return p && p.d? p.d+"|"+p.v+"|"+(p.sed? 1 : 0) : ""; }
/* la scelta d rispondeva gia' a questo dolore, o e' venuta dopo */
function zonaVista(d, p){ return !!(d && p && p.d && (d.k===zonaChiave(p) || ripGiorni(p.d, d.d)>0)); }
function zonaRecente(z){ var d=zonaDec(z); return !!(d && ripGiorni(d.d, today())<14); }
function zonaStato(z){
  if(riposiAttivi().some(function(r){ return r.z===z; })) return "fer";
  var d=zonaDec(z); return d && d.st==="att"? "att" : "lib";
}
/* in attenzione, se la stessa zona non e' gia' ferma */
function zoneAttenzione(){ return Object.keys(S.zone||{}).filter(function(z){ return S.zone[z].st==="att" && !zonaFerma(z); }); }
function zonaAttEs(n){ return zoneAttenzione().filter(function(z){ return esCarica(n, z); })[0] || ""; }

/* ---------- cosa cambia nella seduta ---------- */
function zoneCambia(lista){
  var att=zoneAttenzione(), stop=dolStop(), out=(lista||[]).filter(function(x){ return !stop.some(function(z){ return esCarica(x.n, z, true); }); });
  att.forEach(function(z){
    out=out.map(function(x){
      if(!esCarica(x.n, z)) return x;
      var a=stoAlternativa(x, z);
      /* l'alternativa non deve caricare un'altra zona ferma o in attenzione */
      if(!a || out.some(function(y){ return y.n===a; }) || zonaVieta(a) || zonaAttEs(a)) return Object.assign({}, x, {zona:z});
      return Object.assign(altDef(a), {n:a, s:x.s, da:x.n, zona:z, perZona:true}); }); });
  return out;
}
/* cosa succede alla prossima seduta se la zona passa a st */
function zonaEffetto(z, st){
  var d=ogProssima(weekOf(today())), l=(d && PLAN[d])? eserciziPer(d, luogoOggi()) : [], o={d:d, via:[], cambi:[], restano:[]};
  l.forEach(function(x){
    if(st==="fer"){ if(esCarica(x.n, z, true)) o.via.push(x.n); return; }
    if(st!=="att" || !esCarica(x.n, z)) return;
    var a=stoAlternativa(x, z); if(a && !l.some(function(y){ return y.n===a; }) && !zonaVieta(a)) o.cambi.push([x.n, a]); else o.restano.push(x.n); });
  return o;
}
function zonaEffettoTesto(z, st){
  if(st==="lib") return zonaStato(z)==="fer"? "Si riparte piano da sola: meno serie e carichi più bassi, poi come prima." : "Nessun esercizio cambia.";
  var o=zonaEffetto(z, st), g="Nella prossima seduta"+(o.d? " ("+o.d+")" : "")+" ";
  if(st==="fer") return o.via.length? g+(o.via.length===1? "esce " : "escono ")+o.via.join(", ")+"." : g+"non esce niente.";
  return (o.cambi.length? g+o.cambi.map(function(c){ return c[0]+" diventa "+c[1]; }).join(", ")+"." : "")+
    (o.restano.length? (o.cambi.length? " " : "")+(o.restano.length===1? "Resta " : "Restano ")+o.restano.join(", ")+", senza salite di carico." : "") || g+"non cambia niente.";
}

/* ---------- la scelta ---------- */
function zonaScegli(z, st, da){
  if(!ZST[st] || !ZONE.some(function(x){ return x[0]===z; }) || z==="altro") return false;
  var era=zonaStato(z), p=zonaDolore(z);
  if(st==="fer" && era!=="fer"){
    /* sbloccata oggi per sbaglio: torna tutto com'era, anche le modifiche del coach */
    if(!(mieiRiposi().some(function(r){ return r.z===z && r.via===today(); }) && viaAnnulla(z))) riposoMetti(z, "", da||"tu");
  }
  if(st!=="fer" && zonaFerma(z)) viaLibera(z);
  S.zone=Object.assign({}, S.zone||{}); S.zone[z]={st:st, d:today(), k:zonaChiave(p), da:da||"tu"};
  cfgTocca("zone"); return true;
}
/* l'ultimo dolore detto per la zona: quello ancora aperto, o il numero basso di stamattina */
function zonaDolore(z){
  var a=dolTutte()[z]; if(a) return a;
  var v=dolDi(benOn(today()),"dolmz","dolm")[z];
  return v==null? null : {v:v, d:today(), da:"stamattina"};
}
/* cosa propone il dolore: solo se cambia lo stato e se non hai gia' risposto */
function zoneProposte(){
  var nomi={}, zz=stoZone(); [zz, dolDi(benOn(today()),"dolmz","dolm")].forEach(function(o){ Object.keys(o).forEach(function(z){ if(z!=="altro") nomi[z]=1; }); });
  return Object.keys(nomi).map(function(z){
    var p=zonaDolore(z)||zz[z], era=zonaStato(z); if(!p) return null;
    var st=p.v>=DOL_STOP? "fer" : p.v>=DOL_CAMBIA? "att" : "lib";
    if(st===era || (era==="fer" && st==="att") || (era!=="fer" && zonaFerma(z)) || zonaVista(zonaDec(z), p)) return null;
    return {z:z, st:st, v:p.v, da:p.da};
  }).filter(Boolean).sort(function(a, b){ return b.v-a.v; });
}

/* ---------- in Oggi ---------- */
function zoneProposteCard(){
  return zoneProposte().map(function(p){
    return '<div class="zprop '+p.st+'"><div class="between"><b>'+esc(zonaNome(p.z))+': propongo '+ZST[p.st].t.toLowerCase()+'</b><span class="xs mut nowrap">'+(p.v==null? '' : p.v+' su 10')+'</span></div>'+
      '<div class="sm mut mt4">Segnata '+esc(p.da)+'. '+esc(zonaEffettoTesto(p.z, p.st))+(p.st==="fer"? ' Per oggi vale già.' : '')+'</div>'+
      '<div class="grid2 mt12"><button class="btn sm w100" data-a="zonasi" data-z="'+p.z+'" data-v="'+p.st+'">Va bene</button><button class="btn sm ghost w100" data-a="zonaapri" data-z="'+p.z+'" data-v="'+p.st+'">Decido io</button></div></div>'; }).join("");
}
/* una riga per zona che non e' libera, e per quelle che stanno rientrando */
function zoneRighe(){
  var riga=function(z, cl, t, s){ return '<button class="zrow" data-a="zonaapri" data-z="'+z+'"><span class="zpal '+cl+'"></span><span class="f1"><b>'+esc(zonaNome(z))+': '+t+'</b><span>'+esc(s)+'</span></span><i>›</i></button>'; };
  var n=function(k, uno, piu){ return k===0? "la prossima seduta non la usa" : k+" "+(k===1? uno : piu); }, h="";
  riposiAttivi().forEach(function(r){ h+=riga(r.z, "fer", "ferma", (r.da==="coach"? "dal coach · " : "")+n(zonaEffetto(r.z, "fer").via.length, "esercizio tolto", "esercizi tolti")); });
  zoneAttenzione().forEach(function(z){ var e=zonaEffetto(z, "att"), k=e.cambi.length;
    h+=riga(z, "att", "attenzione", k? n(k, "esercizio cambiato", "esercizi cambiati") : e.restano.length? "stessi esercizi, senza salite" : n(0)); });
  riposi().forEach(function(r){ var x=ripRientro(r, today()); if(!x || zonaFerma(r.z)) return;
    h+=riga(r.z, "rie", "rientro, settimana "+x.sett+" di "+x.di, "serie al "+Math.round(x.serie*100)+"%, carichi al "+Math.round(x.carico*100)+"%"); });
  return h;
}

/* ---------- la schermata: una zona, un colore ---------- */
var ZON={z:"", st:""};
function zonaApri(z, st){
  if(!z){ var u=riposiAttivi().map(function(r){ return r.z; }).concat(zoneAttenzione()); z=u[0]||""; }
  ZON={z:z, st:st || (z? zonaStato(z) : "")}; zonaSheet();
}
function zonaSheet(){
  var m={}, z=ZON.z; ZONE.forEach(function(x){ var s=zonaStato(x[0]); if(s!=="lib") m[x[0]]=s; }); if(z) m[z]=ZON.st;
  var h='<div class="eyebrow">Come sta il corpo?</div><h2 class="my4-8">'+(z? esc(zonaNome(z)) : 'Tocca una zona')+'</h2>'+
    dolMappaSVG("z", m, {col:function(s){ return ZST[s].c; }, sel:z});
  if(z) h+='<div class="mt12" role="radiogroup" aria-label="Stato di '+esc(zonaNome(z))+'">'+["lib","att","fer"].map(function(s){ var on=ZON.st===s;
      return '<button class="zst" role="radio" aria-checked="'+on+'" data-a="zonast" data-v="'+s+'"><span class="zpal '+s+'"></span><span class="f1"><b>'+ZST[s].t+'</b><span>'+ZST[s].d+'</span></span><em>'+(on? '✓' : '')+'</em></button>'; }).join("")+'</div>'+
    '<div class="sm mut mt12" aria-live="polite">'+esc(zonaEffettoTesto(z, ZON.st))+(ZON.st!=="lib"? ' Resta così finché non la cambi.' : '')+'</div>'+
    '<button class="btn pri mt12" data-a="zonasalva">Salva</button>';
  h+='<details class="altro mt12"'+(z? '' : ' open')+'><summary>Scegli dall\'elenco</summary>'+ZONE_GRUPPI.filter(function(g){ return g[0]; }).map(function(g){
    return '<div class="kar mt8">'+g[0]+'</div><div class="pills fwrap">'+g[1].map(function(k){ return '<button class="pill'+(k===z? " on" : "")+'" data-a="zonaz" data-z="'+k+'">'+esc(zonaNome(k))+'</button>'; }).join("")+'</div>'; }).join("")+'</details>'+
    '<div class="xs mut mt12">Sinistra e destra sono le tue; gli esercizi cambiano per entrambi i lati. Quando riprendere dopo un infortunio lo dice il fisioterapista.</div>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
async function zonaSalva(z, st){
  if(!zonaScegli(z, st, "tu")) return;
  var ok=await save(); closeSheet(); render(); if(SYNC.on()) doPush(false);
  toast(ok? zonaNome(z)+": "+ZST[st].t.toLowerCase() : "NON salvato: apri la rotella ⚙");
}
/* i punti sono piccoli: vale il piu' vicino al dito */
function zonaVicina(svg, ev){
  var b=svg.getBoundingClientRect(), k=230/b.width, x=(ev.clientX-b.left)*k, y=(ev.clientY-b.top)*k, best="", d=18;
  svg.querySelectorAll("circle[data-z]").forEach(function(c){ var q=Math.hypot(+c.getAttribute("cx")-x, +c.getAttribute("cy")-y); if(q<d){ d=q; best=c.getAttribute("data-z"); } });
  return best;
}
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return; var a=el.dataset.a, z=el.dataset.z;
  if(a==="zonaapri") zonaApri(z||"", el.dataset.v||"");
  else if(a==="zonaz") zonaApri(z);
  else if(a==="zonamappa"){ var v=zonaVicina(el, ev); if(v) zonaApri(v); }
  else if(a==="zonast"){ ZON.st=el.dataset.v; zonaSheet(); }
  else if(a==="zonasalva") zonaSalva(ZON.z, ZON.st);
  else if(a==="zonasi") zonaSalva(z, el.dataset.v);
});

/* ---------- foglio, conversione, salite di carico ---------- */
CFG_GRUPPI.zone=function(){ return S.zone||{}; };
(function(){
  var ca=cfgApplica; cfgApplica=function(g, v){
    if(g==="zone"){ if(v && typeof v==="object" && !Array.isArray(v)) S.zone=v; return; }
    var r=ca(g, v); if(g==="riposi") zoneMigra(); return r; };
  var rd=readiness; readiness=function(x){ var o=rd(x); return o && (o.ready || o.serie) && zoneAttenzione().length && zonaAttEs(x.n)? {ready:false, why:"", cap:false} : o; };
  /* Percorsi (Markour): ferme anche le voci su una zona in attenzione */
  var md=mkDoloreOggi; mkDoloreOggi=function(id){
    var u=mkZoneDi(id), out=md(id); zoneAttenzione().forEach(function(z){ if(u.indexOf(zonaBase(z))>=0 && !out.some(function(x){ return x.z===z; })) out.push({z:z, v:0, da:"", t:zonaNome(z).toLowerCase()+" in attenzione"}); });
    return out; };
})();
/* i riposi con una data (5.20-5.23) diventano «ferma» senza data: resta ferma finche' non la cambi */
function zoneMigra(){
  var n=0; S.riposi=mieiRiposi().map(function(r){ if(!r.al || r.fine || !ripAttivo(r, today())) return r; n++; return Object.assign({}, r, {al:""}); });
  return n;
}
