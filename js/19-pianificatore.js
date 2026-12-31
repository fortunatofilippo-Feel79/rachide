/* ============================================================
   PIANIFICATORE — la settimana, decisa e adattabile
   La domenica sera il coach scrive un piano di massima (operazione
   «settimana»): quali sedute, in quali giorni, dove. Durante la
   settimana puoi adattarlo: l'app guarda cosa hai gia' fatto e i
   giorni che restano e il generatore (23-generatore.js) risceglie e
   adatta le sedute che mancano, con il bilancio delle serie per gruppo.
   Le sedute si possono mettere nel calendario (.ics).
   ============================================================ */
var GG_NOME={lun:"Lun",mar:"Mar",mer:"Mer",gio:"Gio",ven:"Ven",sab:"Sab",dom:"Dom"};
/* ---------- date della settimana ---------- */
function dateSettimana(w){
  var m=s2d(settimanaDate(w).dal), out=[];
  for(var i=0;i<7;i++){ var d=new Date(m.getTime()); d.setDate(d.getDate()+i); out.push(d2s(d)); }
  return out;
}
function ggDi(data){ return GG[(s2d(data).getDay()+6)%7]; }
function dataDaGG(w, gg){ var i=GG.indexOf(String(gg||"").toLowerCase().slice(0,3)); return i<0? null : dateSettimana(w)[i]; }
function giorniFa(data){ return Math.round((s2d(today())-s2d(data))/86400000); }

/* ---------- piano e disponibilita' ---------- */
function pianoSett(w){ return (S.pianoSett||{})[w]||null; }
/* ---------- trasferta: T1 copre A o B, T2 copre C o D (regola 51) ----------
   Una seduta fuori casa vale per la seduta di casa dello stesso tipo che manca
   ancora nella settimana: T2 prima per la C, poi per la D; T1 prima per la A,
   poi per la B. Se il piano della settimana prevedeva gia' quella trasferta,
   la seduta vale per se'; quelle in piu' coprono le sedute di casa. Cosi' dopo
   un imprevisto la settimana si ricalibra da sola sulle sedute che restano. */
var COPRE={T1:["A","B"], T2:["C","D"]};
function copertureT(w){
  var p=(typeof pianoSett==="function")? pianoSett(w) : null, nPiano={}, dirette={}, out={}, usate={};
  ((p && p.sedute)||[]).forEach(function(e){ nPiano[e.d]=(nPiano[e.d]||0)+1; });
  S.sess.forEach(function(s){ if(s.w===w) dirette[s.day]=true; });
  S.sess.filter(function(s){ return s.w===w && COPRE[s.day] && !isRest(s); })
    .sort(function(a,b){ return s2d(a.date)-s2d(b.date); })
    .forEach(function(s){
      usate[s.day]=(usate[s.day]||0)+1;
      if(usate[s.day]<=(nPiano[s.day]||0)) return;
      var d=COPRE[s.day].filter(function(x){ return !dirette[x] && !out[x]; })[0];
      if(d) out[d]=s;
    });
  return out;
}
function sedutaFatta(w, d){ return S.sess.some(function(s){ return s.w===w && s.day===d && !isRest(s); }) || !!copertureT(w)[d]; }
function sedutaCoperta(w, d){ return S.sess.some(function(s){ return s.w===w && s.day===d; }) || !!copertureT(w)[d]; }
/* le sedute del piano con il loro stato: fatta, riposo, oggi, futura, saltata */
function seduteDelPiano(w){
  var p=pianoSett(w); if(!p) return [];
  var oggi=today();
  return (p.sedute||[]).map(function(e){
    var st;
    if(sedutaFatta(w, e.d)) st="fatta";
    else if(sedutaCoperta(w, e.d)) st="riposo";
    else { var df=giorniFa(e.data); st = df>0 ? "saltata" : df===0 ? "oggi" : "futura"; }
    return Object.assign({stato:st}, e);
  });
}
function pianoDelGiorno(data){
  var e=seduteDelPiano(weekOf(data)).filter(function(x){ return x.data===data && (x.stato==="oggi"||x.stato==="futura"||x.stato==="saltata"); })[0];
  return e||null;
}
/* la seduta da mostrare in Oggi: quella del piano per oggi, altrimenti la prossima in calendario.
   Senza piano (o con il piano finito) resta la prima seduta che manca, in ordine A B C D. */
function prossimaDelPiano(w){
  return seduteDelPiano(w).filter(function(e){ return e.stato==="oggi"||e.stato==="futura"; })
    .sort(function(a,b){ return s2d(a.data)-s2d(b.data); })[0] || null;
}
function saltate(w){ return seduteDelPiano(w).filter(function(e){ return e.stato==="saltata"; }); }
/* disponibilita' di un giorno: casa, fuori (con le bande), fuori0 (senza niente), no.
   Parte da quanto scritto nella chiusura della settimana prima. */
function dispoGiorno(w, data){
  var v=((S.dispo||{})[w]||{})[data]; if(v) return v;
  var ch=(S.chiusure||{})[w-1]||{}, gg=ggDi(data);
  if((ch.occupati||[]).indexOf(gg)>=0) return "no";
  if((ch.fuori||[]).indexOf(gg)>=0) return "fuori";
  var b=benOn(data); if(b && b.sede==="Fuori") return "fuori";
  return "casa";
}

/* ---------- ora proposta per una seduta ---------- */
function oraProposta(data){
  var o=orari().mattina;
  if(data!==today()) return o;
  var now=new Date(), h=now.getHours()+(now.getMinutes()>30?2:1);
  h=Math.max(h, Math.floor(hm(o)/60));
  return h>=22? "21:00" : String(h).padStart(2,"0")+":00";
}
/* ---------- bilancio: cosa avrai fatto a fine settimana ---------- */
function bilancio(w, sedute){
  var fatte=kpi(w).grp, prev={}, out={}, buchi=[];
  (sedute||[]).forEach(function(e){
    if(sedutaCoperta(w, e.d)) return;
    var g=contributi(listaSeduta(e)); Object.keys(g).forEach(function(k){ prev[k]=(prev[k]||0)+g[k]; });
  });
  Object.keys(TGT).forEach(function(g){
    var f=fatte[g]||0, p=prev[g]||0, t=f+p, r=TGT[g], st = t<r[0]? "sotto" : t>r[1]? "sopra" : "ok";
    out[g]={fatte:f, prev:p, tot:t, min:r[0], max:r[1], stato:st};
    if(st==="sotto") buchi.push(g);
  });
  return {gruppi:out, buchi:buchi};
}
/* ---------- 5.3 · la settimana vista da oggi (proposta 51, approvata il 10/12/2026) ----------
   Le decisioni si prendono al mattino e si cambiano durante il giorno: per ognuna l'app
   mostra come finisce la settimana, con e senza. Le serie di fine settimana sono quelle
   gia' fatte, piu' la seduta di oggi come la farai, piu' le sedute del piano nei giorni dopo. */
function seduteFuture(w){ var oggi=today(); return seduteDelPiano(w).filter(function(e){ return e.stato==="futura" && e.data!==oggi; }); }
function serieGiaFatte(w){ return serieGruppo(S.log.filter(function(r){ return r.w===w; })); }
function sommaGruppi(tot, c){ Object.keys(c||{}).forEach(function(g){ tot[g]=(tot[g]||0)+c[g]; }); return tot; }
/* le serie che contano per i tagli di oggi: fatte nella settimana e previste nei giorni dopo */
function fattePerOggi(w, senza){
  w=w||weekOf(today());
  var tot=serieGiaFatte(w);
  seduteFuture(w).forEach(function(e){ if(e.d!==senza) sommaGruppi(tot, contributi(listaSeduta(e))); });
  return tot;
}
/* oggi e' l'ultima occasione della settimana: nessuna seduta dopo nel piano e nessun giorno libero dopo */
function ultimaDellaSettimana(w){
  w=w||weekOf(today());
  if(seduteFuture(w).length) return false;
  return !dateSettimana(w).some(function(d){ return giorniFa(d)<0 && dispoGiorno(w, d)!=="no"; });
}
/* serie dure per gruppo a fine settimana se oggi fai 'lista' (null: senza la seduta di oggi).
   senza: una seduta del piano che oggi si sposta a oggi e non conta piu' nei giorni dopo (5.8) */
function fineSettimana(lista, w, senza){
  w=w||weekOf(today());
  var tot=fattePerOggi(w, senza); if(lista) sommaGruppi(tot, contributi(lista));
  var gr=Object.keys(TGT);
  var sotto=gr.filter(function(g){ return (tot[g]||0)<TGT[g][0]-0.01; });
  var mant=gr.filter(function(g){ return (tot[g]||0)<minMant(g)-0.01; });
  return {tot:tot, sotto:sotto, mant:mant, ok:gr.length-sotto.length, n:gr.length, futuro:seduteFuture(w).length, ultima:ultimaDellaSettimana(w)};
}
/* «7 su 7 gruppi · piena» oppure «6 su 7 · bicipiti 9 su 10» */
function fineTesto(f){
  if(!f.sotto.length) return f.ok+" su "+f.n+" gruppi · piena";
  return f.ok+" su "+f.n+" · "+f.sotto.map(function(g){ return g.toLowerCase()+" "+dec(r1(f.tot[g]||0))+" su "+TGT[g][0]; }).join(", ");
}
/* come si chiama la previsione: fine settimana se oggi e' l'ultima o il piano copre il resto */
function fineEtichetta(f){ return (f.ultima || f.futuro)? "Fine settimana" : "Dopo oggi"; }
/* 5.10 · in Oggi le serie per gruppo diventano barre (prototipo approvato il 12/12/2026).
   Come nel prototipo: turchese pieno = gia' fatte, turchese a righe = la seduta di oggi,
   turchese chiaro = le sedute del piano nei giorni dopo; fascia verde = zona 10-20 (core 6-12).
   Il colore delle barre dice cosa sono, lo stato sta nel numero a destra con il simbolo
   (▲ ambra fuori zona, ✕ rosso sotto il mantenimento a fine settimana). Stessi numeri di
   fineSettimana(). Larghezze in percentuale negli attributi SVG: niente stili scritti nel codice. */
function barreOggi(lista, w){
  w=w||weekOf(today());
  var fatte=serieGiaFatte(w), oggi=contributi(lista||[]), f=fineSettimana(lista, w), et=fineEtichetta(f), fine=et==="Fine settimana";
  var zz=Object.keys(TGT).filter(function(g){ return !(TGT_PIANO && TGT[g][0]<TGT_PIANO[g][0]); }).map(function(g){ return TGT[g].join("–"); }), zona=zz.filter(function(z, i){ return zz.indexOf(z)===i; });
  var nOk=0, righe=Object.keys(TGT).map(function(g){
    var r=TGT[g], a=fatte[g]||0, o=oggi[g]||0, t=f.tot[g]||0, d=Math.max(0, t-a-o), mm=minMant(g), max=Math.max(r[1]*1.15, t, 1);
    /* rosso solo se la previsione copre la settimana: con giorni liberi e nessuna seduta dopo resta ambra */
    var st=(t<mm-0.01 && fine)? "ko" : (t<r[0]-0.01 || t>r[1]+0.01)? "att" : "ok"; if(st==="ok") nOk++;
    var P=function(v){ return r1(Math.min(100, v/max*100)); }, xa=P(a), xo=P(a+o), xt=P(t);
    var rt=function(cl, x, wd){ wd=r1(wd); return wd>0? '<rect class="'+cl+'" x="'+x+'%" y="0" width="'+wd+'%" height="100%"/>' : ''; };
    var ln=function(x){ return '<line class="bzl" x1="'+x+'%" x2="'+x+'%" y1="0" y2="100%"/>'; };
    return '<div class="bro"><span class="nm">'+g+'</span><span class="brw">'+
      '<svg class="brs" width="100%" height="100%" role="img" aria-label="'+esc(g+": "+dec(r1(a))+" fatte, "+dec(r1(o))+" oggi, "+dec(r1(d))+" nei giorni dopo; "+et.toLowerCase()+" "+dec(r1(t))+", zona "+r[0]+"-"+r[1])+'">'+
      rt("bz", P(r[0]), P(r[1])-P(r[0]))+ln(P(r[0]))+ln(P(r[1]))+
      rt("b1", 0, xa)+rt("b2", xa, xo-xa)+rt("b3", xo, xt-xo)+
      /* 2 px di fondo tra un pezzo e l'altro: fatte, oggi e giorni dopo restano separati */
      (xa>0 && xt>xa? '<rect class="bgap" x="'+xa+'%" y="0" width="2" height="100%"/>' : '')+(xo>xa && xt>xo? '<rect class="bgap" x="'+xo+'%" y="0" width="2" height="100%"/>' : '')+
      '</svg></span><span class="vl'+{ok:"", att:" c-att", ko:" c-stop"}[st]+'">'+{ok:"", att:"▲ ", ko:"✕ "}[st]+dec(r1(a))+' → '+dec(r1(t))+'</span></div>';
  }).join("");
  return '<div class="card bilo"><svg class="bdefs" width="0" height="0" aria-hidden="true"><defs><pattern id="brigh" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">'+
    '<rect class="r1" x="0" y="0" width="3" height="6"/><rect class="r2" x="3" y="0" width="3" height="6"/></pattern></defs></svg>'+
    '<div class="between"><div class="eyebrow">Serie per gruppo · '+et.toLowerCase()+'</div>'+
    '<div class="sm b7 '+(nOk<f.n? "c-att" : "c-ok")+'">'+(nOk<f.n? "▲ " : "✓ ")+nOk+' su '+f.n+' nella zona</div></div>'+righe+
    '<div class="bleg"><span><i class="l1"></i>fatte</span><span><i class="l2"></i>con la seduta di oggi</span>'+(f.futuro? '<span><i class="l3"></i>giorni dopo</span>' : '')+
    '<span><i class="lz"></i>zona '+(zona[0]||"")+(zona[1]? ' (core '+TGT.Core.join("–")+')' : '')+'</span></div>'+
    fermiNota()+
    (f.ultima? '<div class="xs mut mt4">È l\'ultima seduta della settimana.</div>' : '')+'</div>';
}

/* ---------- 5.3 · il resto della settimana si ricalcola da solo (proposta 51) ----------
   Dopo una decisione, dopo una seduta salvata e al primo accesso del giorno le sedute dei
   giorni DOPO oggi si riadattano: serie ed esercizi, mai giorno, luogo o minuti (quelli li
   decidi tu, in «Adatta la settimana»). La seduta di oggi cambia solo con le tue decisioni.
   Regole di stabilita' (decise il 10/12/2026): il piano cambia solo se migliora qualcosa che
   conta (meno gruppi sotto il minimo, meno sedute fuori dal loro tempo, meno gruppi oltre il
   massimo) e il vecchio resta per «Annulla». Dopo un «Annulla» il giorno non si rifa' piu'. */
function listaOggiPrevista(w){
  var oggi=today();
  if(S.sess.some(function(s){ return s.date===oggi && !isRest(s); })) return null;   /* gia' nel log */
  var e=seduteDelPiano(w).filter(function(x){ return x.data===oggi && x.stato==="oggi"; })[0]; if(!e) return null;
  var l=(typeof luogoOggi==="function")? luogoOggi() : e.l, lista=(l===e.l)? listaSeduta(e) : listaPerOggi(e.d, l);
  return (typeof stoApplicaLista==="function")? stoApplicaLista(lista) : lista;
}
function statoFuturo(w, sedute, extra){
  var tot=sommaGruppi(serieGiaFatte(w), extra), fuori=0, oggi=today();
  (sedute||[]).forEach(function(e){
    if(e.data===oggi || giorniFa(e.data)>=0 || sedutaCoperta(w, e.d)) return;
    var l=listaSeduta(e); sommaGruppi(tot, contributi(l));
    if(e.t && minutiSeduta(l)>e.t*TOLL+0.5) fuori++;
  });
  var sotto=0, sopra=0; Object.keys(TGT).forEach(function(g){ if((tot[g]||0)<TGT[g][0]-0.01) sotto++; if((tot[g]||0)>TGT[g][1]+0.01) sopra++; });
  return {punti:sotto*10+fuori*3+sopra, sotto:sotto, fuori:fuori, sopra:sopra};
}
function diffSedute(prima, dopo){
  var out=[], oggi=today();
  (dopo||[]).forEach(function(e){
    if(e.data===oggi || giorniFa(e.data)>=0) return;
    var v=(prima||[]).filter(function(x){ return x.d===e.d && x.data===e.data; })[0]; if(!v) return;
    var a=listaSeduta(v), b=listaSeduta(e), r=[];
    b.forEach(function(x){ var y=a.filter(function(z){ return z.n===x.n; })[0];
      if(!y) r.push("+ "+x.s+"× "+x.n); else if(y.s!==x.s) r.push(x.n+" "+y.s+"→"+x.s); });
    a.forEach(function(y){ if(!b.some(function(x){ return x.n===y.n; })) r.push("senza "+y.n); });
    if(r.length) out.push(e.d+" "+(GG_NOME[ggDi(e.data)]||"").toLowerCase()+" "+e.data.slice(0,5)+": "+r.join(", "));
  });
  return out;
}
function settimanaRiadatta(motivo){
  var w=weekOf(today()), p=pianoSett(w); if(!p || !(p.sedute||[]).length) return null;
  if(p.fermo===today()) return null;
  var fut=seduteFuture(w); if(!fut.length) return null;
  var oggiL=listaOggiPrevista(w), extra=oggiL? contributi(oggiL) : {};
  var g=generaSettimana(w, {fisse:fut.map(function(e){ return {data:e.data, d:e.d, l:e.l}; }), extra:extra});
  var nuove=p.sedute.map(function(e){
    var x=g.sedute.filter(function(s){ return s.d===e.d && s.data===e.data; })[0];
    return x? Object.assign({}, e, {agg:x.agg, ser:x.ser, via:x.via}) : e;
  });
  var a=statoFuturo(w, p.sedute, extra), b=statoFuturo(w, nuove, extra);
  if(!(b.punti<a.punti)) return null;
  var diff=diffSedute(p.sedute, nuove); if(!diff.length) return null;
  S.pianoUndo={w:w, data:today(), ts:Date.now(), motivo:motivo||"", sedute:p.sedute, testo:diff.join(" · ")};
  p.sedute=nuove; p.ts=Date.now(); cfgTocca("settimane");
  return S.pianoUndo;
}
function pianoAnnulla(){
  var u=S.pianoUndo; if(!u) return false;
  var p=pianoSett(u.w); if(!p){ delete S.pianoUndo; return false; }
  p.sedute=u.sedute; p.ts=Date.now(); p.fermo=today(); delete S.pianoUndo; cfgTocca("settimane");
  return true;
}
/* la riga in Oggi dopo un ricalcolo: cosa e' cambiato e «Annulla» */
function rigaRicalcolo(){
  var u=S.pianoUndo; if(!u || u.data!==today() || u.w!==weekOf(today())) return "";
  return '<div class="flag info mt12"><b>↻</b><div><b>Settimana riadattata.</b> '+esc(u.testo)+
    ' <button class="lnk" data-a="pundo">Annulla</button> <button class="lnk" data-a="pundok">Va bene</button></div></div>';
}
/* al primo accesso del giorno: il piano si allinea a ieri e ai tempi aggiornati */
function ricalcoloDelGiorno(){
  if(S.ricalcGiorno===today()) return null;
  S.ricalcGiorno=today();
  var r=settimanaRiadatta("mattino"); save();
  return r;
}

/* allarme sulla forza: i carichi pesanti non si toccano da troppo */
function giorniSenzaPesi(){
  var ult=S.sess.filter(function(s){ return !isRest(s) && s.mod==="Pesi"; }).sort(function(a,b){ return s2d(b.date)-s2d(a.date); })[0];
  return ult? giorniFa(ult.date) : null;
}

/* ---------- calendario: le sedute della settimana ---------- */
function icsSedute(w, sedute){
  var url=(location.origin+location.pathname).replace(/index\.html$/,""), ev=[], t=Date.now();
  (sedute||[]).forEach(function(e){
    if(sedutaCoperta(w, e.d) || !PLAN[e.d]) return;
    var p=PLAN[e.d], lista=listaSeduta(e), dt=s2d(e.data), ora=e.ora||orari().mattina, min=Math.round(minutiSeduta(lista));
    var luogo={casa:"a casa",bande:"con le bande",corpo:"a corpo libero"}[e.l]||"";
    var titolo="Rachide · "+e.d+" "+p.name+" ("+luogo+")";
    var desc=lista.map(function(x){ return x.s+"×"+(x.lo===x.hi?x.hi:x.lo+"-"+x.hi)+" "+x.n; }).join("\n");
    ev.push(["BEGIN:VEVENT","UID:rachide-sett"+w+"-"+e.d+"@rachide","DTSTAMP:"+icsData(new Date(),"00:00"),"SEQUENCE:"+Math.floor(t/60000),
      "DTSTART:"+icsData(dt, ora),"DURATION:PT"+(min||p.min||60)+"M","SUMMARY:"+icsTesto(titolo),
      "DESCRIPTION:"+icsTesto("Circa "+min+" minuti. Riscaldamento 5 minuti, poi:\n"+desc+"\n"+url),"URL:"+url,
      "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+icsTesto(titolo),"TRIGGER:-PT30M","END:VALARM","END:VEVENT"].join("\r\n"));
  });
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Rachide//Settimana//IT","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Rachide · sedute"]
    .concat(ev).concat(["END:VCALENDAR"]).join("\r\n")+"\r\n";
}

/* ---------- operazione del coach ----------
   {"op":"settimana","w":41,"nota":"…","giorni":{"lun":"casa 60","mar":"fuori 30","mer":"no"},
    "sedute":[{"g":"lun","d":"A","l":"casa","ora":"07:30","t":60}]}
   giorni (facoltativo): dove sei e quanti minuti hai. Le sedute restano quelle del coach;
   l'app ne adatta gli esercizi al tempo e al bilancio dei gruppi. */
function giorniDaOp(w, g){
  var dispo={}, tempo={}, err=[];
  Object.keys(g||{}).forEach(function(k){
    var data=dataOk(k)? k : dataDaGG(w, k); if(!data){ err.push("giorno «"+k+"» non valido"); return; }
    var p=String(g[k]).toLowerCase().trim().split(/\s+/), po=p[0], t=+p[1];
    if(po==="fuori" && /niente|0/.test(p.slice(1).join(" ")) && !t) po="fuori0";
    if(!POSTO_MOD[po]){ err.push(k+": luogo «"+p[0]+"» non valido (casa, fuori, fuori0, no)"); return; }
    dispo[data]=po; if(t) tempo[data]=tempoVicino(t);
  });
  return {dispo:dispo, tempo:tempo, err:err};
}
function pianoDaOp(op){
  var w=+op.w; if(!w) return {err:"manca la settimana (w)"};
  var sed=[], err=[];
  (op.sedute||[]).forEach(function(e,i){
    var data=e.data && dataOk(e.data)? e.data : dataDaGG(w, e.g);
    if(!data){ err.push("seduta "+(i+1)+": giorno non valido"); return; }
    if(weekOf(data)!==w){ err.push("seduta "+(i+1)+": la data non cade nella settimana "+w); return; }
    if(!PLAN[e.d]){ err.push("seduta "+(i+1)+": il giorno di piano «"+e.d+"» non esiste"); return; }
    var l=["casa","bande","corpo"].indexOf(e.l)>=0 ? e.l : (PLAN[e.d].sede==="Casa"? "casa":"bande");
    var t=+e.t; t = t? tempoVicino(t) : 0;
    var x={data:data, d:e.d, l:l, ora:/^\d{1,2}:\d{2}$/.test(e.ora||"")? e.ora : orari().mattina}; if(t) x.t=t;
    sed.push(x);
  });
  var gd=giorniDaOp(w, op.giorni);
  return {w:w, sedute:sed, nota:op.nota||"", err:err.concat(gd.err), dispo:gd.dispo, tempo:gd.tempo};
}
function pianoApplica(op){
  var p=pianoDaOp(op); if(p.err && !p.sedute) return false;
  S.dispo=S.dispo||{}; S.tempo=S.tempo||{};
  if(Object.keys(p.dispo).length) S.dispo[p.w]=Object.assign({}, S.dispo[p.w]||{}, p.dispo);
  p.sedute.forEach(function(e){ if(e.t){ p.tempo[e.data]=e.t; } });
  if(Object.keys(p.tempo).length) S.tempo[p.w]=Object.assign({}, S.tempo[p.w]||{}, p.tempo);
  S.pianoSett=S.pianoSett||{};
  /* la settimana di picco la decide il piano (regola 55, dalla 5.1 non c'e' piu' l'interruttore):
     "picco":true o false la segna o la toglie; senza il campo, un piano con sedute A-D la toglie */
  S.picco=S.picco||{};
  var conPicco = op.picco===true || (op.picco!==false && p.sedute.length>0 && p.sedute.every(function(e){ return /^E\d/.test(e.d); }));
  if(conPicco) S.picco[p.w]=true; else if(op.picco===false || p.sedute.length) delete S.picco[p.w];
  cfgTocca("picco");
  /* 5.9: la struttura segue le sedute del piano (2A-2B o 3A-3C = total body, A-D = piano);
     "struttura":2, 3 o 4 la sceglie esplicitamente */
  if(typeof strutturaImposta==="function"){
    var tbN=(p.sedute.length && p.sedute.every(function(e){ return PLAN[e.d] && PLAN[e.d].tb; }))? PLAN[p.sedute[0].d].tb : 0;
    if(op.struttura!=null) strutturaImposta(p.w, +op.struttura);
    else if(tbN) strutturaImposta(p.w, tbN);
    else if(p.sedute.length && !conPicco) strutturaImposta(p.w, 0);
  }
  S.pianoSett[p.w]={ts:Date.now(), da:"coach", nota:p.nota, sedute:adattaFisse(p.w, p.sedute)};
  cfgTocca("settimane");
  return true;
}
/* le sedute decise (dal coach o da te) restano dove sono; gli esercizi si adattano a tempo e bilancio */
function adattaFisse(w, sedute){
  var resta=(sedute||[]).filter(function(e){ return !sedutaCoperta(w, e.d) && giorniFa(e.data)<=0; });
  if(!resta.length) return sedute;
  var g=generaSettimana(w, {fisse:resta});
  return (sedute||[]).map(function(e){
    var x=g.sedute.filter(function(s){ return s.d===e.d && s.data===e.data; })[0];
    return x? Object.assign({}, e, {t:x.t, agg:x.agg, ser:x.ser, via:x.via}) : e;
  });
}
function pianoTesto(w, sedute){
  return (sedute||[]).map(function(e){ return ggDi(e.data)+" "+e.data.slice(0,5)+" "+e.d+" "+(MOD_NOME[e.l]||e.l).toLowerCase()+(e.t?" "+e.t+"′":"")+(e.ora?" "+e.ora:""); }).join(" · ");
}

/* ---------- la settimana in sette caselle ---------- */
function cardSettimanaRail(w, sedute){
  var date=dateSettimana(w), oggi=today(), h='<div class="rail7">';
  date.forEach(function(data, i){
    var s=S.sess.filter(function(x){ return x.date===data; })[0], pe=sedute.filter(function(e){ return e.data===data; })[0], dv=dispoGiorno(w, data);
    var cl="r7"+(data===oggi?" oggi":""), top, bot="";
    if(s && isRest(s)){ cl+=" riposo"; top="R"; bot="riposo"; }
    else if(s){ cl+=" fatta"; top=s.day; bot=(s.mod==="Pesi"?"✓":(s.mod==="Corpo libero"?"✓ corpo":(s.mod==="Bande"?"✓ bande":"✓"))); }
    else if(pe){ cl+=" prev"+(pe.stato==="saltata"?" salt":""); top=pe.d; bot={casa:"pesi",bande:"bande",corpo:"corpo"}[pe.l]+(pe.t?" "+pe.t+"′":""); }
    else if(dv==="no"){ cl+=" no"; top="–"; bot="no"; }
    else if(dv==="fuori"){ cl+=" fuori"; top="·"; bot="fuori bande"; }
    else if(dv==="fuori0"){ cl+=" fuori"; top="·"; bot="fuori niente"; }
    else { top="·"; bot=""; }
    h+='<button class="'+cl+'" data-a="pdispo1" data-date="'+data+'" aria-label="'+GG_NOME[GG[i]]+' '+data.slice(0,5)+'"><span class="g">'+GG_NOME[GG[i]]+'</span><span class="n">'+(+data.slice(0,2))+'</span><b>'+esc(top)+'</b><span class="b">'+esc(bot)+'</span></button>';
  });
  return h+'</div>';
}

/* ---------- l'adattamento in settimana ---------- */
var PS=null;
function pianoApri(){
  var w=weekOf(today()), esist=seduteDelPiano(w), dispo={}, tempo={}, forza={};
  dateSettimana(w).forEach(function(d){ dispo[d]=dispoGiorno(w,d); tempo[d]=tempoGiorno(w,d); });
  var restano=esist.filter(function(e){ return e.stato==="oggi"||e.stato==="futura"; });
  restano.forEach(function(e){ if(modOk(dispo[e.data], e.l) && e.l!==modDefault(dispo[e.data])) forza[e.data]=e.l; });
  PS={w:w, dispo:dispo, tempo:tempo, forza:forza, fissa:{}, pref:restano.map(function(e){ return {data:e.data, d:e.d, ora:e.ora}; })};
  /* 5.9: prima della prima seduta si sceglie quante sedute e quanti minuti; a settimana nuova
     (niente piano, niente giorni segnati) l'app parte da quello che fai di solito */
  PS.dispo0=Object.assign({}, dispo); PS.n=null; PS.tmin=null;
  if(typeof strutturaLibera==="function" && strutturaLibera(w)){
    PS.n=strutturaDi(w) || giorniBase().length;
    if(!pianoSett(w) && !(S.dispo||{})[w]){ var so=seduteSolite(); PS.n=strutturaDi(w) || strutturaUltima(w) || ((so===2 || so===3)? so : giorniBase().length); if(!(S.tempo||{})[w]) PS.tmin=strutturaUltima(w)? "misto" : minutiSoliti(); pianoStrutturaApplica(PS.n); }
  }
  pianoCalcola(); pianoSheet();
}
function pianoCalcola(){
  PS.g=generaSettimana(PS.w, {dispo:PS.dispo, tempo:PS.tempo, forza:PS.forza, fissa:PS.fissa, pref:PS.pref, giorni:PS.n? strutturaChiavi(PS.n) : null});
  PS.sedute=PS.g.sedute; PS.eccesso=PS.g.fuori.length;
  PS.consiglio=(PS.n && typeof pianoConsiglio==="function")? pianoConsiglio() : null;
}
function pianoRicalcola(){ PS.fissa={}; PS.forza={}; PS.pref=[]; pianoCalcola(); pianoSheet(); }
/* toccare una seduta la tiene ferma dov'e': cambia solo quello che hai toccato */
function pianoFissaTutto(){ PS.fissa={}; (PS.sedute||[]).forEach(function(e){ PS.fissa[e.d]=e.data; }); }
function pianoSheet(){
  var w=PS.w, date=dateSettimana(w), disp=date.filter(function(d){ return giorniFa(d)<=0; });
  var fatteN=S.sess.filter(function(s){ return s.w===w && !isRest(s); }).length;
  var h='<div class="eyebrow amb">Adatta la settimana '+w+'</div><h2 style="margin:4px 0 4px;font-size:20px">Cosa resta da fare</h2>'+
    '<div class="sm mut">'+(fatteN? 'Hai fatto '+fatteN+(fatteN===1?' seduta':' sedute')+'. ' : '')+'Per ogni giorno che resta scegli dove sei e quanto tempo hai: l\'app sceglie le sedute e le adatta per portare tutti i gruppi al minimo di serie.</div>';
  h+=(typeof pianoStrutturaHtml==="function")? pianoStrutturaHtml() : '';
  h+='<div class="eyebrow" style="margin:14px 0 4px">I giorni che restano</div><div class="pgiorni">';
  disp.forEach(function(data){
    var dv=PS.dispo[data], i=date.indexOf(data), oggiF=(data===today()), fatta=oggiF && S.sess.some(function(s){ return s.date===data && !isRest(s); });
    h+='<div class="pgg'+(dv==="no"?" off":"")+'"><div class="pgn"><b>'+GG_NOME[GG[i]]+' '+(+data.slice(0,2))+'</b>'+(oggiF?'<span>'+(fatta?'fatto':'oggi')+'</span>':'')+'</div>'+
      '<div class="pseg">'+POSTI.map(function(p){ return '<button class="'+(dv===p[0]?"on":"")+'" data-a="pposto" data-date="'+data+'" data-v="'+p[0]+'" aria-label="'+esc(p[2])+'">'+esc(p[1].replace("Fuori · ","Fuori "))+'</button>'; }).join("")+'</div>'+
      (dv==="no"? '' : '<div class="pseg t">'+TEMPI.map(function(t){ return '<button class="'+(PS.tempo[data]===t?"on":"")+'" data-a="ptempo" data-date="'+data+'" data-v="'+t+'">'+t+'′</button>'; }).join("")+'</div>')+
      '</div>';
  });
  h+='</div><div class="xs mut mt4">Casa: pesi, bande o niente. Fuori: con le bande o senza niente. Il tempo comprende 5 minuti di riscaldamento.</div>';
  if(PS.eccesso>0) h+='<div class="flag disc mt12">⚠<div><b>I giorni non bastano per '+(PS.eccesso===1?'la seduta ':'le sedute ')+PS.g.fuori.join(", ")+'.</b> I gruppi che lavoravano lì sono stati spostati, dove c\'era tempo, nelle sedute che restano. Puoi anche passare alla settimana di picco o liberare un giorno.</div></div>';
  h+='<div class="eyebrow" style="margin:16px 0 6px">Sedute proposte</div>';
  if(!PS.sedute.length) h+='<div class="card flat" style="text-align:center;padding:14px"><div class="sm mut">'+(PS.g.mancano.length? 'Nessun giorno libero: segna almeno un giorno.' : 'Niente da pianificare: la settimana è completa.')+'</div></div>';
  PS.sedute.forEach(function(e,i){
    var p=PLAN[e.d], lista=listaSeduta(e), min=Math.round(minutiSeduta(lista)), po=PS.dispo[e.data], mods=POSTO_MOD[po]||["casa"];
    var cs=contributi(lista), prim=Object.keys(cs).sort(function(a,b){ return cs[b]-cs[a]; }).slice(0,3);
    var nuovi={}, piu={}, meno={}; (e.cambi||[]).forEach(function(c){ if(c.tipo==="nuovo") nuovi[c.n]=c.perche; else if(c.tipo==="piu") piu[c.n]=c.perche; else if(c.tipo==="meno") meno[c.n]=c.perche; });
    var base=sedutaBase(e.d, e.l);
    h+='<div class="psr"><div class="between"><div><div class="sm" style="font-weight:800">'+GG_NOME[ggDi(e.data)]+' '+(+e.data.slice(0,2))+' · '+e.d+' · '+esc(p.name)+'</div>'+
      '<div class="xs" style="margin-top:2px;color:'+(min>e.t*TOLL?"var(--amb)":"var(--mut)")+'">'+esc(MOD_NOME[e.l])+' · circa '+min+'′ su '+e.t+'′ · lavora '+prim.map(function(g){ return g+' '+dec(cs[g]); }).join(', ')+'</div></div>'+
      '<select class="psd" data-ps="'+i+'" aria-label="Sposta in un altro giorno">'+disp.filter(function(d){ return PS.dispo[d]!=="no" || d===e.data; }).map(function(d){ return '<option value="'+d+'"'+(d===e.data?" selected":"")+'>'+GG_NOME[ggDi(d)]+' '+d.slice(0,5)+'</option>'; }).join("")+'</select></div>';
    if(mods.length>1) h+='<div class="seg mt8">'+mods.map(function(l){ return '<button class="'+(e.l===l?"on":"")+'" data-a="psl" data-i="'+i+'" data-v="'+l+'"><b>'+MOD_NOME[l]+'</b></button>'; }).join("")+'</div>';
    h+='<ul class="pex">';
    lista.forEach(function(x){
      var b=base.filter(function(y){ return y.n===x.n; })[0], tag="";
      if(!b) tag='<em class="add">nuovo · '+esc((nuovi[x.n]||"per "+(x.perG||meta(x.n).g)).replace(/^per /,""))+'</em>';
      else if(x.s>b.s) tag='<em class="add">+'+(x.s-b.s)+' · '+esc((piu[x.n]||"").replace(/^per /,""))+'</em>';
      else if(x.s<b.s) tag='<em class="cut">−'+(b.s-x.s)+'</em>';
      h+='<li><b>'+x.s+'×</b><span>'+esc(x.n)+'</span>'+tag+'</li>';
    });
    base.filter(function(b){ return !lista.some(function(x){ return x.n===b.n; }); }).forEach(function(b){ h+='<li class="via"><b>–</b><span>'+esc(b.n)+'</span><em class="cut">tolto</em></li>'; });
    h+='</ul>';
    var tolti=(e.cambi||[]).filter(function(c){ return c.tipo==="via"||c.tipo==="meno"; }), motivi={};
    tolti.forEach(function(c){ motivi[c.perche]=1; });
    if(tolti.length) h+='<div class="xs mut mt4">Serie tolte: '+esc(Object.keys(motivi).join("; "))+'.</div>';
    if(!(e.cambi||[]).length) h+='<div class="xs" style="margin-top:4px;color:var(--ok)">Nessuna modifica: entra nei '+e.t+'′ e il bilancio della settimana è già a posto.</div>';
    h+='</div>';
  });
  var bil=bilancioDa(PS.g);
  h+='<div class="eyebrow" style="margin:16px 0 6px">Bilancio a fine settimana · serie dure per gruppo</div>'+barreBilancio(bil);
  var sp=statoPrevisto(w, PS.sedute, bil), SP=STATO_SETT[sp];
  h+='<div class="stprev" style="border-color:'+SP.c+'"><span>Se fai queste sedute la settimana è</span><b style="color:'+SP.c+'">'+SP.t+'</b></div>';
  if(typeof aerobRigaPiano==="function" && w===weekOf(today())) h+=aerobRigaPiano(w, PS.sedute, {dispo:PS.dispo, tempo:PS.tempo});
  if(sp==="rotta"){
    var c30=giorniRestano(w).filter(function(d){ return PS.dispo[d]==="no"; }), sm=Object.keys(bil.gruppi).filter(function(g){ return bil.gruppi[g].tot<minMant(g)-0.01; });
    h+='<div class="flag disc mt8">⚠<div><b>'+esc(sm.join(", "))+' '+(sm.length>1?'restano':'resta')+' sotto il mantenimento.</b> '+(c30.length? 'Mezz\'ora a corpo libero in un giorno che hai segnato occupato può bastare.<button class="btn sm w100 mt8" data-a="p30">Aggiungi 30′ a corpo libero</button>' : 'Non restano giorni: la catena riparte la prossima settimana.')+'</div></div>';
  } else if(bil.buchi.length && PS.sedute.length && !scaricoSett(w)) h+='<div class="flag info mt8"><b>!</b><div>'+esc(bil.buchi.join(", "))+' '+(bil.buchi.length>1?'restano':'resta')+' sotto il minimo: la settimana è in mantenimento, non piena. Più tempo in un giorno o un giorno in più li chiude.</div></div>';
  var gs=giorniSenzaPesi();
  if(gs!=null && gs>=10 && PS.sedute.length && PS.sedute.every(function(e){ return e.l!=="casa"; }))
    h+='<div class="flag disc mt8">⚠<div>Sono '+gs+' giorni senza carichi pesanti e nessuna seduta con i pesi in programma. Per la forza massima servono: se puoi, tieni almeno una seduta a casa con i pesi.</div></div>';
  h+='<div class="xs mut mt12">Come sceglie: prova tutte le combinazioni di sedute e giorni e tiene quella che lascia meno gruppi sotto il minimo, distanzia le sedute che lavorano gli stessi muscoli e sta nei tempi. Al massimo 10 serie per gruppo nella stessa seduta.</div>';
  h+='<button class="btn mt12" data-a="pricalcola">Ricalcola da capo</button>'+
    '<button class="btn pri mt8" data-a="psave">Salva il piano</button>'+
    '<button class="btn mt8" data-a="pics">Salva e metti a calendario</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
function pianoSalva(){
  if(!PS) return;
  S.dispo=S.dispo||{}; S.dispo[PS.w]=Object.assign({}, PS.dispo);
  S.tempo=S.tempo||{}; S.tempo[PS.w]=Object.assign({}, PS.tempo);
  if(PS.n && typeof strutturaLibera==="function" && strutturaLibera(PS.w)) strutturaImposta(PS.w, PS.n);
  var gia=seduteDelPiano(PS.w).filter(function(e){ return e.stato==="fatta"||e.stato==="riposo"; }).map(function(e){ return {data:e.data,d:e.d,l:e.l,ora:e.ora}; });
  S.pianoSett=S.pianoSett||{};
  S.pianoSett[PS.w]={ts:Date.now(), da:"app", nota:"", sedute:gia.concat(PS.sedute.map(function(e){ return {data:e.data, d:e.d, l:e.l, ora:e.ora, t:e.t, agg:e.agg, ser:e.ser, via:e.via}; }))};
  cfgTocca("settimane");
  var ok=save(); if(SYNC.on()) doPush(false);
  return ok;
}

/* ---------- la catena e la seduta jolly (regole 7 e 81) ---------- */
var STATO_SETT={piena:{t:"piena", c:"var(--ok)"}, tenuta:{t:"mantenimento", c:"var(--glow)"}, rotta:{t:"sotto", c:"var(--alert)"}, aperta:{t:"in corso", c:"var(--mut)"}};
/* le sette barre dei gruppi: pieno = fatto, chiaro = previsto, tacca = mantenimento */
function barreBilancio(bil){
  return '<div class="card" style="padding:10px 12px">'+
    Object.keys(bil.gruppi).map(function(g){ var r=bil.gruppi[g], max=Math.max(r.max*1.15, r.tot, 1), ferma=gruppoFermo(g), col=ferma?"var(--dim)":r.stato==="ok"?"var(--ok)":r.stato==="sotto"?(r.tot<minMant(g)-0.01?"var(--alert)":"var(--amb)"):"var(--amb)";
      return '<div class="gr"><div class="nm">'+g+'</div><div class="tr"><div class="zn" style="left:'+r1(r.min/max*100)+'%;width:'+r1((r.max-r.min)/max*100)+'%"></div>'+
        '<div class="fl" style="width:'+r1(Math.min(100,r.fatte/max*100))+'%;background:'+col+'"></div>'+
        '<div class="fl pv" style="left:'+r1(Math.min(100,r.fatte/max*100))+'%;width:'+r1(Math.min(100-r.fatte/max*100, r.prev/max*100))+'%;background:'+col+'"></div>'+
        '<div class="zn" style="left:'+r1(minMant(g)/max*100)+'%;width:2px;background:var(--dim)"></div></div>'+
        '<div class="vl" style="color:'+col+'">'+dec(Math.round(r.tot*2)/2)+' <span>'+(ferma? 'riposo' : '/'+r.min+'–'+r.max)+'</span></div></div>'; }).join("")+fermiNota()+
    '<div class="xs mut mt8">Pieno = già fatto · chiaro = previsto · tacca = mantenimento (un terzo del minimo). Fascia verde = 10-20 serie (core 6-12), serie dure, indirette a metà.</div></div>';
}
/* la seduta jolly del piano: oggi, nel tempo e nel luogo scelti, dai gruppi piu' indietro (regola 81).
   E' una delle sedute che mancano, accorciata o allungata dal generatore; se quella seduta
   era in programma un altro giorno, si sposta a oggi. Dalla 5.8 e' la seconda scelta della
   scheda («Seduta X del piano»): la prima e' la jolly a bisogni, qui sotto. */
var JOLLY_LUOGHI=[["casa","casa","Casa · pesi"],["casa","corpo","Casa · corpo libero"],["fuori","bande","Fuori · bande"],["fuori0","corpo","Fuori · niente"]];
/* vicino a un pasto: niente esercizi a testa in giu' o che comprimono l'addome (regole 52 e 81) */
/* 5.13: anche gli esercizi segnati «rifl» nella libreria (compreso chi arriva da Markour) */
function vicinoPastoNo(n){ return /push-up|plank|rdl|hip hinge|pullover|bird-dog|dead bug|knee raise|crunch/i.test(n) ||
  (typeof libInfo==="function" && libInfo(n).av.indexOf("rifl")>=0); }
function sedutaJolly(t, posto, l, pasto){
  var w=weekOf(today()), d=today(), dispo={}, tempo={}, forza={};
  dateSettimana(w).forEach(function(x){ dispo[x]=(x===d)? (posto||"casa") : "no"; });
  tempo[d]=tempoVicino(t||30); forza[d]=l||"casa";
  var g=generaSettimana(w, {dispo:dispo, tempo:tempo, forza:forza, escludi: pasto? vicinoPastoNo : null});
  return g.sedute[0] || null;
}
function seduta30(){ return sedutaJolly(30, "casa", "corpo", false); }
function avviaJolly(sd){
  if(!sd){ toast("Nessuna seduta del piano da fare oggi: apri la jolly per gli esercizi che mancano"); return; }
  var w=weekOf(today()), p=pianoSett(w);
  /* entra nel piano: le saltate escono, la stessa seduta in un altro giorno si sposta a oggi */
  var keep=seduteDelPiano(w).filter(function(e){ return e.stato!=="saltata" && !(e.d===sd.d && (e.stato==="futura"||e.stato==="oggi")); })
    .map(function(e){ return {data:e.data, d:e.d, l:e.l, ora:e.ora, t:e.t, agg:e.agg, ser:e.ser, via:e.via}; });
  S.pianoSett=S.pianoSett||{};
  S.pianoSett[w]={ts:Date.now(), da:(p&&p.da)||"app", nota:(p&&p.nota)||"", sedute:keep.concat([{data:sd.data, d:sd.d, l:sd.l, ora:sd.ora, t:sd.t, agg:sd.agg, ser:sd.ser, via:sd.via}])};
  S.tempo=S.tempo||{}; S.tempo[w]=S.tempo[w]||{}; S.tempo[w][sd.data]=sd.t;
  cfgTocca("settimane");
  startSession(sd.d, false, false, sd.l, listaSeduta(sd));
  if(S.draft) S.draft.jolly=true;
}
/* il corpo libero da 30': la seduta del piano se ne manca una, altrimenti la jolly a bisogni */
function avvia30(){ var sd=seduta30(); if(sd) return avviaJolly(sd); JS={t:30, i:1, pasto:false, modo:"bisogni", lista:null}; jollySheet(); }

/* ---------- 5.8 · la jolly a bisogni (decisa da Filippo il 10/12/2026) ----------
   «Anche se abbiamo delle sedute standard, devo poter adattare le sedute ogni volta: la jolly
   vede tutto quello che e' stato fatto e propone esercizi incrementali, anche nella stessa
   giornata, per bilanciare il lavoro a completamento della settimana.»
   Parte dalle serie dure gia' fatte nella settimana piu' quelle che il piano prevede nei giorni
   dopo (fattePerOggi) e aggiunge una serie alla volta dove vale di piu': prima i gruppi sotto
   il mantenimento, poi quelli sotto il minimo, poi, se resta tempo, i gruppi piu' bassi, mai
   oltre meta' della fascia (da 10 serie a settimana si cresce di piu': Schoenfeld 2017; ma
   ogni serie in piu' rende un po' meno: Pelland 2026, preprint). Gli esercizi vengono da RIEMPI: gia' nel piano o nelle sue alternative.
   Lo stesso giorno di un'altra seduta: niente composti pesanti e niente esercizi gia' fatti
   oggi (restano complementari, isolamento e core). Ogni esercizio ha 2-4 serie.
   Non copre una seduta del piano: si salva come seduta J e le sedute che restano si riadattano. */
var JOLLY_SERIE=[2, 4], JOLLY_TIPI={comp:0, compl:1, iso:2, core:3};
function jollyValore(t, g){
  var r=TGT[g]; if(!r || gruppoFermo(g)) return 0;
  if(t<minMant(g)-0.01) return 5;
  if(t<r[0]-0.01) return 3;
  if(t<(r[0]+r[1])/2-0.01) return 1-0.6*(t-r[0])/(r[1]-r[0]);
  return 0;
}
/* quanto vale aggiungere k serie di n con i totali tot */
function jollyGuadagno(n, k, tot){
  var g=meta(n).g, v=0;
  for(var j=0;j<k;j++){
    v+=jollyValore((tot[g]||0)+j, g);
    (IND[n]||[]).forEach(function(g2){ v+=0.5*jollyValore((tot[g2]||0)+0.5*j, g2); });
  }
  return v;
}
function jollyOggi(){ var o=today(); return S.sess.filter(function(s){ return s.date===o && !isRest(s); }); }
/* gli esercizi che la jolly puo' usare con quell'attrezzo */
function jollyCandidati(g, attrezzo, pasto){
  var o=today(), giaOggi=jollyOggi().length>0, fatti={};
  S.log.forEach(function(r){ if(r.date===o) fatti[r.ex]=1; });
  return ((RIEMPI[g]||{})[attrezzo]||[]).filter(function(n){
    return EX[n] && !esclusoGen(n) && !(pasto && vicinoPastoNo(n)) && !(giaOggi && (meta(n).t==="comp" || fatti[n]));
  });
}
function jollyVoce(n, s, perG, perche){ var d=defPerNome(n); return Object.assign(d, {s:s, sPiano:d.s||3, perG:perG, perJ:perche}); }
function jollyOrdina(lista){
  return lista.map(function(x, i){ return [x, i]; }).sort(function(a, b){
    var ta=JOLLY_TIPI[meta(a[0].n).t], tb=JOLLY_TIPI[meta(b[0].n).t];
    return ((ta==null?2:ta)-(tb==null?2:tb)) || (a[1]-b[1]); }).map(function(p){ return p[0]; });
}
function jollyBisogni(t, attrezzo, pasto, w){
  w=w||weekOf(today());
  var lim=tempoVicino(t||30)*TOLL, tot=Object.assign({}, fattePerOggi(w)), lista=[];
  var serve=function(g){ return (tot[g]||0)<TGT[g][0]-0.01; };
  for(var it=0; it<60; it++){
    var best=null;
    Object.keys(TGT).forEach(function(g){
      var prova=function(k, n, add){
        var v=jollyGuadagno(n, add, tot)/add; if(v<=0.01) return;
        var nuova=lista.map(function(x){ return Object.assign({}, x); });
        if(k>=0) nuova[k].s+=add; else nuova.push(jollyVoce(n, add, g, serve(g)? "manca" : "in più"));
        if(minutiSeduta(nuova)>lim+0.01) return;
        var gap=TGT[g][0]-(tot[g]||0), sc=[v, gap, k>=0? 1 : 0];
        if(!best || cortaMeglio([-sc[0], -sc[1], -sc[2]], [-best.sc[0], -best.sc[1], -best.sc[2]])>0) best={sc:sc, lista:nuova, n:n, add:add};
      };
      lista.forEach(function(x, k){ if(x.perG===g && x.s<JOLLY_SERIE[1]) prova(k, x.n, 1); });
      var nu=jollyCandidati(g, attrezzo, pasto).filter(function(n){ return !lista.some(function(x){ return x.n===n; }); })[0];
      if(nu) prova(-1, nu, JOLLY_SERIE[0]);
    });
    if(!best) break;
    lista=best.lista; aggiungiTot(tot, {n:best.n}, best.add);
  }
  return jollyOrdina(lista);
}
/* «Bicipiti 8 → 10»: i gruppi sotto il minimo a fine settimana senza la jolly */
function jollyManca(w){
  var tot=fattePerOggi(w||weekOf(today()));
  return Object.keys(TGT).filter(function(g){ return (tot[g]||0)<TGT[g][0]-0.01; })
    .map(function(g){ return {g:g, t:tot[g]||0, min:TGT[g][0], mant:(tot[g]||0)<minMant(g)-0.01}; });
}
/* in Oggi la jolly in vista solo quando la settimana non si chiude da sola: un gruppo resta sotto
   il minimo e non restano sedute in piano ne' giorni liberi, o le sedute della settimana sono fatte */
function jollyDaProporre(w){
  w=w||weekOf(today());
  var m=jollyManca(w); if(!m.length) return [];
  var f=fineSettimana(null, w), st=statoSettimana(w);
  return (f.ultima || (!f.futuro && st.real>=st.target))? m : [];
}

/* ---------- la scheda della jolly ---------- */
var JS={t:30, i:0, pasto:false, modo:"bisogni", lista:null};
/* modo: «piano» dal tasto della seduta di oggi (la seduta del piano nel tempo che hai);
   dalle altre entrate parte da quello che manca */
function jollyApri(modo){
  if(typeof malOggi==="function" && malOggi()){ toast("Oggi hai segnato un malanno: niente jolly finché non passa"); return; }
  var w=weekOf(today()), dv=dispoGiorno(w, today());
  JS={t:tempoVicino(tempoGiorno(w, today())<=60? tempoGiorno(w, today()) : 60), i:(dv==="fuori"?2:dv==="fuori0"?3:0), pasto:false, modo:(modo==="piano"||modo==="bisogni")? modo : null, lista:null};
  if(JS.t>45) JS.t=30;
  if(jollyOggi().length) JS.t=Math.min(JS.t, 30);
  jollySheet();
}
/* la seduta del piano spostata a oggi conta una volta sola: senza la stessa seduta nei giorni dopo */
function jollyFinePiano(sd){ return sd? fineSettimana(listaSeduta(sd), null, sd.d) : null; }
function jollyRiga(x, k){
  return '<li class="jrow"><span class="f1"><b>'+esc(x.n)+'</b><span class="xs mut">'+esc((x.perG||meta(x.n).g)+(x.perJ==="in più"? ' · in più' : x.perJ? ' · manca' : ''))+'</span></span>'+
    '<span class="jser"><button data-a="jsm" data-v="'+k+'" aria-label="Una serie in meno">−</button><b>'+x.s+'×</b><button data-a="jsp" data-v="'+k+'" aria-label="Una serie in più">+</button></span>'+
    '<button class="jx" data-a="jsx" data-v="'+k+'" aria-label="Togli '+esc(x.n)+'">✕</button></li>';
}
function jollySheet(){
  var w=weekOf(today()), L=JOLLY_LUOGHI[JS.i], oggi=jollyOggi(), giaOggi=oggi.length>0;
  var sd=giaOggi? null : sedutaJolly(JS.t, L[0], L[1], JS.pasto);
  if(!JS.lista) JS.lista=jollyBisogni(JS.t, L[1], JS.pasto, w);
  var manca=jollyManca(w), senza=fineSettimana(null), conB=fineSettimana(JS.lista), conP=jollyFinePiano(sd);
  /* la scelta di partenza: quello che manca; la seduta del piano solo se lascia meno gruppi
     sotto il mantenimento o il minimo, o se non manca va bene così */
  if(!JS.modo){
    JS.modo="bisogni";
    if(sd && conP){ var qb=cortaQualita(conB.tot).slice(0,2), qp=cortaQualita(conP.tot).slice(0,2); if(cortaMeglio(qp, qb)>0 || !JS.lista.length) JS.modo="piano"; }
  }
  if(JS.modo==="piano" && !sd) JS.modo="bisogni";
  var h='<div class="eyebrow amb">Seduta jolly</div><h2 class="jh2">Quanto tempo hai?</h2>'+
    '<div class="sm mut">'+(giaOggi? 'Oggi hai già fatto '+esc(oggi.map(function(s){ return s.day==="J"? "una jolly" : "la "+s.day; }).join(" e "))+': la jolly aggiunge solo complementari, isolamento e core, diversi da quelli di oggi.'
      : 'La jolly guarda tutto quello che hai fatto nella settimana e quello che il piano prevede nei giorni dopo, e propone quello che serve a chiuderla.')+'</div>'+
    '<div class="seg mt12 c6">'+TEMPI.map(function(t){ return '<button class="'+(JS.t===t?"on":"")+'" data-a="jt" data-v="'+t+'"><b>'+t+'′</b></button>'; }).join("")+'</div>'+
    '<div class="seg mt8 c2">'+JOLLY_LUOGHI.map(function(x,i){ var q=x[2].split(" · "); return '<button class="'+(JS.i===i?"on":"")+'" data-a="jl" data-v="'+i+'"><b>'+esc(q[0])+'</b><span>'+esc(q[1])+'</span></button>'; }).join("")+'</div>'+
    '<label class="sm jpasto"><input type="checkbox" data-a="jp"'+(JS.pasto?" checked":"")+'> Ho mangiato da meno di 2 ore</label>'+
    (JS.pasto? '<div class="xs c-att mt4">Regola 52: meglio aspettare. Intanto la seduta non ha esercizi a testa in giù o che comprimono l\'addome.</div>' : '');
  /* cosa manca alla settimana */
  h+='<div class="eyebrow mt12">'+(senza.ultima || senza.futuro? 'Cosa manca alla settimana' : 'Cosa manca finora')+'</div>'+
    (manca.length? '<div class="jman">'+manca.map(function(m){ return '<span class="'+(m.mant?"mant":"")+'">'+esc(m.g)+' '+dec(r1(m.t))+' → '+m.min+'</span>'; }).join("")+'</div>'
      : '<div class="xs mut mt4">Con quello che hai fatto'+(senza.futuro? ' e le sedute in piano' : '')+' tutti i gruppi arrivano al minimo: le serie in più vanno ai gruppi più bassi, fino a metà fascia.</div>');
  if(sd) h+='<div class="seg mt12 c2"><button class="'+(JS.modo==="bisogni"?"on":"")+'" data-a="jm" data-v="bisogni"><b>Quello che manca</b><span>esercizi scelti per la settimana</span></button>'+
    '<button class="'+(JS.modo==="piano"?"on":"")+'" data-a="jm" data-v="piano"><b>Seduta '+esc(sd.d)+' del piano</b><span>adattata al tempo</span></button></div>';
  var lista, fine, pronta;
  if(JS.modo==="piano"){
    lista=listaSeduta(sd); fine=conP; pronta=true;
    var cs=contributi(lista), prim=Object.keys(cs).sort(function(a,b){ return cs[b]-cs[a]; }).slice(0,3);
    h+='<div class="psr mt12"><div class="sm fw8">Seduta '+esc(sd.d)+' adattata · circa '+Math.round(minutiSeduta(lista))+'′</div>'+
      '<div class="xs mut mt4">Lavora '+prim.map(function(g){ return g+' '+dec(cs[g]); }).join(', ')+'. Se era in programma un altro giorno, si sposta a oggi.</div><ul class="pex">'+
      lista.map(function(x){ return '<li><b>'+x.s+'×</b><span>'+esc(x.n)+'</span></li>'; }).join("")+'</ul></div>';
  } else {
    lista=JS.lista; fine=conB; pronta=lista.length>0;
    var min=Math.round(minutiSeduta(lista)), lim=JS.t*TOLL;
    if(lista.length){
      h+='<div class="psr mt12"><div class="between"><div class="sm fw8">Quello che manca · circa '+min+'′</div><button class="lnk xs" data-a="jr">Ricalcola</button></div>'+
        '<ul class="jlist">'+lista.map(jollyRiga).join("")+'</ul>'+
        (minutiSeduta(lista)>lim+0.01? '<div class="xs c-att mt4">Più lunga dei '+JS.t+'′ scelti: togli una serie o scegli più tempo.</div>' : '')+'</div>';
    } else {
      h+='<div class="card flat mt12 ta-c"><div class="sm mut">'+(manca.length? 'In '+JS.t+'′ con questo attrezzo non entra niente di utile: prova più tempo o un altro luogo.'
        : 'La settimana è già bilanciata: tutti i gruppi sono almeno a metà fascia. Oggi è recupero; se vuoi muoverti, una camminata svelta.')+'</div></div>';
    }
    var giaL=lista.map(function(x){ return x.n; }), alt=[];
    manca.map(function(m){ return m.g; }).concat(Object.keys(TGT).filter(function(g){ return !manca.some(function(m){ return m.g===g; }); })).forEach(function(g){
      jollyCandidati(g, L[1], JS.pasto).forEach(function(n){ if(giaL.indexOf(n)<0 && alt.indexOf(n)<0) alt.push(n); }); });
    if(alt.length) h+='<details class="inc mt8"><summary>Aggiungi un esercizio</summary><div class="jadd">'+
      alt.slice(0,10).map(function(n){ return '<button data-a="jsa" data-v="'+esc(n)+'">+ '+esc(n)+' <span class="mut">'+esc(meta(n).g)+'</span></button>'; }).join("")+'</div></details>';
  }
  if(pronta){
    var meglio=cortaMeglio(cortaQualita(fine.tot), cortaQualita(senza.tot))>0;
    h+='<div class="xs mt8 mut"><b>'+fineEtichetta(senza)+' senza la jolly:</b> '+esc(fineTesto(senza))+'</div>'+
      '<div class="xs mt4 '+(fine.sotto.length? 'c-att' : 'c-ok')+'"><b>Con la jolly:</b> '+esc(fineTesto(fine))+(meglio? '' : ' · uguale')+'</div>'+
      '<div class="xs mut mt8">Serie a RIR 1-3. Le serie contano nella settimana; dopo il salvataggio le sedute che restano nel piano si adattano.</div>'+
      '<button class="btn pri mt12" data-a="jgo">Inizia</button>';
  }
  h+='<button class="btn mt8" data-a="jaltro">Mettila in un altro giorno</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
function jollyAvvia(){
  var L=JOLLY_LUOGHI[JS.i];
  if(JS.modo==="piano"){ closeSheet(); avviaJolly(sedutaJolly(JS.t, L[0], L[1], JS.pasto)); return; }
  var lista=(JS.lista||[]).filter(function(x){ return x.s>0; });
  if(!lista.length){ toast("Niente da fare oggi: la settimana è già bilanciata"); return; }
  closeSheet();
  startSession("J", false, false, L[1], lista.map(function(x){ return Object.assign({}, x); }));
  if(S.draft){ S.draft.jolly=true; save(); }
}
/* le modifiche alla jolly prima di iniziare: serie, togli, aggiungi, ricalcola */
function jollyModifica(a, v){
  var l=JS.lista||[], k=+v;
  if(a==="jsm" && l[k]){ l[k].s=Math.max(1, l[k].s-1); }
  else if(a==="jsp" && l[k]){ l[k].s=Math.min(6, l[k].s+1); }
  else if(a==="jsx" && l[k]){ l.splice(k, 1); }
  else if(a==="jsa" && v && !l.some(function(x){ return x.n===v; })){ var g=meta(v).g, m=jollyManca().some(function(z){ return z.g===g; });
    l.push(jollyVoce(v, JOLLY_SERIE[0], g, m? "manca" : "in più")); JS.lista=jollyOrdina(l); }
  else if(a==="jr"){ JS.lista=null; }
  jollySheet();
}
function giorniRestano(w){
  return dateSettimana(w).filter(function(d){ return giorniFa(d)<0 || (giorniFa(d)===0 && !S.sess.some(function(x){ return x.date===d && !isRest(x); })); });
}
/* in Oggi, al posto della prossima seduta quando il piano della settimana e' fatto */
function cardSettimanaFatta(w, s, next){
  var ten=(s.stato==="tenuta"), col=STATO_SETT[s.stato].c;
  var h='<div class="card" style="border-color:'+col+'"><div class="eyebrow" style="color:'+col+'">Settimana '+STATO_SETT[s.stato].t+(s.ok?' ✓':'')+'</div>'+
    '<h2 style="margin:5px 0 6px">'+(s.stato==="piena"? 'Tutti i gruppi al minimo' : ten? 'Mantenimento raggiunto' : 'Il piano della settimana è finito')+'</h2>'+
    '<div class="sm mut">'+(s.stato==="piena"? 'Con '+s.real+(s.real===1?' seduta':' sedute')+' hai già il minimo di serie dure in tutti e 7 i gruppi. Il recupero fa parte del programma.'
      : (s.sotto.length? 'Restano sotto il minimo di serie: '+esc(s.sotto.join(", "))+'.' : ''))+'</div>';
  if(typeof malOggi==="function" && malOggi()) return h+'</div>';
  if(s.stato!=="piena") h+='<button class="btn mt12" data-a="jolly">Se hai tempo · Quanto tempo hai?</button>'+
      '<div class="xs mut mt8">Seduta jolly: l\'app la costruisce dai gruppi che mancano. Facoltativa.</div>';
  else h+=jollyExtra()+(next? '<button class="btn sm ghost w100 mt8" data-a="open" data-d="'+next+'">Oppure il giorno '+next+' del piano</button>' : '');
  return h+'</div>';
}
/* 5.11 · la jolly anche a settimana chiusa (richiesta di Filippo del 20/12/2026): «ho completato la
   settimana e volevo allenarmi mezz'ora a corpo libero sui gruppi che hanno lavorato meno».
   Con tutti i gruppi al minimo la jolly aggiunge serie ai gruppi piu' bassi, fino a meta' fascia
   (jollyValore). Niente jolly con un malanno segnato stamattina. */
function jollyExtra(){
  if(typeof malOggi==="function" && malOggi()) return '';
  return '<button class="btn mt12" data-a="jolly" data-v="bisogni">Se hai tempo · Quanto tempo hai?</button>'+
    '<div class="xs mut mt8">Seduta jolly, facoltativa: serie in più ai gruppi più bassi della settimana, fino a metà fascia, nel tempo e nel luogo che scegli, anche a corpo libero.</div>';
}
/* in Oggi, quando a fine settimana qualche gruppo resterebbe sotto il mantenimento */
function cardRischio(w, rs){
  if(!rs || !rs.serve) return "";
  return '<div class="flag disc mt12">⚠<div><b>A fine settimana '+esc(rs.gruppi.join(", "))+' '+(rs.gruppi.length>1?'resterebbero':'resterebbe')+' sotto il mantenimento.</b> '+
    'Anche una seduta jolly breve basta.'+
    ((typeof malOggi==="function" && malOggi())? '' : '<button class="btn sm w100 mt8" data-a="jolly">Quanto tempo hai?</button>')+
    '<button class="btn sm ghost" style="margin-top:6px;width:100%" data-a="piano">Oppure scegli un altro giorno</button></div></div>';
}
/* nel pianificatore: un giorno occupato diventa 30' a corpo libero, il piu' lontano dalle altre sedute */
function piano30(){
  var w=PS.w, cand=giorniRestano(w).filter(function(d){ return PS.dispo[d]==="no"; });
  if(!cand.length) return;
  var usati=PS.sedute.map(function(e){ return s2d(e.data).getTime(); }).concat(S.sess.filter(function(x){ return x.w===w && !isRest(x); }).map(function(x){ return s2d(x.date).getTime(); }));
  var dist=function(d){ var t=s2d(d).getTime(); return usati.length? Math.min.apply(null, usati.map(function(u){ return Math.abs(u-t); })) : 0; };
  cand.sort(function(a,b){ return dist(b)-dist(a); });
  var d=cand[0]; PS.dispo[d]="casa"; PS.tempo[d]=30; PS.forza[d]="corpo";
  pianoCalcola(); pianoSheet(); toast(GG_NOME[ggDi(d)]+" "+d.slice(0,5)+": 30′ a corpo libero");
}
function statoPrevisto(w, sedute, bil){
  var real=S.sess.filter(function(s){ return s.w===w && !isRest(s); }).length, tot=real+(sedute||[]).length;
  if(tot>=1 && !bil.buchi.length) return "piena";
  if(tot>=1 && Object.keys(bil.gruppi).every(function(g){ return bil.gruppi[g].tot>=minMant(g)-0.01; })) return "tenuta";
  return "rotta";
}

/* ---------- per il coach: piano, disponibilita', bilancio, formato ---------- */
function giornoTesto(w, d){ var po=dispoGiorno(w,d); return ggDi(d)+" "+({casa:"casa",fuori:"fuori-bande",fuori0:"fuori-niente",no:"no"}[po]||po)+(po==="no"?"":" "+tempoGiorno(w,d)+"′"); }
function sedutaTestoCoach(e){ var c=cambiTesto(e); return ggDi(e.data)+" "+e.data.slice(0,5)+" "+e.d+" "+(MOD_NOME[e.l]||e.l).toLowerCase()+(e.t?" "+e.t+"′":"")+(e.stato?" ["+e.stato+"]":"")+(c.length?" ("+c.join("; ")+")":""); }
function briefingPiano(){
  var w=weekOf(today()), L=[], sed=seduteDelPiano(w), ch=(S.chiusure||{})[w]||{};
  L.push("PIANO DELLA SETTIMANA "+w);
  if(typeof strutturaDi==="function"){ var stN=strutturaDi(w);
    L.push("- struttura: "+(picco(w)? "settimana di picco (E1-E2)" : stN? stN+" sedute total body ("+TB_CHIAVI[stN].join(", ")+", fatte con gli esercizi di "+giorniBase().join("-")+")" : giorniBase().length+" sedute ("+giorniBase().join(", ")+")")+
      (strutturaLibera(w)? " · si può ancora cambiare: \"struttura\":2, 3 o 4 nell'op settimana" : "")); }
  if(sed.length) L.push("- piano"+(pianoSett(w).da==="coach"?" del coach":" dell'app")+": "+sed.map(sedutaTestoCoach).join(" · "));
  else L.push("- nessun piano salvato per questa settimana");
  var mancano=giorniSettimana(w).filter(function(d){ return !sedutaCoperta(w,d); });
  var daFare=sed.filter(function(e){ return e.stato==="oggi"||e.stato==="futura"; }).map(function(e){ return e.d+" "+ggDi(e.data); });
  var sw=statoSettimana(w);
  L.push("- stato della settimana (regola 7): "+STATO_SETT[sw.stato].t+" · gruppi al minimo "+(7-sw.sotto.length)+" su 7"+(sw.sottoMant.length? " · sotto il mantenimento: "+sw.sottoMant.join(", ") : ""));
  L.push("- "+(sed.length? "sedute del piano ancora da fare: "+(daFare.join(", ")||"nessuna") : "sedute A-D non ancora coperte: "+(mancano.join(", ")||"nessuna"))+" · giorni che restano: "+dateSettimana(w).filter(function(d){ return giorniFa(d)<=0; }).map(function(d){ return giornoTesto(w,d); }).join(" · "));
  var restano=sed.filter(function(e){ return e.stato==="oggi"||e.stato==="futura"; });
  var g=restano.length? generaSettimana(w, {fisse:restano}) : generaSettimana(w), bil=bilancioDa(g);
  if(!restano.length && g.sedute.length) L.push("- proposta dell'app per i giorni che restano: "+g.sedute.map(sedutaTestoCoach).join(" · "));
  L.push("- bilancio serie dure a fine settimana: "+Object.keys(bil.gruppi).map(function(k){ var r=bil.gruppi[k]; return k+" "+dec(Math.round(r.tot*2)/2)+(r.stato==="sotto"?" (sotto)":r.stato==="sopra"?" (sopra)":""); }).join(" · "));
  var gs=giorniSenzaPesi(); if(gs!=null) L.push("- giorni dall'ultima seduta con i pesi: "+gs);
  if(typeof aerobPiano==="function"){ var ap=aerobPiano(w), ut=ukkTest().slice(-2);
    L.push("- camminate (5.9, solo camminata svelta all'aperto: niente corsa per il reflusso): bersaglio "+ap.t+"′, fatti "+ap.fatti+"′"+(ap.intervalli? ", "+ap.intervalli+" a intervalli" : "")+
      (ap.cam.length? " · prossime: "+ap.cam.map(function(c){ return ggDi(c.data)+" "+c.min+"′"+(c.tipo==="intervalli"? " intervalli" : ""); }).join(", ") : "")+
      " · test 2 km: "+(ut.length? ut.map(function(t){ return t.data+" VO2max "+t.vo2; }).join(" → ") : "mai fatto")+(ukkDovuto()? " (da fare)" : "")); L.push(spTestoCoach(w));
    var sc=scaricoProposta(); if(scaricoSett(w) || scaricoSett(w+1)) L.push("- settimana di scarico scelta (regola 9): "+(scaricoSett(w)? w : w+1)); else if(sc) L.push("- scarico proposto dall'app (regola 9) per la settimana "+sc.w+": "+sc.perche); }
  var w1=w+1, dsp=(S.dispo||{})[w1];
  if(dsp && Object.keys(dsp).length){
    L.push("DISPONIBILITA' SETTIMANA "+w1+" (dalla chiusura): "+dateSettimana(w1).map(function(d){ return giornoTesto(w1,d); }).join(" · ")+(ch.mom?" · momento: "+ch.mom:""));
    var g1=generaSettimana(w1);
    if(g1.sedute.length){ L.push("- proposta dell'app per la settimana "+w1+": "+g1.sedute.map(sedutaTestoCoach).join(" · ")+(g1.fuori.length?" · non entrano: "+g1.fuori.join(", "):""));
      var b1=bilancioDa(g1); if(b1.buchi.length) L.push("- con questa disponibilità restano sotto: "+b1.buchi.join(", ")); }
  } else L.push("DISPONIBILITA' SETTIMANA "+w1+" (dalla chiusura): fuori casa "+((ch.fuori||[]).join(" ")||"nessun giorno")+" · senza tempo "+((ch.occupati||[]).join(" ")||"nessun giorno")+" · giorni scelti per le sedute "+((ch.giorni||[]).join(" ")||"non scelti")+(ch.mom?" · "+ch.mom:""));
  L.push("Formato del piano (da incollare in Coach): {\"nota\":\"…\",\"ops\":[{\"op\":\"settimana\",\"w\":"+w1+",\"nota\":\"…\",\"giorni\":{\"lun\":\"casa 60\",\"mar\":\"fuori 30\",\"mer\":\"no\"},\"sedute\":[{\"g\":\"lun\",\"d\":\"A\",\"l\":\"casa\",\"ora\":\"07:30\",\"t\":60}]}]} · g: lun..dom · d: A B C D (E1 E2 in settimana di picco) · l: casa (pesi), bande, corpo · t: 15, 30, 45, 60 o 90 minuti · picco: true o false (facoltativo: senza, solo E1/E2 = picco, sedute A-D = niente picco) · giorni: casa, fuori (con le bande), fuori0 (senza niente), no. L'app adatta gli esercizi di ogni seduta al tempo e al bilancio dei gruppi; la proposta dell'app qui sopra si può confermare così com'è.");
  return L.join("\n");
}
function pianoRigheStato(w){
  var ch=(S.chiusure||{})[w+1]||{}, sed=seduteDelPiano(w);
  return {piano_prog: sed.map(function(e){ return ggDi(e.data)+" "+e.d+" "+e.l+(e.t?" "+e.t+"′":"")+" "+e.stato; }).join(" · "),
    fuori:(ch.fuori||[]).join(" "), occupati:(ch.occupati||[]).join(" ")};
}
