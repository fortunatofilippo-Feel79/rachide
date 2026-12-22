# Import della libreria Markour

> File generato da `tools/importa-markour.js`. Non modificarlo a mano. Sorgente: `dati/markour/esercizi.json` (impronta 2f44a522e25f), pacchetto studio @_markour_ del 20/12/2026.

## Validazione

- 67 esercizi, id unici in kebab-case, categoria e livello negli elenchi, fonte su instagram.com per tutti.
- 151 gradini, ognuno con l'esecuzione passo passo.
- Per categoria: spinta 5, trazione 8, gambe 12, core 15, mobilità 19, skill 8.
- Per livello: base 37, intermedio 21, avanzato 9. Evidenza: dichiarato 48, mostrato 19.
- Criteri di passaggio: 26 dichiarati, 125 «non specificato nei contenuti». Misurabili dall'app (un numero con la sua unità): 20; per tutti gli altri vale la regola Rachide.
- Osservazioni personali dello studio (rivolte a chi usa l'app, non contenuti di Markour) tolte dalle note di sicurezza prima della copia pubblica: il repository è pubblico; la cautela resta nei flag che l'app applica.

## Esercizi senza progressioni dichiarate (`progressioni_dichiarate: false`)

Entrano come esercizi singoli: nessun gradino inventato.

`superman-push-up`, `hips-pull-anelli`, `swimmer-extension`, `reverse-plank-lean`, `hip-hinge-monopodalico`, `calf-raise-ginocchia-piegate`, `toe-raise-muro`, `quadrupedia-estensioni-anca`, `one-leg-slider`, `ground-crunch`, `victorian-abs`, `breakdance-abs`, `bird-dog`, `bear-crawl-shoulder-taps`, `sit-up-crunch`, `wall-slides`, `apertura-petto-mani-dietro`, `stretch-petto-porta`, `rotazioni-pugni-seduto`, `child-pose-avambracci`, `side-lying-leg-lifts`, `test-bacino-rigido`, `rotazione-toracica-quadrupedia`, `torsione-supina`, `rilascio-trigger-pallina`, `piriforme-sedia`, `mobilita-anche-seduto`, `accosciata-profonda`, `mobilita-riscaldamento`, `corsa-tecnica`, `curl-sedia-bicipiti`, `pike-spalle-sedia`

## Dosaggio non specificato nei contenuti

La scheda mostra «non specificato nei contenuti»; per registrare si usa il range Rachide, etichettato.

`dip`, `back-extension`, `reverse-plank-lean`, `quadrupedia-estensioni-anca`, `one-leg-slider`, `compressioni`, `breakdance-abs`, `quadrupedia`, `sit-up-crunch`, `test-bacino-rigido`, `stretching-partner`, `rilascio-trigger-pallina`, `piriforme-sedia`, `accosciata-profonda`, `mobilita-riscaldamento`, `corsa-tecnica`, `circuito-brucia-grassi`

## Regole di Rachide applicate

- **Range Rachide** dove Markour non dichiara numeri: 3 × 8-12 ripetizioni, 3 × 15-30 secondi (gli stessi della libreria di casa); mobilità senza serie dichiarate: 1 serie. Con un range di serie dichiarato (es. 3-5) si parte dal minimo.
- **Passaggio di gradino, criterio Markour**: un requisito («8-10 ripetizioni») è raggiunto dal primo numero in una serie; un dosaggio («3 serie x 10») quando tutte le serie arrivano al numero più alto. Serve in 2 sedute consecutive, e il passaggio lo confermi tu.
- **Passaggio di gradino, regola Rachide** (criterio non dichiarato o non misurabile): doppia progressione, tetto del range con RIR ≥ 1 in 2 sedute consecutive.
- **Regressione**: proposta se in 2 sedute consecutive meno della metà delle serie arriva al minimo del range, o con dolore.
- **Dolore**: soglia 3 della regola 15 di Rachide (più prudente del 4 del pacchetto): avanzamento sospeso e regressione proposta; da 3 in su, o in aumento in 2 sedute, l'app suggerisce di sospendere l'esercizio e, se continua, di parlarne con il professionista che ti segue.
- **Mobilità**: l'app non propone passaggi di gradino (i gradini sono varianti); si registra e si spunta.
- **Flag spalle**: esercizio non attivo finché non lo attivi tu (prompt §5). I percorsi partono tutti non attivi e si attivano solo a prerequisiti soddisfatti, dopo l'avviso.
- **Reflusso** (regola 52): flag sugli esercizi a testa in giù o con l'addome compresso, da non fare entro 2 ore dal pasto.
- **Non proponibili**: `corsa-tecnica` (Corsa sconsigliata dal medico per il reflusso (docs/ISTRUZIONI_COACH.md): la scheda resta da leggere.); `sit-up-crunch` (Sconsigliato nel metodo (dichiarato da Markour): al suo posto le alternative dichiarate.); `test-bacino-rigido` (È un autotest, non un esercizio da registrare.); più gli esercizi che chiedono un attrezzo che non c'è.

## Esercizio per esercizio

| id | categoria | misura | range del primo gradino | criteri Markour misurabili | flag | casa | in Rachide | stato |
|---|---|---|---|---|---|---|---|---|
| `handstand-verticale` | skill | secondi | 4 × 8-15 s (Markour) | 0/7 | spalle, polsi, reflusso | sì | – | percorso |
| `handstand-push-up` | skill | misto | per voce del criterio | 5/5 | spalle, polsi, reflusso | sì | – | percorso |
| `planche` | skill | secondi | 4 × 8-15 s (Markour) | 0/5 | spalle, polsi, gomiti, reflusso | sì | – | percorso, catena del coach |
| `reverse-planche` | skill | secondi | 4 × 8-15 s (Markour) | 0/1 | spalle, polsi, gomiti | sì | – | percorso, catena da definire |
| `front-lever` | skill | misto | 3 × 8-12 (catena del coach) | 0/6 | spalle, polsi, gomiti | sì | – | percorso, catena del coach |
| `back-lever` | skill | secondi | 3 × 10-20 s (catena del coach) | 0/6 | spalle, polsi, gomiti | sì | – | percorso, catena del coach |
| `l-sit` | skill | secondi | 4 × 8-15 s (Markour) | 0/4 | reflusso | sì | – | percorso, catena del coach |
| `one-arm-pull-up` | skill | reps | 4 × 3-5 (Markour) | 0/6 | spalle, gomiti | sì | – | percorso, catena del coach |
| `dragon-flag` | core | misto | 3 × 10 (Markour) | 4/4 | lombare, reflusso | sì | – | percorso |
| `push-up` | spinta | reps | 3 × 8-15 (Markour) | 0/3 | reflusso | sì | Push-up | attivo |
| `v-push-up` | spinta | reps | 3 × 5-15 (Markour) | 1/3 | spalle, reflusso | sì | Pike push-up | non attivo (spalle) |
| `dip` | spinta | reps | 3 × 8-12 (Rachide) | 0/1 | spalle | sì | Dip alle parallele | non attivo (spalle) |
| `superman-push-up` | spinta | reps | 5 × 8-12 (Markour + Rachide) | 0/1 | spalle, reflusso | sì | – | non attivo (spalle) |
| `pull-up` | trazione | reps | 3 × 5-12 (Markour) | 1/3 | spalle, gomiti | sì | Trazioni alla sbarra | non attivo (spalle) |
| `chin-up` | trazione | reps | 3 × 5-12 (Markour) | 0/1 | gomiti | sì | Chin-up (presa supina) | attivo |
| `australian-pull-up` | trazione | reps | 3 × 5-12 (Markour) | 1/3 | – | sì | Rematore inverso alla torre | attivo |
| `hips-pull-anelli` | trazione | reps | 3 × 5-12 (Markour) | 0/1 | – | manca anelli | – | non proponibile |
| `swimmer-extension` | trazione | reps | 3 × 5-12 (Markour) | 0/1 | – | sì | – | attivo |
| `back-extension` | trazione | reps | 3 × 8-12 (Rachide) | 0/1 | – | sì | – | attivo |
| `reverse-plank-lean` | trazione | reps | 3 × 8-12 (Rachide) | 0/1 | spalle, polsi | sì | – | non attivo (spalle) |
| `squat` | gambe | reps | 3 × 5-15 (Markour) | 0/3 | – | sì | – | attivo |
| `squat-jump` | gambe | reps | 5 × 5-8 (Markour) | 1/4 | impatto | sì | – | attivo |
| `pistol-squat` | gambe | reps | 3 × 5-15 (Markour) | 0/3 | – | sì | – | percorso |
| `affondo-bulgaro` | gambe | reps | 3 × 10 (Markour) | 1/2 | – | sì | Bulgarian split squat 3s | attivo |
| `hip-thrust-monopodalico` | gambe | reps | 3 × 5-15 (Markour) | 0/3 | – | sì | Hip thrust a una gamba | attivo |
| `hip-hinge-monopodalico` | gambe | reps | 3 × 5-15 (Markour) | 0/1 | reflusso | sì | Hip hinge una gamba | attivo |
| `calf-raise-ginocchia-piegate` | gambe | reps | 3 × 20 (Markour) | 0/1 | – | sì | – | attivo |
| `toe-raise-muro` | gambe | reps | 3 × 20 (Markour) | 0/1 | – | sì | – | attivo |
| `quadrupedia-estensioni-anca` | gambe | reps | 3 × 8-12 (Rachide) | 0/1 | – | sì | – | attivo |
| `one-leg-slider` | gambe | reps | 3 × 8-12 (Rachide) | 0/1 | – | da verificare: slider o pavimento scorrevole | – | attivo |
| `plank` | core | secondi | 3 × 15-30 s (Markour + Rachide) | 0/4 | reflusso | sì | Plank | attivo |
| `side-plank` | core | misto | 3 × 15-30 s (Rachide) | 2/4 | reflusso | sì | Side plank | attivo |
| `hollow-body` | core | misto | 3 × 6-12 (Markour) | 0/4 | reflusso | sì | Hollow hold | attivo |
| `tuck-sit-l-sit` | core | secondi | 3 × 15-30 s (Markour + Rachide) | 0/4 | reflusso | sì | – | attivo |
| `compressioni` | core | secondi | 3 × 15-30 s (Rachide) | 0/5 | reflusso | sì | – | attivo |
| `leg-raises` | core | reps | 3 × 5-15 (Markour) | 1/4 | reflusso | sì | Leg raise appeso | attivo |
| `ground-crunch` | core | secondi | 5 × 20 s (Markour) | 0/1 | reflusso | sì | – | attivo |
| `victorian-abs` | core | reps | 3 × 8-12 (Markour + Rachide) | 0/1 | reflusso | sì | – | attivo |
| `breakdance-abs` | core | reps | 3 × 8-12 (Rachide) | 0/1 | spalle, polsi, reflusso | sì | – | non attivo (spalle) |
| `mountain-climbers` | core | secondi | 3 × 15-30 s (Markour + Rachide) | 0/2 | reflusso | sì | – | attivo |
| `bird-dog` | core | reps | 3 × 5-15 (Markour) | 0/1 | reflusso | sì | Bird-dog con pausa 3s | attivo |
| `bear-crawl-shoulder-taps` | core | reps | 3 × 10-15 (Markour) | 0/1 | reflusso | sì | – | attivo |
| `quadrupedia` | core | reps | 3 × 8-12 (Rachide) | 0/2 | reflusso | sì | – | attivo |
| `sit-up-crunch` | core | reps | 3 × 8-12 (Rachide) | 0/1 | reflusso | sì | – | non proponibile |
| `wall-slides` | mobilità | reps | 3 × 10-20 (Markour) | 0/1 | – | sì | – | attivo |
| `apertura-petto-mani-dietro` | mobilità | secondi | 3 × 30 s (Markour) | 0/1 | – | sì | – | attivo |
| `stretch-petto-porta` | mobilità | secondi | 3 × 30 s (Markour) | 0/1 | – | sì | – | attivo |
| `rotazioni-pugni-seduto` | mobilità | reps | 3 × 20 (Markour) | 0/1 | – | sì | – | attivo |
| `child-pose-avambracci` | mobilità | secondi | 3 × 30 s (Markour) | 0/1 | reflusso | sì | – | attivo |
| `reverse-tabletop` | mobilità | reps | 3 × 10-15 (Markour) | 1/2 | – | sì | – | attivo |
| `side-lying-leg-lifts` | mobilità | reps | 3 × 10-15 (Markour) | 0/1 | – | sì | – | attivo |
| `test-bacino-rigido` | mobilità | reps | 1 × 8-12 (Rachide) | 0/1 | – | sì | – | non proponibile |
| `stretching-partner` | mobilità | secondi | 1 × 15-30 s (Rachide) | 0/5 | – | manca un partner | – | non proponibile |
| `rotazione-toracica-quadrupedia` | mobilità | secondi | 1 × 30 s (Markour + Rachide) | 0/1 | – | sì | – | attivo |
| `torsione-supina` | mobilità | secondi | 1 × 30 s (Markour + Rachide) | 0/1 | lombare | sì | – | attivo |
| `allungamento-quadrato-lombi` | mobilità | secondi | 3 × 30 s (Markour) | 1/1 | lombare | sì | – | attivo |
| `flessioni-polso-manubrio` | mobilità | reps | 5 × 8-12 (Markour + Rachide) | 0/5 | polsi, gomiti | sì | – | attivo |
| `rilascio-trigger-pallina` | mobilità | reps | 1 × 8-12 (Rachide) | 0/1 | – | da verificare: pallina da tennis | – | attivo |
| `piriforme-sedia` | mobilità | secondi | 1 × 15-30 s (Rachide) | 0/1 | – | sì | – | attivo |
| `retrazione-mento` | mobilità | secondi | 5 × 30-60 s (Markour) | 1/2 | – | sì | – | attivo |
| `mobilita-anche-seduto` | mobilità | secondi | 3 × 10-60 s (Markour) | 0/1 | – | sì | – | attivo |
| `accosciata-profonda` | mobilità | secondi | 1 × 15-30 s (Rachide) | 0/1 | – | sì | – | attivo |
| `mobilita-riscaldamento` | mobilità | secondi | 1 × 15-30 s (Rachide) | 0/1 | – | sì | – | attivo |
| `corsa-tecnica` | gambe | reps | 3 × 8-12 (Rachide) | 0/1 | – | sì | – | non proponibile |
| `circuito-brucia-grassi` | gambe | reps | 3 × 8-12 (Rachide) | 0/1 | impatto | sì | – | attivo |
| `curl-sedia-bicipiti` | trazione | reps | 3 × 5-15 (Markour) | 0/1 | – | sì | – | attivo |
| `pike-spalle-sedia` | spinta | reps | 3 × 5-15 (Markour) | 0/1 | spalle, reflusso | sì | – | non attivo (spalle) |

## Catene del coach (5.15, fase 2 approvata il 22/12/2026)

Markour dichiara i livelli delle skill (Beginner → Final), la dose e un cue per skill, non le varianti né i criteri: lo schema dichiarato resta nella scheda. I gradini sotto sono le progressioni standard a corpo libero, da fonti divulgative (non studi). Ogni gradino dice l'origine: «dichiarato» dove il nome o il testo vengono da Markour, «catena del coach» dove li ho scelti io. Dose: quella dichiarata da Markour per le skill (si parte da 4 serie), tranne i gradini di preparazione, che dicono il loro range. Passaggio: doppia progressione di Rachide. I prerequisiti dicono chi li ha decisi.

- **Planche**: 1. Planche lean · 2. Tuck planche · 3. Advanced tuck planche · 4. Straddle planche · 5. Planche completa (dichiarato). Prerequisiti: 15 push-up in una serie; 15 dip in una serie; Tenuta alle parallele: 30 s in una serie, senza dolore a polsi e spalle; Via libera spalle di un professionista, con la data. Fonti: [CrossFit, planche progressions](https://www.crossfit.com/essentials/planche-progressions), [Antranik, static holds](https://antranik.org/progression-exercises-for-static-holds/), [Fitness Volt, planche](https://fitnessvolt.com/calisthenics/planche/).
- **Front lever**: 1. Scapular pull-up alla sbarra [3 × 8-12] · 2. Tuck front lever · 3. Advanced tuck front lever · 4. Front lever a una gamba · 5. Straddle front lever · 6. Front lever completo (dichiarato). Prerequisiti: 10 trazioni alla sbarra in una serie; 15 rematori inversi alla torre in una serie; Via libera spalle di un professionista, con la data. Fonti: [Breaking Muscle, front lever](https://breakingmuscle.com/fitness/how-to-build-up-to-the-front-lever), [Fitness Volt, front lever](https://fitnessvolt.com/front-lever-guide/).
- **Back lever**: 1. German hang [3 × 10-20 s] · 2. Tuck back lever · 3. Advanced tuck back lever · 4. Back lever a una gamba · 5. Straddle back lever · 6. Back lever completo (dichiarato). Prerequisiti: 10 trazioni alla sbarra in una serie; Via libera spalle di un professionista, con la data; Via libera che nomina l'estensione della spalla a fine corsa. Fonti: [Breaking Muscle, back lever](https://breakingmuscle.com/how-to-build-up-to-the-back-lever/), [Fitness Volt, back lever](https://fitnessvolt.com/calisthenics/back-lever/).
- **L-sit**: 1. L-sit con i talloni a terra · 2. Tuck sit (dichiarato) · 3. L-sit a una gamba · 4. L-sit completa (dichiarato). Prerequisiti: Tenuta alle parallele: 30 s in una serie, senza dolore a polsi e spalle; Pike hold con le ginocchia distese: 15 s; Plank braccia avanzate 3 × 45 s. Fonti: [GMB, L-sit](https://gmb.io/l-sit/), [Antranik, static holds](https://antranik.org/progression-exercises-for-static-holds/).
- **Trazione a un braccio**: 1. Pull-up esplosivo con fermo (dichiarato) · 2. Australian a un braccio alla torre (dichiarato) · 3. Archer pull-up · 4. Trazione a un braccio assistita · 5. Negativa a un braccio · 6. Trazione a un braccio (dichiarato). Prerequisiti: 10 trazioni alla sbarra in una serie; 15 rematori inversi alla torre in una serie; Via libera spalle di un professionista, con la data. Fonti: [Fitness Volt, one arm pull-up](https://fitnessvolt.com/calisthenics/one-arm-pull-up/), [Antranik, one arm pull-up](https://antranik.org/one-arm-pullup/).
- **Reverse planche**: catena da definire. Le fonti consultate non danno una progressione condivisa e Markour la mostra senza varianti: la catena del coach si scrive quando arrivi al Back lever, gradino «Advanced tuck», a 4 × 15 s.
- **Verticale sulle braccia (handstand)**, prerequisiti: Via libera spalle di un professionista, con la data (regola del coach).
- **Piegamenti in verticale**, prerequisiti: 20 V-push ups (dichiarato); 15-30 secondi in verticale (dichiarato); Via libera spalle di un professionista, con la data (regola del coach).
- **Dragon flag**, prerequisiti: Hollow hold 3 × 30 s (regola del coach); Reflusso in bersaglio: media dei 7 giorni ≤ 0,5 (regola del coach).

## Blocchi di mobilità e postura

- **Routine gobba** (almeno 3 volte a settimana; fonte della frequenza: metodo-markour.md §6, Postura [D]): `wall-slides`, `rotazioni-pugni-seduto`, `reverse-tabletop`, `apertura-petto-mani-dietro`, `stretch-petto-porta`, `child-pose-avambracci`.
- **Protocollo bacino** (non specificato nei contenuti; fonte della frequenza: metodo-markour.md §11.6: la frequenza non è dichiarata): `test-bacino-rigido`, `side-plank` gradino 2, `side-lying-leg-lifts`, `side-plank` gradino 3, `affondo-bulgaro`, `bear-crawl-shoulder-taps`.
- **Correttivo quotidiano** (ogni giorno; fonte della frequenza: dosaggio dichiarato della retrazione del mento): `retrazione-mento`. Nel protocollo «rimetti a posto il corpo» ogni esercizio dura 30-60 secondi ed è ripetuto 5-6 volte. Nella libreria è identificata solo la retrazione del mento: gli altri esercizi del protocollo non sono specificati nei contenuti letti.

## Traguardi dichiarati

- **Full body intermedio esplosivo** (metodo-markour.md §2 (contenuti 2022)): 15/20 push ups (`push-up`; lettura Rachide: conta il limite basso dichiarato (15), in una serie); 15 dips (`dip`; lettura Rachide: in una serie); 8 handstand push ups (`handstand-push-up`; lettura Rachide: in una serie, dal gradino 2 (al muro) in su); 10 pull ups (`pull-up`; lettura Rachide: in una serie); 15 Australian chin ups (`australian-pull-up`; lettura Rachide: in una serie; a casa vale il rematore inverso alla torre (equivalenza Rachide)); 10 squat jumps (`squat-jump`; lettura Rachide: in una serie).

## Nel ripianificatore di Rachide

Esercizi Markour a corpo libero che entrano nella libreria di Rachide (storico nel diario, contano nelle serie per gruppo), per dare al ripianificatore una scelta in più fuori casa o il passo dopo in una catena. Il testo della tecnica viene dalla scheda Markour (verificato dallo strumento); serie, gruppo, zone, tempi e dove entrano sono regola Rachide e la scheda lo dice.

| in Rachide | scheda Markour | dalla scheda | serie | dove entra (regola Rachide) |
|---|---|---|---|---|
| Archer push-up | `push-up` gradino 2 «Archer Push Ups» (dichiarato) | Piegamento con un braccio che spinge e l'altro teso lateralmente. | 3×5-10 per lato (Rachide) | passo dopo i Push-up piedi rialzati (catena del coach, nell'ordine dei gradini Markour); non riempie le sedute finché non è nel piano |
| Dip tra due sedie | `dip` gradino 1 «Dip tra due sedie» (dichiarato) | Appoggia le mani su due sedie, scendi piegando le braccia e risali. | 3×5-10 (Rachide) | fuori casa al posto dei Dip alle parallele: stesso movimento, stesso gruppo |
| Pistol squat assistito | `pistol-squat` gradino 1 «One leg squat assistito tra sedie» (dichiarato) | Squat monopodalico tra due sedie con appoggio. Tutta la pianta a terra, peso fra il centro del piede e il tallone. Tesa in avanti, sollevata quanto basta per non toccare terra. Un po' inclinato in avanti per bilanciare, schiena lunga. | 3×6-10 per lato (Rachide) | fuori casa fra gli esercizi che riempiono le gambe, dopo quelli che c'erano |
| Curl con la sedia | `curl-sedia-bicipiti` (mostrato) | Seduto, solleva una sedia di legno in curl. | 3×8-12 (Rachide) | fuori casa senza bande fra gli esercizi che riempiono i bicipiti, dopo il Curl isometrico asciugamano |
| Bear crawl con tocchi alle spalle | `bear-crawl-shoulder-taps` (dichiarato) | In quadrupedia con ginocchia sollevate, tocca alternativamente la spalla opposta. Sotto le spalle, dita aperte. Sotto le anche, sollevate di pochi centimetri. Piatta come un tavolo: il bacino non sale e non ruota. | 3×10-15 (Markour) | fuori casa fra gli esercizi che riempiono il core, dopo quelli che c'erano |

## Consigli e routine

21 voci da `dati/markour/alimentazione-e-abitudini.md` (metodo-markour.md §9), solo lettura, con il livello di evidenza: affermazione dell'autore 14, messaggi non uniformi nei contenuti 1, affermazione debole e ironica 2, citazione indiretta non verificata 1, esperienza personale dell'autore 1, abitudine mostrata, non prescritta 2.
