/* ============================================================
   MODIFICHE IN ATTESA (5.20)
   Una correzione o una cancellazione fatta senza rete non si perde piu'. Prima, alla lettura
   dopo, vinceva il foglio: la seduta corretta tornava com'era e quella cancellata ricompariva.
   Come gia' succedeva per il benessere (dirtyBen):
   - S.sporche = righe corrette qui e non ancora confermate dal foglio: vince il telefono;
   - S.daTogliere = righe cancellate qui e non ancora tolte dal foglio: non rientrano, e la
     cancellazione si ripete finche' il foglio non la conferma.
   ============================================================ */
var ATTESA_CAMPI=["log","sess","mis"];
function segnaRiga(c, k){ S.sporche=S.sporche||{}; (S.sporche[c]=S.sporche[c]||{})[k]=Date.now(); if(S.daTogliere && S.daTogliere[c]) delete S.daTogliere[c][k]; }
function attesaSporche(){ var n=0, s=S.sporche||{}; Object.keys(s).forEach(function(c){ n+=Object.keys(s[c]).length; }); return n; }
function attesaTogli(){ var n=0, s=S.daTogliere||{}; Object.keys(s).forEach(function(c){ n+=Object.keys(s[c]).length; }); return n; }
function attesaTutte(){ return Object.keys(S.dirtyBen||{}).length+attesaSporche()+attesaTogli(); }
/* cancella sul foglio, ora o appena si puo'. true = confermato */
async function togliDalFoglio(mappa){
  if(!SYNC.on()) return false;
  S.daTogliere=S.daTogliere||{};
  Object.keys(mappa).forEach(function(c){ var m=S.daTogliere[c]=S.daTogliere[c]||{}; mappa[c].forEach(function(k){ m[k]=Date.now(); if(S.sporche && S.sporche[c]) delete S.sporche[c][k]; }); });
  await save();
  return inFila(attesaInvia);
}
async function attesaInvia(){
  if(!attesaTogli()) return true;
  var m={}, foto={}; Object.keys(S.daTogliere).forEach(function(c){ var k=Object.keys(S.daTogliere[c]); if(k.length){ m[c]=k; foto[c]=Object.assign({}, S.daTogliere[c]); } });
  try{ await SYNC.pushDelete(m); }catch(e){ return false; }
  Object.keys(foto).forEach(function(c){ Object.keys(foto[c]).forEach(function(k){ if(S.daTogliere[c][k]===foto[c][k]) delete S.daTogliere[c][k];
    if(S.syncHash && S.syncHash[c]) delete S.syncHash[c][k]; }); });
  await save(); return true;
}
(function(){
  var chiave={log:function(r){ return String(r.id||""); }, sess:function(r){ return String(r.id||""); }, mis:function(r){ return String(r.date||""); }, ben:function(r){ return String(r.date||""); }};
  var adotta=SYNC.adopt;
  SYNC.adopt=function(d, t0){
    var via=S.daTogliere||{}, sp=S.sporche||{}, mie={}, d2=Object.assign({}, d);
    Object.keys(chiave).forEach(function(c){
      if(!Array.isArray(d[c])) return;
      var v=via[c]||{}, s=sp[c]||{};
      d2[c]=d[c].filter(function(r){ return !v[chiave[c](r)]; });
      mie[c]={}; if(ATTESA_CAMPI.indexOf(c)>=0) S[c].forEach(function(r){ var k=chiave[c](r); if(s[k]) mie[c][k]=r; });
    });
    var out=adotta.call(this, d2, t0), n=0;
    ATTESA_CAMPI.forEach(function(c){ var m=mie[c]||{}; if(!Object.keys(m).length) return;
      S[c]=ordinaData(S[c].map(function(r){ return m[chiave[c](r)] || r; }));
      Object.keys(m).forEach(function(k){ n++; if(S.syncHash && S.syncHash[c]) delete S.syncHash[c][k]; }); });
    this.pending+=n;
    return out;
  };
  var push=_pushNow, pull=_pullNow;
  _pushNow=async function(loud){
    if(SYNC.on()) await attesaInvia();
    var foto=JSON.parse(JSON.stringify(S.sporche||{})), ok=await push(loud);
    /* confermate: si toglie il segno solo a quelle non cambiate nel frattempo */
    if(ok && Object.keys(foto).length){ Object.keys(foto).forEach(function(c){ Object.keys(foto[c]).forEach(function(k){ if(S.sporche[c] && S.sporche[c][k]===foto[c][k]) delete S.sporche[c][k]; }); }); await save(); }
    return ok;
  };
  _pullNow=async function(loud){ if(SYNC.on()) await attesaInvia(); return pull(loud); };
  var bt=benTouch; benTouch=function(date){ if(S.daTogliere && S.daTogliere.ben) delete S.daTogliere.ben[date]; return bt(date); };
})();
