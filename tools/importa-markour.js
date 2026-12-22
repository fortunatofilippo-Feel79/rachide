/* ============================================================
   IMPORT DELLA LIBRERIA MARKOUR
   Converte la libreria di esercizi ricavata dallo studio del profilo
   Instagram @_markour_ (pacchetto del 20/12/2026, esercizi.json) nel
   file dell'app js/41-markour-dati.js e scrive il report di import
   docs/MARKOUR_IMPORT.md.

   Uso:
     node tools/importa-markour.js <percorso di esercizi.json>
        importa una versione nuova: toglie le note personali (vedi sotto),
        salva la copia pubblica in dati/markour/esercizi.json e rigenera
     node tools/importa-markour.js
        rigenera dalla copia pubblica dati/markour/esercizi.json
     node tools/importa-markour.js --controlla
        fallisce se i file generati non sono allineati alla copia pubblica

   Reimportare e' idempotente: stessi dati = stessi file. Lo storico delle
   sedute non sta qui (e' sul telefono e sul foglio) e riferisce id
   dell'esercizio + nome del gradino: un import non lo tocca mai.

   Regola ferrea del pacchetto: non inventare nulla su Markour.
   I campi sorgente restano come sono. Quello che aggiunge Rachide sta
   in «rx» e ogni valore dice da dove viene:
     o:"markour"  letto dal dosaggio o dal criterio dichiarato (con il testo)
     o:"rachide"  scelta di Rachide dove i contenuti tacciono (con il perche')
   Note personali: il repository e' pubblico. Le osservazioni rivolte a
   Filippo nelle note di sicurezza sono aggiunte dello studio, non contenuti
   di Markour: si tolgono dalla copia pubblica (la clausola o la frase che le
   contiene). La cautela resta nei flag (spalle, polsi, ...) che l'app applica.
   Se di una nota non resta niente, la nota e' «non specificato nei contenuti».
   ============================================================ */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const RADICE = path.join(__dirname, '..');
const PUBBLICA = path.join(RADICE, 'dati', 'markour', 'esercizi.json');
const METODO = path.join(RADICE, 'dati', 'markour', 'alimentazione-e-abitudini.md');
const USCITA = path.join(RADICE, 'js', '41-markour-dati.js');
const REPORT = path.join(RADICE, 'docs', 'MARKOUR_IMPORT.md');
const PACCHETTO = '20/12/2026';

const CATEGORIE = ['spinta', 'trazione', 'gambe', 'core', 'mobilità', 'skill'];
const LIVELLI = ['base', 'intermedio', 'avanzato'];
const EVIDENZE = ['dichiarato', 'mostrato'];
const NS = 'non specificato nei contenuti';

/* ---------- scelte di Rachide, scritte una per una con il perche' ---------- */

/* range di Rachide dove Markour non dichiara numeri: gli stessi della libreria
   di casa (js/31-libreria.js: tenute 3 × 15-30 s, complementari 3 × 8-12) */
const RANGE_RACHIDE = { reps: { s: 3, lo: 8, hi: 12 }, secondi: { s: 3, lo: 15, hi: 30 } };
/* per la mobilita' senza serie dichiarate: una sola serie */
const SERIE_MOBILITA = 1;

/* percorsi a lungo termine (prompt §4): le skill + dragon flag e pistol squat */
const PERCORSI = ['handstand-verticale', 'handstand-push-up', 'planche', 'reverse-planche', 'front-lever', 'back-lever', 'l-sit', 'one-arm-pull-up', 'dragon-flag', 'pistol-squat'];
/* catene non dichiarate nei contenuti: il percorso si vede ma non si attiva finche'
   il coach non scrive una catena. Dalla 5.15 (fase 2, approvata il 22/12/2026) resta
   solo la reverse planche: le fonti non danno una progressione condivisa. */
const CATENA_DA_DEFINIRE = ['reverse-planche'];
const CATENA_NOTA = {
  'reverse-planche': 'Le fonti consultate non danno una progressione condivisa e Markour la mostra senza varianti: la catena del coach si scrive quando arrivi al Back lever, gradino «Advanced tuck», a 4 × 15 s.'
};

/* ---------- catene del coach (5.15, fase 2 approvata il 22/12/2026) ----------
   Markour dichiara i livelli delle skill (Beginner → Final) con la dose (isometriche
   8-15 s x 4-5, dinamiche 3-5 x 4-5) e un cue per skill, ma non le varianti ne' i
   criteri. I gradini qui sotto sono le progressioni standard a corpo libero (fonti
   divulgative, non studi): ogni gradino porta l'origine, «catena del coach» o Markour
   dove lui lo dichiara. Dose: quella di Markour (si parte da 4 serie); un range diverso
   lo dice il gradino (r). Passaggio: doppia progressione di Rachide (criterio non dichiarato). */
const CC = 'catena del coach';
const CRIT_COACH = 'non specificato nei contenuti: vale la doppia progressione di Rachide';
const FONTI_CATENA = {
  'l-sit': [['GMB, L-sit', 'https://gmb.io/l-sit/'], ['Antranik, static holds', 'https://antranik.org/progression-exercises-for-static-holds/']],
  'planche': [['CrossFit, planche progressions', 'https://www.crossfit.com/essentials/planche-progressions'], ['Antranik, static holds', 'https://antranik.org/progression-exercises-for-static-holds/'], ['Fitness Volt, planche', 'https://fitnessvolt.com/calisthenics/planche/']],
  'front-lever': [['Breaking Muscle, front lever', 'https://breakingmuscle.com/fitness/how-to-build-up-to-the-front-lever'], ['Fitness Volt, front lever', 'https://fitnessvolt.com/front-lever-guide/']],
  'back-lever': [['Breaking Muscle, back lever', 'https://breakingmuscle.com/how-to-build-up-to-the-back-lever/'], ['Fitness Volt, back lever', 'https://fitnessvolt.com/calisthenics/back-lever/']],
  'one-arm-pull-up': [['Fitness Volt, one arm pull-up', 'https://fitnessvolt.com/calisthenics/one-arm-pull-up/'], ['Antranik, one arm pull-up', 'https://antranik.org/one-arm-pullup/']]
};
/* [nome, origine, esecuzione, cosa cambia, range diverso dalla dose di Markour] */
const CATENE_COACH = {
  'l-sit': [
    ['L-sit con i talloni a terra', CC, ['Alle parallele della torre, braccia tese e scapole basse (cue di Markour: scapole depresse).', 'Gambe tese in avanti, talloni a terra: sposta sulle mani tutto il peso che riesci.', 'Mantieni la posizione e respira.'], 'Primo gradino: le gambe restano appoggiate.'],
    ['Tuck sit', 'dichiarato', ['Alle parallele della torre (scelta del coach), braccia tese vicino al corpo.', 'Ginocchia raccolte al petto e piedi staccati: avvicina la schiena quanto più possibile e mantieni la posizione (dichiarato nel Tuck Sit).'], 'Dichiarato da Markour come regressione della L-sit: i piedi si staccano.'],
    ['L-sit a una gamba', CC, ['Come nel tuck sit, poi distendi una gamba in avanti; l\'altra resta raccolta.', 'Cambia gamba a ogni serie. Mantieni la posizione.'], 'Una gamba tesa.'],
    ['L-sit completa', 'dichiarato', ['Gambe tese e unite in avanti, all\'altezza delle anche.', 'Scapole depresse per tutta la tenuta (cue dichiarato).'], 'Due gambe tese: la L-sit di Markour.']
  ],
  'planche': [
    ['Planche lean', CC, ['In posizione di piegamento, braccia tese, mani girate in fuori o all\'indietro.', 'Porta le spalle oltre le mani, quanto ti permettono i polsi, e mantieni.', 'Scapole protratte e depresse (cue di Markour); glutei contratti (dichiarato da Markour nel planche lean).'], 'Primo gradino: i piedi restano a terra.'],
    ['Tuck planche', CC, ['Alle parallele o a terra, braccia tese: ginocchia al petto e piedi staccati.', 'Bacino all\'altezza delle spalle; scapole protratte e depresse. Mantieni.'], 'Tutto il peso sulle mani.'],
    ['Advanced tuck planche', CC, ['Come la tuck, ma la schiena è piatta e le anche si aprono: ginocchia sotto il bacino.', 'Mantieni.'], 'Schiena piatta: la leva si allunga.'],
    ['Straddle planche', CC, ['Gambe tese e divaricate, corpo orizzontale.', 'Mantieni.'], 'Gambe tese, aperte.'],
    ['Planche completa', 'dichiarato', ['Gambe tese e unite, corpo orizzontale.', 'Scapole protratte e depresse (cue dichiarato in tutti i post skills).'], 'La planche di Markour.']
  ],
  'front-lever': [
    ['Scapular pull-up alla sbarra', CC, ['Appeso a braccia tese, tira le spalle in basso e indietro senza piegare i gomiti; torna giù controllato.'], 'Preparazione: scapole forti prima delle tenute.', { u: 'reps', lo: 8, hi: 12, s: 3 }],
    ['Tuck front lever', CC, ['Appeso, braccia tese: spalle in basso, ginocchia al petto, schiena orizzontale.', 'Gomiti tesi (cue di Markour). Mantieni.'], 'Prima tenuta orizzontale.'],
    ['Advanced tuck front lever', CC, ['Come la tuck, con la schiena piatta e le anche aperte.', 'Mantieni.'], 'Schiena piatta.'],
    ['Front lever a una gamba', CC, ['Una gamba tesa, l\'altra raccolta; cambia gamba a ogni serie.', 'Mantieni.'], 'Una gamba tesa.'],
    ['Straddle front lever', CC, ['Gambe tese e divaricate, corpo orizzontale.', 'Mantieni.'], 'Gambe tese, aperte.'],
    ['Front lever completo', 'dichiarato', ['Corpo orizzontale, gambe unite.', 'Gomiti tesi per tutta la tenuta (cue dichiarato).'], 'Il front lever di Markour.']
  ],
  'back-lever': [
    ['German hang', CC, ['Alla sbarra, passa le gambe tra le braccia e scendi dietro finché senti allungare davanti le spalle; piedi a terra se serve.', 'Mantieni senza dolore, poi risali dallo stesso giro.'], 'Preparazione: l\'estensione della spalla sotto carico.', { u: 'secondi', lo: 10, hi: 20, s: 3 }],
    ['Tuck back lever', CC, ['Dal german hang, porta il corpo orizzontale a pancia in giù con le ginocchia al petto.', 'Scapole depresse, niente anteposizione eccessiva delle spalle (cue di Markour). Mantieni.'], 'Prima tenuta orizzontale.'],
    ['Advanced tuck back lever', CC, ['Come la tuck, con la schiena piatta e le anche aperte.', 'Mantieni.'], 'Schiena piatta.'],
    ['Back lever a una gamba', CC, ['Una gamba tesa, l\'altra raccolta; cambia gamba a ogni serie.', 'Mantieni.'], 'Una gamba tesa.'],
    ['Straddle back lever', CC, ['Gambe tese e divaricate, corpo orizzontale.', 'Mantieni.'], 'Gambe tese, aperte.'],
    ['Back lever completo', 'dichiarato', ['Corpo orizzontale a pancia in giù, gambe unite.', 'Scapole depresse, niente anteposizione eccessiva delle spalle (cue dichiarato).'], 'Il back lever di Markour.']
  ],
  'one-arm-pull-up': [
    ['Pull-up esplosivo con fermo', 'dichiarato', ['Trazione esplosiva con fermo di 2 secondi (gradino 2 della scheda Pull-up di Markour).', 'Dopo le 10 trazioni, prima dell\'australian a un braccio: è l\'ordine della catena di trazione ricostruita dai contenuti (metodo §11.3).'], 'Primo gradino: la trazione diventa veloce, con il fermo.'],
    ['Australian a un braccio alla torre', 'dichiarato', ['Rematore inverso alla torre con un braccio solo, corpo rigido; l\'altra mano sul petto.', 'Dichiarato da Markour come regressione (One Arm Ring Australian Pull Ups); alla torre al posto degli anelli (scelta del coach).'], 'Orizzontale, a un braccio.'],
    ['Archer pull-up', CC, ['Trazione con presa larga: sali verso una mano, l\'altro braccio resta quasi teso sulla sbarra.', 'Alterna il lato a ogni ripetizione.'], 'Un braccio lavora, l\'altro aiuta poco.'],
    ['Trazione a un braccio assistita', CC, ['Una mano sulla sbarra, l\'altra su un asciugamano o una banda appesa più in basso: aiuta il meno possibile.'], 'L\'aiuto passa a una presa più bassa.'],
    ['Negativa a un braccio', CC, ['Parti in alto con un braccio (sali con due) e scendi in almeno 5 secondi.'], 'Solo la discesa, senza aiuto.'],
    ['Trazione a un braccio', 'dichiarato', ['Trazione completa con un solo braccio.', 'Scapole depresse (cue dichiarato: «OAP: scapole depresse»).'], 'La OAP di Markour.']
  ]
};

/* prerequisiti dei percorsi del coach (5.15). Le voci con id leggono la libreria Markour e
   il piano (rachide); test: una prova che segni nella scheda; via: il via libera che segni
   tu; reflusso: la media dei 7 giorni dell'app. o: chi ha deciso la voce. */
const VIA_SPALLE = { via: 'spalle', o: 'coach', testo: 'Via libera spalle di un professionista, con la data',
  lettura: 'lo segni tu nella scheda, una volta per tutti i percorsi col flag spalle (regola del coach)' };
const VIA_ESTENSIONE = { via: 'estensione', o: 'coach', testo: 'Via libera che nomina l\'estensione della spalla a fine corsa',
  lettura: 'il German hang e il back lever la caricano: serve un via libera che la nomini, oltre a quello per le spalle (regola del coach)' };
const TEST_PARALLELE = { test: 'parallele', u: 'secondi', min: 30, o: 'coach', rachide: ['Tenuta alle parallele'], testo: 'Tenuta alle parallele: 30 s in una serie, senza dolore a polsi e spalle',
  lettura: 'braccia tese alle parallele della torre, scapole basse: vale la Tenuta alle parallele del piano o un test che segni nella scheda (catena del coach)' };
/* la L-sit chiede mobilita' in flessione e flessibilita' dietro le cosce (dichiarato, senza numero):
   la misura e' il Pike hold di Markour, il minimo del range Rachide */
const TEST_PIKE = { test: 'pike', id: 'tuck-sit-l-sit', gi: 2, u: 'secondi', min: 15, o: 'coach', testo: 'Pike hold con le ginocchia distese: 15 s',
  lettura: 'Markour dichiara per la L-sit la mobilità in flessione e la flessibilità dietro le cosce, senza un numero: la misuro col suo Pike hold (piedi su un rialzo, ginocchia distese), 15 s, il minimo del range Rachide; vale il test nella scheda o il gradino Pike Hold registrato (regola del coach)' };
const PREREQ_COACH = {
  'l-sit': [TEST_PARALLELE, TEST_PIKE,
    { u: 'secondi', min: 45, serie: 3, o: 'coach', rachide: ['Plank braccia avanzate'], testo: 'Plank braccia avanzate 3 × 45 s',
      lettura: 'tre serie da almeno 45 s nella stessa seduta del piano (catena del coach)' }],
  'planche': [
    { id: 'push-up', u: 'reps', min: 15, o: 'coach', rachide: ['Push-up'], testo: '15 push-up in una serie', lettura: 'il traguardo Markour del full body intermedio, usato come base (catena del coach)' },
    { id: 'dip', u: 'reps', min: 15, o: 'coach', rachide: ['Dip alle parallele'], testo: '15 dip in una serie', lettura: 'il traguardo Markour del full body intermedio, usato come base (catena del coach)' },
    TEST_PARALLELE, VIA_SPALLE],
  'front-lever': [
    { id: 'pull-up', u: 'reps', min: 10, o: 'coach', rachide: ['Trazioni alla sbarra'], testo: '10 trazioni alla sbarra in una serie', lettura: 'il numero dichiarato da Markour per le trazioni (prerequisito del full body intermedio), dentro il range delle fonti sul front lever, 8-10 (catena del coach)' },
    { id: 'australian-pull-up', u: 'reps', min: 15, o: 'coach', rachide: ['Rematore inverso alla torre'], testo: '15 rematori inversi alla torre in una serie', lettura: 'il traguardo Markour dell\'australian (catena del coach)' },
    VIA_SPALLE],
  'back-lever': [
    { id: 'pull-up', u: 'reps', min: 10, o: 'coach', rachide: ['Trazioni alla sbarra'], testo: '10 trazioni alla sbarra in una serie', lettura: 'come per il front lever: il numero dichiarato da Markour (catena del coach)' },
    VIA_SPALLE, VIA_ESTENSIONE],
  'one-arm-pull-up': [
    { id: 'pull-up', u: 'reps', min: 10, o: 'coach', rachide: ['Trazioni alla sbarra'], testo: '10 trazioni alla sbarra in una serie', lettura: 'nella catena di trazione ricostruita dai contenuti le 10 trazioni vengono prima del pull-up esplosivo, primo gradino (metodo §11.3; catena del coach)' },
    { id: 'australian-pull-up', u: 'reps', min: 15, o: 'coach', rachide: ['Rematore inverso alla torre'], testo: '15 rematori inversi alla torre in una serie', lettura: 'il traguardo Markour dell\'australian (catena del coach)' },
    VIA_SPALLE],
  'handstand-verticale': [VIA_SPALLE],
  'dragon-flag': [
    { u: 'secondi', min: 30, serie: 3, o: 'coach', rachide: ['Hollow hold'], testo: 'Hollow hold 3 × 30 s',
      lettura: 'tre serie da almeno 30 s nella stessa seduta del piano: il dragon flag carica la zona lombare, e con la scoliosi i carichi lombari restano moderati (regola del coach)' },
    { reflusso: 0.5, o: 'coach', testo: 'Reflusso in bersaglio: media dei 7 giorni ≤ 0,5',
      lettura: 'il dragon flag comprime l\'addome: entra quando il bruciore è in bersaglio (regola del coach)' }]
};

/* esercizi in cui il dosaggio generale non vale per ogni gradino: valgono i dosaggi dei gradini */
const SOLO_GRADINI = {
  'dragon-flag': 'il dosaggio dichiarato e\' per step (3x10, 3x15 sec, 3x10, 3x10)',
  'side-plank': 'i dosaggi dichiarati sono per due varianti del protocollo bacino (hip dips, piede su sedia)',
  'handstand-push-up': 'il dosaggio dichiarato coincide con i criteri di ogni step'
};

/* prerequisiti per attivare un percorso (prompt §4). Il gradino 1 dell'HSPU e' il
   prerequisito: si attiva quando e' soddisfatto e si parte dal gradino 2. */
const PREREQUISITI = {
  'handstand-push-up': {
    da: 0, parte: 1,
    voci: [
      { id: 'v-push-up', gi: 0, u: 'reps', min: 20, rachide: ['Pike push-up'],
        testo: '20 V-push ups',
        lettura: 'vale una serie da 20 al V-push up a terra (libreria Markour) o al Pike push-up del piano, che è lo stesso esercizio (equivalenza Rachide)' },
      { id: 'handstand-verticale', gidal: 4, u: 'secondi', min: 15,
        testo: '15-30 secondi in verticale',
        lettura: 'vale una tenuta da 15 secondi in verticale completa: gradino 5 o successivo del percorso Verticale (lettura Rachide del requisito)' },
      VIA_SPALLE
    ]
  }
};

/* traguardo dichiarato (metodo §2, 2022): prerequisiti del full body intermedio esplosivo.
   I numeri sono di Markour; come si contano nei log e' lettura Rachide (lettura). */
const TRAGUARDI = [{
  k: 'full-body-intermedio', nome: 'Full body intermedio esplosivo',
  fonte: 'metodo-markour.md §2 (contenuti 2022)',
  voci: [
    { id: 'push-up', u: 'reps', min: 15, testo: '15/20 push ups', lettura: 'conta il limite basso dichiarato (15), in una serie', rachide: ['Push-up'] },
    { id: 'dip', u: 'reps', min: 15, testo: '15 dips', lettura: 'in una serie', rachide: ['Dip alle parallele'] },
    { id: 'handstand-push-up', gidal: 1, u: 'reps', min: 8, testo: '8 handstand push ups', lettura: 'in una serie, dal gradino 2 (al muro) in su' },
    { id: 'pull-up', u: 'reps', min: 10, testo: '10 pull ups', lettura: 'in una serie', rachide: ['Trazioni alla sbarra'] },
    { id: 'australian-pull-up', u: 'reps', min: 15, testo: '15 Australian chin ups', lettura: 'in una serie; a casa vale il rematore inverso alla torre (equivalenza Rachide)', rachide: ['Rematore inverso alla torre'] },
    { id: 'squat-jump', u: 'reps', min: 10, testo: '10 squat jumps', lettura: 'in una serie' }
  ]
}];

/* l'esercizio Markour e quello di Rachide sono lo stesso movimento: lo storico resta
   sul nome di Rachide, la scheda Markour lo indica (equivalenza Rachide) */
const EQUIVALENTI = {
  'push-up': ['Push-up'],
  'v-push-up': ['Pike push-up'],
  'dip': ['Dip alle parallele'],
  'pull-up': ['Trazioni alla sbarra'],
  'chin-up': ['Chin-up (presa supina)'],
  'australian-pull-up': ['Rematore inverso alla torre'],
  'plank': ['Plank'],
  'side-plank': ['Side plank'],
  'hollow-body': ['Hollow hold'],
  'bird-dog': ['Bird-dog con pausa 3s'],
  'hip-thrust-monopodalico': ['Hip thrust a una gamba'],
  'hip-hinge-monopodalico': ['Hip hinge una gamba'],
  'affondo-bulgaro': ['Bulgarian split squat 3s'],
  'leg-raises': ['Leg raise appeso']
};

/* attrezzatura di casa (docs/ISTRUZIONI_COACH.md): manubri, bande, torre JOROTO
   (trazioni, dip, knee raise), corpo libero. Solo dove manca qualcosa. */
const CASA = {
  'hips-pull-anelli': { ok: false, manca: 'anelli' },
  'stretching-partner': { ok: false, manca: 'un partner' },
  'one-leg-slider': { ok: null, manca: 'slider o pavimento scorrevole' },
  'rilascio-trigger-pallina': { ok: null, manca: 'pallina da tennis' },
  'australian-pull-up': { ok: true, nota: 'gli anelli non ci sono: a casa lo stesso movimento è il Rematore inverso alla torre' }
};

/* esercizi che restano in libreria ma non si propongono e non si registrano */
const NON_PROPONIBILI = {
  'corsa-tecnica': 'Corsa sconsigliata dal medico per il reflusso (docs/ISTRUZIONI_COACH.md): la scheda resta da leggere.',
  'sit-up-crunch': 'Sconsigliato nel metodo (dichiarato da Markour): al suo posto le alternative dichiarate.',
  'test-bacino-rigido': 'È un autotest, non un esercizio da registrare.'
};

/* flag di sicurezza. Prima quelli letti nelle note di sicurezza (parole chiave),
   poi quelli obbligatori del pacchetto (prompt §4), poi il reflusso di Rachide
   (regola 52: niente testa in giu' o addome compresso entro 2 ore dal pasto). */
const FLAG_PAROLE = [
  ['spalle', /spall/i], ['polsi', /pols/i], ['gomiti', /gomit/i], ['lombare', /lombar/i], ['impatto', /impatto|lassit|pliometr/i]
];
const FLAG_PACCHETTO = {
  'handstand-verticale': ['spalle', 'polsi'], 'handstand-push-up': ['spalle', 'polsi'],
  'planche': ['spalle', 'gomiti', 'polsi'], 'reverse-planche': ['spalle', 'gomiti', 'polsi'],
  'front-lever': ['spalle', 'gomiti', 'polsi'], 'back-lever': ['spalle', 'gomiti', 'polsi'],
  'dip': ['spalle'], 'squat-jump': ['impatto']
};
/* parole chiave che citano la spalla senza dire che e' carica: il flag non serve */
const FLAG_TOGLI = {
  'push-up': { spalle: 'la nota rimanda ai contenuti sul dolore alla spalla, non dice che l\'esercizio la carichi' },
  'apertura-petto-mani-dietro': { spalle: 'la nota dice la zona che si allunga (petto/spalle), non un carico' },
  'stretch-petto-porta': { spalle: 'la nota dice la zona che si allunga (petto/spalle), non un carico' }
};
const FLAG_AGGIUNGI = {
  'v-push-up': { spalle: 'nota di sicurezza: «carico su spalle in flessione»' },
  'one-arm-pull-up': { gomiti: 'nota di sicurezza: «carico massimale su spalla e gomito»' },
  'pike-spalle-sedia': { spalle: 'spinta in alto a testa in giù, come il V-push up (scelta Rachide)' },
  'superman-push-up': { spalle: 'push-up con stacco delle mani (note di sicurezza del metodo)' },
  'reverse-plank-lean': { spalle: 'le note del README del pacchetto la segnano fra i carichi su spalle e polsi', polsi: 'come sopra' },
  'breakdance-abs': { spalle: 'le note del README del pacchetto lo segnano fra i carichi su spalle e polsi', polsi: 'come sopra' },
  'circuito-brucia-grassi': { impatto: 'salti e rimbalzi (esecuzione dichiarata)' }
};
const REFLUSSO = {
  testa: ['handstand-verticale', 'handstand-push-up', 'v-push-up', 'pike-spalle-sedia', 'push-up', 'superman-push-up', 'planche', 'tuck-sit-l-sit'],
  addome: ['dragon-flag', 'hollow-body', 'compressioni', 'leg-raises', 'plank', 'side-plank', 'tuck-sit-l-sit', 'l-sit', 'ground-crunch',
    'victorian-abs', 'breakdance-abs', 'mountain-climbers', 'bird-dog', 'sit-up-crunch', 'hip-hinge-monopodalico', 'bear-crawl-shoulder-taps', 'quadrupedia',
    /* 5.15: la posizione del bambino comprime l'addome (piano di integrazione approvato il 22/12/2026) */
    'child-pose-avambracci']
};

/* blocchi di mobilita' e postura (prompt §7): esercizi e dosaggi dalla libreria, frequenze
   dal metodo. Nella fase 1 si possono fare e spuntare; non entrano in Oggi. */
const BLOCCHI = [
  { k: 'gobba', nome: 'Routine gobba', freq: 'almeno 3 volte a settimana', freqFonte: 'metodo-markour.md §6, Postura [D]',
    voci: [['wall-slides', 0, 'rinforzo'], ['rotazioni-pugni-seduto', 0, 'rinforzo'], ['reverse-tabletop', 0, 'rinforzo'],
      ['apertura-petto-mani-dietro', 0, 'allungamento'], ['stretch-petto-porta', 0, 'allungamento'], ['child-pose-avambracci', 0, 'allungamento']] },
  { k: 'bacino', nome: 'Protocollo bacino', freq: NS, freqFonte: 'metodo-markour.md §11.6: la frequenza non è dichiarata',
    voci: [['test-bacino-rigido', 0, 'autotest'], ['side-plank', 1, 'lato rigido'], ['side-lying-leg-lifts', 0, 'lato rigido'],
      ['side-plank', 2, 'lato rigido'], ['affondo-bulgaro', 0, 'lato rigido'], ['bear-crawl-shoulder-taps', 0, 'lato rigido']] },
  { k: 'quotidiano', nome: 'Correttivo quotidiano', freq: 'ogni giorno', freqFonte: 'dosaggio dichiarato della retrazione del mento',
    nota: 'Nel protocollo «rimetti a posto il corpo» ogni esercizio dura 30-60 secondi ed è ripetuto 5-6 volte. Nella libreria è identificata solo la retrazione del mento: gli altri esercizi del protocollo non sono specificati nei contenuti letti.',
    voci: [['retrazione-mento', 0, 'collo']] }
];

/* ---------- esercizi Markour nel ripianificatore (5.13, 20/12/2026) ----------
   Approvato il 20/12/2026: aggiungere gli esercizi Markour al piano, tenendo l'equilibrio
   dei gruppi e gli attrezzi del giorno. Entrano come esercizi della libreria di Rachide
   (storico in S.log, contano nelle serie per gruppo) quelli a corpo libero che danno al
   ripianificatore una scelta in piu' fuori casa, o il passo dopo in una catena.
   Testo: SOLO dalla scheda Markour, per puntatore, e lo strumento lo verifica:
     g0 = progressioni[gi].esecuzione[0], x0 = esecuzione[0], e1 = errori_comuni[1], c2 = cue_tecnici[2]
   (si toglie solo la nota fra parentesi in fondo, che dice dove e' mostrato: resta nella scheda).
   Tutto il resto e' regola Rachide e la scheda lo dice: gruppo, tipo, schema, livello, serie
   e ripetizioni, zone da non sentire, tempi e respiro, errori dove Markour non ne indica,
   dove entra nel ripianificatore. Muscoli: solo quelli della scheda Markour (MUSCOLI). */
const MUSCOLI = { pettorali: 'petto', tricipiti: 'tricipiti', 'deltoidi anteriori': 'spalle_ant', core: 'addome', quadricipiti: 'quadricipiti',
  glutei: 'glutei', bicipiti: 'bicipiti', spalle: 'spalle_ant', 'gluteo medio': 'glutei' };
const Z = { spalle: ['spalla_sx', 'spalla_dx'], polsi: ['polso_sx', 'polso_dx'], gomiti: ['gomito_sx', 'gomito_dx'], ginocchia: ['ginocchio_sx', 'ginocchio_dx'] };
const PIANIFICATORE = [
  { n: 'Archer push-up', id: 'push-up', gi: 1, da: 'Push-up',
    corpo: [['Braccia', 'g0']], err: [['e1', 'c2']],
    g: 'Petto', t: 'compl', pat: 'spo', liv: 3, uni: true, rx: [3, 5, 10], av: ['rifl'], no: Z.spalle.concat(Z.polsi),
    m: ['petto', 'tricipiti'], m2: ['spalle_ant', 'addome'], ind: ['Tricipiti', 'Spalle'],
    rxPerche: 'dentro il dosaggio dichiarato per l\'ipertrofia (5-15 × 3-5), in basso perché si contano per lato',
    rachide: ['il resto della tecnica è quella del Push-up', 'flag reflusso come il push-up della libreria Markour'],
    dopo: { da: 'Push-up piedi rialzati', riparti: 'riparti da 3×5 per lato; fastidio a spalla o polso: torni ai Push-up piedi rialzati' },
    dove: 'passo dopo i Push-up piedi rialzati (catena del coach, nell\'ordine dei gradini Markour); non riempie le sedute finché non è nel piano' },
  { n: 'Dip tra due sedie', id: 'dip', gi: 0, da: 'Dip alle parallele',
    corpo: [['Mani', 'g0']], err: [],
    g: 'Tricipiti', t: 'comp', pat: 'dip', liv: 3, rx: [3, 5, 10], av: ['spalla'], no: Z.spalle.concat(Z.gomiti, Z.polsi, ['costole']),
    m: ['tricipiti', 'petto'], m2: ['spalle_ant'], ind: ['Petto', 'Spalle'],
    rxPerche: 'lo stesso range dei Dip alle parallele, così lo storico si confronta (Markour non dichiara un dosaggio)',
    rachide: ['due sedie stabili e uguali, appoggiate al muro, che non si muovono: provale prima di caricarle', 'il resto della tecnica è quella dei Dip alle parallele'],
    sostituisce: ['Dip alle parallele'],
    dove: 'fuori casa al posto dei Dip alle parallele: stesso movimento, stesso gruppo' },
  { n: 'Pistol squat assistito', id: 'pistol-squat', gi: 0,
    corpo: [['Appoggio', 'g0'], ['Piede', 'R:Tutta la pianta a terra, peso fra il centro del piede e il tallone.'],
      ['Gamba libera', 'R:Tesa in avanti, sollevata quanto basta per non toccare terra.'], ['Busto', 'R:Un po\' inclinato in avanti per bilanciare, schiena lunga.']],
    mov: [['Discesa', '2-3 s', 'inspira', 'x0'], ['Ampiezza', '', '', 'x1'], ['Risalita', '1-2 s', 'espira', 'R:Spingi con il tallone della gamba d\'appoggio: le sedie servono all\'equilibrio, non a tirarti su.']],
    errR: [['Il ginocchio cade verso l\'interno', 'Ginocchio in linea con il secondo dito del piede; scendi meno finché resta lì.'],
      ['Tiri con le braccia più che spingere con la gamba', 'Mani leggere sulle sedie: se non sali senza tirare, accorcia la discesa.']],
    g: 'Gambe', t: 'compl', pat: 'aff', liv: 2, uni: true, rx: [3, 6, 10], av: [], no: Z.ginocchia,
    m: ['quadricipiti', 'glutei'], m2: ['addome'],
    rxPerche: 'dentro il dosaggio dichiarato per l\'ipertrofia (5-15 × 3-5), contate per gamba',
    rachide: ['tempi e respiro', 'gli errori della sezione 4 (Markour non ne indica)'],
    riempi: { Gambe: ['bande', 'corpo'] },
    dove: 'fuori casa fra gli esercizi che riempiono le gambe, dopo quelli che c\'erano' },
  { n: 'Curl con la sedia', id: 'curl-sedia-bicipiti', gi: 0, da: 'Curl bicipiti manubri',
    corpo: [['Carico', 'x0']], err: [],
    g: 'Bicipiti', t: 'iso', pat: 'braccia', liv: 1, rx: [3, 8, 12], av: [], no: Z.gomiti.concat(Z.polsi),
    m: ['bicipiti'], m2: [],
    rxPerche: 'dentro il dosaggio dichiarato del workout con sedie (5-15 × 3-6)',
    rachide: ['una sedia solida e leggera, presa salda sul sedile o sulle gambe della sedia', 'il resto della tecnica è quella del Curl bicipiti manubri'],
    riempi: { Bicipiti: ['corpo'] },
    dove: 'fuori casa senza bande fra gli esercizi che riempiono i bicipiti, dopo il Curl isometrico asciugamano' },
  { n: 'Bear crawl con tocchi alle spalle', id: 'bear-crawl-shoulder-taps', gi: 0,
    corpo: [['Posizione', 'x0'], ['Mani', 'R:Sotto le spalle, dita aperte.'], ['Ginocchia', 'R:Sotto le anche, sollevate di pochi centimetri.'],
      ['Schiena', 'R:Piatta come un tavolo: il bacino non sale e non ruota.']],
    mov: [['Tocco', '1 s', 'espira', 'R:Una mano lascia terra, tocca la spalla opposta e torna giù; poi l\'altra. Ogni tocco è una ripetizione.']],
    errR: [['Il bacino ruota a ogni tocco', 'Piedi un po\' più larghi e tocco più lento: il bacino resta fermo.'],
      ['Le ginocchia toccano terra', 'Restano sollevate di pochi centimetri per tutta la serie.']],
    g: 'Core', t: 'core', pat: 'core', liv: 2, rx: [3, 10, 15], rxO: 'markour', av: ['rifl'], no: Z.polsi,
    m: ['addome'], m2: ['spalle_ant', 'glutei'],
    rachide: ['tempi e respiro', 'ogni tocco conta una ripetizione', 'gli errori della sezione 4 (Markour non ne indica)', 'flag reflusso come nella libreria Markour'],
    riempi: { Core: ['bande', 'corpo'] },
    dove: 'fuori casa fra gli esercizi che riempiono il core, dopo quelli che c\'erano' }
];

/* il testo di un puntatore, verificato: mai «non specificato», mai inventato */
function testoMk(e, gi, k, punto) {
  if (/^R:/.test(k)) return k.slice(2);
  const tipo = k[0], i = +k.slice(1);
  const src = { g: (e.progressioni[gi] || {}).esecuzione, x: e.esecuzione, e: e.errori_comuni, c: e.cue_tecnici }[tipo];
  const t = src && src[i];
  if (!t || /non specificat/i.test(t)) throw new Error('ripianificatore: ' + e.id + ' ' + k + ' non ha testo nella scheda');
  const s = t.replace(/\s*\([^()]*\)\s*\.?\s*$/, '').replace(/\.\s*$/, '').trim();
  return punto === false ? s : s + '.';
}
/* la nota fra parentesi che la scheda mette in fondo alla riga (dove e' mostrato o dichiarato) */
function doveMostrato(e, gi, k) {
  if (/^R:/.test(k)) return '';
  const src = { g: (e.progressioni[gi] || {}).esecuzione, x: e.esecuzione, e: e.errori_comuni, c: e.cue_tecnici }[k[0]];
  const m = String((src || [])[+k.slice(1)] || '').match(/\(([^()]*)\)\s*\.?\s*$/);
  return m ? m[1] : '';
}
function pianificatore(L) {
  return PIANIFICATORE.map(p => {
    const e = L.find(x => x.id === p.id);
    if (!e || !e.progressioni[p.gi]) throw new Error('ripianificatore: manca ' + p.id + ' gradino ' + p.gi);
    const mus = e.muscoli_principali.map(m => MUSCOLI[m]);
    p.m.concat(p.m2).forEach(k => { if (mus.indexOf(k) < 0) throw new Error('ripianificatore: ' + p.n + ', muscolo ' + k + ' non nella scheda Markour'); });
    const gr = e.progressioni_dichiarate ? e.progressioni[p.gi].nome : '';
    const corpo = p.corpo.map(r => [r[0], testoMk(e, p.gi, r[1])]);
    const righeMk = p.corpo.concat((p.mov || []).map(r => [r[0], r[3]])).filter(r => !/^R:/.test(r[1])).map(r => '«' + r[0] + '»');
    const righeR = p.corpo.concat((p.mov || []).map(r => [r[0], r[3]])).some(r => /^R:/.test(r[1]));
    const mov = p.mov ? p.mov.map(r => [r[0], r[1], r[2], testoMk(e, p.gi, r[3])]) : null;
    const err = (p.err || []).map(r => [testoMk(e, p.gi, r[0], false), testoMk(e, p.gi, r[1])]).concat(p.errR || []);
    const movMk = (p.mov || []).filter(r => !/^R:/.test(r[3])).map(r => testoMk(e, p.gi, r[3]));
    if (!corpo.length) throw new Error('ripianificatore: ' + p.n + ' senza testo della scheda');
    const rxO = p.rxO || 'rachide';
    const rxT = p.rx[0] + '×' + p.rx[1] + '-' + p.rx[2] + (p.uni ? ' per lato' : '');
    const dove0 = doveMostrato(e, p.gi, p.corpo[0][1]);
    const nota = 'Dalla libreria Markour: scheda «' + e.nome_it + '»' + (gr ? ', gradino «' + gr + '»' : '') + ' (scheda: ' + e.evidenza + (dove0 ? '; la riga «' + p.corpo[0][0] + '»: ' + dove0 : '') + '). ' +
      'Testo della scheda: ' + (righeMk.length > 1 ? 'le righe ' : 'la riga ') + righeMk.join(', ') + ((p.err || []).length ? ' e il primo errore con la correzione' : '') + '. ' +
      'Serie e ripetizioni ' + rxT + ': ' + (rxO === 'markour' ? 'dichiarate da Markour (' + e.dosaggio_tipo.replace(/\s*\(dichiarato\)\.?$/, '') + ')' : 'regola Rachide, ' + p.rxPerche) + '. ' +
      'Regola Rachide: ' + (righeR ? ['le altre righe della tecnica'] : []).concat(p.rachide).join('; ') + '.';
    const lib = { eq: 'corpo', g: p.g, t: p.t, pat: p.pat, liv: p.liv, rx: p.rx, av: p.av, no: p.no,
      p: p.corpo.filter(r => !/^R:/.test(r[1])).map(r => testoMk(e, p.gi, r[1])).concat(movMk).join(' '),
      f: 'Muscoli nella scheda Markour: ' + e.muscoli_principali.join(', ') + '.',
      nota, corpo, m: p.m, m2: p.m2 };
    if (p.uni) lib.uni = true;
    if (p.da) lib.da = p.da;
    if (mov) lib.mov = mov;
    if (err.length) lib.err = err;
    const out = { n: p.n, mk: { id: e.id, gi: p.gi, nome: e.nome_it, grad: gr, fonte: e.fonte, ev: e.evidenza }, rxO, lib, dove: p.dove };
    if (p.ind) out.ind = p.ind;
    if (p.riempi) out.riempi = p.riempi;
    if (p.sostituisce) out.sostituisce = p.sostituisce;
    if (p.dopo) out.dopo = { da: p.dopo.da, come: 'Gradino «' + gr + '» della scheda Markour «' + e.nome_it + '»: «' + testoMk(e, p.gi, p.corpo[0][1], false) + '». Regola Rachide: ' + p.dopo.riparti + '.' };
    return out;
  });
}

/* ---------- lettura dei numeri ---------- */
const R = '(\\d+)(?:\\s*[-–/]\\s*(\\d+))?';
const coppia = (a, b) => [+a, b !== undefined ? +b : +a];

function leggiRecupero(t) {
  const m = t.match(new RegExp('recupero\\s*' + R + '\\s*(secondi|sec|minuti|min)\\b', 'i'));
  if (!m) return null;
  const f = /^min/i.test(m[3]) ? 60 : 1, c = coppia(m[1], m[2]);
  return { sec: [c[0] * f, c[1] * f], testo: m[0] };
}

/* un frammento di dosaggio: serie, ripetizioni o secondi */
function leggiDose(t0) {
  const rec = leggiRecupero(t0);
  let t = rec ? t0.replace(rec.testo, '') : t0;
  const out = { serie: null, reps: null, sec: null, max: null, uni: /per (gamba|lato)|a lato/i.test(t), rec: rec ? rec.sec : null };
  let m;
  /* «30-60 secondi x 5-6 ripetizioni»: le ripetizioni sono le volte della tenuta */
  if ((m = t.match(new RegExp(R + '\\s*(?:secondi|sec)\\s*x\\s*' + R + '\\s*(?:ripetizioni|volte)', 'i')))) {
    out.sec = coppia(m[1], m[2]); out.serie = coppia(m[3], m[4]); return out;
  }
  if ((m = t.match(/max\s*(ripetizioni|reps|secondi|sec)/i))) out.max = /^sec/i.test(m[1]) ? 'secondi' : 'reps';
  if ((m = t.match(new RegExp(R + '\\s*serie', 'i')))) out.serie = coppia(m[1], m[2]);
  if ((m = t.match(new RegExp(R + '\\s*(?:secondi|sec)\\b', 'i')))) out.sec = coppia(m[1], m[2]);
  if ((m = t.match(new RegExp(R + '\\s*(?:ripetizioni|reps|rep)\\b', 'i')))) out.reps = coppia(m[1], m[2]);
  /* «3x10», «3x15 sec», «3x15-30 sec» */
  if ((m = t.match(new RegExp('(\\d+)\\s*x\\s*' + R + '(\\s*(?:sec|secondi))?', 'i')))) {
    if (!out.serie) out.serie = [+m[1], +m[1]];
    if (m[4]) { if (!out.sec) out.sec = coppia(m[2], m[3]); }
    else if (!out.reps && !out.sec) out.reps = coppia(m[2], m[3]);
  }
  return out;
}
/* il primo frammento del dosaggio che dice ripetizioni o secondi */
function frammentoDose(s) {
  const pezzi = String(s || '').split(/\.\s+|;\s+/);
  /* «Non specificato per questo esercizio; per le skill in generale ...»: il dosaggio e' generale */
  const generale = (i) => i > 0 && /non specificat/i.test(pezzi[0]);
  for (let i = 0; i < pezzi.length; i++) {
    const d = leggiDose(pezzi[i]);
    if (d.reps || d.sec || d.max) return { testo: pezzi[i].trim().replace(/\.$/, ''), d, generale: generale(i) };
  }
  /* solo le serie («5 serie per esercizio; ripetizioni non specificate») */
  for (let i = 0; i < pezzi.length; i++) {
    const d = leggiDose(pezzi[i]);
    if (d.serie) return { testo: pezzi[i].trim().replace(/\.$/, ''), d, generale: generale(i) };
  }
  return null;
}

/* un criterio di passaggio: requisito («8-10 ripetizioni», «10 pull ups») o dosaggio
   («3 serie x 10 ripetizioni»). Senza un numero con la sua unita' non e' misurabile. */
const UNITA = '(ripetizioni|reps|rep|secondi|sec|v-push ups|push ups|pull ups|australian chin ups|chin ups|squat jumps|dips)';
function leggiCriterio(c) {
  if (/non specificato/i.test(c) && !/\d/.test(c)) return null;
  const dosaggio = /serie\s*x|\d+\s*x\s*\d|x\s*\d+(?:\s*[-–]\s*\d+)?\s*serie/i.test(c);
  if (dosaggio) {
    const d = leggiDose(c), u = d.sec ? 'secondi' : d.reps ? 'reps' : null;
    if (!u) return null;
    const v = d.sec || d.reps;
    return { forma: 'dosaggio', voci: [{ u, min: v[1], serie: d.serie ? d.serie[0] : null }], range: { u, lo: v[0], hi: v[1], s: d.serie ? d.serie[0] : null } };
  }
  const voci = [];
  for (const m of c.matchAll(new RegExp(R + '\\s*' + UNITA, 'gi'))) {
    const v = coppia(m[1], m[2]), u = /^sec/i.test(m[3]) ? 'secondi' : 'reps';
    voci.push({ u, min: v[0], max: v[1], parola: m[3] });
  }
  if (!voci.length) return null;
  return { forma: 'requisito', voci, range: voci.length === 1 ? { u: voci[0].u, lo: voci[0].min, hi: voci[0].max, s: null } : null };
}

/* tenuta o ripetizioni, dal testo dichiarato del gradino o dell'esercizio */
const TENUTA = /\bmantien|\bmantenut|\btenuta\b|\bhold\b/i;
/* un allungamento si tiene: per la mobilita' e' a secondi anche senza numeri (scelta Rachide) */
const ALLUNGAMENTO = /allung|stretch|\bhold\b/i;

/* ---------- note personali ---------- */
const PERSONALE = /Filippo/;
/* «X: cautela per Filippo» -> «X»; una clausola tutta personale si toglie */
function pulisciClausola(c) {
  if (!PERSONALE.test(c)) return c;
  const i = c.indexOf(':');
  return (i > 0 && !PERSONALE.test(c.slice(0, i))) ? c.slice(0, i).trim() : '';
}
function senzaNotePersonali(s) {
  const prima = String(s || '').trim();
  if (!PERSONALE.test(prima)) return { t: prima, tolta: false };
  const frasi = prima.split(/(?<=\.)\s+/).map(f => {
    const fine = /\.$/.test(f);
    const cl = f.replace(/\.$/, '').split(/;\s*/).map(pulisciClausola).filter(Boolean);
    if (!cl.length) return '';
    const t = cl.join('; ');
    return t.charAt(0).toUpperCase() + t.slice(1) + (fine ? '.' : '');
  }).filter(Boolean);
  return { t: frasi.join(' ') || NS, tolta: true };
}

/* ---------- validazione (prompt §Import) ---------- */
function valida(L) {
  const err = [], vist = {};
  if (!Array.isArray(L)) return { errori: ['il file non e\' un elenco di esercizi'] };
  L.forEach((e, i) => {
    const dove = (e && e.id) || ('#' + i);
    if (!e || typeof e !== 'object') { err.push(dove + ': non e\' un oggetto'); return; }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || '')) err.push(dove + ': id non in kebab-case');
    if (vist[e.id]) err.push(dove + ': id duplicato'); vist[e.id] = 1;
    if (CATEGORIE.indexOf(e.categoria) < 0) err.push(dove + ': categoria fuori elenco (' + e.categoria + ')');
    if (LIVELLI.indexOf(e.livello) < 0) err.push(dove + ': livello fuori elenco (' + e.livello + ')');
    if (EVIDENZE.indexOf(e.evidenza) < 0) err.push(dove + ': evidenza fuori elenco');
    if (!/^https:\/\/(www\.)?instagram\.com\/\S+$/.test(e.fonte || '')) err.push(dove + ': fonte non su instagram.com');
    if (typeof e.progressioni_dichiarate !== 'boolean') err.push(dove + ': progressioni_dichiarate non e\' vero/falso');
    ['nome_it', 'nome_originale', 'dosaggio_tipo', 'note_sicurezza'].forEach(k => { if (typeof e[k] !== 'string' || !e[k].trim()) err.push(dove + ': manca ' + k); });
    ['muscoli_principali', 'attrezzatura', 'regressioni', 'esecuzione', 'errori_comuni', 'cue_tecnici', 'progressioni'].forEach(k => { if (!Array.isArray(e[k])) err.push(dove + ': ' + k + ' non e\' un elenco'); });
    if (!Array.isArray(e.esecuzione) || !e.esecuzione.length || e.esecuzione.some(x => typeof x !== 'string' || !x.trim())) err.push(dove + ': esecuzione vuota');
    (e.progressioni || []).forEach((p, j) => {
      if (!p.nome) err.push(dove + ': gradino ' + (j + 1) + ' senza nome');
      if (!Array.isArray(p.esecuzione) || !p.esecuzione.length || p.esecuzione.some(x => typeof x !== 'string' || !x.trim())) err.push(dove + ': gradino ' + (j + 1) + ' con esecuzione vuota');
      if (EVIDENZE.indexOf(p.evidenza) < 0) err.push(dove + ': gradino ' + (j + 1) + ' con evidenza fuori elenco');
      if (typeof p.criterio_passaggio !== 'string') err.push(dove + ': gradino ' + (j + 1) + ' senza criterio');
    });
    if (!(e.progressioni || []).length) err.push(dove + ': nessun gradino');
  });
  return { errori: err };
}

/* ---------- i campi di Rachide ---------- */
function flagDi(e) {
  const f = {};
  FLAG_PAROLE.forEach(([k, re]) => { if (re.test(e.note_sicurezza)) f[k] = 'note di sicurezza'; });
  (FLAG_PACCHETTO[e.id] || []).forEach(k => { f[k] = f[k] || 'obbligatorio nel pacchetto (prompt §4)'; });
  Object.keys(FLAG_TOGLI[e.id] || {}).forEach(k => { delete f[k]; });
  Object.entries(FLAG_AGGIUNGI[e.id] || {}).forEach(([k, perche]) => { f[k] = f[k] || perche; });
  const testa = REFLUSSO.testa.indexOf(e.id) >= 0, addome = REFLUSSO.addome.indexOf(e.id) >= 0;
  if (testa || addome) f.reflusso = 'regola 52 di Rachide: ' + (testa && addome ? 'testa in giù e addome compresso' : testa ? 'testa in giù' : 'addome compresso');
  const ordine = ['spalle', 'polsi', 'gomiti', 'lombare', 'impatto', 'reflusso'];
  return ordine.filter(k => f[k]).map(k => ({ k, o: /regola 52|scelta Rachide|README/.test(f[k]) ? 'rachide' : 'markour', perche: f[k] }));
}

function gradinoRx(e, p, j, dose) {
  const mob = e.categoria === 'mobilità';
  const crit = leggiCriterio(p.criterio_passaggio);
  /* tipo di misura: criterio del gradino, poi il testo del gradino, poi il dosaggio, poi il testo dell'esercizio */
  let tipo = null, tipoO = null;
  if (crit) {
    const us = [...new Set(crit.voci.map(v => v.u))];
    tipo = us.length > 1 ? 'misto' : us[0]; tipoO = 'criterio del gradino';
  }
  if (!tipo && !/non specificato/i.test(p.criterio_passaggio) && /\bsecondi\b|\bsec\b/i.test(p.criterio_passaggio)) { tipo = 'secondi'; tipoO = 'il criterio del gradino parla di secondi'; }
  if (!tipo && (TENUTA.test(p.esecuzione.join(' ')) || /\bhold\b|tenuta/i.test(p.nome))) { tipo = 'secondi'; tipoO = 'il gradino dice di mantenere la posizione'; }
  if (!tipo && dose && (dose.d.reps || dose.d.sec || dose.d.max)) { tipo = dose.d.sec || dose.d.max === 'secondi' ? 'secondi' : 'reps'; tipoO = 'dosaggio dichiarato'; }
  if (!tipo && TENUTA.test(e.esecuzione.join(' '))) { tipo = 'secondi'; tipoO = 'l\'esecuzione dice di mantenere la posizione'; }
  if (!tipo && mob && ALLUNGAMENTO.test(e.nome_it + ' ' + e.nome_originale + ' ' + e.esecuzione.join(' ') + ' ' + p.esecuzione.join(' '))) { tipo = 'secondi'; tipoO = 'allungamento: si tiene (scelta Rachide)'; }
  if (!tipo) { tipo = 'reps'; tipoO = 'scelta Rachide: nessuna indicazione nei contenuti'; }

  /* range: dal criterio-dosaggio del gradino, poi dal dosaggio dell'esercizio, poi Rachide */
  let range = null;
  const ut = tipo === 'misto' ? null : tipo;
  const doseUt = dose && ut && (ut === 'secondi' ? dose.d.sec : dose.d.reps);
  if (crit && crit.range && ut && crit.range.u === ut && (crit.forma === 'dosaggio' || !doseUt)) {
    const s = crit.range.s;
    range = { u: ut, lo: crit.range.lo, hi: crit.range.hi, s: s || (mob ? SERIE_MOBILITA : RANGE_RACHIDE[ut].s),
      o: s ? 'markour' : 'misto', testo: p.criterio_passaggio,
      nota: s ? '' : 'serie non dichiarate: ' + (mob ? SERIE_MOBILITA : RANGE_RACHIDE[ut].s) + ' (scelta Rachide)' };
  } else if (dose && ut) {
    const v = ut === 'secondi' ? dose.d.sec : dose.d.reps;
    if (v) {
      const sD = dose.d.serie;
      range = { u: ut, lo: v[0], hi: v[1], s: sD ? sD[0] : (mob ? SERIE_MOBILITA : RANGE_RACHIDE[ut].s), o: sD ? 'markour' : 'misto', testo: dose.testo, generale: dose.generale,
        nota: sD ? (sD[1] > sD[0] ? 'serie: ' + sD[0] + ', il minimo del range dichiarato ' + sD[0] + '-' + sD[1] : '') : 'serie non dichiarate: ' + (mob ? SERIE_MOBILITA : RANGE_RACHIDE[ut].s) + ' (scelta Rachide)' };
    } else if (dose.d.serie || dose.d.max) {
      const rr = RANGE_RACHIDE[ut];
      range = { u: ut, lo: rr.lo, hi: rr.hi, s: dose.d.serie ? dose.d.serie[0] : rr.s, o: 'misto', testo: dose.testo, generale: dose.generale,
        nota: (dose.d.max ? 'dichiarato «max»: ' : 'numero non dichiarato: ') + 'range Rachide ' + rr.lo + '-' + rr.hi + (ut === 'secondi' ? ' s' : '') + (dose.d.serie ? '' : ', ' + rr.s + ' serie') };
    }
  }
  if (!range && ut) {
    const rr = RANGE_RACHIDE[ut];
    range = { u: ut, lo: rr.lo, hi: rr.hi, s: mob ? SERIE_MOBILITA : rr.s, o: 'rachide', testo: '', nota: 'range Rachide (non dichiarato da Markour)' };
  }

  /* criterio: Markour se misurabile, altrimenti la doppia progressione di Rachide */
  let cr;
  if (crit) cr = { o: 'markour', forma: crit.forma, voci: crit.voci.map(v => { const o = { u: v.u, min: crit.forma === 'dosaggio' ? v.min : v.min }; if (v.serie) o.serie = v.serie; return o; }) };
  else cr = { o: 'rachide', dichiarato: /non specificato/i.test(p.criterio_passaggio) ? '' : p.criterio_passaggio };
  return { tipo, tipoO, range, crit: cr };
}

/* la catena del coach prende il posto dello schema dichiarato (che resta in rx.schema) */
function conCatena(e) {
  const C = CATENE_COACH[e.id];
  if (!C) return e;
  const progressioni = C.map(([nome, ev, esecuzione, cambia, r]) => {
    const p = { nome, esecuzione, cosa_cambia_rispetto_al_precedente: cambia, criterio_passaggio: CRIT_COACH,
      evidenza: ev === 'dichiarato' ? 'dichiarato' : CC, origine: ev === 'dichiarato' ? 'markour' : 'coach' };
    if (r) p.r = r;
    return p;
  });
  return Object.assign({}, e, { progressioni, schema_markour: e.progressioni });
}

function deriva(e) {
  const dose = SOLO_GRADINI[e.id] ? null : frammentoDose(e.dosaggio_tipo);
  const gr = e.progressioni.map((p, j) => {
    const g = gradinoRx(e, p, j, dose);
    /* un range diverso dalla dose dichiarata lo decide la catena del coach, e lo dice */
    if (p.r) { g.tipo = p.r.u; g.tipoO = 'catena del coach'; g.range = Object.assign({}, p.r, { o: 'coach', testo: '', nota: 'gradino di preparazione: range della catena del coach' }); }
    return g;
  });
  const tipi = [...new Set(gr.map(g => g.tipo))];
  const flag = flagDi(e);
  const percorso = PERCORSI.indexOf(e.id) >= 0;
  const rx = {
    tipo: tipi.length > 1 ? 'misto' : tipi[0],
    gr,
    rec: dose && dose.d.rec ? { sec: dose.d.rec, o: 'markour', testo: dose.testo } : null,
    flag,
    casa: CASA[e.id] || { ok: true },
    rachide: EQUIVALENTI[e.id] || [],
    percorso,
    catena: percorso ? (CATENA_DA_DEFINIRE.indexOf(e.id) >= 0 ? 'da-definire' : CATENE_COACH[e.id] ? 'coach' : 'dichiarata') : null,
    catenaNota: CATENA_NOTA[e.id] || '',
    fontiCatena: (FONTI_CATENA[e.id] || []).map(([t, u]) => ({ t, u })),
    schema: e.schema_markour ? e.schema_markour.map(p => ({ nome: p.nome, esecuzione: p.esecuzione, criterio: p.criterio_passaggio })) : null,
    prereq: PREREQUISITI[e.id] || (PREREQ_COACH[e.id] ? { da: 0, parte: 0, voci: PREREQ_COACH[e.id] } : null),
    proponibile: !NON_PROPONIBILI[e.id] && (CASA[e.id] || { ok: true }).ok !== false,
    perche: NON_PROPONIBILI[e.id] || ((CASA[e.id] || {}).ok === false ? 'Serve un attrezzo che a casa non c\'è: ' + CASA[e.id].manca + '.' : ''),
    /* prompt §5: con un flag spalle l'esercizio parte non attivo, finche' non lo attivi tu */
    attivo: flag.every(f => f.k !== 'spalle'),
    passaggi: e.categoria !== 'mobilità',
    dosaggioNS: /non specificato/i.test(e.dosaggio_tipo) && !dose
  };
  return rx;
}

/* ---------- consigli e routine (metodo-markour.md §9) ---------- */
function consigli(md) {
  const out = [];
  let sez = null, tipo = null;
  String(md || '').split('\n').forEach(r => {
    const h = r.match(/^###\s+(.*?)\s*\[(D|M)\]\s*$/);
    if (h) { sez = h[1]; tipo = h[2] === 'D' ? 'dichiarato' : 'mostrato'; return; }
    const b = r.match(/^-\s+(.*)$/);
    if (!b || !sez) return;
    const t = b[1].trim();
    let ev = 'affermazione dell\'autore';
    if (/citazione indiretta non verificata/i.test(t)) ev = 'citazione indiretta non verificata';
    else if (/non uniformi/i.test(t)) ev = 'messaggi non uniformi nei contenuti';
    else if (/satiric|ironic/i.test(t)) ev = 'affermazione debole e ironica';
    else if (/esperienza personale/i.test(t)) ev = 'esperienza personale dell\'autore';
    else if (tipo === 'mostrato') ev = 'abitudine mostrata, non prescritta';
    out.push({ sez, tipo, ev, t });
  });
  const lim = (String(md || '').match(/\*\*Limite dichiarato:\*\*\s*(.*)/) || [])[1] || '';
  return { voci: out, limite: lim.trim() };
}

/* ---------- uscita ---------- */
function sha(s) { return crypto.createHash('sha256').update(s).digest('hex').slice(0, 12); }

function costruisci(testoPubblico, testoMetodo) {
  const L = JSON.parse(testoPubblico);
  const v = valida(L);
  if (v.errori.length) return { errori: v.errori };
  const ex = L.map(conCatena).map(e => { const x = Object.assign({}, e, { rx: deriva(e) }); delete x.schema_markour; return x; });
  const blocchi = BLOCCHI.map(b => Object.assign({}, b, { voci: b.voci.map(([id, gi, ruolo]) => {
    const e = L.find(x => x.id === id);
    if (!e || !e.progressioni[gi]) throw new Error('blocco ' + b.k + ': manca ' + id + ' gradino ' + gi);
    return { id, gi, ruolo };
  }) }));
  const cons = consigli(testoMetodo);
  const pian = pianificatore(L);
  TRAGUARDI.forEach(t => t.voci.forEach(v => {
    const e = L.find(x => x.id === v.id);
    if (!e) throw new Error('traguardo ' + t.k + ': manca ' + v.id);
    if (!new RegExp(String(v.min)).test(JSON.stringify(e))) throw new Error('traguardo ' + t.k + ': ' + v.id + ' non dichiara ' + v.min);
  }));
  const intest = [
    '/* ============================================================',
    '   LIBRERIA MARKOUR — FILE GENERATO, NON MODIFICARLO A MANO',
    '   Da tools/importa-markour.js, sorgente dati/markour/esercizi.json',
    '   (studio del profilo Instagram @_markour_, pacchetto del ' + PACCHETTO + ').',
    '   Campi sorgente come sono; «rx» = campi aggiunti da Rachide, ognuno',
    '   con la sua origine (o:"markour" letto nei contenuti, o:"rachide"',
    '   scelta dove i contenuti tacciono). Rigenera con:',
    '   node tools/importa-markour.js',
    '   ============================================================ */'
  ].join('\n');
  const js = intest + '\n' +
    'var MARKOUR_FONTE=' + JSON.stringify({ file: 'dati/markour/esercizi.json', sha: sha(testoPubblico), pacchetto: PACCHETTO, n: ex.length, metodo: 'dati/markour/alimentazione-e-abitudini.md' }) + ';\n' +
    'var MARKOUR_RANGE_RACHIDE=' + JSON.stringify(RANGE_RACHIDE) + ';\n' +
    'var MARKOUR=[\n' + ex.map(e => JSON.stringify(e)).join(',\n') + '\n];\n' +
    'var MARKOUR_BLOCCHI=' + JSON.stringify(blocchi) + ';\n' +
    'var MARKOUR_CONSIGLI=' + JSON.stringify(cons) + ';\n' +
    'var MARKOUR_TRAGUARDI=' + JSON.stringify(TRAGUARDI) + ';\n' +
    'var MARKOUR_LIB=[\n' + pian.map(x => JSON.stringify(x)).join(',\n') + '\n];\n';
  return { L, ex, js, md: report(L, ex, blocchi, cons, sha(testoPubblico), pian), errori: [] };
}

function conta(L, k) { const c = {}; L.forEach(e => { c[e[k]] = (c[e[k]] || 0) + 1; }); return c; }
function rangeTesto(g) {
  if (!g.range) return g.tipo === 'misto' ? 'per voce del criterio' : '–';
  const r = g.range, u = r.u === 'secondi' ? ' s' : '';
  return r.s + ' × ' + (r.lo === r.hi ? r.lo : r.lo + '-' + r.hi) + u + ' (' + (r.o === 'markour' ? 'Markour' : r.o === 'misto' ? 'Markour + Rachide' : r.o === 'coach' ? 'catena del coach' : 'Rachide') + ')';
}
function report(L, ex, blocchi, cons, impronta, pian) {
  const R2 = [];
  const cat = conta(L, 'categoria'), liv = conta(L, 'livello'), ev = conta(L, 'evidenza');
  const grad = ex.reduce((a, e) => a + e.progressioni.length, 0);
  const crM = ex.reduce((a, e) => a + e.rx.gr.filter(g => g.crit.o === 'markour').length, 0);
  const crNS = ex.reduce((a, e) => a + e.progressioni.filter(p => /non specificato/i.test(p.criterio_passaggio)).length, 0);
  R2.push('# Import della libreria Markour');
  R2.push('');
  R2.push('> File generato da `tools/importa-markour.js`. Non modificarlo a mano. Sorgente: `dati/markour/esercizi.json` (impronta ' + impronta + '), pacchetto studio @_markour_ del ' + PACCHETTO + '.');
  R2.push('');
  R2.push('## Validazione');
  R2.push('');
  R2.push('- ' + L.length + ' esercizi, id unici in kebab-case, categoria e livello negli elenchi, fonte su instagram.com per tutti.');
  R2.push('- ' + grad + ' gradini, ognuno con l\'esecuzione passo passo.');
  R2.push('- Per categoria: ' + CATEGORIE.map(c => c + ' ' + (cat[c] || 0)).join(', ') + '.');
  R2.push('- Per livello: ' + LIVELLI.map(c => c + ' ' + (liv[c] || 0)).join(', ') + '. Evidenza: dichiarato ' + (ev.dichiarato || 0) + ', mostrato ' + (ev.mostrato || 0) + '.');
  R2.push('- Criteri di passaggio: ' + (grad - crNS) + ' dichiarati, ' + crNS + ' «non specificato nei contenuti». Misurabili dall\'app (un numero con la sua unità): ' + crM + '; per tutti gli altri vale la regola Rachide.');
  R2.push('- Osservazioni personali dello studio (rivolte a chi usa l\'app, non contenuti di Markour) tolte dalle note di sicurezza prima della copia pubblica: il repository è pubblico; la cautela resta nei flag che l\'app applica.');
  R2.push('');
  R2.push('## Esercizi senza progressioni dichiarate (`progressioni_dichiarate: false`)');
  R2.push('');
  R2.push('Entrano come esercizi singoli: nessun gradino inventato.');
  R2.push('');
  R2.push(L.filter(e => !e.progressioni_dichiarate).map(e => '`' + e.id + '`').join(', '));
  R2.push('');
  R2.push('## Dosaggio non specificato nei contenuti');
  R2.push('');
  R2.push('La scheda mostra «non specificato nei contenuti»; per registrare si usa il range Rachide, etichettato.');
  R2.push('');
  R2.push(ex.filter(e => /non specificato|non raccomandat|non applicabile/i.test(e.dosaggio_tipo) && !/\d+\s*(serie|x|ripetizioni|reps|secondi|sec)/i.test(e.dosaggio_tipo)).map(e => '`' + e.id + '`').join(', '));
  R2.push('');
  R2.push('## Regole di Rachide applicate');
  R2.push('');
  R2.push('- **Range Rachide** dove Markour non dichiara numeri: ' + RANGE_RACHIDE.reps.s + ' × ' + RANGE_RACHIDE.reps.lo + '-' + RANGE_RACHIDE.reps.hi + ' ripetizioni, ' + RANGE_RACHIDE.secondi.s + ' × ' + RANGE_RACHIDE.secondi.lo + '-' + RANGE_RACHIDE.secondi.hi + ' secondi (gli stessi della libreria di casa); mobilità senza serie dichiarate: ' + SERIE_MOBILITA + ' serie. Con un range di serie dichiarato (es. 3-5) si parte dal minimo.');
  R2.push('- **Passaggio di gradino, criterio Markour**: un requisito («8-10 ripetizioni») è raggiunto dal primo numero in una serie; un dosaggio («3 serie x 10») quando tutte le serie arrivano al numero più alto. Serve in 2 sedute consecutive, e il passaggio lo confermi tu.');
  R2.push('- **Passaggio di gradino, regola Rachide** (criterio non dichiarato o non misurabile): doppia progressione, tetto del range con RIR ≥ 1 in 2 sedute consecutive.');
  R2.push('- **Regressione**: proposta se in 2 sedute consecutive meno della metà delle serie arriva al minimo del range, o con dolore.');
  R2.push('- **Dolore**: soglia 3 della regola 15 di Rachide (più prudente del 4 del pacchetto): avanzamento sospeso e regressione proposta; da 3 in su, o in aumento in 2 sedute, l\'app suggerisce di sospendere l\'esercizio e, se continua, di parlarne con il professionista che ti segue.');
  R2.push('- **Mobilità**: l\'app non propone passaggi di gradino (i gradini sono varianti); si registra e si spunta.');
  R2.push('- **Flag spalle**: esercizio non attivo finché non lo attivi tu (prompt §5). I percorsi partono tutti non attivi e si attivano solo a prerequisiti soddisfatti, dopo l\'avviso.');
  R2.push('- **Reflusso** (regola 52): flag sugli esercizi a testa in giù o con l\'addome compresso, da non fare entro 2 ore dal pasto.');
  R2.push('- **Non proponibili**: ' + Object.keys(NON_PROPONIBILI).map(k => '`' + k + '` (' + NON_PROPONIBILI[k] + ')').join('; ') + '; più gli esercizi che chiedono un attrezzo che non c\'è.');
  R2.push('');
  R2.push('## Esercizio per esercizio');
  R2.push('');
  R2.push('| id | categoria | misura | range del primo gradino | criteri Markour misurabili | flag | casa | in Rachide | stato |');
  R2.push('|---|---|---|---|---|---|---|---|---|');
  ex.forEach(e => {
    const r = e.rx;
    const stato = !r.proponibile ? 'non proponibile' : r.percorso ? (r.catena === 'da-definire' ? 'percorso, catena da definire' : r.catena === 'coach' ? 'percorso, catena del coach' : 'percorso') : (r.attivo ? 'attivo' : 'non attivo (spalle)');
    R2.push('| `' + e.id + '` | ' + e.categoria + ' | ' + r.tipo + ' | ' + rangeTesto(r.gr[0]) + ' | ' + r.gr.filter(g => g.crit.o === 'markour').length + '/' + r.gr.length + ' | ' +
      (r.flag.map(f => f.k).join(', ') || '–') + ' | ' + (r.casa.ok === false ? 'manca ' + r.casa.manca : r.casa.ok === null ? 'da verificare: ' + r.casa.manca : 'sì') + ' | ' +
      (r.rachide.join(', ') || '–') + ' | ' + stato + ' |');
  });
  R2.push('');
  R2.push('## Catene del coach (5.15, fase 2 approvata il 22/12/2026)');
  R2.push('');
  R2.push('Markour dichiara i livelli delle skill (Beginner → Final), la dose e un cue per skill, non le varianti né i criteri: lo schema dichiarato resta nella scheda. I gradini sotto sono le progressioni standard a corpo libero, da fonti divulgative (non studi). Ogni gradino dice l\'origine: «dichiarato» dove il nome o il testo vengono da Markour, «catena del coach» dove li ho scelti io. Dose: quella dichiarata da Markour per le skill (si parte da 4 serie), tranne i gradini di preparazione, che dicono il loro range. Passaggio: doppia progressione di Rachide. I prerequisiti dicono chi li ha decisi.');
  R2.push('');
  ex.filter(e => e.rx.catena === 'coach').forEach(e => {
    R2.push('- **' + e.nome_it + '**: ' + e.progressioni.map((p, i) => (i + 1) + '. ' + p.nome + (p.origine === 'markour' ? ' (dichiarato)' : '') + (p.r ? ' [' + p.r.s + ' × ' + p.r.lo + '-' + p.r.hi + (p.r.u === 'secondi' ? ' s' : '') + ']' : '')).join(' · ') +
      '. Prerequisiti: ' + (e.rx.prereq ? e.rx.prereq.voci.map(v => v.testo).join('; ') : 'nessuno') + '. Fonti: ' + e.rx.fontiCatena.map(f => '[' + f.t + '](' + f.u + ')').join(', ') + '.');
  });
  ex.filter(e => e.rx.catena === 'da-definire').forEach(e => R2.push('- **' + e.nome_it + '**: catena da definire. ' + e.rx.catenaNota));
  ex.filter(e => e.rx.prereq && e.rx.catena !== 'coach').forEach(e => R2.push('- **' + e.nome_it + '**, prerequisiti: ' + e.rx.prereq.voci.map(v => v.testo + (v.o === 'coach' ? ' (regola del coach)' : ' (dichiarato)')).join('; ') + '.'));
  R2.push('');
  R2.push('## Blocchi di mobilità e postura');
  R2.push('');
  blocchi.forEach(b => {
    R2.push('- **' + b.nome + '** (' + b.freq + '; fonte della frequenza: ' + b.freqFonte + '): ' + b.voci.map(v => '`' + v.id + '`' + (v.gi ? ' gradino ' + (v.gi + 1) : '')).join(', ') + '.' + (b.nota ? ' ' + b.nota : ''));
  });
  R2.push('');
  R2.push('## Traguardi dichiarati');
  R2.push('');
  TRAGUARDI.forEach(t => {
    R2.push('- **' + t.nome + '** (' + t.fonte + '): ' + t.voci.map(v => v.testo + ' (`' + v.id + '`; lettura Rachide: ' + v.lettura + ')').join('; ') + '.');
  });
  R2.push('');
  R2.push('## Nel ripianificatore di Rachide');
  R2.push('');
  R2.push('Esercizi Markour a corpo libero che entrano nella libreria di Rachide (storico nel diario, contano nelle serie per gruppo), per dare al ripianificatore una scelta in più fuori casa o il passo dopo in una catena. Il testo della tecnica viene dalla scheda Markour (verificato dallo strumento); serie, gruppo, zone, tempi e dove entrano sono regola Rachide e la scheda lo dice.');
  R2.push('');
  R2.push('| in Rachide | scheda Markour | dalla scheda | serie | dove entra (regola Rachide) |');
  R2.push('|---|---|---|---|---|');
  pian.forEach(x => {
    R2.push('| ' + x.n + ' | `' + x.mk.id + '`' + (x.mk.grad ? ' gradino ' + (x.mk.gi + 1) + ' «' + x.mk.grad + '»' : '') + ' (' + x.mk.ev + ') | ' +
      x.lib.corpo.map(r => r[1]).join(' ') + ' | ' + x.lib.rx[0] + '×' + x.lib.rx[1] + '-' + x.lib.rx[2] + (x.lib.uni ? ' per lato' : '') + ' (' + (x.rxO === 'markour' ? 'Markour' : 'Rachide') + ') | ' + x.dove + ' |');
  });
  R2.push('');
  R2.push('## Consigli e routine');
  R2.push('');
  R2.push(cons.voci.length + ' voci da `dati/markour/alimentazione-e-abitudini.md` (metodo-markour.md §9), solo lettura, con il livello di evidenza: ' +
    Object.entries(cons.voci.reduce((a, v) => { a[v.ev] = (a[v.ev] || 0) + 1; return a; }, {})).map(([k, n]) => k + ' ' + n).join(', ') + '.');
  R2.push('');
  return R2.join('\n');
}

/* ---------- riga di comando ---------- */
function principale(argv) {
  const controlla = argv.includes('--controlla');
  const arg = argv.find(a => !a.startsWith('--'));
  let testo;
  if (arg) {
    const L = JSON.parse(fs.readFileSync(arg, 'utf8'));
    let tolte = 0;
    L.forEach(e => { const n = senzaNotePersonali(e.note_sicurezza); if (n.tolta) tolte++; e.note_sicurezza = n.t; });
    testo = JSON.stringify(L, null, 1) + '\n';
    fs.mkdirSync(path.dirname(PUBBLICA), { recursive: true });
    fs.writeFileSync(PUBBLICA, testo);
    console.log('Copia pubblica: ' + path.relative(RADICE, PUBBLICA) + ' (note personali tolte: ' + tolte + ')');
  } else testo = fs.readFileSync(PUBBLICA, 'utf8');
  const r = costruisci(testo, fs.existsSync(METODO) ? fs.readFileSync(METODO, 'utf8') : '');
  if (r.errori.length) { console.error('Import rifiutato:\n- ' + r.errori.join('\n- ')); process.exit(1); }
  const personali = JSON.parse(testo).filter(e => PERSONALE.test(JSON.stringify(e)));
  if (personali.length) { console.error('Note personali nella copia pubblica: ' + personali.map(e => e.id).join(', ')); process.exit(1); }
  if (controlla) {
    const ok = fs.existsSync(USCITA) && fs.readFileSync(USCITA, 'utf8') === r.js && fs.existsSync(REPORT) && fs.readFileSync(REPORT, 'utf8') === r.md;
    if (!ok) { console.error('Libreria Markour non allineata: esegui node tools/importa-markour.js'); process.exit(1); }
    console.log('Libreria Markour allineata (' + r.ex.length + ' esercizi).');
    return;
  }
  fs.writeFileSync(USCITA, r.js);
  fs.writeFileSync(REPORT, r.md);
  console.log('Importati ' + r.ex.length + ' esercizi → ' + path.relative(RADICE, USCITA) + ', report ' + path.relative(RADICE, REPORT));
}

module.exports = { PERSONALE, valida, deriva, leggiDose, leggiCriterio, frammentoDose, senzaNotePersonali, costruisci, consigli, PUBBLICA, METODO, USCITA, REPORT, RANGE_RACHIDE, PERCORSI, EQUIVALENTI, TRAGUARDI, PIANIFICATORE, pianificatore, testoMk };
if (require.main === module) principale(process.argv.slice(2));
