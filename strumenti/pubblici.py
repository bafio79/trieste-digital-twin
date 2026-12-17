"""Tiene nel sito solo luoghi pubblici o di servizio pubblico: niente attività commerciali.
Uso: python pubblici.py          (riscrive data/meta.js e data/gradienti.js; serve numpy)
 - toglie alimentari, negozi, bar e ristoranti, veterinari e negozi per animali, banche, corrieri, cinema, palestre e studi medici privati
 - ricalcola dai luoghi rimasti i campi "servizi" (su 5), "sanita" e "cani", e le etichette delle loro linee
 - elimina il campo "negozi"
Va rilanciato ogni volta che meta.js viene rigenerato dai dati di origine.
"""
import json, re, base64, os, sys
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../data/')
leggi = lambda f: open(D + f, encoding='utf-8', newline='').read()
t = leggi('meta.js'); i0 = t.index('{'); M, i1 = json.JSONDecoder().raw_decode(t[i0:]); i1 += i0
g = leggi('gradienti.js'); B = b''.join(base64.b64decode(q) for q in re.findall(r'"dati": "([^"]+)"', g))

# ---------- quali luoghi restano. Tipi: 3 farmacie, 4 sanità, 6 aree cani, 7 scuole, 8 cultura, 9 giochi, 10 uffici, 11 fontanelle, 12 fermate, 13 sport, 14 presìdi, 15 nidi
SAN = re.compile(r'ospedale|\bcsm\b|distretto|guardia medica|pronto soccorso|presidio|burlo', re.I)
UFF = re.compile(r'post[ae]|^trieste \d+|^ts19|municipio|centro civico|ricreatorio comunale|microarea|universit|^sala |polo giovani', re.I)
NO = {8: re.compile(r'cinema|ariston|generali|^club|casa del popolo', re.I), 10: re.compile(r'sailpost|kipoint|gls', re.I),
      13: re.compile(r"gym|danza10|karate|olympic rock|gravità zero|palacova", re.I)}
POSTA = re.compile(r'uff\w* postale|poste?\b|^trieste \d+|^ts19', re.I)


def resta(p):
    k, n = p[0], p[1] or ''
    if k in (0, 1, 2, 5): return False
    if k == 4: return bool(SAN.search(n))
    if k == 6: return not n                  # quelle con un nome sono club e centri di addestramento
    if k == 10: return bool(UFF.search(n)) and not NO[10].search(n)
    return not (k in NO and NO[k].search(n))


def nome(p):
    if p[0] == 3:
        n = re.sub(r'\s+(S\.?\s?r\.?\s?l\.?|S\.?\s?n\.?\s?c\.?|S\.?\s?a\.?\s?s\.?)(?=\s|$).*', '', p[1], flags=re.I).strip()
        p[1] = n if n.lower().startswith('farmacia') else 'Farmacia ' + n
    return p


prima = len(M['poi']); M['poi'] = [nome(p) for p in M['poi'] if resta(p)]

# ---------- campi
F = M['F']; w, h, cs = F['w'], F['h'], F['cs']; n = w * h; H = M['H']['ext'][1]
X = (np.arange(w) + .5) * cs; Y = H - (np.arange(h) + .5) * cs; gx, gy = np.meshgrid(X, Y)


def campo(k):
    a, b = F['o'][k]; d = F['dom'][k]
    return d[0] + (np.frombuffer(B, '<u2', n, a) / 65535 * 1.2 - .1).reshape(h, w) * (d[1] - d[0]), np.frombuffer(B, 'u1', n, b).reshape(h, w)


def sfuma(z, s):
    r = int(4 * s + 1); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); z = np.pad(z, r, mode='edge')
    for asse in (0, 1): z = np.apply_along_axis(lambda q: np.convolve(q, k, 'valid'), asse, z)
    return z


def dist(f):
    d = np.full((h, w), 1e12)
    for p in M['poi']:
        if f(p): d = np.minimum(d, (gx - p[2]) ** 2 + (gy - p[3]) ** 2)
    return np.sqrt(d)


nuovi = {}
SERV = [lambda p: p[0] == 12, lambda p: p[0] == 3, lambda p: p[0] in (7, 15), lambda p: p[0] == 9, lambda p: p[0] == 10 and POSTA.search(p[1] or '')]
nuovi['servizi'] = (sfuma(sum((dist(f) <= 500).astype(float) for f in SERV), 2), [0, 5, 1])
nuovi['sanita'] = (sfuma(dist(lambda p: p[0] in (3, 4)), 1), F['dom']['sanita'])
nuovi['cani'] = (sfuma(dist(lambda p: p[0] == 6), 1), F['dom']['cani'])

ab, aa = campo('abitanti'); pop = np.where(aa > 60, np.maximum(ab, 0), 0)
print('luoghi', prima, '->', len(M['poi']), {k: sum(p[0] == k for p in M['poi']) for k in sorted({p[0] for p in M['poi']})})
for k in ('sanita', 'cani'):
    v0, v1 = campo(k)[0], nuovi[k][0]
    print(k, 'abitanti entro 500 m: prima %.0f%%, ora %.0f%%' % tuple(100 * pop[v < 500].sum() / pop.sum() for v in (v0, v1)), 'scarto mediano %.0f m' % np.median(np.abs(v0 - v1)[aa > 200]))

# ---------- scrittura: stessi blocchi, senza "negozi"
O = bytearray(); o = {}


def metti(q):
    while len(O) % 4: O.append(0)
    a = len(O); O.extend(q); return a


for k, (a, b) in F['o'].items():
    if k == 'negozi': continue
    if k in nuovi:
        v, d = nuovi[k]; F['dom'][k] = d
        q = (np.clip(((v - d[0]) / (d[1] - d[0]) + .1) / 1.2, 0, 1) * 65535).round().astype('<u2').tobytes()
        P = []                               # etichette sulle linee: un punto ogni 2,2 km per ciascun valore
        al = campo(k)[1]; gr = np.hypot(*np.gradient(v))
        for x in np.arange(d[0] + d[2], d[1], d[2]):
            ok = np.argwhere((np.abs(v - x) < np.maximum(gr * .5, 1e-9)) & (al > 220) & (gr > 0)); Q = []
            for j, i in ok[np.argsort(-pop[ok[:, 0], ok[:, 1]], kind='stable')]:
                c = (round(X[i]), round(Y[j]))
                if all(np.hypot(c[0] - e[0], c[1] - e[1]) > 2200 for e in Q) and len(Q) < 8: Q.append(c)
            P += [[float(x), *c] for c in Q]
        M['iso'][k] = P
    else: q = B[a:a + 2 * n]
    o[k] = [metti(q), metti(B[b:b + n])]
F['coast'] = metti(B[F['coast']:F['coast'] + 2 * n]); F['o'] = o; F['dom'].pop('negozi', None); M['iso'].pop('negozi', None)
for c in M['G']:
    for k in ('negozi', 'servizi', 'sanita', 'cani'): c.pop(k, None)
js = json.dumps(M, ensure_ascii=False, separators=(',', ':'))
open(D + 'meta.js', 'w', encoding='utf-8', newline='').write(t[:i0] + js + t[i1:])
L = 3 * 2 ** 18; parti = [dict(formato='base64, vedi meta.json', parte=i, dati=base64.b64encode(O[a:a + L]).decode()) for i, a in enumerate(range(0, len(O), L))]
open(D + 'gradienti.js', 'w', encoding='utf-8', newline='').write('DATI.gradienti=[\n' + ',\n'.join('{\n' + ',\n'.join('%s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in p.items()) + '\n}' for p in parti) + '\n];')
print('gradienti MB %.1f' % (len(O) / 1e6), {k: M['iso'][k][:3] for k in nuovi})
