# Revisione dell'app · versioni 4.11.0 e 4.12.0 (24/11/2026)

Che cosa è cambiato, perché, e cosa resta da decidere. Le fonti sono in fondo a ogni punto.

## 1. Cambiato in questa versione

### HybridCharge al posto della readiness
- **Il fatto.** Dal 07/11/2026 (Helio Ring, firmware 2.9.0.1) Zepp non dà più la readiness. Con l'app Zepp 10.4 (maggio 2026) readiness e BioCharge sono stati sostituiti da **HybridCharge**: un punteggio 0-100 con fasce 0-59 scarso, 60-79 discreto, 80-100 buono. Il valore del mattino («Wake») si calcola da qualità del sonno, HRV e FC a riposo, più la fatica mentale del giorno prima. Il peso di ogni ingresso non è pubblicato.
- **La scelta.** HybridCharge riusa i dati che l'app registra già. Contarlo come segnale in più vorrebbe dire contare due volte la stessa notte. Quindi:
  - con HRV e FC a riposo presenti, HybridCharge **non alza il livello del recupero**. Accanto a un altro segnale compare come «conferma». Se invece tutto il resto è nella norma, compare come nota: «allenati normale; se si ripete per tre mattine guarda sonno e stress»;
  - se manca l'HRV o la FC del mattino, HybridCharge sotto 60 **sostituisce il dato mancante** (giallo);
  - la readiness storica resta nella colonna `read` del foglio e non si confronta con HybridCharge. La nuova colonna è `hc` e lo script del foglio la crea da solo.
- **Dove si vede.** Nel modulo del mattino (HRV, FC a riposo, HybridCharge, con le fasce scritte sotto), nello stato di oggi, in Corpo, nei giorni registrati e nel briefing per il coach.
- Fonti: [Notebookcheck, HybridCharge su altri dieci orologi Amazfit](https://www.notebookcheck.net/Ten-more-Amazfit-smartwatches-getting-new-HybridCharge-feature.1316113.0.html) · [Android Authority, aggiornamento Helio Ring](https://androidauthority.com/amazfit-helio-ring-hybridcharge-update-3730719) · [the5krunner, HybridCharge contro Body Battery e Whoop](https://the5krunner.com/2026/05/25/amazfit-hybridcharge-garmin-whoop/) · [Gadgets & Wearables, HybridCharge](https://gadgetsandwearables.com/2026/05/25/hybridcharge/).

### Niente più Salute di iPhone
- Tolto il pulsante «Incolla da Salute» e il codice che leggeva gli appunti. I numeri del mattino si scrivono a mano da Zepp. Il modulo li chiede nell'ordine HRV, FC a riposo, HybridCharge, sonno, peso.
- Tolto anche il vecchio modulo «scrivi a parole» che nessun pulsante apriva più.

### Cibo: meno tocchi, più integrazione
| Prima | Adesso |
| --- | --- |
| Oggi → tocca il pasto giusto → Scrivi → testo → Aggiungi | Oggi → **«＋ Aggiungi a pranzo»** (il pasto si sceglie dall'ora) → testo → Aggiungi |
| Per cambiare pasto si tornava indietro | Nel modulo «scrivi» i pasti si cambiano con un tocco e il testo resta |
| Le voci abituali andavano cercate | **I tuoi soliti** in quel pasto compaiono come pulsanti: un tocco li aggiunge al testo |
| «Come ieri» solo se ieri c'era quel pasto | **«Come l'ultima volta»**: il giorno più recente con quel pasto, fino a 14 giorni prima |
| Le ricette potevano arrivare solo dal coach | **Ricette tue**: «Salva questo pasto come ricetta», con i suoi valori. Vanno sul foglio (gruppo `ricette`) |
| Porzioni del coach sempre aperte in fondo | Chiuse in un riquadro: restano, ma non occupano lo schermo |
| L'ora dell'ultimo pasto a fine seduta si scriveva a mano | Le voci hanno l'ora: **l'ultimo pasto pieno prima della seduta si compila da solo** (regola 52, reflusso) |
| Nessuna lettura del singolo pasto | Su colazione, pranzo e cena, se le proteine restano sotto 0,25 g/kg, l'app suggerisce di arrivare a circa 0,4 g/kg ([Schoenfeld e Aragon 2018](https://pubmed.ncbi.nlm.nih.gov/29497353/)) |

### Piccole razionalizzazioni
- Misure: il peso si precompila con quello del mattino, senza scriverlo due volte.
- Scheda Cibo: le etichette dei macronutrienti non vanno più a capo.

## 2. Razionalizzazione · applicata in 4.12.0 (decisione del 24/11/2026)

Punto di partenza: **5 schede**, **24 KPI**, un indice di benessere su 6 aree, uno stato di oggi con 9 segnali, una diagnosi e un briefing. Molte cose si ripetevano.

| # | Cosa | Come funziona adesso |
| --- | --- | --- |
| A | **Un solo posto per compilare** | Mattino e sera si compilano solo dall'agenda di Oggi («Da registrare oggi»). In Corpo il riquadro «Benessere di oggi» dice cosa manca e rimanda a Oggi. Si possono ancora correggere i giorni passati e aggiungere un giorno saltato |
| B | **Domenica in un modulo solo** | La chiusura della settimana ha un quarto punto: passi medi e ipopnea da Zepp. In agenda c'è una voce sola. In Corpo il riquadro «Passi e ipopnea» si legge, e «Modifica» riapre la chiusura |
| C | **Tre livelli di lettura** | **Stato di oggi** (Oggi): decide la seduta. **Benessere della settimana**: una riga in Oggi (punteggio, confronto con la settimana scorsa, area da guardare), il dettaglio in Corpo. **KPI e diagnosi** (Progressi): il dettaglio per il coach, ora scritto in testa alle due schede |
| D | **HybridCharge nel tempo** | Media dei 7 giorni contro la tua norma, cioè la mediana dei 60 giorni precedenti. Servono almeno 14 mattine; da 10 punti sotto si legge «sotto il tuo solito». Compare in Corpo, nel grafico di Progressi → Salute (con la linea della norma) e nel briefing. È solo una lettura: non entra nello stato di oggi |
| E | **Ora della cena e reflusso** | Nei «tuoi dati letti insieme» (Corpo). L'ora di fine cena si confronta con il reflusso segnato la sera dopo, che conta anche la notte. Lo spartiacque è la tua ora di cena tipica e servono 4 cene per parte. Riferimento: la [linea guida ACG 2022](https://pubmed.ncbi.nlm.nih.gov/34807007/) suggerisce di non mangiare nelle 2-3 ore prima di coricarsi (raccomandazione condizionale, evidenza bassa) |
| F | **Spuntino proteico** | Se colazione o pranzo restano sotto 0,25 g/kg di proteine, l'app propone con un tocco lo spuntino proteico che usi di più. Se non ne hai uno abituale, lo prende dal catalogo (yogurt greco, latte proteico). Dopo colazione va nello spuntino della mattina, dopo pranzo in quello del pomeriggio. Dopo cena niente spuntino, per il reflusso |

## 3. Risposte (24/11/2026)
1. In Zepp **HRV notturna e FC a riposo restano separate** da HybridCharge: il recupero continua a leggere HRV e FC, e HybridCharge resta una conferma.
2. La mattina si vedono sia HybridCharge al risveglio sia quello del momento. **Si registra solo quello al risveglio** (versione 4.12.1): è preso ogni giorno nello stesso momento, quindi si può confrontare da un giorno all'altro e con la tua norma. Quello del momento dipende dall'ora in cui lo guardi.

## 4. Camminata svelta · 4.13.0 (proposta 35, approvata il 24/11/2026)
- **Nel modulo della sera:** «Camminata svelta 30′ · No / Sì» (colonna `svelta` di App_Benessere). È separata dalle camminate lente dopo i pasti della regola 13.
- **Nel cruscotto:** il KPI «Camminata svelta 30′», con bersaglio 3 su 7 (regola 76), conta nell'area Movimento del benessere. Fonte sull'effetto dell'allenamento aerobico sull'HRV a riposo: [Sandercock, Bromley, Brodie 2005](https://pubmed.ncbi.nlm.nih.gov/15741842/), meta-analisi.
- **Nei tuoi dati letti insieme:** la lettura «Camminata svelta e HRV» confronta l'HRV del mattino dopo, con almeno 4 giorni per parte. Nel briefing c'è il conteggio dei 7 giorni.
- **Difetto corretto:** nel modulo del mattino il «Sì» a «Dolore di notte» non si poteva selezionare, perché il gestore dei clic non conosceva quel pulsante. Restava sempre «No». È un dato di sicurezza (regola 19).

## 5. Consiglio del giorno · 4.14.0 (proposta 36, approvata il 24/11/2026)
- **Dove e quando:** in Oggi, dopo il benessere del mattino, un consiglio solo. Contiene cosa fare oggi, la tecnica per riuscirci, il dato che lo fa scattare e la fonte. Senza il mattino compilato non compare.
- **Ordine di scelta:**
  1. i segnali di stamattina: recupero, sonno, alcol, stress e mente, reflusso, cibo di ieri, notte fuori, dolore;
  2. i KPI in rosso, poi quelli in giallo, nell'ordine della regola 68, a rotazione giorno per giorno;
  3. se è tutto in verde, un gesto per tenere l'area più debole.
- **Adattato a te:** le ore si calcolano dai tuoi orari. L'ultimo caffè cade 6 ore prima dell'ora della sera; la cena va finita entro la tua ora tipica o 3 ore prima di dormire; la camminata svelta va in un'ora lontana dalla seduta. Gli alimenti consigliati sono i tuoi.
- **Risposta:** «Fatto» / «Non oggi», salvata nella colonna `cons` del foglio e riportata nel briefing.
- **Fonti verificate:** [Drake 2013](https://pubmed.ncbi.nlm.nih.gov/24235903/), [Brooks e Lack 2006](https://pubmed.ncbi.nlm.nih.gov/16796222/), [Balban 2023](https://pubmed.ncbi.nlm.nih.gov/36630953/), [Gollwitzer e Sheeran 2006](https://doi.org/10.1016/S0065-2601(06)38002-1), [ACG 2022](https://pubmed.ncbi.nlm.nih.gov/34807007/), [Schoenfeld e Aragon 2018](https://pubmed.ncbi.nlm.nih.gov/29497353/).

## 6. Un carico per ogni serie · 4.15.0 (proposte 37 e 38, approvate il 29/11/2026)
- **Il fatto.** Filippo non compra dischi da 0,5 kg: con dischi da 1, 2 e 5 kg il gradino minimo e' 2 kg, cioe' +25% su 8 kg e +14% su 14 kg. Le ripetizioni crollano sotto il range (curl a 10 kg il 27/11: 10-10-10-7).
- **La scelta: progressione per serie (regola 78).** Quando la regola 1 fa salire e il salto supera il 10% del carico, l'app propone la prima serie al carico nuovo e le altre a quello di prima. Quando le serie alte arrivano al minimo del range per 2 sedute di fila, ne propone una in piu'. Con tutte le serie al carico alto torna la regola 1. Serie a carichi diversi danno la stessa forza e la stessa crescita delle serie uguali: [Angleri, Ugrinowitsch, Libardi 2017](https://doi.org/10.1007/s00421-016-3529-1).
- **In seduta.** Ogni serie salvata porta il carico che c'era in quel momento: basta cambiarlo con − e + fra una serie e l'altra. Con la progressione per serie la seduta parte dal carico alto e, dopo l'ultima serie alta, scende da sola al carico di base (un avviso lo dice). Se togli una serie, il carico torna quello giusto. Sulle serie compare il carico quando non sono tutte uguali.
- **Nel foglio.** App_Log ha la colonna `carichi` (es. 10|8|8), vuota se le serie sono uguali; `load` e' il carico piu' alto; `vol` e' la somma di carico x ripetizioni di ogni serie. Lo script del foglio aggiunge la colonna da solo.
- **KPI.** Tonnellaggio e forza stimata (Epley) usano il carico di ogni serie.
- **Proposta 37.** Tolti i testi con «tetto» (figura del Reverse Fly, avviso sulla durata) e il consiglio fisso sulla spalla sinistra aggiunto alle salite: dal 29/11 la spalla non e' un vincolo, per ogni dolore vale la regola 15.
- **Test.** tests/carichi-serie.test.js: salita per serie oltre il 10%, serie alte che aumentano, ritorno alla regola 1, seduta che parte dal carico alto, volume e forza stimata, colonna `carichi` nel foglio.

## 7. Bruciore di stomaco in due momenti · 4.16.0 (approvata il 04/12/2026)
- **Il difetto.** Il 03/12 Filippo ha cenato alle 18:30 e ha segnato bruciore; il consiglio del giorno dopo era «cena finita entro le 18:30». Tre cause: il consiglio non guardava la cena di ieri, conosceva una sola causa (l'ora) e il valore della sera contava «il giorno e la notte scorsa», cioè anche ore prima di quella cena.
- **Due campi.** *Bruciore di stomaco stanotte* nel modulo del mattino (colonna nuova `refln`): la notte appena passata, si legge sulla cena di ieri. *Bruciore di stomaco di giorno* nel modulo della sera (colonna `refl`): da mattina a sera, **dopo cena compreso**. Prima della 4.16 `refl` vale per tutti e due. KPI e grafico usano il più alto dei due.
- **A letto.** Nuovo orario in Coach → Promemoria, di fabbrica 22:30 (vai a dormire fra le 22 e le 23). Cena «3 ore prima», ultimo caffè «6 ore prima» e la camminata svelta si contano da qui, non più dall'ora del modulo della sera.
- **Il consiglio cerca la causa.** Guarda in ordine alcol, ora della cena (solo per la notte), cena più grande del tuo solito (oltre il 120% della mediana di 4 settimane), grassi a cena, qualcosa dopo cena, seduta nelle 3 ore prima di dormire, stress, camminate. Le cause già a posto si leggono nella scheda («Già a posto: cena finita alle 18:30, 4 ore prima di dormire»). Senza cause: testiera rialzata e fianco sinistro per la notte, pasti più piccoli per il giorno. Con bruciore almeno 2 giorni a settimana per 3 settimane: medico.
- **Letture.** «Ora della cena e bruciore» usa il bruciore della notte dopo; nuova lettura «Cena grande e bruciore».
- Fonti: [ACG 2022](https://pubmed.ncbi.nlm.nih.gov/34807007/) (niente pasti 2-3 ore prima di coricarsi; testiera rialzata per i sintomi notturni, raccomandazione condizionale); [Schuitenmaker et al. 2022](https://doi.org/10.14309/ajg.0000000000001588) (fianco sinistro: meno acido nell'esofago, 57 pazienti, studio osservazionale; un autore ha legami con l'azienda del dispositivo); [Montreal 2006](https://pubmed.ncbi.nlm.nih.gov/16928254/) (sintomi lievi 2 giorni a settimana).
- **Test.** tests/bruciore.test.js.

## 8. Aggiungere un pasto, organizzato · 4.17.0 (approvata il 04/12/2026)
- **Il problema.** Due cataloghi paralleli (porzioni del coach e tabella a grammi), la riga scritta che sceglieva sempre la voce più vicina («spaghetti al pomodoro» diventava «pasta di semola», «pollo al curry» diventava «petto di pollo»), niente piatti italiani composti, nessun modo di creare un alimento.
- **Un foglio «Aggiungi» con quattro schede**, aperto dalla scheda Cibo e da ogni pasto:
  | Scheda | Cosa c'è |
  | --- | --- |
  | Frequenti | Come l'ultima volta · i tuoi piatti (le stesse voci nello stesso pasto almeno 2 volte in 90 giorni, si riconoscono da soli) · ricette · preferiti ★ · usati spesso · prodotti letti col codice |
  | Componi | Proteina, carboidrato, verdura, condimento, frutta o altro. Prima i tuoi soliti, poi le scelte comuni, «Altro…» apre il catalogo. Grammi con − e +, totale del piatto, un tocco per aggiungere tutto |
  | Catalogo | Categorie della tabella più «I miei» e «Del coach», preferiti e più usati in testa, ricerca su tutto |
  | Scrivi | La riga a parole, come prima |
- **La riga non indovina più.** Quello che riconosce solo in parte lo propone («forse Petto di pollo: ho riconosciuto solo pollo») con tre strade: «Sì, è quello», «Scegli dalla lista», «Crea l'alimento». Se non scegli resta una stima, come prima.
- **Crea alimento.** Nome, categoria, valori per 100 g (dall'etichetta) o a porzione (un piatto di casa), grammi della porzione. Vanno sul foglio (gruppo `alimenti` di App_Config) con i preferiti. Da lì la riga scritta li riconosce.
- **29 piatti pronti** nella tabella, a peso da cotto con il condimento: pasta al pomodoro, al ragù, carbonara, pesto, amatriciana, aglio e olio, al tonno, pasta e fagioli, gnocchi, risotto, minestrone, zuppa di legumi, cous cous, pizza farcita, focaccia, panini, toast, piadina, tramezzino, hamburger, kebab, insalatona, poke, arrosto di pollo, polpette, spezzatino, pesce al forno, frittura, parmigiana. Sono medie indicative: per un prodotto confezionato vale il codice a barre.
- **Benchmark.** MacroFactor costruisce l'inserimento veloce su preferiti con la porzione salvata, storico e ricette ([Favorite Foods, 2025](https://macrofactor.com/favorite-foods/); [nuovo logger](https://macrofactor.com/new-food-logger/)). Le sue misure di velocità sono test dell'azienda stessa.
- **Test.** tests/aggiungi.test.js e tests/alimenti.test.js.

## 9. Libreria degli esercizi e sedute modificabili · 4.18.0 (approvata il 04/12/2026)
- **Il problema.** La libreria mostrava solo gli esercizi del piano e le loro alternative (una cinquantina); il coach poteva aggiungere, togliere e cambiare un esercizio alla volta, non creare o riordinare una seduta; in app non si poteva cambiare nulla.
- **Attrezzatura (risposta di Filippo).** Manubri con i dischi da 1, 2 e 5 kg, bande, la torre JOROTO per trazioni e dip, corpo libero. Niente esercizi da palestra, niente panca (la Incline Press resta nello storico ma non in libreria).
- **56 esercizi nuovi, 108 in tutto**, ognuno con la scheda completa come quelle del piano: come ti metti, come ti muovi (fasi, tempi, respiro), muscoli che lavorano sul corpo, zone dove non devi sentire fastidio, errori con la correzione, note del coach. Torre: trazioni (prone, supine, negative, con banda), scapular pull-up, dead hang, dip (completi, negativi, con banda), tenuta alle parallele, scapular dip, knee raise, leg raise appeso, rematore inverso, pushdown con banda. Manubri senza panca: goblet squat, squat, stacco sumo, affondi in avanti, step-up, calf seduto, croci a terra, scrollate, Arnold press, alzate frontali, curl di concentrazione, Zottman, Tate press, farmer walk, suitcase carry, wrist curl, renegade row, glute bridge con manubrio, RDL a una gamba. Bande: chest press, croci, Pallof press, extrarotazione, camminata laterale, clamshell, pulldown a braccia tese, kickback glutei, leg curl. Corpo libero: squat, wall sit, affondo laterale, Cossack squat, Nordic negativo, hollow hold, reverse crunch, superman, Copenhagen plank, bear plank, plank con tocchi, push-up inclinati, tibialis raise.
- **Niente animazioni per i nuovi** (decisione di Filippo): la scheda è il testo; nella griglia, al posto della figura, i muscoli che lavorano. Le figure degli esercizi del piano restano, chiuse in fondo alla scheda.
- **Avvisi in cima alla scheda.** Addome compresso o busto in basso (bruciore: lontano dai pasti), carico lombare (scoliosi), spalla molto carica (spalla sinistra), stabilità della torre.
- **Filtri.** Attrezzo, schema di movimento (14), muscolo (18), seduta; ricerca su nome, muscolo e attrezzo.
- **Operazioni nuove per il coach.** `seduta` (crea o riscrive una seduta: F, G...; `extra` = facoltativa), `sostituisci` (stesso posto, stesse serie), `ordine`, `togliseduta` e `rimettiseduta`. Serie e range che mancano vengono dalla libreria. Le sedute nuove contano nella settimana, hanno il loro riscaldamento (attivazione della parte alta o delle gambe, da cosa allenano) e fuori casa passano alle bande o al corpo libero con lo stesso schema.
- **Modifica seduta in app.** Su e giù, serie e range, sostituisci, togli, aggiungi, nuova seduta, togli o rimetti una seduta. Ogni tocco è una patch (`app: true`): storico, annulla, foglio, briefing.
- **Il briefing** ora riporta le sedute come sono, le modifiche fatte in app e i nomi esatti della libreria per attrezzo.
- **Benchmark.** Le app di riferimento hanno librerie ampie con esercizi personalizzati (Hevy: oltre 400 esercizi più quelli creati dall'utente, [Hevy Help Center](https://help.hevyapp.com/hc/en-us/articles/35688251991575-Hevy-Exercise-Library-400-Exercises-and-Custom-Exercises)); qui la libreria è più corta ma limitata a quello che si può fare in casa, con una scheda tecnica completa per ognuno.
- **Fonti della tecnica.** [ExRx](https://exrx.net/Lists/Directory); trazioni assistite e negative: [NASM](https://www.nasm.org/resource-center/exercise-library/band-assisted-pull-up), [Pull-up Training Guide dei Marines](https://www.marines.mil/Portals/1/Docs/PullupTrainingGuide.pdf); Copenhagen: [Harøy 2019, BJSM](https://bjsm.bmj.com/content/53/3/150) (−41% di probabilità di problemi all'inguine nei calciatori); Nordic: [van der Horst 2015, AJSM](https://pubmed.ncbi.nlm.nih.gov/25794868/) (meno infortuni ai femorali nei calciatori dilettanti). Sono studi su sportivi: qui valgono come esercizi di forza, non come promessa di prevenzione.
- **Test.** tests/libreria.test.js; tests/coach-esercizi.test.js (gli esercizi della libreria hanno la scheda, non la figura).

## 10. Il coach che rivede le sedute · 4.19.0 (approvata il 04/12/2026)
- **La richiesta.** Il coach deve preparare ogni seduta guardando come vanno le progressioni e tenendo in equilibrio i gruppi muscolari: cambiare esercizi, serie, sedute, riscaldamenti, aggiungere camminate o corse, e proporre un'alternativa quando c'è meno tempo.
- **Come lavora (decisioni di Filippo).** L'app propone con regole scritte, tu approvi prima della seduta; il coach in chat rivede tutto una volta a settimana e può cambiare le regole. Un esercizio resta per un blocco di 4-6 settimane; si cambia prima solo per stallo o dolore (il dolore lo gestisce già lo stato di oggi).
- **«Seduta preparata» in Oggi.** Sotto la prossima seduta, ogni proposta con il perché e i numeri: Sì, No (non torna per 14 giorni), «Accetta tutte». Quello che accetti diventa una patch dell'app: storico, annulla, foglio, briefing. «Come decide» spiega le regole in uso.
- **Le regole di fabbrica** (`REG_DEF` in js/32-revisione.js, il coach le cambia con `{"op":"regole"}`):
  - *Stallo*: 3 sedute allo stesso carico senza chiudere il range e senza superare il massimo di prima. *Fine blocco*: 6 settimane senza salita.
  - *Cosa entra*: un esercizio dello stesso schema, gruppo e muscolo, con lo stesso attrezzo, non più difficile di un livello, preferendo uno che non fai da tempo. Se in casa non c'è (per esempio la Floor Press: le alternative sono croci o banda, che perdono il carico) si cambia il **range di ripetizioni** invece dell'esercizio.
  - *Gruppi*: media delle ultime 2 settimane (dalle serie registrate; senza dati, dal piano). Sotto il range +1 serie a un esercizio del gruppo (o un esercizio nuovo da 2 serie se la seduta non lo allena), sopra −1 serie, prima sugli isolamenti.
  - *Coppie*: spinta e tirata orizzontale e verticale, squat e affondi contro cerniera e glutei, spalla davanti e dietro. Se un lato supera l'altro di 1,5 volte, una serie in più al lato indietro.
  - *Limiti*: al massimo 2 esercizi cambiati e 3 serie aggiunte per seduta, se il tempo della seduta lo consente.
- **Meno tempo.** «Meno tempo» apre 20, 30 e 45 minuti: la stessa seduta accorciata. Prima tutti verso 2 serie (i multiarticolari e il primo esercizio per ultimi), poi via l'esercizio che vale meno per la settimana, poi il tempo avanzato torna in serie. Il primo esercizio resta sempre; se nella seduta c'è una spinta, resta la sua tirata. Il riscaldamento è compreso nei minuti.
- **Il coach può anche**: cambiare il riscaldamento di una seduta o di tutte (`riscaldamento`), mettere camminate, corse, bici o mobilità negli altri giorni (`attivita`: card in Oggi con Fatta e Non oggi, colonna `att` del benessere), creare, togliere o riscrivere sedute (operazioni della 4.18).
- **Il briefing** ha una sezione nuova: stato di ogni esercizio (in salita, fermo, in stallo, in calo, al limite dei dischi, con sedute, settimane e variazione della forza stimata in 4 settimane), serie per gruppo settimana per settimana contro il range, coppie, proposte aperte con la patch pronta, decisioni prese, camminate e riscaldamenti del coach. Le istruzioni da incollare nel progetto del coach sono in [`docs/ISTRUZIONI_COACH.md`](ISTRUZIONI_COACH.md).
- **Correzioni.** Le serie indirette ora contano anche per gli esercizi della libreria (trazioni e rematore inverso: mezza serie ai bicipiti; dip: a petto e spalle; chest press con banda e push-up inclinati: a tricipiti e spalle; Arnold press: ai tricipiti). Le scrollate allenano i trapezi (scapole), non il deltoide laterale.
- **Benchmark.** Fitbod sceglie gli esercizi dal recupero di ogni muscolo e dall'attrezzatura e varia la scelta da una seduta all'altra ([Fitbod Help](https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout)). Qui la scelta è più conservativa, per blocchi, perché ruotare spesso e a caso non aiuta.
- **Fonti.** Variare gli esercizi in modo sistematico, non a caso: [Kassiano 2022, JSCR 36:1753](https://pubmed.ncbi.nlm.nih.gov/35438660/). Volume per gruppo e serie indirette a metà: [Pelland 2024, preprint SportRxiv](https://sportrxiv.org/index.php/server/preprint/view/460). Frequenza: a parità di volume conta poco ([Schoenfeld 2019](https://pubmed.ncbi.nlm.nih.gov/30558493/)); 2 volte a settimana resta la scelta prudente ([Schoenfeld 2016](https://pubmed.ncbi.nlm.nih.gov/27102172/)). Si cresce in un ampio intervallo di ripetizioni se le serie sono vicine al cedimento: [Schoenfeld 2021, Sports 9:32](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7927075/). Le soglie (3 sedute, 1,5 volte, 2 cambi) sono scelte del progetto, non numeri degli studi.
- **Test.** tests/revisione.test.js.

## 11. Il briefing sul foglio · 4.20.0 (approvata il 04/12/2026)
- **La richiesta.** Il coach deve leggere il briefing dal foglio, senza che Filippo lo incolli in chat (le istruzioni del progetto: «le chat non sono una fonte»).
- **Cosa fa.** A ogni invio l'app scrive il briefing nella scheda `App_Coach`: una riga per riga di testo, con `n` (ordine), `sezione` (titolo del blocco), `testo` e `agg` (quando è stato generato e con quale versione). Il testo è lo stesso del pulsante «Copia il briefing per il coach».
- **Quando.** Solo se il testo è cambiato dall'ultimo invio (impronta del testo, `S.coachHash`): niente scritture inutili. «Invia tutto» lo riscrive sempre. La scheda si riscrive per intero, quindi c'è sempre e solo l'ultimo briefing.
- **Script del foglio 3.3.** Aggiunge `App_Coach` all'elenco delle schede che lo script accetta (le altre chiavi le ignora per sicurezza). Con la 3.2 l'app funziona come prima, il briefing non arriva al foglio e l'app riprova a ogni invio: lo considera inviato solo se lo script risponde di averlo scritto. Come aggiornare: [`apps-script/LEGGIMI.md`](../apps-script/LEGGIMI.md), «Aggiornare alla 3.3».
- **Coach.** In [`docs/ISTRUZIONI_COACH.md`](ISTRUZIONI_COACH.md): il briefing si legge da `App_Coach`; se la data in `agg` è vecchia, il coach lo dice invece di usarlo come attuale.
- **Benchmark.** È lo stesso schema già usato per `App_KPI` e `App_Piano`: una tabella che si riscrive per intero, leggibile da chi ha il foglio, invece di testo incollato a mano. Tenere nel foglio solo l'ultima versione evita che il coach legga un briefing vecchio.
- **Test.** tests/memoria.test.js (app e script insieme), tests/apps-script.test.js.

## 12. Carichi e ordine della seduta · 4.21.0 (approvata il 05/12/2026)
- **Il problema.** Il 04/12 la «Seduta preparata» ha sostituito l'Hip thrust con banda con il Glute bridge con manubrio. Il 05/12 la seduta non mostrava il carico: il riquadro compariva solo con uno storico o un carico nel piano, e un esercizio nuovo non aveva né l'uno né l'altro. Filippo ha usato 6 kg e l'ha scritto nella nota («Manca il carico. Quale peso devo usare?»); la serie è finita a 0 kg.
- **Correzioni.** Il riquadro del carico compare sempre per gli esercizi coi manubri. Un esercizio coi manubri mai fatto ha un carico di partenza: stimato da uno dello stesso schema che fai già (Epley con le ripetizioni di riserva, massimo del range con 3 di riserva, −10% perché è un esercizio diverso), altrimenti un carico di prova (80% del più leggero coi manubri per lo stesso gruppo), con una riga che dice da dove viene e come aggiustarlo dopo la prima serie. Una serie a 0 kg con un solo peso scritto nella nota prende quel peso: i 6 kg del 05/12 tornano nello storico da soli.
- **La richiesta.** Bilanciare gli esercizi con i carichi, dai più alti ai più bassi o nel modo più efficace per il livello.
- **Cosa fa.** Fra le proposte della «Seduta preparata» c'è il riordino in quattro fasce: multiarticolari (e i complementari ad alta intensità, fino a 6 ripetizioni), complementari, isolamenti, core. Fra i multiarticolari resta l'ordine del coach, che alterna spinta e tirata; nelle altre fasce va prima il carico più alto; i gruppi in priorità vanno primi nella loro fascia. Un esercizio aggiunto dall'app va dopo l'ultimo della sua fascia (prima finiva in fondo: il Rematore del 04/12 era dopo i curl). Il coach la spegne con `{"op":"regole","ordine":0}`.
- **Perché non solo «dai chili più alti».** I chili non si confrontano fra esercizi diversi (34 kg di Box Squat in due manubri contro 10 kg di curl): conta l'intensità rispetto al proprio massimo e la massa muscolare. Ordinare tutto per chili metterebbe tre spinte di fila nella seduta A. Le linee guida dicono: gruppi grandi prima dei piccoli, multiarticolari prima dei monoarticolari, intensità alta prima della bassa ([ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/), aggiornata da una nuova presa di posizione ACSM). La forza cresce di più negli esercizi fatti per primi, l'ipertrofia quasi uguale in ogni ordine ([Nunes 2021, Eur J Sport Sci](https://pubmed.ncbi.nlm.nih.gov/32077380/), 11 studi). Le priorità vanno per prime ([Simão 2012, Sports Med 42:251](https://link.springer.com/article/10.2165/11597240-000000000-00000)). Le fasce sono una scelta del progetto.
- **Livello.** Dai dati: allenamento costante da luglio, progressioni ancora in corso sui multiarticolari, alcuni al limite dei dischi di casa. Per questo livello le linee guida sopra bastano; con i dischi al limite si progredisce col range di ripetizioni.
- **Altre correzioni della revisione (4.19).** Il blocco di un esercizio comincia quando entra o rientra nel piano, o dopo più di 4 settimane di pausa: l'RDL bilaterale, rientrato il 30/11, risultava «in calo da 20 settimane» contro i carichi di luglio e l'app proponeva di tornare allo Split-stance RDL appena tolto dal coach. Ora le varianti tolte dal coach nelle ultime 6 settimane non tornano, e un esercizio coi manubri non passa a bande o corpo libero (Pullover da 22 kg → Pull-down con banda): si cambia il range.
- **Benchmark.** Fitbod stima il carico di un esercizio mai fatto dai dati di altri utenti con profilo simile, e lo ricalibra dopo le prime serie ([Fitbod Help](https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout)). Qui ci sono solo i tuoi dati: si parte dallo stesso schema o da un carico di prova, e la prima serie (con le ripetizioni di riserva) fa da ricalibrazione.
- **Test.** tests/revisione.test.js (7 nuovi).
