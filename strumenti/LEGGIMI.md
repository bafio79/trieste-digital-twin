# Strumenti

Script Python che preparano i dati della mappa. Servono `numpy`, `shapely`; per il terreno anche `rasterio` e `pyproj`.

- `mappa.py`: legge i dati già nel progetto (`data/*.js`).
- `facciate/fac.py`: **i disegni delle facciate**, un blocco per isolato. `python strumenti/facciate/fac.py` riscrive `data/facciate.js`.
- `facciate/isolati.txt`: la maggior parte delle facciate, una riga per muro (finestre, piani, cornici, balconi). La sintassi è in testa a `facciate/rapide.py`, che la legge; `facciate/muri.json` collega ogni muro all'edificio del modello. Le aggiunge `fac.py`. Dopo `fac.py` va rilanciato `genera.py`.
- `facciate/genera.py`: **le facciate ricostruite** degli edifici di prima del 1919 senza foto. Prende piani, forme e cornici da una facciata vera simile (altezza, distanza), conta le finestre dalla lunghezza del muro e scrive `data/ricostruite.js`. Sui cortili e lontano dal centro toglie gli ornamenti. `EPOCHE` in testa dice quali epoche generare.
- `facciate/muri.py x0 x1 y0 y1`: elenca i muri su strada (edificio, numero del muro, lunghezza, orientamento).
- `facciate/pdf.py`, `foto.py`, `conv.py`, `fogli.py`: estraggono foto e didascalie dalle schede PPCS del Comune di Trieste (CC BY 4.0). Si lanciano dalla cartella con i PDF in `pdf/`.
- `edifici/`: terreno LiDAR, edifici ed epoche. Si lanciano dalla cartella con i dati regionali scaricati, che non sono nel progetto.

Come si disegnano: tutte le facciate, vere e ricostruite, sono un solo oggetto disegnato dalla scheda grafica (`muriFacciate` in `facciate.js`). Entro circa 480 m (320 sul telefono) le vere si ridisegnano con balconi e cornici in rilievo, al massimo circa 260 insieme, 110 sul telefono (`vicine()` in `app.js`).

Il Canal Grande è in `app.js` (`CANALE`): i due bacini sono misurati sul terreno LiDAR della Regione, i ponti sono schematici.

Regola: una facciata è "dal vero" solo se viene da una foto aperta. Quelle ricostruite non hanno balconi né portoni e la scheda dell'edificio le dichiara tali. Chiese, capannoni ed epoche senza modelli restano lisci.
