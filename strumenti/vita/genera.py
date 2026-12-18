"""Prepara data/vita.js (con navi/r26.txt e navi/r27.txt per le crociere): percorsi e fermate dei bus.
Uso: python genera.py CARTELLA   (con gtfs/*.txt)
 - gtfs: https://proxy.busone.app/TPLFVG/ (BusOne, fonte NAP/CCISS; uso non commerciale)
"""
import sys,os,json,csv,re,base64,collections
import numpy as np, shapely
from math import hypot
S=sys.argv[1]+'/';QUI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/')
def xy(lat,lon):
    u=lon-13.78;v=lat-45.67;return 8572.717+77890.933*u+1692.474*v-1387.794*u*v+.32*u*u+14.509*v*v,7107.049-1186.574*u+111099.859*v+.912*u*v+486.44*u*u+9.327*v*v
W,H,K=17800,15750,3.5                      # K: passi per metro nelle coordinate a 16 bit
q=lambda p:[max(0,min(65535,round(c*K))) for c in p]
b=lambda a,t:base64.b64encode(np.asarray(a,dtype=t).tobytes()).decode()
# ---------- bus
rd=lambda f:csv.DictReader(open(S+'gtfs/'+f+'.txt',encoding='utf-8-sig'))
R={r['route_id']:r for r in rd('routes')};SH=collections.defaultdict(list)
for r in rd('shapes'): SH[r['shape_id']].append((int(r['shape_pt_sequence']),*xy(float(r['shape_pt_lat']),float(r['shape_pt_lon']))))
ok={}
for s,v in SH.items():
    P=[p[1:] for p in sorted(v)];P=[p for i,p in enumerate(P) if not i or p!=P[i-1]]
    if len(P)>1 and all(-500<=x<=W+900 and -500<=y<=H+900 for x,y in P): ok[s]=P
FE={r['stop_id']:xy(float(r['stop_lat']),float(r['stop_lon'])) for r in rd('stops')}
TR={r['trip_id']:r for r in rd('trips') if r['shape_id'] in ok};OR=collections.defaultdict(list)
mi=lambda h:int(h[:-6])*60+int(h[-5:-3])
for r in rd('stop_times'):
    if r['trip_id'] in TR: OR[r['trip_id']].append((int(r['stop_sequence']),mi(r['departure_time'] or r['arrival_time']),r['stop_id']))
# servono solo a seguire i bus veri: per ogni linea i percorsi, le fermate in ordine e i tempi medi tra una e l'altra
memo={};GR=collections.defaultdict(list)
for i,r in TR.items():
    o=sorted(OR[i]);s=r['shape_id'];ch=(r['route_id'].split(':')[-1],s,tuple(x[2] for x in o))
    if len(o)>1: GR[ch].append([x[1]-y[1] for x,y in zip(o[1:],o)])
rotte=sorted({c[0] for c in GR});si=sorted({c[1] for c in GR});fe=sorted({f for c in GR for f in c[2]});pa=[]
for (ro,s,fs),tt in GR.items():                # progressiva di ogni fermata lungo il percorso, sempre in avanti
    P=np.array(ok[s]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];a=0;D=[]
    for f in fs:
        F=np.array(FE[f]);best=None
        for j in range(len(P)-1):
            if d[j+1]<a: continue
            u=P[j+1]-P[j];L=u@u or 1;t_=max(0,min(1,(F-P[j])@u/L));e=hypot(*(P[j]+u*t_-F));x=d[j]+t_*(d[j+1]-d[j])
            if x<a: continue
            if best is None or e<best[0]-1e-6: best=(e,x)
            if best[0]<25 and x>best[1]+400: break
        a=best[1] if best else a;D.append(round(a))
    pa.append((rotte.index(ro),si.index(s),[fe.index(f) for f in fs],D,[0]+[min(255,max(1,round(x/5))) for x in np.mean(tt,axis=0)*60]))
sh=[list(shapely.LineString(ok[s]).simplify(.8).coords) for s in si];NO={r['stop_id']:r['stop_name'] for r in rd('stops')}
bus=dict(rotte=rotte,fi=fe,fn=[NO[f] for f in fe],fp=b([c for f in fe for c in q(FE[f])],'<u2'),
 sn=b([len(x) for x in sh],'<u2'),sp=b([c for x in sh for p in x for c in q(p)],'<u2'),
 pr=b([p[0] for p in pa],'u1'),ps=b([p[1] for p in pa],'<u2'),pn=b([len(p[2]) for p in pa],'u1'),pf=b([x for p in pa for x in p[2]],'<u2'),pd=b([x for p in pa for x in p[3]],'<u2'),pt=b([x for p in pa for x in p[4]],'u1'))
print('corse',len(TR),'schemi',len(pa),'percorsi',len(sh),'rotte',len(rotte),'fermate',len(fe))
# ---------- navi da crociera: pdftotext -raw dei calendari di Trieste Terminal Passeggeri (navi/r26.txt, navi/r27.txt)
MESI='gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split();navi=[]
ora=lambda h:h.replace('.',':').zfill(5) if re.match(r'\d',h) else None
for f in('r26','r27'):
    if not os.path.exists(S+'navi/'+f+'.txt'): continue
    for l in open(S+'navi/'+f+'.txt',encoding='utf-8'):
        m=re.match(r'(.+?) (?:luned|marted|mercoled|gioved|venerd|sabato|domenica)\S* (\d+) (\w+) (\d{4})(?: (\d[\d:.]+|tbc|tba))?(?: (\d[\d:.]+|tba))?',l)
        if not m: continue
        d='%s-%02d-%02d'%(m[4],MESI.index(m[3])+1,int(m[2]));a,z=ora(m[5] or ''),ora(m[6] or '')
        if d>='2026-12-01': navi.append([d,a,'24:00' if z in('00:00',None) and a else z,m[1].title().replace('Msc','MSC').replace('Aidablu','AIDAblu')])
navi.sort(key=lambda n:(n[0],n[1] or ''));print('scali',len(navi))
js='(window.DATI=window.DATI||{}).vita='+json.dumps(dict(K=K,bus=bus,navi=navi),ensure_ascii=False,separators=(',',':'))+';\n'
open(QUI+'vita.js','w',encoding='utf-8',newline='').write('// orari bus: BusOne (https://busone.app), fonte NAP/CCISS, uso non commerciale; scali delle navi: Trieste Terminal Passeggeri, calendario pubblico\n'+js);print('KB',len(js)//1024)
