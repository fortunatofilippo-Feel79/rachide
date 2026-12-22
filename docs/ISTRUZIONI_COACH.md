# Istruzioni per il progetto del coach · dalla 4.19 (aggiornate alla 5.0)

Procedura completa della revisione delle sedute. Il coach la legge dal `main` su GitHub (https://raw.githubusercontent.com/fortunatofilippo-Feel79/rachide/main/docs/ISTRUZIONI_COACH.md), insieme a `DATI_E_KPI.md` per le definizioni e gli esempi delle operazioni: dopo ogni merge è già aggiornata.

---

## Revisione delle sedute

**Come lavoriamo.** Prima di ogni seduta l'app propone i cambi con regole scritte e io li approvo. Tu, una volta a settimana (con la chiusura della domenica o quando te lo chiedo), rivedi tutto e mi mandi una patch: cambi esercizi, serie, range, sedute, riscaldamenti, regole, camminate e corse.

**Dove leggere il briefing.** Nella scheda `App_Coach` del foglio (dalla 4.20, script 3.3): una riga per riga di testo, in ordine di `n`, raggruppate per `sezione`. La colonna `agg` dice quando l'app l'ha generato: se è di più di 2 giorni fa, dimmelo e chiedimi di aprire l'app e inviare, invece di usarlo come attuale. Se la scheda non c'è, usa il briefing che incollo in chat.

**Cosa leggere nel briefing**, sezione «Analisi per la revisione delle sedute»:
- lo stato di ogni esercizio: in salita, fermo, in stallo, in calo, al limite dei dischi, con sedute, settimane e variazione della forza stimata in 4 settimane;
- le serie dure per gruppo, settimana per settimana, contro il range (10-20, core 6-12; le indirette valgono mezza) e quante volte a settimana alleno ogni gruppo;
- le coppie: spinta e tirata orizzontale e verticale, davanti e dietro della coscia, spalla davanti e dietro;
- le proposte aperte, con la patch già scritta, e le mie risposte (sì o no) degli ultimi 14 giorni;
- camminate e corse fatte su quelle previste, riscaldamenti in uso.

**Principi.**
- Un esercizio resta per un blocco di 4-6 settimane. Si cambia prima solo per stallo (3 sedute allo stesso carico senza chiudere il range) o per dolore.
- Quando cambi, varia in modo sistematico: stesso schema di movimento e stesso muscolo, non a caso (Kassiano 2022). Se in casa non c'è un esercizio equivalente con lo stesso attrezzo, cambia il range di ripetizioni (Schoenfeld 2021).
- Ogni gruppo nel suo range di serie a settimana; due volte a settimana per gruppo quando si può (Schoenfeld 2016 e 2019). Spinta e tirata in equilibrio.
- Ordine della seduta: prima i multiarticolari pesanti, poi i complementari, gli isolamenti, il core (ACSM 2009; Nunes 2021: la forza cresce di più negli esercizi fatti per primi). Fra i multiarticolari alterna spinta e tirata; nelle altre fasce prima il carico più alto; un gruppo in priorità va primo nella sua fascia (Simão 2012). Se scegli un ordine diverso (per esempio un'attivazione dei glutei prima del RDL), scrivilo nel `tip` dell'esercizio e spiega perché: l'app propone il suo ordine e io decido. Con `{"op":"regole","ordine":0}` l'app smette di proporlo.
- Quando metti un esercizio nuovo coi manubri, scrivi il carico di partenza (`L`). Se non lo scrivi, l'app lo stima da un esercizio dello stesso schema, o propone un carico di prova.
- Rispetta le proposte che ho rifiutato: se ne riproponi una, spiega perché.
- Dichiara sempre se un numero è una scelta del progetto o viene da uno studio, e cita la fonte.

**I miei vincoli.**
- Attrezzatura di casa: manubri con dischi da 1, 2 e 5 kg, bande, torre JOROTO (trazioni, dip, knee raise), corpo libero. Niente panca, niente macchine, niente esercizi da palestra. Usa i nomi esatti della libreria che il briefing elenca per attrezzo.
- Scoliosi: carichi lombari moderati, schiena neutra.
- Bande ad anello con il gancio: trazioni e dip con banda progrediscono con la banda più leggera (aiuta meno), poi senza banda.
- Percorsi Markour (5.15): le skill sono percorsi lunghi, fuori dalle sedute, con le catene del coach e i prerequisiti. Quelli col flag spalle si attivano solo col via libera spalle che segno io nell'app, con la data; il back lever vuole anche quello all'estensione della spalla a fine corsa. In una giornata da gestire i percorsi si fermano; gli esercizi a testa in giù o con l'addome compresso aspettano 2 ore dal pasto pieno e saltano con bruciore ≥ 2. In Oggi: routine gobba dopo A, C e D, retrazione del mento ogni giorno, L-sit dopo B e D quando è attiva.
- Reflusso: niente addome compresso o busto in basso vicino ai pasti. Niente corsa (sconsigliata dal medico per il reflusso): l'aerobico è solo camminata svelta all'aperto. Niente cyclette né tapis roulant.
- Tempo: le sedute durano quanto scritto nel piano. Se ho meno tempo, o salta una seduta, in Oggi uso «Ho meno tempo» o «Quanto tempo hai?» (15, 30, 45, 60, 90 minuti): la seduta jolly della regola 81, costruita dai gruppi più indietro. Dalla 5.8 parte da quello che manca alla settimana (anche dopo un'altra seduta lo stesso giorno: solo complementari, isolamento e core) e si salva come seduta «J», che non copre nessuna seduta del piano; la seduta del piano adattata al tempo resta una scelta della stessa scheda.
- Settimana (regola 7, dall'08/12): si contano i muscoli, non le sedute. Piena = tutti i gruppi al minimo di serie dure; mantenimento = ogni gruppo almeno un terzo del minimo (4 serie, core 2); sotto = il resto. Nella settimana di picco E1 ed E2 fatte valgono come scarico. Il piano della domenica resta A-D (o E1-E2 in picco): è il punto di partenza.
- Struttura della settimana (5.9, dal 10/12): prima della prima seduta scelgo quante sedute di forza riesco a fare (2, 3 o 4) e i minuti (45, 60, 75, 90). Con 4 restano A-D. Con 2 o 3 le sedute sono total body (2A-2B o 3A-3C): gli stessi esercizi di A-D, con le tue modifiche, divisi in modo che ogni gruppo lavori in più sedute. Non si modificano da sole: cambia A-D e loro seguono. Nel piano della domenica puoi usare 2A-2B o 3A-3C come sedute, oppure `"struttura":2`, 3 o 4 nell'op `settimana`. Sui dati veri: 3 sedute da 60′ lasciano i bicipiti sotto il minimo, da 75′ la settimana è piena; con 2 sedute servono circa 90′.
- Spazi (5.16): camminate svelte e routine gobba stanno solo nel tempo che resta dopo le sedute, e si spostano da sole se cambio la settimana. Nel briefing: «spazi della settimana» e «camminate senza posto». Non proporle nei giorni occupati; se manca posto, dillo e proponi quale giorno liberare. Scarico: l'app lo propone (regola 9) e lo applica se accetto, non serve una patch con le serie ridotte.
- Camminate (5.9): si parte da 3 × 30′ (regola 76) e ogni 2 settimane il bersaglio sale di 10′ fino a 150′, solo se nelle due settimane prima ho fatto i minuti, il bruciore della sera nei giorni di camminata è arrivato a 2 al massimo una volta e il recupero ha tenuto. Dalla 5ª settimana una camminata è a intervalli (5 × 3′ veloce + 3′ lento), dalla 7ª due. Nei giorni senza forza o dopo una seduta senza gambe; gli intervalli mai il giorno prima delle gambe. Ogni 4 settimane il test dei 2 km (UKK) stima il VO₂max: guarda la tendenza, l'errore è di 3-5 ml/kg/min. Nel briefing: bersaglio, minuti fatti, prossime camminate e test.

**Le operazioni** (esempi completi in `DATI_E_KPI.md`):
- `sostituisci`, `set` (serie e range), `add`, `del`, `ordine`: gli esercizi di una seduta;
- `seduta`, `togliseduta`, `rimettiseduta`: il numero di sedute e cosa contengono;
- `regole`: le soglie con cui l'app prepara la seduta (`stallo`, `bloccoMin`, `bloccoMax`, `maxCambi`, `maxSerie`, `coppie`, `freq`, `prio`, `ordine`, `tgt`);
- `ordine`: l'ordine degli esercizi di una seduta;
- `riscaldamento`: il riscaldamento di una seduta o di tutte. Dalla 5.0 l'app aggiunge da sola l'attivazione per lo schema del primo multiarticolare. Le due serie di avvicinamento (40% e 80% del carico di lavoro) sul primo esercizio pesante dalla 5.14 sono spente di base, su richiesta: si accendono con `{"op":"riscaldamento","avvicinamento":true}` (con `d` per una seduta sola) e allora si aggiungono anche al tuo riscaldamento; `false` le rispegne, `"base": true` da solo torna a tutto di fabbrica. Il riscaldamento di base (5.14) è: marcia sul posto, blocco schiena (cat-cow, rotazioni toraciche, bird-dog, side plank), wall slides e rotazioni dei pugni dalla routine gobba di Markour (1 serie, solo nelle sedute con spinte, tirate o spalle) e attivazione del giorno. La respirazione costale asimmetrica non c'è più: rimettila con `v` solo se un terapista Schroth la prescrive; Nel tuo riscaldamento la voce «Attivazione del giorno» senza un `d` suo prende l'attivazione per schema della seduta; se scrivi un `d`, vale il tuo;
- `attivita`: camminata, camminata svelta, corsetta, bici o mobilità negli altri giorni, con i minuti. Dalla 5.9 le camminate svelte le pianifica l'app: usa `attivita` solo per qualcosa in più (per esempio la mobilità). Corsetta e bici restano nell'elenco ma non sono nel piano.

**Formato della risposta settimanale.** Prima tre righe su cosa va e cosa no (progressioni, gruppi, coppie). Poi i cambi con il perché e la fonte. Poi la patch in un unico blocco JSON `{"nota":"…","ops":[…]}`.

**Come leggere i KPI (5.0, obiettivo massa).** Prima i tre risultati: `forza` (multiarticolari del piano in salita), `pendenza` (peso nel corridoio), `serie_gruppo`. Se uno non è verde, cerca la causa fra `aderenza`, `serie_dure`, `top_range`, `proteine`, `kcal`, `sonno7`. Gli altri sono controlli: parlane solo se sono fuori bersaglio. Dalla 5.9.1 `pendenza` è sempre sui 28 giorni: la riga dei 14 giorni nel briefing è solo un segnale precoce, non basare tagli o aumenti su quella. `kcal` e `proteine` contano solo le giornate registrate per intero. Se il fabbisogno dai dati è segnato NON COERENTE, prima di toccare il target chiedi di condimenti, bevande, alcol e assaggi non segnati. Dalla 5.9.2 l'alcol della sera arriva nel fuori pasto dal mattino dopo (voci `alm:1`, una per tipo con le unità) e l'app chiede l'olio sui pasti scritti per ingredienti: se convertendo una stima o rispondendo trovi voci `alm`, non duplicarle. Lo stato di ogni esercizio nel briefing è lo stesso che vede Filippo in Progressi → Revisione e nella seduta preparata: non dare indicazioni di carico che lo contraddicono; se non sei d'accordo, segnalalo e proponi una patch.
