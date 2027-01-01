/* ============================================================
   RACHIDE — registro allenamento
   I riferimenti clinici stanno nei documenti del progetto, non qui:
   il repository e' pubblico.
   Piano: Piano_Unico_v5 · Guida_Tecnica_v5
   ============================================================ */
/* versione dell'app: deve coincidere con VERSIONE in sw.js (lo controlla un test) */
var VERSIONE_APP = "5.26.0";

/* ---------- catalogo esercizi ---------- */
/* g = gruppo · t = tipo (rec) · uni = unilaterale · sec = misurato in secondi
   tot = il carico e' la somma dei due manubri (Box Squat); negli altri e' per manubrio.
   Nessun tetto (decisione di Filippo del 21/11/2026): oltre i dischi di casa l'app
   dice «servono dischi» (caricoDisponibile in 02-motore.js). */
var EX = {
  "Floor Press manubri":        {g:"Petto",   t:"comp", step:2},
  "Rematore manubri":           {g:"Dorso",   t:"comp", step:2},
  "Shoulder Press manubri":     {g:"Spalle",  t:"comp", step:2},
  "Push-up piedi rialzati con banda":{g:"Petto",t:"compl", band:true},
  "French Press":               {g:"Tricipiti",t:"iso",  step:2},
  "Overhead extension 1 braccio":{g:"Tricipiti",t:"iso", step:2, uni:true},
  "Plank":                      {g:"Core",    t:"core", sec:true},
  "Box Squat":                  {g:"Gambe",   t:"comp", step:2, tot:true},
  "Bulgarian Split Squat manubri":{g:"Gambe", t:"compl",step:2, uni:true},
  "Calf raise monopodalico":    {g:"Gambe",   t:"iso",  uni:true},
  "Band tricep extension":      {g:"Tricipiti",t:"iso", band:true},
  "Side plank":                 {g:"Core",    t:"core", sec:true, uni:true},
  "Rematore manubri (volume)":  {g:"Dorso",   t:"comp", step:2},
  "Pullover manubrio":          {g:"Dorso",   t:"compl",step:2},
  "Floor Press (volume)":       {g:"Petto",   t:"compl",step:2},
  "Push-up":                    {g:"Petto",   t:"compl"},
  "Curl bicipiti manubri":      {g:"Bicipiti",t:"iso",  step:2},
  "Alzate laterali":            {g:"Spalle",  t:"iso",  step:2},
  "Face pull":                  {g:"Spalle",  t:"iso",  step:2},
  "Hip thrust con banda":       {g:"Gambe",   t:"compl",band:true},
  "Split-stance RDL":           {g:"Gambe",   t:"comp", step:2, uni:true},
  "Affondi indietro manubri":   {g:"Gambe",   t:"compl",step:2, uni:true},
  "Hammer Curl":                {g:"Bicipiti",t:"iso",  step:2},
  "Reverse Fly":                {g:"Spalle",  t:"iso",  step:2},
  "Bulgarian split squat 3s":   {g:"Gambe",   t:"compl",uni:true},
  "Pike push-up":               {g:"Spalle",  t:"compl"},
  "Hip hinge una gamba":        {g:"Gambe",   t:"compl",uni:true},
  "Push-up stretti":            {g:"Tricipiti",t:"compl"},
  "Band row seduto":            {g:"Dorso",   t:"comp", band:true},
  "Band row un braccio":        {g:"Dorso",   t:"compl",band:true, uni:true},
  "Band pull-apart":            {g:"Spalle",  t:"iso",  band:true},
  "Band curl bicipiti":         {g:"Bicipiti",t:"iso",  band:true},
  "Hammer curl con banda":      {g:"Bicipiti",t:"iso",  band:true},
  "Dead bug":                   {g:"Core",    t:"core", uni:true},
  /* alternative per la trasferta e le settimane piene (v4) */
  "Push-up piedi rialzati":     {g:"Petto",   t:"compl"},
  "Rematore al telaio della porta":{g:"Dorso", t:"compl", uni:true},
  "Shoulder press con banda":   {g:"Spalle",  t:"compl", band:true},
  "Box squat alla sedia 3s":    {g:"Gambe",   t:"compl"},
  "Curl isometrico asciugamano":{g:"Bicipiti",t:"iso",  sec:true},
  "Alzate laterali con banda":  {g:"Spalle",  t:"iso",  band:true},
  "Y-T-W a busto inclinato":    {g:"Spalle",  t:"iso"},
  "Hip thrust a una gamba":     {g:"Gambe",   t:"compl",uni:true},
  "Affondi indietro":           {g:"Gambe",   t:"compl",uni:true},
  "Band pull-down":             {g:"Dorso",   t:"compl",band:true},
  "Glute bridge":               {g:"Gambe",   t:"iso"},
  /* storici, non più nel piano v5 */
  "Chest Press manubri":{g:"Petto",t:"comp"}, "Incline Press manubri":{g:"Petto",t:"compl"},
  "RDL (Romanian Deadlift)":{g:"Gambe",t:"comp"}, "Bulgarian split squat (BW)":{g:"Gambe",t:"compl",uni:true},
  "Calf raise":{g:"Gambe",t:"iso"}, "Calf raise (BW)":{g:"Gambe",t:"iso"},
  "Rematore un braccio manubrio":{g:"Dorso",t:"compl",uni:true}, "Reverse Fly leggero":{g:"Spalle",t:"iso"},
  "Reverse Fly manubri":{g:"Spalle",t:"iso"}, "Kick back tricipiti":{g:"Tricipiti",t:"iso"},
  "Face pull con banda":{g:"Spalle",t:"iso"}, "Isometria push-up":{g:"Petto",t:"compl",sec:true},
  "Push-up piedi rialzati o deficit":{g:"Petto",t:"compl"}
};

var REST = {comp:150, compl:90, iso:75, core:45};
/* scala reale del set BeMaxx: gialla 4,5 · blu 9,1 · verde 13,6 · nera 18,1 · rossa 22,7 kg */
var BANDS = ["gialla","blu","verde","nera","rossa","rossa+gialla","rossa+blu","rossa+verde","rossa+nera"];
/* oltre la rossa le bande si sommano (maniglie con moschettoni): + gialla 27,2 kg, + blu 31,8, + verde 36,3, + nera 40,8 */

/* ---------- sonno: si scrive in ore.minuti ----------
   «6.40», «6,4» e «6:40» vogliono dire 6 h 40 (decisione di Filippo del 23/10 e del
   21/11/2026). Una cifra dopo il punto sono decine di minuti (6.4 = 6 h 40), due cifre
   sono i minuti (6.47 = 6 h 47). Dentro l'app il sonno vale in ore decimali (6 h 40 =
   6,667), cosi' medie e soglie tornano; sul foglio si scrive sempre in ore.minuti. */
function sonnoOre(v){
  if(v===null || v===undefined || v==="") return null;
  var s=String(v).trim().replace(",",".").replace(/\s*h\s*/i,".");
  var m=s.match(/^(\d{1,2})(?:[.:](\d{1,2}))?\.?$/);
  if(!m){ var f=parseFloat(s); return isFinite(f)? f : null; }
  var h=+m[1], mi=(m[2]===undefined)? 0 : (m[2].length===1? +m[2]*10 : +m[2]);
  if(mi>=60){ var d=parseFloat(s); return isFinite(d)? d : null; }   /* non sono minuti: gia' ore decimali */
  return Math.round((h+mi/60)*1000)/1000;
}
function sonnoMin(h){ return (h===null || h===undefined || h==="" || !isFinite(+h))? null : Math.round(+h*60); }
function sonnoHM(h){ var t=sonnoMin(h); return t===null? "" : Math.floor(t/60)+"."+String(t%60).padStart(2,"0"); }
/* HybridCharge del mattino (0-100, Zepp). Prima del 07/11/2026 c'era la readiness: resta nello storico, non si confronta */
function hcTxt(b){ return (b && b.hc!=null && b.hc!=="") ? String(b.hc) : "–"; }
function sonnoTxt(h){ var t=sonnoMin(h); return t===null? "–" : Math.floor(t/60)+" h "+String(t%60).padStart(2,"0"); }

/* ---------- riscaldamento di base ---------- */
/* Riscaldamento di base, rivisto il 22/12/2026 (5.14) con un confronto fra esperti e studi.
   Le voci le ha scelte il coach nella 5.0, non un fisioterapista: qui sono rivalutate una per una.
   Struttura RAMP (Jeffreys): scaldarsi, attivare e mobilizzare, preparare il gesto della seduta.
   - Marcia sul posto: la fase «Raise», senza saltare (con il reflusso meglio evitare i saltelli: Collings 2003).
   - Cat-cow, bird-dog e side plank: il riscaldamento della schiena di McGill (cat-camel 5-8 cicli,
     «movimento, non allungamento»; dei Big 3 resta fuori il curl-up, che comprime l'addome).
   - Rotazioni toraciche a bacino bloccato sui talloni: mobilita' toracica, presente anche nel programma
     di riscaldamento per le spalle di Andersson 2017 (BJSM).
   - La respirazione costale asimmetrica esce: e' un elemento del metodo Schroth, che va impostato da un
     terapista formato sulla curva della persona. Si rimette con una patch se un terapista la prescrive.
   - Wall slides e rotazioni dei pugni: routine gobba di Markour, step rinforzo; solo nelle sedute con
     spinte o tirate (solo:"alto"). Markour non dice nulla sulla scoliosi: la scelta e' del coach.
     Dose Markour 3 serie; nel riscaldamento 1 (regola Rachide). Testo e fonte: scheda «mk».
   bl: il blocco della voce (gen = scaldarsi, sch = schiena, mk = spalle da Markour, oggi = attivazione). */
var WARM = [
  {n:"Marcia sul posto", d:"45 s · ginocchia alte e braccia che oscillano, senza saltare", bl:"gen"},
  {n:"Cat-cow", d:"6 cicli lenti · è movimento, non allungamento: muovi lo sterno, non la testa", bl:"sch"},
  {n:"Rotazioni toraciche", d:"6 per lato · seduto sui talloni: il bacino resta fermo, gira il torace", bl:"sch"},
  {n:"Bird-dog con pausa 3s", d:"6 per lato · braccio e gamba opposti in linea, il bacino non ruota", bl:"sch"},
  {n:"Side plank", d:"2 da 10 s per lato · sull'avambraccio, corpo in linea; ginocchia a terra se serve", bl:"sch"},
  {n:"Retrazione del mento", d:"45 s, lenta · porta il mento indietro, lo sguardo resta dritto; tieni 3 secondi e lascia", mk:"retrazione-mento", mkDose:"una volta, 45 secondi: è il riscaldamento (regola Rachide)", bl:"sch"},
  {n:"Wall slides", d:"1 serie da 10, lente · gomiti e avambracci alla parete, mani vicine: sali fin dove non senti nulla e torna", mk:"wall-slides", mkDose:"1 serie da 10: è il riscaldamento (regola Rachide)", bl:"mk", solo:"alto"},
  {n:"Rotazioni dei pugni da seduto", d:"1 serie da 20 · gomiti ai fianchi, pugni uniti: ruota i pollici in fuori e apri il petto", mk:"rotazioni-pugni-seduto", mkDose:"1 serie da 20: è il riscaldamento (regola Rachide)", bl:"mk", solo:"alto"},
  {n:"Attivazione del giorno", d:"", bl:"oggi", var:{A:"15 band pull-apart + 10 cerchi braccia", C:"15 band pull-apart + 10 cerchi braccia",
    B:"10 glute bridge + 10 squat lenti", D:"10 glute bridge + 10 squat lenti",
    T1:"10 glute bridge + 10 squat lenti", T2:"15 band pull-apart + 10 cerchi braccia",
    E1:"10 glute bridge + 10 squat lenti", E2:"15 band pull-apart + 10 cerchi braccia"},
   fig:{A:"Band pull-apart", C:"Band pull-apart", T2:"Band pull-apart", E2:"Band pull-apart",
        B:"Glute bridge", D:"Glute bridge", T1:"Glute bridge", E1:"Glute bridge"}}
];
/* secondi indicativi di ogni voce, per la versione guidata: circa 7 minuti con spinte o tirate, 6 senza */
var WARM_SEC = [45, 45, 70, 80, 55, 45, 40, 35, 75];
function warmIAtt(){ for(var i=0;i<WARM.length;i++) if(WARM[i].n==="Attivazione del giorno") return i; return WARM.length-1; }
/* le voci per le spalle servono solo se la seduta ha spinte, tirate o lavoro diretto sulle spalle */
var WARM_ALTO=["spo","spv","dip","tio","tiv","spalle"];
function warmAlto(day){
  var ex=(typeof PLAN!=="undefined" && PLAN && PLAN[day] && PLAN[day].ex) || [];
  return ex.some(function(x){ return x && x.n && typeof libInfo==="function" && WARM_ALTO.indexOf(libInfo(x.n).pat)>=0; });
}

/* ---------- i 4 giorni + 2 trasferte ---------- */
/* s = serie · lo/hi = range rep · L = carico di partenza · b = banda · u = unilaterale */
var BASEPLAN = {
 A:{name:"Spinta e trazione, forza", sede:"Casa", dischi:"20 › 20 › 14 › 16", min:60, ex:[
   {n:"Floor Press manubri", s:4, lo:8, hi:10, L:20, tip:"Discesa contata 3 secondi."},
   {n:"Rematore manubri", s:4, lo:8, hi:10, L:20, tip:"Se la schiena si arrotonda anche di poco, appoggia i pesi. Non finire la serie."},
   {n:"Shoulder Press manubri", s:3, lo:8, hi:10, L:14, tip:"Seduto, schiena appoggiata. Fastidio spalla sn → ferma la serie e attiva il flag."},
   {n:"Push-up piedi rialzati con banda", s:3, lo:10, hi:12, b:"gialla", swap:"Porta i manubri a 16 kg mentre fai questo"},
   {n:"French Press", s:3, lo:10, hi:10, L:16, tip:"Gomiti fermi e stretti. Se si aprono, scendi di 2 kg."},
   {n:"Plank", s:3, lo:60, hi:60, sec:true, tip:"Conta i secondi a voce: non puoi contare in apnea."}
 ]},
 B:{name:"Gambe quadricipiti e core", sede:"Casa", dischi:"28 › 16", min:45, ex:[
   {n:"Box Squat", s:3, lo:8, hi:10, L:28, tip:"Sfiora il box, non ci si siede. Talloni a terra."},
   {n:"Bulgarian Split Squat manubri", s:3, lo:10, hi:10, L:16, u:true, swap:"Manubri a 16 kg", tip:"Se un lato scende meno, quello definisce la profondità di entrambi."},
   {n:"Calf raise monopodalico", s:3, lo:12, hi:12, u:true, tip:"A due gambe eri a RIR 3-4: non allenante."},
   {n:"Band tricep extension", s:2, lo:12, hi:12, b:"rossa"},
   {n:"Side plank", s:3, lo:40, hi:60, sec:true, u:true, asym:true, tip:"Sinistra 60s · destra 40s. Non è un errore: la convessità lombare è a sinistra."}
 ]},
 C:{name:"Volume upper", sede:"Casa", dischi:"20 › 16 › 16 › 16 › 8 › 6 › 6", min:70, ex:[
   {n:"Rematore manubri (volume)", s:4, lo:12, hi:12, L:20, tip:"Dalla rep 9 in poi il busto non deve raddrizzarsi. Meglio 10 pulite che 12 sporche."},
   {n:"Pullover manubrio", s:3, lo:12, hi:12, L:16, tip:"Espira mentre porti il peso dietro: impedisce meccanicamente l'inarcamento lombare."},
   {n:"Floor Press (volume)", s:3, lo:12, hi:12, L:16},
   {n:"French Press", s:3, lo:10, hi:10, L:16},
   {n:"Push-up", s:3, lo:12, hi:15, swap:"Manubri a 8 kg"},
   {n:"Curl bicipiti manubri", s:4, lo:10, hi:10, L:8, tip:"8 kg fissi. A 10 kg la terza serie crolla: prima chiudi 4×10 pulite per due sessioni."},
   {n:"Alzate laterali", s:3, lo:15, hi:15, L:6, swap:"Manubri a 6 kg"},
   {n:"Face pull", s:3, lo:15, hi:15, L:6, tip:"Gomiti alti. Non saltarlo quando la sessione è lunga: è il più protettivo per la spalla."}
 ]},
 D:{name:"Catena posteriore e braccia", sede:"Casa", dischi:"14 › 16 › 16 › 8 › 8 › 6", min:60, ex:[
   {n:"Hip thrust con banda", s:3, lo:12, hi:15, b:"rossa", tip:"Va prima del RDL: i glutei spingono a fresco e la lombare non compensa."},
   {n:"Split-stance RDL", s:3, lo:8, hi:8, L:12, u:true, tip:"80% del peso sulla gamba avanti. Schiena che si arrotonda = stop immediato."},
   {n:"Affondi indietro manubri", s:2, lo:12, hi:12, L:16, u:true, swap:"Manubri a 16 kg"},
   {n:"French Press", s:3, lo:10, hi:10, L:16},
   {n:"Curl bicipiti manubri", s:3, lo:10, hi:10, L:8, swap:"Manubri a 8 kg"},
   {n:"Hammer Curl", s:3, lo:10, hi:10, L:8, tip:"Presa neutra rinforza la presa, che è stata il limite sul RDL."},
   {n:"Reverse Fly", s:3, lo:15, hi:15, L:6, tip:"A 8 kg la spalla sn ha ceduto due volte ad agosto: sali col gradino piccolo e guarda il dolore."}
 ]},
 T1:{name:"Trasferta · spinta e gambe", sede:"Trasferta", dischi:"solo bande", min:40, ex:[
   {n:"Push-up piedi rialzati con banda", s:4, lo:10, hi:12, b:"gialla", tip:"In hotel il rialzo è il bordo del letto o la valigia rigida."},
   {n:"Bulgarian split squat 3s", s:3, lo:12, hi:12, u:true, tip:"Senza manubri lo stimolo viene dalla durata: 3 secondi in discesa."},
   {n:"Pike push-up", s:3, lo:8, hi:10},
   {n:"Hip hinge una gamba", s:3, lo:10, hi:10, u:true, tip:"È l'esercizio in trasferta che più probabilmente rivela l'asimmetria."},
   {n:"Push-up stretti", s:3, lo:10, hi:12},
   {n:"Side plank", s:3, lo:40, hi:60, sec:true, u:true, asym:true}
 ]},
 T2:{name:"Trasferta · trazione e braccia", sede:"Trasferta", dischi:"solo bande", min:40, ex:[
   {n:"Band row seduto", s:4, lo:12, hi:15, b:"rossa"},
   {n:"Band row un braccio", s:3, lo:12, hi:12, b:"nera", u:true, tip:"La misura di asimmetria più pulita che hai in trasferta."},
   {n:"Band pull-apart", s:3, lo:15, hi:15, b:"verde", tip:"Qui è esercizio, non riscaldamento: ritorno rallentato a 3 secondi."},
   {n:"Band curl bicipiti", s:3, lo:12, hi:12, b:"nera"},
   {n:"Hammer curl con banda", s:3, lo:12, hi:12, b:"nera"},
   {n:"Band tricep extension", s:3, lo:12, hi:12, b:"rossa"},
   {n:"Dead bug", s:3, lo:10, hi:10, u:true, tip:"La lombare deve restare schiacciata a terra. È l'unico errore che conta."},
   {n:"Side plank", s:3, lo:40, hi:60, sec:true, u:true, asym:true}
 ]},
 /* settimana di picco: due sedute brevi a tutto corpo. Con l'intensita' mantenuta
    bastano poche serie a settimana per conservare forza e massa (Spiering 2021,
    J Strength Cond Res 35:1449). Le serie sono 2: qui non si cerca la progressione. */
 E1:{name:"Essenziale · spinta e gambe", sede:"Casa", dischi:"20 › 28", min:30, ess:true, ex:[
   {n:"Floor Press manubri", s:2, lo:8, hi:10, L:20, tip:"Settimana di picco: due serie vere, stesso carico, RIR 1-2."},
   {n:"Rematore manubri", s:2, lo:8, hi:10, L:20},
   {n:"Box Squat", s:2, lo:8, hi:10, L:28},
   {n:"Side plank", s:2, lo:40, hi:60, sec:true, u:true, asym:true}
 ]},
 E2:{name:"Essenziale · catena posteriore e spalle", sede:"Casa", dischi:"14 › 12 › 16 › 6", min:30, ess:true, ex:[
   {n:"Shoulder Press manubri", s:2, lo:8, hi:10, L:14, tip:"Settimana di picco: stesso carico, due serie, RIR 1-2."},
   {n:"Split-stance RDL", s:2, lo:8, hi:8, L:12, u:true},
   {n:"Bulgarian Split Squat manubri", s:2, lo:10, hi:10, L:16, u:true},
   {n:"Face pull", s:2, lo:15, hi:15, L:6}
 ]}
};

/* ---------- dove ti alleni oggi: casa, bande, corpo libero ----------
   Ogni esercizio di casa ha un sostituto con lo stesso schema di movimento.
   null = si salta (il suo lavoro e' gia' coperto da un altro esercizio del giorno).
   Le serie restano quelle del piano; ripetizioni e tecnica sono del sostituto,
   che si registra col suo nome: lo storico di casa resta pulito. */
var LUOGHI=[["casa","Pesi","manubri"],["bande","Bande","elastici"],["corpo","Corpo libero","nessun attrezzo"]];
var ALT={
  "Floor Press manubri":            {bande:"Push-up piedi rialzati con banda", corpo:"Push-up piedi rialzati"},
  "Floor Press (volume)":          {bande:"Push-up", corpo:"Push-up"},
  "Rematore manubri":              {bande:"Band row seduto", corpo:"Rematore al telaio della porta"},
  "Rematore manubri (volume)":     {bande:"Band row un braccio", corpo:"Rematore al telaio della porta"},
  "Shoulder Press manubri":        {bande:"Shoulder press con banda", corpo:"Pike push-up"},
  "Push-up piedi rialzati con banda":{corpo:"Push-up piedi rialzati"},
  "French Press":                  {bande:"Band tricep extension", corpo:"Push-up stretti"},   /* tolto dal piano il 04/10 (patch); resta per il piano di base, su cui poggiano le patch */
  "Overhead extension 1 braccio":  {bande:"Band tricep extension", corpo:"Push-up stretti"},
  "Band tricep extension":         {corpo:"Push-up stretti"},
  "Box Squat":                     {bande:"Box squat alla sedia 3s", corpo:"Box squat alla sedia 3s"},
  "Bulgarian Split Squat manubri": {bande:"Bulgarian split squat 3s", corpo:"Bulgarian split squat 3s"},
  "Pullover manubrio":             {bande:"Band row un braccio", corpo:"Rematore al telaio della porta"},
  "Curl bicipiti manubri":         {bande:"Band curl bicipiti", corpo:"Curl isometrico asciugamano"},
  "Hammer Curl":                   {bande:"Hammer curl con banda", corpo:"Curl isometrico asciugamano"},
  "Alzate laterali":               {bande:"Alzate laterali con banda", corpo:"Y-T-W a busto inclinato"},
  "Face pull":                     {bande:"Band pull-apart", corpo:"Y-T-W a busto inclinato"},
  "Reverse Fly":                   {bande:"Band pull-apart", corpo:"Y-T-W a busto inclinato"},
  "Hip thrust con banda":          {corpo:"Hip thrust a una gamba"},
  "Split-stance RDL":              {bande:"Hip hinge una gamba", corpo:"Hip hinge una gamba"},
  "Affondi indietro manubri":      {bande:"Affondi indietro", corpo:"Affondi indietro"},
  "Calf raise monopodalico":       {bande:"Calf raise (BW)", corpo:"Calf raise (BW)"},
  "Kick back tricipiti":           {bande:"Band tricep extension", corpo:"Push-up stretti"},
  /* fuori casa senza bande: le sedute T1 e T2 passano al corpo libero */
  "Band row seduto":               {corpo:"Rematore al telaio della porta"},
  "Band row un braccio":           {corpo:"Rematore al telaio della porta"},
  "Band pull-apart":               {corpo:"Y-T-W a busto inclinato"},
  "Band curl bicipiti":            {corpo:"Curl isometrico asciugamano"},
  "Hammer curl con banda":         {corpo:"Curl isometrico asciugamano"}
};
/* prescrizione delle alternative che non hanno un giorno di trasferta proprio */
var ALTDEF={
  "Push-up piedi rialzati":        {lo:8,  hi:15, tip:"Piedi su letto o sedia bassa. Se arrivi a 15 pulite, rallenta la discesa a 3 secondi."},
  "Rematore al telaio della porta":{lo:10, hi:15, u:true, tip:"Telaio di una porta interna aperta e ferma, mai la porta d'ingresso dell'albergo (regola 26). Più i piedi sono vicini al telaio, più è duro."},
  "Calf raise (BW)":               {lo:15, hi:20, u:true, tip:"Senza peso, una gamba alla volta sul bordo di un gradino: 2 s in allungamento in basso, 1 s in punta."},
  "Shoulder press con banda":      {lo:10, hi:15, b:"verde", tip:"Banda sotto entrambi i piedi. Fastidio alla spalla sinistra: ferma la serie."},
  "Box squat alla sedia 3s":       {lo:12, hi:15, tip:"3 secondi in discesa, 1 secondo di pausa sfiorando la sedia."},
  "Curl isometrico asciugamano":   {lo:20, hi:30, sec:true, tip:"Tieni con tutta la forza: non è una tenuta comoda."},
  "Alzate laterali con banda":     {lo:12, hi:20, b:"gialla", tip:"Ritorno in 2 secondi. Le spalle non salgono alle orecchie."},
  "Y-T-W a busto inclinato":       {lo:8,  hi:12, tip:"Una ripetizione = Y + T + W. Lenta, senza pesi: conta la posizione."},
  "Hip thrust a una gamba":        {lo:10, hi:15, u:true, tip:"Parti dal lato debole e pareggia l'altro su quel numero."},
  "Affondi indietro":              {lo:12, hi:15, u:true, tip:"Discesa in 2 secondi. Senza manubri lo stimolo viene dal tempo."},
  "Band pull-down":                {lo:12, hi:15, b:"verde", tip:"Banda fissata in alto alla porta chiusa."}
};

/* ---------- i tre segnali che fermano la serie ---------- */
var STOPS = [
  "Schiena che si arrotonda su hinge o rematore → appoggia i pesi.",
  "Dolore articolare puntuale (spalla sn su Reverse Fly, Shoulder Press, Alzate) → ferma la serie.",
  "Bruciore o risalita acida → fermati, alzati, respira. Poi verifica: quante ore dall'ultimo pasto?"
];

/* ---------- storico settimane 24-30 (dal tracker v4) ---------- */
/* w|data|giorno|esercizio|lato|banda|carico|reps|rir|top|nota */
var SEED_LOG = ``;

/* w|data|giorno|sede|modalità|durata|energia|riscaldamento|segnale|nota */
var SEED_SESS = ``;

/* w|data|peso|torace|bicipite|coscia|vita|nota */
var SEED_MIS = ``;

/* data|w|reflusso|resp47|camminate|hrv|readiness|sonno|alcol|nota */
var SEED_BEN = ``;
/* ============================================================
   GUIDA TECNICA IN APP — da Guida_Tecnica_v5
   p = setup ed esecuzione (si legge una volta)
   f = devi sentire · e = stai sbagliando se · c = correzione
   (f/e/c sono quello che serve tra una serie e l'altra)
   ============================================================ */
var G = {
"Cat-cow":{p:"A quattro zampe, mani sotto le spalle. Inspira inarcando (sterno avanti), espira arrotondando (mento al petto). 3 secondi per fase.",
 f:"Un'onda che parte dal bacino e arriva al collo, segmento dopo segmento. La zona dorsale alta deve partecipare.",
 e:"Il movimento è tutto nel collo e nella lombare, con la zona fra le scapole ferma.",
 c:"Riduci l'ampiezza del 50% e pensa a muovere lo sterno, non la testa."},
"Rotazioni toraciche":{p:"A quattro zampe, glutei sui talloni per bloccare il bacino. Un braccio passa sotto il corpo, poi si apre verso il soffitto seguendo la mano con lo sguardo.",
 f:"Rotazione libera fra le scapole. Nessun tiro in zona lombare.",
 e:"Il bacino ruota col busto, o senti tirare in basso nella schiena. Con la tua scoliosi è probabile che un lato ruoti meno: non è un errore, è un'informazione.",
 c:"Siediti sui talloni. Sul lato più rigido fai 2 ripetizioni in più, restando più a lungo in posizione invece di forzare l'ampiezza."},
"Bird-dog con pausa 3s":{p:"A quattro zampe, schiena neutra. Estendi braccio e gamba opposta fino a quasi orizzontali, fermati 3 secondi, torna con controllo.",
 f:"Obliqui e muscoli profondi che lavorano per IMPEDIRE la rotazione del bacino. Gluteo della gamba estesa attivo. Nessuna compressione lombare.",
 e:"Il fianco ruota verso il lato della gamba sollevata. Il piede sale sopra il livello dell'anca. Se un lato è nettamente più instabile, è quasi certamente il dislivello pelvico.",
 c:"Bastano 20 cm da terra. Punta il piede verso il pavimento. Se il fianco ruota ancora, estendi solo la gamba."},
"Respirazione costale asimmetrica":{p:"Seduto senza schienale. Mano SINISTRA sulle costole laterali sinistre, mano DESTRA appoggiata passiva sulla zona del gibbo. Inspira 4s spingendo le costole sinistre contro la mano, espira 6-7s.",
 f:"L'espansione laterale sinistra sotto la mano. A destra, in espirazione, uno sgonfiamento verso il centro.",
 e:"Le spalle si alzano in inspirazione. La pancia si gonfia e le costole restano ferme.",
 c:"Mano libera sulla spalla: se si alza, sei in respiro apicale. Riduci il volume d'aria del 30% e pensa alla direzione, non alla quantità."},

"Floor Press manubri":{p:"A terra, ginocchia piegate, gomiti a 45° dal busto (non 90°). Spingi in alto senza bloccare i gomiti. Scendi contando 3 secondi fino a sfiorare il pavimento.",
 f:"Petto e tricipiti nella spinta. Nella discesa lenta un allungamento controllato nel petto. Scapole appoggiate e leggermente ravvicinate.",
 e:"I gomiti sbattono a terra invece di sfiorarla. La schiena forma un ponte marcato. Un braccio arriva in alto prima dell'altro. Senti la spalla davanti più del petto.",
 c:"Gomiti che sbattono: conta i 3 secondi a voce. Un braccio che anticipa: fermati in alto e riallinea prima di scendere. Spalla: avvicina i gomiti al busto."},
"Floor Press (volume)":{p:"Stessa tecnica del Floor Press, carico più leggero, SENZA il tempo di 3 secondi. Qui l'obiettivo è volume.",
 f:"Petto e tricipiti. Il movimento deve restare pulito fino alla dodicesima.",
 e:"Alla terza serie i gomiti sbattono a terra.",
 c:"Riduci a 10 ripetizioni invece di arrivare a 12 sporche."},
"Rematore manubri":{p:"Piedi larghezza anche, busto a 45°, schiena dritta. Tira i manubri ai fianchi, gomiti vicini al busto, scapole strette a fine movimento.",
 f:"Contrazione nel dorso e fra le scapole. I bicipiti lavorano ma non devono dominare.",
 e:"La schiena si arrotonda — il rischio più serio del tuo programma. Il busto si raddrizza per dare slancio. Senti solo i bicipiti. Un lato arriva più in alto.",
 c:"Schiena che si arrotonda: abbassa il carico subito, non finire la serie. Pensa 'gomiti verso le tasche posteriori'. Se un lato è più corto, fermalo lì per tutte le ripetizioni: si pareggia sul lato debole."},
"Rematore manubri (volume)":{p:"Stessa tecnica del rematore. La differenza è mantenere la schiena dritta per tutte e 12 le ripetizioni, non solo le prime otto.",
 f:"Dorso e interscapolari, con la schiena che non si muove mai.",
 e:"Dalla ripetizione 9 in poi il busto inizia a raddrizzarsi: hai finito la serie utile.",
 c:"Fermati a 10 pulite invece di arrivare a 12 sporche."},
"Shoulder Press manubri":{p:"Seduto con schiena appoggiata. Manubri all'altezza delle spalle, gomiti sotto i polsi. Spingi in alto, scendi fino al mento.",
 f:"Deltoidi nella spinta, addome attivo, schiena che resta appoggiata.",
 e:"La lombare si stacca dallo schienale inarcandosi. I manubri vanno dietro la testa. Compare fastidio nella spalla sinistra.",
 c:"Espira durante la spinta, contrai l'addome prima di partire. Lombare che si inarca: torna a 12 kg. Fastidio spalla sinistra: ferma la serie e attiva il flag — è la stessa spalla del Reverse Fly."},
"Push-up piedi rialzati con banda":{p:"Piedi su un rialzo basso. Banda dietro la parte alta della schiena, all'altezza delle scapole, mai sulle vertebre o sul collo, estremità sotto le mani.",
 f:"Petto, soprattutto la parte alta. Carico crescente verso la fine della spinta.",
 e:"Il bacino cede o si alza a punta. Senti la spalla più del petto. La banda scivola verso il collo. I gomiti si aprono in modo diverso.",
 c:"Bacino: stringi glutei e addome, è un plank in movimento. Spalla: il rialzo dei piedi è troppo alto. Banda che scivola: riposizionala sulla parte muscolosa."},
"French Press":{p:"Seduto, schiena appoggiata. Un manubrio con entrambe le mani sopra la testa, gomiti puntati avanti e vicini alla testa. Piega i gomiti dietro la nuca. I gomiti non si muovono.",
 f:"Il tricipite, in particolare il capo lungo, che si allunga in basso e si contrae in alto.",
 e:"I gomiti si aprono lateralmente scendendo — è l'errore che ti ha fatto scrivere 'non sento lavorare bene i tricipiti' il 26/07. La schiena si inarca.",
 c:"Se i gomiti si aprono il carico è troppo alto per il controllo che hai: scendi di 2 kg. Immagina di far passare la testa fra due binari stretti."},
"Plank":{p:"Avambracci sotto le spalle, gomiti a 90°, corpo in linea da testa a talloni.",
 f:"Addome e glutei attivi. Respiro libero. Nessuna pressione allo stomaco.",
 e:"Il bacino cade (senti la lombare) o si alza a triangolo. Trattieni il respiro. Un fianco è più basso dell'altro.",
 c:"Se la lombare si carica, 30 secondi con la linea perfetta valgono più di 60 storti. Conta i secondi a voce: non puoi contare in apnea. Vale doppio per il reflusso."},

"Box Squat":{p:"Davanti a una sedia all'altezza del ginocchio. Scendi spingendo i fianchi indietro fino a SFIORARE il box. Risali spingendo con i talloni.",
 f:"Quadricipiti e glutei nella risalita. Il box dà un riferimento costante di profondità: serve a confrontare i due lati.",
 e:"Ti lasci cadere sul box. Le ginocchia collassano dentro. I talloni si sollevano. Il peso è più su un piede che sull'altro — con 1,3 cm di dislivello è il pattern atteso.",
 c:"Test: appoggia il peso e fai 5 squat a occhi chiusi. A occhi aperti compensi visivamente senza accorgertene. Questo è l'esercizio da filmare da dietro ogni 4 settimane."},
"Bulgarian Split Squat manubri":{p:"Piede posteriore su un rialzo, collo del piede in appoggio. Piede anteriore avanti quanto basta perché il ginocchio resti sopra la caviglia. Scendi a 90°, risali spingendo col piede anteriore.",
 f:"Quadricipite e gluteo della gamba ANTERIORE. Allungamento davanti all'anca posteriore.",
 e:"Spingi col piede posteriore. Il busto si inclina molto avanti. Il ginocchio va dentro. Un lato richiede più equilibrio o scende meno profondo.",
 c:"Se spingi col posteriore, avanza di 10 cm il piede anteriore. Se un lato scende meno, usa QUEL lato per definire la profondità di entrambi."},
"Bulgarian split squat 3s":{p:"Stessa tecnica della versione con manubri. Senza carico lo stimolo viene dal tempo: 3 secondi di discesa controllata.",
 f:"Quadricipite e gluteo della gamba anteriore, con bruciore che arriva dalla durata più che dal carico.",
 e:"Fai 12 ripetizioni con 3 secondi di discesa senza fatica: sei sotto stimolo.",
 c:"Passa a 4 secondi o aggiungi una pausa di 2 secondi in basso."},
"Calf raise (BW)":{p:"Senza peso, fuori casa. Una gamba alla volta, avampiede sul bordo di un gradino e tallone nel vuoto, una mano al muro solo per l'equilibrio. Scendi col tallone in 2 s, sali in punta e tieni 1 s.",
 f:"Il polpaccio, contratto in alto e allungato in basso.",
 e:"Rimbalzi in basso, ti aggrappi al muro, pieghi il ginocchio per aiutarti.",
 c:"Se arrivi a 20 senza fatica allunga la discesa a 3 s e resta 2 s in punta."},
"Calf raise monopodalico":{p:"Su una gamba, avampiede su un rialzo col tallone libero di scendere. Una mano al muro solo per l'equilibrio. Sali sulla punta, pausa 1 secondo, scendi lentamente.",
 f:"Contrazione intensa del polpaccio in alto, allungamento chiaro in basso.",
 e:"Rimbalzi in basso invece di controllare. Ti aggrappi al muro. Il ginocchio si piega per aiutare.",
 c:"Se non arrivi a 12, scendi a 8 ma con pausa piena. Annota se un polpaccio regge sistematicamente meno."},
"Band tricep extension":{p:"In piedi, un'estremità della banda sotto un piede ben piantato, l'altra con entrambe le mani dietro la testa. Gomiti piegati e puntati in alto.",
 f:"Il tricipite isolato, capo lungo.",
 e:"I gomiti si aprono. Il busto dà slancio. Il piede scivola sulla banda: verifica sempre prima di partire.",
 c:"Gomiti stretti, immagina due binari. Se la rossa è troppo dura per tenerli fermi, torna alla nera."},
"Side plank":{p:"Su un fianco, avambraccio esattamente sotto la spalla, gomito a 90°. Solleva il bacino fino alla linea retta e mantieni.",
 f:"Obliqui e quadrato dei lombi del lato A TERRA. Sul sinistro, la sensazione di spingere il fianco verso il soffitto.",
 e:"Il bacino scende progressivamente. Il busto ruota invece di restare di taglio. La spalla d'appoggio si schiaccia verso l'orecchio.",
 c:"Meglio 40s perfetti che 60s col bacino che cala. Sul sinistro, quando la tenuta cede, fermati e recupera 20 secondi: conta il tempo totale. Sinistra più lunga perché la convessità lombare è a sinistra."},

"Pullover manubrio":{p:"A terra, ginocchia piegate. UN manubrio con entrambe le mani, palmi contro il disco superiore, braccia quasi distese sopra il petto. Porta il manubrio dietro la testa in un arco ampio.",
 f:"Allungamento chiaro nel gran dorsale, sotto le ascelle, quando il peso è dietro. Le costole restano basse.",
 e:"La lombare si stacca da terra formando un arco — per te è l'errore più rilevante. Pieghi molto i gomiti. Senti solo le spalle.",
 c:"Espira MENTRE porti il peso dietro: abbassa le costole e impedisce meccanicamente l'inarcamento. Se non basta, fermati dove riesci a tenere la schiena a terra, anche a metà range."},
"Push-up":{p:"Mani poco più larghe delle spalle, corpo in linea da testa a talloni, glutei contratti. Gomiti a 45° dal busto.",
 f:"Petto e tricipiti. Il corpo che si muove come un blocco unico.",
 e:"Il bacino cede o si alza. La testa scende prima del petto. Un gomito si apre più dell'altro.",
 c:"Se non arrivi a 12 pulite, mani su un rialzo: meglio ripetizioni complete facilitate che parziali a terra."},
"Push-up stretti":{p:"Come il push-up ma mani alla larghezza delle spalle o poco meno. Gomiti vicini al busto, non aperti a T.",
 f:"Tricipiti in modo dominante, petto in secondo piano.",
 e:"I gomiti si aprono. I polsi fanno male.",
 c:"Se i polsi danno fastidio, appoggia le mani su due manubri per tenerli neutri."},
"Curl bicipiti manubri":{p:"Seduto o in piedi, gomiti vicini al busto e fermi. Piega portando i manubri alle spalle, scendi controllato in 2 secondi.",
 f:"Bicipite isolato. Nessun coinvolgimento della schiena.",
 e:"La schiena si inarca per dare slancio — da evitare in particolare col tuo quadro lombare. I gomiti scivolano avanti. La discesa è una caduta libera.",
 c:"Appoggia la schiena a un muro: se ti stacchi stai usando slancio. La discesa lenta è metà dello stimolo."},
"Hammer Curl":{p:"Come il curl ma presa NEUTRA: i palmi si guardano. La presa resta neutra per tutto il movimento.",
 f:"La parte esterna del braccio e l'avambraccio. È una sensazione diversa dal curl classico: se è identica, stai ruotando il polso.",
 e:"Il polso ruota in salita. Usi slancio. La discesa è troppo veloce.",
 c:"Ha un bonus per te: rinforza la presa, che è stata il fattore limitante sul RDL. Se scendi in 3 secondi, quel beneficio raddoppia."},
"Alzate laterali":{p:"In piedi, gomiti leggermente piegati e FISSI. Solleva lateralmente fino all'altezza delle spalle, non oltre. Mignolo leggermente più alto del pollice.",
 f:"Il deltoide laterale, il cappuccio della spalla.",
 e:"Le spalle salgono verso le orecchie (lavora il trapezio). Usi slancio con le gambe. Superi l'altezza delle spalle. Il braccio sinistro sale meno o con più fatica.",
 c:"Se le spalle salgono, torna a 4 kg. È l'esercizio dove l'ego costa di più e rende di meno."},
"Face pull":{p:"Busto a 45°, schiena dritta, un manubrio per mano che pende. Tira verso l'ALTEZZA DEL VISO tenendo i gomiti ALTI, aprendo le braccia a fine corsa.",
 f:"Parte posteriore della spalla e zona fra le scapole. Una sensazione larga, non concentrata in un punto.",
 e:"I gomiti scendono sotto la linea delle spalle: diventa un rematore. Senti tirare nel collo.",
 c:"Se senti il collo, abbassa il carico. Pensa 'gomiti verso le pareti laterali', non 'mani verso il viso'. Non saltarlo quando la sessione è lunga: è il più protettivo per la spalla."},

"Hip thrust con banda":{p:"Schiena appoggiata a un divano basso sotto le scapole, piedi larghezza anche, banda appena sopra le ginocchia. Spingi il bacino in alto fino alla linea retta spalle-ginocchia, pausa 1 secondo.",
 f:"Contrazione forte dei glutei in alto. Un lavoro laterale negli abduttori per via della banda.",
 e:"La lombare si inarca invece che il bacino salire. Senti i femorali o la lombare più dei glutei. Le ginocchia collassano dentro.",
 c:"Contrai i glutei PRIMA di iniziare la spinta, mento verso il petto. La linea retta è il massimo, non un punto da superare. Va prima del RDL: i glutei spingono a fresco e la lombare non compensa."},
"Overhead extension 1 braccio":{p:"Seduto sul bordo di una sedia SENZA appoggiare la schiena (il gibbo non tocca lo schienale), addome attivo. Un manubrio in una mano sopra la testa, braccio quasi verticale; l'altra mano sostiene il gomito che lavora. Scendi dietro la testa in 3 secondi tenendo il gomito fermo e puntato in alto, risali espirando. Una serie per lato: alterni sx e dx, il recupero è l'altro braccio. Parti dal lato più debole e pareggia l'altro su quel numero.",
 f:"Il tricipite, soprattutto il capo lungo (parte posteriore del braccio vicino all'ascella), che si allunga in basso e si contrae in alto. Nessuna tensione in collo o lombare.",
 e:"Il gomito si apre o scende in avanti. La schiena si inarca per spingere. Senti la spalla più del tricipite. Il manubrio scende a scatti.",
 c:"Gomito stretto e fermo, mano libera a sostenerlo. Se la schiena si inarca, contrai l'addome prima di partire e scendi di 2 kg. Fastidio alla spalla sinistra: ferma la serie e attiva il flag, come per lo Shoulder Press."},
"Split-stance RDL":{p:"Un piede avanti che porta l'80% del carico, l'altro arretrato 30 cm con SOLO la punta appoggiata. Spingi il bacino INDIETRO, non scendere in basso. I manubri scorrono vicino alla gamba.",
 f:"Allungamento netto nel femorale della gamba ANTERIORE. Lombare neutra e ferma. Glutei che si contraggono nella risalita.",
 e:"La schiena si arrotonda: STOP immediato. Pieghi il ginocchio anteriore per scendere più in basso: è uno squat, non un hinge. Spingi col piede posteriore. Un lato scende molto più dell'altro.",
 c:"Senza video: (1) nel riscaldamento 6 hinge a vuoto con un manico di scopa lungo la schiena, tre contatti (nuca, dorso, sacro): se ne perdi uno hai arrotondato. (2) Test del muro: a 20 cm dal muro, tocca con i glutei senza piegare le ginocchia. Quella è la sensazione. Se un lato scende meno, quel lato definisce la profondità di entrambi. Se non tieni la schiena dritta, 10 kg."},
"Affondi indietro manubri":{p:"Passo INDIETRO (non avanti: riduce lo stress sul ginocchio anteriore), scendi piegando entrambe le ginocchia a 90°, spingi con la gamba ANTERIORE per tornare.",
 f:"Quadricipite e gluteo della gamba anteriore.",
 e:"Il busto si inclina troppo avanti. Il ginocchio anteriore supera la punta del piede. Perdi l'equilibrio lateralmente — se succede sempre dallo stesso lato è informazione, non caso.",
 c:"Allarga leggermente la traiettoria del passo indietro. Guarda un punto fisso davanti a te all'altezza degli occhi."},
"Reverse Fly":{p:"Busto a 45°, schiena dritta, manubri che pendono, gomiti leggermente piegati e fissi. Apri le braccia lateralmente fino all'altezza delle spalle stringendo le scapole.",
 f:"Parte posteriore della spalla e zona interscapolare.",
 e:"Ti raddrizzi per usare slancio. Senti il trapezio alto o il collo. Il braccio sinistro arriva meno in alto o molla a fine serie — è il segnale specifico da monitorare.",
 c:"Se la spalla sinistra dà segnali: FERMA la serie, non finirla, e attiva il flag. Non è un dato da annotare a fine settimana. Ad agosto a 8 kg ha ceduto due volte: sali col gradino più piccolo che hai."},

"Pike push-up":{p:"Da posizione di push-up, cammina coi piedi verso le mani fino a una V rovesciata. Testa fra le braccia, bacino alto. Abbassa la testa verso il pavimento: la traiettoria è verticale.",
 f:"Deltoidi anteriori e tricipiti. È l'equivalente a corpo libero dello Shoulder Press.",
 e:"Il movimento diventa orizzontale come un push-up (bacino troppo basso). La testa va avanti invece che in basso. Senti il collo.",
 c:"Avvicina i piedi alle mani per alzare il bacino. Se è troppo duro, appoggia i piedi più lontano."},
"Hip hinge una gamba":{p:"In piedi su una gamba, l'altra sollevata dietro. Spingi il bacino indietro inclinando il busto avanti: busto e gamba formano una linea. Risali contraendo il gluteo.",
 f:"Femorale e gluteo della gamba d'appoggio. Il core che lavora per non farti ruotare.",
 e:"Il bacino ruota aprendosi verso l'esterno. La schiena si arrotonda. Pieghi troppo il ginocchio d'appoggio.",
 c:"Immagina due fari sulle creste iliache: devono puntare al pavimento per tutto il movimento. È l'esercizio in trasferta che più probabilmente rivela la tua asimmetria."},
"Band row seduto":{p:"Seduto a terra, gambe distese, banda attorno alla pianta dei piedi. Busto eretto. Tira le mani verso i fianchi, gomiti vicini al busto, scapole strette.",
 f:"Dorso e zona fra le scapole.",
 e:"Il busto si inclina indietro per aiutare. La schiena si arrotonda nel ritorno. Senti solo i bicipiti.",
 c:"Siediti contro un muro con la schiena appoggiata: se ti stacchi stai barando. Pensa 'gomiti indietro', non 'mani verso di me'."},
"Band row un braccio":{p:"Seduto o in affondo, banda sotto un piede, una mano sull'estremità, busto leggermente inclinato. Tira verso il fianco senza ruotare il busto.",
 f:"Il dorso del lato che lavora. Il core che impedisce la rotazione.",
 e:"Il busto ruota seguendo il braccio. La spalla si alza. Un lato completa 12 ripetizioni con evidente più facilità dell'altro.",
 c:"Mano libera su una superficie stabile per bloccare il busto. Pareggia sempre sul lato debole. È la misura di asimmetria più pulita che hai in trasferta."},
"Band pull-apart":{p:"Banda con due mani davanti al petto, braccia tese, presa poco più larga delle spalle. Allontana le mani fino quasi a toccare il petto con le braccia distese. In T2 rallenta il ritorno a 3 secondi.",
 f:"Contrazione fra le scapole.",
 e:"La senti nelle spalle davanti, o pieghi i gomiti: la banda è troppo dura o la presa troppo stretta.",
 c:"Allarga la presa o scendi di banda. Il ritorno lento è metà dell'esercizio."},
"Band curl bicipiti":{p:"In piedi, banda sotto entrambi i piedi, gomiti vicini al busto. Il ritorno è la parte importante: 3 secondi.",
 f:"Bicipite, con tensione crescente verso la fine della salita — l'opposto del manubrio, dove è massima a metà.",
 e:"Ti pieghi in avanti quando la banda tira. I gomiti si spostano. Il ritorno è uno scatto.",
 c:"Allarga i piedi sulla banda per aumentare la tensione, restringi per ridurla. Regola così invece di cambiare banda."},
"Hammer curl con banda":{p:"Presa neutra, banda sotto i piedi, gomiti fermi. Ritorno in 3 secondi.",
 f:"Parte esterna del braccio e avambraccio.",
 e:"Il polso ruota. Il ritorno è veloce.",
 c:"Come per il band curl: regola la tensione con la larghezza dei piedi."},
"Dead bug":{p:"Supino, braccia verso il soffitto, ginocchia e anche a 90°. La LOMBARE SCHIACCIATA A TERRA è la posizione di partenza. Abbassa braccio e gamba opposta senza toccare il pavimento. Espira mentre estendi.",
 f:"L'addome profondo che lavora per tenere la schiena a terra. È anti-estensione: il lavoro è nel non muoversi.",
 e:"La lombare si stacca dal pavimento. È l'unico errore che conta: nel momento in cui si stacca, l'esercizio ha smesso di funzionare.",
 c:"Metti una mano sotto la lombare: se senti che si alleggerisce hai perso la posizione. Muovi la gamba di soli 20 cm se serve."}
,
/* ---------- v4: riscaldamento e alternative fuori casa ---------- */
"Glute bridge":{p:"Supino, ginocchia piegate, piedi a terra alla larghezza delle anche, braccia lungo i fianchi. Spingi coi talloni e solleva il bacino fino alla linea spalle-ginocchia, pausa 1 secondo, scendi.",
 f:"Glutei che si contraggono in alto. Addome attivo.",
 e:"La lombare si inarca invece che il bacino salire. Senti i femorali che crampano più dei glutei.",
 c:"Mento verso il petto e contrai i glutei prima di salire. Se crampano i femorali, avvicina i piedi al bacino."},
"Push-up piedi rialzati":{p:"Piedi sul bordo del letto o su una sedia bassa, mani poco più larghe delle spalle, corpo in linea. Scendi in blocco con i gomiti a 45°, spingi.",
 f:"Petto, soprattutto la parte alta, e tricipiti. Il corpo si muove come un blocco unico.",
 e:"Il bacino cede o sale a punta. Senti la spalla più del petto.",
 c:"Rialzo troppo alto se senti le spalle: abbassalo. Bacino: stringi glutei e addome, è un plank che si muove."},
"Rematore al telaio della porta":{p:"Porta aperta e ferma. Afferra il telaio con una mano all'altezza del petto, piedi vicini alla base, corpo dritto inclinato indietro col braccio teso. Tira il petto verso il telaio, torna giù lento.",
 f:"Il dorso del lato che tira, fra la scapola e la colonna.",
 e:"Il bacino cede e il corpo si piega. Il busto ruota seguendo il braccio. Tiri solo col bicipite.",
 c:"Più i piedi sono vicini al telaio più è duro: regola così la difficoltà. Pensa «gomito verso la tasca». Parti dal lato debole e pareggia."},
"Shoulder press con banda":{p:"In piedi sulla banda, piedi alla larghezza delle anche, estremità in mano all'altezza delle spalle. Spingi in alto espirando, scendi controllato fino al mento.",
 f:"Deltoidi e tricipiti. Addome attivo.",
 e:"La lombare si inarca per spingere. Compare fastidio alla spalla sinistra.",
 c:"Contrai addome e glutei prima di spingere. Fastidio alla spalla sinistra: ferma la serie e attiva il flag, come per lo Shoulder Press."},
"Box squat alla sedia 3s":{p:"Davanti a una sedia, braccia avanti per l'equilibrio. Scendi in 3 secondi spingendo i fianchi indietro fino a sfiorare la sedia, pausa 1 secondo senza sederti, risali coi talloni.",
 f:"Quadricipiti e glutei, con bruciore che arriva dalla durata.",
 e:"Ti siedi e scarichi il peso. Le ginocchia cadono dentro. I talloni si alzano.",
 c:"Se 15 sono facili, allunga la discesa a 4 secondi o aggiungi 2 secondi di pausa in basso."},
"Curl isometrico asciugamano":{p:"In piedi sul centro di un asciugamano, un capo per mano, gomiti a 90° accanto al busto. Tira verso l'alto con tutta la forza e tieni il tempo indicato respirando.",
 f:"Bicipiti in contrazione piena, avambracci.",
 e:"Ti inarchi o ti alzi sulle punte per tirare. Trattieni il respiro.",
 c:"Schiena contro il muro. Conta a voce: se non riesci a parlare, molla un po' la tensione."},
"Alzate laterali con banda":{p:"In piedi su una banda leggera, un'estremità per mano, gomiti appena piegati. Solleva lateralmente fino all'altezza delle spalle, scendi in 2 secondi.",
 f:"Il deltoide laterale.",
 e:"Le spalle salgono verso le orecchie. Superi l'altezza delle spalle. Il braccio sinistro sale meno.",
 c:"Se le spalle salgono usa una banda più leggera o allarga i piedi meno. Mignolo appena più alto del pollice."},
"Y-T-W a busto inclinato":{p:"In piedi, ginocchia morbide, busto inclinato a 45° con la schiena dritta. Braccia a Y in alto, poi a T aperte, poi a W coi gomiti piegati indietro. Una ripetizione = le tre lettere, lente.",
 f:"Parte posteriore delle spalle e zona fra le scapole.",
 e:"La schiena si arrotonda o il busto si raddrizza. Senti il collo. Il braccio sinistro arriva meno in alto.",
 c:"Riduci l'inclinazione se la schiena si arrotonda. Senza pesi conta la posizione: tieni 1 secondo ogni lettera."},
"Hip thrust a una gamba":{p:"Scapole sul bordo del letto o di un divano, un piede a terra sotto il ginocchio, l'altra gamba distesa. Spingi col tallone e sali fino alla linea retta spalle-ginocchio, pausa 1 secondo.",
 f:"Gluteo della gamba a terra.",
 e:"Il bacino ruota verso il lato della gamba sollevata. La lombare si inarca.",
 c:"Mani sulle creste iliache: devono restare alla stessa altezza. Parti dal lato debole e pareggia l'altro."},
"Affondi indietro":{p:"In piedi, mani sui fianchi. Passo indietro, scendi in 2 secondi con entrambe le ginocchia a 90°, spingi con la gamba davanti per tornare.",
 f:"Quadricipite e gluteo della gamba davanti.",
 e:"Il busto si inclina avanti. Perdi l'equilibrio sempre dallo stesso lato.",
 c:"Sguardo su un punto fisso all'altezza degli occhi. Se perdi l'equilibrio sempre dallo stesso lato annotalo: è informazione."},
"Band pull-down":{p:"Banda fissata in alto (sopra la porta chiusa), braccia tese verso l'ancoraggio. Tira i gomiti verso i fianchi abbassando le scapole, torna lento.",
 f:"Gran dorsale, sotto le ascelle.",
 e:"Ti pieghi indietro per aiutarti. Le spalle salgono verso le orecchie.",
 c:"Busto fermo, pensa «gomiti nelle tasche posteriori». Ritorno in 2 secondi."},
/* esercizi storici, ancora aggiungibili a una seduta: hanno figura e scheda come gli altri */
"Kick back tricipiti":{p:"Busto quasi orizzontale, schiena piatta, una mano appoggiata a una sedia, ginocchia morbide. Omero parallelo al pavimento accanto al busto, avambraccio che pende. Distendi il braccio indietro fino a dritto, torna fino all'avambraccio verticale.",
 f:"Il tricipite che si contrae a braccio disteso, nella parte posteriore del braccio. La spalla resta ferma.",
 e:"Il gomito scende e il braccio dondola: lavora la spalla, non il tricipite. La schiena si arrotonda. Il manubrio sale con lo slancio.",
 c:"Fissa il gomito più alto della spalla, se ci riesci, e scendi di peso: questo esercizio si fa leggero e lento, con 1 secondo fermo a braccio disteso."},
"Incline Press manubri":{p:"Panca inclinata a 30-45°, schiena e scapole appoggiate, piedi a terra. Manubri ai lati della parte alta del petto, gomiti sotto i manubri. Spingi in alto fino a braccia distese, i manubri si avvicinano sopra le spalle.",
 f:"La parte alta del petto e la spalla davanti. Le scapole restano appoggiate.",
 e:"La lombare si stacca dalla panca. I gomiti si aprono a 90° dal busto. I manubri scendono sotto il petto con le spalle che si arrotolano avanti.",
 c:"Gomiti a 45-60° dal busto, scendi fino a un leggero allungamento del petto e non oltre. Fastidio alla spalla sinistra: ferma la serie e attiva il flag."},
"RDL (Romanian Deadlift)":{p:"Piedi alla larghezza delle anche, ginocchia appena piegate e ferme. Spingi il bacino INDIETRO con la schiena neutra, i manubri scorrono vicino alle gambe. Scendi finché senti l'allungamento dei femorali, poi risali spingendo il bacino avanti.",
 f:"Allungamento netto nei femorali, glutei che si contraggono nella risalita. Lombare neutra e ferma.",
 e:"La schiena si arrotonda: STOP. Pieghi le ginocchia per scendere più in basso: diventa uno squat. I manubri si allontanano dalle gambe.",
 c:"Scendi solo fin dove la schiena resta piatta: per molti è appena sotto il ginocchio. Prova prima il test del muro dello Split-stance RDL."}
};

/* ============================================================
   KPI DI RIFERIMENTO — una sola definizione per app, foglio e coach
   id: chiave stabile (colonna in App_KPI) · come: formula · ok/att:
   soglie lette da kpiValori() · fonte: da dove viene il bersaglio.
   Dove non c'e' una fonte esterna la fonte e' la regola del piano.
   ============================================================ */
var FONTI={
  schoenfeld:{t:"Schoenfeld, Ogborn, Krieger 2017 · J Sports Sci", u:"https://core.ac.uk/download/200371264.pdf"},
  carichi:{t:"Schoenfeld et al. 2017 · carichi leggeri e pesanti, J Strength Cond Res", u:"https://pubmed.ncbi.nlm.nih.gov/28834797/"},
  remmert:{t:"Remmert et al. 2025 · volume per seduta, meta-regressioni (preprint SportRxiv)", u:"https://sportrxiv.org/index.php/server/preprint/view/537"},
  pelland:{t:"Pelland et al. 2026 · volume e frequenza settimanali, meta-regressioni (SportRxiv)", u:"https://sportrxiv.org/index.php/server/preprint/view/460"},
  bickel:{t:"Bickel, Cross, Bamman 2011 · dose per mantenere, Med Sci Sports Exerc 43:1177", u:"https://pubmed.ncbi.nlm.nih.gov/21131862/"},
  kikuchi:{t:"Kikuchi, Nakazato 2017 · push-up e panca a carico pari, J Exerc Sci Fit 15:37", u:"https://pubmed.ncbi.nlm.nih.gov/29541130/"},
  iversen:{t:"Iversen et al. 2021 · allenamento quando il tempo è poco, Sports Med 51:2079", u:"https://pubmed.ncbi.nlm.nih.gov/34125411/"},
  suprak:{t:"Suprak et al. 2011 · quota del peso nel push-up, J Strength Cond Res 25:497", u:"https://pubmed.ncbi.nlm.nih.gov/20179649"},
  bazvalle:{t:"Baz-Valle et al. 2022 · J Hum Kinet 81:199", u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877/"},
  pelland:{t:"Pelland et al. 2024 · meta-regressioni volume e frequenza", u:"https://bibbase.org/network/publication/joshuapelland-jacobremmert-zacrobinson-sethhinson-michaelzourdos-theresistancetrainingdoseresponsemetaregressionsexploringtheeectsofweeklyvolumeandfrequencyonmusclehypertrophyandstrengthgain-2024"},
  singer:{t:"Singer et al. 2024 · Front Sports Act Living", u:"https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/text"},
  morton:{t:"Morton et al. 2018 · Br J Sports Med 52:376", u:"https://bjsm.bmj.com/content/52/6/376"},
  iraki:{t:"Iraki et al. 2019 · Sports 7:154", u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC6680710/"},
  weidner98:{t:"Weidner, Cranston, Schurr, Kaminsky 1998 · The effect of exercise training on the severity and duration of a viral upper respiratory illness, Med Sci Sports Exerc 30:1578", u:"https://pubmed.ncbi.nlm.nih.gov/9813869/"},
  dick14:{t:"Dick, Diehl 2014 · Febrile illness in the athlete, Sports Health", u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC4000470"},
  soi24:{t:"Special Olympics International 2024 · Guidelines for training and competition of athletes with fever", u:"https://media.specialolympics.org/resources/sports-essentials/guidance/SOI-Guidelines-For-Training-and-Competition-of-Athletes-with-Fever.pdf"},
  barrios16:{t:"Barrios, Martin-Biggers, Quick, Byrd-Bredbenner 2016 · Reliability and criterion validity of self-measured waist, hip, and neck circumferences, BMC Med Res Methodol", u:"https://bmcmedresmethodol.biomedcentral.com/articles/10.1186/s12874-016-0150-2"},
  nice:{t:"NICE · rapporto vita/altezza sotto 0,5", u:"https://www.nice.org.uk/news/articles/keep-the-size-of-your-waist-to-less-than-half-of-your-height-nice--recommends"},
  plews:{t:"Plews · HRV, media mobile a 7 giorni (tesi AUT)", u:"https://openrepository.aut.ac.nz/handle/10292/7122"},
  aasm:{t:"AASM e SRS 2015 · almeno 7 ore negli adulti", u:"https://www.aasm.org/resources/pdf/adultsleepdurationconsensus.pdf"},
  paluch:{t:"Paluch et al. 2022 · Lancet Public Health 7:e219", u:"https://doi.org/10.1016/S2468-2667(21)00302-9"},
  silbernagel:{t:"Silbernagel et al. 2007 · pain-monitoring model", u:"https://search.pedro.org.au/search-results/record-detail/18389"},
  spiering:{t:"Spiering et al. 2021 · J Strength Cond Res 35:1449", u:"https://pubmed.ncbi.nlm.nih.gov/33629972/"},
  mcmaster:{t:"McMaster et al. 2013 · Sports Med 43:367", u:"https://pubmed.ncbi.nlm.nih.gov/23529287/"},
  sandercock:{t:"Sandercock, Bromley, Brodie 2005 · Med Sci Sports Exerc 37:433 (allenamento aerobico e HRV, meta-analisi)", u:"https://pubmed.ncbi.nlm.nih.gov/15741842/"},
  buffey:{t:"Buffey et al. 2022 · Sports Med 52:1765", u:"https://link.springer.com/content/pdf/10.1007/s40279-022-01649-4.pdf"},
  gollwitzer:{t:"Gollwitzer e Sheeran 2006 · implementation intentions", u:"https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f"},
  drake:{t:"Drake et al. 2013 · caffeina 0, 3 o 6 ore prima di dormire, J Clin Sleep Med 9:1195", u:"https://pubmed.ncbi.nlm.nih.gov/24235903/"},
  brooks:{t:"Brooks e Lack 2006 · durata del pisolino dopo una notte corta, Sleep 29:831", u:"https://pubmed.ncbi.nlm.nih.gov/16796222/"},
  balban:{t:"Balban et al. 2023 · respirazione strutturata e sospiro ciclico, Cell Rep Med 4:100895", u:"https://pubmed.ncbi.nlm.nih.gov/36630953/"},
  acg:{t:"Katz et al. 2022 · linea guida ACG sul reflusso, Am J Gastroenterol 117:27", u:"https://pubmed.ncbi.nlm.nih.gov/34807007/"},
  schuit:{t:"Schuitenmaker et al. 2022 · posizione nel sonno e reflusso notturno, Am J Gastroenterol 117:346", u:"https://doi.org/10.14309/ajg.0000000000001588"},
  montreal:{t:"Vakil et al. 2006 · definizione di Montreal della malattia da reflusso, Am J Gastroenterol 101:1900", u:"https://pubmed.ncbi.nlm.nih.gov/16928254/"},
  aragon:{t:"Schoenfeld e Aragon 2018 · proteine per pasto, J Int Soc Sports Nutr 15:10", u:"https://pubmed.ncbi.nlm.nih.gov/29497353/"},
  who2020:{t:"Bull et al. 2020 · linee guida OMS su attività fisica e sedentarietà, Br J Sports Med 54:1451", u:"https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7719906/"},
  oja91:{t:"Oja et al. 1991 · test dei 2 km per la forma cardiorespiratoria degli adulti sani, Int J Sports Med 12:356", u:"https://pubmed.ncbi.nlm.nih.gov/1917218/"},
  laukkanen00:{t:"Laukkanen et al. 2000 · il test dei 2 km rileva i cambi dopo l'allenamento, Int J Sports Med 21:113", u:"https://www.thieme-connect.com/products/ejournals/abstract/10.1055/s-2000-8872"},
  kodama09:{t:"Kodama et al. 2009 · forma cardiorespiratoria e mortalità, meta-analisi, JAMA 301:2024", u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2951585"},
  murtagh15:{t:"Murtagh et al. 2015 · camminare e fattori di rischio, meta-analisi, Prev Med 72:34", u:"https://pubmed.ncbi.nlm.nih.gov/25579505/"},
  nemoto07:{t:"Nemoto et al. 2007 · camminata a intervalli nei 40-60enni, Mayo Clin Proc 82:803", u:"https://pubmed.ncbi.nlm.nih.gov/17605959/"},
  clark89:{t:"Clark et al. 1989 · reflusso durante corsa, bici e pesi, JAMA 261:3599", u:"https://jamanetwork.com/journals/jama/article-abstract/377776"},
  garber11:{t:"Garber et al. 2011 · posizione ACSM su quantità e qualità dell'esercizio, Med Sci Sports Exerc 43:1334", u:"https://pubmed.ncbi.nlm.nih.gov/21694556/"},
  hall11:{t:"Hall et al. 2011 · energia per kg di grasso (39,5 MJ) e di tessuto magro (7,6 MJ), Lancet 378:826", u:"https://pubmed.ncbi.nlm.nih.gov/21872751/"},
  orsama14:{t:"Orsama et al. 2014 · il peso sale nel fine settimana e scende in settimana, Obesity Facts", u:"https://pubmed.ncbi.nlm.nih.gov/24504358/"},
  turicchi20:{t:"Turicchi et al. 2020 · tendenza e oscillazioni del peso giornaliero, PLoS One 15:e0232152", u:"https://pmc.ncbi.nlm.nih.gov/articles/PMC7192384/"},
  fao04:{t:"FAO/WHO/UNU 2004 · Human energy requirements: livello di attività 1,40-1,69 per una vita sedentaria", u:"https://www.fao.org/4/y5686e/y5686e07.htm"},
  cleveland79:{t:"Cleveland 1979 · regressione locale robusta (LOWESS), J Am Stat Assoc 74:829", u:"https://www.tandfonline.com/doi/abs/10.1080/01621459.1979.10481038"},
  walker:{t:"Walker · The Hacker's Diet, media mobile esponenziale al 10% e il suo ritardo", u:"https://fourmilab.ch/hackdiet/www/subsubsection1_2_4_0_4_4.html"},
  iss_alcol:{t:"ISS EpiCentro · unità alcolica: circa 12 g di alcol (un bicchiere di vino, una lattina di birra, un bicchierino)", u:"https://www.epicentro.iss.it/passi/indicatori/alcol"},
  piano:{t:"Regola del piano (Piano Unico v5, decisioni del coach)", u:""},
  acsm09:{t:"ACSM 2009 · Progression models in resistance training for healthy adults, Med Sci Sports Exerc 41:687", u:"https://pubmed.ncbi.nlm.nih.gov/19204579/"},
  acsm26:{t:"ACSM 2026 · Resistance training prescription for muscle function, hypertrophy and physical performance in healthy adults (overview of reviews), Med Sci Sports Exerc", u:"https://acsm.org/resistance-training-guidelines-update/"},
  murphy:{t:"Murphy e Koehler 2022 · il deficit di energia frena la massa magra, non la forza, Scand J Med Sci Sports", u:"https://portal.fis.tum.de/en/publications/energy-deficiency-impairs-resistance-training-gains-in-lean-mass-/"}
};
var KPI=[
  {id:"forza", area:"Allenamento", nome:"Forza sui multiarticolari", unita:"%", freq:"a ogni seduta",
   come:"Multiarticolari del piano (pesi, bande e corpo libero) in salita o al limite dei dischi / multiarticolari con almeno 2 sedute nel blocco attuale. Lo stato di ogni esercizio è quello della revisione delle sedute: salita, fermo, stallo, calo. Due esercizi in stallo o in calo fanno rosso", bersaglio:"≥ 50% in salita, nessuno in calo", ok:50, att:25, verso:"su", fonte:"acsm09", fonti:["acsm09","acsm26"]},
  {id:"aderenza", area:"Allenamento", nome:"Aderenza", unita:"%", freq:"settimanale",
   come:"Sedute fatte / sedute previste: quelle del piano della settimana adattato ai tuoi giorni, se c'è; altrimenti il bersaglio (4, oppure 2 in settimana di picco, meno i riposi programmati). Massimo 100%", bersaglio:"100%", ok:100, att:75, verso:"su", fonte:"piano"},
  {id:"serie_gruppo", area:"Allenamento", nome:"Serie per gruppo nel range", unita:"gruppi", freq:"settimanale",
   come:"Serie settimanali per gruppo: dirette = 1, indirette = 0,5 (es. la panca per i tricipiti). Range 10-20, core 6-12", bersaglio:"7 gruppi su 7 nel range", ok:7, att:5, verso:"su", fonte:"bazvalle", fonti:["schoenfeld","bazvalle","pelland"]},
  {id:"serie_dure", area:"Allenamento", nome:"Serie dure sul totale", unita:"%", freq:"settimanale",
   come:"Serie chiuse a RIR 0-3 (o senza RIR) / serie totali. Una serie chiusa a RIR 4 o più è comoda e conta mezza. Vale per pesi, bande e corpo libero: con carichi leggeri la crescita è simile solo se le serie sono vicine al cedimento", bersaglio:"≥ 85%", ok:85, att:70, verso:"su", fonte:"carichi"},
  {id:"top_range", area:"Allenamento", nome:"Serie al top del range", unita:"%", freq:"settimanale",
   come:"Righe di esercizio chiuse al massimo del range di ripetizioni / righe totali (esclusi gli esercizi a tempo)", bersaglio:"≥ 70%", ok:70, att:50, verso:"su", fonte:"piano"},
  {id:"cedimenti", area:"Allenamento", nome:"Composti a cedimento", unita:"", freq:"ultime 2 settimane",
   come:"Esercizi multiarticolari chiusi a RIR 0. Sui composti si chiude a RIR 1-2", bersaglio:"0", ok:0, att:1, verso:"giu", fonte:"piano"},
  {id:"record", area:"Allenamento", nome:"Record nelle ultime 4 settimane", unita:"", freq:"mobile 28 giorni",
   come:"Nuovi record di carico o di ripetizioni allo stesso carico", bersaglio:"≥ 2", ok:2, att:1, verso:"su", fonte:"piano"},
  {id:"durata", area:"Allenamento", nome:"Durata media della seduta", unita:"min", freq:"settimanale",
   come:"Minuti medi per seduta. Oltre i 90 secondi di recupero non si guadagna ipertrofia: il tempo morto si taglia", bersaglio:"≤ 70 min", ok:70, att:80, verso:"giu", fonte:"singer"},
  {id:"asimmetria", area:"Allenamento", nome:"Asimmetria sinistra/destra", unita:"%", freq:"settimanale",
   come:"|ripetizioni sx − dx| / media, solo esercizi a un lato con entrambi i lati nella stessa seduta", bersaglio:"≤ 10%", ok:10, att:15, verso:"giu", fonte:"piano"},
  {id:"pendenza", area:"Corpo e cibo", nome:"Pendenza del peso", unita:"g/sett", freq:"ultimi 28 giorni",
   come:"Retta sulle pesate del mattino degli ultimi 28 giorni, esclusi i rientri da trasferta: gli stessi giorni del fabbisogno, e quattro fine settimana invece di due. I 14 giorni si mostrano accanto come segnale precoce. Riferimento in letteratura: 0,25-0,5% del peso a settimana per chi si allena da poco", bersaglio:"corridoio del piano", verso:"range", fonte:"iraki"},
  {id:"proteine", area:"Corpo e cibo", nome:"Proteine per kg", unita:"g/kg", freq:"ultimi 7 giorni chiusi",
   come:"Proteine medie delle giornate registrate per intero / ultimo peso", bersaglio:"≥ 1,6 g/kg", ok:1.6, att:1.4, verso:"su", fonte:"morton"},
  {id:"kcal", area:"Corpo e cibo", nome:"Calorie rispetto al target", unita:"%", freq:"ultimi 7 giorni chiusi",
   come:"Calorie medie (4·P + 4·C + 9·G + 7·alcol) delle sole giornate registrate per intero (colazione, pranzo e cena fatti o saltati, nessuna stima, almeno 1200 kcal) / target del piano alimentare. Oggi entra solo quando è completa. Vale con almeno 4 giornate complete", bersaglio:"entro ±10%", ok:10, att:20, verso:"scarto", fonte:"piano"},
  {id:"giorni_cibo", area:"Corpo e cibo", nome:"Giornate di cibo registrate", unita:"/7", freq:"ultimi 7 giorni",
   come:"Giorni con almeno un pasto registrato", bersaglio:"≥ 5 su 7", ok:5, att:3, verso:"su", fonte:"piano"},
  {id:"vita_altezza", area:"Corpo e cibo", nome:"Rapporto vita/altezza", unita:"", freq:"ogni 14 giorni",
   come:"Circonferenza vita / altezza", bersaglio:"< 0,5", ok:0.499, att:0.599, verso:"giu", fonte:"nice"},
  /* 5.11 · richiesta di Filippo del 20/12/2026: come si muove il rapporto vita/torace che gia' misura */
  {id:"vita_torace", area:"Corpo e cibo", nome:"Rapporto vita/torace", unita:"", freq:"ogni 14 giorni",
   come:"Circonferenza vita / circonferenza torace, a ogni misura (al mattino a digiuno, stesso metro, torace a fine espirazione normale). In fase di massa conta come si muove: se il torace cresce e la vita resta, i chili in più sono soprattutto muscolo. Non è un indice di salute validato (per la salute c'è vita/altezza): niente soglia fissa, si guarda l'andamento. Misurandosi da soli si sbaglia di qualche millimetro, fino a circa 2 cm: con un torace di circa 100 cm, 1 cm di vita sposta il rapporto di 0,01, quindi sotto 0,01 è errore di misura. Giallo se sale più di 0,01 dall'ultima misura; rosso se sale da tre misure (più di 0,01 in tutto) e il peso non scende", bersaglio:"stabile o in discesa", verso:"giu", fonte:"barrios16"},
  {id:"hrv7", area:"Recupero e salute", nome:"HRV, media 7 giorni", unita:"", freq:"giornaliero",
   come:"Media a 7 giorni del logaritmo dell'HRV notturna, confrontata con la tua fascia normale degli ultimi 60 giorni (media ± mezza deviazione standard)", bersaglio:"dentro o sopra la fascia", verso:"fascia", fonte:"plews"},
  {id:"fc7", area:"Recupero e salute", nome:"FC a riposo, media 7 giorni", unita:"bpm", freq:"giornaliero",
   come:"Media a 7 giorni rispetto alla mediana degli ultimi 60 giorni", bersaglio:"entro +5% della norma", ok:5, att:10, verso:"scarto+", fonte:"piano"},
  {id:"sonno7", area:"Recupero e salute", nome:"Sonno, media 7 giorni", unita:"h", freq:"giornaliero",
   come:"Ore di sonno medie. Sotto 6,5 il giorno conta come recupero basso (decisione del 18/10)", bersaglio:"≥ 7 h", ok:7, att:6.5, verso:"su", fonte:"aasm"},
  {id:"stress7", area:"Recupero e salute", nome:"Stress, media 7 giorni", unita:"/3", freq:"giornaliero",
   come:"Stress percepito 0-3. Da 2 il giorno conta come stress alto", bersaglio:"< 1,5", ok:1.49, att:1.99, verso:"giu", fonte:"piano"},
  {id:"reflusso7", area:"Recupero e salute", nome:"Reflusso, media 7 giorni", unita:"/3", freq:"giornaliero",
   come:"Reflusso 0-3 registrato la sera. Si incrocia con i grassi del giorno", bersaglio:"≤ 0,5", ok:0.5, att:1, verso:"giu", fonte:"piano"},
  {id:"dolore", area:"Recupero e salute", nome:"Dolore (qualsiasi zona)", unita:"/10", freq:"giornaliero e per seduta",
   come:"Dolore 0-10 per zona: il massimo al mattino (media dei 7 giorni) e il massimo durante le sedute (14 giorni). Fino a 5 in seduta è accettabile se al mattino dopo è rientrato e non sale di settimana in settimana", bersaglio:"mattina ≤ 2, seduta ≤ 5", ok:2, att:5, verso:"giu", fonte:"silbernagel"},
  {id:"passi", area:"Recupero e salute", nome:"Passi al giorno", unita:"", freq:"settimanale (domenica)",
   come:"Media giornaliera della settimana letta da Zepp", bersaglio:"8.000-10.000", ok:8000, att:6000, verso:"su", fonte:"paluch"},
  {id:"ipopnea", area:"Recupero e salute", nome:"Indice di ipopnea", unita:"/h", freq:"settimanale (domenica)",
   come:"Eventi per ora stimati dal wearable: non è una diagnosi, è un andamento da mostrare al medico", bersaglio:"< 5", ok:4.99, att:4.99, verso:"giu", fonte:"piano"},
  {id:"mobilita", area:"Recupero e salute", nome:"Differenza fra i lati, mobilità", unita:"", freq:"ogni 28 giorni",
   come:"Massima differenza sinistra − destra nei test bilaterali", bersaglio:"< 2", ok:1.99, att:1.99, verso:"giu", fonte:"piano"},
  {id:"completezza", area:"Abitudini", nome:"Mattine registrate", unita:"/7", freq:"ultimi 7 giorni",
   come:"Giorni con il benessere del mattino compilato (peso, HRV, FC o sonno)", bersaglio:"≥ 5 su 7", ok:5, att:3, verso:"su", fonte:"piano"},
  {id:"camminate", area:"Abitudini", nome:"Camminate dopo i pasti", unita:"/giorno", freq:"media 7 giorni",
   come:"Camminate brevi dopo pranzo e cena (0-2). Abbassano la glicemia dopo il pasto", bersaglio:"≥ 1,5", ok:1.5, att:1, verso:"su", fonte:"buffey"},
  {id:"svelta", area:"Abitudini", nome:"Camminata svelta 30′", unita:"/7", freq:"ultimi 7 giorni",
   come:"Giorni con la camminata svelta da 30′ segnata la sera (regola 76: al ritmo in cui parli ma non canti, almeno 1 h dopo un pasto pieno). Separata dalle camminate lente dopo i pasti. L'allenamento aerobico alza l'HRV a riposo", bersaglio:"≥ 3 su 7", ok:3, att:2, verso:"su", fonte:"sandercock"},
  /* 5.9: le camminate nel piano e i KPI aerobici */
  {id:"aerob_min", area:"Abitudini", nome:"Minuti di camminata svelta", unita:"′", freq:"ultimi 7 giorni",
   come:"Minuti di camminata svelta all'aperto (con i minuti registrati; un «Sì» senza minuti vale 30′). Il piano parte da 90′ e sale di 10′ ogni 2 settimane se bruciore e recupero tengono, fino a 150′", bersaglio:"≥ 150′ (OMS)", ok:150, att:90, verso:"su", fonte:"who2020"},
  {id:"vo2", area:"Recupero e salute", nome:"VO₂max stimato, test dei 2 km", unita:" ml/kg/min", freq:"ogni 4 settimane",
   come:"Test UKK: 2 km in piano più veloce possibile, FC all'arrivo; il VO₂max si stima da tempo, FC, età e BMI (Oja e Tuxworth 1995). L'errore è di 3-5 ml/kg/min (Laukkanen 2000): conta la tendenza fra un test e l'altro. +1 MET (3,5 ml/kg/min) = −13% di mortalità (Kodama 2009)", bersaglio:"stabile o in salita", verso:"su", fonte:"oja91"},
  {id:"fc_cam", area:"Recupero e salute", nome:"FC media della camminata, percorso solito", unita:" bpm", freq:"ultime 4 settimane",
   come:"Media della FC delle camminate continue sul percorso solito (dallo Zepp), contro le 4 settimane prima. A parità di percorso, se scende il cuore lavora meno", bersaglio:"stabile o in discesa", verso:"giu", fonte:"murtagh15"},
  {id:"bruciore_cam", area:"Recupero e salute", nome:"Bruciore nei giorni di camminata", unita:"/3", freq:"ultime 4 settimane",
   come:"Bruciore della sera (0-3) nei giorni con la camminata svelta, contro gli altri giorni. Se sale, la progressione si ferma: è il controllo di sicurezza per il reflusso", bersaglio:"< 1 e non sopra gli altri giorni", ok:0.99, att:1.5, verso:"giu", fonte:"clark89"}
];
/* 5.0: obiettivo massa. Tre risultati, le cause che li muovono, il resto sono controlli
   che si accendono solo fuori bersaglio (decisione di Filippo del 05/12/2026) */
var KPI_RUOLO={forza:"risultato", pendenza:"risultato", serie_gruppo:"risultato",
  aderenza:"causa", serie_dure:"causa", top_range:"causa", proteine:"causa", kcal:"causa", sonno7:"causa"};
KPI.forEach(function(k){ k.ruolo=KPI_RUOLO[k.id]||"controllo"; });
