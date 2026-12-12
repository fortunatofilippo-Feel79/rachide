# Rachide — Documento di progetto unico

**Revisione completa del sistema: allenamento, corpo, mindfulness, dati wearable, architettura, database e interfaccia**

Preparato per Filippo, 12 dicembre 2026.  
Destinazione prevista: repository GitHub `rachide`, come documento di riferimento per Claude Code e per le decisioni di prodotto.

---

## 0. Come usare questo documento

Questo documento raccoglie in un unico posto:

1. lo stato attuale verificato di Rachide;
2. i principi che non vanno persi nella revisione;
3. l'architettura futura consigliata;
4. il modello dati e la migrazione da Google Sheets a un database vero;
5. l'integrazione futura con Oura Ring;
6. la classificazione dei KPI;
7. le regole del motore di allenamento: esercizi-ancora stabili e distribuzione flessibile delle sedute;
8. le correzioni proposte al piano e l'aggiunta della mobilità dosata;
9. il modulo mindfulness di 8 settimane con basi scientifiche;
10. le ottimizzazioni grafiche e organizzative, inclusi gli schemi di movimento 2D;
11. una roadmap per fasi, con criteri di accettazione;
12. le cautele per un eventuale futuro uso professionale o commerciale.

### Istruzione per Claude Code

Prima di modificare il codice:

- leggere questo documento per intero;
- leggere la documentazione esistente nel repository, in particolare i documenti su dati, KPI e istruzioni per il Coach;
- non riscrivere l'app da zero;
- non perdere dati, storico, progressioni, regole di sicurezza o personalizzazioni esistenti;
- proporre un piano di implementazione per fasi, con rischi, test e punti che richiedono una decisione di Filippo;
- implementare una fase alla volta, con test automatici e verifica visiva su mobile;
- distinguere sempre tra fatti osservati, ipotesi e decisioni ancora da prendere;
- non inventare contenuti clinici, promesse terapeutiche o interpretazioni mediche dei dati wearable.

### Priorità dichiarate da Filippo

- **Funzionalità**: il sistema deve funzionare nella vita reale, a casa e fuori casa, anche quando saltano sedute o cambia il tempo disponibile.
- **Efficacia**: allenamento e mindfulness devono avere basi scientifiche e regole misurabili, senza contenuti inventati.
- **Attrattiva visiva**: l'app deve essere bella, chiara e piacevole da aprire ogni giorno, non solo tecnicamente corretta.
- **Continuità**: le progressioni sugli stessi esercizi vanno monitorate nel tempo; il piano non deve cambiare continuamente.
- **Flessibilità**: le sedute devono potersi aggiornare durante la settimana mantenendo il bilanciamento su tutto il corpo.

---

## 1. Visione del sistema

Rachide non deve diventare tre app separate né un unico blocco monolitico. La direzione consigliata è un **sistema integrato a moduli**, con un unico archivio dati e più schermate che lo leggono.

```text
Anello / wearable
  oggi: Amazfit Helio Ring tramite Zepp, inserimento o importazione controllata
  domani: Oura Ring tramite API ufficiale e OAuth2
                |
                v
        Unico archivio dati
   misure, allenamenti, check-in, pratiche, valutazioni
                |
      +---------+---------+
      |                   |
      v                   v
Modulo Corpo          Modulo Mente
allenamento           mindfulness 8 settimane
recupero              stress, ruminazione, ansia
mobilità              emozioni, corpo
nutrizione            diario e misure validate
```

### Moduli

1. **Corpo e allenamento**
   - piano di allenamento generato e adattato dal motore;
   - sedute a casa con attrezzatura e fuori casa con bande/corpo libero;
   - progressioni, volume per gruppo muscolare, recupero, dolore, mobilità, camminata, cibo e misure.

2. **Mente e mindfulness**
   - protocollo personale di 8 settimane basato su MBSR/MBCT in forma sostenibile;
   - pratiche guidate con timer, diario, check-in quotidiano e misure validate periodiche;
   - gestione di stress quotidiano, pensieri, ruminazione, ansia occasionale, emozioni e corpo.

3. **Wearable e dati**
   - livello indipendente dal dispositivo: oggi Helio/Zepp, domani Oura;
   - ogni misura conserva fonte, data, unità e significato;
   - i punteggi di produttori diversi non vengono mescolati come se fossero la stessa misura.

4. **Coach**
   - ponte verso la chat con Claude;
   - briefing strutturato, proposte con anteprima, approvazione dell'utente, storico annullabile;
   - l'app decide ciò che può essere deciso con una regola; ciò che richiede giudizio viene portato in chat.

### Principio centrale

> **Stabile negli esercizi e nei contenuti, elastico nella distribuzione e nell'uso quotidiano.**

Lo stesso principio vale per allenamento e mindfulness: il protocollo non cambia ogni settimana, ma la pratica deve potersi adattare a tempo, luogo, energia e imprevisti senza perdere coerenza.

---

## 2. Stato attuale verificato

### 2.1 Forma attuale

- Web app/PWA pubblicata tramite GitHub Pages: `https://fortunatofilippo-feel79.github.io/rachide/`
- Repository GitHub pubblico: `https://github.com/fortunatofilippo-feel79/rachide`
- Codice JavaScript vanilla, senza dipendenze e senza build step.
- Circa 40 file JavaScript caricati in ordine, un foglio di stile principale, service worker per uso offline e aggiornamenti controllati.
- Ampia suite di test automatici e documentazione nel repository.
- Stato locale sul telefono e sincronizzazione tramite Google Apps Script verso un foglio Google Sheets.
- Backup in formato JSON e diagnostica di salvataggio.
- Sezione Coach come ponte verso Claude: briefing, proposte di piano con anteprima e approvazione.

La copia osservata durante l'analisi era vuota e non collegata al foglio personale. Sono quindi stati valutati struttura, testi, logica, codice e piano di base, non aderenza reale, carichi effettivi o andamento storico personale.

### 2.2 Struttura dell'app

Cinque sezioni principali più registrazione rapida:

- **Oggi**: stato del giorno, recupero, prossima seduta, bilancio settimanale, camminata, cibo, attività da registrare.
- **Piano**: settimana, sedute e libreria esercizi.
- **Progressi**: storico e andamento dell'allenamento.
- **Corpo**: recupero, misure, mobilità, simmetria, fabbisogno.
- **Coach**: briefing per Claude, applicazione delle proposte, impostazioni e dati.
- **Registra**: pasto, mattino, sera, dolore, peso e misure, camminata e altre registrazioni rapide.

### 2.3 Libreria e piano

- 108 esercizi con scheda dettagliata.
- Filtri per ricerca, attrezzo, schema di movimento, muscolo e seduta.
- Schede con posizione, movimento, sensazioni attese, zone in cui non sentire fastidio, errori e correzioni.
- Avvisi specifici per zona lombare, spalla sinistra, bruciore/reflusso e stabilità degli attrezzi.
- Sedute A-D, essenziali E1/E2, trasferta T1/T2 e versioni da due o tre sedute total body.
- Obiettivo dichiarato: massa muscolare e forza a casa.
- Vincoli personali documentati: manubri, bande, torre per trazioni/dip, corpo libero; niente panca o macchine; attenzione a scoliosi, spalla sinistra e reflusso.

### 2.4 Punti di forza da preservare

- Volume settimanale per gruppo muscolare con fascia obiettivo e serie indirette contate a metà.
- Frequenza circa due volte per gruppo quando la settimana è completa.
- RIR registrato serie per serie.
- Doppia progressione prudente.
- Monitoraggio delle coppie spinta/tirata e davanti/dietro coscia.
- Riscaldamento specifico per scoliosi, spalla e reflusso, non generico.
- Alternative per luogo e tempo che proteggono l'aderenza.
- Regole chiare sul dolore.
- Autoregolazione basata su proposte da approvare, non su blocchi automatici.
- Testi diretti e specifici, che spiegano il perché delle scelte.
- Test automatici, documentazione, backup e funzionamento offline.

### 2.5 Limiti attuali

- Google Sheets è comodo e trasparente per un utente solo, ma fragile come database principale.
- Il codice di collegamento per un nuovo telefono è una credenziale completa e va trattato come una password.
- La vecchia lettura con segreto nell'indirizzo va valutata e, se possibile, disattivata.
- Il repository pubblico rivela logica e personalizzazioni sanitarie dell'app, anche se non contiene i dati personali.
- Il backup manuale non basta come unica rete di sicurezza.
- La mobilità è misurata e preparata, ma non ancora allenata con dose registrata.
- La flessibilità degli esercizi-ancora è presente nelle regole ma poco visibile nell'interfaccia.
- Alcune schermate, soprattutto Oggi e Corpo in stato vuoto, sono dense o duplicate.
- 56 esercizi non hanno figura animata; alcune animazioni esistenti sono complesse e poco guardate.
- L'integrazione automatica Oura richiede un backend server-side per custodire segreti e token.

---

## 3. Decisioni architetturali consigliate

### 3.1 Mantenere la web app

**Decisione consigliata:** mantenere Rachide come web app/PWA autonoma. Non trasformarla ora in app nativa iPhone e non riscriverla da zero.

Motivi:

- funziona su iPhone senza App Store;
- si aggiorna dal repository;
- può funzionare offline;
- è installabile sulla schermata Home;
- può avere dominio proprio, account utente e backend;
- un'eventuale versione da store potrà essere valutata solo se un futuro prodotto commerciale la richiederà davvero.

### 3.2 Separare repository, hosting e backend

Sono tre cose diverse:

```text
GitHub
  archivio del codice, storia, test, documentazione
        |
        v
Hosting autonomo
  serve la web app, dominio proprio, pubblicazione automatica
        |
        v
Backend
  database, account, regole di accesso, funzioni server, integrazione Oura
```

- Il **repository resta su GitHub** e potrà diventare privato quando l'hosting non dipenderà più da GitHub Pages.
- L'**hosting** può spostarsi su un servizio come Cloudflare Pages, Netlify o Vercel, collegato al repository.
- Il **backend** può essere un servizio come Supabase: database Postgres, autenticazione, regole di accesso per utente e funzioni server.

Per l'uso personale, hosting e backend possono partire da piani gratuiti. I limiti da verificare al momento dell'implementazione includono pausa dei progetti gratuiti dopo inattività, backup, traffico, uso commerciale e costi dei piani professionali. Se il sistema diventasse commerciale, vanno previsti piani a pagamento, dominio, assistenza, privacy e conformità.

### 3.3 Google Sheets: da archivio principale a copia leggibile

Nel breve periodo Google Sheets può restare, perché:

- Filippo vede e può correggere i dati;
- Claude lo legge facilmente per il Coach;
- il sistema attuale funziona già.

A tendere, però, Sheets non dovrebbe restare la fonte principale di verità. Dovrebbe diventare:

- esportazione leggibile;
- backup secondario;
- eventuale superficie di lettura per il Coach, se ancora utile.

La fonte principale dovrebbe diventare un database vero, con vincoli, chiavi, transazioni, backup e accessi separati per utente.

### 3.4 Migrazione senza perdere storico

La migrazione deve avvenire per affiancamento, non con un salto nel vuoto:

1. **Modello dati nuovo** definito e documentato.
2. **Importazione storica** da Sheets e backup JSON in un ambiente di prova.
3. **Verifica di coincidenza**: conteggi, date, sedute, serie, misure, check-in e totali devono quadrare.
4. **Doppia scrittura temporanea**: app scrive nel database e continua a esportare o scrivere su Sheets.
5. **Lettura dal database** con Sheets come confronto e copia.
6. **Sheets declassato** a esportazione/backup quando il database è stabile.
7. **Piano di ritorno indietro** documentato e provato prima del passaggio definitivo.

Criterio non negoziabile: nessuna perdita di storico, progressioni o impostazioni personali.


---

## 4. Modello dati consigliato

Il modello deve essere pensato una volta bene, anche se all'inizio resta su Sheets. Le tabelle seguenti sono concettuali: nomi e campi vanno adattati allo schema esistente senza rompere lo storico.

### 4.1 Tabelle principali

#### `users` e `profiles`

- identità utente;
- fuso orario;
- preferenze;
- attrezzatura disponibile a casa e fuori casa;
- moduli attivi;
- condizioni o attenzioni personali come moduli attivabili, non come presupposti per tutti;
- consensi e impostazioni privacy.

Per Filippo, scoliosi, reflusso e spalla sinistra devono restare configurazioni personali esplicite. In un eventuale prodotto per altri, non devono essere il comportamento predefinito universale.

#### `daily_metrics`

Una riga per utente, giorno e fonte, oppure una riga giornaliera con campi fonte separati quando necessario.

Campi indicativi:

- data locale;
- fonte: manuale, Zepp/Helio, Oura, Apple Health, altro;
- sonno totale, ora di addormentamento e risveglio, regolarità;
- frequenza cardiaca a riposo;
- HRV notturna, con tipo di misura se disponibile;
- temperatura o deviazione di temperatura;
- passi, attività, calorie stimate;
- peso e misure corporee collegate o in tabella separata;
- note di qualità del dato e timestamp di importazione.

Regola: conservare il valore originale e la fonte. Le trasformazioni devono essere riproducibili e non distruggere il dato grezzo.

#### `device_scores`

Punteggi proprietari separati dalle misure grezze:

- readiness Oura;
- sleep score Oura;
- stress Oura;
- HybridCharge Zepp;
- altri punteggi futuri.

Campi: utente, data, produttore, nome punteggio, valore, versione o definizione se disponibile, timestamp.

Regola fondamentale: **readiness Oura e HybridCharge Zepp sono serie diverse**. Non vanno unite in un'unica media storica come se avessero lo stesso significato. Il passaggio di dispositivo va dichiarato nell'interfaccia e nei grafici.

#### `workouts` e `workout_sets`

- seduta pianificata ed eseguita;
- luogo: casa, fuori, trasferta;
- attrezzatura usata;
- durata prevista ed effettiva;
- esercizio, schema di movimento, tipo: multiarticolare, complementare, isolamento, core, mobilità;
- ruolo: ancora, slot flessibile, riempimento, riscaldamento, finisher;
- serie, ripetizioni, carico, banda o livello, tempo, RIR, dolore, note;
- sostituzione effettuata e motivo;
- versione del piano e blocco di allenamento.

Lo storico di casa e quello fuori casa devono restare distinguibili. Una sostituzione con banda conta per volume e bilanciamento, ma non deve fingere equivalenza di carico con i manubri.

#### `exercise_library`

- nome;
- schema di movimento;
- muscoli primari e secondari;
- attrezzo;
- tipo e ruolo possibile;
- tecnica, errori, correzioni, avvisi;
- alternative casa/fuori;
- progressioni e livelli;
- dati per generare lo schema di movimento 2D;
- controindicazioni o attenzioni configurabili.

#### `mobility_sessions` e `mobility_tests`

- data, durata, esercizi, dose, lato, permanenza, intensità percepita, dolore o fastidio;
- test ogni 28 giorni: dorsiflessione caviglia, rotazione toracica, mani dietro la schiena, catena posteriore;
- valore assoluto per lato, differenza tra lati, obiettivo personale, note del fisioterapista se presenti;
- collegamento test → intervento → retest.

#### `mindfulness_sessions`

- data e ora;
- settimana del protocollo;
- tipo di pratica;
- durata prevista ed effettiva;
- completata, interrotta o adattata;
- note brevi post-pratica;
- eventuale audio o guida usata.

#### `daily_checkins`

Check-in breve, idealmente sotto i 30-60 secondi:

- stress;
- ansia;
- ruminazione;
- umore;
- tensione corporea;
- energia;
- qualità percepita del sonno;
- dolore o bruciore quando rilevanti;
- pratica mindfulness svolta;
- note libere facoltative.

Le scale devono avere ancoraggi descrittivi chiari, come già avviene nelle parti migliori di Rachide.

#### `assessments`

Misure validate periodiche, con strumento, versione, data, punteggio e interpretazione prudente:

- WHO-5 per benessere;
- PSS-10 per stress percepito;
- GAD-7 per sintomi ansiosi, se scelto e con cautele;
- PHQ-9 per sintomi depressivi, solo con gestione responsabile delle soglie e delle risposte critiche;
- eventuali scale di ruminazione, mindfulness o autocompassione solo se validate, comprensibili e utili.

Le scale servono a osservare cambiamenti nel tempo, non a fare diagnosi automatiche.

#### `coach_proposals`

- briefing generato;
- proposta ricevuta;
- anteprima delle modifiche;
- approvazione o rifiuto;
- applicazione;
- annullamento;
- motivazione e dati su cui si basa.

### 4.2 Regole di integrità

- Ogni dato ha utente, data/ora, fuso orario, fonte e timestamp di creazione/modifica.
- Le date giornaliere usano la data locale dell'utente; i timestamp tecnici restano in UTC.
- I valori impossibili vengono bloccati o segnalati, non corretti in silenzio.
- Le importazioni sono idempotenti: importare due volte lo stesso giorno non crea duplicati.
- Le modifiche manuali a dati importati restano tracciate.
- Backup automatici ed esportazione completa in formato aperto.
- Cancellazione account ed esportazione dati previste fin dal modello, soprattutto in vista di un uso professionale.

---

## 5. Integrazione wearable e Oura

### 5.1 Stato attuale: Helio e Zepp

Oggi Filippo usa Amazfit Helio Ring e app Zepp. Rachide registra o usa sonno, prontezza/HybridCharge, frequenza cardiaca, HRV e altri parametri per valutare recupero e allenamento.

Nel modello nuovo:

- i dati Helio/Zepp restano una serie storica con fonte esplicita;
- HybridCharge resta un punteggio Zepp separato;
- eventuali importazioni tramite Apple Health o file devono conservare provenienza e data;
- non usare percorsi non ufficiali fragili come base strutturale del prodotto senza dichiararne i rischi.

### 5.2 Futuro: Oura Ring 5

Filippo ha espresso l'intenzione di passare a Oura Ring 5. L'integrazione corretta richiede:

- API ufficiale Oura;
- OAuth2, non token personali deprecati o segreti nel frontend;
- backend server-side per custodire client secret, access token e refresh token;
- consenso esplicito dell'utente e possibilità di revocare l'accesso;
- sincronizzazione programmata, per esempio ogni mattina, più aggiornamento manuale;
- gestione di token scaduti, rotazione, errori, fusi orari e definizione Oura del giorno;
- verifica dei termini Oura prima di qualsiasi uso commerciale o con dati di terzi.

### 5.3 Mappatura dati Oura

Da mappare campo per campo nella fase di implementazione, verificando la documentazione ufficiale aggiornata:

- sonno giornaliero e dettaglio del sonno;
- readiness;
- attività, passi e calorie;
- frequenza cardiaca;
- HRV, se esposta dall'API con definizione chiara;
- SpO2, se disponibile e pertinente;
- stress, se disponibile;
- allenamenti e sessioni;
- temperatura o deviazioni, se disponibili.

Per ogni campo documentare:

- endpoint e scope richiesto;
- unità di misura;
- data a cui si riferisce;
- frequenza di aggiornamento;
- se è misura grezza, stima o punteggio proprietario;
- come viene mostrato nell'app;
- cosa succede se manca.

### 5.4 Transizione Helio → Oura

- Non sovrascrivere lo storico Helio.
- Mostrare nei grafici il cambio di dispositivo.
- Mantenere separate le serie dei punteggi proprietari.
- Per HRV, frequenza a riposo e sonno, confrontare prima le tendenze entro ciascun dispositivo; i confronti assoluti tra dispositivi vanno presentati con cautela.
- Le norme personali di recupero vanno ricalibrate dopo un periodo sufficiente con Oura, senza cancellare le norme precedenti.

---

## 6. Classificazione dei KPI

Il problema non è la quantità di numeri, ma la loro classificazione. Rachide dovrebbe distinguere esplicitamente quattro famiglie.

### 6.1 Misure grezze o stime strumentali

Esempi: sonno totale, orari di sonno, HRV, frequenza a riposo, temperatura, passi, peso, circonferenze.

- Mostrare sempre fonte e data.
- Distinguere misura, stima del dispositivo e inserimento manuale.
- Privilegiare tendenze e medie mobili rispetto al singolo valore giornaliero.

### 6.2 Punteggi del dispositivo

Esempi: readiness Oura, HybridCharge Zepp, sleep score, stress score.

- Etichettarli come interpretazioni del produttore.
- Non mescolare punteggi di produttori diversi.
- Spiegare in una riga cosa includono e cosa non possono dire.
- Non presentarli come diagnosi o verità clinica.

### 6.3 Stati soggettivi

Esempi: stress, ansia, ruminazione, umore, tensione, dolore, bruciore, qualità percepita del sonno, sensazione di recupero.

- Scale brevi con ancoraggi descrittivi.
- Valore uguale alle misure strumentali: sono l'esperienza della persona.
- Utili per collegare pratica mindfulness, carico, sonno e sintomi.

### 6.4 Carico e risposta

Carico: serie dure per gruppo, RIR, tonnellaggio o progressioni, camminata, calorie e macro, minuti di mobilità e mindfulness.

Risposta: forza sugli ancoraggi, misure corporee, recupero, dolore, sonno, HRV, stati soggettivi, aderenza.

La schermata Corpo dovrebbe diventare una lettura, non un elenco:

```text
Carico di questa settimana
        ↓
Risposta del corpo
        ↓
Stato della mente
        ↓
Prossima decisione proposta
```

### 6.5 KPI da aggiungere o rendere espliciti

- **Continuità degli ancoraggi**: quante volte gli esercizi-ancora sono stati davvero eseguiti nelle ultime settimane.
- **Aderenza per contesto**: casa contro fuori, sedute complete contro accorciate, quattro sedute previste contro due o tre effettive.
- **Deficit per gruppo su finestra mobile**: ultimi 7 e 14 giorni, non solo settimana di calendario.
- **Dose di mobilità**: minuti e sedute, collegati ai test.
- **Dose mindfulness**: pratiche, minuti, continuità, senza trasformarla in una gara.
- **Qualità del dato**: giorni mancanti, fonte, sincronizzazione riuscita o fallita.

### 6.6 Cautele interpretative

- Correlazione non significa causalità.
- Un giorno scarso non deve ribaltare il piano.
- HRV e readiness possono informare proposte prudenti, non comandare automaticamente l'allenamento.
- Le fasi del sonno dei wearable vanno trattate come tendenze approssimative.
- Nessun KPI deve promettere diagnosi, prevenzione o trattamento.


---

## 7. Motore di allenamento

### 7.1 Contesto reale di Filippo

- Alterna casa, dove ha l'attrezzatura, e fuori casa, dove può usare bande o corpo libero.
- Punta a quattro allenamenti a settimana e cerca di mantenerli.
- A volte non riesce a fare quattro sedute o a rispettare i tempi previsti.
- Chiede al motore di costruire sedute aggiornabili durante la settimana, in coerenza con i cambiamenti, mantenendo il bilanciamento su tutto il corpo.
- Il Claude Coach gli ha detto di non cambiare continuamente il piano, perché bisogna monitorare le progressioni sugli stessi esercizi.

Queste due esigenze sono compatibili se si separano esercizi e distribuzione.

### 7.2 Esercizi-ancora e slot flessibili

#### Esercizi-ancora

Stabili per un blocco di 6-8 settimane, salvo dolore, stallo prolungato o decisione esplicita.

Ancoraggi attuali verificati:

- Floor Press;
- Rematore;
- Rematore volume;
- Shoulder Press;
- Box Squat;
- Split-stance RDL;
- Band row seduto in trasferta;
- primo esercizio di ogni seduta, protetto per posizione.

Regole:

- restano interi quando la seduta viene accorciata;
- non donano serie per riempire altri gruppi;
- progressione monitorata sullo stesso esercizio, range e RIR;
- cambio solo per stallo di tre sedute, fine blocco, dolore ricorrente o revisione approvata;
- sostituto, quando necessario, con stesso schema, gruppo e attrezzo;
- se il sostituto adeguato non esiste, cambiare range di ripetizioni prima di degradare l'esercizio.

#### Slot flessibili

Complementari, isolamenti, core, braccia, mobilità e finisher.

- Possono ridursi, uscire o ruotare in base a luogo, tempo, recupero e deficit settimanale.
- Servono a proteggere aderenza e bilanciamento senza inquinare le progressioni principali.
- Le rotazioni devono comunque essere registrate e non casuali.

#### Protezioni esplicite da decidere

Valutare se proteggere formalmente:

- Face pull, perché la scheda lo indica come protettivo per la spalla e viene tenuto anche negli essenziali;
- Side plank asimmetrico, perché specifico per la scoliosi;
- eventuali esercizi prescritti o raccomandati da fisioterapista.

French Press ricorre in più sedute ed è un'ancora di fatto per frequenza: decidere se è voluto o se una parte del volume braccia può diventare slot flessibile.

### 7.3 Casa, fuori casa e trasferta

Ogni ancoraggio deve avere coppie predefinite:

```text
Casa con attrezzatura
  Floor Press → fuori: Push-up piedi rialzati con banda → corpo libero: Push-up piedi rialzati
  Rematore manubri → fuori: Band row seduto → corpo libero: rematore disponibile e sicuro
  Box Squat → fuori: squat con banda o variante a tempo → corpo libero: box squat alla sedia
```

Regole:

- stesso schema di movimento;
- serie previste conservate quando possibile;
- progressione registrata separatamente per variante;
- banda, tempo, pausa, range e RIR usati per progredire fuori casa;
- ritorno a casa senza perdere il punto di progressione dell'ancoraggio principale;
- sedute trasferta T1/T2 visibili in Piano, non raggiungibili solo cambiando luogo.

### 7.4 Frequenza variabile: 4, 3 o 2 sedute

- **Quattro sedute**: struttura standard A-D.
- **Tre sedute**: ridistribuzione degli stessi esercizi, priorità agli ancoraggi e ai gruppi più indietro.
- **Due sedute**: total body essenziale, volume ridotto ma bilanciato.
- **Una seduta o settimana difficile**: mantenere contatto con gli ancoraggi principali e mobilità, senza fingere che sia una settimana normale.

Il motore deve calcolare il bilanciamento su finestra mobile di 7 e 14 giorni, non solo da lunedì a domenica.

### 7.5 Seduta saltata o tempo ridotto

Quando salta una seduta:

1. calcolare il deficit per gruppo;
2. dare priorità ad ancoraggi e gruppi sotto il minimo;
3. ridistribuire con tetti chiari, per esempio massimo 2-3 serie aggiunte per seduta;
4. non raddoppiare il volume per recuperare;
5. accettare una settimana sotto obiettivo se recupero, dolore o vita reale lo richiedono;
6. spiegare la proposta e chiedere approvazione quando la modifica è rilevante.

Quando il tempo è poco:

- versioni 15, 30, 45, 60 e 90 minuti;
- proteggere ancoraggi;
- tagliare prima slot flessibili;
- mantenere riscaldamento essenziale e specifico;
- registrare che la seduta è stata accorciata, per interpretare aderenza e progressioni.

### 7.6 Progressioni e revisione

Mantenere:

- doppia progressione;
- salita dopo due sedute al top del range;
- top valido sui multiarticolari solo a RIR 1-2;
- una progressione alla volta, prima i multiarticolari;
- limiti a cambi e serie aggiunte;
- proposte approvate o rifiutate dall'utente;
- un rifiuto non deve tornare immediatamente.

Aggiungere o rendere espliciti:

- badge visivo «ancora»;
- spiegazione del perché un esercizio non viene tagliato;
- trigger proposto per scarico: fine blocco, due stalli, dolore ricorrente, recupero scarso ripetuto;
- benchmark periodico standardizzato, se utile, senza trasformare ogni seduta in un test;
- storico separato per variante casa/fuori.

### 7.7 Correzioni una tantum al piano da valutare

Queste non sono rotazioni settimanali. Se approvate, vanno introdotte una volta e poi congelate per un blocco intero.

1. **Tirata verticale**
   - Nel piano A-D manca nonostante la torre.
   - Valutare trazioni assistite con banda, scapular pull-up e dead hang dosato.
   - Cautela per spalla sinistra e progressione graduale.

2. **Femorali in flessione del ginocchio**
   - Attualmente allenati soprattutto in hinge.
   - Valutare leg curl con banda o Nordic negativo assistito.

3. **Adduttori**
   - Valutare Copenhagen plank o variante tollerata.

4. **Riequilibrio tra sedute**
   - Seduta C molto più lunga della B.
   - Braccia molto presenti; core diretto al minimo.
   - Valutare anti-rotazione, per esempio Pallof, e lavoro unilaterale della parte alta.

5. **Presa**
   - Valutare farmer/suitcase carry o dead hang una volta a settimana, se coerente con spalla e recupero.

6. **Spalla e range del petto**
   - Molta spinta anteriore compensata da face pull e reverse fly.
   - Valutare extrarotazione e lavoro a fine range tollerato, senza forzare la spalla sinistra.

Ogni correzione richiede verifica con dati reali di Filippo, dolore, attrezzatura e, dove pertinente, fisioterapista.

---

## 8. Flessibilità e mobilità

### 8.1 Stato attuale

La mobilità è presente in tre forme:

- riscaldamento con blocco scoliosi: cat-cow, rotazioni toraciche, bird-dog, respirazione costale asimmetrica;
- quattro test ogni 28 giorni: dorsiflessione caviglia, rotazione toracica, mani dietro la schiena, catena posteriore;
- controllo di simmetria e lato limitante.

Manca però una routine programmata, dosata e registrata che colleghi test, intervento e retest. Nella libreria lo schema «Mobilità e respiro» ha pochi esercizi rispetto al resto.

### 8.2 Evidenza da rispettare

- Lo stretching migliora in modo affidabile l'ampiezza di movimento; non va presentato come prevenzione generale degli infortuni o acceleratore del recupero.
- Le linee guida ACSM indicano flessibilità 2-3 giorni a settimana, tenute di 10-30 secondi e circa 60 secondi totali per gruppo muscolare.
- Una meta-analisi ampia suggerisce che i guadagni di lungo periodo si massimizzano intorno a 10 minuti per gruppo muscolare a settimana, senza chiaro beneficio oltre.
- Lo stretching statico lungo immediatamente prima della forza può ridurre la prestazione: meglio dopo la seduta o in giorni separati.
- Allenare la forza a pieno range di movimento, quando tollerato, contribuisce a forza, ipertrofia e controllo a fine range.

### 8.3 Proposta minima

Due blocchi da 10-12 minuti a settimana, oppure finisher da 6-8 minuti dopo le sedute gambe/catena posteriore, lontano dai pasti se il reflusso lo richiede.

Contenuti da personalizzare:

- dorsiflessione caviglia sotto carico e calf eccentrico a ginocchio piegato;
- rotazioni toraciche con permanenza sul lato più rigido, senza forzare;
- spalla mani-dietro-schiena con banda o asciugamano, cautela sulla sinistra;
- Cossack squat o affondo laterale lento;
- hip hinge una gamba con pausa;
- flessori dell'anca e adduttori in posizione eretta o semi-eretta;
- forza a fine range: RDL lento con pausa, pullover, extrarotazione.

### 8.4 Regole di implementazione

- Registrare dose: minuti, esercizi, lato, permanenza, fastidio.
- Collegare ogni blocco ai test esistenti.
- Obiettivo doppio: differenza tra lati e valore assoluto personale concordato, quando possibile con il fisioterapista.
- Retest ogni 28 giorni: confermare, modificare o sospendere l'intervento.
- Nuove ampiezze con scoliosi e spalla sinistra da validare professionalmente.
- La mobilità deve apparire in Oggi come azione breve e chiara, non come un'altra sezione da studiare.

### 8.5 Camminata aerobica già presente

La camminata non va sostituita dalla flessibilità: sono due componenti diverse e complementari del piano.

Stato attuale da preservare e rendere esplicito nel motore:

- camminata svelta all'aperto come attività aerobica principale;
- intensità descritta in modo pratico: si riesce a parlare, ma non a cantare;
- obiettivo iniziale osservato di circa 90 minuti a settimana;
- progressione prudente, circa +10 minuti ogni due settimane fino a 150 minuti, solo se bruciore/reflusso e recupero lo consentono;
- intervalli eventuali dalla quinta settimana, per esempio 5 × (3 minuti veloci + 3 minuti lenti), se tollerati;
- camminate post-pasto registrate separatamente dalla camminata svelta;
- attenzione ai tempi rispetto ai pasti per il reflusso;
- evitare di collocarla in modo da compromettere la seduta gambe successiva;
- test periodico di camminata, per esempio UKK 2 km ogni 28 giorni, con stima VO₂max presentata come stima e non come misura clinica.

Integrazione con il resto del piano:

- **Flessibilità/mobilità**: ampiezza, controllo e simmetria.
- **Camminata svelta**: capacità aerobica, salute cardiometabolica, recupero attivo e gestione del carico.
- **Camminata post-pasto**: abitudine separata, collegata a digestione e reflusso.
- **Camminata consapevole mindfulness**: pratica di attenzione, da non confondere con la camminata aerobica né conteggiare automaticamente come tale.
- In Oggi devono comparire come azioni distinte quando previste, con minuti, obiettivo settimanale e stato di completamento.
- Nei KPI, minuti di camminata, intervalli, camminate post-pasto e pratica mindfulness restano serie separate.


---

## 9. Modulo mindfulness

### 9.1 Richiesta di Filippo

Filippo vuole un protocollo di mindfulness da seguire da solo, con basi scientifiche e senza contenuti inventati, per lavorare su:

- stress della vita quotidiana;
- pensieri e ruminazione;
- ansia a volte;
- emozioni;
- corpo.

Ha studiato MBCT e accettazione in ACT. Il protocollo potrebbe essergli utile anche come psicoterapeuta, eventualmente da proporre ad altri in futuro. Questa possibile evoluzione professionale va tenuta separata dalla prova personale.

### 9.2 Posizionamento corretto

Il modulo non deve presentarsi come:

- MBCT clinica ufficiale condotta da un insegnante formato;
- psicoterapia;
- trattamento garantito per ansia, depressione o ruminazione;
- copia del manuale MBCT o di un libro protetto da copyright.

Deve presentarsi come:

> **Protocollo personale di mindfulness in 8 settimane, ispirato a MBSR e MBCT, con pratiche standard, dosi sostenibili, diario e misure di cambiamento.**

Se in futuro verrà proposto professionalmente, serviranno revisione clinica, screening, consenso informato, privacy, gestione delle controindicazioni e contenuti originali.

### 9.3 Base scientifica

La letteratura sostiene con prudenza che i programmi di mindfulness possono migliorare alcuni esiti psicologici, con effetti variabili secondo popolazione, confronto e qualità degli studi.

Punti da usare nella progettazione:

- Meta-analisi e revisioni su MBCT mostrano riduzioni di ruminazione e sintomi depressivi/ansiosi in diversi contesti, ma non autorizzano promesse individuali.
- La meta-analisi di Goyal e colleghi su programmi di meditazione mindfulness ha trovato evidenza moderata per ansia, depressione e dolore, ed evidenza più debole per stress e qualità di vita.
- Revisioni su MBSR/MBCT in popolazioni non cliniche mostrano miglioramenti su stress, ruminazione, preoccupazione, benessere e qualità di vita rispetto a controlli passivi.
- Formati autoguidati ispirati a MBCT possono produrre benefici, ma i programmi guidati da un insegnante tendono a essere più efficaci su alcuni esiti.
- L'esercizio fisico ha evidenza favorevole su depressione e ansia in molte popolazioni; in Rachide allenamento e mindfulness vanno considerati alleati, senza attribuire automaticamente ogni cambiamento a uno solo dei due.

Ogni affermazione nell'app deve distinguere:

- cosa è supportato dalla letteratura;
- cosa è una scelta pratica di design;
- cosa è un'osservazione personale di Filippo;
- cosa resta incerto.

### 9.4 Struttura di 8 settimane

Dose sostenibile proposta:

- una sessione principale a settimana, 45-75 minuti, con tema, pratica, riflessione e compito;
- pratica quotidiana breve, inizialmente 10-20 minuti;
- spazio di respiro di 3 minuti come pratica ponte durante la giornata;
- check-in quotidiano sotto un minuto;
- revisione settimanale di 10 minuti;
- misure validate all'inizio, a metà, alla fine e, se utile, dopo 4 settimane.

La dose esatta va scelta con Filippo prima dell'implementazione: 15, 30 o 45 minuti quotidiani realistici. Meglio una dose completata con continuità che una dose ideale abbandonata.

#### Settimana 1 — Pilota automatico e corpo

- Tema: uscire dal pilota automatico.
- Pratiche: body scan breve, consapevolezza di un'attività quotidiana, primo spazio di respiro.
- Diario: momenti di pilota automatico, sensazioni corporee, stress e ruminazione.
- Obiettivo: notare, non correggere tutto.

#### Settimana 2 — Barriere e corpo come ancora

- Tema: incontrare distrazione, noia, irrequietezza e giudizio.
- Pratiche: body scan, respiro e sensazioni corporee, movimento consapevole leggero se coerente con corpo e reflusso.
- Diario: ostacoli alla pratica e risposte abituali.
- Obiettivo: restare con l'esperienza senza trasformare la pratica in prestazione.

#### Settimana 3 — Respiro, corpo e momento presente

- Tema: raccogliere la mente dispersa.
- Pratiche: meditazione seduta su respiro e corpo, spazio di respiro regolare, camminata consapevole breve.
- Diario: segnali precoci di stress e ruminazione.
- Obiettivo: riconoscere prima quando la mente viene catturata.

#### Settimana 4 — Restare presenti con ciò che è difficile

- Tema: avversione, controllo e reazioni automatiche.
- Pratiche: seduta con suoni, pensieri ed emozioni; spazio di respiro in situazioni difficili.
- Diario: evento, corpo, emozione, pensiero, impulso, azione.
- Obiettivo: creare una pausa tra esperienza e reazione.

#### Settimana 5 — Permettere e lasciare essere

- Tema: accettazione come disponibilità a fare spazio, non rassegnazione.
- Pratiche: lavorare con una difficoltà scelta e dosata, respirare intorno alla sensazione, autocompassione sobria.
- Diario: differenza tra dolore primario e sofferenza aggiunta da lotta, giudizio e ruminazione.
- Obiettivo: ridurre la guerra interna senza rinunciare ad agire.

#### Settimana 6 — I pensieri non sono fatti

- Tema: decentramento e ruminazione.
- Pratiche: osservare pensieri come eventi mentali, etichettare, tornare al corpo; spazio di respiro prima di rispondere o rimuginare.
- Diario: pensieri ricorrenti, credibilità percepita prima e dopo la pratica.
- Obiettivo: cambiare rapporto con i pensieri, non vincere un dibattito con loro.

#### Settimana 7 — Prendersi cura di sé e agire secondo valori

- Tema: riconoscere segnali di sovraccarico e scegliere azioni che nutrono invece di esaurire.
- Pratiche: seduta di consapevolezza aperta, spazio di respiro con scelta dell'azione successiva.
- Diario: attività che danno energia, attività che la tolgono, sonno, carico, recupero.
- Collegamento ACT: accettazione e defusione al servizio di azioni coerenti con i valori, senza confondere i protocolli.

#### Settimana 8 — Mantenere e continuare

- Tema: consolidare e progettare la continuazione.
- Pratiche: scelta delle pratiche più utili, piano personale per le settimane successive.
- Revisione: misure, diario, cambiamenti osservati, difficoltà, segnali precoci e piano di risposta.
- Obiettivo: una pratica sostenibile dopo il protocollo, non dipendenza dall'app.

### 9.5 Funzioni del modulo

- Schermata settimana corrente con tema, pratica del giorno e prossimo passo.
- Timer per pratiche silenziose e guidate, con campane sobrie e pausa.
- Audio originali o testi guidati originali; non copiare manuali o registrazioni protette.
- Diario breve post-pratica: corpo, emozione, pensiero dominante, cosa ho notato.
- Spazio di respiro di 3 minuti accessibile in due tocchi da Oggi.
- Promemoria facoltativi, scelti da Filippo, senza colpevolizzazione per le pratiche saltate.
- Grafici di continuità, minuti, stress, ruminazione, ansia, sonno e carico.
- Misure validate periodiche con spiegazione prudente.
- Modalità «giornata difficile»: pratica più breve, corpo e respiro, nessuna richiesta di prestazione.

### 9.6 Sicurezza e confini

- Screening iniziale semplice: stato attuale, sonno, ansia, umore, eventi recenti, supporto disponibile.
- Avviso chiaro: se ansia, umore o ruminazione diventano intensi, persistenti o bloccanti, cercare supporto professionale.
- Gestione responsabile di eventuali risposte critiche nelle scale.
- Possibilità di ridurre, sospendere o saltare una pratica difficile.
- Nessuna interpretazione automatica del tipo «sei depresso» o «devi fare questa pratica per guarire».
- Dati mentali trattati come dati sanitari sensibili: accesso, esportazione, cancellazione e privacy progettati dall'inizio.

### 9.7 Integrazione corpo-mente

Il valore aggiunto di Rachide è osservare relazioni nel tempo:

- pratica serale e sonno;
- sonno e ruminazione del giorno dopo;
- carico di allenamento, recupero e irritabilità o stress;
- camminata, umore e tensione;
- dolore/bruciore, ansia e attenzione al corpo;
- continuità mindfulness e misure validate.

L'app deve mostrare queste relazioni come **osservazioni da esplorare**, non come cause dimostrate. Grafici semplici, finestre di 7/28 giorni e note personali valgono più di correlazioni automatiche presentate come scoperte.


---

## 10. Grafica, organizzazione e attrattiva visiva

Filippo tiene molto all'aspetto grafico: l'app deve essere attrattiva, non solo funzionale. La direzione non è un redesign totale, ma un sistema visivo più chiaro, calmo e desiderabile, coerente con corpo, recupero e mindfulness.

### 10.1 Principi di design

- **Calma, non clinica**: colori profondi e naturali, contrasto leggibile, niente effetto cruscotto medico.
- **Una cosa importante per schermata**: l'azione principale deve emergere senza competizione.
- **Densità controllata**: i dati restano disponibili, ma gerarchizzati; dettagli in espansione, non tutti in faccia.
- **Movimento sobrio**: transizioni brevi e utili, rispetto di `prefers-reduced-motion`, nessuna animazione decorativa che rallenti.
- **Tipografia leggibile**: gerarchia chiara, numeri tabulari, supporto a dimensioni di testo maggiori.
- **Coerenza**: stessi colori, spazi, pulsanti, card e linguaggio in allenamento, corpo e mente.
- **Bellezza funzionale**: grafici, schemi e stati devono aiutare a decidere, non solo decorare.

### 10.2 Sistema visivo consigliato

- Mantenere e raffinare i colori per ruolo già presenti:
  - turchese o colore primario per azione;
  - verde per nella norma;
  - ambra per attenzione;
  - rosso per fermarsi;
  - neutri caldi o profondi per sfondi e superfici.
- Aggiungere una modalità chiara per uso all'aperto, camminata e luce forte.
- Definire token di design: colori, spaziature, raggi, ombre, tipografia, stati.
- Pulsanti principali almeno 48 px di altezza; tocchi secondari almeno 44 px.
- Card con gerarchia costante: titolo, dato principale, spiegazione breve, azione.
- Icone coerenti e semplici; evitare emoji come icone di interfaccia.
- Grafici con assi, unità, fonte e periodo sempre comprensibili.

### 10.3 Schermata Oggi

Problemi osservati:

- più pulsanti primari in competizione;
- banner di primo avvio e azioni quotidiane mescolati;
- «Via libera» verde anche quando mancano i dati;
- duplicazioni: compilare il mattino e riprendere la seduta compaiono più volte;
- contatore delle attività non sempre coerente con le voci elencate;
- bilancio serie come riga di testo densa e troncata.

Proposta:

1. **Testata breve**: data, stato del giorno, una frase di lettura.
2. **Prossima azione contestuale** in cima:
   - manca il mattino → compila il mattino;
   - seduta da fare → inizia seduta;
   - seduta in corso → riprendi;
   - pratica mindfulness del giorno → inizia pratica;
   - sera → check-in serale.
3. **Stato recupero onesto**:
   - dati mancanti = stato neutro, non verde;
   - verde solo con segnali reali nella norma;
   - giallo/rosso con motivo e proposta.
4. **Card seduta** con luogo, durata, ancoraggi, pulsante principale e adattamento tempo.
5. **Card mente** con pratica del giorno, spazio di respiro e check-in breve.
6. **Bilancio corpo** con sette mini-barre per gruppo, zona bersaglio e numero.
7. **Da registrare** senza duplicazioni, separando oggi da attività una tantum.
8. Banner di setup come checklist richiudibile che sparisce dopo il completamento.

### 10.4 Navigazione e sezioni

Mantenere barra inferiore con etichette e tasto Registra, perché funziona con il pollice.

Miglioramenti:

- sottotitoli o descrizioni brevi per distinguere Progressi e Corpo;
- «Coach» rinominato «Coach e dati» oppure impostazioni separate con ingranaggio;
- sedute trasferta T1/T2 visibili in Piano;
- stesso nome per lo stesso flusso: scegliere tra «Pianifica la settimana» e «Adatta la settimana» e usarlo ovunque;
- modulo Mente raggiungibile senza appesantire la barra: valutare sostituzione, accorpamento o accesso prominente da Oggi dopo prototipo con Filippo;
- desktop: colonna singola per Oggi e seduta, due colonne sopra circa 900 px per Piano, Progressi e analisi.

### 10.5 Stati vuoti e primo avvio

- Sequenziare le richieste: collega dati → pianifica settimana → primo mattino → prima seduta/pratica.
- Corpo senza dati: mostrare solo righe azionabili e raggruppare il resto sotto «Si attiva con i primi dati».
- Simmetria senza dati: mostrare «—», non 0%.
- Progressi vuoto: offrire prima seduta e anteprima di ciò che apparirà, non solo ripristino backup.
- Ogni stato vuoto deve dire cosa manca, perché serve e qual è il prossimo passo.

### 10.6 Schede esercizio

Mantenere contenuto tecnico, muscoli, errori, correzioni e avvisi.

Miglioramenti:

- schema di movimento 2D in cima;
- azioni «Sostituisci» e «Aggiungi» fisse in basso;
- sezioni richiudibili: tecnica aperta, errori e correzioni chiuse;
- badge «ancora» quando pertinente;
- alternative casa/fuori visibili senza cercare;
- avvisi di sicurezza prima dei dettagli, non nascosti.

### 10.7 Modelli grafici di riferimento

Al documento va allegata la pagina **«Riferimenti grafici Rachide»**, con quattro modelli originali:

1. **Oggi** — una sola azione primaria, recupero onesto, card Mente, camminata e bilancio con mini-barre.
2. **Seduta** — esercizio-ancora, schema 2D, serie/RIR grandi e alternativa fuori casa.
3. **Mente** — pratica del giorno, spazio di respiro, check-in sobrio.
4. **Corpo/KPI** — misure, punteggi del dispositivo e stati soggettivi separati, con fonte visibile.

I modelli servono come riferimento di gerarchia, densità, componenti, palette e tono. Non vanno copiati pixel per pixel e non devono importare stili o asset di altre app. Claude Code deve prima prototipare le quattro schermate con dati e vincoli reali di Rachide e attendere l'approvazione di Filippo prima di estendere il sistema visivo a tutta l'app.

---

## 11. Schemi di movimento 2D

### 11.1 Decisione

Sostituire le figure animate con **schemi di movimento 2D statici per tutta la libreria**. Filippo ha detto che alcune animazioni sono molto complesse e non le guarda mai; preferisce schemi semplici e leggeri, in alternativa all'eliminazione.

Gli schemi sono preferibili all'eliminazione perché permettono di riconoscere in un secondo partenza, traiettoria e arrivo.

### 11.2 Specifica

- Figura umana stilizzata unica e coerente.
- SVG inline generato da codice; niente immagini esterne e niente librerie pesanti.
- Tre fotogrammi fissi: partenza → metà → arrivo.
- Freccia di traiettoria chiara.
- Vista laterale o frontale scelta per schema:
  - laterale: squat, hinge, rematore, push-up, spinta, affondo;
  - frontale: alzate, face pull, affondi laterali, trasporti, rotazioni quando serve.
- Pose base per i 15 schemi di movimento già presenti nel catalogo.
- Modificatori componibili: unilaterale, banda, manubri, torre, piedi rialzati, pausa/isometria, rotazione, supporto.
- Ogni esercizio dichiara schema e modificatori nei dati; lo SVG si genera da quelli.
- Muscoli primari evidenziati con lo stesso linguaggio della mappa fronte/retro.
- Attrezzo indicato con simbolo semplice.
- Miniatura in lista Libreria e formato grande in scheda.
- Leggibilità a circa 64 px in lista.
- Compatibilità con tema scuro, modalità chiara, contrasto e riduzione del movimento.
- Test automatici: ogni esercizio genera uno schema, nessuno schema è vuoto, nessun riferimento residuo alle animazioni.

### 11.3 Procedura

1. Prototipo con i sette ancoraggi principali più un esercizio per ciascuno degli altri schemi.
2. Filippo valuta stile, chiarezza e attrattiva.
3. Solo dopo approvazione, estensione a tutti i 108 esercizi.
4. Rimozione di animazioni, codice e asset non più usati.
5. Verifica visiva su iPhone e desktop.

### 11.4 Testo pronto per Claude Code

```text
Sostituisci le figure animate degli esercizi con schemi di movimento 2D statici per tutta la libreria (108 esercizi).

Obiettivo: riconoscere in un secondo partenza, traiettoria e arrivo dell'esercizio, senza animazioni e senza leggere la scheda. Le animazioni attuali sono complesse, non vengono guardate e appesantiscono l'app: rimuovile, insieme al codice e agli asset che le generano.

Sistema da costruire:
1. Una figura umana stilizzata unica e coerente, disegnata in SVG inline generato da codice. Niente immagini esterne, niente librerie: deve funzionare offline e pesare pochissimo.
2. Ogni schema mostra tre fotogrammi fissi (partenza, metà, arrivo) con freccia di traiettoria. Vista laterale o frontale scelta per schema di movimento.
3. Non disegnare 108 figure a mano: crea pose base per i 15 schemi di movimento già presenti nel catalogo, più modificatori componibili (unilaterale, banda, manubri, torre, piedi rialzati, pausa/isometria, rotazione). Ogni esercizio dichiara schema + modificatori nei dati e lo SVG si genera da quelli.
4. Evidenzia i muscoli primari sulla figura con lo stesso linguaggio colore della mappa fronte/retro esistente; indica l'attrezzo con un simbolo semplice e coerente.
5. Lo schema compare in miniatura nella lista della Libreria e in formato grande in cima alla scheda esercizio.
6. Rispetta tema scuro e modalità chiara, prefers-reduced-motion, contrasto adeguato e leggibilità a 64px in lista.
7. Aggiungi test: ogni esercizio genera uno schema, nessuno schema è vuoto, nessun riferimento residuo alle animazioni.

Procedura: prima un prototipo con i 7 esercizi multiarticolari del piano più un esercizio per ciascuno degli altri schemi. Solo dopo la mia approvazione, estendi a tutta la libreria e rimuovi le animazioni.
```


---

## 12. Sicurezza, privacy e affidabilità

### 12.1 Priorità immediate

- Decidere consapevolmente se il repository resta pubblico o diventa privato.
- Trattare il codice di collegamento come password completa.
- Valutare disattivazione della lettura con segreto nell'indirizzo.
- Rendere backup più frequente e, appena possibile, automatico.
- Verificare che nessun segreto reale sia nel repository o nella sua storia.
- Documentare cosa succede se telefono, foglio o account vengono persi.

### 12.2 Con backend e account

- Autenticazione sicura e recupero account.
- Regole di accesso: ogni utente vede solo i propri dati.
- Segreti solo lato server.
- Token wearable cifrati o custoditi secondo le pratiche del provider backend.
- Log senza dati sanitari o segreti.
- Backup automatici, ripristino provato, esportazione completa.
- Consensi separati per dati sanitari, wearable, notifiche e Coach.
- Cancellazione account e dati con procedura chiara.
- Valutazione GDPR prima di raccogliere dati di altre persone.

### 12.3 Affidabilità quotidiana

- Funzionamento offline per seduta e pratica.
- Sincronizzazione con stato visibile: salvato, in attesa, errore.
- Nessuna perdita silenziosa di serie, check-in o pratiche.
- Gestione conflitti tra dispositivi dichiarata e comprensibile.
- Test automatici per motore, progressioni, sostituzioni, migrazioni e schemi 2D.
- Verifica visiva mobile prima di ogni rilascio rilevante.

---

## 13. Roadmap consigliata

### Fase 0 — Decisioni e prototipi visivi

Obiettivo: allineare direzione senza rompere nulla.

- Filippo conferma priorità: mindfulness, interfaccia, mobilità, database, Oura.
- Prototipo schemi di movimento 2D.
- Prototipo nuova schermata Oggi con una azione primaria e card Mente.
- Scelta dose mindfulness quotidiana realistica.
- Decisione su repository pubblico/privato e backup.

Criterio di uscita: prototipi approvati o corretti, nessuna modifica strutturale ancora irreversibile.

### Fase 1 — Miglioramenti dentro l'architettura attuale

Obiettivo: valore immediato senza migrazione.

- Badge «ancora» e spiegazione delle protezioni.
- Protezione esplicita da decidere per Face pull e Side plank asimmetrico.
- Oggi alleggerita: niente duplicazioni, stato dati mancanti onesto, mini-barre bilancio.
- Stati vuoti guidati.
- Sedute trasferta visibili e nomi dei flussi uniformati.
- Blocco mobilità dosato collegato ai test, se approvato.
- Schemi 2D estesi alla libreria dopo prototipo.
- Modulo mindfulness personale in forma minima: settimana corrente, timer, diario, check-in, spazio di respiro.
- Nuove schede o tabelle Sheets solo se coerenti col modello dati futuro.

Criterio di uscita: Filippo usa le novità per alcune settimane senza perdita di dati o aumento di attrito.

### Fase 2 — Modello dati e backend

Obiettivo: base solida per Oura e possibile crescita.

- Schema database definitivo.
- Importazione storica e verifiche di coincidenza.
- Autenticazione e regole di accesso.
- Doppia scrittura e confronto con Sheets.
- Hosting autonomo con dominio e pubblicazione dal repository.
- Backup automatici ed esportazione.
- Sheets declassato a copia leggibile quando stabile.

Criterio di uscita: storico completo nel database, ripristino provato, app quotidiana stabile.

### Fase 3 — Integrazione Oura

Obiettivo: dati automatici senza doppio inserimento.

- Verifica documentazione e termini Oura aggiornati.
- OAuth2 lato server.
- Sincronizzazione giornaliera e manuale.
- Mappatura campi, fonti e punteggi separati.
- Grafici con cambio dispositivo dichiarato.
- Ricalibrazione prudente delle norme personali.

Criterio di uscita: una settimana di sincronizzazioni corrette, errori gestiti, revoca accesso funzionante.

### Fase 4 — Protocollo mindfulness completo e valutazione

Obiettivo: completare e valutare le 8 settimane.

- Contenuti originali settimana per settimana.
- Audio o guide testuali originali.
- Misure iniziali, intermedie, finali.
- Revisione finale con Filippo: cosa ha funzionato, cosa no, dose sostenibile.
- Decisione se mantenere, modificare o separare il modulo.

Criterio di uscita: protocollo completato o interrotto con motivi compresi; nessuna conclusione clinica indebita.

### Fase 5 — Eventuale versione professionale o commerciale

Solo se Filippo lo decide dopo la prova personale.

- Personalizzazioni trasformate in profili e moduli attivabili.
- Onboarding generico.
- Screening, consenso, privacy GDPR, gestione rischi.
- Contenuti originali e revisione clinica.
- Pagamenti, assistenza, termini, cancellazione ed esportazione.
- Verifica termini Oura per uso commerciale e dati di terzi.
- Valutazione legale su confini tra benessere, supporto psicologico e dispositivo medico.

Criterio di uscita: non iniziare vendita o proposta a pazienti/clienti prima di revisione clinica, legale e privacy.

---

## 14. Criteri di accettazione generali

Ogni fase deve dimostrare:

- nessun dato storico perso;
- sedute casa/fuori e versioni accorciate funzionanti;
- progressioni degli ancoraggi continue e leggibili;
- bilanciamento settimanale comprensibile;
- pratica mindfulness accessibile in pochi tocchi;
- interfaccia bella e chiara su iPhone, in luce e in ambiente scuro;
- testi onesti, senza promesse cliniche o numeri presentati come certezze;
- test automatici aggiornati;
- backup ed esportazione funzionanti;
- possibilità di tornare indietro se una modifica peggiora l'esperienza.

### Domande da chiudere con Filippo prima di implementare tutto

1. Dose mindfulness quotidiana realistica: 15, 30 o 45 minuti?
2. Il modulo Mente deve stare dentro Rachide fin da subito o partire come sezione separata ma collegata ai dati?
3. Repository pubblico o privato?
4. Dominio personale desiderato?
5. Priorità tra mobilità, interfaccia, mindfulness e database?
6. Le correzioni al piano — tirata verticale, femorali in flessione, adduttori — sono approvate in linea di principio?
7. Face pull e Side plank asimmetrico vanno protetti esplicitamente?
8. Quando arriverà Oura, quali dati vuole vedere ogni mattina e quali solo in analisi?

---

## 15. Primo messaggio consigliato per Claude Code

```text
Leggi il documento PROGETTO_RACHIDE.md che ho aggiunto al repository e la documentazione esistente su dati, KPI e Coach.

Non riscrivere l'app e non implementare tutto subito. Prima produci una revisione del progetto con:
1. cosa hai capito dello stato attuale;
2. cosa manterresti senza toccarlo;
3. rischi tecnici, di dati e di esperienza utente;
4. piano per fasi in ordine di impatto e sforzo;
5. decisioni che devo prendere io prima di partire;
6. test e verifiche necessarie per non perdere storico e progressioni.

Priorità: funzionalità nella vita reale, efficacia con basi scientifiche, attrattiva visiva. Il piano di allenamento deve restare stabile negli esercizi-ancora ma flessibile nella distribuzione tra casa/fuori, 4/3/2 sedute e tempi diversi. La mindfulness deve essere un protocollo personale di 8 settimane ispirato a MBSR/MBCT, senza contenuti inventati o promesse cliniche. Database e Oura vanno progettati senza perdere lo storico attuale su Google Sheets.

Dopo la revisione, proponi la Fase 0/1 più piccola e sicura da implementare e attendi la mia approvazione.
```

---

## 16. Fonti e riferimenti da verificare in implementazione

Le fonti seguenti sono punti di partenza, non sostituti della verifica aggiornata di linee guida, termini dei servizi e letteratura primaria.

### Mindfulness

- Segal, Williams e Teasdale — MBCT, Mindfulness-Based Cognitive Therapy.
- Kabat-Zinn — MBSR, Mindfulness-Based Stress Reduction.
- Williams e Penman — *Finding Peace in a Frantic World*, formato MBCT reso più accessibile per pratica personale.
- Goyal et al., programmi di meditazione mindfulness e stress psicologico, *JAMA Internal Medicine*.
- Querstret et al., MBSR/MBCT in popolazioni non cliniche.
- Montero-Marin et al., confronto tra formato autoguidato e guidato da insegnante ispirato a *Finding Peace in a Frantic World*.
- Revisioni e meta-analisi recenti su MBCT, ruminazione, ansia e sintomi depressivi, da verificare nella letteratura primaria prima di citare effetti numerici nell'app.

### Allenamento, flessibilità e mobilità

- Garber et al., ACSM Position Stand su quantità e qualità dell'esercizio, inclusa flessibilità.
- Ingram et al., meta-analisi su dose di stretching statico e ampiezza di movimento.
- Warneke et al., consenso Delphi sulle raccomandazioni pratiche per lo stretching.
- Pallarés et al., range di movimento e adattamenti all'allenamento di resistenza: https://pubmed.ncbi.nlm.nih.gov/34170576/
- Schoenfeld e Grgic, range di movimento e sviluppo muscolare.

### Tecnologia

- Documentazione ufficiale Oura API e termini per sviluppatori, da verificare al momento dell'integrazione OAuth2.
- Documentazione ufficiale del provider di hosting e backend scelto, inclusi limiti gratuiti, backup, privacy e uso commerciale.
- Documentazione esistente nel repository Rachide su dati, KPI, Coach, generatore, revisione sedute e sincronizzazione.

---

## 17. Sintesi decisionale

Rachide è già un sistema personale maturo, non un prototipo da buttare. La revisione consigliata è evolutiva:

- **web app sì**, app nativa non ora;
- **repository GitHub sì**, hosting autonomo a tendere;
- **Google Sheets nel breve periodo**, database vero come fonte principale futura;
- **Oura tramite backend OAuth2**, con punteggi separati e storico Helio preservato;
- **KPI classificati** per natura e fonte;
- **ancoraggi stabili**, distribuzione flessibile;
- **mobilità allenata e dosata**, collegata ai test;
- **mindfulness 8 settimane** basata su MBSR/MBCT, sostenibile e senza promesse cliniche;
- **interfaccia alleggerita e più bella**, con una azione primaria e decisioni visibili;
- **schemi di movimento 2D** al posto delle animazioni;
- **vendita o uso professionale solo in una fase successiva**, dopo prova personale e revisioni cliniche, legali e privacy.

Il criterio finale è semplice: Rachide deve aiutare Filippo ad allenarsi, recuperare e praticare mindfulness con continuità nella vita reale, mostrando dati onesti in una forma bella da usare.
