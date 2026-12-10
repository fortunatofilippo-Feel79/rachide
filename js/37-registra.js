/* ============================================================
   5.7 · REGISTRA CON IL TASTO + (proposta 48, approvata il 10/12/2026)
   Un tasto + accanto alla barra delle schede, separato da loro, in tutte
   le schede tranne la seduta a schermo intero: sta sotto il pollice e non
   copre i contenuti. Apre: il pasto dell'ora (gli altri a un tocco),
   mattino, sera, dolore, peso e misure, camminata. Ogni voce apre lo
   stesso modulo dell'agenda di Oggi; dolore e camminata sono il pezzo
   del benessere di oggi che li riguarda (il salvataggio tiene gli altri campi).
   ============================================================ */
function piuOra(){ var d=new Date(); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
function piuVoci(){
  var b=benOn(today()), dm=dolDi(b||{}, "dolmz", "dolm"), lm=ultimoValido(S.mis), gm=lm? giorniDa(lm.date) : 99;
  return [
    {a:"benm", t:"Mattino", d:mattinaFatta(b)? "fatto ✓" : "HRV, sonno, peso", ok:mattinaFatta(b)},
    {a:"bens", t:"Sera", d:seraFatta(b)? "fatta ✓" : "bruciore, stress, testa", ok:seraFatta(b)},
    {a:"piudol", t:"Dolore", d:Object.keys(dm).length? dolTesto(dm) : "dove e quanto", ok:false},
    {a:"mis", t:"Peso e misure", d:lm? (gm===0? "oggi ✓" : "ultime "+gm+" giorni fa") : "vita, torace, braccio", ok:gm===0},
    {a:"piucam", t:"Camminata", d:(b && b.camm)? b.camm+" dopo i pasti"+(b.svelta? " · svelta ✓" : "") : (b && b.svelta)? "svelta ✓" : "dopo i pasti o svelta", ok:!!(b && b.svelta)}
  ];
}
function piuApri(){
  CIB_DAY=0;
  var g=cibDay(), mk=cibPastoOra(g), it=g[mk]||[];
  var h='<div class="eyebrow">Registra · '+piuOra()+'</div><h2 class="my4-12">Cosa segni?</h2>'+
    '<button class="piup" data-a="pasto" data-m="'+mk+'"><span class="f1"><b>'+esc(meal(mk).n)+'</b><span class="sm mut">'+
      (it.length? 'già '+esc(macTxt(cibSomma(it)))+' · aggiungi' : 'il pasto di quest\'ora')+'</span></span><b class="c-act" aria-hidden="true">›</b></button>'+
    '<div class="pills fwrap mt8">'+MEALS.filter(function(m){ return m.k!==mk; }).map(function(m){
      return '<button class="pill" data-a="pasto" data-m="'+m.k+'">'+esc(m.n)+'</button>'; }).join("")+'</div>'+
    '<div class="piug">'+piuVoci().map(function(v){
      return '<button class="piuv'+(v.ok? " ok" : "")+'" data-a="'+v.a+'"><b>'+esc(v.t)+'</b><span class="sm '+(v.ok? "c-ok" : "mut")+'">'+esc(v.d)+'</span></button>'; }).join("")+'</div>'+
    '<button class="btn ghost mt12" data-a="x">Chiudi</button>';
  sheet(h);
}
/* il dolore di oggi: lo stesso del benessere del mattino, che le proposte della seduta leggono */
function piuDolore(){
  var b=benOn(today())||{};
  sheet('<div class="eyebrow">Registra · '+piuOra()+'</div><h2 class="my4-8">Dolore di oggi</h2>'+
    '<div class="sm mut">È lo stesso dolore del benessere del mattino: se c\'è già, lo vedi qui e lo correggi. Conta per le proposte della seduta di oggi. In seduta si segna sull\'esercizio, con ⚠.</div>'+
    '<input type="hidden" id="bDate" value="'+isoDay(today())+'">'+
    dolEditor("m", dolDi(b, "dolmz", "dolm"), "Dove e quanto")+
    '<button class="btn pri mt16" data-a="saveben">Salva</button><button class="btn ghost mt8" data-a="x">Annulla</button>');
}
/* le camminate di oggi: gli stessi due campi del benessere della sera */
function piuCamminata(){
  var b=benOn(today())||{}, sv=sveltaSettimana();
  sheet('<div class="eyebrow">Registra · '+piuOra()+'</div><h2 class="my4-12">Camminata</h2>'+
    '<input type="hidden" id="bDate" value="'+isoDay(today())+'">'+
    '<label class="fld"><span class="eyebrow">Camminate dopo i pasti, oggi · bersaglio 2</span><div class="pills" id="bCam">'+
      [0,1,2].map(function(v){ return '<button class="pill '+(b.camm===v? "on" : "")+'" data-c="'+v+'">'+v+'</button>'; }).join("")+'</div></label>'+
    '<label class="fld"><span class="eyebrow">Camminata svelta 30′ · regola 76'+(sv.fatte? ' · '+sv.fatte+' su 3 in 7 giorni' : '')+'</span><div class="pills" id="bSv">'+
      '<button class="pill '+(b.svelta? "" : "on")+'" data-sv="0">No</button><button class="pill '+(b.svelta? "on" : "")+'" data-sv="1">Sì</button></div></label>'+
    '<div class="xs mut mt4">Al ritmo in cui parli ma non canti, almeno 1 h dopo un pasto pieno. Sono gli stessi campi del benessere della sera.</div>'+
    '<button class="btn pri mt16" data-a="saveben">Salva</button><button class="btn ghost mt8" data-a="x">Annulla</button>');
}
