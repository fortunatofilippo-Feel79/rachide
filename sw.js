/* ============================================================
   SERVICE WORKER — l'app si apre anche senza rete
   Tutti i file dell'app stanno in una cache con la versione nel
   nome. Una versione nuova si installa in silenzio e aspetta: l'app
   mostra «Nuova versione pronta» e si aggiorna quando lo dici tu,
   cosi' una seduta in corso non viene mai interrotta.
   Le chiamate al foglio (script.google.com) non passano di qui.
   Quando cambi un file dell'app, aumenta VERSIONE (e VERSIONE_APP
   in js/01-dati.js: un test controlla che coincidano).
   ============================================================ */
var VERSIONE = "rachide-5.26.0";
var GUSCIO = [
  "./", "index.html", "manifest.webmanifest", "css/app.css",
  "js/01-dati.js", "js/02-motore.js", "js/03-cibo.js", "js/04-extra-coach.js", "js/05-analisi.js",
  "js/06-seduta.js", "js/07-animazioni.js", "js/08-sync.js", "js/09-viste.js", "js/10-azioni.js",
  "js/12-figure.js", "js/13-guida.js", "js/14-kpi.js", "js/15-promemoria.js", "js/16-memoria.js", "js/17-codici.js", "js/18-dolore.js", "js/19-pianificatore.js", "js/20-posizione.js", "js/21-grafici.js", "js/22-progressi.js", "js/23-generatore.js", "js/24-tecnica.js", "js/25-stato.js", "js/26-alimenti.js", "js/27-fabbisogno.js", "js/28-benessere.js", "js/29-consiglio.js", "js/30-aggiungi.js", "js/31-libreria.js", "js/32-revisione.js", "js/33-riscaldamento.js", "js/34-cruscotto.js", "js/35-decisioni.js", "js/36-seduta.js", "js/37-registra.js", "js/38-corpo.js", "js/39-struttura.js", "js/40-aerobica.js", "js/41-markour-dati.js", "js/42-markour.js", "js/43-spazi.js", "js/44-traguardi.js", "js/45-oggi.js", "js/46-markour-stato.js", "js/47-zona-riposo.js", "js/48-in-attesa.js", "js/49-in-vista.js", "js/50-tempo-e-corpo.js", "js/51-semaforo.js", "js/52-aree.js", "js/53-obiettivo.js", "js/99-avvio.js",
  "js/vendor/zxing-0.23.0.min.js",
  "icone/icona-192.png", "icone/icona-512.png", "icone/icona-maskable-512.png", "icone/apple-touch-icon.png", "icone/favicon-64.png"
];

/* 5.23.1: prima bastava un file non arrivato su sessanta per buttare tutto lo scaricamento.
   Ora sei file per volta, tre tentativi ciascuno; se il telefono interrompe, si riparte da quelli che mancano */
var DA_SBLOCCARE = ["rachide-5.19.0", "rachide-5.23.0"];
function scaricaGuscio(){
  return caches.open(VERSIONE).then(function(c){
    var i=0;
    var uno=function(u, n){
      return fetch(new Request(u, {cache:"reload"})).then(function(r){ if(!r.ok) throw new Error(u+" "+r.status); return c.put(u, r); })
        .catch(function(x){ if(n>=3) throw x; return new Promise(function(ok){ setTimeout(ok, 400*n); }).then(function(){ return uno(u, n+1); }); });
    };
    var fila=function(){
      if(i>=GUSCIO.length) return Promise.resolve();
      var u=GUSCIO[i++];
      return c.match(u).then(function(gia){ return gia? null : uno(u, 1); }).then(fila);
    };
    return Promise.all([0,1,2,3,4,5].map(fila));
  });
}
self.addEventListener("install", function(e){
  e.waitUntil(caches.keys().then(function(chiavi){
    return scaricaGuscio().then(function(){
      /* 5.23.1: chi arriva da una versione che aspettava un tocco passa subito alla nuova, una volta sola */
      if(chiavi.some(function(k){ return DA_SBLOCCARE.indexOf(k)>=0; })) return self.skipWaiting();
    });
  }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(chiavi){
    return Promise.all(chiavi.filter(function(k){ return k.indexOf("rachide-")===0 && k!==VERSIONE; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("message", function(e){
  if(e.data === "aggiorna") self.skipWaiting();
});

self.addEventListener("fetch", function(e){
  var req = e.request, url = new URL(req.url);
  if(req.method !== "GET" || url.origin !== self.location.origin) return;
  if(req.mode === "navigate"){
    e.respondWith(caches.match("index.html").then(function(hit){ return hit || fetch(req); }));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch:true}).then(function(hit){
    return hit || fetch(req).then(function(r){
      if(r && r.ok){ var copia = r.clone(); caches.open(VERSIONE).then(function(c){ c.put(req, copia); }); }
      return r;
    });
  }));
});
