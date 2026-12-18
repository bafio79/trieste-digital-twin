# Strumenti

Script Python che preparano i dati della mappa. Servono `numpy`, `shapely`; per il terreno anche `rasterio` e `pyproj`.

- `mappa.py`: legge i dati già nel progetto (`data/*.js`).
- `facciate/fac.py`: **i disegni delle facciate**, un blocco per isolato. `python strumenti/facciate/fac.py` riscrive `data/facciate.js`.
- `facciate/isolati.txt`: la maggior parte delle facciate, una riga per muro (finestre, piani, cornici, balconi). La sintassi è in testa a `facciate/rapide.py`, che la legge; `facciate/muri.json` collega ogni muro all'edificio del modello. Le aggiunge `fac.py`. Dopo `fac.py` va rilanciato `genera.py`.
- `facciate/genera.py`: **le facciate ricostruite** degli edifici senza foto. Fino al 1945 prende piani, forme e cornici da una facciata vera simile (altezza, distanza), conta le finestre dalla lunghezza del muro e scrive `data/ricostruite.js`. Dopo il 1945, o con epoca ignota, usa tipi moderni generici (`moderno()`), da sostituire quando ci saranno abbastanza facciate vere di quelle epoche. Sui cortili e lontano dal centro toglie gli ornamenti. `EPOCHE` in testa dice quali epoche generare.
- `facciate/usi.py`: scrive `facciate/usi.json`, l'elenco di chiese e capannoni usato da `genera.py`. Serve la cartella con i dati regionali.
- `facciate/muri.py x0 x1 y0 y1`: elenca i muri su strada (edificio, numero del muro, lunghezza, orientamento).
- `facciate/pdf.py`, `foto.py`, `conv.py`, `fogli.py`: estraggono foto e didascalie dalle schede PPCS del Comune di Trieste (CC BY 4.0). Si lanciano dalla cartella con i PDF in `pdf/`.
- `edifici/`: terreno LiDAR, edifici ed epoche. Si lanciano dalla cartella con i dati regionali scaricati, che non sono nel progetto.

Come si disegnano: tutte le facciate, vere e ricostruite, sono un solo oggetto disegnato dalla scheda grafica (`muriFacciate` in `facciate.js`). Entro circa 480 m (320 sul telefono) le vere si ridisegnano con balconi e cornici in rilievo, al massimo circa 260 insieme, 110 sul telefono (`vicine()` in `app.js`).

- `edifici/tetti.py`: **i tetti a falde**, calcolati dalla pianta di ogni edificio; riscrive `data/tetti.js`. Ogni lato libero genera una falda, i lati contro un vicino alto uguale diventano timpani. Pendenze e tetti piani si regolano in `falda()`. Non sono rilevati. La mappa li disegna con `tetti()` in `app.js`.
- `monumenti.js` (nella cartella principale, scritto a mano): **chiese e monumenti modellati sulle foto**. Ogni monumento ha un'origine, un asse verso l'esterno della facciata e una quota; i pezzi (`colonna`, `frontone`, `cup`, `cella`, `rosone`, `balaustra`, `statua`…) si mettono in metri lungo l'asse. In cima: `QUOTE` corregge l'altezza dei volumi, `SENZA_TETTO` toglie le falde generate, `NUDI` toglie le finestre generate, `VIA` toglie un volume (demolito, come la Sala Tripcovich, o ricostruito a mano, come gli spalti di San Giusto), `SCAVI` abbassa il terreno. `mura()` disegna muri a scarpa con cordone e parapetto, `fila()` una riga di aperture uguali. I numeri sono quelli dei volumi in `edifici`: se si rigenera la geometria vanno ricontrollati.

Il Canal Grande è in `app.js` (`CANALE`): i due bacini sono misurati sul terreno LiDAR della Regione, i ponti sono schematici.

Cameo nascosto: "Il tuffo" (Santarossa, Moro) sopra lo scalone di San Giovanni. Modello in `monumenti.js`, tocco, ricerca e avvicinamento in `app.js` (`TUFFO`, `cameo`). Non va messo negli elenchi. Scalone dal LiDAR; misure della scultura stimate dai disegni.

**Città che si muove** (`vita.js`, dati in `data/vita.js`, preparati da `vita/genera.py`):
- Bus: **veri**, dal GPS (`pullBus` in `app.js`). `aggancia()` li mette sul percorso della linea, `segui()` li fa avanzare tra un segnale e l'altro, al massimo 75 secondi. Toccando una fermata si leggono gli arrivi previsti. Percorsi e fermate cambiano con l'orario: rilanciare `genera.py` con il GTFS nuovo (quello usato vale fino al 28 febbraio 2027). Un bus che non si aggancia resta alla posizione GPS.
- Auto e persone: **non ci sono**. Per Trieste non esiste un dato aperto in tempo reale e si è scelto di non simularle.

**Etichette delle icone** (`sotto()` e `tip()` in `app.js`): col mouse al passaggio, col dito al tocco. Ogni icona ha la sua etichetta. I pulsanti usano l'attributo `data-tip="Titolo|dettaglio"`.

**Solo luoghi pubblici** (`pubblici.py`): toglie da `data/meta.js` attività commerciali e studi privati, ricalcola "A piedi", "Farmacie e ospedali" e "Aree cani", elimina il tema sui negozi. Va rilanciato se `meta.js` viene rigenerato.

**Solo open data**: niente cifre riprese da giornali o da privati. Tolti per questo le denunce del Sole 24 Ore, Ires, il calendario delle crociere. I cani registrati vengono dal comunicato del Comune (sito in CC BY 4.0), non dai giornali. Resta fuori dalla definizione stretta BusOne (posizioni dei bus, uso non commerciale).

Regola per i beni storici: **mai finestre inventate** su chiese, campanili, mura, castelli, torri e resti antichi. O si modellano sulle foto libere, o restano ciechi e la scheda lo dice. Prima di modellare, controllare che il volume sia quello giusto con la pianta e il nome della via.

Regola: una facciata è "dal vero" solo se viene da una foto aperta. Quelle ricostruite non hanno balconi né portoni e la scheda dell'edificio le dichiara tali. Chiese, capannoni, rimesse e annessi (tipi `Y|…`) hanno un segno generico, e la scheda lo dice; i muri ciechi che spuntano sopra i vicini hanno solai e finestrelle. Restano lisci solo i volumi coperti da altri.

## Lingue

Il sito è scritto in italiano. `lingue.js` sostituisce i testi visibili con la traduzione della lingua scelta (tastino in alto a destra, oppure `?l=sl` nell'indirizzo; al primo accesso segue la lingua del browser).

- `python strumenti/lingue/estrai.py` raccoglie le frasi italiane da `app.js`, `index.html`, `monumenti.js` e `data/meta.js`; le nuove vanno in coda a `src/chiavi.json` senza spostare i numeri delle vecchie.
- Le traduzioni stanno in `src/<codice>.tsv`: `numero<TAB>traduzione`, oppure `it:<frase italiana><TAB>traduzione`. `#` è un valore inserito dal codice (numero o nome).
- `python strumenti/lingue/costruisci.py` scrive `lingue/<codice>.js`.
- Italiano, sloveno e inglese sono completi. Le altre lingue sono quelle delle comunità straniere più numerose (Istat, residenti al 1° gennaio 2025): hanno tradotta l'interfaccia (`src/nucleo.json`), il resto compare in inglese.
- Traduzione automatica di Claude, da far rileggere a madrelingua.
