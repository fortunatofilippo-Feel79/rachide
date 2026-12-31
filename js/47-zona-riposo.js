/* ============================================================
   ZONA A RIPOSO (5.20)
   Un comando solo: quale zona, fino a quando. Finche' dura, in tutta l'app (seduta, settimana,
   jolly, riscaldamento, revisione, Percorsi) escono gli esercizi che la caricano; il resto del
   corpo si allena. I minimi di serie dei gruppi fermi scendono con i giorni di riposo, cosi' la
   settimana non risulta persa, e la forza riparte da capo al rientro invece di sembrare in calo.
   Lo metti tu in Oggi, o il coach con {"op":"riposo"}.

   Rientro. Dopo 14 giorni o piu' di riposo: meta' serie la prima settimana, 30% in meno la seconda
   (CSCCa e NSCA, Caterisano 2019, Strength Cond J 41(3):1-23: nasce per atleti fermi da almeno
   due settimane, non e' un protocollo per un infortunio). Dopo 7-13 giorni: una settimana al 30%
   in meno. Sotto i 7 giorni si riprende e basta. Carichi al rientro -20% e -10%, senza salite:
   scelta del progetto, come le zone caricate da ogni schema di movimento qui sotto.
   Non e' un parere medico: quando si riprende dopo un infortunio lo dice il fisioterapista.
   ============================================================ */

/* ---------- quali zone carica un esercizio ---------- */
/* stretto = dove il gesto pesa di piu'; largo = anche dove tiene o stabilizza (zona a riposo o sopra 5) */
var ZONA_PAT={
  spo:{s:"spalla gomito polso", l:"dorsale"}, spv:{s:"spalla gomito polso collo", l:"dorsale lombare"}, dip:{s:"spalla gomito polso", l:"dorsale"},
  tio:{s:"spalla gomito dorsale", l:"polso lombare"}, tiv:{s:"spalla gomito dorsale", l:"polso costole"},
  spalle:{s:"spalla", l:"dorsale collo gomito polso"}, braccia:{s:"gomito polso", l:"spalla"}, carry:{s:"polso", l:"spalla gomito lombare collo"},
  squat:{s:"ginocchio lombare", l:"anca caviglia"}, aff:{s:"ginocchio anca", l:"caviglia"}, hinge:{s:"lombare", l:"anca ginocchio"},
  ponte:{s:"lombare", l:"anca"}, polp:{s:"caviglia", l:""}, core:{s:"lombare", l:"collo costole anca"}
};
/* esercizi che lo schema da solo non descrive: a terra sulle mani, appesi, con la banda davanti */
var ZONA_NOMI=[
  [/plank|bear|bird-dog|renegade/i, "spalla gomito polso"], [/appes|alla torre|parallele|hang/i, "spalla gomito polso"],
  [/pallof|pull-apart/i, "spalla gomito polso"], [/rotazioni toraciche/i, "spalla dorsale costole"], [/cat-cow/i, "polso"],
  [/wall slides|pugni/i, "spalla"], [/retrazione del mento/i, "collo"], [/copenhagen/i, "anca ginocchio"], [/clamshell|camminata laterale|kickback glutei/i, "anca ginocchio"],
  [/leg curl|nordic/i, "ginocchio"], [/marcia sul posto/i, "ginocchio caviglia anca"], [/tibialis/i, "caviglia"]
];
var _ZC={};
function zoneDiEs(n){
  if(_ZC[n]) return _ZC[n];
  var s={}, l={}, metti=function(o, t){ String(t||"").split(" ").forEach(function(z){ if(z) o[z]=1; }); };
  var pd=posDef(n), t=(typeof tecDef==="function")? tecDef(n) : null, no=(pd && pd.no && pd.no.length)? pd.no : (t && t.no)||[];
  no.forEach(function(z){ s[zonaBase(z)]=1; });
  var p=ZONA_PAT[(libInfo(n)||{}).pat];
  if(p){ if(!no.length) metti(s, p.s); metti(l, p.s+" "+p.l); }
  ZONA_NOMI.forEach(function(x){ if(x[0].test(n)) metti(l, x[1]); });
  Object.keys(s).forEach(function(z){ l[z]=1; });
  /* il cache vale solo per i nomi della libreria: gli esercizi del coach possono cambiare scheda */
  var out={s:s, l:l}; if(!(typeof ES_COACH!=="undefined" && ES_COACH[n])) _ZC[n]=out;
  return out;
}
/* l'esercizio carica questa zona? Destra e sinistra valgono uguale. largo: anche dove solo tiene */
function esCarica(n, zona, largo){ var z=zoneDiEs(n); return !!(largo? z.l : z.s)[zonaBase(zona)]; }

/* ---------- i riposi: [{z, dal, al, fine, da}] ----------
   al = ultimo giorno previsto ("" = finche' non la sblocchi); fine = ultimo giorno vero, se l'hai chiuso prima */
var RIENTRO_LUNGO=14, RIENTRO_CORTO=7;
function mieiRiposi(){ return Array.isArray(S.riposi)? S.riposi : []; }
/* i tuoi, piu' quello che il coach ha messo con le patch (se la zona non e' gia' ferma) */
function riposi(){
  var m=mieiRiposi(), c=riposoCoach(); if(!c || m.some(function(r){ return zonaBase(r.z)===zonaBase(c.z) && ripAttivo(r, today()); })) return m;
  return m.concat([c]);
}
function ripGiorni(a, b){ return Math.round((s2d(b)-s2d(a))/86400000); }
function ripPiu(d, n){ var x=s2d(d); x.setDate(x.getDate()+n); return d2s(x); }
function ripUltimo(r){ return r.fine || r.al || ""; }
function ripAttivo(r, d){ var u=ripUltimo(r); return ripGiorni(r.dal, d)>=0 && (!u || ripGiorni(d, u)>=0); }
function riposiAttivi(d){ d=d||today(); return riposi().filter(function(r){ return ripAttivo(r, d); }); }
/* a che punto e' il rientro: {sett 1|2, serie, carico} oppure null */
function ripRientro(r, d){
  var u=ripUltimo(r); if(!u) return null;
  var g=ripGiorni(u, d), durata=ripGiorni(r.dal, u)+1; if(g<1) return null;
  /* dopo un via libera almeno una settimana ridotta, anche se il riposo e' stato corto */
  if(durata<RIENTRO_CORTO && !r.via) return null;
  if(durata>=RIENTRO_LUNGO) return g<=7? {sett:1, di:2, serie:0.5, carico:0.8, r:r} : g<=14? {sett:2, di:2, serie:0.7, carico:0.9, r:r} : null;
  return g<=7? {sett:1, di:1, serie:0.7, carico:0.9, r:r} : null;
}
function zonaFerma(z, d){ var b=zonaBase(z); return riposiAttivi(d).some(function(r){ return zonaBase(r.z)===b; }); }
function riposoFermo(n, d){ var a=riposi(); if(!a.length) return null; return riposiAttivi(d).filter(function(r){ return esCarica(n, r.z, true); })[0] || null; }
function riposoRientro(n, d){
  if(!riposi().length) return null; d=d||today();
  var best=null; riposi().forEach(function(r){ var x=ripRientro(r, d); if(x && esCarica(n, r.z, true) && (!best || x.serie<best.serie)) best=x; });
  return best;
}
/* per il generatore, la jolly e la revisione: a riposo quel giorno, oppure sopra 5 oggi */
function zonaVieta(n, d){
  if(riposoFermo(n, d)) return true;
  if(d && d!==today()) return false;
  var z=dolStop(); return z.length>0 && z.some(function(k){ return esCarica(n, k, true); });
}
var _DS={k:null, v:[]};
function dolStop(){
  var b=benOn(today()), k=today()+"|"+S.ben.length+"|"+S.sess.length+"|"+(b? b.dolmz+"|"+b.dolm : "")+"|"+(S.sess.length? S.sess[S.sess.length-1].dolz : "")+"|"+JSON.stringify(S.proposte||{});
  if(_DS.k===k) return _DS.v;
  var ap=dolAperte();
  _DS={k:k, v:Object.keys(ap).filter(function(z){ return ap[z].v>=DOL_STOP && stoDecisa("zona|"+z+"|"+today())!=="no"; })};
  return _DS.v;
}
function riposoFirma(){ return today()+JSON.stringify(riposi())+dolStop().join(","); }
/* la lista di una seduta quel giorno: senza gli esercizi fermi, piu' corta al rientro */
function riposoLista(lista, d){
  if(!riposi().length) return lista;
  d=d||today();
  return (lista||[]).filter(function(x){ return !riposoFermo(x.n, d); }).map(function(x){
    if(x.rientroZ) return x;
    var r=riposoRientro(x.n, d); if(!r) return x;
    return Object.assign({}, x, {s:Math.max(1, Math.ceil((x.s||3)*r.serie)), rientroZ:r.r.z}); });
}
/* al rientro si riparte dal carico di prima del riposo, piu' basso e senza salite */
function riposoCarico(x, d){
  var r=riposoRientro(x.n, d); if(!r || x.b || meta(x.n).sec) return null;
  var u=ripUltimo(r.r), h=hist(x.n).filter(function(q){ return q.load>0 && dataOk(q.date) && ripGiorni(q.date, u)>=0; }); if(!h.length) return null;
  var kg=h[h.length-1].load, st=stepOf(x.n);
  return Math.max(st, Math.min(kg, Math.floor(kg*r.carico/st)*st));
}
/* l'ultimo riposo finito (di almeno 7 giorni) che toccava questo esercizio: da li' si rigiudica la forza */
function riposoFinito(n){
  var u=null; riposi().forEach(function(r){ var f=ripUltimo(r); if(!f || ripGiorni(f, today())<1 || ripGiorni(r.dal, f)+1<RIENTRO_CORTO || !esCarica(n, r.z, true)) return;
    if(!u || s2d(f)>s2d(u)) u=f; });
  return u? ripPiu(u, 1) : null;
}

/* ---------- i minimi di serie nelle settimane con una zona ferma ----------
   Ogni giorno pesa quanto del lavoro del gruppo, nel piano, si puo' ancora fare quel giorno;
   il minimo della settimana e' la media dei sette giorni (sotto un terzo, zero). Spalla ferma tutta la settimana: petto,
   dorso, spalle e braccia a 0, gambe e core come sempre. Il massimo non cambia. */
var TGT_PIANO=null, _TW={};
function riposoPesi(w){
  var k=w+"|"+JSON.stringify(riposi()); if(_TW.k===k && _TW.p===PLAN) return _TW.v;
  var tot={}, si={}, gg=dateSettimana(w);
  if(riposi().length && PLAN) giorniBase().forEach(function(d){ (PLAN[d].ex||[]).forEach(function(x){
    var g=meta(x.n).g, s=x.s||3; if(!TGT[g]) return;
    gg.forEach(function(dt){ var r=riposoFermo(x.n, dt)? 0 : (riposoRientro(x.n, dt)||{serie:1}).serie; tot[g]=(tot[g]||0)+s; si[g]=(si[g]||0)+s*r; }); }); });
  /* se per quel gruppo in casa restano altrettanti esercizi buoni (il core con la spalla ferma), il minimo resta */
  var resta=function(g){ var l=((RIEMPI[g]||{}).casa||[]).filter(function(n){ return EX[n]; }); return l.length>0 && gg.every(function(dt){
    return l.filter(function(n){ return !riposoFermo(n, dt); }).length>=l.length/2; }); };
  var v={}; Object.keys(tot).forEach(function(g){ var p=si[g]/tot[g]; if(p<0.999 && !(resta(g) && !riposi().some(function(r){ return ripRientro(r, gg[3]); }))) v[g]=p<MANT_FRAZ? 0 : p; });
  _TW={k:k, p:PLAN, v:v}; return v;
}
function riposoTgt(w){
  if(!TGT_PIANO) return;
  var p=riposoPesi(w==null? weekOf(today()) : w);
  Object.keys(TGT_PIANO).forEach(function(g){ TGT[g]=[p[g]==null? TGT_PIANO[g][0] : Math.floor(TGT_PIANO[g][0]*p[g]), TGT_PIANO[g][1]]; });
}
/* esegue un conto con i minimi di quella settimana, poi rimette quelli di oggi */
function conSettimana(w, fn){ if(!riposi().length || !TGT_PIANO) return fn(); riposoTgt(w); try{ return fn(); } finally { riposoTgt(); } }
/* gruppi fermi questa settimana, per le scritte */
/* i gruppi senza minimo, per una zona a riposo o perche' il coach l'ha messo a 0: nessuno ne recupera le serie */
function gruppoFermo(g){ return !!(TGT[g] && TGT[g][0]===0 && TGT_BASE[g] && TGT_BASE[g][0]>0); }
function gruppiFermi(){ return Object.keys(TGT).filter(gruppoFermo); }
/* ---------- il riposo messo dal coach con le patch, e il via libera ----------
   Il coach puo' fermare una zona a mano: sedute riscritte o tolte, minimi a 0. Quelle modifiche non
   scadono. L'app le riconosce dalla nota («spalla a riposo …») o dai minimi a 0, tratta la zona come a
   riposo e le sospende tutte insieme quando dai il via libera: il piano torna quello di prima.
   Non le cancella: dallo storico, o da «Rimetti a riposo», tornano. */
var OPS_RIPOSO=["seduta","togliseduta","rimettiseduta","riscaldamento","settimana","nota","add","del","set","sostituisci","ordine"];
function tgtZero(o){ return o.op==="regole" && o.tgt? Object.keys(o.tgt).filter(function(g){ return TGT_BASE[g] && TGT_BASE[g][0]>0 && Array.isArray(o.tgt[g]) && +o.tgt[g][0]===0; }) : []; }
function zonaDaNota(s){
  var m=/\b(spalla|gomito|polso|anca|ginocchio|caviglia)\b(?:\s+(destr|dx|sinistr|sx))?/i.exec(s||"");
  if(!m) return /\b(schiena|lombare)\b/i.test(s||"")? "lombare" : /\bcollo\b/i.test(s||"")? "collo" : "";
  var b=m[1].toLowerCase(), l=(m[2]||"").toLowerCase();
  if(!l){ var ap=Object.keys(dolAperte()).filter(function(z){ return zonaBase(z)===b; })[0]; if(ap) return ap; }
  return b+(/^s/.test(l)? "_sx" : "_dx");
}
/* una seduta riscritta o tolta «a riposo», oppure i minimi a 0 */
function patchRiposo(p){
  if(!p || p.app) return false; var ops=p.ops||[];
  if(ops.some(function(o){ return tgtZero(o).length; })) return true;
  return /\ba riposo\b/i.test(p.nota||"") && !!zonaDaNota(p.nota) && ops.some(function(o){ return ["seduta","togliseduta","del","sostituisci"].indexOf(o.op)>=0; });
}
function opSospesa(p, o){ return !!(p.sosp && patchRiposo(p) && OPS_RIPOSO.indexOf(o.op)>=0); }
/* l'operazione come va applicata: null se sospesa, senza i minimi a 0 se e' una regola */
function opAttiva(p, o){
  if(!p.sosp) return o; if(opSospesa(p, o)) return null;
  var z=tgtZero(o); if(!z.length) return o;
  var t=Object.assign({}, o.tgt); z.forEach(function(g){ delete t[g]; }); return Object.assign({}, o, {tgt:t});
}
function patchFerme(){ return (S.patches||[]).filter(function(p){ return !p.sosp && patchRiposo(p); }); }
/* il riposo del coach come zona ferma, senza data: finisce con il via libera */
var _RC={k:null, v:null};
function riposoCoach(){
  var ps=S.patches||[], k=ps.length+"|"+ps.filter(function(p){ return p.sosp; }).length+"|"+(ps.length? ps[ps.length-1].ts+(ps[ps.length-1].nota||"") : "")+"|"+S.sess.length+"|"+S.ben.length;
  if(_RC.k===k) return _RC.v;
  var f=patchFerme(), z=""; f.forEach(function(p){ z=z||zonaDaNota(p.nota); });
  if(f.length && !z) z=Object.keys(dolAperte())[0]||"";
  _RC={k:k, v:(f.length && z)? {z:z, dal:dataOk(f[0].ts)? f[0].ts : today(), al:"", da:"coach", patch:true} : null};
  return _RC.v;
}
/* finisce il riposo della zona, anche quello del coach: il piano torna quello di prima, con il rientro graduale.
   Lo da' chi si allena quando l'ha ottenuto: nessuna seconda domanda. Un dolore a 0 al mattino non basta. */
function viaLibera(z){
  var ieri=ripPiu(today(), -1), f=patchFerme(), rc=riposoCoach(), b=zonaBase(z||(rc? rc.z : "")), fatto=false;
  var l=mieiRiposi().map(function(r){ if(zonaBase(r.z)!==b || !ripAttivo(r, today())) return r; fatto=true;
    return ripGiorni(r.dal, ieri)<0? null : Object.assign({}, r, {fine:ieri, via:today()}); }).filter(Boolean);
  if(f.length && (!rc || zonaBase(rc.z)===b)){
    if(rc && !fatto && ripGiorni(rc.dal, ieri)>=0) l.push({z:rc.z, dal:rc.dal, al:"", fine:ieri, da:"coach", via:today()});
    f.forEach(function(p){ p.sosp=today(); }); S.patches=S.patches.slice(); cfgTocca("patches"); fatto=true;
  }
  if(!fatto) return false;
  S.riposi=l; PLAN=buildPlan(); riposoCambia(); return true;
}
/* un tocco per sbaglio: la zona torna ferma e le modifiche del coach tornano in vigore */
function viaAnnulla(z){
  var r=mieiRiposi().filter(function(x){ return x.z===z && x.via; }).slice(-1)[0]; if(!r) return false;
  var mie=(S.patches||[]).filter(function(p){ return p.sosp===r.via; });
  mie.forEach(function(p){ delete p.sosp; });
  if(mie.length){ S.patches=S.patches.slice(); cfgTocca("patches"); }
  S.riposi=mieiRiposi().filter(function(x){ return x!==r; });
  if(r.da!=="coach" || !mie.length){ var q=Object.assign({}, r); delete q.fine; delete q.via; S.riposi.push(q); }
  PLAN=buildPlan(); riposoCambia(); return true;
}
/* sotto le barre: perche' un gruppo non ha il minimo, e come torna */
function fermiNota(){
  var f=gruppiFermi(); if(!f.length) return "";
  var r=riposiAttivi()[0];
  return '<div class="fermi"><b>A riposo:</b> '+esc(f.join(", ").toLowerCase())+(r? ' ('+esc(ripTesto(r))+(r.da==="coach"? ', dal coach' : '')+')' : '')+'. Nessun minimo da raggiungere.'+
    (r || patchFerme().length? ' Quando puoi ripartire: <button class="lnk" data-a="vialibera" data-z="'+(r? r.z : "")+'">Sblocca</button>' : '')+'</div>';
}

(function(){
  var bp=buildPlan;
  buildPlan=function(){
    var P=bp.apply(this, arguments), prima=PLAN;
    TGT_PIANO=JSON.parse(JSON.stringify(TGT));
    PLAN=P; try{ riposoTgt(); } finally { PLAN=prima; }
    return P;
  };
  /* una seduta fatta tutta di esercizi fermi non si mette in calendario: il resto sta nelle altre */
  var gs=giorniSettimana; giorniSettimana=function(w){
    var l=gs(w); if(!riposi().length) return l;
    var meta_=dateSettimana(w)[3], t=today(); if(weekOf(t)===w && ripGiorni(meta_, t)>0) meta_=t;
    var vivi=l.filter(function(d){ return S.sess.some(function(s){ return s.w===w && s.day===d; }) || ((PLAN[d]||{}).ex||[]).some(function(x){ return !riposoFermo(x.n, meta_); }); });
    return vivi.length? vivi : l; };
  var ss=statoSettimana; statoSettimana=function(w){ return conSettimana(w, function(){
    var o=ss(w); if(riposi().length) o.fermi=Object.keys(riposoPesi(w)); return o; }); };
  /* la forza: mentre la zona riposa non si giudica, dopo si riparte dal rientro */
  var ri=revInizio; revInizio=function(n, date){ var da=ri(n, date), f=riposoFinito(n); return f && s2d(f)>s2d(da)? f : da; };
  var re=revEsercizio; revEsercizio=function(n){
    var r=riposoFermo(n); return r? {n:n, sedute:0, stato:"riposo", sett:0, dato:"a riposo: "+ripTesto(r)} : re(n); };
  REV_STATO.riposo="a riposo"; STATO_FORZA_COL.riposo="var(--glow)";
  var rg=revGruppi; revGruppi=function(){
    if(!riposi().length) return rg();
    /* la media guarda le ultime due settimane: se una era di riposo vale il minimo piu' basso */
    var w=weekOf(today()), v=[w, w-1, w-2].map(riposoPesi), out=rg();
    out.forEach(function(x){ var p=Math.min.apply(null, v.map(function(q){ return q[x.g]==null? 1 : q[x.g]; })); if(p>=1) return;
      var min=Math.floor(TGT_PIANO[x.g][0]*p); x.range=[min, x.range[1]]; x.fermo=true; if(x.stato==="sotto" && (x.recenti==null || x.recenti>=min)) x.stato="ok"; });
    return out; };
  var rp=revProposte; revProposte=function(day){
    var out=rp(day); if(!riposi().length && !dolStop().length) return out;
    var no=function(n){ return n && n!=="#ordine" && EX[n] && (riposoFermo(n) || riposoRientro(n) || zonaVieta(n)); };
    return out.filter(function(x){ return !no(x.n) && !(x.ops||[]).some(function(o){ return no(typeof o.con==="string"? o.con : (o.con && o.con.n)); }); }); };
  var rd=readiness; readiness=function(x){ var o=rd(x); if(o && (o.ready || o.serie) && riposi().length && (riposoRientro(x.n) || riposoFermo(x.n))) return {ready:false, why:"", cap:false}; return o; };
  /* riscaldamento: fuori le voci che caricano la zona; l'attivazione guarda gli esercizi rimasti */
  var rl=riscLista; riscLista=function(day){ return riposoLista(rl(day), today()); };
  var wd=warmDi; warmDi=function(day){
    var l=wd(day); if(!riposiAttivi().length) return l;
    return l.filter(function(x){ return !riposoFermo(x.fig||x.n) && !riposoFermo(x.n) && !(x.n==="Attivazione del giorno" && riposoFermo(x.fig||"")); }); };
  /* Percorsi (Markour): ferma le voci che usano la zona a riposo */
  var md=mkDoloreOggi; mkDoloreOggi=function(id){
    var u=mkZoneDi(id), out=md(id).filter(function(x){ return !zonaFerma(x.z); });
    riposiAttivi().forEach(function(r){ if(u.indexOf(zonaBase(r.z))>=0) out.push({z:r.z, v:0, da:"", riposo:true, t:ripTesto(r)}); });
    return out; };
})();

/* ---------- testi ---------- */
function ripBreve(d){ return d? d.slice(0,5) : ""; }
function ripTesto(r){ var u=ripUltimo(r); return zonaNome(r.z).toLowerCase()+" a riposo"+(u? " fino al "+ripBreve(u) : ""); }

/* ---------- mettere e togliere ---------- */
function riposoMetti(z, al, da, dal){
  if(!ZONE.some(function(x){ return x[0]===z; }) || z==="altro") return "zona non valida";
  if(al && !dataOk(al)) return "data non valida";
  dal=dal && dataOk(dal)? dal : today();
  if(al && ripGiorni(dal, al)<0) return "la data è passata";
  S.riposi=mieiRiposi().slice();
  var g=S.riposi.filter(function(r){ return r.z===z && ripAttivo(r, today()); })[0];
  if(g){ g.al=al||""; delete g.fine; g.da=da||"tu"; }
  else S.riposi.push({z:z, dal:dal, al:al||"", da:da||"tu"});
  riposoCambia(); return "";
}
function riposoTogli(z){
  var fatto=false, ieri=ripPiu(today(), -1);
  S.riposi=mieiRiposi().map(function(r){ if(r.z!==z || !ripAttivo(r, today())) return r; fatto=true;
    return ripGiorni(r.dal, ieri)<0? null : Object.assign({}, r, {fine:ieri}); }).filter(Boolean);
  if(fatto) riposoCambia(); return fatto;
}
function riposoCambia(){ cfgTocca("riposi"); riposoTgt(); if(typeof settimanaRiadatta==="function") settimanaRiadatta("zona a riposo"); }

/* ---------- il foglio: va con le impostazioni ---------- */
CFG_GRUPPI.riposi=function(){ return mieiRiposi(); };
(function(){ var ca=cfgApplica; cfgApplica=function(g, v){ if(g==="riposi"){ if(Array.isArray(v)){ S.riposi=v; riposoTgt(); } return; } return ca(g, v); }; })();

/* ---------- il coach: {"op":"riposo","z":"polso_sx","al":"20/01/2027"} · {"op":"riposo","z":"polso_sx","fine":true} ---------- */
function riposoControllo(o){
  if(!ZONE.some(function(x){ return x[0]===o.z; }) || o.z==="altro") return "zona sconosciuta (valide: "+ZONE.map(function(x){ return x[0]; }).filter(function(z){ return z!=="altro"; }).join(", ")+")";
  if(o.fine) return riposiAttivi().some(function(r){ return r.z===o.z; })? null : "questa zona non è a riposo";
  if(o.al && (!dataOk(o.al) || ripGiorni(today(), o.al)<0)) return "«al» vuole una data futura, gg/mm/aaaa";
  if(o.dal && !dataOk(o.dal)) return "«dal» vuole una data, gg/mm/aaaa";
  return null;
}
function riposoOp(o){ if(riposoControllo(o)) return; if(o.fine) riposoTogli(o.z); else riposoMetti(o.z, o.al, "coach", o.dal); }
function riposoTestoOp(o){ return o.fine? "Fine del riposo: "+zonaNome(o.z).toLowerCase()+", con rientro graduale"
  : zonaNome(o.z)+" a riposo "+(o.al? "fino al "+o.al : "finché non lo togli")+": fuori gli esercizi che la caricano, il resto del corpo continua"; }
function riposoTestoCoach(){
  var L=[], ap=dolAperte();
  riposiAttivi().forEach(function(r){ L.push("Zona a riposo: "+zonaNome(r.z).toLowerCase()+" dal "+r.dal+(r.al? " al "+r.al : ", senza data di fine")+" (messa da "+(r.da==="coach"? "coach" : "utente")+"). Minimi della settimana: "+Object.keys(TGT).map(function(g){ return g+" "+TGT[g][0]; }).join(", ")); });
  riposi().forEach(function(r){ var x=ripRientro(r, today()); if(x) L.push("Rientro "+zonaNome(r.z).toLowerCase()+": settimana "+x.sett+" di "+x.di+", serie al "+Math.round(x.serie*100)+"%, carichi al "+Math.round(x.carico*100)+"%"); });
  Object.keys(ap).forEach(function(z){ L.push("Dolore aperto: "+zonaNome(z).toLowerCase()+" "+ap[z].v+"/10 ("+ap[z].da+")"); });
  return L;
}

/* ---------- in Oggi ---------- */
/* chiede «è passato?» se il mattino e' gia' salvato senza risposta, o se il riposo e' appena finito */
function riposoCardOggi(){
  var h="", ch=dolDaChiedere();
  riposiAttivi().forEach(function(r){ var u=ripUltimo(r);
    h+='<div class="rip"><button class="ripm" data-a="ripapri" data-z="'+r.z+'"><span class="rip-i" aria-hidden="true">⏸</span><span class="f1"><b>'+esc(zonaNome(r.z))+' a riposo</b><span class="mut">'+(u? 'fino al '+ripBreve(u)+' · '+(ripGiorni(today(), u)===0? 'ultimo giorno' : 'ancora '+ripGiorni(today(), u)+(ripGiorni(today(), u)===1? ' giorno' : ' giorni')) : (r.da==="coach"? 'dal coach, dal '+ripBreve(r.dal) : 'finché non la sblocchi'))+' · il resto si allena</span></span></button><button class="btn sm" data-a="vialibera" data-z="'+r.z+'">Sblocca</button></div>'; });
  riposi().forEach(function(r){ var x=ripRientro(r, today()); if(!x || zonaFerma(r.z)) return;
    h+='<div class="rip"><span class="rip-i" aria-hidden="true">↗</span><span class="f1"><b>'+esc(zonaNome(r.z))+': rientro, settimana '+x.sett+' di '+x.di+'</b><span class="mut">serie al '+Math.round(x.serie*100)+'%, carichi al '+Math.round(x.carico*100)+'%, niente salite</span></span>'+(r.via? '<button class="lnk xs" data-a="viaannulla" data-z="'+r.z+'">Rimetti a riposo</button>' : '')+'</div>';
    var b=dolDi(benOn(today()),"dolmz","dolm"); if(!r.via && ripGiorni(ripUltimo(r), today())<=3 && b[r.z]==null && !ch[r.z]) ch[r.z]={v:null, da:"fine del riposo"}; });
  Object.keys(ch).forEach(function(z){ if(zonaFerma(z)) return;
    h+='<div class="rip chiede"><div class="between"><b>'+esc(zonaNome(z))+(ch[z].v==null? ': come va?' : ': è passato?')+'</b><span class="mut">'+(ch[z].v==null? '' : ch[z].v+'/10 · ')+esc(ch[z].da)+'</span></div>'+
      '<div class="grid2 mt8"><button class="btn sm w100" data-a="dolpass" data-z="'+z+'">Passato</button><button class="btn sm w100" data-a="dolquanto" data-z="'+z+'">Fa ancora male</button></div></div>'; });
  return h;
}
async function dolRispondi(z, v){
  var dt=today(), b=benOn(dt); if(!b){ b={date:dt, w:weekOf(dt)}; S.ben.push(b); }
  var m=dolDi(b,"dolmz","dolm"); m[z]=v; b.dolmz=dolStr(m, true); b.dolm=dolMax(m); benTouch(dt);
  var ok=await save(); closeSheet(); render(); if(SYNC.on()) doPush(false);
  toast(!ok? "NON salvato: apri la rotella ⚙" : v<3? zonaNome(z)+": passato" : v>=DOL_STOP? "Segnato: la seduta è senza quella zona" : "Segnato: "+zonaNome(z).toLowerCase()+" "+v+"/10");
}
function dolQuanto(z){
  var h='<div class="eyebrow amb">'+esc(zonaNome(z))+'</div><h2 class="my4-8">Quanto fa male adesso?</h2><div class="pills scala">';
  for(var v=0;v<=10;v++) h+='<button class="pill" data-a="dolris" data-z="'+z+'" data-v="'+v+'">'+v+'</button>';
  sheet(h+'</div><div class="xs mut mt8">Sotto 3 si continua. Da 3 l\'app propone altri esercizi, sopra 5 toglie quelli che caricano la zona. Se si ripete, fisioterapista (regola 15).</div>'+
    '<button class="btn mt12" data-a="ripapri" data-z="'+z+'">Mettila a riposo per qualche giorno</button><button class="btn ghost mt8" data-a="x">Chiudi</button>');
}
var RIP={z:"", al:""};
function riposoApri(z){
  var r=riposiAttivi().filter(function(x){ return x.z===z; })[0] || (!z && riposiAttivi()[0]);
  RIP={z:z||(r? r.z : ""), al:r? r.al||"" : ripPiu(today(), 13), libero:!!(r && !r.al)}; riposoSheet();
}
function riposoSheet(){
  var z=RIP.z, att=riposiAttivi().filter(function(r){ return r.z===z; })[0];
  var h='<div class="eyebrow amb">Zona a riposo</div><h2 class="my4-8">'+(z? esc(zonaNome(z)) : 'Quale zona fermi?')+'</h2>'+
    '<div class="sm mut">Fuori gli esercizi che la caricano, da entrambi i lati. Il resto del corpo si allena e la settimana conta lo stesso.</div>';
  if(!att) h+=ZONE_GRUPPI.filter(function(g){ return g[0]; }).map(function(g){ return '<div class="kar mt8">'+g[0]+'</div><div class="pills fwrap">'+g[1].map(function(k){
    return '<button class="pill'+(k===z?" on":"")+'" data-a="ripz" data-z="'+k+'">'+esc(zonaNome(k))+'</button>'; }).join("")+'</div>'; }).join("");
  if(z){
    h+='<div class="kar mt12">Fino a quando</div><div class="pills fwrap">'+[[6,"1 settimana"],[13,"2 settimane"],[27,"4 settimane"]].map(function(o){ var d=ripPiu(today(), o[0]);
      return '<button class="pill'+(!RIP.libero && RIP.al===d?" on":"")+'" data-a="ripal" data-v="'+d+'">'+o[1]+'</button>'; }).join("")+
      '<button class="pill'+(RIP.libero?" on":"")+'" data-a="ripal" data-v="">Finché non la sblocco</button></div>'+
      (RIP.libero? '' : '<label class="fld"><span class="eyebrow">Ultimo giorno di riposo</span><input type="date" id="ripData" min="'+isoDay(today())+'" value="'+isoDay(RIP.al)+'"></label>');
    var via=[], tot=0; giorniBase().forEach(function(d){ PLAN[d].ex.forEach(function(x){ if(via.indexOf(x.n)>=0) return; tot++; if(esCarica(x.n, z, true)) via.push(x.n); }); });
    h+='<details class="inc mt12"><summary>Escono '+via.length+(via.length===1? ' esercizio' : ' esercizi')+' del piano</summary><div class="sm mut mt4">'+esc(via.join(" · ")||"nessuno")+'</div></details>'+
      (/^(spalla|gomito|polso)/.test(z)? '<div class="xs mut mt8">Nelle gambe restano gli esercizi con i manubri in mano: se reggerli dà fastidio, passa al corpo libero con «Cambia attrezzi».</div>' : '')+
      '<button class="btn pri mt16" data-a="ripsalva">'+(att? 'Salva la nuova data' : 'Metti a riposo')+'</button>'+
      (att? '<button class="btn mt8" data-a="vialibera" data-z="'+z+'">Sblocca</button><div class="xs mut mt4">Si riparte con meno serie e carichi più bassi, poi come prima. Un dolore a 0 da solo non basta.</div>' : '');
  }
  sheet(h+'<div class="xs mut mt12">Dopo 14 giorni o più si rientra con metà serie, poi 30% in meno (linee CSCCa/NSCA 2019, pensate per atleti fermi, non per un infortunio). Quando riprendere dopo un infortunio lo dice il fisioterapista.</div>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>');
}
async function riposoSalva(){
  var el=document.getElementById("ripData"); if(el && !RIP.libero) RIP.al=fromIso(el.value);
  if(!RIP.z){ toast("Scegli la zona"); return; }
  if(!RIP.libero && !dataOk(RIP.al)){ toast("Scegli la data"); return; }
  var e=riposoMetti(RIP.z, RIP.libero? "" : RIP.al, "tu"); if(e){ toast(e.charAt(0).toUpperCase()+e.slice(1)); return; }
  var ok=await save(); closeSheet(); render(); if(SYNC.on()) doPush(false);
  toast(ok? zonaNome(RIP.z)+" a riposo" : "NON salvato: apri la rotella ⚙");
}
document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return; var a=el.dataset.a, z=el.dataset.z;
  if(a==="ripapri") riposoApri(z||"");
  else if(a==="ripz"){ RIP.z=z; riposoSheet(); }
  else if(a==="ripal"){ RIP.libero=!el.dataset.v; if(el.dataset.v) RIP.al=el.dataset.v; riposoSheet(); }
  else if(a==="ripsalva") riposoSalva();
  else if(a==="vialibera"){ if(!viaLibera(z)) return; save(); closeSheet(); render(); if(SYNC.on()) doPush(false); toast("Sbloccata: rientro graduale"); }
  else if(a==="viaannulla"){ if(!viaAnnulla(z)) return; save(); render(); if(SYNC.on()) doPush(false); toast(zonaNome(z)+" di nuovo a riposo"); }
  else if(a==="dolpass") dolRispondi(z, 0);
  else if(a==="dolquanto") dolQuanto(z);
  else if(a==="dolris") dolRispondi(z, +el.dataset.v);
});
