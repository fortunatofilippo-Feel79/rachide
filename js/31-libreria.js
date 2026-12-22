/* ============================================================
   LIBRERIA — esercizi in piu', con la scheda completa
   Solo l'attrezzatura di casa (decisione di Filippo del 04/12/2026):
   manubri con i dischi da 1, 2 e 5 kg, le bande, la torre per trazioni
   e dip (power tower JOROTO) e il corpo libero. Niente macchine da
   palestra, niente panca.
   Ogni esercizio ha la stessa scheda di quelli del piano (24-tecnica.js):
   come ti metti, come ti muovi, cosa devi sentire, quando sbagli, e le
   zone in cui non devi sentire fastidio. Niente figura: la scheda e' il
   testo (decisione del 04/12/2026, le animazioni restano solo dove ci sono).
   Formato di LIB: eq attrezzo · g gruppo (i 7 del catalogo, cosi' i KPI
   di volume non cambiano) · t tipo · pat schema di movimento · liv 1-3 ·
   rx [serie, da, a] · av avvisi · no zone · p, f note del coach · corpo,
   mov, m, m2, err come in TEC · da variante di.
   Fonti della tecnica: ExRx (exrx.net/Lists/Directory), NASM (band assisted
   pull-up), Marines Pull-up Training Guide (negative e assistite), Haroy
   2019 BJSM 53:150 (Copenhagen), van der Horst 2015 AJSM 43:1316 (Nordic).
   ============================================================ */
var LIB_EQ=[["manubri","Manubri"],["bande","Bande"],["torre","Torre"],["corpo","Corpo libero"]];
var LIB_PAT={spo:"Spinta orizzontale", spv:"Spinta in alto", dip:"Dip, spinta in basso", tio:"Tirata orizzontale", tiv:"Tirata verticale",
  squat:"Squat", hinge:"Cerniera d'anca", aff:"Affondi e un lato", ponte:"Glutei", braccia:"Braccia", spalle:"Spalle e scapole",
  core:"Core", carry:"Trasporti e presa", polp:"Polpacci e caviglie", mob:"Mobilità e respiro"};
var LIB_AV={
  rifl:"Comprime l'addome o porta il busto in basso: fallo lontano dai pasti, almeno 2-3 ore, se hai bruciore.",
  lomb:"Carica la zona lombare: schiena neutra e ampiezza piccola; ferma la serie se la senti nella lombare.",
  spalla:"Spalla molto carica in fondo al movimento: scendi solo fin dove non senti nulla, ferma la serie al primo fastidio alla spalla sinistra.",
  torre:"Prima serie: controlla che la torre sia ferma e non oscilli. Nessuno strappo, nessun salto sulla sbarra."
};
var LIB_FONTI=[
  ["ExRx, catalogo degli esercizi", "https://exrx.net/Lists/Directory"],
  ["NASM, Band Assisted Pull-Up", "https://www.nasm.org/resource-center/exercise-library/band-assisted-pull-up"],
  ["Marines, Pull-up Training Guide (negative e assistite)", "https://www.marines.mil/Portals/1/Docs/PullupTrainingGuide.pdf"],
  ["Harøy 2019, Copenhagen adduction, BJSM 53:150", "https://bjsm.bmj.com/content/53/3/150"],
  ["van der Horst 2015, Nordic hamstring, AJSM 43:1316", "https://pubmed.ncbi.nlm.nih.gov/25794868/"]
];
var SPALLE=["spalla_sx","spalla_dx"], POLSI=["polso_sx","polso_dx"], GOMITI=["gomito_sx","gomito_dx"], GINOCCHIA=["ginocchio_sx","ginocchio_dx"];

var LIB={
/* ---------- torre: trazioni ---------- */
"Trazioni alla sbarra":{eq:"torre", g:"Dorso", t:"comp", pat:"tiv", liv:3, rx:[3,3,8], av:["torre","spalla"], no:SPALLE.concat(GOMITI),
 p:"Presa prona poco più larga delle spalle. Parti appeso a braccia distese, scapole già basse. Tira portando i gomiti verso i fianchi finché il mento supera la sbarra, poi scendi in 2-3 secondi fino alle braccia distese. Niente slancio con le gambe.",
 f:"Gran dorsale sotto le ascelle e fra le scapole; i bicipiti aiutano ma non devono finire prima della schiena.",
 corpo:[["Mani","Presa prona, palmi in avanti, poco più larghe delle spalle; pollice intorno alla sbarra."],["Spalle","Prima di tirare abbassale, lontane dalle orecchie: il petto si alza appena."],["Busto","Leggermente inclinato indietro, costole basse, addome attivo."],["Gambe","Tese e unite, o ginocchia piegate e caviglie incrociate: ferme, senza dondolare."],["Testa","Sguardo alla sbarra, collo lungo: non allungare il mento."]],
 mov:[["Tirata","1-2 s","espira","Porta i gomiti giù verso le tasche finché il mento passa sopra la sbarra."],["In alto","1 s","","Petto verso la sbarra, scapole strette."],["Discesa","2-3 s","inspira","Scendi controllato fino alle braccia distese, senza mollare le spalle."]],
 m:["dorsali","scapole"], m2:["bicipiti","avambracci","spalle_post","addome"],
 err:[["Dondoli o dai il colpo di gambe","Fermati appeso un secondo prima di ogni ripetizione: se non riesci a salire senza slancio, passa alle negative o alla banda."],["Fai mezze ripetizioni in basso","Torna ogni volta alle braccia distese: le ripetizioni corte non contano."],["Le spalle salgono verso le orecchie in partenza","Prima abbassa le scapole, poi piega i gomiti."],["Fastidio davanti alla spalla sinistra","Stringi un po' la presa o passa al chin-up; se resta, ferma la serie e segna il dolore."]]},
"Chin-up (presa supina)":{da:"Trazioni alla sbarra", eq:"torre", g:"Dorso", t:"comp", pat:"tiv", liv:3, rx:[3,3,8], av:["torre"], no:SPALLE.concat(GOMITI),
 nota:"Palmi verso di te, presa larga come le spalle: i bicipiti lavorano di più ed è di solito la trazione più facile.",
 p:"Come la trazione, ma con i palmi verso di te e le mani alla larghezza delle spalle. Gomiti verso i fianchi, mento sopra la sbarra, discesa in 2-3 secondi.",
 f:"Gran dorsale e bicipiti insieme.",
 corpo:[["Mani","Presa supina, palmi verso di te, larghe come le spalle."]], m:["dorsali","bicipiti"], m2:["scapole","avambracci"],
 err:[["Senti tirare all'interno del gomito","Allarga di qualche centimetro la presa e non bloccare di scatto le braccia in basso."]]},
"Trazioni con banda":{da:"Trazioni alla sbarra", eq:"torre", g:"Dorso", t:"compl", pat:"tiv", liv:2, band:true, aiuta:true, rx:[3,5,10], av:["torre"], no:SPALLE.concat(GOMITI),
 nota:"La banda agganciata o annodata alla sbarra e sotto un ginocchio (o un piede) toglie peso in basso, dove la trazione è più dura. Usa la banda più leggera che ti lascia ripetizioni complete; quando arrivi in alto al range, passa a quella più leggera.",
 p:"Aggancia la banda alla sbarra (o annodala con un cappio), infila un ginocchio o un piede nell'anello, poi prendi la sbarra. Trazione completa, discesa lenta: la banda aiuta, il movimento resta lo stesso.",
 f:"Gran dorsale sotto le ascelle, come nella trazione libera.",
 corpo:[["Banda","Agganciata o annodata al centro della sbarra; dentro l'anello un ginocchio piegato o la pianta di un piede."],["Gambe","Ferme: la banda non deve farti oscillare in avanti."]],
 err:[["La banda ti spara in alto e in basso lasci andare","Scendi in 3 secondi: la banda non deve fare il lavoro della discesa."],["Il piede scivola dall'anello","Meglio il ginocchio: entra e esci dall'anello con calma, una mano sempre sulla sbarra."]]},
"Trazioni negative":{da:"Trazioni alla sbarra", eq:"torre", g:"Dorso", t:"compl", pat:"tiv", liv:2, rx:[3,3,6], av:["torre"], no:SPALLE.concat(GOMITI),
 nota:"Parti già in alto (salendo da una sedia o dal gradino della torre) e fai solo la discesa, lenta. È il modo più diretto per arrivare alla prima trazione.",
 p:"Sali in alto con l'aiuto di una sedia stabile: mento sopra la sbarra, gomiti piegati. Togli i piedi e scendi in 4-5 secondi fino alle braccia distese. Rimetti i piedi e risali.",
 f:"Gran dorsale che frena tutta la discesa.",
 corpo:[["Partenza","Mento sopra la sbarra, piedi su una sedia stabile o sul gradino della torre."]],
 mov:[["Tieni in alto","1-2 s","respira","Mento sopra la sbarra, scapole strette."],["Discesa","4-5 s","espira piano","Scendi contando, gomiti verso i fianchi, fino alle braccia distese."],["Risali","","inspira","Con i piedi, non con le braccia: la fase che conta è la discesa."]],
 err:[["A metà discesa cadi di colpo","Fai meno ripetizioni: 3 discese da 5 secondi valgono più di 6 cadute."],["Salti per arrivare in alto","Usa la sedia: il salto fa strappare le spalle sulla sbarra."]]},
"Scapular pull-up":{eq:"torre", g:"Dorso", t:"iso", pat:"spalle", liv:1, rx:[3,8,12], av:["torre"], no:SPALLE.concat(["collo"]),
 p:"Appeso alla sbarra a braccia distese. Senza piegare i gomiti, abbassa le scapole e il corpo sale di pochi centimetri; poi lascia risalire le spalle con controllo. È la prima parte di ogni trazione.",
 f:"Fra le scapole e sotto le ascelle, in basso: un movimento piccolo ma netto.",
 corpo:[["Mani","Presa prona come nella trazione."],["Braccia","Distese per tutto l'esercizio: i gomiti non si piegano."],["Spalle","Partono alte, verso le orecchie, e scendono."],["Gambe","Ferme, piedi uniti."]],
 mov:[["Abbassa","1 s","espira","Spingi le spalle lontano dalle orecchie: il corpo sale di 3-5 cm."],["Tieni","1-2 s","","Scapole basse, petto un po' in alto."],["Rilascia","2 s","inspira","Torna con controllo alle spalle alte, senza appenderti di colpo."]],
 m:["scapole","dorsali"], m2:["avambracci"],
 err:[["Pieghi i gomiti","Pensa a spingere le spalle in basso, non a tirare: le braccia restano corde."],["Rilasci di colpo in basso","Il ritorno è lento: è lì che proteggi la spalla."]]},
"Dead hang (appeso alla sbarra)":{eq:"torre", g:"Dorso", t:"core", pat:"carry", liv:1, sec:true, rx:[3,20,45], av:["torre"], no:SPALLE,
 p:"Appeso alla sbarra a braccia distese, presa salda, spalle appena attive (non del tutto mollate). Respira con calma. Allena la presa e allunga la colonna: utile anche come pausa tra le serie di trazioni.",
 f:"Avambracci e mani; un allungamento leggero sotto le ascelle.",
 corpo:[["Mani","Presa prona a larghezza spalle, pollice intorno alla sbarra."],["Spalle","Non del tutto appese: un filo di attivazione, lontane dalle orecchie."],["Busto","Lungo, costole basse."],["Gambe","Rilassate e ferme, piedi vicino al gradino per scendere subito."]],
 mov:[["Appenditi","","","Togli i piedi con calma dal gradino."],["Tieni","20-45 s","respira lento","Fermo, senza oscillare."],["Scendi","","","Rimetti i piedi prima di lasciare la sbarra."]],
 m:["avambracci"], m2:["dorsali","scapole"],
 err:[["Le spalle si schiacciano contro le orecchie e senti il collo","Attiva appena le scapole verso il basso."],["Lasci la sbarra all'improvviso","Scendi sempre coi piedi: arrivare a terra di colpo carica ginocchia e caviglie."]]},
/* ---------- torre: dip e addome ---------- */
"Dip alle parallele":{eq:"torre", g:"Tricipiti", t:"comp", pat:"dip", liv:3, rx:[3,5,10], av:["torre","spalla"], no:SPALLE.concat(GOMITI,POLSI,["costole"]),
 p:"Mani sulle maniglie dei dip, braccia distese, spalle basse. Scendi piegando i gomiti all'indietro, busto appena inclinato in avanti, fino a che la parte alta del braccio è circa parallela a terra e non oltre. Spingi fino alle braccia distese.",
 f:"Tricipiti e parte bassa del petto; davanti alla spalla solo un lavoro leggero.",
 corpo:[["Mani","Sulle maniglie, polsi dritti sopra le mani."],["Braccia","In partenza distese, gomiti non bloccati di scatto."],["Spalle","Basse e indietro: non salgono verso le orecchie quando scendi."],["Busto","Inclinato in avanti di poco; più dritto = più tricipiti."],["Gambe","Ginocchia piegate e caviglie incrociate, ferme."]],
 mov:[["Discesa","2-3 s","inspira","Gomiti indietro, non aperti di lato, fino al braccio parallelo a terra."],["In basso","un attimo","","Senza rimbalzare."],["Spinta","1-2 s","espira","Spingi le maniglie verso il basso fino alle braccia distese."]],
 m:["tricipiti","petto"], m2:["spalle_ant"],
 err:[["Scendi troppo e senti tirare davanti alla spalla","Fermati con il braccio parallelo a terra: oltre non serve e la spalla paga."],["Le spalle salgono verso le orecchie","Spingi le maniglie verso il basso prima di scendere, petto in fuori."],["I gomiti si aprono di lato","Portali indietro, paralleli al busto."],["Dondoli con le gambe","Incrocia le caviglie e tieni l'addome attivo."]]},
"Dip negativi":{da:"Dip alle parallele", eq:"torre", g:"Tricipiti", t:"compl", pat:"dip", liv:2, rx:[3,3,6], av:["torre","spalla"], no:SPALLE.concat(GOMITI,POLSI),
 nota:"Parti in alto a braccia distese (salendo dal gradino) e fai solo la discesa, in 4 secondi. Poi rimetti i piedi e risali.",
 p:"Sali sulle maniglie dal gradino, braccia distese. Scendi in 4 secondi fino al braccio parallelo a terra, poi appoggia i piedi e torna su con le gambe.",
 f:"Tricipiti e petto che frenano la discesa.",
 corpo:[["Partenza","In alto a braccia distese, piedi appena staccati dal gradino."]],
 mov:[["Discesa","4 s","espira piano","Gomiti indietro, spalle basse, fino al braccio parallelo a terra."],["Risali","","inspira","Con i piedi sul gradino, non con le braccia."]],
 err:[["In fondo cadi di colpo","Fermati prima: la discesa deve essere uguale dall'inizio alla fine."]]},
"Dip con banda":{da:"Dip alle parallele", eq:"torre", g:"Tricipiti", t:"compl", pat:"dip", liv:2, band:true, aiuta:true, rx:[3,6,10], av:["torre","spalla"], no:SPALLE.concat(GOMITI,POLSI),
 nota:"Una banda tesa tra le due maniglie, sotto le ginocchia: ti spinge su nel punto più difficile. Banda più leggera quando arrivi in alto al range.",
 p:"Banda tesa tra le due maniglie dei dip, ginocchia appoggiate sulla banda. Dip completo e controllato: la banda aiuta in basso.",
 f:"Tricipiti e parte bassa del petto.",
 corpo:[["Banda","Agganciata alle due maniglie, tesa; ci appoggi le ginocchia piegate."]],
 err:[["La banda ti fa rimbalzare in basso","Rallenta la discesa a 3 secondi e fermati un attimo prima di spingere."]]},
"Tenuta alle parallele":{eq:"torre", g:"Tricipiti", t:"core", pat:"dip", liv:1, sec:true, rx:[3,15,30], av:["torre"], no:SPALLE.concat(POLSI),
 p:"Sulle maniglie dei dip a braccia distese, spalle basse e lontane dalle orecchie, corpo fermo. È il primo passo verso i dip: si tiene finché le spalle restano basse.",
 f:"Tricipiti, la parte bassa del petto e fra le scapole che tengono basse le spalle.",
 corpo:[["Mani","Sulle maniglie, polsi dritti."],["Braccia","Distese ma non bloccate di scatto."],["Spalle","Spinte verso il basso: il collo resta lungo."],["Gambe","Ginocchia piegate, caviglie incrociate."]],
 mov:[["Sali","","","Dal gradino, con calma."],["Tieni","15-30 s","respira","Fermo, spalle basse."],["Scendi","","","Rimetti i piedi sul gradino prima di lasciare."]],
 m:["tricipiti","scapole"], m2:["petto","addome"],
 err:[["Le spalle salgono e il collo sparisce","Spingi le maniglie verso il basso; se non tieni, la serie finisce lì."],["Blocchi i gomiti all'indietro","Tienili morbidi, appena sbloccati."]]},
"Scapular dip":{eq:"torre", g:"Dorso", t:"iso", pat:"spalle", liv:1, rx:[3,8,12], av:["torre"], no:SPALLE.concat(["collo"]),
 p:"Sulle maniglie a braccia distese. Senza piegare i gomiti, lascia salire le spalle verso le orecchie di pochi centimetri, poi spingile giù: il corpo sale. Insegna a tenere le spalle basse nei dip.",
 f:"In basso fra le scapole e sotto le ascelle.",
 corpo:[["Braccia","Distese per tutto l'esercizio."],["Spalle","Si muovono solo loro: su e giù."],["Busto","Dritto, gambe ferme."]],
 mov:[["Scendi","2 s","inspira","Le spalle salgono verso le orecchie, poco."],["Spingi","1 s","espira","Spingi le spalle in basso: il corpo sale."]],
 m:["scapole","dorsali"], m2:["petto"],
 err:[["Pieghi i gomiti","Le braccia restano dritte: si muovono solo le scapole."],["Scendi troppo e senti il collo","Ampiezza piccola: 3-4 centimetri bastano."]]},
"Knee raise alla torre":{eq:"torre", g:"Core", t:"core", pat:"core", liv:2, rx:[3,8,15], av:["torre","rifl"], no:["lombare","anca_sx","anca_dx"],
 p:"Nella stazione per gli addominali della torre: avambracci sui cuscinetti, schiena contro lo schienale. Porta le ginocchia verso il petto arrotondando appena il bacino, poi scendi lento senza far dondolare le gambe.",
 f:"Addome basso, sotto l'ombelico; davanti alle anche un lavoro di supporto.",
 corpo:[["Avambracci","Sui cuscinetti, mani sulle maniglie."],["Spalle","Basse, non incassate fra i cuscinetti."],["Schiena","Appoggiata allo schienale per tutto l'esercizio."],["Gambe","Distese o un po' piegate, piedi uniti."]],
 mov:[["Sali","1-2 s","espira","Ginocchia al petto: alla fine il bacino si arrotola di poco verso l'alto."],["Scendi","2-3 s","inspira","Lento fino alle gambe sotto di te, senza oscillare."]],
 m:["addome"], m2:["flessori","obliqui"],
 err:[["Le gambe dondolano e risali di slancio","Fermati un attimo in basso prima di ogni ripetizione."],["Senti la lombare","Tieni la schiena incollata allo schienale e sali meno."],["Bruciore o acidità durante la serie","Ferma: lontano dai pasti va meglio, oppure sostituiscilo col dead bug."]]},
"Leg raise appeso":{da:"Knee raise alla torre", eq:"torre", g:"Core", t:"core", pat:"core", liv:3, rx:[3,6,12], av:["torre","rifl"], no:["lombare","anca_sx","anca_dx"].concat(SPALLE),
 nota:"Appeso alla sbarra invece che sui cuscinetti: più duro, perché anche la presa e le spalle devono tenere fermo il corpo. Prima a ginocchia piegate, poi a gambe tese.",
 p:"Appeso alla sbarra, spalle appena attive. Porta le ginocchia al petto (o le gambe tese all'altezza delle anche) senza slancio, poi scendi lento.",
 f:"Addome basso; avambracci e dorsali che ti tengono fermo.",
 corpo:[["Mani","Presa prona sulla sbarra, larghezza spalle."],["Spalle","Attive, non appese del tutto."],["Schiena","Senza appoggio: è l'addome che evita l'oscillazione."]],
 err:[["Oscilli avanti e indietro","Fermati appeso 2 secondi prima di ripartire; se non basta, torna alla stazione con i cuscinetti."]]},
"Rematore inverso alla torre":{eq:"torre", g:"Dorso", t:"compl", pat:"tio", liv:2, rx:[3,8,12], av:["torre"], no:SPALLE.concat(["lombare"]),
 p:"Sotto le maniglie dei dip (o la sbarra bassa, se la torre la permette), presa sulle maniglie, corpo in linea dai talloni alle spalle. Tira il petto verso le mani con i gomiti a 45°, poi scendi lento. Più i piedi sono avanti, più è duro.",
 f:"Fra le scapole e il gran dorsale.",
 corpo:[["Mani","Sulle maniglie, presa neutra, polsi dritti."],["Corpo","Una tavola dai talloni alle spalle: glutei e addome stretti."],["Piedi","Talloni a terra; vicini = più facile, avanti = più duro."],["Testa","In linea con il corpo, sguardo verso l'alto."]],
 mov:[["Tirata","1-2 s","espira","Il petto va verso le maniglie, gomiti a 45° dal busto."],["In alto","1 s","","Stringi le scapole."],["Discesa","2 s","inspira","Fino alle braccia distese, corpo sempre in linea."]],
 m:["scapole","dorsali"], m2:["bicipiti","spalle_post","addome"],
 err:[["Il bacino cede verso terra","Stringi i glutei, o avvicina i piedi per renderlo più facile."],["La torre si muove o si inclina","Ferma subito: piedi più vicini, oppure fai il rematore con la banda."],["Tiri con il collo verso le mani","Il petto arriva alle maniglie, la testa resta in linea."]]},
"Pushdown con banda alla torre":{eq:"bande", g:"Tricipiti", t:"iso", pat:"braccia", liv:1, band:true, rx:[3,12,20], no:GOMITI.concat(SPALLE),
 p:"Banda agganciata in alto alla sbarra della torre. In piedi davanti, gomiti attaccati ai fianchi: distendi le braccia verso il basso, tieni un attimo, risali lento fino all'angolo retto.",
 f:"Tricipiti, dietro il braccio.",
 corpo:[["Banda","Agganciata alla sbarra alta, al centro."],["Piedi","Larghi come le anche, un passo indietro dalla torre."],["Gomiti","Attaccati ai fianchi: sono il perno e non si muovono."],["Busto","Appena inclinato avanti, costole basse."]],
 mov:[["Distendi","1 s","espira","Le mani scendono fino alle braccia tese."],["Tieni","1 s","","Stringi il tricipite."],["Risali","2 s","inspira","Fino ai gomiti a 90°, non oltre."]],
 m:["tricipiti"], m2:["avambracci"],
 err:[["I gomiti vanno avanti e indietro","Incollali ai fianchi: se non ci riesci, banda più leggera."],["Ti pieghi in avanti per spingere","Busto fermo, il lavoro è solo dei tricipiti."]]},

/* ---------- manubri, senza panca ---------- */
"Goblet squat":{eq:"manubri", g:"Gambe", t:"comp", pat:"squat", liv:1, step:2, rx:[3,8,12], no:GINOCCHIA.concat(["lombare"]),
 p:"Un manubrio tenuto in verticale contro lo sterno, con le due mani sotto il disco. Piedi poco più larghi delle anche, punte un po' in fuori. Scendi fra le gambe col busto dritto fino a dove la schiena resta neutra, poi spingi coi piedi.",
 f:"Cosce davanti e glutei; addome che tiene il busto dritto.",
 corpo:[["Piedi","Poco più larghi delle anche, punte un po' in fuori, peso su tutta la pianta."],["Ginocchia","Seguono la direzione delle punte: non cadono in dentro."],["Manubrio","In verticale contro lo sterno, gomiti verso il basso."],["Busto","Dritto, petto alto: il manubrio fa da contrappeso."],["Testa","Sguardo avanti."]],
 mov:[["Discesa","2-3 s","inspira","Scendi fra le gambe, ginocchia in fuori, fino a dove la schiena resta neutra."],["In basso","un attimo","","Senza rimbalzare."],["Salita","1-2 s","espira","Spingi coi piedi, petto alto."]],
 m:["quadricipiti","glutei"], m2:["addome","femorali"],
 err:[["Le ginocchia cadono verso l'interno","Spingile in fuori, sopra le punte dei piedi."],["I talloni si staccano","Allarga di poco i piedi e siediti più indietro."],["La schiena si arrotonda in fondo","Scendi meno: la profondità è quella con la schiena neutra."]]},
"Squat con manubri":{da:"Goblet squat", eq:"manubri", g:"Gambe", t:"comp", pat:"squat", liv:2, step:2, tot:true, rx:[3,8,12], no:GINOCCHIA.concat(["lombare"]),
 nota:"Due manubri lungo i fianchi invece di uno al petto: si carica di più, ma il busto deve restare dritto senza il contrappeso davanti. Il carico è la somma dei due manubri.",
 p:"Un manubrio per mano, braccia lungo i fianchi. Squat come il goblet: piedi poco più larghi delle anche, ginocchia sopra le punte, schiena neutra.",
 f:"Cosce davanti e glutei; trapezi e avambracci che tengono i manubri.",
 corpo:[["Manubri","Uno per mano lungo i fianchi, braccia distese e ferme."]],
 err:[["I manubri ti tirano il busto in avanti","Petto alto e scendi un po' meno, o torna al goblet."]]},
"Stacco sumo con manubrio":{eq:"manubri", g:"Gambe", t:"comp", pat:"hinge", liv:2, step:2, rx:[3,8,12], av:["lomb"], no:["lombare"].concat(GINOCCHIA,["anca_sx","anca_dx"]),
 p:"Piedi larghi, punte in fuori, un manubrio tenuto in verticale con le due mani fra le gambe. Spingi il bacino indietro e piega le ginocchia in fuori, schiena dritta, fino a sfiorare terra col manubrio; poi risali spingendo coi piedi e chiudendo i glutei.",
 f:"Glutei, interno coscia e dietro della coscia.",
 corpo:[["Piedi","Larghi, una volta e mezza le spalle, punte in fuori di 30-45°."],["Ginocchia","In fuori, sopra le punte."],["Bacino","Va indietro e in basso insieme."],["Schiena","Dritta dal sacro alla nuca, petto aperto."],["Braccia","Distese, il manubrio pende fra le gambe."]],
 mov:[["Discesa","2-3 s","inspira","Bacino indietro, ginocchia in fuori, fino a sfiorare terra."],["Salita","1-2 s","espira","Spingi coi piedi e porta il bacino avanti, glutei stretti."],["In alto","1 s","","In piedi dritto, senza inarcare la schiena."]],
 m:["glutei","femorali"], m2:["quadricipiti","lombari","avambracci"],
 err:[["La schiena si arrotonda per arrivare a terra","Fermati più in alto: conta la schiena dritta, non la profondità."],["In alto inarchi la lombare","Finisci con i glutei stretti, costole basse."],["Le ginocchia si chiudono","Spingile in fuori come nello squat."]]},
"Affondi in avanti manubri":{eq:"manubri", g:"Gambe", t:"compl", pat:"aff", liv:2, step:2, uni:true, rx:[3,8,12], no:GINOCCHIA.concat(["anca_sx","anca_dx"]),
 p:"Un manubrio per mano. Fai un passo lungo in avanti e scendi finché il ginocchio dietro sfiora terra, busto dritto; poi spingi col tallone davanti e torna in piedi. Un lato alla volta o alternati.",
 f:"Glutei e coscia davanti della gamba avanti.",
 corpo:[["Piedi","In partenza larghi come le anche: il passo resta su due binari, non su una linea."],["Ginocchio davanti","Sopra il piede, può superare un po' la punta; non cade in dentro."],["Busto","Dritto, appena inclinato avanti."],["Manubri","Lungo i fianchi, braccia ferme."]],
 mov:[["Passo e discesa","2 s","inspira","Passo avanti, scendi in verticale fino al ginocchio dietro a un dito da terra."],["Ritorno","1-2 s","espira","Spingi col tallone davanti e torna ai piedi uniti."]],
 m:["quadricipiti","glutei"], m2:["femorali","polpacci","addome"],
 err:[["Il ginocchio davanti cade verso l'interno","Spingilo in fuori, sopra il secondo dito del piede."],["Perdi l'equilibrio","Passo su due binari e più corto; all'inizio senza manubri."],["Il ginocchio dietro sbatte a terra","Scendi lento e fermati a un dito."]]},
"Step-up manubri":{eq:"manubri", g:"Gambe", t:"compl", pat:"aff", liv:2, step:2, uni:true, rx:[3,8,12], no:GINOCCHIA,
 p:"Un rialzo stabile all'altezza del ginocchio o poco meno (gradino alto o sedia robusta contro il muro). Piede intero sopra, spingi con quella gamba e sali senza aiutarti col piede a terra; scendi lento con la stessa gamba che lavora.",
 f:"Glutei e coscia davanti della gamba sul rialzo.",
 corpo:[["Rialzo","Stabile, che non scivola, all'altezza del ginocchio o più basso."],["Piede sopra","Appoggiato tutto, tallone compreso."],["Ginocchio","Sopra il piede, non verso l'interno."],["Busto","Appena inclinato in avanti, schiena dritta."],["Manubri","Lungo i fianchi."]],
 mov:[["Sali","1-2 s","espira","Spingi col tallone sul rialzo fino a stare dritto."],["Scendi","2-3 s","inspira","Lento, la gamba sul rialzo frena: il piede dietro tocca appena."]],
 m:["glutei","quadricipiti"], m2:["femorali","polpacci"],
 err:[["Ti dai la spinta col piede a terra","Solleva la punta di quel piede: lavora solo la gamba sopra."],["Il ginocchio cade in dentro","Rialzo più basso e carico minore."],["Il rialzo si muove","Cambialo: deve essere fermo come il pavimento."]]},
"Calf raise seduto manubri":{eq:"manubri", g:"Gambe", t:"iso", pat:"polp", liv:1, step:2, rx:[3,12,20], no:["caviglia_sx","caviglia_dx"],
 p:"Seduto su una sedia, avampiedi su un rialzo basso (un libro spesso o un disco), manubri appoggiati sulle cosce vicino alle ginocchia. Scendi coi talloni, poi sali in punta e tieni un secondo.",
 f:"Polpaccio basso, profondo (soleo).",
 corpo:[["Seduta","Busto dritto, ginocchia a 90°."],["Avampiedi","Sul rialzo, talloni nel vuoto."],["Manubri","Sulle cosce subito sopra le ginocchia, tenuti con le mani."]],
 mov:[["Scendi","2 s","inspira","Talloni giù fino all'allungamento."],["Sali","1 s","espira","In punta più che puoi."],["Tieni","1 s","",""]],
 m:["polpacci"], m2:[],
 err:[["Rimbalzi in basso","Fermati un attimo in allungamento."],["Sali a metà","Prima l'ampiezza, poi il carico."]]},
"Croci a terra manubri":{eq:"manubri", g:"Petto", t:"iso", pat:"spo", liv:1, step:2, rx:[3,10,15], av:["spalla"], no:SPALLE.concat(GOMITI),
 p:"Sdraiato a terra come nella floor press, manubri sopra il petto con i palmi che si guardano e i gomiti appena piegati. Apri le braccia ad arco finché i gomiti sfiorano il pavimento, poi richiudi come per abbracciare un albero.",
 f:"Petto, soprattutto in apertura.",
 corpo:[["Gambe","Ginocchia piegate, piedi a terra."],["Schiena","Appoggiata, scapole leggermente strette e basse."],["Braccia","Gomiti piegati di poco e fermi in quell'angolo per tutto il movimento."],["Polsi","Dritti, palmi che si guardano."]],
 mov:[["Apri","2-3 s","inspira","Ad arco, fino ai gomiti che sfiorano terra."],["Chiudi","1-2 s","espira","Riporta i manubri sopra il petto senza farli sbattere."]],
 m:["petto"], m2:["spalle_ant"],
 err:[["Pieghi e distendi i gomiti come in una spinta","L'angolo del gomito resta fisso: è un arco, non una press."],["Senti tirare davanti alla spalla","Carico più leggero e gomiti un po' più piegati."]]},
"Scrollate manubri":{eq:"manubri", g:"Spalle", t:"iso", pat:"spalle", liv:1, step:2, tot:false, rx:[3,10,15], no:["collo"].concat(SPALLE),
 p:"In piedi, un manubrio per mano lungo i fianchi. Alza le spalle dritte verso le orecchie, tieni un secondo, scendi lento. Niente rotazioni.",
 f:"Trapezi, in cima alle spalle e alla base del collo.",
 corpo:[["Piedi","Larghi come le anche."],["Braccia","Distese, sono solo ganci."],["Busto","Dritto, costole basse."],["Testa","Ferma, sguardo avanti: il collo non va in avanti."]],
 mov:[["Su","1 s","espira","Spalle dritte verso le orecchie."],["Tieni","1-2 s","",""],["Giù","2 s","inspira","Fino all'allungamento, senza mollare di colpo."]],
 m:["scapole"], m2:["avambracci"],
 err:[["Ruoti le spalle","Su e giù in linea retta: la rotazione non aggiunge nulla."],["Pieghi i gomiti","Le braccia restano distese."]]},
"Arnold press":{eq:"manubri", g:"Spalle", t:"compl", pat:"spv", liv:2, step:2, rx:[3,8,12], av:["spalla"], no:SPALLE.concat(["lombare","collo"]),
 p:"Seduto su una sedia con schienale, manubri davanti al viso con i palmi verso di te. Mentre spingi in alto ruota i palmi in avanti; in alto braccia quasi distese. Scendi facendo il percorso al contrario.",
 f:"Spalla davanti e di lato.",
 corpo:[["Seduta","Schiena contro lo schienale, piedi a terra."],["Partenza","Manubri all'altezza del mento, palmi verso il viso, gomiti davanti."],["Lombare","Resta appoggiata: non inarcare per spingere."],["Testa","Ferma, sguardo avanti."]],
 mov:[["Spinta e rotazione","1-2 s","espira","Sali e intanto apri i gomiti e giri i palmi in avanti."],["In alto","","","Braccia quasi distese sopra la testa."],["Ritorno","2-3 s","inspira","Stesso percorso al contrario, fino ai palmi verso di te."]],
 m:["spalle_ant","spalle_lat"], m2:["tricipiti"],
 err:[["La schiena si inarca","Carico più leggero e costole basse; resta seduto con lo schienale."],["Fastidio alla spalla sinistra nella rotazione","Ruota meno o passa alla shoulder press normale; se resta, ferma la serie."]]},
"Alzate frontali":{eq:"manubri", g:"Spalle", t:"iso", pat:"spalle", liv:1, step:2, rx:[3,10,15], no:SPALLE.concat(["lombare"]),
 p:"In piedi, manubri davanti alle cosce, palmi verso il basso o uno verso l'altro. Alza le braccia davanti a te, gomiti appena piegati, fino all'altezza delle spalle; scendi lento.",
 f:"Davanti alla spalla.",
 corpo:[["Piedi","Larghi come le anche, ginocchia morbide."],["Busto","Fermo, costole basse."],["Braccia","Gomiti appena piegati e fermi."],["Spalle","Basse, lontane dalle orecchie."]],
 mov:[["Su","1-2 s","espira","Fino all'altezza delle spalle, non oltre."],["Giù","2-3 s","inspira","Lento fino alle cosce."]],
 m:["spalle_ant"], m2:["spalle_lat","scapole"],
 err:[["Ti dai lo slancio con il busto","Carico più leggero e un braccio alla volta."],["Sali sopra le spalle","Fermati all'altezza delle spalle."]]},
"Curl di concentrazione":{eq:"manubri", g:"Bicipiti", t:"iso", pat:"braccia", liv:1, step:2, uni:true, rx:[3,10,15], no:GOMITI,
 p:"Seduto, gambe aperte, gomito appoggiato all'interno della coscia. Piega il gomito portando il manubrio verso la spalla, stringi in alto, scendi lento fino al braccio quasi disteso.",
 f:"Bicipite, molto isolato.",
 corpo:[["Seduta","Su una sedia, piedi larghi."],["Gomito","Contro l'interno della coscia, vicino al ginocchio."],["Busto","Appena inclinato in avanti, schiena dritta."],["Polso","Dritto, palmo verso l'alto."]],
 mov:[["Su","1-2 s","espira","Il manubrio sale verso la spalla, il gomito resta fermo sulla coscia."],["Stringi","1 s","",""],["Giù","2-3 s","inspira","Fino al braccio quasi disteso."]],
 m:["bicipiti"], m2:["avambracci"],
 err:[["Il gomito si stacca dalla coscia","Carico più leggero: il gomito è il perno."],["Il polso si piega","Tienilo in linea con l'avambraccio."]]},
"Curl Zottman":{eq:"manubri", g:"Bicipiti", t:"iso", pat:"braccia", liv:2, step:2, rx:[3,8,12], no:GOMITI.concat(POLSI),
 p:"In piedi, manubri lungo i fianchi. Sali come in un curl con i palmi in alto; in cima ruota i palmi verso il basso e scendi lento così. In basso torna ai palmi in alto.",
 f:"Bicipiti in salita, avambracci in discesa.",
 corpo:[["Piedi","Larghi come le anche."],["Gomiti","Lungo i fianchi, fermi."],["Busto","Fermo, nessuno slancio."],["Polsi","Dritti in entrambe le prese."]],
 mov:[["Su","1-2 s","espira","Palmi in alto, gomiti fermi."],["Ruota","1 s","","In alto ruota i palmi verso il basso."],["Giù","3 s","inspira","Lento con i palmi in giù: è la parte per gli avambracci."]],
 m:["bicipiti","avambracci"], m2:[],
 err:[["La discesa è veloce","3 secondi: se non riesci, carico più leggero."],["I gomiti vanno avanti","Restano lungo i fianchi."]]},
"Tate press a terra":{eq:"manubri", g:"Tricipiti", t:"iso", pat:"braccia", liv:2, step:2, rx:[3,10,15], no:GOMITI.concat(POLSI),
 p:"Sdraiato a terra, manubri sopra il petto con i palmi verso i piedi. Piega i gomiti verso l'esterno e porta i manubri a toccare il petto, testa contro testa; poi distendi le braccia.",
 f:"Tricipiti, soprattutto vicino al gomito.",
 corpo:[["Gambe","Ginocchia piegate, piedi a terra."],["Schiena","Appoggiata."],["Braccia","Verticali sopra il petto in partenza."],["Manubri","Palmi verso i piedi, le teste dei manubri si guardano."]],
 mov:[["Giù","2 s","inspira","Gomiti in fuori, i manubri scendono verso il petto."],["Su","1-2 s","espira","Distendi le braccia sopra il petto."]],
 m:["tricipiti"], m2:["petto"],
 err:[["Si muovono le spalle","La parte alta del braccio resta ferma: si piegano solo i gomiti."],["Fastidio al gomito","Carico più leggero e discesa più lenta."]]},
"Farmer walk":{eq:"manubri", g:"Core", t:"core", pat:"carry", liv:1, step:2, sec:true, tot:true, rx:[3,30,60], no:["lombare"].concat(POLSI),
 p:"Un manubrio pesante per mano. Cammina a passi corti e regolari, busto dritto, spalle basse, per il tempo indicato. Appoggia i manubri piegando le gambe, schiena dritta.",
 f:"Mani e avambracci, trapezi, addome che tiene il busto dritto.",
 corpo:[["Mani","Presa piena al centro del manubrio."],["Spalle","Basse e indietro, non verso le orecchie."],["Busto","Dritto, come un palo: non pende da nessun lato."],["Passi","Corti e regolari, sguardo avanti."]],
 mov:[["Solleva","","","Piega le gambe, schiena dritta, prendi i manubri."],["Cammina","30-60 s","respira","Passi corti, busto fermo."],["Appoggia","","","Di nuovo piegando le gambe."]],
 m:["avambracci","addome"], m2:["spalle_lat","obliqui","glutei"],
 err:[["Il busto ondeggia","Passi più corti e carico minore."],["Prendi i manubri da terra con la schiena tonda","Piega le gambe come per uno squat."]]},
"Suitcase carry":{da:"Farmer walk", eq:"manubri", g:"Core", t:"core", pat:"carry", liv:2, step:2, sec:true, uni:true, rx:[3,20,40], no:["lombare","costole"],
 nota:"Un solo manubrio, da un lato: il busto non deve piegarsi verso il peso. È un lavoro sui fianchi, utile per la colonna; parti dal lato più debole e fai lo stesso tempo per lato.",
 p:"Un manubrio in una mano sola. Cammina dritto senza piegarti verso il peso, spalle alla stessa altezza. Cambia mano e ripeti.",
 f:"Fianco opposto al manubrio, presa.",
 corpo:[["Manubrio","In una mano sola, braccio disteso lungo il fianco."],["Spalle","Alla stessa altezza: quella col peso non scende."]],
 m:["obliqui","avambracci"], m2:["addome","spalle_lat"],
 err:[["Ti pieghi verso il manubrio","Carico più leggero: le spalle devono restare in orizzontale."]]},
"Wrist curl":{eq:"manubri", g:"Bicipiti", t:"iso", pat:"carry", liv:1, step:2, rx:[2,12,20], no:POLSI,
 p:"Seduto, avambracci appoggiati sulle cosce, polsi oltre le ginocchia, palmi in alto. Lascia scendere il manubrio verso le dita, poi chiudi la mano e piega il polso verso l'alto.",
 f:"Avambracci, lato interno.",
 corpo:[["Avambracci","Appoggiati sulle cosce, fermi."],["Polsi","Appena oltre le ginocchia, liberi di muoversi."],["Mani","Palmi verso l'alto."]],
 mov:[["Giù","2 s","inspira","Il manubrio scivola verso le dita, il polso si piega in basso."],["Su","1 s","espira","Chiudi la mano e piega il polso verso l'alto."]],
 m:["avambracci"], m2:[],
 err:[["Si alzano gli avambracci","Restano appoggiati: si muove solo il polso."],["Fastidio al polso","Carico più leggero e ampiezza minore."]]},
"Renegade row":{eq:"manubri", g:"Dorso", t:"compl", pat:"tio", liv:3, step:2, rx:[3,6,10], av:["lomb"], no:POLSI.concat(SPALLE,["lombare"]),
 p:"In posizione di push-up con le mani sui manubri, piedi larghi. Tira un manubrio verso il fianco senza ruotare il bacino, appoggia, poi l'altro. Manubri esagonali o fermi: non devono rotolare.",
 f:"Dorso, fra le scapole; addome e fianchi che impediscono al bacino di ruotare.",
 corpo:[["Mani","Sui manubri sotto le spalle, polsi dritti."],["Piedi","Più larghi delle anche: più larghi = più stabile."],["Corpo","Una tavola: glutei e addome stretti."],["Testa","In linea, sguardo a terra."]],
 mov:[["Tirata","1-2 s","espira","Un gomito sale lungo il fianco, l'altra mano spinge il pavimento."],["Appoggia","1-2 s","inspira","Con controllo, poi l'altro lato."]],
 m:["dorsali","scapole","addome"], m2:["obliqui","bicipiti"],
 err:[["Il bacino ruota verso il braccio che tira","Allarga i piedi e usa un carico più leggero."],["Il bacino cede","È un plank: se non lo tieni, la serie finisce."],["I manubri rotolano","Usa manubri che stanno fermi, o fai il rematore normale."]]},
"Glute bridge con manubrio":{eq:"manubri", g:"Gambe", t:"compl", pat:"ponte", liv:1, step:2, rx:[3,10,15], no:["lombare"],
 p:"Sdraiato a terra, piedi vicini ai glutei, un manubrio appoggiato sulle anche e tenuto con le due mani (un asciugamano sotto, se preme). Porta il bacino in dentro e sali stringendo i glutei fino alla linea spalle-anche-ginocchia.",
 f:"Glutei; dietro la coscia solo un aiuto.",
 corpo:[["Piedi","Larghi come le anche, talloni vicini ai glutei."],["Manubrio","Di traverso sulle anche, tenuto fermo con le mani."],["Bacino","In dentro prima di salire."],["Testa","A terra."]],
 mov:[["Sali","1-2 s","espira","Spingi coi talloni, glutei stretti."],["In alto","1-2 s","","Linea retta, non oltre."],["Scendi","2 s","inspira","Fino a sfiorare terra."]],
 m:["glutei"], m2:["femorali","addome"],
 err:[["Senti la lombare","Fermati alla linea retta e stringi i glutei prima di salire."],["Il manubrio scivola","Tienilo con le due mani e mettilo su un asciugamano."]]},
"RDL a una gamba con manubrio":{eq:"manubri", g:"Gambe", t:"compl", pat:"hinge", liv:3, step:2, uni:true, rx:[3,8,12], av:["lomb"], no:["lombare"].concat(GINOCCHIA,["anca_sx","anca_dx"]),
 p:"Manubrio nella mano opposta alla gamba d'appoggio. Ginocchio d'appoggio morbido; il busto scende e la gamba libera sale dietro in linea con la schiena, fino all'allungamento dietro la coscia. Bacino in orizzontale.",
 f:"Dietro la coscia e gluteo della gamba d'appoggio.",
 corpo:[["Gamba d'appoggio","Ginocchio morbido e fermo, peso su tutto il piede."],["Gamba libera","Sale dietro in linea con la schiena, punta verso il basso."],["Bacino","In orizzontale: le due anche alla stessa altezza."],["Schiena","Dritta dalla nuca al tallone libero."],["Manubrio","Nella mano opposta, scende vicino alla gamba."]],
 mov:[["Discesa","2-3 s","inspira","Busto giù e gamba dietro insieme, fino all'allungamento."],["Risalita","1-2 s","espira","Spingi il bacino avanti, gluteo stretto."]],
 m:["femorali","glutei"], m2:["lombari","obliqui"],
 err:[["Il bacino si apre verso la gamba che sale","Punta del piede libero verso il pavimento."],["Perdi l'equilibrio","Una mano al muro all'inizio: conta la tecnica, non l'equilibrio."],["La schiena si arrotonda","Scendi meno."]]},

/* ---------- bande ---------- */
"Chest press con banda":{eq:"bande", g:"Petto", t:"compl", pat:"spo", liv:1, band:true, rx:[3,10,15], no:SPALLE,
 p:"Banda dietro la schiena all'altezza delle scapole (o agganciata alla torre dietro di te), maniglie nelle mani all'altezza del petto. Spingi in avanti fino alle braccia quasi distese, gomiti a 45° dal busto, e torna lento.",
 f:"Petto e tricipiti.",
 corpo:[["Banda","Sulle scapole o agganciata dietro all'altezza del petto, mai sul collo."],["Piedi","Uno avanti e uno dietro, stabili."],["Gomiti","A 45° dal busto."],["Busto","Fermo, costole basse."]],
 mov:[["Spinta","1 s","espira","Le mani vanno avanti e si avvicinano."],["Ritorno","2-3 s","inspira","Lento, fino alle mani accanto al petto."]],
 m:["petto"], m2:["tricipiti","spalle_ant"],
 err:[["I gomiti si aprono a T","Chiudili a 45°."],["Il busto va avanti con le mani","Si muovono solo le braccia: piedi sfalsati e addome attivo."]]},
"Croci con banda":{eq:"bande", g:"Petto", t:"iso", pat:"spo", liv:1, band:true, rx:[3,12,20], av:["spalla"], no:SPALLE,
 p:"Banda agganciata dietro di te all'altezza del petto (alla torre). Braccia aperte con i gomiti appena piegati: chiudi le mani davanti al petto con un arco, tieni un attimo, riapri lento.",
 f:"Petto, al centro quando le mani si avvicinano.",
 corpo:[["Banda","Agganciata dietro all'altezza del petto."],["Piedi","Sfalsati, un passo avanti per tendere la banda."],["Braccia","Gomiti piegati di poco e fermi."],["Spalle","Basse."]],
 mov:[["Chiudi","1-2 s","espira","Le mani si incontrano davanti al petto."],["Apri","2-3 s","inspira","Fino a sentire il petto aperto, non oltre la linea delle spalle."]],
 m:["petto"], m2:["spalle_ant"],
 err:[["Apri oltre la linea delle spalle","Fermati prima: la spalla davanti si carica."],["Pieghi e distendi i gomiti","L'angolo resta fisso."]]},
"Pallof press":{eq:"bande", g:"Core", t:"core", pat:"core", liv:1, band:true, uni:true, rx:[3,10,12], no:["lombare","costole"],
 p:"Banda agganciata di lato all'altezza del petto. Di fianco alla torre, mani al petto con la banda: spingi le mani dritte davanti a te e tieni 2 secondi senza farti ruotare, poi torna. Cambia lato.",
 f:"Addome e fianchi che impediscono la rotazione.",
 corpo:[["Piedi","Larghi come le spalle, ginocchia morbide."],["Bacino","Fermo, rivolto in avanti."],["Mani","Unite sulla banda, al centro del petto."],["Busto","Dritto: la banda vuole girarti, tu non giri."]],
 mov:[["Spingi","1 s","espira","Braccia dritte davanti allo sterno."],["Tieni","2 s","respira","Fermo, senza ruotare."],["Torna","1-2 s","inspira","Mani al petto."]],
 m:["obliqui","addome"], m2:["glutei","spalle_ant"],
 err:[["Il busto ruota verso la banda","Allontanati meno dalla torre o banda più leggera."],["Le mani non escono al centro","Spingi davanti allo sterno, non verso la banda."]]},
"Extrarotazione con banda":{eq:"bande", g:"Spalle", t:"iso", pat:"spalle", liv:1, band:true, uni:true, rx:[2,12,20], no:SPALLE,
 p:"Banda agganciata di lato all'altezza del gomito. Gomito piegato a 90° attaccato al fianco (un asciugamano arrotolato in mezzo aiuta): ruota l'avambraccio verso l'esterno, tieni un attimo, torna lento. Carico leggero.",
 f:"Dietro la spalla, in profondità.",
 corpo:[["Gomito","Piegato a 90°, incollato al fianco con un asciugamano arrotolato."],["Polso","Dritto."],["Spalla","Bassa e indietro."],["Busto","Fermo, non ruota."]],
 mov:[["Ruota fuori","1-2 s","espira","L'avambraccio si apre verso l'esterno come una porta."],["Tieni","1 s","",""],["Torna","2-3 s","inspira","Lento verso la pancia."]],
 m:["spalle_post"], m2:["scapole"],
 err:[["Il gomito si stacca dal fianco","Stringi l'asciugamano: se cade, il gomito si è mosso."],["Ruoti il busto per aprire","Banda più leggera: qui si lavora con poco."]]},
"Camminata laterale con banda":{eq:"bande", g:"Gambe", t:"iso", pat:"ponte", liv:1, band:true, rx:[3,10,15], no:GINOCCHIA.concat(["anca_sx","anca_dx"]),
 p:"Mini-banda sopra le ginocchia o alle caviglie. Mezzo squat, piedi larghi come le anche: passi laterali corti senza far toccare i piedi e senza alzarti. 10-15 passi per lato.",
 f:"Lato del gluteo, sopra l'anca.",
 corpo:[["Banda","Sopra le ginocchia (più facile) o alle caviglie (più dura)."],["Gambe","Mezzo squat, ginocchia sopra i piedi."],["Busto","Dritto, appena inclinato avanti."],["Piedi","Paralleli, punte avanti."]],
 mov:[["Passo","1 s","respira","Il piede che guida va di lato, l'altro segue senza chiudere del tutto."],["Tensione","","","La banda resta tesa sempre."]],
 m:["glutei"], m2:["quadricipiti"],
 err:[["Le ginocchia cadono in dentro","Spingile in fuori contro la banda."],["Ti alzi in piedi","Resta in mezzo squat per tutti i passi."]]},
"Clamshell con banda":{eq:"bande", g:"Gambe", t:"iso", pat:"ponte", liv:1, band:true, uni:true, rx:[2,12,20], no:["lombare","anca_sx","anca_dx"],
 p:"Sdraiato su un fianco, mini-banda sopra le ginocchia, anche e ginocchia piegate a circa 45°, talloni uniti. Apri il ginocchio di sopra senza ruotare il bacino indietro, tieni un attimo, chiudi lento.",
 f:"Lato del gluteo della gamba che si apre.",
 corpo:[["Fianco","Sdraiato di lato, testa sul braccio."],["Gambe","Anche e ginocchia piegate, talloni uniti e in linea con la schiena."],["Bacino","Verticale: l'anca di sopra resta sopra quella di sotto."],["Banda","Sopra le ginocchia."]],
 mov:[["Apri","1 s","espira","Il ginocchio di sopra sale, i talloni restano uniti."],["Tieni","1-2 s","",""],["Chiudi","2 s","inspira","Lento."]],
 m:["glutei"], m2:[],
 err:[["Il bacino ruota indietro","Apri meno: il movimento è piccolo."],["Lo senti davanti all'anca","Talloni più indietro, in linea con la schiena."]]},
"Pulldown a braccia tese con banda":{eq:"bande", g:"Dorso", t:"iso", pat:"tiv", liv:1, band:true, rx:[3,12,15], no:SPALLE.concat(["lombare"]),
 p:"Banda agganciata in alto alla sbarra. In piedi, busto appena inclinato, braccia tese in avanti: porta le mani verso le cosce ad arco senza piegare i gomiti, tieni un attimo, risali lento.",
 f:"Gran dorsale, sotto le ascelle.",
 corpo:[["Banda","Agganciata in alto alla torre."],["Piedi","Un passo indietro, larghi come le anche, ginocchia morbide."],["Busto","Inclinato avanti di 20-30°, schiena dritta."],["Braccia","Tese, gomiti appena sbloccati e fermi."]],
 mov:[["Giù","1-2 s","espira","Ad arco fino alle mani accanto alle cosce."],["Tieni","1 s","","Spalle basse."],["Su","2-3 s","inspira","Fino all'altezza degli occhi."]],
 m:["dorsali"], m2:["tricipiti","addome"],
 err:[["Pieghi i gomiti e diventa una tirata","Le braccia restano tese: banda più leggera."],["La schiena si inarca alla fine","Costole basse, ferma le mani alle cosce."]]},
"Kickback glutei con banda":{eq:"bande", g:"Gambe", t:"iso", pat:"ponte", liv:1, band:true, uni:true, rx:[3,12,15], no:["lombare"],
 p:"A quattro zampe, banda intorno a un piede e tenuta sotto le mani. Spingi il tallone indietro e in alto fino alla linea con la schiena, senza inarcare; torna lento.",
 f:"Gluteo della gamba che spinge.",
 corpo:[["Mani","Sotto le spalle, tengono la banda."],["Ginocchio d'appoggio","Sotto l'anca."],["Schiena","Piatta come nel bird-dog."],["Bacino","In orizzontale."]],
 mov:[["Spingi","1-2 s","espira","Tallone indietro fino all'altezza dell'anca."],["Tieni","1 s","","Gluteo stretto."],["Torna","2 s","inspira","Ginocchio sotto l'anca."]],
 m:["glutei"], m2:["femorali"],
 err:[["La lombare si inarca","Ti fermi all'altezza dell'anca, non sopra."],["Il bacino ruota","Gamba meno alta, banda più leggera."]]},
"Leg curl con banda":{eq:"bande", g:"Gambe", t:"iso", pat:"hinge", liv:1, band:true, rx:[3,12,15], no:GINOCCHIA.concat(["lombare"]),
 p:"A pancia in giù, banda agganciata in basso alla torre e intorno alle caviglie. Piega le ginocchia portando i talloni verso i glutei, tieni un attimo, scendi lento.",
 f:"Dietro della coscia.",
 corpo:[["Busto","A pancia in giù, fronte sulle mani."],["Bacino","Premuto a terra: non si alza."],["Banda","Bassa, alle caviglie, tesa anche a gambe distese."]],
 mov:[["Piega","1 s","espira","Talloni verso i glutei."],["Tieni","1 s","",""],["Distendi","2-3 s","inspira","Lento fino alle gambe quasi distese."]],
 m:["femorali"], m2:["polpacci"],
 err:[["Il bacino si stacca da terra","Banda più leggera e pancia giù."],["Crampi dietro la coscia","Riposa di più fra le serie e piega meno."]]},

/* ---------- corpo libero ---------- */
"Squat a corpo libero":{eq:"corpo", g:"Gambe", t:"compl", pat:"squat", liv:1, rx:[3,15,25], no:GINOCCHIA.concat(["lombare"]),
 p:"Piedi poco più larghi delle anche, punte un po' in fuori, braccia avanti per bilanciarti. Scendi come per sederti fra i talloni con il busto dritto, poi risali. Se è facile: 3 secondi in discesa.",
 f:"Cosce davanti e glutei.",
 corpo:[["Piedi","Poco più larghi delle anche, punte un po' in fuori."],["Ginocchia","Sopra le punte dei piedi."],["Braccia","Avanti, all'altezza delle spalle."],["Busto","Dritto, petto alto."]],
 mov:[["Discesa","2-3 s","inspira","Siediti fra i talloni fino a dove la schiena resta neutra."],["Salita","1 s","espira","Spingi coi piedi."]],
 m:["quadricipiti","glutei"], m2:["addome"],
 err:[["Le ginocchia cadono in dentro","Spingile in fuori."],["Ti fermi a metà","Scendi fino alle cosce almeno parallele, se la schiena tiene."]]},
"Wall sit":{eq:"corpo", g:"Gambe", t:"core", pat:"squat", liv:1, sec:true, rx:[3,30,60], no:GINOCCHIA,
 p:"Schiena contro il muro, scivola giù finché le cosce sono parallele a terra e le ginocchia a 90°, sopra le caviglie. Tieni il tempo indicato respirando.",
 f:"Cosce davanti, in modo crescente.",
 corpo:[["Schiena","Appoggiata al muro, dalla nuca al bacino."],["Ginocchia","A 90°, sopra le caviglie."],["Piedi","Larghi come le anche, a mezzo metro dal muro."],["Mani","Sulle cosce o lungo i fianchi, senza spingere."]],
 mov:[["Scendi","","","Scivola giù lungo il muro."],["Tieni","30-60 s","respira","Fermo, cosce parallele."],["Sali","","","Spingendo coi piedi, schiena al muro."]],
 m:["quadricipiti"], m2:["glutei"],
 err:[["Le ginocchia superano le punte","Piedi più lontani dal muro."],["Spingi con le mani sulle cosce","Mani incrociate al petto."]]},
"Affondo laterale":{eq:"corpo", g:"Gambe", t:"compl", pat:"aff", liv:2, uni:true, rx:[3,8,12], no:GINOCCHIA.concat(["anca_sx","anca_dx"]),
 p:"Piedi larghi, punte avanti. Spingi il bacino indietro e piega un ginocchio spostandoti di lato, l'altra gamba resta tesa. Torna al centro spingendo col piede della gamba piegata. Si può tenere un manubrio al petto.",
 f:"Gluteo e coscia della gamba piegata, interno coscia dell'altra.",
 corpo:[["Piedi","Larghi circa il doppio delle spalle, punte avanti."],["Gamba che lavora","Il ginocchio va sopra il piede."],["Gamba tesa","Distesa, pianta intera a terra."],["Busto","Inclinato avanti, schiena dritta."]],
 mov:[["Scendi","2 s","inspira","Bacino indietro e di lato, sopra il piede."],["Torna","1-2 s","espira","Spingi col piede e torna al centro."]],
 m:["glutei","quadricipiti"], m2:["femorali"],
 err:[["Il tallone si stacca","Scendi meno o allarga i piedi."],["Il ginocchio va oltre la punta e in dentro","Bacino più indietro."]]},
"Cossack squat":{da:"Affondo laterale", eq:"corpo", g:"Gambe", t:"compl", pat:"aff", liv:3, uni:true, rx:[3,5,8], no:GINOCCHIA.concat(["anca_sx","anca_dx","caviglia_sx","caviglia_dx"]),
 nota:"Affondo laterale fino in fondo: scendi sopra il tallone fin dove anca e caviglia lo permettono, la gamba tesa ruota sul tallone con la punta in alto. È anche mobilità.",
 p:"Come l'affondo laterale, ma fino in basso: gluteo vicino al tallone, la gamba tesa appoggia sul tallone con la punta verso l'alto. Mani avanti per bilanciarti.",
 f:"Gluteo e coscia della gamba piegata, allungamento all'interno coscia della tesa.",
 corpo:[["Gamba tesa","Sul tallone, punta verso l'alto."]],
 err:[["Per scendere si arrotonda la schiena","Scendi fin dove resta dritta e tieni le mani avanti."]]},
"Nordic curl negativo":{eq:"corpo", g:"Gambe", t:"compl", pat:"hinge", liv:3, rx:[2,3,6], no:GINOCCHIA,
 p:"In ginocchio su un cuscino, caviglie bloccate sotto un divano pesante (o tenute da qualcuno). Corpo dritto dalle ginocchia alla testa: scendi in avanti più lento che puoi, frenando coi femorali, e appoggia le mani a terra come in un push-up. Torna su aiutandoti con le mani.",
 f:"Dietro della coscia, per tutta la discesa.",
 corpo:[["Ginocchia","Su un cuscino o un tappetino piegato."],["Caviglie","Bloccate sotto qualcosa che non si muove."],["Corpo","Una linea dalle ginocchia alla testa: anche dritte, glutei stretti."],["Mani","Davanti al petto, pronte ad appoggiarsi."]],
 mov:[["Discesa","3-5 s","espira piano","Vai avanti in blocco, frenando, più in basso che puoi."],["Appoggio","","","Mani a terra, morbide."],["Risali","","inspira","Spingi con le mani: la risalita non conta."]],
 m:["femorali"], m2:["glutei","polpacci"],
 err:[["Pieghi le anche e porti il sedere indietro","Glutei stretti: il corpo resta dritto, altrimenti i femorali non lavorano."],["Cadi subito","Va bene: ogni settimana frenerai un po' di più. Poche ripetizioni, 1-2 volte a settimana."],["Il divano si muove","Fermati: le caviglie devono essere ancorate bene."]]},
"Hollow hold":{eq:"corpo", g:"Core", t:"core", pat:"core", liv:2, sec:true, rx:[3,15,30], av:["rifl"], no:["lombare","collo"],
 p:"A pancia in su, lombare premuta a terra. Stacca spalle e gambe dal pavimento, braccia lungo i fianchi o sopra la testa: il corpo è una barca. Tieni il tempo senza che la lombare si stacchi.",
 f:"Addome, tutto, in tensione.",
 corpo:[["Lombare","Incollata a terra: è la regola."],["Spalle","Staccate, mento appena verso il petto."],["Gambe","Tese e unite; più alte = più facile."],["Braccia","Lungo i fianchi (facile) o sopra la testa (difficile)."]],
 mov:[["Sali","","espira","Stacca spalle e gambe insieme."],["Tieni","15-30 s","respira corto","Fermo, lombare giù."],["Appoggia","","","Lento."]],
 m:["addome"], m2:["flessori","obliqui"],
 err:[["La lombare si stacca","Gambe più alte o ginocchia piegate."],["Senti il collo","Guarda le ginocchia, non il soffitto, e appoggia la testa tra le serie."]]},
"Reverse crunch":{eq:"corpo", g:"Core", t:"core", pat:"core", liv:1, rx:[3,10,15], av:["rifl"], no:["lombare","collo"],
 p:"A pancia in su, ginocchia piegate a 90° sopra le anche, braccia lungo i fianchi. Arrotola il bacino portando le ginocchia verso il petto: il sedere si stacca appena. Scendi lento senza far cadere le gambe.",
 f:"Addome basso.",
 corpo:[["Braccia","Lungo i fianchi, palmi a terra."],["Gambe","Ginocchia a 90° sopra le anche."],["Testa","A terra, rilassata."]],
 mov:[["Arrotola","1-2 s","espira","Ginocchia al petto, il bacino si stacca di poco."],["Scendi","2-3 s","inspira","Lento, fino alle ginocchia sopra le anche."]],
 m:["addome"], m2:["obliqui"],
 err:[["Dai lo slancio con le gambe","Piccolo e lento: è il bacino che si arrotola."],["Spingi con le mani","Mani appena appoggiate."]]},
"Superman":{eq:"corpo", g:"Core", t:"core", pat:"core", liv:1, rx:[2,8,12], av:["lomb"], no:["lombare","collo"],
 p:"A pancia in giù, braccia avanti. Stacca di pochi centimetri braccia e gambe insieme, sguardo a terra, tieni 2 secondi e appoggia. Ampiezza piccola: lavori senza schiacciare la lombare.",
 f:"Lungo la schiena e nei glutei, in modo leggero.",
 corpo:[["Braccia","Avanti, distese, pollici in alto."],["Gambe","Distese, piedi larghi come le anche."],["Testa","Sguardo a terra, collo lungo."],["Bacino","Appoggiato: pube a terra."]],
 mov:[["Stacca","1 s","espira","Braccia e gambe su di pochi centimetri."],["Tieni","2 s","respira",""],["Appoggia","2 s","inspira","Lento."]],
 m:["lombari","glutei"], m2:["scapole","femorali"],
 err:[["Ti inarchi molto e senti la lombare","Stacca meno, oppure solo un braccio e la gamba opposta."],["Alzi la testa","Sguardo a terra."]]},
"Copenhagen plank":{eq:"corpo", g:"Core", t:"core", pat:"core", liv:2, sec:true, uni:true, rx:[3,10,30], no:GINOCCHIA.concat(["anca_sx","anca_dx"]),
 p:"Side plank sull'avambraccio con la gamba di sopra appoggiata su una sedia o un divano: livello facile col ginocchio sul rialzo, difficile con la caviglia. Solleva il bacino in linea e tieni; la gamba di sotto può pendere o stare a terra. Fai lo stesso tempo per lato.",
 f:"Interno coscia della gamba di sopra; fianco di sotto.",
 corpo:[["Gomito","Sotto la spalla."],["Gamba di sopra","Ginocchio (facile) o caviglia (difficile) sul rialzo."],["Gamba di sotto","Sotto il rialzo, appena staccata o appoggiata."],["Corpo","In linea dalla testa al piede di sopra."]],
 mov:[["Sali","","espira","Stacca il bacino spingendo con la gamba sul rialzo."],["Tieni","10-30 s","respira","In linea."],["Scendi","","","Appoggia il bacino."]],
 m:["obliqui"], m2:["addome","glutei"],
 err:[["Il bacino cede verso terra","Torna al livello con il ginocchio sul rialzo."],["Dolore all'inguine","Ferma: tempo più corto e livello facile."]]},
"Bear plank":{eq:"corpo", g:"Core", t:"core", pat:"core", liv:1, sec:true, rx:[3,20,40], no:POLSI.concat(["lombare"]),
 p:"A quattro zampe, mani sotto le spalle e ginocchia sotto le anche. Stacca le ginocchia di 3-5 cm da terra con la schiena piatta e tieni, respirando.",
 f:"Addome e cosce davanti; spalle che tengono.",
 corpo:[["Mani","Sotto le spalle, dita aperte."],["Ginocchia","Sotto le anche, staccate di pochi centimetri."],["Schiena","Piatta come un tavolo."],["Testa","In linea, sguardo a terra."]],
 mov:[["Stacca","","espira","Ginocchia su di 3-5 cm."],["Tieni","20-40 s","respira","Schiena piatta."],["Appoggia","","","Lento."]],
 m:["addome"], m2:["quadricipiti","spalle_ant"],
 err:[["Il sedere sale","Ginocchia a pochi centimetri da terra, sotto le anche."],["Trattieni il fiato","Respira corto e regolare."]]},
"Plank con tocchi alle spalle":{da:"Plank", eq:"corpo", g:"Core", t:"core", pat:"core", liv:2, rx:[3,10,20], no:POLSI.concat(["lombare"]),
 nota:"Plank sulle mani: tocca la spalla opposta con una mano, alternando, senza far ruotare il bacino. Piedi larghi per renderlo più facile.",
 p:"In plank sulle mani, piedi larghi. Tocca la spalla opposta, appoggia, poi l'altra mano: il bacino non deve oscillare.",
 f:"Addome e fianchi.",
 corpo:[["Mani","Sotto le spalle, braccia distese."],["Piedi","Più larghi delle anche."]],
 mov:[["Tocca","1 s","espira","Una mano tocca la spalla opposta."],["Appoggia","1 s","inspira","Poi l'altra mano."]],
 err:[["Il bacino ondeggia da un lato all'altro","Piedi più larghi e tocchi più lenti."]]},
"Push-up inclinati":{da:"Push-up", eq:"corpo", g:"Petto", t:"compl", pat:"spo", liv:1, rx:[3,10,15], no:POLSI.concat(SPALLE),
 nota:"Mani su un rialzo (tavolo, letto, gradino della torre): più è alto, più è facile. Serve per fare push-up completi e puliti quando quelli a terra non arrivano a 8.",
 p:"Mani su un rialzo stabile, corpo in linea. Scendi col petto verso il bordo, gomiti a 45°, e spingi via.",
 f:"Petto e tricipiti.",
 corpo:[["Mani","Sul bordo di un rialzo stabile, poco più larghe delle spalle."]],
 err:[["Il rialzo scivola","Usa qualcosa di fermo e appoggiato al muro."]]},
"Tibialis raise":{eq:"corpo", g:"Gambe", t:"iso", pat:"polp", liv:1, rx:[2,15,25], no:["caviglia_sx","caviglia_dx"],
 p:"Schiena al muro, talloni a 30-50 cm dal muro, gambe distese. Solleva le punte dei piedi verso gli stinchi più che puoi, poi riabbassale lente.",
 f:"Davanti dello stinco.",
 corpo:[["Schiena","Appoggiata al muro."],["Talloni","A terra, a mezzo metro dal muro: più lontani = più duro."],["Gambe","Distese."]],
 mov:[["Su","1 s","espira","Punte verso gli stinchi."],["Giù","2 s","inspira","Lente, senza appoggiare di colpo."]],
 m:["polpacci"], m2:[],
 err:[["Pieghi le ginocchia","Gambe distese e schiena al muro."],["Ampiezza piccola","Punte su più che puoi."]]}
};

/* metadati degli esercizi che c'erano gia': attrezzo e schema, per i filtri */
var LIB_META={
  "Floor Press manubri":["manubri","spo"], "Floor Press (volume)":["manubri","spo"], "Incline Press manubri":["manubri","spo"],
  "Push-up":["corpo","spo"], "Push-up stretti":["corpo","spo"], "Push-up piedi rialzati":["corpo","spo"], "Push-up piedi rialzati con banda":["bande","spo"],
  "Rematore manubri":["manubri","tio"], "Rematore manubri (volume)":["manubri","tio"], "Band row seduto":["bande","tio"], "Band row un braccio":["bande","tio"],
  "Rematore al telaio della porta":["corpo","tio"], "Pullover manubrio":["manubri","tiv"], "Band pull-down":["bande","tiv"],
  "Shoulder Press manubri":["manubri","spv"], "Shoulder press con banda":["bande","spv"], "Pike push-up":["corpo","spv"],
  "Alzate laterali":["manubri","spalle"], "Alzate laterali con banda":["bande","spalle"], "Face pull":["bande","spalle"], "Reverse Fly":["manubri","spalle"],
  "Y-T-W a busto inclinato":["corpo","spalle"], "Band pull-apart":["bande","spalle"],
  "French Press":["manubri","braccia"], "Overhead extension 1 braccio":["manubri","braccia"], "Band tricep extension":["bande","braccia"], "Kick back tricipiti":["manubri","braccia"],
  "Curl bicipiti manubri":["manubri","braccia"], "Hammer Curl":["manubri","braccia"], "Band curl bicipiti":["bande","braccia"], "Hammer curl con banda":["bande","braccia"],
  "Curl isometrico asciugamano":["corpo","braccia"],
  "Box Squat":["manubri","squat"], "Box squat alla sedia 3s":["corpo","squat"], "Bulgarian Split Squat manubri":["manubri","aff"], "Bulgarian split squat 3s":["corpo","aff"],
  "Affondi indietro manubri":["manubri","aff"], "Affondi indietro":["corpo","aff"],
  "Split-stance RDL":["manubri","hinge"], "RDL (Romanian Deadlift)":["manubri","hinge"], "Hip hinge una gamba":["corpo","hinge"],
  "Hip thrust con banda":["bande","ponte"], "Hip thrust a una gamba":["corpo","ponte"], "Glute bridge":["corpo","ponte"],
  "Calf raise monopodalico":["manubri","polp"], "Calf raise (BW)":["corpo","polp"],
  "Plank":["corpo","core"], "Side plank":["corpo","core"], "Dead bug":["corpo","core"], "Bird-dog con pausa 3s":["corpo","core"],
  "Cat-cow":["corpo","mob"], "Rotazioni toraciche":["corpo","mob"], "Respirazione costale asimmetrica":["corpo","mob"]
};
/* avvisi degli esercizi che c'erano gia' */
var LIB_AV_VECCHI={"Pike push-up":["rifl","spalla"], "RDL (Romanian Deadlift)":["lomb"], "Split-stance RDL":["lomb"], "Rematore manubri":["lomb"], "Rematore manubri (volume)":["lomb"],
  "Shoulder Press manubri":["spalla"], "Push-up piedi rialzati":["rifl"], "Push-up piedi rialzati con banda":["rifl"]};
/* nella libreria non entrano: servono attrezzi che non hai */
var LIB_ESCLUSI=["Incline Press manubri"];

/* ---------- carica la libreria nel catalogo, nelle schede e nelle note del coach ---------- */
(function libCarica(){
  Object.keys(LIB).forEach(function(n){
    var x=LIB[n], ex={g:x.g, t:x.t, eq:x.eq, pat:x.pat, lib:true};
    ["step","band","aiuta","uni","sec","tot"].forEach(function(k){ if(x[k]) ex[k]=x[k]; });
    if(!EX[n]) EX[n]=ex;
    var tec={}; ["da","nota","corpo","mov","m","m2","err","no"].forEach(function(k){ if(x[k]!==undefined) tec[k]=x[k]; });
    if(!TEC[n]) TEC[n]=tec;
    var e0=(x.err||[])[0]||["",""];
    if(!G[n]) G[n]={p:x.p||"", f:x.f||"", e:e0[0], c:e0[1]};
  });
  /* serie indirette (4.19): i muscoli che lavorano da sinergisti contano mezza serie, come per gli esercizi del piano (ExRx) */
  var ind={"Trazioni alla sbarra":["Bicipiti"], "Chin-up (presa supina)":["Bicipiti"], "Trazioni con banda":["Bicipiti"], "Trazioni negative":["Bicipiti"],
    "Rematore inverso alla torre":["Bicipiti"], "Renegade row":["Bicipiti"],
    "Dip alle parallele":["Petto","Spalle"], "Dip negativi":["Petto","Spalle"], "Dip con banda":["Petto","Spalle"],
    "Chest press con banda":["Tricipiti","Spalle"], "Push-up inclinati":["Tricipiti","Spalle"], "Arnold press":["Tricipiti"]};
  Object.keys(ind).forEach(function(n){ if(LIB[n] && !IND[n]) IND[n]=ind[n]; });
})();

/* attrezzo, schema, livello e avvisi di un esercizio qualsiasi */
function libInfo(n){
  var x=LIB[n], m=EX[n]||{}, lm=LIB_META[n];
  var eq=(x&&x.eq) || m.eq || (lm&&lm[0]) || (m.band? "bande" : m.step? "manubri" : "corpo");
  var pat=(x&&x.pat) || m.pat || (lm&&lm[1]) || "";
  return {eq:eq, pat:pat, liv:(x&&x.liv)||0, av:(x&&x.av)||LIB_AV_VECCHI[n]||[], lib:!!x};
}
function libEqNome(k){ var r=LIB_EQ.filter(function(e){ return e[0]===k; })[0]; return r? r[1] : k; }

/* la prescrizione di partenza di un esercizio della libreria */
function libRx(n){
  var x=LIB[n]; if(!x || !x.rx) return null;
  var d={s:x.rx[0], lo:x.rx[1], hi:x.rx[2]};
  if(x.uni) d.u=true;
  if(x.sec) d.sec=true;
  return d;
}
var _extraDef0=extraDef;
extraDef=function(nome){ var d=_extraDef0(nome), r=libRx(nome); if(r){ d.s=r.s; d.lo=r.lo; d.hi=r.hi; if(r.u) d.u=true; } return d; };

/* fuori casa: un esercizio della libreria che vuole attrezzi che non hai passa a uno con lo stesso schema */
/* sostituti scritti, dove lo schema da solo sceglie male. null = fuori casa si salta */
var LIB_ALT={
  "Knee raise alla torre":{bande:"Reverse crunch", corpo:"Reverse crunch"}, "Leg raise appeso":{bande:"Reverse crunch", corpo:"Reverse crunch"},
  "Scapular pull-up":{bande:"Band pull-apart", corpo:"Y-T-W a busto inclinato"}, "Scapular dip":{bande:"Band pull-apart", corpo:"Y-T-W a busto inclinato"},
  "Dead hang (appeso alla sbarra)":{bande:null, corpo:null}, "Tenuta alle parallele":{bande:"Push-up stretti", corpo:"Push-up stretti"},
  "Farmer walk":{bande:"Pallof press", corpo:"Bear plank"}, "Suitcase carry":{bande:"Pallof press", corpo:"Side plank"}
};
var LIB_PUO={bande:["bande","corpo"], corpo:["corpo"]};
var PAT_VICINO={tiv:"tio", tio:"tiv", dip:"spo", spv:"spo", carry:"core", hinge:"ponte", ponte:"hinge"};
/* 5.13: vale per ogni esercizio, non solo per quelli della libreria (il RDL del piano
   restava coi manubri anche fuori casa). eqVero = l'attrezzo che dice la voce del piano
   quando l'esercizio non lo dichiara (vedi libEqVero).
   Ordine di ricerca: stesso gruppo e stesso schema; stesso gruppo e schema vicino; stesso
   gruppo e qualsiasi schema; solo allora lo schema in un altro gruppo (prima la Tate press
   a corpo libero diventava un curl isometrico: tricipiti persi, bicipiti contati due volte). */
function libAlt(n, luogo, eqVero){
  var ok=LIB_PUO[luogo]; if(!ok) return n;
  var i=libInfo(n), eq=eqVero||i.eq; if(ok.indexOf(eq)>=0) return n;
  if(LIB_ALT[n] && (luogo in LIB_ALT[n])) return LIB_ALT[n][luogo];
  var g0=meta(n).g, t0=meta(n).t, liv=i.liv||1, T={comp:0, compl:1, iso:2, core:3};
  var tutti=Object.keys(LIB).concat(Object.keys(LIB_META)).filter(function(k){ var j=libInfo(k);
    return k!==n && ok.indexOf(j.eq)>=0 && LIB_ESCLUSI.indexOf(k)<0 && j.pat!=="mob"; });
  /* poi il tipo piu' vicino, poi il livello piu' vicino (mai uno avanzato al posto di uno facile), poi l'attrezzo */
  var punti=function(k){ var j=libInfo(k), m=meta(k);
    return Math.abs((T[m.t]||1)-(T[t0]||1))*10 + ((j.liv||1)>liv? 20 : 0) + Math.abs((j.liv||1)-liv)*3 + ok.indexOf(j.eq); };
  var primo=function(f){ var c=tutti.filter(f); c.sort(function(a,b){ return punti(a)-punti(b) || a.localeCompare(b); }); return c[0]; };
  var vic=PAT_VICINO[i.pat];
  return (i.pat && primo(function(k){ return meta(k).g===g0 && libInfo(k).pat===i.pat; })) ||
    (vic && primo(function(k){ return meta(k).g===g0 && libInfo(k).pat===vic; })) ||
    (libGruppoNoto(g0) && primo(function(k){ return meta(k).g===g0; })) ||
    (i.pat && primo(function(k){ return libInfo(k).pat===i.pat; })) ||
    (vic && primo(function(k){ return libInfo(k).pat===vic; })) || n;
}
/* il gruppo e' uno di quelli contati (non «—» di un esercizio sconosciuto) */
function libGruppoNoto(g){ return !!g && g!=="—"; }
/* l'attrezzo vero di una voce del piano, per gli esercizi creati dal coach senza attrezzo
   dichiarato (l'op «esercizio» non lo scrive): con un carico sono coi manubri, con una banda
   con le bande. Per tutti gli altri decide libInfo. */
function libEqVero(x){
  var n=x.n, m=EX[n]||{};
  if(LIB[n] || LIB_META[n] || m.eq || m.band || m.step) return null;
  if(x.b) return "bande";
  if(+x.L>0) return "manubri";
  return null;
}

/* ---------- l'indice della libreria: tutti gli esercizi con la scheda ---------- */
function libTutti(){
  var nomi={};
  Object.keys(TEC).forEach(function(n){ nomi[n]=1; });
  Object.keys(PLAN||{}).forEach(function(d){ (PLAN[d].ex||[]).forEach(function(x){ nomi[x.n]=1; }); });
  return Object.keys(nomi).filter(function(n){ return LIB_ESCLUSI.indexOf(n)<0 && (tecHas(n) || G[n]); });
}

/* ============================================================
   MODIFICA SEDUTA — l'editor in app
   Ogni tocco diventa una modifica al piano come quelle del coach
   (S.patches): si vede nello storico, si annulla, va sul foglio
   con App_Config. Il coach la legge nel briefing come le sue.
   ============================================================ */
var SED={d:null, scopo:null, n:null, eq:"tutti", q:"", stesso:true};
function sedPatch(nota, ops){
  S.patches=S.patches||[];
  S.patches.push({ts:today(), nota:nota, ops:ops, app:true});
  cfgTocca("patches");
  PLAN=buildPlan(); save();
  if(typeof SYNC!=="undefined" && SYNC.on()) doPush(false);
}
/* prima lettera libera per una seduta nuova: F, G, H... (T ed E sono di trasferte e picco) */
function sedNuovaChiave(){
  var l="FGHIJKLMNOPQRSUVWXYZ".split("");
  for(var i=0;i<l.length;i++) if(!PLAN[l[i]]) return l[i];
  return null;
}
function sedRiga(x){
  var m=meta(x.n), rx=(x.s||3)+"×"+(x.lo||"?")+(x.hi&&x.hi!==x.lo? "-"+x.hi : "")+(m.sec? " s" : "")+(x.u? " per lato" : "");
  return rx+(x.L? " · "+x.L+" kg" : "")+(x.b? " · banda "+x.b : "");
}
function sedLista(){
  var h='<div class="eyebrow amb">Modifica le sedute</div><h2 style="margin:3px 0 4px">Il tuo piano</h2>'+
    '<div class="xs mut mb8">Ogni modifica entra nello storico delle modifiche al piano: si annulla da Coach, come quelle del coach.</div><div class="card">';
  var tutte=Object.keys(PLAN).filter(function(d){ return !PLAN[d].jolly && !PLAN[d].tb; }).sort(function(a,b){ var r=function(d){ return /^[TE]\d/.test(d)? 2 : d.length; }; return r(a)-r(b) || (a<b?-1:1); });
  tutte.forEach(function(d){ var p=PLAN[d];
    h+='<button class="item" data-a="sedapri" data-d="'+d+'"'+(p.via? ' style="opacity:.55"' : '')+'><div class="badge">'+d+'</div><div class="t"><b>'+esc(p.name)+'</b><span class="xs mut">'+
      (p.via? "tolta · " : p.extra? "facoltativa · " : "")+p.ex.length+" esercizi · "+p.min+" min</span></div><div class=\"ch\">›</div></button>";
  });
  h+='</div><button class="btn mt12" data-a="sednuova">＋ Nuova seduta</button>'+
    '<button class="btn ghost mt8" data-a="x">Chiudi</button>';
  sheet(h);
}
function sedEditor(d){
  var p=PLAN[d]; if(!p) return;
  SED.d=d;
  var base=["A","B","C","D"].indexOf(d)>=0, h='<div class="between"><div class="eyebrow amb">Modifica seduta '+d+'</div><button class="xs b7 c-act" data-a="sedlista">‹ Tutte</button></div>'+
    '<h2 style="margin:3px 0 2px">'+esc(p.name)+'</h2><div class="xs mut mb8">'+p.min+' min · '+esc(p.sede)+(p.extra? ' · facoltativa' : '')+(p.via? ' · tolta dal piano' : '')+'</div>';
  if(p.via) h+='<div class="flag disc"><b>!</b><div>Questa seduta è tolta: non entra nella settimana. Puoi rimetterla.</div></div><button class="btn mt8" data-a="sedrimetti">Rimetti la seduta</button>';
  h+='<div class="card">'+(p.ex.length? p.ex.map(function(x,i){
    return '<div class="sedr"><div class="t"><b>'+esc(x.n)+'</b><span>'+esc(sedRiga(x))+'</span></div><div class="sedb">'+
      '<button data-a="sedsu" data-i="'+i+'" aria-label="Sposta su"'+(i===0?" disabled":"")+'>↑</button>'+
      '<button data-a="sedgiu" data-i="'+i+'" aria-label="Sposta giù"'+(i===p.ex.length-1?" disabled":"")+'>↓</button>'+
      '<button data-a="sedser" data-i="'+i+'" aria-label="Serie e ripetizioni">✎</button>'+
      '<button data-a="sedsost" data-i="'+i+'" aria-label="Sostituisci">⇄</button>'+
      '<button class="via" data-a="sedvia" data-i="'+i+'" aria-label="Togli">✕</button></div></div>';
  }).join("") : '<div class="sm mut">Nessun esercizio: aggiungine uno dalla libreria.</div>')+'</div>';
  h+='<button class="btn pri mt12" data-a="sedagg">＋ Aggiungi esercizio</button>';
  h+='<details class="altro mt12"><summary>Nome, durata, togli la seduta</summary>'+
    '<label class="fld mt8"><span class="eyebrow">Nome</span><input id="sedNome" value="'+esc(p.name)+'"></label>'+
    '<label class="fld"><span class="eyebrow">Durata (min)</span><input type="number" inputmode="numeric" id="sedMin" value="'+p.min+'"></label>'+
    '<button class="btn mt8" data-a="sednome">Salva nome e durata</button>'+
    (!p.via && !/^[TE]\d/.test(d)? '<button class="btn ghost" style="margin-top:8px;color:var(--alert)" data-a="sedtogli">Togli questa seduta dal piano</button>'+
      '<div class="xs mut mt4">'+(base? 'È una delle quattro sedute di base: togliendola la settimana ne chiede una in meno. ' : '')+'Lo storico resta.</div>' : '')+'</details>';
  h+='<button class="btn ghost mt12" data-a="x">Chiudi</button>';
  sheet(h);
}
function sedSerie(i){
  var x=PLAN[SED.d].ex[i]; if(!x) return; SED.n=x.n;
  var m=meta(x.n), num=function(id, et, v){ return '<label class="fld"><span class="eyebrow">'+et+'</span><input type="number" inputmode="numeric" id="'+id+'" value="'+(v==null?"":v)+'"></label>'; };
  sheet('<div class="eyebrow amb">Seduta '+SED.d+'</div><h2 style="margin:3px 0 10px">'+esc(x.n)+'</h2>'+
    '<div class="grid3">'+num("sedS","Serie",x.s)+num("sedLo",m.sec?"Da (s)":"Da (rip.)",x.lo)+num("sedHi",m.sec?"A (s)":"A (rip.)",x.hi)+'</div>'+
    '<div class="xs mut mt8">Il carico lo propone l\'app come sempre, dalle serie che registri.</div>'+
    '<button class="btn pri mt12" data-a="sedserok">Salva</button>'+
    '<button class="btn ghost mt8" data-a="sedapri" data-d="'+SED.d+'">Annulla</button>');
}
/* ---------- scegliere un esercizio: per aggiungere o per sostituire ---------- */
function sedScegli(scopo, n){
  SED.scopo=scopo; SED.n=n||null; SED.q=""; SED.eq="tutti"; SED.stesso=!!n;
  sedPicker();
}
function sedPicker(){
  var p=PLAN[SED.d], dentro=p? p.ex.map(function(x){ return x.n; }) : [], pat=SED.n? libInfo(SED.n).pat : "";
  var lista=libIndice().filter(function(x){ return dentro.indexOf(x.n)<0 && EX[x.n] && !x.tag.risc && x.pat!=="mob" && (SED.eq==="tutti" || x.eq===SED.eq) && (!SED.stesso || !pat || x.pat===pat); });
  var h='<div class="between"><div class="eyebrow amb">'+(SED.scopo==="sost"? "Sostituisci «"+esc(SED.n)+"»" : "Aggiungi alla seduta "+SED.d)+'</div>'+
    '<button class="xs" data-a="sedapri" data-d="'+SED.d+'" style="color:var(--glow);font-weight:700">‹ Indietro</button></div>';
  h+='<input type="search" id="sedq" placeholder="Cerca" value="'+esc(SED.q)+'" class="mt8" aria-label="Cerca un esercizio">';
  h+='<div class="pills" style="flex-wrap:wrap;margin-top:8px">'+[["tutti","Tutti"]].concat(LIB_EQ).map(function(f){ return '<button class="pill'+(SED.eq===f[0]?" on":"")+'" data-a="sedeq" data-v="'+f[0]+'">'+f[1]+'</button>'; }).join("")+
    (pat? '<button class="pill'+(SED.stesso?" on":"")+'" data-a="sedstesso">Stesso schema: '+esc((LIB_PAT[pat]||"").toLowerCase())+'</button>' : '')+'</div>';
  h+='<div id="sedris" class="mt8">'+lista.map(function(x){ var m=meta(x.n), r=libRx(x.n)||extraDef(x.n);
    return '<button class="lpr" data-a="sedsel" data-n="'+esc(x.n)+'" data-s="'+esc(libCerca(x))+'"><div><b>'+esc(x.n)+'</b><br><span>'+esc([libEqNome(x.eq), m.g, LIB_PAT[x.pat]].filter(Boolean).join(" · "))+'</span></div>'+
      '<span>'+(SED.scopo==="sost"? "" : r.s+"×"+r.lo+"-"+r.hi)+'</span></button>'; }).join("")+'</div>';
  if(!lista.length) h+='<div class="sm mut mt12">Nessun esercizio con questo filtro.</div>';
  sheet(h);
  if(SED.q) sedFiltra(SED.q);
}
function sedFiltra(q){
  SED.q=q; q=String(q||"").toLowerCase().trim();
  [].forEach.call(document.querySelectorAll("#sedris .lpr"), function(b){ b.style.display=(!q || b.dataset.s.indexOf(q)>=0)? "" : "none"; });
}
function sedScelto(n){
  var d=SED.d;
  if(SED.scopo==="sost") sedPatch("Seduta "+d+": "+SED.n+" → "+n, [{op:"sostituisci", d:d, n:SED.n, con:n}]);
  else sedPatch("Seduta "+d+": aggiunto "+n, [{op:"add", d:d, ex:exNorm({n:n})}]);
  render(); sedEditor(d); toast(SED.scopo==="sost"? "Sostituito" : "Aggiunto alla seduta "+d);
}
/* dalla scheda di un esercizio: in quale seduta lo metto */
function sedAggiungiA(n){
  var h='<div class="eyebrow amb">Aggiungi a una seduta</div><h2 style="margin:3px 0 10px">'+esc(n)+'</h2><div class="card">';
  giorniTutti().forEach(function(d){ var p=PLAN[d], c=p.ex.some(function(x){ return x.n===n; });
    h+='<button class="item" data-a="'+(c? "sedapri" : "sedaggok")+'" data-d="'+d+'" data-n="'+esc(n)+'"><div class="badge">'+d+'</div><div class="t"><b>'+esc(p.name)+'</b><span class="xs mut">'+
      (c? "c'è già · tocca per modificarla" : p.ex.length+" esercizi · "+p.min+" min")+'</span></div><div class="ch">'+(c? "✓" : "＋")+'</div></button>'; });
  h+='</div><button class="btn mt12" data-a="sednuova" data-n="'+esc(n)+'">＋ In una seduta nuova</button>'+
    '<button class="btn ghost mt8" data-a="x">Annulla</button>';
  sheet(h);
}
function sedNuova(n){
  var k=sedNuovaChiave(); if(!k){ toast("Troppe sedute: togline una prima"); return; }
  var nome=prompt("Nome della seduta "+k, n? "Seduta "+k+" · "+meta(n).g : "Seduta "+k);
  if(nome===null) return;
  sedPatch("Nuova seduta "+k, [{op:"seduta", d:k, name:nome.trim()||("Seduta "+k), min:45, ex:n? [exNorm({n:n})] : []}]);
  render(); sedEditor(k); toast("Seduta "+k+" creata"+(n? " con "+n : ""));
}

document.addEventListener("click", function(ev){
  var el=ev.target.closest("[data-a]"); if(!el) return;
  var a=el.dataset.a, d=SED.d, p=d && PLAN? PLAN[d] : null, i=+el.dataset.i;
  if(a==="sedlista"){ sedLista(); return; }
  if(a==="sedapri"){ sedEditor(el.dataset.d); return; }
  if(a==="sednuova"){ sedNuova(el.dataset.n); return; }
  if(a==="libadd"){ sedAggiungiA(el.dataset.n); return; }
  if(a==="sedaggok"){ SED.d=el.dataset.d; SED.scopo="add"; sedScelto(el.dataset.n); return; }
  if(!p) return;
  if(a==="sedsu"||a==="sedgiu"){ var j=a==="sedsu"? i-1 : i+1; if(j<0 || j>=p.ex.length) return;
    var v=p.ex.map(function(x){ return x.n; }), t=v[i]; v[i]=v[j]; v[j]=t;
    sedPatch("Seduta "+d+": nuovo ordine", [{op:"ordine", d:d, v:v}]); render(); sedEditor(d); return; }
  if(a==="sedvia"){ var n=p.ex[i] && p.ex[i].n; if(!n || !confirm("Togliere «"+n+"» dalla seduta "+d+"?")) return;
    sedPatch("Seduta "+d+": tolto "+n, [{op:"del", d:d, n:n}]); render(); sedEditor(d); toast("Tolto"); return; }
  if(a==="sedser"){ sedSerie(i); return; }
  if(a==="sedserok"){ var s=+document.getElementById("sedS").value, lo=+document.getElementById("sedLo").value, hi=+document.getElementById("sedHi").value;
    if(!(s>=1 && s<=10) || !(lo>=1) || !(hi>=lo)){ toast("Serie da 1 a 10, e «a» non sotto «da»"); return; }
    sedPatch("Seduta "+d+": "+SED.n+" "+s+"×"+lo+"-"+hi, [{op:"set", d:d, n:SED.n, s:s, lo:lo, hi:hi}]); render(); sedEditor(d); toast("Salvato"); return; }
  if(a==="sedsost"){ sedScegli("sost", p.ex[i] && p.ex[i].n); return; }
  if(a==="sedagg"){ sedScegli("add"); return; }
  if(a==="sedeq"){ SED.eq=el.dataset.v; sedPicker(); return; }
  if(a==="sedstesso"){ SED.stesso=!SED.stesso; sedPicker(); return; }
  if(a==="sedsel"){ sedScelto(el.dataset.n); return; }
  if(a==="sednome"){ var nm=document.getElementById("sedNome").value.trim(), mi=+document.getElementById("sedMin").value;
    if(!nm || !(mi>=10 && mi<=180)){ toast("Serve un nome e una durata fra 10 e 180 minuti"); return; }
    sedPatch("Seduta "+d+": nome e durata", [{op:"seduta", d:d, name:nm, min:mi}]); render(); sedEditor(d); toast("Salvato"); return; }
  if(a==="sedtogli"){ if(!confirm("Togliere la seduta "+d+" («"+p.name+"») dal piano? Lo storico resta e puoi rimetterla.")) return;
    if(giorniBase().length<=1 && giorniBase()[0]===d){ toast("È l'ultima seduta di casa: non si toglie"); return; }
    sedPatch("Tolta la seduta "+d, [{op:"togliseduta", d:d}]); render(); sedEditor(d); toast("Seduta tolta"); return; }
  if(a==="sedrimetti"){ sedPatch("Rimessa la seduta "+d, [{op:"rimettiseduta", d:d}]); render(); sedEditor(d); toast("Seduta rimessa"); return; }
});
document.addEventListener("input", function(ev){ var t=ev.target; if(t && t.id==="sedq") sedFiltra(t.value); });

/* ---------- nel briefing: le sedute come sono ora, le modifiche fatte in app, i nomi della libreria ---------- */
function sedTestoCoach(){
  var L=["Sedute del piano, come sono ora (le modifiche in app sono patch come le tue)"];
  giorniTutti().forEach(function(d){ var p=PLAN[d];
    L.push("- "+d+" · "+p.name+" ("+p.min+" min"+(p.extra? ", facoltativa" : "")+"): "+(p.ex.length? p.ex.map(function(x){ return x.n+" "+sedRiga(x); }).join("; ") : "vuota")); });
  var tolte=Object.keys(PLAN).filter(function(d){ return PLAN[d].via; });
  if(tolte.length) L.push("- tolte: "+tolte.join(", "));
  var app=(S.patches||[]).filter(function(pt){ return pt.app; }).slice(-8);
  if(app.length){ L.push(""); L.push("Modifiche fatte in app (ultime "+app.length+")"); app.forEach(function(pt){ L.push("- "+pt.ts+" "+pt.nota); }); }
  L.push(""); L.push("Libreria (nomi esatti per le patch; attrezzi di casa: manubri, bande, torre JOROTO per trazioni e dip, corpo libero)");
  LIB_EQ.forEach(function(e){
    var nomi=libTutti().filter(function(n){ var i=libInfo(n); return i.eq===e[0] && i.pat!=="mob"; }).sort(function(a,b){ return a.localeCompare(b, "it"); });
    L.push("- "+e[1]+": "+nomi.join(", "));
  });
  return L;
}
