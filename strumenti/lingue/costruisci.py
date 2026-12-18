"""Costruisce lingue/<codice>.js dalle traduzioni in strumenti/lingue/src/<codice>.tsv.
Ogni riga del .tsv è 'numero<TAB>traduzione', dove il numero è la posizione della frase italiana in src/chiavi.json.
Le righe con chiave testuale 'it:<frase italiana><TAB>traduzione' servono per frasi aggiunte dopo.
Uso: python strumenti/lingue/costruisci.py
"""
import json, os, glob
QUI = os.path.dirname(os.path.abspath(__file__)); RAD = os.path.join(QUI, '..', '..')
K = json.load(open(os.path.join(QUI, 'src', 'chiavi.json'), encoding='utf-8'))
os.makedirs(os.path.join(RAD, 'lingue'), exist_ok=True)
for f in sorted(glob.glob(os.path.join(QUI, 'src', '*.tsv'))):
    c = os.path.basename(f)[:-4]; D = {}
    for n, r in enumerate(open(f, encoding='utf-8').read().splitlines(), 1):
        if not r.strip(): continue
        a, b = r.split('\t', 1)
        k = a[3:] if a.startswith('it:') else K[int(a)]
        if k.count('#') != b.count('#'):
            print(f'{c}:{n} numero di # diverso: {k!r} -> {b!r}')
        # uguale all'italiano: si tiene, altrimenti comparirebbe l'inglese
        if b != k or c != 'en': D[k] = b
    js = f'LINGUA({json.dumps(c)},' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ');\n'
    open(os.path.join(RAD, 'lingue', c + '.js'), 'w', encoding='utf-8', newline='').write('// traduzione automatica di Claude, da strumenti/lingue\n' + js)
    print(c, len(D), 'frasi', len(js.encode()) // 1024, 'KB')
