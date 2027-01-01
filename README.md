# Rachide

Registro personale di allenamento, cibo e salute. È una web app statica (HTML, CSS, JavaScript senza dipendenze): si installa sulla schermata Home del telefono, funziona anche senza rete e usa un foglio Google come memoria. Il coach (Claude, nel progetto *Fisico e Salute*) legge il foglio e propone modifiche al piano che l'app mostra in anteprima.

## Cosa fa

- **Stato di oggi**: recupero, sonno, stress, dolore, carico recente e cibo letti insieme, con un giudizio in tre livelli e il perché. Da lì nascono le **proposte** sulla seduta (tenere i carichi, accorciare, cambiare gli esercizi che caricano una zona dolente, scendere di un gradino quando sei salito e l'esecuzione non tiene): niente cambia finché non le autorizzi.
- **Seduta guidata**: un esercizio per schermata con il promemoria della tecnica (posizione, tempo, cosa sentire, a cosa fare attenzione), carico suggerito, recupero a tempo con suoni, timer per le tenute, RIR a ogni serie e lato più duro. Lo schermo resta acceso durante la seduta e mentre guardi come si fa un esercizio (si spegne in Coach).
- **Come si fa**: per ogni esercizio e per il riscaldamento una scheda in quattro parti: come ti metti (ogni parte del corpo, dai piedi alla testa), come ti muovi (fasi, durata, respiro), cosa devi sentire (i muscoli disegnati sul corpo e le zone dove NON deve dare fastidio), come ti accorgi che stai sbagliando e cosa fare subito. In fondo le note del coach, la figura con partenza, arrivo, errore tipico e animazione, e le alternative fuori casa (scheda *Piano → Libreria*, sempre disponibile). Il riscaldamento si può fare guidato, a tempo.
- **Libreria e sedute**: oltre cento esercizi con la scheda completa, solo con l'attrezzatura di casa (manubri, bande, torre per trazioni e dip, corpo libero), filtrabili per attrezzo, schema di movimento, muscolo e seduta. «Modifica le sedute» sposta, sostituisce, toglie e aggiunge esercizi, e crea sedute nuove: ogni modifica è una patch come quelle del coach, si annulla e va sul foglio. Il coach fa lo stesso con `seduta`, `sostituisci`, `ordine` e `togliseduta`.
- **Seduta preparata**: prima di ogni seduta l'app guarda le progressioni (in salita, ferma, in stallo, in calo) e l'equilibrio fra i gruppi e fra spinta e tirata, e propone i cambi con il perché: un esercizio in stallo o a fine blocco, una serie in più o in meno, un esercizio per il gruppo che manca, l'ordine (multiarticolari pesanti prima, poi complementari, isolamenti, core). Un esercizio coi manubri mai fatto parte da un carico stimato. Tu dici sì o no; il coach rivede le regole ogni settimana, cambia i riscaldamenti e mette camminate o corse negli altri giorni.
- **Piano flessibile**: Casa, Bande o Corpo libero sulla prossima seduta; con meno tempo, o se una seduta salta, «Quanto tempo hai?» costruisce la seduta jolly (15-90 minuti) dai gruppi più indietro nella settimana. Dalla 5.8 la jolly guarda tutto quello che hai fatto e propone solo gli esercizi che mancano per chiudere la settimana, anche lo stesso giorno di un'altra seduta; prima di iniziare cambi serie, togli o aggiungi.
- **Piano della settimana**: il coach lo scrive la domenica sera sui giorni e i tempi che gli dai nella chiusura. In settimana, in *Adatta la settimana*, per ogni giorno scegli dove sei (casa; fuori con le bande; fuori senza niente; occupato) e quanto tempo hai (15, 30, 45, 60, 90 minuti): l'app sceglie quali sedute fare e quando, con quale attrezzo, e adatta gli esercizi (toglie le serie che valgono meno se il tempo non basta, aggiunge serie o esercizi ai gruppi che restano indietro). La seduta guidata usa la versione adattata; le sedute vanno nel calendario.
- **Struttura della settimana**: prima della prima seduta scegli quante sedute di forza (2, 3 o 4) e quanti minuti; l'app propone i giorni e mostra il bilancio dei 7 gruppi. Con 2 o 3 sedute sono total body, con gli stessi esercizi di A-D ridistribuiti: carichi e progressioni continuano.
- **Camminate**: solo camminata svelta all'aperto, da 3 × 30′ a 150′ a settimana, +10′ ogni 2 settimane se bruciore e recupero tengono; dopo 4 settimane anche a intervalli. Ogni 4 settimane il test dei 2 km (UKK) stima il VO₂max.
- **Spazi della settimana** (5.16): camminate e routine si propongono solo dove resta tempo dopo le sedute, e seguono ogni modifica della settimana; con un tocco si mettono o si tolgono.
- **Catena delle settimane**: si contano i muscoli, non le sedute. Una settimana è *piena* se tutti e 7 i gruppi arrivano al minimo di serie dure, in *mantenimento* se ognuno arriva almeno a un terzo; entrambe allungano la catena. Se un gruppo rischia di restare sotto, Oggi propone la seduta jolly; dopo 3 mantenimenti di fila avvisa.
- **Serie dure**: l'unità di volume è lo sforzo (RIR 0-3 vale 1, RIR 4+ vale mezza), uguale per pesi, bande e corpo libero; il carico sollevato è diviso per tipo, con le stime segnate.
- **Progressione automatica**: doppia progressione con RIR, una salita alla volta, nessun tetto di carico, carichi fermi quando il recupero è basso, rientro dopo una pausa.
- **Cibo**: dalla scheda Cibo un pulsante apre il pasto dell'ora; scrivi il pasto in una riga («pollo 200 g, riso 80, un cucchiaio d'olio») o tocca i tuoi soliti, e l'app riconosce gli alimenti e mostra cosa ha capito. Oppure «Aggiungi»: frequenti (come l'ultima volta, i tuoi piatti, ricette, preferiti), componi un piatto per parti, catalogo per categorie, codice a barre (Open Food Facts, o valori dall'etichetta). Quello che la riga riconosce solo in parte lo propone, non lo indovina; un alimento che manca si crea. Le voci hanno l'ora: a fine seduta l'ultimo pasto pieno si compila da solo. Si legge in calorie e grammi oppure in blocchi. L'alcol della sera si segna la mattina dopo (quanto e cosa) e va nelle calorie di ieri; sui pasti scritti per ingredienti l'app chiede se c'era l'olio.
- **Fabbisogno**: stima dalla formula (Mifflin-St Jeor per l'attività) e, quando le giornate registrate bastano, dai tuoi dati (calorie mangiate meno l'energia finita nel peso, sugli stessi 28 giorni, come forbice fra aumento tutto grasso e metà magro). Se i dati non sono credibili l'app lo dice e non propone tagli; se il target è lontano propone di spostarlo e tu autorizzi. Calorie e proteine contano solo le giornate registrate per intero; il peso ha la pendenza a 28 giorni e la linea del peso di tendenza.
- **Un posto per ogni cosa**: si compila solo dall'agenda di Oggi; la domenica è un modulo solo (chiusura con passi e ipopnea). Tre livelli di lettura: stato di oggi (la seduta), benessere della settimana (in Benessere), KPI e diagnosi (per il coach).
- **Benessere**: un indice da 0 a 100 su sei aree (recupero, testa, corpo, movimento, nutrizione, digestione e respiro), al massimo tre cose da fare nella settimana e le letture incrociate dei tuoi dati (per esempio notti corte e HRV, stress e reflusso).
- **Salute**: HRV e FC a riposo con fascia personale, HybridCharge di Zepp (letto insieme a HRV, FC e sonno, non come segnale in più), sonno, stress, reflusso, dolore 0-10 in qualsiasi zona (mattino, seduta, singolo esercizio), misure, mobilità, simmetria. I numeri del mattino si scrivono a mano da Zepp.
- **Briefing sul foglio**: il riassunto per il coach (KPI, stato, progressioni, revisione delle sedute, diagnosi, benessere) va da solo nella scheda `App_Coach` del foglio quando cambia, così il coach lo legge senza copia e incolla (script del foglio 3.3).
- **Riscaldamento personalizzato** (6-7′, schema RAMP): marcia sul posto, blocco schiena (cat-cow, rotazioni toraciche, bird-dog, side plank), due voci di rinforzo dalla routine gobba di Markour nelle sedute con spinte, tirate o spalle (wall slides e rotazioni dei pugni, con scheda e fonte) e attivazione per lo schema del primo multiarticolare della seduta. Dalla 5.14 le serie di avvicinamento sono spente di base e il coach le riaccende con una patch.
- **Oggi in tre blocchi** (5.18): cosa fare adesso, la giornata in ordine, una riga sulla settimana che porta al Piano. Il resto è a un tocco, in «Perché e dettagli».
- **Semaforo delle zone** (5.24): ogni zona del corpo è libera, in attenzione o ferma, e resta così finché non la cambi. Il dolore propone, tu decidi (js/51-semaforo.js). Da ferma escono gli esercizi che la caricano, il resto si allena, e il rientro è graduale (js/47-zona-riposo.js).
- **L'obiettivo** (5.26): massa, forza, definizione o mantenimento, uno per volta. La pagina spiega a cosa serve e come agisce sulle tre aree, mostra cosa cambia nel piano e aspetta il sì; poi serie, ripetizioni, pause, calorie, proteine e corridoio del peso lo seguono (js/53-obiettivo.js).
- **Un riepilogo e tre aree** (5.25): Oggi (come va e cosa compilare), Allenamento (Settimana, Progressi, Libreria), Alimentazione, Benessere. Ogni area ha un colore e lo stesso schema: una frase, una figura, tre numeri, l'andamento, il dettaglio (js/52-aree.js). Coach e impostazioni nella rotella ⚙.
- **Quanto tempo hai?** (5.23): in Oggi un cursore ricompone la seduta nel tempo che hai e dice quanti gruppi arrivano al minimo. In Settimana il **corpo si accende** con le serie: spento a zero, pieno al minimo; un tocco su un gruppo dice cosa manca (js/50-tempo-e-corpo.js).
- **Sedute corte** (5.21): 5 o 6 sedute a settimana, 30′ nei giorni pieni e più tempo nel fine settimana.
- **Senza rete** (5.20): correzioni e cancellazioni fatte senza campo restano in coda e arrivano al foglio quando torna.
- **Cruscotto KPI** per l'obiettivo massa: tre risultati (forza sui multiarticolari, peso nel corridoio, serie per gruppo), le cause che li muovono e i controlli che si accendono solo fuori bersaglio; ogni indicatore con definizione, bersaglio, fonte e andamento. Dalla 5.20 in Settimana restano in vista sette indicatori, gli altri solo se fuori bersaglio. Progressi in quattro schede (Settimana, Forza, Revisione, Tutti i KPI), con un solo giudizio per esercizio; agenda di cosa registrare oggi; promemoria nel calendario del telefono.

- **Libreria Markour e Percorsi** (5.12): 67 esercizi dallo studio del profilo @_markour_, ognuno con la fonte e l'evidenza; percorsi a lungo termine (verticale, HSPU, dragon flag, pistol squat, skill) con prerequisiti, flag di sicurezza e gradini che l'app propone e tu confermi; routine gobba, protocollo bacino e correttivo quotidiano con la spunta del giorno; consigli in sola lettura. Fuori dalle sedute della settimana: il piano non cambia.
- **Markour nel ripianificatore** (5.13): cinque esercizi Markour a corpo libero (Archer push-up, Dip tra due sedie, Pistol squat assistito, Curl con la sedia, Bear crawl con tocchi alle spalle) danno più scelte quando la settimana si ripianifica fuori casa, con la fonte e il testo della scheda Markour; il sostituto di un esercizio resta nello stesso gruppo muscolare e usa solo l'attrezzo del giorno.
- **Markour, fase 2** (5.15): catene del coach per L-sit, planche, front lever, back lever e trazione a un braccio, ogni gradino con l'origine (Markour o coach) e le fonti; prerequisiti dallo storico e via libera spalle segnato da te con la data; due regole del coach (reflusso e pasto, giornata da gestire); in Oggi routine gobba dopo A, C e D, retrazione del mento ogni giorno e L-sit dopo B e D. Trazioni e dip con banda progrediscono con la banda più leggera, poi senza.
- **Riscaldamento 5.14**: rivisto con un confronto fra esperti e studi (RAMP, McGill, Andersson 2017). Entrano marcia sul posto e side plank; esce la respirazione costale asimmetrica, che va impostata da un terapista Schroth; niente serie di avvicinamento di base. *Wall slides* e *Rotazioni dei pugni da seduto* dalla routine gobba di Markour, solo nelle sedute con spinte, tirate o spalle (1 serie nel riscaldamento, regola Rachide; 3 serie nella dose di Markour). Markour non dice nulla sulla scoliosi: la scelta è del coach ed è etichettata così.

Tutte le definizioni (KPI, schede del foglio, regole del motore, operazioni di patch) sono in [`docs/DATI_E_KPI.md`](docs/DATI_E_KPI.md), generato dal codice.

## Struttura

```
index.html              guscio della pagina
css/app.css             stili (temi colore, contrasto WCAG AA)
js/01-dati.js           catalogo esercizi, piano, alternative, guida tecnica, KPI e fonti
js/02-motore.js         memoria locale, date, progressione, rientro, piano flessibile
js/03-cibo.js           cibo
js/04-extra-coach.js    esercizi extra, promemoria del coach
js/05-analisi.js        KPI settimanali, recupero, peso, diagnosi, record, chiusura
js/06-seduta.js         riscaldamento, export, briefing, patch del piano
js/07-animazioni.js     confronti corretto/sbagliato
js/08-sync.js           collegamento al foglio (v2)
js/09-viste.js          schermate
js/10-azioni.js         tocchi, moduli, sedute
js/12-figure.js         figure animate degli esercizi
js/13-guida.js          scheda Come si fa, riscaldamento guidato, timer, suoni, libreria
js/14-kpi.js            cruscotto KPI, agenda, profilo
js/15-promemoria.js     promemoria nel calendario (.ics)
js/16-memoria.js        memoria sul foglio v3
js/17-codici.js         codice a barre e Open Food Facts
js/18-dolore.js         dolore per zona, mappa del corpo
js/19-pianificatore.js  piano della settimana, adattamento, bilancio, calendario
js/20-posizione.js      scheda Posizione: partenza, arrivo, numeri, angoli, errore
js/21-grafici.js        grafici SVG e serie storiche dei KPI
js/22-progressi.js      serie per gruppo sul corpo, forza stimata, recupero
js/23-generatore.js     sceglie e adatta le sedute della settimana a giorni, tempi e attrezzi
js/24-tecnica.js        scheda tecnica sul corpo: posizione, movimento, sensazioni, errori
js/25-stato.js          stato di oggi e proposte da autorizzare
js/26-alimenti.js       tabella degli alimenti, ricerca e lettura del pasto scritto a parole
js/27-fabbisogno.js     fabbisogno dalla formula e dai dati, proposte sul target, profilo
js/28-benessere.js      indice di benessere, letture incrociate, suggerimenti
js/29-consiglio.js      il consiglio del giorno, con le cause gia' escluse
js/30-aggiungi.js       aggiungere un pasto: frequenti, componi, catalogo, scrivi
js/31-libreria.js       libreria degli esercizi di casa (torre, manubri, bande, corpo libero) e Modifica seduta
js/32-revisione.js      revisione delle sedute: stato delle progressioni, equilibrio dei gruppi, proposte, meno tempo, camminate
js/33-riscaldamento.js  riscaldamento personalizzato: attivazione per schema e serie di avvicinamento (spente di base dalla 5.14)
js/34-cruscotto.js      cruscotto in tre livelli, KPI forza, Forza e Revisione dal piano, schede di Progressi
js/41-markour-dati.js   libreria Markour (generato da tools/importa-markour.js, non modificarlo a mano)
js/42-markour.js        libreria Markour, Percorsi a lungo termine, blocchi di mobilita', consigli
js/45-oggi.js          Oggi in tre blocchi
js/47-zona-riposo.js   zona del corpo a riposo, rientro graduale, «è passato?»
js/48-in-attesa.js     correzioni e cancellazioni in coda senza rete
js/49-in-vista.js      i sette indicatori in vista e le barrette dei gruppi in Oggi
js/vendor/              ZXing 0.23.0 (lettura dei codici a barre, Apache 2.0)
js/99-avvio.js          avvio, service worker
sw.js                   funzionamento offline
apps-script/            script del foglio Google (v3) e istruzioni
tests/                  test automatici (node --test, senza dipendenze)
tools/genera-doc.js     genera docs/DATI_E_KPI.md
tools/importa-markour.js importa e valida la libreria Markour (dati/markour/), report in docs/MARKOUR_IMPORT.md
dati/markour/           copia pubblica della libreria Markour e dei consigli (studio del profilo @_markour_)
```

## Sviluppo

Serve solo Node 20 o successivo.

```bash
npm test
```

```bash
npm run controlla
```

Il primo esegue i test (motore, piano flessibile, figure, KPI, promemoria, script del foglio contro un finto Google Sheets, integrazione app-foglio con due telefoni). Il secondo controlla anche che la documentazione per il coach sia allineata al codice. Gli stessi controlli girano su GitHub a ogni push.

Per aggiornare la libreria Markour: `node tools/importa-markour.js <percorso di esercizi.json>` (toglie le note personali nuove, valida, rigenera `js/41-markour-dati.js` e il report). Senza argomenti rigenera dalla copia in `dati/markour/`.

Quando cambi un file dell'app, aumenta la versione in due punti uguali: `VERSIONE_APP` in `js/01-dati.js` e `VERSIONE` in `sw.js` (un test verifica che coincidano). I telefoni scaricano la versione nuova da soli e mostrano «Nuova versione pronta».

## Come aggiornare

1. **Unisci il ramo nel `main`** su GitHub (pull request → *Merge*). GitHub Pages ripubblica in un paio di minuti; i test girano da soli (tab *Actions*).
2. **Sul telefono**, la prima volta dopo la 4.0 (poi arriva da solo): apri l'app e vai su ⚙ → Impostazioni → *Aggiorna app*. Dalla 4.0 in poi l'aggiornamento arriva da solo: compare «Nuova versione pronta» in Oggi, tocchi *Aggiorna ora*. I dati restano dove sono.
3. **Script del foglio v3**, una volta sola: [`apps-script/LEGGIMI.md`](apps-script/LEGGIMI.md). Poi ⚙ → *Invia tutto*.
4. **Una volta sola nell'app**: profilo (Benessere → Fabbisogno → *Profilo*: altezza, anno di nascita, sesso, giornata tipo), promemoria nel calendario (⚙ → Impostazioni → Promemoria), prova dei suoni.
5. **Al coach**: il progetto legge [`docs/DATI_E_KPI.md`](docs/DATI_E_KPI.md) e [`docs/ISTRUZIONI_COACH.md`](docs/ISTRUZIONI_COACH.md) direttamente dal `main` su GitHub: dopo il merge sono già aggiornati, niente file da ricaricare.

Per pubblicare una modifica: cambia il codice, aumenta `VERSIONE_APP` in `js/01-dati.js` e `VERSIONE` in `sw.js`, esegui `npm run controlla`, unisci nel `main`.

## Memoria e telefono nuovo

L'app ha una memoria sua: il tuo foglio Google, con lo script v3 ([`apps-script/LEGGIMI.md`](apps-script/LEGGIMI.md)). Ci finisce tutto: storico delle serie (con il RIR di ogni serie), sedute, benessere, pasti e prodotti letti col codice a barre, misure, mobilità, simmetria, modifiche al piano, piano della settimana con luoghi, tempi e sedute adattate, chiusure, impostazioni, e l'ultimo briefing per il coach (`App_Coach`). Il telefono tiene una copia locale per funzionare anche senza rete e invia le modifiche appena può.

**Telefono nuovo, con il vecchio in mano**
1. Sul vecchio: ⚙ → Collegamento al foglio → *Telefono nuovo: copia il codice di collegamento*. Mettilo dove tieni le password.
2. Sul nuovo: apri l'indirizzo dell'app in Safari (o Chrome) e aggiungila alla schermata Home.
3. Apri l'app **dalla Home**, tocca *Collega il foglio*, incolla il codice nel primo campo, *Salva e prova*. Su iPhone l'app sulla Home ha una memoria separata da Safari: il codice va incollato lì.

**Telefono perso**: indirizzo e frase sono nello script. Apri il foglio da un computer → Estensioni → Apps Script: l'indirizzo è in *Esegui il deployment → Gestisci deployment* (URL che finisce con `/exec`), la frase in *Impostazioni progetto → Proprietà dello script → SEGRETO*. Sul telefono nuovo incollali nei due campi di *Collega il foglio*.

Il backup `.json` (⚙ → Impostazioni → Backup) resta la copia di riserva.

## Pubblicazione e privacy

Il codice contiene la guida tecnica personalizzata (scoliosi, spalla, reflusso). I dati invece non sono mai nel repository: stanno nel telefono e nel foglio.

**Oggi**: GitHub Pages da questo repository, che per essere pubblicato gratis deve essere pubblico.

**Per renderlo privato senza pagare**: GitHub Pages da un repository privato richiede un piano a pagamento; Cloudflare Pages invece pubblica gratis anche da repository privati.

1. Crea un account gratuito su Cloudflare. Vai in *Workers e Pages → Crea → Pages → Connetti a Git* e autorizza GitHub solo su questo repository.
2. Scegli il ramo `main`, framework *Nessuno*, comando di build vuoto, cartella di output `/`. Pubblica: ottieni un indirizzo `https://<nome>.pages.dev`.
3. Apri il nuovo indirizzo sul telefono, aggiungilo alla Home, tocca *Collega il foglio*: con lo script v3 torna tutto.
4. Solo dopo aver verificato che funziona: su GitHub, *Settings → General → Change visibility → Private*, e disattiva GitHub Pages.

Ogni push su `main` ripubblica l'app su Cloudflare da solo.
