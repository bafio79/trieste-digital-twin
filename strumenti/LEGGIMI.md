# Strumenti

Script Python che preparano i dati della mappa. Servono `numpy`, `shapely`; per il terreno anche `rasterio` e `pyproj`.

- `mappa.py`: legge i dati già nel progetto (`data/*.js`).
- `facciate/fac.py`: **i disegni delle facciate**, un blocco per isolato. `python strumenti/facciate/fac.py` riscrive `data/facciate.js`.
- `facciate/isolati.txt`: la maggior parte delle facciate, una riga per muro (finestre, piani, cornici, balconi). La sintassi è in testa a `facciate/rapide.py`, che la legge; `facciate/muri.json` collega ogni muro all'edificio del modello. Le aggiunge `fac.py`. La mappa disegna insieme solo le facciate più vicine (al massimo circa 1400, 500 sul telefono: `vicine()` in `app.js`) e salta quelle girate dall'altra parte.
- `facciate/muri.py x0 x1 y0 y1`: elenca i muri su strada (edificio, numero del muro, lunghezza, orientamento).
- `facciate/pdf.py`, `foto.py`, `conv.py`, `fogli.py`: estraggono foto e didascalie dalle schede PPCS del Comune di Trieste (CC BY 4.0). Si lanciano dalla cartella con i PDF in `pdf/`.
- `edifici/`: terreno LiDAR, edifici ed epoche. Si lanciano dalla cartella con i dati regionali scaricati, che non sono nel progetto.

Il Canal Grande è in `app.js` (`CANALE`): i due bacini sono misurati sul terreno LiDAR della Regione, i ponti sono schematici.

Regola: si disegna solo ciò che si vede in una foto aperta. Dove la foto manca, il muro resta liscio.
