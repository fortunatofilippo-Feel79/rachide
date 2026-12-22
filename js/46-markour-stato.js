/* ============================================================
   MARKOUR E LO STATO DI OGGI (5.19, proposta 63 approvata il 22/12/2026)
   1. Dolore: le zone che gia' contano per la seduta (stoZone, da 3/10) fermano per
      oggi anche gli esercizi Markour che le usano. E' una proposta, non un blocco.
   2. Consigli: ogni voce dice se e' utile adesso, in contrasto con il piano o non
      verificata, con il dato che lo spiega. Le voci e i badge di evidenza non cambiano.
   Le voci di Markour NON entrano nel «Consiglio di oggi» (scelta di Filippo): quello
   legge solo studi, linee guida e regole del piano (js/29-consiglio.js).
   Le zone di ogni esercizio sono una scelta del progetto: Markour non le dichiara.
   ============================================================ */
var MK_ZONE={
  collo:"handstand-verticale handstand-push-up dragon-flag retrazione-mento sit-up-crunch ground-crunch victorian-abs rilascio-trigger-pallina wall-slides rotazioni-pugni-seduto v-push-up pike-spalle-sedia",
  dorsale:"front-lever back-lever one-arm-pull-up pull-up chin-up australian-pull-up hips-pull-anelli swimmer-extension back-extension reverse-plank-lean wall-slides rotazioni-pugni-seduto child-pose-avambracci reverse-tabletop stretching-partner rotazione-toracica-quadrupedia rilascio-trigger-pallina handstand-verticale handstand-push-up pike-spalle-sedia v-push-up apertura-petto-mani-dietro",
  costole:"front-lever back-lever one-arm-pull-up pull-up chin-up swimmer-extension side-plank breakdance-abs dragon-flag sit-up-crunch ground-crunch rotazione-toracica-quadrupedia torsione-supina allungamento-quadrato-lombi stretching-partner child-pose-avambracci",
  lombare:"planche reverse-planche front-lever back-lever l-sit dragon-flag back-extension swimmer-extension hip-hinge-monopodalico hip-thrust-monopodalico squat squat-jump pistol-squat hollow-body plank side-plank tuck-sit-l-sit compressioni leg-raises ground-crunch sit-up-crunch victorian-abs breakdance-abs mountain-climbers bird-dog torsione-supina allungamento-quadrato-lombi mobilita-anche-seduto accosciata-profonda stretching-partner reverse-tabletop child-pose-avambracci handstand-verticale handstand-push-up quadrupedia-estensioni-anca circuito-brucia-grassi corsa-tecnica reverse-plank-lean hips-pull-anelli superman-push-up",
  spalla:"handstand-verticale handstand-push-up planche reverse-planche front-lever back-lever l-sit one-arm-pull-up dragon-flag push-up v-push-up dip superman-push-up pull-up chin-up australian-pull-up hips-pull-anelli swimmer-extension reverse-plank-lean plank side-plank tuck-sit-l-sit breakdance-abs mountain-climbers bird-dog bear-crawl-shoulder-taps quadrupedia quadrupedia-estensioni-anca wall-slides apertura-petto-mani-dietro stretch-petto-porta rotazioni-pugni-seduto child-pose-avambracci reverse-tabletop stretching-partner rotazione-toracica-quadrupedia rilascio-trigger-pallina pike-spalle-sedia curl-sedia-bicipiti circuito-brucia-grassi",
  gomito:"handstand-verticale handstand-push-up planche reverse-planche front-lever back-lever l-sit one-arm-pull-up push-up v-push-up dip superman-push-up pull-up chin-up australian-pull-up hips-pull-anelli reverse-plank-lean plank side-plank tuck-sit-l-sit bear-crawl-shoulder-taps mountain-climbers quadrupedia reverse-tabletop child-pose-avambracci pike-spalle-sedia curl-sedia-bicipiti flessioni-polso-manubrio circuito-brucia-grassi",
  polso:"handstand-verticale handstand-push-up planche reverse-planche front-lever back-lever l-sit one-arm-pull-up push-up v-push-up dip superman-push-up pull-up chin-up australian-pull-up hips-pull-anelli reverse-plank-lean tuck-sit-l-sit breakdance-abs bear-crawl-shoulder-taps mountain-climbers bird-dog quadrupedia quadrupedia-estensioni-anca reverse-tabletop rotazione-toracica-quadrupedia pike-spalle-sedia curl-sedia-bicipiti flessioni-polso-manubrio circuito-brucia-grassi",
  anca:"l-sit dragon-flag squat squat-jump pistol-squat affondo-bulgaro hip-thrust-monopodalico hip-hinge-monopodalico quadrupedia-estensioni-anca one-leg-slider side-plank hollow-body tuck-sit-l-sit compressioni leg-raises mountain-climbers bird-dog bear-crawl-shoulder-taps quadrupedia sit-up-crunch side-lying-leg-lifts test-bacino-rigido stretching-partner torsione-supina piriforme-sedia mobilita-anche-seduto accosciata-profonda child-pose-avambracci reverse-tabletop corsa-tecnica circuito-brucia-grassi",
  ginocchio:"squat squat-jump pistol-squat affondo-bulgaro hip-thrust-monopodalico quadrupedia-estensioni-anca one-leg-slider mountain-climbers bear-crawl-shoulder-taps quadrupedia bird-dog calf-raise-ginocchia-piegate piriforme-sedia accosciata-profonda child-pose-avambracci reverse-tabletop rotazione-toracica-quadrupedia corsa-tecnica circuito-brucia-grassi",
  caviglia:"squat squat-jump pistol-squat affondo-bulgaro one-leg-slider calf-raise-ginocchia-piegate toe-raise-muro mountain-climbers bear-crawl-shoulder-taps quadrupedia accosciata-profonda corsa-tecnica circuito-brucia-grassi"
};
/* la mobilita' generale tocca tutto: si salta solo il gesto che fa male, non l'esercizio */
var MK_ZONE_LIBERI=["mobilita-riscaldamento"];
function mkZoneDi(id){ return Object.keys(MK_ZONE).filter(function(z){ return (" "+MK_ZONE[z]+" ").indexOf(" "+id+" ")>=0; }); }
/* le zone segnalate oggi che questo esercizio usa: destra e sinistra valgono uguale */
function mkDoloreOggi(id){
  var z=(typeof stoZone==="function")? stoZone() : {}, usa=mkZoneDi(id);
  return Object.keys(z).filter(function(k){ return usa.indexOf(k.replace(/_(sx|dx)$/, ""))>=0; })
    .map(function(k){ return {z:k, v:z[k].v, da:z[k].da, t:zonaNome(k).toLowerCase()+" "+z[k].v+"/10 ("+z[k].da+")"}; });
}
/* senza la libreria Markour (42-markour.js) qui non c'e' niente da collegare */
var mkRegoleOggiPrima=typeof mkRegoleOggi==="function"? mkRegoleOggi : null;
if(mkRegoleOggiPrima) mkRegoleOggi=function(id){
  var r=mkRegoleOggiPrima(id), d=mkEx(id)? mkDoloreOggi(id) : [];
  if(!d.length) return r;
  return {ok:false, motivi:[{k:"dolore", t:"dolore "+d.map(function(x){ return x.t; }).join(", ")+" (regola 15)"}].concat(r.motivi)};
};
/* le voci di un blocco ferme per dolore; se lo sono tutte, il blocco oggi si salta */
function mkFermiDolore(k){ return mkBlocco(k).voci.filter(mkVoceAttiva).filter(function(v){ return mkDoloreOggi(v.id).length; }); }
function mkBloccoFermo(k){
  var v=mkBlocco(k).voci.filter(mkVoceAttiva), f=mkFermiDolore(k);
  return v.length && f.length===v.length? mkDoloreOggi(f[0].id)[0].t : "";
}

/* ---------- i consigli letti sui tuoi dati ---------- */
/* .mkio = numeri tuoi o dell'app, mai di Markour: nelle voci non se ne aggiungono (test 10) */
var MK_CONS_ET={utile:["utile per te adesso","c-ok"], contro:["in contrasto con il tuo piano","c-att"], nv:["non verificato","mut"]};
/* una regola per voce, riconosciuta dalle prime parole; senza regola o senza dato: non verificato */
var MK_CONS_REGOLE=[
  [/^Verdure prima/, function(d){ var p=d.v.pendenza, c=pesoCorridoio(); if(!p || p.v==null) return null;
    var t="il peso va a "+(p.v>0? "+":"")+p.v+" g a settimana, il corridoio è "+c[0]+"-"+c[1];
    return p.v>c[1]? ["utile", t+": saziarti prima aiuta"] : p.v<c[0]? ["contro", t+": adesso non ti serve mangiare meno"] : null; }],
  [/^Perdita di grasso/, function(d){ return ["contro", "il tuo piano ha "+aerobTarget(d.w)+"′ di camminata svelta a settimana (regola 76) e un corridoio di peso: niente digiuno prima della seduta"]; }],
  [/^Feste/, function(d){ return d.brucia? ["contro", d.brucia+": i pasti grandi lo peggiorano"] : null; }],
  [/^Alcol/, function(d){ return ["contro", (d.alcol? "alcol segnato "+d.alcol+(d.alcol===1? " volta" : " volte")+" negli ultimi 7 giorni; " : "")+"nel tuo piano abbassa l'HRV della notte e peggiora il bruciore"]; }],
  [/^Nuoto dopo mangiato/, function(){ return ["contro", "nel tuo piano l'attività svelta aspetta almeno 1 ora da un pasto pieno (regola 76)"]; }],
  [/^Cuscino tra spalla/, function(d){ return d.collo? ["utile", "zona segnalata: "+d.collo+". Se il dolore torna di notte, medico"] : null; }],
  [/^Telefono a letto/, function(d){ var s=d.v.sonno7, m=[]; if(s && s.v!=null && s.stato!=="ok") m.push("dormi in media "+s.txt); if(d.brucia) m.push(d.brucia);
    return m.length? ["utile", m.join(" e ")] : null; }]
];
function mkConsDati(){
  var v=kpiValori(), r=v.reflusso7, z=stoZone(), al=0;
  for(var i=0;i<7;i++){ var b=benOn(stoGiorno(i)); if(b && b.alc) al++; }
  var c=Object.keys(z).filter(function(k){ return /^(collo|spalla)/.test(k); })[0];
  return {v:v, w:weekOf(today()), alcol:al, brucia:(r && r.v!=null && r.stato!=="ok")? "bruciore medio "+r.txt+" su 3" : "", collo:c? zonaNome(c).toLowerCase()+" "+z[c].v+"/10" : ""};
}
function mkConsStato(v, d){
  var t=v.t.replace(/\*\*/g, ""), g=MK_CONS_REGOLE.filter(function(x){ return x[0].test(t); })[0], r=g && g[1](d);
  return r? {k:r[0], perche:r[1]} : {k:"nv", perche:""};
}
mkConsigli=function(){
  var C=MARKOUR_CONSIGLI, d=mkConsDati(), ord=["utile","contro","nv"];
  var L=C.voci.map(function(v){ return {v:v, s:mkConsStato(v, d)}; }), n=function(k){ return L.filter(function(x){ return x.s.k===k; }).length; };
  var tit={utile:"Utili per te adesso", contro:"In contrasto con il tuo piano", nv:"Non verificati"};
  var h='<div class="ogp mkio">'+n("utile")+' utili adesso · '+n("contro")+' in contrasto · '+n("nv")+' non verificati</div>'+
    '<div class="xs mut mt4">Sono affermazioni o abitudini di Markour, non linee guida. L\'app le confronta con i tuoi dati di oggi: «utile» vuol dire che riguarda qualcosa da migliorare adesso, non che sia dimostrato. Non entrano nel Consiglio di oggi.</div>';
  ord.forEach(function(k){
    var q=L.filter(function(x){ return x.s.k===k; }); if(!q.length) return;
    h+='<div class="eyebrow mt16 '+MK_CONS_ET[k][1]+'">'+tit[k]+'</div><div class="card">'+q.map(function(x){
      return '<div class="mkcons" data-mkc="'+k+'"><div class="sm">'+mkMd(x.v.t)+'</div>'+(x.s.perche? '<div class="xs mt4 mkio '+MK_CONS_ET[k][1]+'">Perché: '+esc(x.s.perche)+'.</div>' : '')+
        '<div class="mt4">'+mkBadgeEv(x.v.tipo)+' <span class="mkev r">'+esc(x.v.ev)+'</span></div></div>'; }).join("")+'</div>';
  });
  if(C.limite) h+='<div class="flag info">•<div>'+mkMd(C.limite)+'</div></div>';
  return h+'<div class="xs mut mt8">Fonte: '+esc(MARKOUR_FONTE.metodo)+'. Il confronto con i tuoi dati è una scelta del progetto.</div><div class="sesfondo"></div>';
};
