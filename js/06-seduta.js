/* ---------- 5 · la seduta un esercizio per schermata ---------- */
function warmCard(d){
  var wl=warmDi(d.day), h="", wm=warmMin(d.day), coach=!!(WARM_X[d.day]||WARM_X["*"]);
  /* una seduta aperta prima di un aggiornamento che cambia il numero delle voci: le spunte seguono la lista nuova */
  if(!Array.isArray(d.warm) || d.warm.length!==wl.length) d.warm=wl.map(function(x, i){ return !!(d.warm && d.warm[i]); });
  var wdone=d.warm.filter(Boolean).length, avv=wl.some(function(x){ return x.n==="Serie di avvicinamento"; }), mk=wl.some(function(x){ return x.mk; });
  h+='<div class="card"><div class="between"><div class="eyebrow '+(wdone===wl.length?"":"amb")+'">Riscaldamento · '+wm+' minuti · '+wdone+"/"+wl.length+'</div>'+
     '<button class="btn sm ghost" data-a="wall">'+(wdone===wl.length?"Azzera":"Tutti")+'</button></div>';
  if(coach) h+='<div class="xs" style="color:var(--glow);margin-top:4px">Riscaldamento scritto dal coach per questa seduta.</div>';
  if(wdone<wl.length){
    h+='<div class="xs mut" style="margin:6px 0 2px">'+(coach? 'Il riscaldamento del coach' : 'Marcia, blocco schiena'+(mk? ', rinforzo di scapole e spalle da Markour' : '')+' e attivazione per gli esercizi di oggi')+(avv? ', con 2 serie di avvicinamento col tuo carico' : '')+'. Se la sessione è corta, taglia un isolamento, non questo.</div>';
    h+='<button class="btn pri" style="margin:10px 0 4px" data-a="wgo">▶ Riscaldamento guidato · '+wm+' minuti a tempo</button>';
  }
  wl.forEach(function(x,i){
    var dd = x.d, fn=x.fig;
    h+='<div class="check '+(d.warm[i]?"on":"")+'"><div class="box" data-a="warm" data-i="'+i+'" style="cursor:pointer" role="checkbox" aria-checked="'+(!!d.warm[i])+'" aria-label="'+esc(x.n)+' fatto">✓</div>'+
       '<div class="t" data-a="warm" data-i="'+i+'" style="flex:1"><div style="font-weight:600;font-size:15px">'+esc(x.n)+'</div>'+
       '<div class="xs mut">'+esc(dd)+'</div>'+(x.mk? '<div class="xs c-act">da Markour · tocca la figura per scheda e fonte</div>' : '')+'</div>'+
       (figHas(fn)||G[fn]? '<button class="wmini" data-a="gwarm" data-i="'+i+'" aria-label="Come si fa: '+esc(x.n)+'">'+figMini(fn)+'</button>' : "")+'</div>';
  });
  return h+'</div>';
}
function exFull(d, i){ var p=PLAN[d.day], e=d.ex[i], def=e.def||p.ex[i]; return e.sets.length>=def.s; }
function pannelloChiusura(d, p){
  var h='<div class="card"><div class="eyebrow">Fine seduta</div><h2 class="my4-8">Riepilogo</h2>';
  d.ex.forEach(function(e,i){
    var def=e.def||p.ex[i], ok=e.sets.length>=def.s, m=meta(e.n), manca=[];
    if(e.sets.length && e.rir==null) manca.push("RIR");
    if(e.sets.length && def.u && !m.sec && !e.duro) manca.push("lato");
    h+='<button class="item" data-a="fgo" data-k="'+(i+1)+'"><div class="badge" style="'+(ok?"color:var(--ok);border-color:rgba(127,176,105,.5)":"")+'">'+(ok?"✓":(i+1))+'</div>'+
       '<div class="t"><b>'+esc(e.n)+'</b><span class="xs mut">'+e.sets.length+'/'+def.s+' serie'+(e.rir!=null?' · RIR '+e.rir:'')+
       (e.duro?' · lato duro '+({S:"sx",D:"dx",U:"uguali"}[e.duro]):'')+
       (manca.length?' · <span class="c-att">manca '+manca.join(" e ")+'</span>':'')+'</span></div><div class="ch">›</div></button>';
  });
  h+='</div>';
  h+='<button class="btn ghost mt4" data-a="exadd0">Aggiungi un esercizio solo per oggi</button>';
  h+='<div style="margin:14px 0 0"><button class="btn pri" data-a="close">Chiudi la sessione</button>'+
     '<button class="btn ghost mt8" data-a="abort">Annulla</button></div>';
  return h;
}

/* ---------- export ---------- */
function tsv(){
  var h=["Settimana","Data","Giorno tipo","Esercizio","Gruppo muscolare","Lato","Banda","Carico (kg)",
    "Rep 1","Rep 2","Rep 3","Rep 4","Serie eseguite","Reps totali","Volume (kg)","RIR","Top range","Note"];
  var rows=S.log.map(function(r){
    var t=r.reps.reduce((a,b)=>a+b,0);
    return [r.w, r.date, r.day, r.ex, meta(r.ex).g,
      r.side==="S"?"Sinistra":r.side==="D"?"Destra":"N/A", r.band||"", caricoMisto(r)? carichiDi(r).join("/") : (r.load||""),
      r.reps[0]||"", r.reps[1]||"", r.reps[2]||"", r.reps[3]||"",
      r.reps.length, t, volumeRiga(r), r.rir==null?"":r.rir, r.top?"Sì":"No", r.note||""].join("\t");
  });
  return [h.join("\t")].concat(rows).join("\n");
}
/* tempo medio fra le serie per tipo di esercizio, in una settimana */
function recSettimana(w){
  var tipi={comp:"composti",compl:"complementari",iso:"isolamento",core:"core"}, acc={}, visti={};
  S.log.forEach(function(r){
    if(r.w!==w || r.rec==null) return;
    var k=r.date+"|"+r.ex; if(visti[k]) return; visti[k]=1;
    var t=meta(r.ex).t; (acc[t]||(acc[t]=[])).push(r.rec);
  });
  var out=Object.keys(tipi).filter(t=>acc[t]).map(function(t){
    var a=acc[t]; return tipi[t]+" "+mmss(a.reduce((x,y)=>x+y,0)/a.length)+" (previsto "+mmss(REST[t])+" + la serie)";
  });
  return out.length? out.join(" · ") : "";
}
/* esercizi in uso (piano o definiti dal coach) che non hanno una figura disegnata per loro */
function figureDaFare(){
  var visti={}, out=[];
  var guarda=function(n){ if(visti[n]) return; visti[n]=1; var f=figuraDi(n);
    if(f.tipo==="nessuna" && !(EX[n] && EX[n].lib)) out.push({n:n}); else if(f.tipo==="simile" && ES_COACH[n]) out.push({n:n, da:f.da}); };
  Object.keys(PLAN||{}).forEach(function(d){ PLAN[d].ex.forEach(function(e){ guarda(e.n); }); });
  Object.keys(ES_COACH).forEach(guarda);
  return out;
}
function briefing(){
  var ws=weeks().slice(-4), L=[];
  L.push("BRIEFING ALLENAMENTO — "+today()+" (settimana "+weekOf(today())+")");
  L.push("");
  if(S.mira) L.push("Obiettivo scelto: "+miraOra().n+", dal "+S.mira.dal+" al "+S.mira.al+". Serie, ripetizioni, pause, calorie e corridoio del peso lo seguono già: le tue modifiche successive valgono di più.", "");
  L.push("KPI ultime 4 settimane");
  L.push("Sett | Sess | Durata | Energia | %top | Tonn. | Asim | Segn.");
  ws.forEach(function(w){ var k=kpi(w);
    L.push(w+" | "+k.n+"/"+k.target+(k.rest?"(+"+k.rest+"R)":"")+" | "+(k.dur||"-")+" | "+(k.en||"-")+" | "+(k.top!==null?k.top+"%":"-")+" | "+k.ton+" | "+k.asim+"% | "+k.sig);
  });
  var lw=ws[ws.length-1], k=kpi(lw);
  L.push("");
  L.push("Serie dure, settimana "+lw+": "+dec(k.sdure)+" (serie con RIR 4+ valgono mezza; "+(k.dure.pct==null?"-":k.dure.pct+"%")+" dure) · carico: pesi "+k.ton_pesi+" kg, bande ~"+k.ton_bande+", corpo libero ~"+k.ton_corpo+" (stime)");
  L.push("Serie per gruppo, settimana "+lw+": "+Object.keys(k.grp).map(g=>g+" "+k.grp[g]).join(" · "));
  L.push("Composti a cedimento, settimana "+lw+": "+k.rir0+" su "+k.rirN+" · lato più duro: "+(duroTxt(k.duro)||"non registrato"));
  var rc=recSettimana(lw);
  if(rc) L.push("Tempo medio fra le serie, settimana "+lw+": "+rc);
  if(typeof fattoriTempo==="function"){ var ft=fattoriTempo(), NT={comp:"multiarticolari", compl:"complementari", iso:"isolamenti", core:"core"};
    L.push("Tempi della seduta (proposta 42): recuperi reali / previsti, ultimi 28 giorni: "+(Object.keys(NT).map(function(t){ return ft[t]? NT[t]+" "+dec(Math.round(ft[t].v*100)/100)+" ("+ft[t].n+")" : NT[t]+" 1 (pochi dati)"; }).join(" · "))+" · "+CAMBIO_DISCHI_S+" s per ogni cambio di dischi. La durata stimata di ogni seduta li usa."); }
  var m=ultimoValido(S.mis);
  if(m) L.push("Misure "+m.date+": peso "+(m.peso||"-")+" · torace "+(m.torace||"-")+" · vita "+(m.vita||"-")+
    ((m.vita&&m.torace)?" · V/T "+(m.vita/m.torace).toFixed(3):""));
  /* stato, proposte e decisioni, esecuzione, fabbisogno, benessere: quello che l'app ha letto mettendo i dati insieme */
  if(typeof stoTestoCoach==="function"){
    L.push("");
    L.push("Stato e proposte dell'app (l'app propone, l'utente autorizza)");
    stoTestoCoach().concat(riposoTestoCoach()).forEach(function(x){ L.push("- "+x); });
    var sporche={}; S.log.forEach(function(r){ if(r.tec>=1 && dataOk(r.date) && giorniDa(r.date)<=14){ var o=sporche[r.ex]||(sporche[r.ex]={n:0, max:0, load:r.load}); if(r.side!=="D") o.n++; if(r.tec>o.max) o.max=r.tec; o.load=r.load; } });
    var ks=Object.keys(sporche);
    L.push("- Esecuzione segnata non pulita, ultimi 14 giorni: "+(ks.length? ks.map(function(n){ return n+" ("+(sporche[n].max>=2?"sporca":"sbavature")+", "+sporche[n].n+" volt"+(sporche[n].n===1?"a":"e")+(sporche[n].load? ", "+sporche[n].load+" kg" : "")+")"; }).join("; ") : "nessuna"));
    L.push("- Dischi di casa: "+dischiCasa()+" kg per manubrio (Box Squat "+2*dischiCasa()+" in tutto). Nessun tetto di carico (21/11).");
    var fq=fabQuadro();
    L.push("- Fabbisogno: "+(fq.formula.ok? "formula "+fq.formula.tdee+" kcal (riposo "+fq.formula.bmr+" × "+dec(fq.formula.pal)+")" : "formula non calcolabile (manca "+fq.formula.manca.join(", ")+")")+
      " · "+(fq.reale.ok? "dai dati "+fq.reale.tdeeLo+"-"+fq.reale.tdeeHi+" kcal ± "+fq.reale.margine+" (stessi 28 giorni: "+fq.reale.n+" giornate complete, "+fq.reale.mangiato+" kcal mangiate, peso "+(fq.reale.pendenza>0?"+":"")+fq.reale.pendenza+" g/sett; forbice fra aumento tutto grasso e metà magro)"+(fq.incoerente? " — NON COERENTE: sotto "+FAB_PAL_MIN+" × riposo, probabile cibo non segnato o acqua; nessuna proposta dalle calorie" : "") : "dai dati non ancora: "+fq.reale.why)+
      " · target "+fq.target.kcal+" kcal ("+fq.target.p+"P "+fq.target.c+"C "+fq.target.g+"G)"+(fq.proposte.length? " · proposta aperta: "+fq.proposte.map(function(x){ return x.t; }).join("; ") : ""));
    var bx=beneIndice();
    L.push("- Benessere: "+(bx.indice==null? "dati insufficienti" : bx.indice+"/100")+" · "+bx.aree.map(function(a){ return a.n+" "+(a.punti==null?"-":a.punti); }).join(" · "));
    beneLetture().slice(0,4).forEach(function(l){ L.push("  · "+l.t+": "+l.m+" ("+l.n+")"); });
  }
  L.push("");
  L.push(frozen()? "Pronti per salire (CARICHI CONGELATI fino a settimana "+S.freeze.until+(S.freeze.note?" — "+S.freeze.note:"")+")" : "Pronti per salire");
  var seen={}, any=false;
  Object.keys(PLAN).forEach(function(d){ PLAN[d].ex.forEach(function(e){
    if(seen[e.n]) return; seen[e.n]=1;
    var r=readiness(e); if(r.ready){ any=true; L.push("- "+e.n+": "+r.why + (frozen()&&!r.cap?" [congelato]":(progressioni().recupero&&!r.cap?" [fermo oggi: recupero basso, proposta autorizzata]":""))); }
  });});
  if(!any) L.push("- nessuno");
  var pgb=progressioni();
  L.push(""); L.push("Progressione scelta dall'app (una alla volta)");
  L.push(pgb.scelta? "- "+pgb.scelta.n+": "+pgb.scelta.why+" — "+pgb.scelta.come : (pgb.recupero? "- nessuna: carichi fermi oggi, recupero basso ("+pgb.recupero.parts.join(" · ")+")" : "- nessuna"));
  if(pgb.coda.length) L.push("- in coda: "+pgb.coda.map(function(x){ return x.n; }).join(", "));
  var hl=[], seenH={};
  Object.keys(PLAN).forEach(function(d){ PLAN[d].ex.forEach(function(e){ if(e.hold && !seenH[e.n]){ seenH[e.n]=1; hl.push("- "+e.n+": "+e.hold); } }); });
  if(hl.length){ L.push(""); L.push("In attesa (decisione presa: non proporre aumenti)"); hl.forEach(function(x){ L.push(x); }); }
  L.push("");
  L.push(briefingPiano());
  if(typeof sedTestoCoach==="function"){ L.push(""); sedTestoCoach().forEach(function(x){ L.push(x); }); }
  if(typeof revTestoCoach==="function"){ L.push(""); revTestoCoach().forEach(function(x){ L.push(x); }); }
  var fig=figureDaFare();
  if(fig.length){ L.push(""); L.push("Esercizi senza figura propria (l'app mostra quella indicata o solo il testo)");
    fig.forEach(function(x){ L.push("- "+x.n+(x.da? ": usa la figura di "+x.da : ": nessuna figura")); }); }
  L.push("");
  L.push("Cruscotto KPI (definizioni e fonti nella scheda App_KPI)");
  var kv=kpiValori();
  KPI.forEach(function(d){ var v=kv[d.id]; L.push("- "+d.id+" · "+d.nome+": "+v.txt+" | bersaglio "+d.bersaglio+" | "+({ok:"ok",att:"attenzione",ko:"FUORI",na:"dati insufficienti"}[v.stato])); });
  L.push("");
  L.push("Diagnosi automatica");
  var dg=diagnose();
  if(!dg.length) L.push("- nulla da segnalare");
  dg.forEach(d=>L.push("- ["+d.k+"] "+d.t+": "+d.m));
  var notes=S.log.filter(r=>r.note && ws.indexOf(r.w)>=0).slice(-12);
  if(notes.length){ L.push(""); L.push("Note libere recenti"); notes.forEach(n=>L.push("- "+n.date+" "+n.ex+": "+n.note)); }
  var sl2=weightSlope();
  L.push("");
  L.push("Spinta (modulo peso)");
  if(sl2.ok) L.push("- pendenza "+(sl2.g>0?"+":"")+sl2.g+" g/sett ("+sl2.stato+" il corridoio "+corT(pesoCorridoio())+
    ") su "+sl2.n+" pesate in "+sl2.days+" giorni"+(sl2.skipped?", "+sl2.skipped+" rientro escluso":"")+
    (sl2.noisy?" — ATTENZIONE: include i rientri da trasferta, dato indicativo":""));
  else L.push("- non calcolabile: "+(sl2.why||"dati insufficienti"));
  var slb2=weightSlopeBreve(), trd2=pesoTendenza();
  if(slb2.ok) L.push("- segnale precoce, ultimi 14 giorni: "+(slb2.g>0?"+":"")+slb2.g+" g/sett (più rumoroso: un fine settimana lo sposta)");
  if(trd2.length) L.push("- peso di tendenza (regressione locale su ±10 giorni, senza ritardo): "+trd2[trd2.length-1].kg+" kg");
  var wb2=S.ben.filter(function(x){ return x.passi||x.ipo; }).slice(-1)[0];
  if(wb2) L.push("- ultimo riepilogo settimanale: passi "+(wb2.passi||"-")+"/giorno, ipopnea "+(wb2.ipo==null?"-":wb2.ipo)+"/h ("+wb2.date+")");
  var cw=cibWeek(), ctg=cibTarget();
  L.push("- cibo, target "+ctg.kcal+" kcal"+(ctg.off?" (ricalibrato di "+(ctg.off>0?"+":"")+ctg.off+")":""));
  if(cw && cw.n) L.push("- cibo, media degli ultimi 7 giorni "+(cw.oggi?"con oggi":"fino a ieri")+": "+cw.kcal+" kcal \u00b7 "+b1(cw.p)+"P / "+b1(ctg.p/BLK.p)+" \u00b7 "+
    b1(cw.c)+"C / "+b1(ctg.c/BLK.c)+" \u00b7 "+b1(cw.g)+"G / "+b1(ctg.g/BLK.g)+" (su "+cw.n+" giornate complete"+(cw.incomplete? ", "+cw.incomplete+" incomplete escluse" : "")+")");
  else if(cw) L.push("- cibo: nessuna giornata completa negli ultimi 7 giorni"+(cw.incomplete? " ("+cw.incomplete+" incomplete)" : ""));
  else L.push("- cibo: nessuna giornata registrata nell'ultima settimana");
  var pend=cibDaStimare(14);
  if(pend.length){
    L.push("");
    L.push("Da convertire in blocchi (descritte a parole)");
    pend.forEach(function(x){ L.push("- "+x.date+" \u00b7 "+x.m+": "+x.n); });
  }
  var stk2=streak();
  var sw2=statoSettimana(weekOf(today()));
  L.push("- catena: "+stk2.n+" settimane consecutive"+(stk2.tenute? " ("+stk2.tenute+" in mantenimento, "+stk2.tenuteFila+" di fila in testa)" : ", tutte piene")+(stk2.curOpen?" · quella in corso e' ancora aperta":"")+
    (stk2.avviso? " · ATTENZIONE: "+stk2.tenuteFila+" settimane di mantenimento di fila, il mantenimento a lungo diventa regressione" : ""));
  L.push("- settimana in corso: "+STATO_SETT[sw2.stato].t+" · "+sw2.real+" sedute"+(sw2.piano? " · piano "+sw2.piano+" sedute, "+sw2.aperte+" da fare, "+sw2.saltate+" saltate" : " · nessun piano")+(sw2.sotto.length? " · gruppi sotto il minimo: "+sw2.sotto.join(", ") : "")+(sw2.sottoMant.length? " · sotto il mantenimento: "+sw2.sottoMant.join(", ") : "")+
    " (regola 7: piena = tutti i gruppi al minimo di serie dure, con qualsiasi numero di sedute; mantenimento = ogni gruppo almeno un terzo del minimo; sotto = un gruppo sotto il terzo)");
  var ml2=mobLast();
  L.push("");
  L.push("Mobilita'");
  if(ml2){
    MOB.forEach(function(t){
      if(t.bi){ var d=mobAsym(ml2,t.k);
        L.push("- "+t.n+" ("+t.u+"): sx "+(ml2[t.k+"_s"]==null?"-":ml2[t.k+"_s"])+" | dx "+(ml2[t.k+"_d"]==null?"-":ml2[t.k+"_d"])+
               (d===null?"":" | delta "+(d>0?"+":"")+d)); }
      else L.push("- "+t.n+" ("+t.u+"): "+(ml2[t.k]==null?"-":ml2[t.k]));
    });
    L.push("  rilevazione del "+ml2.date+(mobDue()?" — SCADUTA":""));
  } else L.push("- nessuna rilevazione ancora");
  var bn=S.ben.filter(b=>reflDi(b)!=null||b.hrv||b.peso||b.stress!==null).slice(-7);
  if(bn.length){ L.push(""); L.push("Benessere ultimi giorni");
    var hr=hrvRiferimento(), hc=hrvCaloLento();
    L.push("- misura HRV/FC dal "+CAMBIO_MISURA+" | riferimento HRV "+(hr? hr.v+" su "+hr.n+" notti"+(hr.provv?" (provvisorio)":"") : "non ancora (servono "+RIF_MIN+" notti)")+
      (hc? " | media 14 giorni "+hc.m14+" ("+(hc.scarto>0?"+":"")+hc.scarto+"%)"+(hc.calo?" >> calo lento":"") : ""));
    if(typeof consTestoCoach==="function") L.push(consTestoCoach());
    var svs=sveltaSettimana(); L.push("- Camminata svelta 30' (regola 76): "+(svs.segnate? svs.fatte+" negli ultimi 7 giorni, su "+svs.segnate+" sere segnate" : "non ancora segnata"));
    var hcs=hcStato(); L.push("- "+(hcs? hcTesto(hcs) : "HybridCharge: norma non ancora calcolabile (servono 14 mattine)")+" | solo lettura, non entra nello stato di oggi");
    bn.forEach(function(b){
      var rc=recovery(b.date);
      L.push("- "+b.date+": peso "+(b.peso||"-")+" | HRV "+(b.hrv||"-")+" | FC rip "+(b.rhr||"-")+
        " | HC "+(b.hc==null||b.hc===""? (b.read? "- (readiness "+b.read+")" : "-") : b.hc)+" | sonno "+(b.sonno? sonnoTxt(b.sonno) : "-")+" | stress "+(b.stress==null?"-":b.stress)+
        " | mente "+(b.mente==null?"-":b.mente)+" | bruciore notte "+(b.refln==null?"-":b.refln)+" giorno "+(b.refl==null?"-":b.refl)+
        " | alcol "+(b.alc?"si":"no")+(rc.hint?"  >> "+rc.hint:""));
    }); }
  return L.join("\n");
}
function copy(txt, msg){
  var done=function(){ toast(msg||"Copiato"); };
  if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(txt).then(done, fallback); }
  else fallback();
  function fallback(){
    var ta=document.createElement("textarea"); ta.value=txt;
    ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta);
    ta.select(); try{ document.execCommand("copy"); done(); }catch(e){ toast("Copia non riuscita"); }
    document.body.removeChild(ta);
  }
}
function download(name, txt, type){
  var b=new Blob([txt],{type:type||"text/plain"}), u=URL.createObjectURL(b);
  var a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click();
  document.body.removeChild(a); setTimeout(()=>URL.revokeObjectURL(u), 2000);
}

/* ============================================================
   AGGIORNAMENTI DEL PIANO
   Il piano vivo = piano base + patch applicate in ordine.
   Una patch arriva dalla chat, si incolla, si vede l'anteprima,
   si applica. Nessun esercizio entra senza che tu lo confermi.
   ============================================================ */
var PLAN = null;
function clone(o){ return JSON.parse(JSON.stringify(o)); }
/* Esercizi nuovi o varianti definiti dal coach ({"op":"esercizio"} o "meta" in un add): catalogo, scheda
   tecnica e figura di riferimento. Si tolgono e si rimettono a ogni ricostruzione del piano, cosi'
   annullare la patch li toglie davvero e un nome gia' esistente torna com'era. */
var ES_COACH={};
function esCoachReset(){
  Object.keys(ES_COACH).forEach(function(n){ var o=ES_COACH[n];
    if(o.ex===undefined) delete EX[n]; else EX[n]=o.ex;
    if(o.g===undefined) delete G[n]; else G[n]=o.g;
    if(o.al===undefined) delete FIG_ALIAS[n]; else FIG_ALIAS[n]=o.al; });
  ES_COACH={};
}
function esCoachSegna(n){ if(!ES_COACH[n]) ES_COACH[n]={ex:EX[n], g:G[n], al:FIG_ALIAS[n]}; }
function esCoachApplica(op){
  var n=op.n; if(!n) return;
  esCoachSegna(n);
  var m={}; ["g","t","uni","band","sec","cap"].forEach(function(k){ if(op[k]!==undefined) m[k]=op[k]; });
  EX[n]=Object.assign({g:"—", t:"compl"}, EX[n]||{}, m);
  /* la figura: quella propria se c'e', altrimenti quella dell'esercizio indicato in "come" */
  var base=op.come && figHas(op.come) ? fgNome(op.come) : null;
  if(base && !FIG[n] && base!==n) FIG_ALIAS[n]=base;
  /* la scheda: i campi del coach, e quelli che mancano dall'esercizio di riferimento */
  if(op.p||op.f||op.e||op.c){ var gb=(base && G[base]) || G[n] || {}; G[n]={p:op.p||gb.p||"", f:op.f||gb.f||"", e:op.e||gb.e||"", c:op.c||gb.c||""}; }
}
/* la figura di un esercizio: sua, presa in prestito da uno simile, o nessuna */
function figuraDi(n){ return FIG[n]? {tipo:"sua"} : figHas(n)? {tipo:"simile", da:fgNome(n)} : {tipo:"nessuna"}; }

function buildPlan(){
  var P = clone(BASEPLAN);
  esCoachReset();
  CIBX=[]; CIBR=[]; COACH=[];
  COACH=[];
  if(typeof regReset==="function") regReset();
  OBIETTIVI=null;
  (S.patches||[]).forEach(function(pt,pi){ (pt.ops||[]).forEach(function(op,oi){
    op._ts = pt.ts || String(pi); op._k = pi+"."+oi;
    var o=opAttiva(pt, op); if(o) applyOp(P, o);   /* sospese dal via libera: js/47 */
  }); });
  if(typeof miraPiano==="function") miraPiano(P);   /* 5.26: serie, ripetizioni e pause dell'obiettivo */
  /* 5.8: la jolly a bisogni. Non e' una seduta del piano: gli esercizi li sceglie la jolly
     ogni volta (ognuno porta la sua prescrizione) e non copre nessuna seduta A-D. */
  P.J={name:"Jolly · completa la settimana", sede:"Casa", dischi:"solo bande", min:30, jolly:true, ex:[]};
  /* 5.9: le sedute total body (2A-2B, 3A-3C), dagli esercizi di A-D come sono ora */
  if(typeof tbAggiungi==="function") tbAggiungi(P);
  return P;
}
/* una seduta nuova si chiama con una lettera o due caratteri: non deve confondersi con trasferte e picco.
   J e' della jolly (5.8). */
function sedKeyOk(d){ return typeof d==="string" && /^[A-Z][A-Z0-9]?$/.test(d) && !/^[TE]\d/.test(d) && d!=="J"; }
/* il nome di una seduta salvata: «Jolly» o «Giorno A» */
function nomeSeduta(day){ return day==="J"? "Jolly" : (PLAN && PLAN[day] && PLAN[day].tb)? "Total body "+day : "Giorno "+day; }
/* un esercizio scritto dal coach o dall'editor: serie e ripetizioni che mancano vengono dalla libreria */
function exNorm(x){
  var d=(typeof extraDef==="function")? extraDef(x.n) : {s:3, lo:8, hi:12};
  var o=Object.assign({}, x);
  if(o.s===undefined) o.s=d.s; if(o.lo===undefined) o.lo=d.lo; if(o.hi===undefined) o.hi=d.hi;
  if(o.u===undefined && d.u) o.u=true;
  if(o.b===undefined && d.b && meta(x.n).band) o.b=d.b;
  return o;
}
function applyOp(P, op){
  /* operazioni sul cibo: catalogo, ricette, conversione delle voci descritte */
  if(op.op==="cibo"){ CIBX.push({cat:op.cat||"pia", n:op.n, d:op.d||"", p:+op.p||0, c:+op.c||0, g:+op.g||0}); return; }
  if(op.op==="ricetta"){ CIBR.push({n:op.n, m:op.m||"pra", v:op.v||[]}); return; }
  if(op.op==="nota"){ coachNote(op, op._ts, op._k); return; }
  if(op.op==="stima"){ cibRisolvi(op.n, +op.p||0, +op.c||0, +op.g||0); return; }
  /* calorie: si applica una volta sola, quando approvi la patch (patchApply), non a ogni ricostruzione */
  if(op.op==="kcal") return;
  if(op.op==="riposo") return;   /* zona a riposo: si applica una volta, in patchApply */
  if(op.op==="target") return;   /* corridoio del peso: si applica una volta, in patchApply */
  if(op.op==="settimana") return;   /* piano della settimana: si applica una volta, in patchApply */
  if(op.op==="esercizio"){ esCoachApplica(op); return; }
  /* regole della revisione, riscaldamenti, camminate e corse: 32-revisione.js */
  if(op.op==="regole"){ if(typeof regApplica==="function") regApplica(op); return; }
  if(op.op==="riscaldamento"){ if(op.d && op.d!=="*" && !sedKeyOk(op.d) && !/^[TE]\d$/.test(op.d)) return;
    /* 5.0.1: "avvicinamento" in cima alla patch accende o spegne le serie di avvicinamento
       senza toccare il resto: si puo' tenere il riscaldamento di base e togliere solo quelle */
    var wk=op.d||"*", av=op.avvicinamento, conV=!!(op.v && op.v.length);
    if(op.base || (!conV && av==null)){ delete WARM_X[wk]; delete WARM_AVV[wk]; }
    if(av!=null) WARM_AVV[wk]=(av!==false);
    if(!op.base && conV) WARM_X[wk]=op.v.filter(function(x){ return x && x.n; }); return; }
  if(op.op==="obiettivi"){ if(!obControllo(op)) OBIETTIVI=op; return; }
  if(op.op==="attivita"){ if(typeof attApplica==="function") attApplica(op); return; }
  /* una seduta intera: nuova (F, G...) o che sostituisce quella che c'e'. Senza "ex" cambia solo nome, durata, sede */
  if(op.op==="seduta"){
    if(!sedKeyOk(op.d)) return;
    var b0=P[op.d]||{};
    P[op.d]={name:op.name||b0.name||("Seduta "+op.d), sede:op.sede||b0.sede||"Casa", min:+op.min||b0.min||45,
      dischi:op.dischi!==undefined? op.dischi : (b0.dischi||""), ex:op.ex? op.ex.filter(function(x){ return x && x.n; }).map(exNorm) : (b0.ex||[])};
    if(op.extra || (op.extra===undefined && b0.extra)) P[op.d].extra=true;
    return;
  }
  /* togliere una seduta la nasconde: resta per lo storico, che la nomina ancora */
  if(op.op==="togliseduta"){ if(P[op.d]) P[op.d].via=true; return; }
  if(op.op==="rimettiseduta"){ if(P[op.d]) delete P[op.d].via; return; }
  var day = P[op.d]; if(!day) return;
  /* sostituisci: stesso posto, stesse serie e stesso range se il coach non li cambia */
  if(op.op==="sostituisci"){
    var i0=day.ex.findIndex(function(e){ return e.n===op.n; }), con=typeof op.con==="string"? {n:op.con} : (op.con||{});
    if(i0<0 || !con.n || day.ex.some(function(e){ return e.n===con.n; })) return;
    var vec=day.ex[i0], nu=Object.assign({n:con.n, s:vec.s, lo:vec.lo, hi:vec.hi}, con);
    if(meta(con.n).band && !nu.b) nu.b=vec.b || "verde";
    if(meta(con.n).uni) nu.u=true;
    day.ex[i0]=exNorm(nu); return;
  }
  /* ordine: i nomi elencati vanno in testa in quell'ordine, gli altri restano dopo come erano */
  if(op.op==="ordine"){
    var v=(op.v||[]).filter(function(n){ return day.ex.some(function(e){ return e.n===n; }); });
    day.ex=v.map(function(n){ return day.ex.filter(function(e){ return e.n===n; })[0]; })
      .concat(day.ex.filter(function(e){ return v.indexOf(e.n)<0; }));
    return;
  }
  if(op.meta && op.ex && op.ex.n) esCoachApplica(Object.assign({n:op.ex.n}, op.meta));
  if(op.op==="del"){ day.ex = day.ex.filter(e=>e.n!==op.n); return; }
  if(op.op==="add"){
    if(!op.ex || !op.ex.n || day.ex.some(e=>e.n===op.ex.n)) return;
    var at = op.after ? day.ex.findIndex(e=>e.n===op.after)+1 : day.ex.length;
    day.ex.splice(at, 0, exNorm(op.ex)); return;
  }
  if(op.op==="set"){
    var e = day.ex.filter(x=>x.n===op.n)[0]; if(!e) return;
    ["s","lo","hi","L","b","tip","swap","u","sec","asym","hold"].forEach(function(k){
      if(op[k]!==undefined) e[k]=op[k];
    });
    return;
  }
  if(op.op==="dischi"){ day.dischi = op.v; return; }
}
/* anteprima leggibile prima di applicare */
function previewPatch(pt){
  return (pt.ops||[]).map(function(o){
    if(o.op==="cibo") return "Nuovo alimento: "+o.n+" ("+(o.p||0)+"P "+(o.c||0)+"C "+(o.g||0)+"G)";
    if(o.op==="esercizio") return (EX[o.n]||G[o.n]? "Esercizio aggiornato: " : "Esercizio nuovo: ")+o.n+(o.g? " ("+o.g+")" : "")+
      (o.come? " · figura di riferimento: "+o.come : FIG[o.n]? "" : " · senza figura")+((o.p||o.f||o.e||o.c)? " · con scheda tecnica" : "");
    if(o.op==="ricetta") return "Nuova ricetta: "+o.n;
    if(o.op==="nota") return "Promemoria"+(o.d?" per il giorno "+o.d:"")+": "+o.t;
    if(o.op==="stima") return "Converti \u00ab"+o.n+"\u00bb \u2192 "+(o.p||0)+"P "+(o.c||0)+"C "+(o.g||0)+"G";
    if(o.op==="settimana"){ var pd=pianoDaOp(o), gd=Object.keys(pd.dispo||{}).length;
      return "Piano della settimana "+(o.w||"?")+": "+(pd.sedute&&pd.sedute.length? pianoTesto(pd.w, pd.sedute) : "nessuna seduta valida")+
        (gd? " · giorni: "+Object.keys(pd.dispo).map(function(d){ return ggDi(d)+" "+pd.dispo[d]+(pd.tempo[d]?" "+pd.tempo[d]+"′":""); }).join(", ") : "")+
        " · gli esercizi si adattano al tempo di ogni giorno"+
        (o.picco===true || (o.picco!==false && pd.sedute && pd.sedute.length && pd.sedute.every(function(e){ return /^E\d/.test(e.d); }))? " · settimana di picco" : (picco(pd.w) && (o.picco===false || (pd.sedute&&pd.sedute.length))? " · toglie la settimana di picco" : ""))+(pd.err&&pd.err.length? " · ATTENZIONE: "+pd.err.join("; ") : ""); }
    if(o.op==="riposo") return riposoTestoOp(o);
    if(o.op==="target") return "Corridoio del peso: "+(o.peso? o.peso[0]+"-"+o.peso[1]+" g a settimana" : "invariato");
    if(o.op==="kcal") return "Calorie: target "+(2550+(+o.off||0))+" kcal al giorno ("+((+o.off||0)>0?"+":"")+(+o.off||0)+" sulla base, tutto sui carboidrati)";
    if(o.op==="del") return "Togli "+o.n+" dal giorno "+o.d;
    if(o.op==="add"){ var n=o.ex&&o.ex.n, haFig=figHas(n) || (pt.ops||[]).some(function(q){ return q.op==="esercizio" && q.n===n && q.come; });
      return "Aggiungi "+n+" al giorno "+o.d+(o.after?" dopo "+o.after:"")+(haFig? "" : " · senza figura: si vedrà solo il testo"); }
    if(o.op==="dischi") return "Sequenza dischi giorno "+o.d+" → "+o.v;
    if(o.op==="seduta") return (PLAN && PLAN[o.d] && !PLAN[o.d].via? "Seduta "+o.d+" riscritta" : "Seduta nuova "+o.d)+": "+(o.name||"")+
      (o.ex? " · "+o.ex.length+" esercizi"+(o.ex.length? " ("+o.ex.filter(function(x){ return x && x.n; }).map(function(x){ x=exNorm(x); return x.n+" "+x.s+"×"+x.lo+"-"+x.hi; }).join(", ")+")" : "") : "")+
      (o.min? " · "+o.min+" min" : "")+(o.extra? " · facoltativa, non conta nella settimana" : "");
    if(o.op==="togliseduta") return "Togli la seduta "+o.d+(PLAN && PLAN[o.d]? " ("+PLAN[o.d].name+")" : "")+": resta nello storico";
    if(o.op==="rimettiseduta") return "Rimetti la seduta "+o.d;
    if(o.op==="sostituisci"){ var cn=typeof o.con==="string"? o.con : (o.con&&o.con.n); return "Giorno "+o.d+": "+o.n+" → "+cn+" (stesso posto"+(o.con&&o.con.s? ", "+o.con.s+" serie" : ", stesse serie")+")"; }
    if(o.op==="ordine") return "Giorno "+o.d+", nuovo ordine: "+(o.v||[]).join(" › ");
    if(o.op==="regole"){ var rr=[]; Object.keys(o).forEach(function(k){ if(k==="op") return; rr.push(k+" "+(k==="tgt"? Object.keys(o.tgt||{}).map(function(g){ return g+" "+(o.tgt[g]||[]).join("-"); }).join(", ") : JSON.stringify(o[k]))); });
      return "Regole della revisione sedute: "+(rr.length? rr.join(" · ") : "nessun cambio"); }
    if(o.op==="riscaldamento") return "Riscaldamento "+(!o.d||o.d==="*"? "di tutte le sedute" : "della seduta "+o.d)+": "+
      ((!o.base && (!o.v||!o.v.length) && o.avvicinamento!=null)? "resta com'è" : (o.base||!o.v||!o.v.length)? "torna quello di base" : o.v.filter(function(x){ return x&&x.n; }).map(function(x){ return x.n+(x.sec? " "+x.sec+"″" : ""); }).join(", "))+
      (o.avvicinamento===false? ", senza serie di avvicinamento" : o.avvicinamento===true? ", con le serie di avvicinamento" : "");
    if(o.op==="obiettivi") return "Traguardi dal "+(o.dal||"?")+" al "+(o.al||"?")+": "+(o.voci||[]).length+" voci, in Progressi";
    if(o.op==="attivita") return (o.giorni&&o.giorni.length? String(o.tipo||"?").replace(/^./,function(c){ return c.toUpperCase(); })+" "+(+o.min||30)+"′ il "+o.giorni.join(", ")+(o.nota? " ("+o.nota+")" : "") : "Togli "+(o.tipo||"?")+" dai giorni");
    var ch=[];
    if(o.s!==undefined) ch.push(o.s+" serie");
    if(o.lo!==undefined||o.hi!==undefined) ch.push("range "+(o.lo!==undefined?o.lo:"?")+"-"+(o.hi!==undefined?o.hi:"?"));
    if(o.L!==undefined) ch.push(o.L+" kg");
    if(o.b!==undefined) ch.push("banda "+o.b);
    if(o.tip!==undefined) ch.push("nota tecnica");
    if(o.swap!==undefined) ch.push("promemoria dischi");
    if(o.hold!==undefined) ch.push(o.hold ? "in attesa" : "attesa tolta");
    return o.n+" (giorno "+o.d+"): "+(ch.length?ch.join(", "):"nessun cambio");
  });
}

/* ---------- promemoria backup ----------
   Scade per tempo (30 giorni) o per lavoro accumulato (8 sessioni).
   Quello che conta non è il calendario: è quanto perderesti. */
function backupState(){
  var ref = S.lastBackup || S.installed || today();
  var days = Math.round((s2d(today())-s2d(ref))/86400000);
  var since = S.sess.filter(x=>s2d(x.date) > s2d(ref)).length;
  /* con il foglio collegato lo storico è già al sicuro: il .json serve
     solo per il piano e il check simmetria, che nel foglio non vanno */
  var safe = (typeof SYNC!=="undefined" && SYNC.on() && SYNC.state==="ok");
  var tutto = safe && (S.syncVer||1)>=3;   /* v3: anche piano e impostazioni sono sul foglio */
  return {ref:ref, days:days, since:since, never:!S.lastBackup, safe:safe, tutto:tutto,
          due: tutto ? days>=90 : safe ? days>=60 : (days>=30 || since>=8),
          soon: tutto ? days>=75 : safe ? days>=45 : (days>=21 || since>=6)};
}

/* identificativo di riga: due esercizi uguali nella stessa sessione restano distinti */
var _uid=0;
function uid(p){ _uid++; return p+"-"+Date.now().toString(36)+"-"+_uid; }
