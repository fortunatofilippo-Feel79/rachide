# Dati e KPI di Rachide

> File generato da `tools/genera-doc.js` a partire dal codice dell'app (versione 5.10.0). Non modificarlo a mano: cambia le definizioni in `js/01-dati.js` e rigeneralo con `node tools/genera-doc.js`.

Riferimento per il coach: che cosa misura l'app, quando, con quale formula e quale bersaglio, da dove viene ogni bersaglio, come sono fatte le schede del foglio e quali regole applica il motore da solo.

## Quando si registra cosa

| Momento | Cosa | Tempo |
| --- | --- | --- |
| Al risveglio | HRV, FC a riposo, HybridCharge e sonno (da Zepp, scritti a mano: niente import da Salute), peso a digiuno (a casa), dove hai dormito, alcol la sera prima, bruciore di stomaco della notte 0-3, dolori: zona e intensità 0-10 | 1 minuto |
| Durante un esercizio | Se qualcosa fa male: pulsante Dolore, zona e intensità (è il «flag» della guida tecnica) | 10 secondi |
| Dopo ogni pasto | Il pasto, da «Aggiungi» (4.17), un foglio con quattro schede: **Frequenti** (come l'ultima volta, i piatti che ripeti, ricette, preferiti ★, usati spesso, prodotti letti col codice), **Componi** (proteina, carboidrato, verdura, condimento, frutta o altro, con i grammi), **Catalogo** (per categoria, preferiti e più usati in testa, ricerca su tutto, i tuoi alimenti, le porzioni del coach), **Scrivi** (una riga: «pollo 200 g, riso 80, un cucchiaio d'olio»). Quello che la riga riconosce solo in parte non lo sceglie da sola: lo propone, si sceglie dalla lista o si crea l'alimento; se resta così è una stima che il coach converte. Codice a barre a parte. Dalla scheda Cibo un pulsante apre già il pasto dell'ora | 20 secondi |
| Durante la seduta | Serie (ripetizioni o secondi), carico o banda, RIR di ogni serie, lato più duro, com'era l'esecuzione (pulita, qualche sbavatura, sporca), note | in seduta |
| Fine seduta | Durata, energia 1-5, dolore per zona (il massimo, già compilato dagli esercizi), note | 30 secondi |
| Prima di dormire | Bruciore di stomaco del giorno 0-3 (dopo cena compreso), camminate dopo i pasti 0-2, camminata svelta 30′ (regola 76, Sì/No), respirazione 4-7, stress 0-3, testa 1-5 | 30 secondi |
| Domenica | Un modulo solo: chiusura della settimana (tre domande; per ogni giorno della settimana dopo: casa, fuori con le bande, fuori senza niente o occupato, e 15, 30, 45, 60 o 90 minuti) con passi medi e ipopnea da Zepp nello stesso modulo | 2 minuti |
| Domenica sera | Il coach legge il briefing (con la proposta dell'app per la settimana dopo) e scrive il piano di massima (operazione `settimana`); l'app lo mostra in Oggi, adatta gli esercizi al tempo di ogni giorno e lo porta nel calendario | coach |
| Durante la settimana | Adatta la settimana: cambi luogo o tempo di un giorno e l'app risceglie le sedute che mancano e ne adatta gli esercizi per chiudere tutti i gruppi. Se a fine settimana un gruppo resterebbe sotto il mantenimento, Oggi propone la seduta jolly («Quanto tempo hai?», 15-90 minuti) | 1 minuto |
| Ogni 14 giorni | Misure: peso, vita, torace, braccio, coscia (mattino, a digiuno) | 3 minuti |
| Ogni 4 settimane | Check simmetria (dalla settimana 31); ogni 28 giorni i test di mobilità | 5 minuti |

L'app mostra in Oggi la lista «Da registrare oggi» con questi orari e può aggiungerli al calendario del telefono (Coach → Promemoria).

## KPI

### Allenamento

| Chiave | KPI | Ruolo | Come si calcola | Bersaglio | Frequenza | Fonte |
| --- | --- | --- | --- | --- | --- | --- |
| `forza` | Forza sui multiarticolari | risultato | Multiarticolari del piano (pesi, bande e corpo libero) in salita o al limite dei dischi / multiarticolari con almeno 2 sedute nel blocco attuale. Lo stato di ogni esercizio è quello della revisione delle sedute: salita, fermo, stallo, calo. Due esercizi in stallo o in calo fanno rosso | ≥ 50% in salita, nessuno in calo | a ogni seduta | [ACSM 2009 · Progression models in resistance training for healthy adults, Med Sci Sports Exerc 41:687](https://pubmed.ncbi.nlm.nih.gov/19204579/); [ACSM 2026 · Resistance training prescription for muscle function, hypertrophy and physical performance in healthy adults (overview of reviews), Med Sci Sports Exerc](https://acsm.org/resistance-training-guidelines-update/) |
| `aderenza` | Aderenza | causa | Sedute fatte / sedute previste: quelle del piano della settimana adattato ai tuoi giorni, se c'è; altrimenti il bersaglio (4, oppure 2 in settimana di picco, meno i riposi programmati). Massimo 100% | 100% | settimanale | Regola del piano (Piano Unico v5, decisioni del coach) |
| `serie_gruppo` | Serie per gruppo nel range | risultato | Serie settimanali per gruppo: dirette = 1, indirette = 0,5 (es. la panca per i tricipiti). Range 10-20, core 6-12 | 7 gruppi su 7 nel range | settimanale | [Schoenfeld, Ogborn, Krieger 2017 · J Sports Sci](https://core.ac.uk/download/200371264.pdf); [Baz-Valle et al. 2022 · J Hum Kinet 81:199](https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877/); [Pelland et al. 2024 · meta-regressioni volume e frequenza](https://bibbase.org/network/publication/joshuapelland-jacobremmert-zacrobinson-sethhinson-michaelzourdos-theresistancetrainingdoseresponsemetaregressionsexploringtheeectsofweeklyvolumeandfrequencyonmusclehypertrophyandstrengthgain-2024) |
| `serie_dure` | Serie dure sul totale | causa | Serie chiuse a RIR 0-3 (o senza RIR) / serie totali. Una serie chiusa a RIR 4 o più è comoda e conta mezza. Vale per pesi, bande e corpo libero: con carichi leggeri la crescita è simile solo se le serie sono vicine al cedimento | ≥ 85% | settimanale | [Schoenfeld et al. 2017 · carichi leggeri e pesanti, J Strength Cond Res](https://pubmed.ncbi.nlm.nih.gov/28834797/) |
| `top_range` | Serie al top del range | causa | Righe di esercizio chiuse al massimo del range di ripetizioni / righe totali (esclusi gli esercizi a tempo) | ≥ 70% | settimanale | Regola del piano (Piano Unico v5, decisioni del coach) |
| `cedimenti` | Composti a cedimento | controllo | Esercizi multiarticolari chiusi a RIR 0. Sui composti si chiude a RIR 1-2 | 0 | ultime 2 settimane | Regola del piano (Piano Unico v5, decisioni del coach) |
| `record` | Record nelle ultime 4 settimane | controllo | Nuovi record di carico o di ripetizioni allo stesso carico | ≥ 2 | mobile 28 giorni | Regola del piano (Piano Unico v5, decisioni del coach) |
| `durata` | Durata media della seduta | controllo | Minuti medi per seduta. Oltre i 90 secondi di recupero non si guadagna ipertrofia: il tempo morto si taglia | ≤ 70 min | settimanale | [Singer et al. 2024 · Front Sports Act Living](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/text) |
| `asimmetria` | Asimmetria sinistra/destra | controllo | \|ripetizioni sx − dx\| / media, solo esercizi a un lato con entrambi i lati nella stessa seduta | ≤ 10% | settimanale | Regola del piano (Piano Unico v5, decisioni del coach) |

### Corpo e cibo

| Chiave | KPI | Ruolo | Come si calcola | Bersaglio | Frequenza | Fonte |
| --- | --- | --- | --- | --- | --- | --- |
| `pendenza` | Pendenza del peso | risultato | Retta sulle pesate del mattino degli ultimi 28 giorni, esclusi i rientri da trasferta: gli stessi giorni del fabbisogno, e quattro fine settimana invece di due. I 14 giorni si mostrano accanto come segnale precoce. Riferimento in letteratura: 0,25-0,5% del peso a settimana per chi si allena da poco | corridoio del piano | ultimi 28 giorni | [Iraki et al. 2019 · Sports 7:154](https://pmc.ncbi.nlm.nih.gov/articles/PMC6680710/) |
| `proteine` | Proteine per kg | causa | Proteine medie delle giornate registrate per intero / ultimo peso | ≥ 1,6 g/kg | ultimi 7 giorni chiusi | [Morton et al. 2018 · Br J Sports Med 52:376](https://bjsm.bmj.com/content/52/6/376) |
| `kcal` | Calorie rispetto al target | causa | Calorie medie (4·P + 4·C + 9·G + 7·alcol) delle sole giornate registrate per intero (colazione, pranzo e cena fatti o saltati, nessuna stima, almeno 1200 kcal) / target del piano alimentare. Oggi entra solo quando è completa. Vale con almeno 4 giornate complete | entro ±10% | ultimi 7 giorni chiusi | Regola del piano (Piano Unico v5, decisioni del coach) |
| `giorni_cibo` | Giornate di cibo registrate | controllo | Giorni con almeno un pasto registrato | ≥ 5 su 7 | ultimi 7 giorni | Regola del piano (Piano Unico v5, decisioni del coach) |
| `vita_altezza` | Rapporto vita/altezza | controllo | Circonferenza vita / altezza | < 0,5 | ogni 14 giorni | [NICE · rapporto vita/altezza sotto 0,5](https://www.nice.org.uk/news/articles/keep-the-size-of-your-waist-to-less-than-half-of-your-height-nice--recommends) |

### Recupero e salute

| Chiave | KPI | Ruolo | Come si calcola | Bersaglio | Frequenza | Fonte |
| --- | --- | --- | --- | --- | --- | --- |
| `hrv7` | HRV, media 7 giorni | controllo | Media a 7 giorni del logaritmo dell'HRV notturna, confrontata con la tua fascia normale degli ultimi 60 giorni (media ± mezza deviazione standard) | dentro o sopra la fascia | giornaliero | [Plews · HRV, media mobile a 7 giorni (tesi AUT)](https://openrepository.aut.ac.nz/handle/10292/7122) |
| `fc7` | FC a riposo, media 7 giorni | controllo | Media a 7 giorni rispetto alla mediana degli ultimi 60 giorni | entro +5% della norma | giornaliero | Regola del piano (Piano Unico v5, decisioni del coach) |
| `sonno7` | Sonno, media 7 giorni | causa | Ore di sonno medie. Sotto 6,5 il giorno conta come recupero basso (decisione del 18/10) | ≥ 7 h | giornaliero | [AASM e SRS 2015 · almeno 7 ore negli adulti](https://www.aasm.org/resources/pdf/adultsleepdurationconsensus.pdf) |
| `stress7` | Stress, media 7 giorni | controllo | Stress percepito 0-3. Da 2 il giorno conta come stress alto | < 1,5 | giornaliero | Regola del piano (Piano Unico v5, decisioni del coach) |
| `reflusso7` | Reflusso, media 7 giorni | controllo | Reflusso 0-3 registrato la sera. Si incrocia con i grassi del giorno | ≤ 0,5 | giornaliero | Regola del piano (Piano Unico v5, decisioni del coach) |
| `dolore` | Dolore (qualsiasi zona) | controllo | Dolore 0-10 per zona: il massimo al mattino (media dei 7 giorni) e il massimo durante le sedute (14 giorni). Fino a 5 in seduta è accettabile se al mattino dopo è rientrato e non sale di settimana in settimana | mattina ≤ 2, seduta ≤ 5 | giornaliero e per seduta | [Silbernagel et al. 2007 · pain-monitoring model](https://search.pedro.org.au/search-results/record-detail/18389) |
| `passi` | Passi al giorno | controllo | Media giornaliera della settimana letta da Zepp | 8.000-10.000 | settimanale (domenica) | [Paluch et al. 2022 · Lancet Public Health 7:e219](https://doi.org/10.1016/S2468-2667(21)00302-9) |
| `ipopnea` | Indice di ipopnea | controllo | Eventi per ora stimati dal wearable: non è una diagnosi, è un andamento da mostrare al medico | < 5 | settimanale (domenica) | Regola del piano (Piano Unico v5, decisioni del coach) |
| `mobilita` | Differenza fra i lati, mobilità | controllo | Massima differenza sinistra − destra nei test bilaterali | < 2 | ogni 28 giorni | Regola del piano (Piano Unico v5, decisioni del coach) |
| `vo2` | VO₂max stimato, test dei 2 km | controllo | Test UKK: 2 km in piano più veloce possibile, FC all'arrivo; il VO₂max si stima da tempo, FC, età e BMI (Oja e Tuxworth 1995). L'errore è di 3-5 ml/kg/min (Laukkanen 2000): conta la tendenza fra un test e l'altro. +1 MET (3,5 ml/kg/min) = −13% di mortalità (Kodama 2009) | stabile o in salita | ogni 4 settimane | [Oja et al. 1991 · test dei 2 km per la forma cardiorespiratoria degli adulti sani, Int J Sports Med 12:356](https://pubmed.ncbi.nlm.nih.gov/1917218/) |
| `fc_cam` | FC media della camminata, percorso solito | controllo | Media della FC delle camminate continue sul percorso solito (dallo Zepp), contro le 4 settimane prima. A parità di percorso, se scende il cuore lavora meno | stabile o in discesa | ultime 4 settimane | [Murtagh et al. 2015 · camminare e fattori di rischio, meta-analisi, Prev Med 72:34](https://pubmed.ncbi.nlm.nih.gov/25579505/) |
| `bruciore_cam` | Bruciore nei giorni di camminata | controllo | Bruciore della sera (0-3) nei giorni con la camminata svelta, contro gli altri giorni. Se sale, la progressione si ferma: è il controllo di sicurezza per il reflusso | < 1 e non sopra gli altri giorni | ultime 4 settimane | [Clark et al. 1989 · reflusso durante corsa, bici e pesi, JAMA 261:3599](https://jamanetwork.com/journals/jama/article-abstract/377776) |

### Abitudini

| Chiave | KPI | Ruolo | Come si calcola | Bersaglio | Frequenza | Fonte |
| --- | --- | --- | --- | --- | --- | --- |
| `completezza` | Mattine registrate | controllo | Giorni con il benessere del mattino compilato (peso, HRV, FC o sonno) | ≥ 5 su 7 | ultimi 7 giorni | Regola del piano (Piano Unico v5, decisioni del coach) |
| `camminate` | Camminate dopo i pasti | controllo | Camminate brevi dopo pranzo e cena (0-2). Abbassano la glicemia dopo il pasto | ≥ 1,5 | media 7 giorni | [Buffey et al. 2022 · Sports Med 52:1765](https://link.springer.com/content/pdf/10.1007/s40279-022-01649-4.pdf) |
| `svelta` | Camminata svelta 30′ | controllo | Giorni con la camminata svelta da 30′ segnata la sera (regola 76: al ritmo in cui parli ma non canti, almeno 1 h dopo un pasto pieno). Separata dalle camminate lente dopo i pasti. L'allenamento aerobico alza l'HRV a riposo | ≥ 3 su 7 | ultimi 7 giorni | [Sandercock, Bromley, Brodie 2005 · Med Sci Sports Exerc 37:433 (allenamento aerobico e HRV, meta-analisi)](https://pubmed.ncbi.nlm.nih.gov/15741842/) |
| `aerob_min` | Minuti di camminata svelta | controllo | Minuti di camminata svelta all'aperto (con i minuti registrati; un «Sì» senza minuti vale 30′). Il piano parte da 90′ e sale di 10′ ogni 2 settimane se bruciore e recupero tengono, fino a 150′ | ≥ 150′ (OMS) | ultimi 7 giorni | [Bull et al. 2020 · linee guida OMS su attività fisica e sedentarietà, Br J Sports Med 54:1451](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7719906/) |

Ruoli (5.0, obiettivo massa muscolare): i **risultati** (`forza`, `serie_gruppo`, `pendenza`) dicono se la massa sta arrivando e stanno in cima al cruscotto; le **cause** (`aderenza`, `serie_dure`, `top_range`, `proteine`, `kcal`, `sonno7`) sono i comportamenti che li muovono; tutti gli altri sono **controlli**, che nel cruscotto si accendono solo quando escono dal bersaglio.

Stati: **ok**, **attenzione**, **fuori**, **dati insufficienti**. I KPI settimanali si leggono sull'ultima settimana conclusa (o su quella in corso, se è già a bersaglio). Valori e stati aggiornati sono nella scheda `App_KPI`; la colonna `kpi_fuori` di `App_Stato` elenca le chiavi in attenzione o fuori.

## Regole che l'app applica da sola

- **Trasferta.** T1 copre A o B, T2 copre C o D: una seduta fuori casa vale per la seduta di casa dello stesso tipo che manca ancora (prima A e C), e la settimana si ricalibra sulle sedute che restano. Una trasferta gia' prevista dal piano vale per se'.
- **Scale a livelli.** Bulgarian split squat 3s, Pike push-up e Hip hinge una gamba hanno tre livelli (Catalogo esercizi, 21/11/2026): con il top del range per 2 sedute l'app propone il livello dopo, con il pulsante «Passo al livello»; da quel giorno conta solo lo storico del livello nuovo. Il livello 3 del Pike aggiunge una banda invece di alzare i piedi (reflusso). Il livello in corso e' nel gruppo `impostazioni` di App_Config (`livelli`).
- **Doppia progressione.** Si sale di carico dopo due sedute consecutive al top del range allo stesso carico; sui composti il top vale solo a RIR 1-2. Una progressione alla volta (prima i composti). Gradino 2 kg per manubrio, 1 kg con i dischi da 0,5 kg.
- **Carico suggerito.** L'ultimo usato. Dopo una salita si resta sul carico nuovo anche se le ripetizioni calano; si torna al precedente solo se una serie crolla sotto il 75% del minimo del range. Nessun tetto di carico (decisione del 21/11/2026): quando la salita supera i dischi di casa (impostazione «Dischi di casa», di fabbrica 20 kg per manubrio; Box Squat somma dei due manubri) la progressione scrive «servono dischi» e propone come salire intanto. Oltre la banda rossa si sommano due bande. Sugli esercizi della spalla un consiglio basato sul dolore in seduta.
- **Rientro dopo una pausa.** Dopo 8-21 giorni senza l'esercizio: stesso carico, la prima serie fa da prova. Oltre 21 giorni: un gradino sotto per una seduta ([McMaster 2013](https://pubmed.ncbi.nlm.nih.gov/23529287/)).
- **Recupero.** Livello 2: HRV sotto la fascia normale insieme a FC a riposo sopra la norma (+7%), oppure stress ≥ 2 con sonno < 6,5 h. HRV: fascia dei 60 giorni precedenti sul logaritmo. Al livello 2 l'app propone di tenere i carichi fermi per oggi: vale solo se autorizzata.
- **HybridCharge.** Dal 07/11/2026 Zepp (Helio Ring, firmware 2.9.0.1) non dà più la readiness: c'è HybridCharge, 0-100: si registra solo il valore al risveglio, perché quello del momento cambia con l'ora in cui si guarda (fasce di Zepp: 0-59 scarso, 60-79 discreto, 80-100 buono), calcolato da sonno, HRV e FC a riposo. Siccome usa gli stessi dati che l'app registra, non è un segnale in più: sotto 60 conta da solo (giallo) solo se manca l'HRV o la FC del mattino; con quei dati presenti compare come conferma accanto agli altri segnali, oppure, se tutto il resto è nella norma, come nota («allenati normale»). Il peso degli ingressi non è pubblicato: per questo resta secondario. La readiness storica resta nella colonna `read` e non si confronta con HybridCharge. **Nel tempo**: media dei 7 giorni (almeno 4 mattine) contro la tua norma, mediana dei 60 giorni precedenti (almeno 14 mattine); da 10 punti sotto si legge «sotto il tuo solito». Solo lettura, in Corpo, in Progressi → Salute e nel briefing: non entra nello stato di oggi né nell'indice di benessere.
- **Stato di oggi.** In Oggi l'app legge insieme recupero, sonno delle ultime 3 notti (giallo sotto 6.5 h, rosso sotto 6), stress e testa su 3 giorni, dolore (una zona da 3/10 al mattino, sopra 5 nell'ultima seduta se non rientrata, o 3 volte in 14 giorni), carico (serie dure dei 7 giorni oltre il 130% della media delle 4 settimane prima), giorni di fila, cibo di ieri (sotto l'80% del target) e reflusso della sera prima. Un rosso o tre gialli: giornata da gestire; un giallo: avanti con giudizio. Guidare l'allenamento con l'HRV rende più o meno come un piano fisso ([Düking 2021](https://pubmed.ncbi.nlm.nih.gov/34489178/); [Manresa-Rocamora 2021](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8507742/)): per questo sono proposte, non blocchi. Le soglie sono scelte del progetto. Dalla 5.10 senza i dati della notte (HRV e FC a riposo, oppure HybridCharge) il verdetto non è mai verde: «Dati parziali» in ambra, con cosa manca e «RIR prudente sulle prime serie»; il livello del motore, i segnali e le proposte non cambiano.
- **Proposte da autorizzare.** Sulla seduta di oggi l'app non cambia niente da sola (decisione del 14/11/2026). Dallo stato di oggi nascono proposte sulla seduta, ognuna con il perché, l'effetto e, dalla 5.3, come finisce la settimana con il sì e senza («7 su 7 gruppi · piena», «6 su 7 · bicipiti 9 su 10»): **fermi** (tieni i carichi dell'ultima volta), **accorcia** (dalla 5.3, proposta 52: meno serie e meno minuti, carichi uguali; il primo esercizio e i multiarticolari restano interi; complementari, isolamenti e core scendono fino a 2 serie o escono, scelti fra tutte le combinazioni per lasciare meno buchi nella settimana; mai più serie della vecchia regola, una in meno su tutto; il tempo parte da 15 minuti meno del previsto e sale di 5 alla volta, mai oltre la vecchia regola; dalla 5.7.1 vince il gradino che lascia la settimana migliore e, a parità, il più corto; se è l'ultima seduta della settimana può entrare un esercizio da 2-3 serie per il gruppo che manca), **chiudi** (dalla 5.7.1: oggi è l'ultima seduta della settimana e un gruppo resterebbe sotto il minimo; la seduta rifatta con le sedute già fatte, nel tempo di oggi e con le serie del piano, lo chiude; il ricalcolo da solo non tocca mai la seduta di oggi), **zona** (per una zona dolente, sostituisce gli esercizi che la caricano con l'alternativa che non la carica; gli altri restano con un avviso), **scendi** (torna al carico precedente). Autorizzata o rifiutata, la decisione resta nel gruppo `proposte` di App_Config e nella colonna `stato_oggi` di App_Stato; si può cambiare idea finché la seduta non è aperta. Ogni decisione riadatta i giorni dopo (vedi «La settimana si ricalcola da sola»).
- **Scendere di carico.** Proposto solo dopo una salita recente (ultime 3 sedute dell'esercizio) e solo se l'esecuzione non tiene: esecuzione segnata sporca (2 punti) o con sbavature in due sedute (2), sotto il minimo del range in due sedute (2) o in una (1), dolore da 4/10 sull'esercizio (2), cedimento su un composto (1), un lato che cede molto prima (1), salita fatta senza due sedute al top (1). Da 2 punti l'app propone due sedute al carico precedente con esecuzione pulita fino al top, poi si risale. Fondamento: a parità di sforzo la crescita non dipende dal carico ([Lopez 2021](https://pubmed.ncbi.nlm.nih.gov/33433148/)), mentre la forza massima sì; la tecnica che conta è movimento controllato e ampiezza piena ([Androulakis-Korakakis 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10801605/)). Un rifiuto la silenzia per 14 giorni.
- **Serie dure.** L'unità di volume è lo sforzo, non l'attrezzo: una serie chiusa a RIR 0-3 conta 1, a RIR 4 o più conta 0,5, senza RIR conta 1. Vale per pesi, bande e corpo libero ([Schoenfeld 2017](https://pubmed.ncbi.nlm.nih.gov/28834797/): crescita simile con carichi leggeri se le serie sono vicine al cedimento). La soglia è una scelta del progetto.
- **Carico sollevato.** Pesi: kg esatti. Bande: valore nominale della banda × 0,7 × ripetizioni (stima). Corpo libero: quota del peso × ripetizioni (stima; solo il push-up ha una misura, circa 69-75% del peso, [Suprak 2011](https://pubmed.ncbi.nlm.nih.gov/20179649)). Le tenute e il core non hanno un carico. Per confrontare le settimane si usano le serie dure.
- **Piano flessibile.** Casa (pesi, bande e corpo libero), Bande, Corpo libero: fuori casa niente pesi; ogni esercizio ha un sostituto con lo stesso schema di movimento, e senza bande anche le sedute T1 e T2 passano al corpo libero; le serie restano quelle del piano e si sommano se due esercizi hanno lo stesso sostituto. Le alternative si registrano col loro nome.
- **Piano della settimana.** Il coach scrive la domenica un piano di massima (giorno, seduta, luogo, ora, minuti). L'app lo segue in Oggi e lo porta nel calendario (.ics, allarme 30 minuti prima). Per ogni giorno l'utente indica dove è (`casa` = pesi, bande o niente; `fuori` = con le bande; `fuori0` = senza attrezzi; `no` = occupato) e quanto tempo ha (15, 30, 45, 60 o 90 minuti, riscaldamento compreso). Avvisa se passano 10 giorni senza pesi e non ne è previsto nessuno.
- **Catena delle settimane.** Regola 7 (08/12/2026): si contano i muscoli, non le sedute; a parità di serie la frequenza conta poco ([Pelland 2026](https://bibbase.org/network/publication/joshuapelland-jacobremmert-zacrobinson-sethhinson-michaelzourdos-theresistancetrainingdoseresponsemetaregressionsexploringtheeectsofweeklyvolumeandfrequencyonmusclehypertrophyandstrengthgain-2024)). **Piena**: tutti e 7 i gruppi al minimo di serie dure (10, core 6), con qualsiasi numero di sedute. **Mantenimento** (chiave `tenuta`): ogni gruppo almeno un terzo del minimo (4 serie, core 2); un terzo della dose ha mantenuto la massa nei 20-35enni ma non del tutto nei 60-75enni ([Bickel 2011](https://pubmed.ncbi.nlm.nih.gov/21131862/)), quindi è una soglia minima; nella settimana in corso vale quando il piano non ha più sedute da fare. Nella settimana di picco E1 ed E2 fatte valgono come scarico ([Spiering 2021](https://pubmed.ncbi.nlm.nih.gov/33629972/)). **Sotto** (chiave `rotta`): settimana finita con un gruppo sotto il terzo. **Aperta**: la settimana in corso finché non è piena o in mantenimento. Piene e mantenimenti fanno la catena; dopo 3 mantenimenti di fila l'app avvisa (soglia del progetto). Se a fine settimana un gruppo resterebbe sotto il terzo, Oggi lo dice e propone la seduta jolly. L'aderenza confronta ancora le sedute fatte con quelle del piano.
- **Struttura della settimana.** 5.9 (10/12/2026). In «Adatta la settimana», prima della prima seduta della settimana, si sceglie quante sedute di forza (2, 3 o 4) e quanti minuti (45, 60, 75, 90). Con 4 restano le sedute del piano. Con 2 o 3 le sedute sono total body (`2A`-`2B`, `3A`-`3C`): gli stessi esercizi di A-D con le modifiche del coach e della revisione, ridistribuiti così: prima i multiarticolari, ognuno nella seduta con meno serie di quel gruppo; mai due varianti dello stesso movimento nella stessa seduta (se non c'è posto le serie si sommano, al massimo 5); nella seduta prima multiarticolari e complementari nell'ordine del piano, poi isolamento, poi core. Carichi, progressioni e blocchi di 4-6 settimane continuano perché gli esercizi sono gli stessi. A parità di serie la frequenza conta poco ([meta-analisi 2019](https://pubmed.ncbi.nlm.nih.gov/30558493/)); allenare ogni muscolo almeno 2 volte a settimana resta la scelta prudente ([Schoenfeld 2016](https://pubmed.ncbi.nlm.nih.gov/27102172/)). L'app propone i giorni (i più distanziati fra quelli liberi, poi quelli abituali) e, se la settimana non arriva al minimo, con quanti minuti ci arriverebbe. In `S.struttura` (gruppo `settimane`); il coach può scrivere `"struttura":2`, 3 o 4 nell'op `settimana`. Dalla 5.9 il generatore protegge il mantenimento: togliere una serie che porta un gruppo sotto un terzo del minimo costa molto di più, e nel punteggio ogni serie sotto il mantenimento pesa 6 in più.
- **Camminate e aerobico.** 5.9 (10/12/2026). Solo camminata svelta all'aperto: la corsa è l'attività che dà più reflusso ([Clark 1989](https://jamanetwork.com/journals/jama/article-abstract/377776)). Bersaglio: 90′ a settimana (regola 76), +10′ ogni 2 settimane fino a 150′ ([OMS 2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7719906/)), solo se le settimane prima hanno fatto i minuti, il bruciore della sera nei giorni di camminata è arrivato a 2 al massimo una volta e il recupero basso (HRV e FC) al massimo un giorno; progressione graduale ([Garber 2011](https://pubmed.ncbi.nlm.nih.gov/21694556/)). Dalla 5ª settimana una camminata a intervalli (5 × 3′ veloce + 3′ lento, [Nemoto 2007](https://pubmed.ncbi.nlm.nih.gov/17605959/)), dalla 7ª due se il bersaglio è almeno 120′. Le camminate vanno nei giorni senza forza, poi dopo una seduta senza gambe; gli intervalli mai il giorno prima di una seduta con le gambe. Si registrano minuti, FC media (Zepp), continua o a intervalli e se il percorso è il solito; un «Sì» senza minuti vale 30′. Ogni 28 giorni il test dei 2 km (UKK, [Oja 1991](https://pubmed.ncbi.nlm.nih.gov/1917218/)): VO₂max = 184,9 − 4,65 × minuti − 0,22 × FC all'arrivo − 0,26 × età − 1,05 × BMI (uomini; donne 116,2 − 2,98 × minuti − 0,11 × FC − 0,14 × età − 0,39 × BMI; Oja e Tuxworth 1995, Eurofit). Errore 3-5 ml/kg/min ([Laukkanen 2000](https://www.thieme-connect.com/products/ejournals/abstract/10.1055/s-2000-8872)). Lo Zepp stima il VO₂max solo nella corsa all'aperto. In `S.aerob` (gruppo `settimane`): `w0`, `cam` per data, `test`.
- **Seduta jolly.** Regola 81 (08/12/2026). In Oggi «Quanto tempo hai?»: 15, 30, 45, 60 o 90 minuti e il luogo (casa con i pesi, casa a corpo libero, fuori con le bande, fuori senza niente). Il generatore prende una delle sedute che mancano e la adatta al tempo e ai gruppi più indietro; se quella seduta era in programma un altro giorno, si sposta a oggi. Con «Ho mangiato da meno di 2 ore» escono gli esercizi a testa in giù o che comprimono l'addome (push-up, plank, RDL, hip hinge, pullover, bird-dog, dead bug, knee raise). Dopo il salvataggio le sedute che restano nel piano si riadattano. Sostituisce «Meno tempo», «Giornata storta» e i 30′ a corpo libero; i piegamenti a carico adattato fanno crescere quanto la panca ([Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/)). **Dalla 5.8 (10/12/2026) la jolly è a bisogni**: parte dalle serie dure già fatte nella settimana più quelle che il piano prevede nei giorni dopo e aggiunge una serie alla volta dove vale di più: prima i gruppi sotto il mantenimento, poi quelli sotto il minimo, poi, se resta tempo, i gruppi più bassi, mai oltre metà della fascia (da 10 serie a settimana si cresce di più, [Schoenfeld 2017](https://core.ac.uk/download/200371264.pdf); ogni serie in più rende un po' meno, [Pelland 2026](https://bibbase.org/network/publication/joshuapelland-jacobremmert-zacrobinson-sethhinson-michaelzourdos-theresistancetrainingdoseresponsemetaregressionsexploringtheeectsofweeklyvolumeandfrequencyonmusclehypertrophyandstrengthgain-2024)). Esercizi da 2-4 serie, dalla lista di riempimento per attrezzo (già nel piano o nelle sue alternative), nel tempo scelto. Lo stesso giorno di un'altra seduta: niente composti pesanti e niente esercizi già fatti oggi. La scheda mostra cosa manca («Bicipiti 8 → 10»), la settimana con e senza la jolly, e la seduta si cambia prima di iniziare (serie in più o in meno, togli, aggiungi, ricalcola). Si salva come seduta «J» (Jolly), che non copre nessuna seduta del piano. La seduta del piano adattata al tempo resta una scelta della scheda («Seduta D del piano»): è quella di partenza dal tasto della seduta di oggi, o se lascia meno gruppi sotto. In Oggi, dopo la seduta o in un giorno libero, la card «Completa la settimana» compare solo se un gruppo resta sotto il minimo e la settimana non si chiude da sola (nessuna seduta in piano né giorno libero dopo, o sedute della settimana fatte); «Un altro giorno» apre «Adatta la settimana».
- **Tempi della seduta.** Proposta 42 (08/12/2026). La durata stimata (generatore, seduta jolly, Adatta la settimana, calendario, revisione) usa per ogni tipo di esercizio il rapporto fra il tempo reale fra le serie (campo `rec`, recupero più serie) e quello previsto, mediana degli ultimi 28 giorni con almeno 5 esercizi, fra 0,8 e 2; e aggiunge 45 s per ogni cambio di carico coi manubri, fra esercizi e dentro un esercizio con carichi diversi per serie (regola 78). Sui dati dal 9/11 all'8/12 l'errore medio sulla durata è sceso da 8,5 a 3 minuti. I 45 s sono una scelta del progetto; il briefing riporta i fattori in uso.
- **La settimana si ricalcola da sola.** Proposta 51 (10/12/2026). Le decisioni si prendono al mattino e si cambiano durante il giorno; dopo ogni decisione (proposte di oggi, seduta preparata), dopo ogni seduta salvata (jolly compresa) e al primo accesso del giorno le sedute dei giorni **dopo** oggi si riadattano: serie ed esercizi, mai giorno, luogo o minuti (quelli si cambiano in *Adatta la settimana*). La seduta di oggi cambia solo con le tue decisioni. Regole di stabilità: il piano cambia solo se migliora qualcosa che conta (10 punti per ogni gruppo sotto il minimo a fine settimana, 3 per ogni seduta fuori dal suo tempo, 1 per ogni gruppo oltre il massimo) e cambia il meno possibile; in Oggi una riga dice cosa è cambiato, con «Annulla» e «Va bene». Dopo un «Annulla» quel giorno non si ricalcola più. La seduta preparata ha «Cambia idea» fino a quando la seduta non parte: la modifica accettata si toglie da sola, se dopo non ci sono altre modifiche del coach alla stessa seduta. Tre numeri da controllare dopo 4 settimane: gruppi sotto il minimo a fine settimana, quante volte il piano è cambiato da solo, quante volte l'accorcia è stata accettata. A parità di serie la frequenza conta poco ([Pelland 2026](https://bibbase.org/network/publication/joshuapelland-jacobremmert-zacrobinson-sethhinson-michaelzourdos-theresistancetrainingdoseresponsemetaregressionsexploringtheeectsofweeklyvolumeandfrequencyonmusclehypertrophyandstrengthgain-2024)).
- **Generatore delle sedute.** In *Adatta la settimana* (e per la proposta della domenica) l'app prova tutte le combinazioni di sedute che mancano e giorni liberi e tiene quella con il punteggio migliore: 3 punti per ogni serie che manca al minimo di un gruppo, 1 per ogni serie oltre il massimo, penalità per sedute in giorni attaccati (di più se lavorano gli stessi gruppi, soprattutto le gambe) e per ogni seduta spostata rispetto al piano che c'è già. Poi adatta gli esercizi: (1) toglie le serie oltre il massimo settimanale; (2) se la seduta non sta nel tempo toglie le serie che valgono meno per minuto risparmiato (prima i gruppi già pieni; mai sotto 2 serie; il primo esercizio resta: nei giorni corti contano i multiarticolari, [Iversen 2021](https://pubmed.ncbi.nlm.nih.gov/34125411/)); (3) se un gruppo resta sotto il minimo aggiunge una serie a un suo esercizio (al massimo +2 sul piano, 5 in tutto) o un esercizio nuovo da 2 serie, scelto fra quelli del piano o delle alternative per quell'attrezzo; (4) se il tempo è finito scambia una serie di un gruppo già nel range con una del gruppo che manca: dalla 5.3 (proposta 53) solo nell'ultima seduta della settimana, mai da un multiarticolare, e solo da un gruppo che resta almeno 4 serie sopra il minimo; se il gruppo che manca è sotto il mantenimento il donatore può scendere fino al suo minimo; (5) se resta un buco, l'ultima seduta prova lo stesso scambio da più donatori (per un esercizio nuovo servono 2 serie). Al massimo 10 serie per gruppo nella stessa seduta: oltre circa 11 il guadagno non cresce ([Remmert et al. 2025, preprint](https://sportrxiv.org/index.php/server/preprint/view/537)). Tempo stimato: 40 s di lavoro per serie (doppio se unilaterale), recupero del tipo di esercizio (comp 150 s, compl 90 s, iso 75 s, core 45 s), 30 s di cambio, 5 minuti di riscaldamento; tolleranza 5%. Le modifiche si salvano nel piano (`agg`, `ser`, `via`) e la seduta guidata le usa; se in un giorno cambi attrezzo la seduta si riadatta. La progressione di un esercizio con meno serie del solito si giudica sulle serie del piano.
- **Settimana di picco.** Regola 55: il coach mette nel piano le 2 sedute essenziali (E1, E2) a carichi invariati, 2 serie per esercizio; fatte tutte e due valgono come scarico ([Spiering 2021](https://pubmed.ncbi.nlm.nih.gov/33629972/)). Dalla 5.1 non c'è più l'interruttore in Oggi: decide il piano. Dalla 5.1.1 l'operazione `settimana` la segna da sola se tutte le sedute sono E1/E2 e la toglie se ci sono sedute A-D; `"picco": true` o `false` la forza.
- **Dolore.** In qualsiasi zona (17, sinistra e destra separate). Regola 15 del Libro (21/11/2026): da 3/10 in seduta, o se sale fra le serie, si cambia esercizio su quella zona e si annota; sopra 5 si ferma la serie; se il mattino dopo non è sceso, o se la stessa zona torna 3 volte in 14 giorni, la diagnosi lo segnala e propone il fisioterapista. Più prudente del pain-monitoring model ([Silbernagel 2007](https://search.pedro.org.au/search-results/record-detail/18389)), che accetta fino a 5 ma nasce per la riabilitazione dei tendini. Zone: `collo`, `dorsale`, `costole`, `lombare`, `spalla_sx`, `spalla_dx`, `gomito_sx`, `gomito_dx`, `polso_sx`, `polso_dx`, `anca_sx`, `anca_dx`, `ginocchio_sx`, `ginocchio_dx`, `caviglia_sx`, `caviglia_dx`, `altro`.
- **Codice a barre.** Valori per 100 g da [Open Food Facts](https://world.openfoodfacts.org) (licenza ODbL) o dall'etichetta; il prodotto resta sul telefono e nel foglio (gruppo `prodotti` di App_Config). Le voci del pasto lette col codice hanno il campo `bc`.
- **Cibo a parole.** Una riga di testo viene divisa in voci; per ognuna l'app cerca fra lo storico dell'utente, i prodotti letti col codice, le porzioni del coach e una tabella di 188 alimenti comuni con i valori per 100 g (medie indicative dalle tabelle di composizione CREA e USDA FoodData Central). Con una quantità scritta (grammi, pezzi, cucchiai) usa la tabella a grammi; senza quantità vale una porzione. Le voci pesate hanno il campo `gr`. Quello che non riconosce resta una stima provvisoria (`w`:1) che il coach converte con `stima`: le giornate con una stima restano fuori dalla media delle calorie, dal KPI e dal fabbisogno. L'alcol si conta a parte (campo `a`, 7 kcal al grammo). L'utente sceglie se leggere in calorie e grammi (predefinito) o in blocchi.
- **Consiglio del giorno.** Proposta 36 (24/11/2026). In Oggi, dopo il benessere del mattino, un consiglio solo: cosa fare oggi, la tecnica per riuscirci (se-allora con l'ora già scritta, un gesto fisso, preparare la sera prima), il dato che lo fa scattare e la fonte. Senza il mattino compilato non c'è. Ordine: prima i segnali di stamattina (recupero, sonno della notte, alcol, stress e mente, bruciore di stomaco, cibo di ieri, notte fuori casa, dolore); poi i KPI in rosso, poi in giallo, nell'ordine della regola 68 (proteine, pendenza, kcal, giorni_cibo, vita_altezza, hrv7, fc7, sonno7, stress7, reflusso7, dolore, passi, ipopnea, mobilita, completezza, camminate, svelta, aerob_min, bruciore_cam, vo2, fc_cam, mente, resp, forza, aderenza, serie_gruppo, serie_dure, top_range, record, cedimenti, durata, asimmetria), a rotazione per giorno; tutto in verde, un gesto per l'area più debole dell'indice. Le ore si calcolano dai tuoi orari, con l'ora in cui vai a letto (`letto`, di fabbrica 22:30): ultimo caffè 6 ore prima di andare a letto ([Drake 2013](https://pubmed.ncbi.nlm.nih.gov/24235903/)), cena finita 3 ore prima di andare a letto ([ACG 2022](https://pubmed.ncbi.nlm.nih.gov/34807007/)), pisolino di 15' ([Brooks e Lack 2006](https://pubmed.ncbi.nlm.nih.gov/16796222/)), sospiro ciclico 5' ([Balban 2023](https://pubmed.ncbi.nlm.nih.gov/36630953/)), se-allora ([Gollwitzer e Sheeran 2006](https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f)). Mai sul dolore notturno (regola 19). Bruciore di stomaco (4.16): quello della notte si legge sulla cena di ieri, quello del giorno sui pasti di ieri; le cause si guardano in ordine (alcol, ora della cena solo per la notte, cena sopra il 120% della tua mediana di 4 settimane, grassi a cena da 28 g o il 130% del solito, qualcosa dopo cena, seduta nelle 3 ore prima di dormire, stress da 2, nessuna camminata) e quelle già a posto si scrivono nella scheda («Già a posto»). Senza cause: testiera rialzata e fianco sinistro per la notte ([ACG 2022](https://pubmed.ncbi.nlm.nih.gov/34807007/); [Schuitenmaker 2022](https://doi.org/10.14309/ajg.0000000000001588)), pasti più piccoli per il giorno. Con bruciore almeno 2 giorni a settimana per 3 settimane: medico ([Montreal 2006](https://pubmed.ncbi.nlm.nih.gov/16928254/)). La risposta Fatto / Non oggi va nella colonna `cons` di App_Benessere e nel briefing.
- **Un posto per ogni cosa.** Si compila da un posto solo: benessere del mattino e della sera dall'agenda di Oggi (Da registrare oggi); in Corpo si leggono e si correggono i giorni passati. La domenica è un modulo solo (chiusura con passi e ipopnea). Tre livelli di lettura: lo **stato di oggi** decide la seduta (Oggi); il **benessere della settimana** dice come va (una riga in Oggi, il dettaglio in Corpo); **KPI e diagnosi** sono il dettaglio per il coach (Progressi).
- **Cibo veloce.** Le voci aggiunte nel giorno stesso hanno l'ora (campo `t`, hh:mm): a fine seduta l'ora dell'ultimo pasto pieno (colazione, pranzo o cena da almeno 300 kcal) prima dell'inizio si compila da sola (regola 52). Le ricette tue (un pasto salvato con i suoi valori) stanno nel gruppo `ricette` di App_Config; i tuoi alimenti (`miei`: nome, categoria, valori per 100 g, porzione) e i preferiti (`pref`: nomi) nel gruppo `alimenti` (4.17). I piatti frequenti non si salvano: sono le stesse voci nello stesso pasto almeno 2 volte negli ultimi 90 giorni, ricalcolate ogni volta. Nella tabella ci sono anche i piatti pronti e cucinati più comuni (pasta al pomodoro, al ragù, carbonara, risotto, pizza farcita, panini, poke…), a peso da cotto con il condimento. Sui pasti principali, se le proteine restano sotto 0,25 g/kg, l'app suggerisce di arrivare a circa 0,4 g/kg a pasto ([Schoenfeld e Aragon 2018](https://jissn.biomedcentral.com/articles/10.1186/s12970-018-0215-1)) e propone lo spuntino proteico giusto fra quelli che usi già (almeno 12 g di proteine e il 35% delle calorie dalle proteine; senza storico dal catalogo): dopo colazione quello della mattina, dopo pranzo quello del pomeriggio, solo se è ancora vuoto; dopo cena niente spuntino (reflusso). **Ora della cena e bruciore**: lettura incrociata fra l'ora di fine cena (ultima voce con l'ora) e il bruciore della notte dopo (segnato il mattino dopo dalla 4.16; prima, la sera dopo); lo spartiacque è la tua ora di cena tipica (mediana), servono 4 cene per parte. Riferimento: la [linea guida ACG 2022](https://pubmed.ncbi.nlm.nih.gov/34807007/) suggerisce di non mangiare 2-3 ore prima di coricarsi (raccomandazione condizionale, evidenza bassa).
- **Fabbisogno.** Due stime affiancate. **Formula**: Mifflin-St Jeor per un fattore di attività (1,4 seduto, 1,55 misto, 1,75 fisico; +0,025 per seduta a settimana; ±0,05 per i passi); sul singolo può sbagliare oltre il 10% ([Frankenfield 2005](https://pure.psu.edu/en/publications/comparison-of-predictive-equations-for-resting-metabolic-rate-in-/)). **Dati**: calorie medie delle giornate registrate per intero negli ultimi 28 giorni (i tre pasti principali fatti o saltati, nessuna stima, almeno 1200 kcal: `giornataCompleta`, la stessa regola del KPI calorie) meno l'energia finita nel peso negli stessi 28 giorni; servono 10 giornate e una pendenza valida. Dalla 5.9.1 è una forbice: pendenza × 7,7 kcal al grammo (aumento quasi tutto grasso) e × 5,6 (metà grasso, metà tessuto magro, acqua e glicogeno: grasso 9,4 kcal/g e magro 1,8 secondo [Hall 2011](https://pubmed.ncbi.nlm.nih.gov/21872751/)). Se anche il valore più alto sta sotto 1,3 volte il metabolismo a riposo il quadro è segnato come non coerente (una vita sedentaria vale 1,40-1,69, [FAO/WHO/UNU 2004](https://www.fao.org/4/y5686e/y5686e07.htm)): niente proposte dalle calorie, decide la regola sulla sola pendenza. Target proposto = dispendio dai dati (7,7 kcal/g) + surplus per il centro del corridoio di crescita; la proposta nasce se dista almeno 100 kcal dal target, sposta al massimo 150 kcal per volta, non più di una volta ogni 14 giorni, e vale solo se autorizzata. Proteine: proposta di salire se sotto 1,6 g/kg. Grassi fermi a 70 g (scelta del piano per il reflusso); i carboidrati assorbono. Il coach resta libero di fissare il target con `kcal`.
- **Benessere.** Indice 0-100 in Corpo: media di sei aree (recupero: hrv7, fc7, sonno7; testa: stress7, mente; corpo: dolore, mobilita, asimmetria, vita_altezza; movimento: aderenza, serie_gruppo, passi, camminate, svelta; nutrizione: proteine, kcal, pendenza, giorni_cibo; digestione e respiro: reflusso7, ipopnea, resp). Ogni KPI vale 100 se ok, 55 se in attenzione, 15 se fuori; senza dato non conta; servono almeno tre aree. Pesi uguali: scelta del progetto, non una misura clinica. Sotto l'indice: al massimo tre suggerimenti dalle aree più deboli e le letture incrociate dei dati degli ultimi 60 giorni (sonno e HRV, alcol, stress, reflusso, cibo ed energia in seduta), mostrate solo con almeno 4 giornate per parte: sono associazioni, non prove di causa.
- **Scheda tecnica.** Ogni esercizio ha una scheda in quattro parti: come ti metti (parte del corpo per parte del corpo), come ti muovi (fasi, durata, respiro), cosa devi sentire (muscoli sul corpo e zone dove non deve dare fastidio), come ti accorgi che sbagli e cosa fare. In seduta compare il promemoria breve; la figura è in fondo alla scheda. Le note del coach (`p`, `f`, `e`, `c` di `esercizio`) restano in ogni scheda.
- **Libreria degli esercizi.** Piano → Libreria (dalla 5.7; prima la scheda Esercizi) mostra 108 esercizi con la scheda, 56 dei quali aggiunti nella 4.18 (js/31-libreria.js) solo con l'attrezzatura di casa: manubri, bande, torre per trazioni e dip, corpo libero. Si filtrano per attrezzo, schema di movimento, muscolo e seduta. Gli esercizi nuovi non hanno figura: la scheda è il testo, con i muscoli e le zone da non sentire. Gli avvisi (bruciore con l'addome compresso, lombare, spalla sinistra, stabilità della torre) compaiono in cima. Fuori casa un esercizio della libreria che vuole manubri o torre passa a uno con lo stesso schema.
- **Modifica seduta.** Dalla libreria (o da Aggiungi a una seduta, nella scheda): sposti su e giù, cambi serie e range, sostituisci con un esercizio della libreria (di fabbrica con lo stesso schema), togli, aggiungi, crei una seduta nuova, togli o rimetti una seduta. Ogni tocco è una patch come quelle del coach (`app: true`): va nello storico, si annulla, va sul foglio in App_Config e il briefing la riporta tra le «Modifiche fatte in app».
- **Revisione delle sedute.** Dalla 4.19 (js/32-revisione.js). Prima di ogni seduta la «Seduta preparata» (dalla 5.5 nella coda delle decisioni) propone i cambi, uno per uno con il perché: Sì o No (un No non torna per 14 giorni), «Accetta tutte». Quello che accetti diventa una patch dell'app, una per proposta: si annulla da Coach, o con «Cambia idea» finché la seduta non parte (dalla 5.3). Le regole: un esercizio **in stallo** (3 sedute allo stesso carico senza chiudere il range) o a **fine blocco** (6 settimane senza salita) passa a uno dello stesso schema, gruppo e muscolo, con lo stesso attrezzo; se in casa non c'è (un multiarticolare coi manubri), cambia il range di ripetizioni. Un **gruppo** sotto il suo range di serie dure nelle ultime 2 settimane prende una serie (o un esercizio, se non ce n'è uno), sopra ne perde una, prima sugli isolamenti. Le **coppie** (spinta e tirata orizzontale e verticale, davanti e dietro della coscia, spalla davanti e dietro) oltre 1,5 volte: una serie in più al lato indietro. Al massimo 2 esercizi cambiati e 3 serie aggiunte per seduta. **Meno tempo** (20, 30 o 45 minuti): la stessa seduta accorciata, prima scendendo a 2 serie, poi togliendo l'esercizio che vale meno per la settimana, con il primo che resta sempre e la tirata che resta se c'è la spinta. Il coach cambia le regole con `regole`, i riscaldamenti con `riscaldamento` e mette camminate e corse con `attivita`; il briefing riporta stato di ogni esercizio, serie per gruppo, coppie e proposte aperte con la patch pronta. Le decisioni e le attività fatte vanno sul foglio (gruppo `revisione` di App_Config).
- **Ordine e carichi della seduta.** Dalla 4.21. **Ordine**: fra le proposte della «Seduta preparata» c'è il riordino della seduta in quattro fasce: multiarticolari (e i complementari con range fino a 6 ripetizioni), complementari, isolamenti, core. Fra i multiarticolari resta l'ordine del coach (alterna spinta e tirata); nelle altre fasce va prima il carico più alto; i gruppi in priorità vanno primi nella loro fascia. Un esercizio aggiunto dall'app va dopo l'ultimo della sua fascia, non in fondo. Fonti: [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/) (grandi prima dei piccoli, multiarticolari prima dei monoarticolari, intensità alta prima della bassa), [Nunes 2021](https://pubmed.ncbi.nlm.nih.gov/32077380/) (la forza cresce di più negli esercizi fatti per primi; per l'ipertrofia l'ordine conta poco), Simão 2012 (Sports Med 42:251, le priorità per prime). Le fasce sono una scelta del progetto. **Carico di partenza**: un esercizio coi manubri mai fatto parte da un carico stimato da uno dello stesso schema che fai già (Epley con le ripetizioni di riserva, per il massimo del range con 3 di riserva, −10%), altrimenti da un carico di prova (80% del più leggero che usi coi manubri per lo stesso gruppo); arrotondato al passo, mai oltre i dischi. Il riquadro del carico compare sempre per gli esercizi coi manubri. Una serie registrata a 0 kg con un solo peso scritto nella nota prende quel peso. **Blocco**: comincia quando l'esercizio è entrato o rientrato nel piano (o dopo più di 4 settimane di pausa); le varianti tolte dal coach nelle ultime 6 settimane non si ripropongono; un esercizio coi manubri non passa a bande o corpo libero (si cambia il range).
- **Riscaldamento personalizzato.** Dalla 5.0 (js/33-riscaldamento.js), circa 8 minuti. Il blocco scoliosi resta com'è. L'attivazione segue lo schema del primo multiarticolare della seduta (hinge, ponte, squat, affondo, spinte, dip, tirate), non più solo «parte alta o gambe». Poi due **serie di avvicinamento** sul primo esercizio pesante coi pesi: 6 ripetizioni al 40% e 6 all'80% del carico di lavoro di oggi, arrotondate ai dischi, che non contano come serie ([Ribeiro 2020](https://pubmed.ncbi.nlm.nih.gov/32971729/): 40% + 80% e una sola all'80% le migliori per lo squat; Ribeiro 2021, J Men's Health). Il carico viene dalla progressione: quando sali, sale anche l'avvicinamento. Con 20 minuti o meno ne resta una all'80%. La card della seduta in Oggi dice cosa prepara. Il riscaldamento migliora la prestazione nel 79% dei criteri studiati ([Fradkin 2010](https://pubmed.ncbi.nlm.nih.gov/19996770/)); per la parte alta aiutano i riscaldamenti dinamici con carico ([McCrary 2015](https://pubmed.ncbi.nlm.nih.gov/25694615/)). Il coach lo riscrive con `riscaldamento`; l'avvicinamento si aggiunge anche al suo e si toglie con `"avvicinamento": false` in cima alla patch (anche senza riscrivere il resto). «Attivazione del giorno» senza un testo suo prende quella per schema anche nel riscaldamento del coach.
- **Cruscotto, Progressi e Oggi.** Dalla 5.0. **Cruscotto** in tre livelli: tre risultati, le cause, i controlli (si accendono solo fuori bersaglio). **Forza sui multiarticolari** (`forza`): i multiarticolari del piano, con lo stesso giudizio della revisione; in salita sopra il 5% in 4 settimane non è stallo anche se le ultime sedute sono ferme (consolidamento dopo un salto di carico). **Progressi** in quattro schede: Settimana, Forza (dal piano di oggi, carichi dall'inizio del blocco), Revisione (stato di ogni esercizio con lo stesso giudizio della seduta preparata, poi la diagnosi di ciò che non è un esercizio), KPI. Recupero e dolore stanno in Corpo. La diagnosi non dice più «scendi di 2 kg» su un esercizio che la revisione tratta: rimanda alla proposta nella seduta preparata; i segnali articolari valgono 28 giorni. **Oggi** mostra il momento: prima della seduta stato, seduta preparata e riscaldamento; dopo la seduta cibo e sera; nei giorni senza seduta lo stato parla di recupero («Recupero nella norma», non «Avanti con giudizio»). La settimana sta in una riga che si apre.
- **La seduta a schermo intero.** Dalla 5.6 (proposta 47, 10/12/2026; js/36-seduta.js). La seduta occupa lo schermo, senza la barra delle schede; «‹ Riduci» la lascia in una barra sopra le schede («Seduta A in corso · Riprendi», con il recupero che scorre) e Inizia, finché c'è una seduta aperta, la riprende invece di aprirne un'altra. In alto la barra degli esercizi (si tocca per saltare) e l'orologio con la fine prevista. Ogni esercizio: titolo con «Come si fa» e ⚠ dolore, la tecnica (aperta prima della prima serie, poi una riga che si apre), gli avvisi (prima della prima serie), poi una tabella con una riga per serie: la volta scorsa serie per serie, kg o banda, ripetizioni (S·D per gli esercizi a un lato), RIR. La riga da compilare ha già i valori del piano; per cambiarli si tocca il numero. **Toccare il RIR chiude la serie**: una serie uguale al piano è un tocco (prima due). Con la progressione per serie (regola 78) la tabella mostra già il carico che scende. Una serie fatta si tocca per cambiarne il RIR o toglierla. Tenute a tempo: il timer, e lo Stop chiude la serie. Il **recupero** è una barra in basso con quello che viene dopo («poi serie 2: 20 × 12»), +30 s e Salta; la riga da compilare resta sopra la barra. La vista di prima resta a un tocco («Vista di prima», `sedutaClassica`) per la prima settimana.
- **Oggi e la coda delle decisioni.** Dalla 5.5 (proposte 45 e 46, 10/12/2026). **Oggi** ha tre blocchi: il verdetto dello stato (titolo, una frase, tre indicatori con simbolo e colore, «Tutti i segnali» apre il dettaglio), la card della seduta (luogo, esercizi, riscaldamento, una riga sola per l'adattamento alla settimana e i dischi, come finisce la settimana, la riga delle decisioni, «Inizia»; dalla 5.10 come finisce la settimana è una card a barre subito sotto) e l'agenda «Da registrare oggi». Consiglio del giorno e prossima progressione sono righe che si aprono. **Le decisioni** stanno in un foglio solo, che si apre dalla riga nella card della seduta: la tua giornata (luogo, minuti e ora di oggi, cosa è segnato nei giorni dopo, «Cambia» porta a Adatta la settimana), le proposte dallo stato di oggi, quelle della seduta preparata, come finisce la settimana, e «Inizia» con i minuti della seduta come l'hai decisa. La riga dice quante decisioni mancano, o quante sono prese con «puoi cambiare idea». Dopo ogni sì o no il foglio si aggiorna al suo posto.
- **Tasto +.** Dalla 5.7 (proposta 48, 10/12/2026; js/37-registra.js). Il + accanto alle schede apre un foglio: in cima il pasto dell'ora (colazione fino alle 10:30, poi spuntino, pranzo, spuntino, cena, extra), che si apre già sul pasto giusto con «come ieri» e i piatti frequenti; sotto gli altri pasti e cinque voci: Mattino, Sera, Dolore, Peso e misure, Camminata. Dolore e Camminata sono pezzi del benessere di oggi: il dolore va nel dolore del mattino, la camminata nei campi della sera (camminate e passo svelto); i campi che il foglio non mostra restano come sono. Una voce già fatta oggi lo dice (fatta ✓).
- **Corpo come pannello.** Dalla 5.7 (proposta 49, 10/12/2026; js/38-corpo.js). Corpo apre su un pannello: l'indice di benessere in una riga e otto caselle. Dalla 5.10 (prototipo approvato il 12/12/2026) le caselle sono in tre famiglie: **misure del corpo** (HRV, FC a riposo, sonno, peso, vita/altezza), **punteggio del dispositivo** (HybridCharge: Zepp lo calcola da sonno, HRV e FC, si confronta solo con la tua norma e non entra nell'indice), **come ti senti** (stress della sera, dolore del mattino). Ogni casella: stato (✓ nella norma, ▲ da guardare, ✕ fuori, ○ manca il dato: simbolo e parola, non solo colore), il numero (la media dei 7 giorni dove ha senso), l'andamento dei 7 giorni con la fascia o il limite e i giorni senza dato segnati da un cerchio ambra vuoto (peso e vita: le ultime misure, collegate), la norma, il periodo (quanti giorni ci sono davvero nella media, la data dell'ultima pesata o misura) e la fonte. Una casella apre il dettaglio: 7 o 28 giorni, fascia e limiti con nome e numero, il tocco sul grafico dice giorno e valore, come si calcola e il bersaglio, i numeri giorno per giorno, i 7 giorni da correggere e «Aggiungi un giorno saltato»; i riquadri di prima (settimane, pendenza, dolore per zona, tutte le misure) restano sotto, chiusi. Sotto le famiglie, in righe che si aprono: camminate, passi, mobilità, simmetria, fabbisogno, benessere di oggi.
- **Grafica di Oggi, Seduta e Libreria.** Dalla 5.10 (prototipo approvato il 12/12/2026; colori, tema scuro e font restano quelli della 5.4). **Oggi**: le serie per gruppo diventano una barra per gruppo sotto la seduta, gli stessi numeri di «come finisce la settimana»: turchese pieno le serie fatte, a righe quelle della seduta di oggi, chiaro le sedute del piano nei giorni dopo, la fascia verde è la zona (10-20, core 6-12); lo stato sta nel numero a destra con il simbolo (▲ fuori zona, ✕ sotto il mantenimento solo quando la previsione copre la settimana). «Inizia» è l'unico pulsante pieno della schermata. **Seduta**: in cima all'esercizio lo schema fermo in tre fotogrammi (partenza, a metà, fine corsa) dalle stesse due pose dell'animazione, con le due frasi del movimento; con tre o più pose un fotogramma per posa; l'animazione resta in «Come si fa». «Ancora» sul primo esercizio e sui multiarticolari, con il perché prima della prima serie: restano interi quando la seduta si accorcia e si cambiano a fine blocco, prima solo per stallo o dolore (regole già del motore). kg e ripetizioni sempre aperti, grandi, con − e +; RIR da 56 px con il bersaglio 1-2 dei multiarticolari segnato; un tocco sul RIR chiude la serie come nella 5.6. **Libreria**: la scheda dell'esercizio parte dallo schema. Riferimenti: colore mai da solo ([WCAG 2.2, 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)), zone da toccare di almeno 44 punti ([Apple HIG, Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).
- **Coach e impostazioni.** Dalla 5.7 (10/12/2026). Il Coach tiene il lavoro col coach: la proposta della domenica, il collegamento al foglio, «Copia il briefing», gli aggiornamenti del piano (l'incolla a mano è una riga che si apre) e lo storico delle modifiche (le ultime 3, poi «Mostra tutte»). L'ingranaggio in alto apre le impostazioni: come funziona, promemoria e suoni, congelamento, gradino di carico, dischi di casa, backup e ripristino, salvataggio, versione. Se il backup è scaduto o il salvataggio non funziona, l'avviso resta nel Coach e porta alle impostazioni.
- **Piano.** Dalla 5.7 (proposta 48, 10/12/2026). La scheda Esercizi diventa **Piano**, in tre parti. **Settimana**: i sette giorni (si toccano per cambiare luogo), le serie dure per gruppo fatte e previste, «Adatta la settimana», «Metti a calendario», la catena delle settimane e la chiusura. **Sedute**: tutte le sedute del piano con esercizi e minuti, la prossima e quelle già fatte nella settimana segnate; si toccano per farle subito; sotto «Modifica le sedute del piano». In Oggi «Altre sedute» porta qui. **Libreria**: le schede degli esercizi, con ricerca e filtri.
- **Sistema visivo.** Dalla 5.4 (proposta 50, 10/12/2026). Testo in sei misure: 13 etichette e note, 15 righe, 17 testo, 20 titoli, 28 numeri, 40 il numero grande; niente sotto 13 px, etichette in testo normale. Colori per ruolo: turchese si agisce, ambra da guardare, rosso (#E57373) fermati, verde nella norma; il grigio più chiaro solo per linee e bordi, mai per il testo (contrasto almeno 4,5:1, [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). Spazi e colori ricorrenti sono classi in css/app.css; tests/stile.test.js blocca misure fuori scala e nuovi stili scritti nel codice.
- **Briefing sul foglio.** Dalla 4.20, con lo script del foglio 3.3: a ogni invio l'app scrive il briefing per il coach nella scheda App_Coach, una riga per riga di testo con la sua sezione, ma solo se il testo è cambiato dall'ultima volta (impronta del testo; «Invia tutto» lo riscrive sempre). La scheda si riscrive per intero: c'è sempre e solo l'ultimo briefing. Il coach lo legge dal foglio; copiarlo in chat resta possibile. Con lo script 3.2 il briefing non arriva al foglio e l'app riprova a ogni invio.
- **Alcol e condimenti.** Dalla 5.9.2. **Alcol**: se l'aggiornamento del mattino dice «alcol ieri sera: sì», chiede quanto per tipo (vino 125 ml, birra 33 cl, aperitivo o cocktail, superalcolico) e lo scrive nel fuori pasto della sera prima con i valori del catalogo, voci `alm:1` che si riscrivono a ogni salvataggio del mattino; un'unità vale circa 12 g di alcol ([ISS](https://www.epicentro.iss.it/passi/indicatori/alcol)). Se l'alcol è già scritto a mano nel cibo di quella sera non lo aggiunge. **Condimento**: su pranzo e cena scritti per ingredienti (pasta, riso, carne, pesce, uova, verdure, patate, legumi) senza olio, burro, sugo o altro condimento, sotto il pasto compare «+ 1 cucchiaio d'olio · + 2 · Va bene così» (10 g per cucchiaio, la porzione del catalogo). Non compare per i piatti pronti del catalogo (condimento compreso), i piatti con il loro nome («pasta con…», «al forno», «in brodo»), i prodotti letti col codice, mensa e ristorante.
- **Peso e calorie.** Pendenza su regressione delle pesate degli ultimi 28 giorni (esclusi i rientri da trasferta): dalla 5.9.1 la finestra è fissa, prima partiva da 14 giorni e un solo fine settimana pesava come crescita ([Orsama 2014](https://pubmed.ncbi.nlm.nih.gov/24504358/), [Turicchi 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7192384/)). I 14 giorni si mostrano accanto come segnale precoce e non decidono. Peso di tendenza: regressione locale (LOWESS con un passaggio robusto, [Cleveland 1979](https://www.tandfonline.com/doi/abs/10.1080/01621459.1979.10481038)) su ±10 giorni; è la linea morbida del grafico. Non la media mobile esponenziale al 10% di [The Hacker's Diet](https://fourmilab.ch/hackdiet/www/subsubsection1_2_4_0_4_4.html): ritarda di una decina di giorni e con il peso in salita resta sotto le pesate. KPI calorie e proteine: media degli ultimi 7 giorni chiusi, solo giornate complete; oggi entra quando è completa, finché non lo è i 7 giorni finiscono ieri. Ricalibrazione sulla sola pendenza (±150 kcal dopo due letture consecutive fuori corridoio, al massimo ogni 14 giorni, sempre con conferma) finché il fabbisogno dai dati non c'è o non è coerente.

## Schede del foglio

### `App_Log`

| Colonna | Significato |
| --- | --- |
| `id` | identificativo della riga |
| `w` | settimana del piano (la 24 inizia lunedì 13/07/2026) |
| `date` | data gg/mm/aaaa |
| `day` | giorno del piano: A, B, C, D, T1, T2 (trasferta), E1, E2 (settimana di picco) |
| `ex` | esercizio eseguito (le alternative col loro nome) |
| `gruppo` | gruppo muscolare principale |
| `side` | S sinistra, D destra, vuoto se bilaterale |
| `band` | banda usata |
| `load` | carico in kg per manubrio (il più alto della seduta, se le serie hanno carichi diversi) |
| `reps` | ripetizioni per serie, separate da \| |
| `serie` | numero di serie |
| `tot` | ripetizioni totali |
| `vol` | volume in kg (somma di carico × ripetizioni di ogni serie) |
| `carichi` | carico di ogni serie in kg, separati da \| (es. 10\|8\|8\|8), solo se le serie hanno carichi diversi; vuoto se sono uguali (regola 78) |
| `rir` | ripetizioni di riserva nell'ultima serie (0 = cedimento, 4 = 4 o più) |
| `rirs` | ripetizioni di riserva di ogni serie, separate da \| (es. 2\|1\|0) |
| `top` | Sì se il top del range è chiuso |
| `note` | nota libera |
| `rec` | secondi medi tra una serie e la successiva |
| `duro` | lato più duro: S, D, U (uguali) |
| `dolz` | dolore segnato durante l'esercizio, zona:valore separati da ; (es. spalla_sx:4) |
| `tec` | esecuzione a fine esercizio, come la giudica chi si allena: 0 pulita, 1 qualche sbavatura, 2 sporca; vuoto se non segnata |

### `App_Sessioni`

| Colonna | Significato |
| --- | --- |
| `id` | identificativo |
| `w` | settimana del piano |
| `date` | data |
| `day` | giorno del piano |
| `sede` | Casa o Trasferta |
| `mod` | Pesi, Bande, Corpo libero, Ridotta (45′), Minima (15′), Essenziale (picco), Riposo |
| `min` | durata in minuti |
| `en` | energia 1-5 |
| `warm` | riscaldamento completo Sì/No |
| `sig` | Sì se un dolore ha superato 5/10 |
| `dol` | dolore massimo durante la seduta 0-10 (qualsiasi zona) |
| `dolz` | dolore per zona durante la seduta, zona:valore separati da ; |
| `ora` | ora d'inizio, dal cronometro (hh:mm) |
| `pasto` | ora dell'ultimo pasto pieno (hh:mm, regola 52) |
| `note` | nota libera |

### `App_Misure`

| Colonna | Significato |
| --- | --- |
| `w` | settimana |
| `date` | data |
| `peso` | kg |
| `torace` | cm, a fine espirazione |
| `bic` | braccio cm |
| `coscia` | cm |
| `vita` | cm |
| `note` | nota |

### `App_Benessere`

| Colonna | Significato |
| --- | --- |
| `date` | data |
| `w` | settimana |
| `refl` | bruciore di stomaco 0-3 del giorno, da mattina a sera compreso dopo cena (sera). Prima della 4.16 contava anche la notte prima |
| `refln` | bruciore di stomaco 0-3 della notte appena passata (mattino, 4.16); vuoto prima della 4.16 |
| `resp` | respirazione 4-7 fatta (sera) |
| `camm` | camminate dopo i pasti 0-2 (sera) |
| `hrv` | HRV notturna da Zepp (mattino) |
| `read` | readiness Zepp (mattino): solo storico, fino al 06/11/2026 |
| `hc` | HybridCharge Zepp al risveglio 0-100 (mattino, dal 07/11/2026) |
| `sonno` | sonno della notte in ore.minuti: 6.40 = 6 h 40 (mattino) |
| `alc` | alcol la sera prima (mattino) |
| `peso` | peso a digiuno kg (mattino, vuoto in trasferta) |
| `rhr` | FC a riposo (mattino) |
| `stress` | stress 0-3 (sera) |
| `mente` | testa 1-5 (sera) |
| `passi` | passi medi della settimana (domenica) |
| `ipo` | indice di ipopnea eventi/ora (domenica) |
| `dolm` | dolore massimo al mattino 0-10 (qualsiasi zona) |
| `dolmz` | dolore al mattino per zona, zona:valore separati da ; |
| `cibP` | proteine del giorno g |
| `cibC` | carboidrati g |
| `cibG` | grassi g |
| `cibA` | alcol del giorno g (7 kcal al grammo, contate nelle calorie) |
| `cibJ` | pasti del giorno (JSON: colazione, spuntini, pranzo, cena, fuori pasto; salta = pasti segnati come saltati; cond = pranzo o cena segnati «va bene così» al promemoria del condimento; le voci con alm:1 sono l'alcol della sera scritto dal mattino dopo). Gli spuntini sono facoltativi: conta il totale del giorno |
| `sede` | dove hai dormito: Casa o Fuori |
| `citta` | città, se fuori |
| `dolnotte` | dolore di notte Sì/No (regola 19: medico, non coach) |
| `svelta` | camminata svelta 30′ fatta oggi Sì/No (sera, regola 76); vuoto se non segnata. Diversa da camm, le camminate lente dopo i pasti |
| `cons` | consiglio del giorno e risposta, id:1 fatto, id:0 non oggi (proposta 36) |
| `att` | camminate e corse messe dal coach con l'op attivita (4.19): tipo:minuti fatti, 0 = non oggi, es. corsetta:25 |
| `note` | nota libera |

### `App_Simmetria`

| Colonna | Significato |
| --- | --- |
| `date` | data |
| `w` | settimana |
| `ex` | esercizio del check |
| `q` | domanda |
| `a` | risposta Sì/No/Non verificato |
| `side` | lato che limita |

### `App_Mobilita`

| Colonna | Significato |
| --- | --- |
| `date` | data |
| `w` | settimana |
| `cav_s` | dorsiflessione caviglia sinistra cm |
| `cav_d` | caviglia destra cm |
| `tor_s` | rotazione toracica sinistra ° |
| `tor_d` | rotazione toracica destra ° |
| `spa_s` | mani dietro la schiena, braccio alto sinistro cm (meno = meglio) |
| `spa_d` | braccio alto destro cm |
| `cat` | catena posteriore cm (negativo se non arrivi ai piedi) |
| `note` | nota |

### `App_Piano`

| Colonna | Significato |
| --- | --- |
| `id` | giorno\|esercizio |
| `day` | giorno |
| `ord` | ordine nella seduta |
| `ex` | esercizio |
| `gruppo` | gruppo |
| `serie` | serie previste |
| `lo` | ripetizioni minime del range |
| `hi` | ripetizioni massime |
| `load` | carico suggerito ora (kg) |
| `band` | banda suggerita |
| `uni` | Sì se un lato alla volta |
| `tempo` | Sì se misurato in secondi |
| `tetto` | vuoto dalla 4.8: nessun tetto di carico |
| `attesa` | decisione di non salire |
| `prog` | stato della progressione (scelta, in coda, dischi, attrezzo, fermo) |
| `note` | nota tecnica del piano |
| `agg` | data di aggiornamento |

### `App_Stato`

| Colonna | Significato |
| --- | --- |
| `w` | settimana |
| `dal` | lunedì |
| `al` | domenica |
| `sedute` | sedute fatte |
| `bersaglio` | sedute del bersaglio (4, 2 in picco, meno i riposi): solo per l'aderenza, lo stato della settimana conta i muscoli |
| `previste` | sedute previste dal piano della settimana più quelle fatte fuori dal piano (il bersaglio se non c'è un piano) |
| `settimana` | stato della settimana: piena, tenuta, rotta o aperta (vedi Catena delle settimane) |
| `riposi` | riposi programmati |
| `min` | durata media |
| `en` | energia media |
| `top` | % serie al top del range |
| `ton` | kg sollevati con i pesi (esatti) |
| `ton_bande_stima` | kg stimati con le bande (valore nominale × 0,7) |
| `ton_corpo_stima` | kg stimati a corpo libero (quota del peso; push-up circa 72%) |
| `serie_dure` | serie dure della settimana, somma per gruppo col conteggio frazionario (RIR 4+ vale mezza) |
| `serie_dure_pct` | % di serie chiuse a RIR 0-3 o senza RIR |
| `duro` | lato più duro (conteggio) |
| `rir0` | composti a cedimento / composti con RIR |
| `peso` | peso medio |
| `peso_g` | pendenza g/settimana |
| `kcal` | calorie medie |
| `cibo_stimato` | giornate della settimana con voci di cibo ancora stimate (fuori dalla media delle calorie) |
| `prot` | proteine medie g |
| `carb` | carboidrati medi g |
| `grassi` | grassi medi g |
| `hrv` | HRV mediana |
| `rhr` | FC a riposo mediana |
| `sonno` | sonno medio in ore.minuti |
| `sonno_fuori` | sonno medio nelle notti fuori, in ore.minuti |
| `rec_bassi` | giorni con recupero basso |
| `prog` | progressione scelta |
| `stato_oggi` | stato di oggi (via libera, avanti con giudizio, giornata da gestire) con i segnali, e le proposte dell'app degli ultimi 14 giorni con la decisione presa |
| `benessere` | indice di benessere 0-100 della settimana (media di sei aree lette dai KPI) |
| `fabbisogno` | dispendio stimato in kcal (dai dati come forbice, o dalla formula) e target attuale |
| `diagnosi` | titoli della diagnosi automatica |
| `prot_gkg` | proteine g/kg |
| `vita_altezza` | rapporto vita/altezza |
| `dolore_mattina` | dolore al mattino, media dei massimi giornalieri 0-10 |
| `dolore_seduta_max` | dolore in seduta, massimo 0-10 |
| `dolore_zone` | zone di dolore della settimana con il numero di rilevazioni (es. lombare×3) |
| `serie_gruppo` | serie per gruppo, conteggio frazionario |
| `picco` | Sì se settimana di picco |
| `piano_prog` | piano della settimana: giorno, seduta, luogo e stato (fatta, oggi, futura, saltata) |
| `fuori` | giorni fuori casa della settimana successiva, con o senza bande (dalla chiusura) |
| `occupati` | giorni senza tempo della settimana successiva (dalla chiusura) |
| `kpi_fuori` | KPI in attenzione o fuori (chiavi App_KPI) |
| `bene` | chiusura: cosa è andato bene |
| `cambia` | chiusura: una cosa da cambiare |
| `piano_sett` | giorni decisi per la settimana dopo |
| `agg` | data |

### `App_KPI`

| Colonna | Significato |
| --- | --- |
| `k` | chiave stabile del KPI |
| `area` | area |
| `nome` | nome |
| `unita` | unità |
| `frequenza` | quando si aggiorna |
| `come` | formula |
| `bersaglio` | bersaglio |
| `fonte` | fonte del bersaglio |
| `link` | link alla fonte |
| `valore` | valore attuale |
| `testo` | valore leggibile |
| `stato` | ok, attenzione, fuori, dati insufficienti |
| `agg` | data |

### `App_Config`

| Colonna | Significato |
| --- | --- |
| `k` | gruppo (e #parte se spezzato) |
| `gruppo` | patches, impostazioni, chiusure, coach, prodotti, settimane (piano e disponibilità), proposte, ricette, alimenti, revisione (risposte alle proposte della seduta preparata e camminate fatte, 4.19) |
| `parte` | numero del pezzo |
| `parti` | pezzi totali |
| `ts` | orologio della modifica (ms): vince il più recente |
| `v` | contenuto JSON (o un suo pezzo) |

### `App_Coach`

| Colonna | Significato |
| --- | --- |
| `n` | numero della riga del briefing (1, 2, 3…): l'ordine di lettura |
| `sezione` | titolo del blocco a cui appartiene la riga (la prima riga dopo una riga vuota) |
| `testo` | la riga del briefing, uguale a quella copiata con «Copia il briefing per il coach» |
| `agg` | quando l'app ha generato il briefing (data, ora) e con quale versione |

## Operazioni di patch per il coach

Una patch è un JSON `{"nota":"…","ops":[…]}` che si incolla in Coach (o arriva con la proposta della domenica). L'app mostra l'anteprima e segnala le voci che non trovano il loro esercizio. Ogni patch si annulla dallo storico.

| Operazione | Esempio | Effetto |
| --- | --- | --- |
| `set` | `{"op":"set","d":"A","n":"Plank","lo":45,"hi":75}` | cambia serie (s), range (lo, hi), carico di partenza (L), banda (b), nota (tip), attesa (hold) |
| `add` | `{"op":"add","d":"B","after":"Box Squat","ex":{"n":"Glute bridge","s":2,"lo":12,"hi":15}}` | aggiunge un esercizio a un giorno. Se l'esercizio è nuovo, prima definiscilo con `esercizio` |
| `esercizio` | `{"op":"esercizio","n":"Push-up con pausa in basso","come":"Push-up","g":"Petto","t":"compl","p":"Come il push-up, fermo 2 secondi a 3 cm da terra","f":"Petto e tricipiti","e":"Il bacino cede nella pausa","c":"Stringi i glutei prima di scendere"}` | definisce un esercizio nuovo o una variante: `come` = esercizio che ha già la figura giusta da mostrare (stesso movimento); `g` gruppo (Petto, Dorso, Spalle, Tricipiti, Core, Gambe, Bicipiti); `t` tipo (comp, compl, iso, core; facoltativi `uni`, `band`, `sec`); `p` posizione e movimento, `f` devi sentire, `e` stai sbagliando se, `c` correzione (quelli che mancano si prendono da `come`). Se nessuna figura va bene, ometti `come`: l'app mostra il testo e l'esercizio compare nel briefing tra quelli senza figura propria. Con lo stesso nome di un esercizio esistente ne aggiorna la scheda; la figura propria resta |
| `del` | `{"op":"del","d":"C","n":"Pullover manubrio"}` | toglie un esercizio da un giorno |
| `sostituisci` | `{"op":"sostituisci","d":"A","n":"Rematore manubri","con":"Trazioni negative"}` | mette un esercizio al posto di un altro, nello stesso punto: eredita serie e range se `con` è solo un nome; `con` può essere un oggetto come in `add` per cambiarli. Il carico del vecchio non passa al nuovo |
| `ordine` | `{"op":"ordine","d":"A","v":["Trazioni negative","Floor Press manubri"]}` | nuovo ordine della seduta: gli esercizi elencati in testa, nell'ordine dato; gli altri dopo, come erano |
| `seduta` | `{"op":"seduta","d":"F","name":"Trazioni e dip","min":40,"ex":[{"n":"Trazioni negative"},{"n":"Dip negativi","s":4},{"n":"Goblet squat","lo":10,"hi":12}]}` | crea una seduta nuova (una lettera libera: F, G...) o riscrive una esistente. Serie e range che mancano vengono dalla libreria. Conta nella settimana come A-D; con `"extra":true` è facoltativa e non conta. Senza `ex` cambia solo nome, durata e sede |
| `togliseduta` | `{"op":"togliseduta","d":"D"}` | toglie una seduta dal piano: non entra più nella settimana, ma resta per lo storico. `rimettiseduta` la rimette |
| `regole` | `{"op":"regole","stallo":3,"bloccoMin":4,"bloccoMax":6,"maxCambi":2,"maxSerie":3,"coppie":1.5,"freq":2,"prio":["Petto","Core"],"ordine":1,"tgt":{"Core":[8,14]}}` | cambia le regole con cui l'app prepara la seduta (4.19): sedute senza progressi per lo stallo, durata del blocco in settimane, esercizi cambiati e serie aggiunte al massimo per seduta, rapporto massimo fra i due lati di una coppia, gruppi in priorità (vanno anche per primi nella loro fascia), range di serie a settimana per gruppo; `ordine` 1 = l'app propone l'ordine multiarticolari → complementari → isolamenti → core (4.21), 0 = vale solo l'ordine del coach. Basta scrivere quelle che cambiano; annullata la patch tornano di fabbrica |
| `riscaldamento` | `{"op":"riscaldamento","d":"B","v":[{"n":"Cyclette","d":"agile, si parla","sec":180},{"n":"Attivazione del giorno"}]}` | riscaldamento scritto dal coach per una seduta (`d`) o per tutte (senza `d`). «Attivazione del giorno» senza un testo suo prende quella per lo schema del primo multiarticolare della seduta (5.0.1). `{"op":"riscaldamento","d":"B","base":true}` torna a quello di base. Dalla 5.0 si aggiungono sempre due serie di avvicinamento; `"avvicinamento": false` in cima alla patch le toglie senza toccare il resto (`{"op":"riscaldamento","d":"B","avvicinamento":false}`, o insieme a `base` o a `v`), `true` le rimette; un `base` da solo torna a tutto di fabbrica, avvicinamento compreso |
| `attivita` | `{"op":"attivita","tipo":"camminata svelta","giorni":["mar","gio","sab"],"min":30,"nota":"dopo cena"}` | camminata, camminata svelta, corsetta, bici o mobilità negli altri giorni: in Oggi c'è la card con Fatta e Non oggi, e il briefing conta quante ne fai. `giorni: []` la toglie |
| `dischi` | `{"op":"dischi","d":"A","v":"20 › 20 › 14"}` | sequenza dei dischi da preparare |
| `nota` | `{"op":"nota","d":"A","t":"Aggiungi 2 serie di Box Squat","n":"Box Squat"}` | promemoria che ricompare a ogni seduta finché non è fatto |
| `cibo` | `{"op":"cibo","cat":"pia","n":"Poke salmone","d":"ciotola","p":32,"c":70,"g":18}` | nuovo alimento nel catalogo |
| `ricetta` | `{"op":"ricetta","n":"Pranzo ufficio","m":"pra","v":[["Pollo",1],["Riso",1]]}` | nuova ricetta |
| `stima` | `{"op":"stima","n":"pizza con gli amici","p":20,"c":60,"g":12}` | converte una voce scritta a parole nei grammi veri |
| `kcal` | `{"op":"kcal","off":150}` | sposta il target calorico (tutto sui carboidrati) |
| `target` | `{"op":"target","peso":[150,250]}` | sposta il corridoio della pendenza del peso (g/settimana) |
| `settimana` | `{"op":"settimana","w":41,"nota":"Martedì in trasferta","giorni":{"lun":"casa 60","mar":"fuori 30","mer":"no","gio":"fuori0 60"},"sedute":[{"g":"lun","d":"A","l":"casa","ora":"07:30","t":60},{"g":"mar","d":"B","l":"bande","ora":"18:30","t":30}]}` | piano di massima della settimana w: g = lun..dom (oppure data gg/mm/aaaa), d = giorno del piano (A B C D, E1 E2 in picco), l = casa (pesi), bande o corpo, ora e t (30, 60, 90 minuti) facoltativi. giorni (facoltativo): luogo e minuti di ogni giorno (casa, fuori = con le bande, fuori0 = senza niente, no). Le sedute restano dove le mette il coach; l'app ne adatta gli esercizi al tempo e al bilancio dei gruppi |

Giorni validi: A, B, C, D, T1, T2, E1, E2, J, 2A, 2B, 3A, 3B, 3C.
