# Strumenti

Script Python che preparano i dati della mappa. Servono `numpy`, `shapely`; per il terreno anche `rasterio` e `pyproj`.

- `mappa.py`: legge i dati già nel progetto (`data/*.js`).
- `facciate/fac.py`: **i disegni delle facciate**, un blocco per isolato. `python strumenti/facciate/fac.py` riscrive `data/facciate.js`.
- `facciate/muri.py x0 x1 y0 y1`: elenca i muri su strada (edificio, numero del muro, lunghezza, orientamento).
- `facciate/pdf.py`, `foto.py`, `conv.py`, `fogli.py`: estraggono foto e didascalie dalle schede PPCS del Comune di Trieste (CC BY 4.0). Si lanciano dalla cartella con i PDF in `pdf/`.
- `edifici/`: terreno LiDAR, edifici ed epoche. Si lanciano dalla cartella con i dati regionali scaricati, che non sono nel progetto.

Regola: si disegna solo ciò che si vede in una foto aperta. Dove la foto manca, il muro resta liscio.
