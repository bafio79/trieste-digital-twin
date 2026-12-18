"""Estrae le frasi italiane visibili da app.js, index.html e monumenti.js in strumenti/lingue/frasi.json.
Ogni frase è un pezzo di testo tra due tag; '#' sta per un valore inserito dal codice (numero o nome).
Uso: python strumenti/lingue/estrai.py
"""
import re, json, html, os
QUI = os.path.dirname(os.path.abspath(__file__)); RAD = os.path.join(QUI, '..', '..')

def stringhe(src):
    """Tutte le stringhe JS ('..', "..", `..` con ${} sostituiti da #), anche dentro ${}."""
    out = []; i = 0; n = len(src)
    def tmpl(i):  # src[i] == '`'
        buf = []; i += 1
        while i < n:
            c = src[i]
            if c == '\\': buf.append(src[i:i+2]); i += 2; continue
            if c == '`': out.append(''.join(buf)); return i + 1
            if c == '$' and src[i+1:i+2] == '{':
                buf.append('#'); i = expr(i + 2); continue
            buf.append(c); i += 1
        return i
    def quoted(i):
        q = src[i]; j = i + 1; buf = []
        while j < n and src[j] != q and src[j] != '\n':
            if src[j] == '\\': buf.append(src[j:j+2]); j += 2; continue
            buf.append(src[j]); j += 1
        out.append(''.join(buf)); return j + 1
    def expr(i):  # fino alla } che chiude
        d = 0
        while i < n:
            c = src[i]
            if c in '\'"': i = quoted(i); continue
            if c == '`': i = tmpl(i); continue
            if c == '{': d += 1
            elif c == '}':
                if d == 0: return i + 1
                d -= 1
            i += 1
        return i
    while i < n:
        c = src[i]
        if c == '/' and src[i+1:i+2] == '/': i = src.find('\n', i); i = n if i < 0 else i; continue
        if c == '/' and src[i+1:i+2] == '*': i = src.find('*/', i) + 2; continue
        if c in '\'"': i = quoted(i); continue
        if c == '`': i = tmpl(i); continue
        if c == '/' and re.match(r'[=(,:;!&|?{}\[\s]', src[i-1:i] or ' ') :  # regex letterale
            m = re.match(r'/(?:\\.|\[(?:\\.|[^\]])*\]|[^/\\\n])+/[a-z]*', src[i:])
            if m: i += m.end(); continue
        i += 1
    return out

UNE = lambda s: s.replace("\\'", "'").replace('\\"', '"').replace('\\n', '\n').replace('\\`', '`')
def pezzi(s):
    s = UNE(s)
    for p in re.sub(r'<[^>]*>', '\x00', s).split('\x00'):
        p = html.unescape(p).strip()
        if una(p): yield p
    for a in re.findall(r'(?:title|aria-label|placeholder|alt)="([^"#]*[a-zà-ù][^"]*)"', s): yield a
    s = re.sub(r'<[^>]*>', '\x00', s)
    for p in s.split('\x00'):
        for q in p.split('\n'):
            q = html.unescape(q).strip()
            if re.search(r'[a-zàèéìòù’]{3,}', q) and not re.search(r'[{}=<>]|^\w+$|https?:|\.js$|^[\w#.-]+$', q): yield q
            elif re.search(r'[a-zàèéìòù’]{2,} [a-zàèéìòù’]{2,}', q) and not re.search(r'[{}=<>]|https?:', q): yield q

V = set()
UNA = set('abitanti acqua affinità affitti agricoltura altezze ambiente animali anziani artigiani auto bambini beni buio cani casa case centro circa commercianti denunce diploma epoca facciate farmacie giochi lavoro letti lontane luoghi medici metri moto notti ora ore persone ricostruita ricostruite scuole servizi sicurezza specie sport strade tetti uffici veicoli verde viaggi vicine stilizzata pietra rame'.split())
NO1 = set('ArrowDown ArrowUp Enter Escape GFMAMGLASOND MultiPoint NFD Point SKIPPED Trieste Italia Opicina Scorcola Miramare Ponterosso Lanterna'.split())
def una(p):
    if re.fullmatch(r"[A-ZÀ-Ú][a-zà-ù]+\.", p): return True
    return re.fullmatch(r"[A-ZÀ-Ú][a-zà-ù’']{2,}", p) and p not in NO1 or p in UNA
def nota(s):
    s = re.sub(r'\s+', ' ', s).strip()
    if len(s) > 1: V.add(s)
for f in ('app.js', 'monumenti.js'):
    for s in stringhe(open(os.path.join(RAD, f), encoding='utf-8').read()):
        for p in pezzi(s): nota(p)
h = open(os.path.join(RAD, 'index.html'), encoding='utf-8').read()
for sc in re.findall(r'<script>(.*?)</script>', h, re.S):
    for s in stringhe(sc):
        for p in pezzi(s): nota(p)
h = re.sub(r'<style.*?</style>|<script.*?</script>', '', h, flags=re.S)
for p in pezzi(h.replace('\n', ' ')): nota(p)
m = open(os.path.join(RAD, 'data', 'meta.js'), encoding='utf-8').read()
for t in re.findall(r'"testo":"((?:[^"\\]|\\.)*)"', m): nota(json.loads('"' + t + '"'))
for x in ('# in numeri', 'Lingua', 'Lingua: #', 'Le altre lingue sono quelle delle comunità più numerose di Trieste (Istat, residenti stranieri al 1° gennaio 2025). Traduzione automatica di Claude: l’interfaccia è tradotta, i testi lunghi sono in inglese.'): nota(x)
SCARTA = re.compile(r'^[#.][\w-]+([\s{,:\[>]|$)|^[\[:(]|rgb\(|translate\(|rotate\(|linear-gradient|vec\d|image/png|use strict|jam bad|file non trovato|inCan|\[data-|button,|^[\w-]+/[\w-]+$')
F = sorted((s for s in V if not SCARTA.search(s) or re.match(r'^#[ ,.:]|^# \w|^#, |^# di ', s)), key=lambda s: (len(s), s))
json.dump(F, open(os.path.join(QUI, 'frasi.json'), 'w', encoding='utf-8', newline=''), ensure_ascii=False, indent=0)
# le chiavi già numerate restano ferme: le nuove vanno in coda
CH = os.path.join(QUI, 'src', 'chiavi.json'); C = json.load(open(CH, encoding='utf-8')); vecchie = set(C)
nuove = [s for s in F if s not in vecchie]; C += nuove
json.dump(C, open(CH, 'w', encoding='utf-8', newline=''), ensure_ascii=False, indent=0)
for i, s in enumerate(nuove, len(C) - len(nuove)): print(f'{i}\t{s}')
print(len(F), 'frasi,', sum(len(s.split()) for s in F), 'parole')
