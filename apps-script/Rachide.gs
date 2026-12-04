/* ============================================================
   RACHIDE — script del foglio, versione 3
   Va incollato in Estensioni → Apps Script del foglio Google che
   fa da memoria all'app. Sostituisce lo script v2 per intero.
   Istruzioni passo passo: apps-script/LEGGIMI.md

   Cosa fa:
   - legge e scrive le schede App_* (una riga per record);
   - scrive solo le righe che l'app manda (modo "delta"), oppure
     riscrive tutto (modo "tutto", il pulsante Invia tutto);
   - conserva piano, impostazioni e chiusure in App_Config:
     cambiando telefono, l'app riprende tutto da qui;
   - pubblica i KPI con definizione e fonte in App_KPI;
   - pubblica il briefing per il coach in App_Coach (dalla 3.3);
   - restituisce la proposta della settimana (App_Proposta o un file su Drive).
   ============================================================ */

var VERSIONE = 3;
var VERSIONE_TESTO = "3.3 (04/12/2026)";

/* Frase segreta: meglio nelle proprietà dello script (Impostazioni progetto →
   Proprietà dello script → SEGRETO), oppure esegui una volta generaSegreto().
   Se proprio vuoi, scrivila qui tra le virgolette. */
var SEGRETO_QUI = "";

/* Proposta della settimana, cercata in quest'ordine:
   1. l'ultima riga della scheda App_Proposta (id, data, testo), se c'e';
   2. il file piu' recente della cartella PROPOSTA_CARTELLA il cui nome comincia
      con PROPOSTA_PREFISSO: la routine Coach della domenica ne crea uno nuovo
      ogni settimana («Rachide_proposta_AAAA-MM-GG.json»);
   3. il file dal nome fisso PROPOSTA_FILE, se lo scrivi qui (vecchio modo v2). */
var PROPOSTA_FILE = "";
var PROPOSTA_SCHEDA = "App_Proposta";
var PROPOSTA_CARTELLA = "Rachide · proposte del Coach";
var PROPOSTA_PREFISSO = "Rachide_proposta_";

var SCHEDE = {
  log:   {nome:"App_Log",       chiave:["id"]},
  sess:  {nome:"App_Sessioni",  chiave:["id"]},
  mis:   {nome:"App_Misure",    chiave:["date"]},
  ben:   {nome:"App_Benessere", chiave:["date"]},
  sim:   {nome:"App_Simmetria", chiave:["date","ex","q"]},
  mob:   {nome:"App_Mobilita",  chiave:["date"]},
  cfg:   {nome:"App_Config",    chiave:["k"]},
  piano: {nome:"App_Piano",     chiave:["id"], sempreTutto:true},
  stato: {nome:"App_Stato",     chiave:["w"],  sempreTutto:true},
  kpi:   {nome:"App_KPI",       chiave:["k"],  sempreTutto:true},
  coach: {nome:"App_Coach",     chiave:["n"],  sempreTutto:true}
};
var DA_LEGGERE = ["log","sess","mis","ben","sim","mob","cfg"];

/* ---------- ingresso ---------- */
function doGet(e){
  var p = (e && e.parameter) || {}, cb = p.callback;
  /* aperto dal browser senza niente: una pagina di stato, senza dati e senza la frase */
  if(!Object.keys(p).length) return stato_();
  if(!segretoOk_(p.k)) return risposta_({ok:false, err:"segreto non valido"}, cb);
  if(p.azione === "proposta") return risposta_({ok:true, ver:VERSIONE, proposta:proposta_()}, cb);
  return risposta_(leggiTutto_(), cb);
}

function doPost(e){
  var body;
  try{ body = JSON.parse((e && e.postData && e.postData.contents) || "{}"); }
  catch(err){ return risposta_({ok:false, err:"richiesta non leggibile"}); }
  if(!segretoOk_(body.secret)) return risposta_({ok:false, err:"segreto non valido"});
  if(body.azione === "leggi") return risposta_(leggiTutto_());
  if(body.azione === "proposta") return risposta_({ok:true, ver:VERSIONE, proposta:proposta_()});
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try{
    if(body.del) return risposta_({ok:true, ver:VERSIONE, tolte:cancella_(body.del)});
    var modo = body.modo === "delta" ? "delta" : "tutto";   /* senza modo: app vecchia, come la v2 */
    var aggiunte = {};
    Object.keys(SCHEDE).forEach(function(c){
      if(!Array.isArray(body[c])) return;
      var s = SCHEDE[c];
      aggiunte[c] = scrivi_(s.nome, body[c], s.chiave, modo === "tutto" || !!s.sempreTutto);
    });
    return risposta_({ok:true, ver:VERSIONE, added:aggiunte});
  } finally {
    lock.releaseLock();
  }
}

/* ---------- installazione e controllo ----------
   installa(): da eseguire UNA volta dall'editor dopo aver incollato il codice.
   - tiene la frase segreta che c'e' gia' (anche quella dello script v2, se era nelle
     proprieta' dello script): in quel caso nell'app non va cambiato niente;
   - altrimenti ne crea una nuova e la scrive nel registro, da incollare nell'app;
   - crea le schede nuove App_Config e App_KPI.
   Poi: Esegui il deployment → Gestisci deployment → Modifica → Nuova versione → Esegui il deployment. */
function installa(){
  var pr = PropertiesService.getScriptProperties(), s = String(pr.getProperty("SEGRETO") || ""), da = "", nuova = false;
  if(s.length >= 8) da = "proprietà SEGRETO (già presente)";
  else if(String(SEGRETO_QUI).length >= 8){ s = String(SEGRETO_QUI); da = "SEGRETO_QUI, scritta nel codice"; }
  else {
    var tutte = (pr.getProperties && pr.getProperties()) || {};
    var cand = Object.keys(tutte).filter(function(k){ return k !== "SEGRETO" && String(tutte[k] || "").length >= 8; });
    if(cand.length === 1){ s = String(tutte[cand[0]]); pr.setProperty("SEGRETO", s); da = "proprietà " + cand[0] + " dello script vecchio"; }
  }
  if(s.length < 8){ s = generaSegreto(); nuova = true; }
  foglio_(SCHEDE.cfg.nome); foglio_(SCHEDE.kpi.nome);
  var L = [];
  L.push("RACHIDE · script del foglio v" + VERSIONE_TESTO + " installato.");
  if(nuova){
    L.push("FRASE SEGRETA NUOVA: " + s);
    L.push("Va messa nell'app: Coach → Collegamento al foglio → Modifica → secondo campo (frase segreta) → Salva e prova.");
  } else {
    L.push("Frase segreta: la stessa di prima (" + da + "). Nell'app non devi cambiarla. Per controllo: " + s);
  }
  L.push("ADESSO: Esegui il deployment → Gestisci deployment → Modifica (matita) → Versione: Nuova versione → Esegui il deployment. L'indirizzo /exec resta lo stesso.");
  L.push("Poi apri l'indirizzo /exec nel browser: deve comparire «script del foglio v" + VERSIONE_TESTO + " · attivo».");
  L.push("Infine nell'app: Coach → Invia tutto.");
  L.forEach(function(x){ Logger.log(x); });
  return L.join("\n");
}
/* Pagina di stato: aprendo l'indirizzo /exec nel browser si vede se gira la v3. Niente dati, niente frase. */
function stato_(){
  var s = segreto_(), ss = SpreadsheetApp.getActive(), L = [];
  L.push("Rachide · script del foglio v" + VERSIONE_TESTO + " · attivo");
  L.push("Frase segreta: " + (s.length >= 8 ? "impostata (" + s.length + " caratteri)" : "NON impostata: nell'editor esegui la funzione installa"));
  L.push("");
  Object.keys(SCHEDE).forEach(function(c){
    var sh = ss.getSheetByName(SCHEDE[c].nome);
    L.push(SCHEDE[c].nome + ": " + (sh ? Math.max(0, sh.getLastRow() - 1) + " righe" : "non ancora creata (nasce col primo invio)"));
  });
  L.push("");
  L.push("Se leggi questa pagina il deployment è aggiornato. Nell'app: Coach → Collegamento al foglio deve dire «Script v3». Se dice «segreto non valido», incolla in Modifica la frase scritta nel registro da installa.");
  return ContentService.createTextOutput(L.join("\n")).setMimeType(ContentService.MimeType.TEXT);
}

/* ---------- segreto ---------- */
function segreto_(){
  var p = PropertiesService.getScriptProperties().getProperty("SEGRETO");
  return String(p || SEGRETO_QUI || "");
}
function segretoOk_(k){
  var s = segreto_();
  return s.length >= 8 && String(k || "") === s;
}
/* Esegui una volta: crea una frase segreta robusta e la mostra nel registro. */
function generaSegreto(){
  var s = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "").slice(0, 32);
  PropertiesService.getScriptProperties().setProperty("SEGRETO", s);
  Logger.log("Frase segreta (copiala nell'app, Coach → Collegamento al foglio → Modifica): " + s);
  return s;
}
/* Stampa il link di prova da incollare nell'app (contiene la frase: non condividerlo). */
function verifica(){
  var u = ScriptApp.getService().getUrl();
  Logger.log("Link di prova: " + u + "?k=" + encodeURIComponent(segreto_()));
  Logger.log(JSON.stringify(leggiTutto_()).slice(0, 400));
}

/* ---------- lettura ---------- */
function leggiTutto_(){
  var out = {ok:true, ver:VERSIONE};
  DA_LEGGERE.forEach(function(c){ out[c] = leggi_(SCHEDE[c].nome); });
  return out;
}
function leggi_(nome){
  var sh = SpreadsheetApp.getActive().getSheetByName(nome);
  if(!sh || sh.getLastRow() < 2 || sh.getLastColumn() < 1) return [];
  var v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
  var h = v.shift();
  return v.filter(function(r){ return r.some(function(x){ return x !== ""; }); }).map(function(r){
    var o = {}; h.forEach(function(c, i){ if(c) o[c] = r[i]; }); return o;
  });
}

/* ---------- scrittura ---------- */
function foglio_(nome){
  var ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(nome) || ss.insertSheet(nome);
}
function testo_(v){
  if(v === null || v === undefined) return "";
  if(typeof v === "object") return JSON.stringify(v);
  return String(v);
}
/* Upsert per chiave. Le colonne nuove si aggiungono in fondo, quelle che l'app
   non manda restano com'erano. Tutto in formato testo: Sheets non trasforma
   "10|10|10" o "03/11/2026" in altro. Ritorna quante righe sono nuove. */
function scrivi_(nome, righe, chiave, tutto){
  var sh = foglio_(nome);
  var lastR = sh.getLastRow(), lastC = sh.getLastColumn();
  var head = lastC ? sh.getRange(1, 1, 1, lastC).getDisplayValues()[0].filter(function(x){ return x !== ""; }) : [];
  righe.forEach(function(o){ Object.keys(o).forEach(function(k){ if(k.charAt(0) !== "_" && head.indexOf(k) < 0) head.push(k); }); });
  chiave.forEach(function(k){ if(head.indexOf(k) < 0) head.unshift(k); });
  var dati = (!tutto && lastR > 1) ? sh.getRange(2, 1, lastR - 1, Math.max(lastC, 1)).getDisplayValues() : [];
  var vecchie = lastC ? sh.getRange(1, 1, 1, lastC).getDisplayValues()[0] : [];
  /* riallinea le righe esistenti alle colonne di adesso */
  dati = dati.map(function(r){ return head.map(function(c){ var i = vecchie.indexOf(c); return i >= 0 ? r[i] : ""; }); });
  var ki = chiave.map(function(k){ return head.indexOf(k); });
  var chiaveRiga = function(r){ return ki.map(function(i){ return r[i]; }).join("\u0001"); };
  var chiaveOgg = function(o){ return chiave.map(function(k){ return testo_(o[k]); }).join("\u0001"); };
  var dove = {};
  dati.forEach(function(r, i){ dove[chiaveRiga(r)] = i; });
  var nuove = 0;
  righe.forEach(function(o){
    var k = chiaveOgg(o);
    if(k.replace(/\u0001/g, "") === "") return;
    if(k in dove){
      var r = dati[dove[k]];
      head.forEach(function(c, i){ if(Object.prototype.hasOwnProperty.call(o, c)) r[i] = testo_(o[c]); });
    } else {
      dove[k] = dati.length;
      dati.push(head.map(function(c){ return testo_(o[c]); }));
      nuove++;
    }
  });
  sh.clearContents();
  var tutte = [head].concat(dati);
  var rng = sh.getRange(1, 1, tutte.length, head.length);
  rng.setNumberFormat("@");
  rng.setValues(tutte);
  return nuove;
}

/* ---------- cancellazioni: {sess:[id], log:[id], ben:[data], piano:[id]} ---------- */
function cancella_(mappa){
  var n = 0;
  Object.keys(mappa || {}).forEach(function(c){
    var s = SCHEDE[c]; if(!s || !Array.isArray(mappa[c]) || !mappa[c].length) return;
    var sh = SpreadsheetApp.getActive().getSheetByName(s.nome);
    if(!sh || sh.getLastRow() < 2) return;
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    var col = head.indexOf(s.chiave[0]); if(col < 0) return;
    var val = sh.getRange(2, col + 1, sh.getLastRow() - 1, 1).getDisplayValues().map(function(r){ return r[0]; });
    var via = mappa[c].map(String);
    for(var i = val.length - 1; i >= 0; i--){
      if(via.indexOf(val[i]) >= 0){ sh.deleteRow(i + 2); n++; }
    }
  });
  return n;
}

/* ---------- proposta della settimana ---------- */
function proposta_(){
  var sh = SpreadsheetApp.getActive().getSheetByName(PROPOSTA_SCHEDA);
  if(sh && sh.getLastRow() > 1){
    var v = sh.getRange(sh.getLastRow(), 1, 1, 3).getDisplayValues()[0];
    if(v[2]) return {id:String(v[0] || ("riga" + sh.getLastRow())), data:String(v[1] || ""), testo:String(v[2])};
  }
  var f = propostaDallaCartella_();
  if(!f && PROPOSTA_FILE){
    var it = DriveApp.getFilesByName(PROPOSTA_FILE);
    while(it.hasNext()){ var x = it.next(); if(!f || x.getLastUpdated() > f.getLastUpdated()) f = x; }
  }
  if(!f) return null;
  var t = f.getMimeType() === MimeType.GOOGLE_DOCS ? DocumentApp.openById(f.getId()).getBody().getText() : f.getBlob().getDataAsString();
  var j = null; try{ j = JSON.parse(t); }catch(err){}
  if(j && j.testo) return {id:String(j.id || f.getId()), data:String(j.data || ""), testo:String(j.testo)};
  return {id:f.getId() + "@" + f.getLastUpdated().getTime(),
          data:Utilities.formatDate(f.getLastUpdated(), Session.getScriptTimeZone(), "dd/MM/yyyy"), testo:t};
}
/* il file piu' recente della cartella delle proposte (nel cestino no) */
function propostaDallaCartella_(){
  if(!PROPOSTA_CARTELLA) return null;
  var cart = DriveApp.getFoldersByName(PROPOSTA_CARTELLA), f = null;
  while(cart.hasNext()){
    var c = cart.next(); if(c.isTrashed && c.isTrashed()) continue;
    var it = c.getFiles();
    while(it.hasNext()){
      var x = it.next();
      if(x.isTrashed && x.isTrashed()) continue;
      if(PROPOSTA_PREFISSO && String(x.getName()).indexOf(PROPOSTA_PREFISSO) !== 0) continue;
      if(!f || x.getLastUpdated() > f.getLastUpdated()) f = x;
    }
  }
  return f;
}

/* ---------- uscita: JSON, oppure JSONP se c'e' callback ---------- */
function risposta_(obj, cb){
  var s = JSON.stringify(obj);
  if(cb && /^[\w$.]{1,64}$/.test(cb)){
    return ContentService.createTextOutput(cb + "(" + s + ")").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
}
