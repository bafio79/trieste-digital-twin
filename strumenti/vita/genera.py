"""Prepara data/vita.js: strade e percorsi pedonali, corse dei bus, scali delle navi da crociera.
Uso: python genera.py CARTELLA   (con osm/strade.json, gtfs/*.txt, navi/r26.txt, navi/r27.txt)
 - strade.json: Overpass, vie con `out tags geom` (OpenStreetMap, ODbL)
 - gtfs: https://proxy.busone.app/TPLFVG/ (BusOne, fonte NAP/CCISS; uso non commerciale)
 - navi: pdftotext -raw dei calendari di Trieste Terminal Passeggeri
"""
import sys,os,json,csv,re,base64,collections,random
import numpy as np, shapely
from math import hypot
S=sys.argv[1]+'/';QUI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/');random.seed(1)
def xy(lat,lon):
    u=lon-13.78;v=lat-45.67;return 8572.717+77890.933*u+1692.474*v-1387.794*u*v+.32*u*u+14.509*v*v,7107.049-1186.574*u+111099.859*v+.912*u*v+486.44*u*u+9.327*v*v
W,H,K=17800,15750,3.5                      # K: passi per metro nelle coordinate a 16 bit
q=lambda p:[max(0,min(65535,round(c*K))) for c in p]
b=lambda a,t:base64.b64encode(np.asarray(a,dtype=t).tobytes()).decode()
t=open(QUI+'meta.js',encoding='utf-8').read();M=json.JSONDecoder().raw_decode(t[t.index('{'):])[0]
# ---------- strade
CL=['motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','pedestrian','footway','steps','path']
PASSO=[0,0,.5,.5,.5,.15,.35,.5,1,.55,.4,.12]   # quanto è adatta a chi cammina
E=json.load(open(S+'osm/strade.json',encoding='utf-8'))['elements']
PO=[(p[2],p[3],{2:2,1:1.5,12:.8,8:1.5}.get(p[0],1)) for p in M['poi']];xp=np.array([p[:2] for p in PO],float);wp=np.array([p[2] for p in PO])
def vivo(x,y,r=75): return .03+min(1.,wp[np.hypot(xp[:,0]-x,xp[:,1]-y)<r].sum()/22)
uso=collections.Counter();vie=[]
for e in E:
    g=e['tags'];c=g['highway'].replace('_link','');k=[(p['lat'],p['lon']) for p in e['geometry']];P=[xy(*p) for p in k]
    if c not in CL or g.get('access') in('private','no') and c in('footway','path','steps'): continue
    if not all(0<x<W and 0<y<H for x,y in P): continue
    area=k[0]==k[-1] and c in('pedestrian','footway') and g.get('area')!='no' and len(k)>3 and (g.get('area')=='yes' or c=='pedestrian')
    vie.append((g,CL.index(c),k,P,area))
    for p in set(k): uso[p]+=1
    uso[k[0]]+=1;uso[k[-1]]+=1
nodi={};NP=[]
def nodo(k,p):
    if k not in nodi: nodi[k]=len(NP);NP.append(p)
    return nodi[k]
A=[]  # a,b,flag,classe,corsie,peso pedoni,punti
def lato(a,z,fl,c,co,w,P):
    Q=list(shapely.LineString(P).simplify(.35).coords) if len(P)>2 else P
    L=sum(hypot(x[0]-y[0],x[1]-y[1]) for x,y in zip(Q,Q[1:]))
    if L<.5: return
    m=Q[len(Q)//2];A.append((a,z,fl,c,co,w if w>=0 else PASSO[c]*L*vivo(*m),Q,L))
piazze=0
for g,c,k,P,area in vie:
    ow=g.get('oneway') in('yes','-1') or g.get('junction')=='roundabout' or c==0
    if g.get('oneway')=='-1': k=k[::-1];P=P[::-1]
    fl=(1 if ow else 0)|(2 if g.get('bridge') else 0)|(4 if g.get('tunnel') else 0)
    n=re.match(r'\d+',g.get('lanes','') or '');co=min(4,int(n[0])) if n else (2 if not ow or c<3 else 1)
    if area:                                   # piazze: si attraversano, non si gira solo lungo il bordo
        po=shapely.Polygon(P).buffer(0)
        if po.area>60 and po.geom_type=='Polygon':
            piazze+=1;x0,y0,x1,y1=po.bounds;n=int(min(160,max(3,po.area/90)));I=[]
            while len(I)<n:
                p=(random.uniform(x0,x1),random.uniform(y0,y1))
                if po.contains(shapely.Point(p)): I.append(p)
                elif random.random()<.002: break
            B=[(kk,pp) for kk,pp in zip(k[:-1],P[:-1])];V=B+[(('p',piazze,i),p) for i,p in enumerate(I)]
            XY=np.array([p for _,p in V]);dentro=po.buffer(.3);ed=set();iv={(round(x,4),round(y,4)):i for i,(x,y) in enumerate(XY)}
            for l in shapely.delaunay_triangles(shapely.MultiPoint(XY),only_edges=True).geoms:
                i,j=(iv.get((round(x,4),round(y,4))) for x,y in l.coords)
                if i is not None and j is not None: ed.add((i,j))
            ed=[(i,j) for i,j in ed if dentro.contains(shapely.LineString([XY[i],XY[j]]))]
            Lt=sum(hypot(*(XY[i]-XY[j])) for i,j in ed) or 1;cx=po.representative_point();v=vivo(cx.x,cx.y,75+po.area**.5*.6)*po.area/1.6
            for i,j in ed: lato(nodo(*V[i]),nodo(*V[j]),8,8,1,v*hypot(*(XY[i]-XY[j]))/Lt,[tuple(XY[i]),tuple(XY[j])])
            continue
    i0=0
    for i in range(1,len(k)):
        if uso[k[i]]>1 or i==len(k)-1: lato(nodo(k[i0],P[i0]),nodo(k[i],P[i]),fl,c,co,-1,P[i0:i+1]);i0=i
assert len(NP)<65536,len(NP)
pmax=max(a[5] for a in A);w=[min(65535,round(a[5]/pmax*65535)) for a in A]
strade=dict(n=len(A),a=b([a[0] for a in A],'<u2'),b=b([a[1] for a in A],'<u2'),f=b([a[2]|a[4]<<4 for a in A],'u1'),c=b([a[3] for a in A],'u1'),w=b(w,'<u2'),k=b([len(a[6]) for a in A],'<u2'),p=b([c for a in A for p in a[6] for c in q(p)],'<u2'),nodi=len(NP))
print('lati',len(A),'nodi',len(NP),'piazze',piazze,'km auto %.0f'%(sum(a[7] for a in A if a[3]<8)/1e3),'km a piedi %.0f'%(sum(a[7] for a in A if a[3]>7)/1e3))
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
# ---------- navi
MESI='gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split();navi=[]
ora=lambda h:h.replace('.',':').zfill(5) if re.match(r'\d',h) else None
for f in('r26','r27'):
    for l in open(S+'navi/'+f+'.txt',encoding='utf-8'):
        m=re.match(r'(.+?) (?:luned|marted|mercoled|gioved|venerd|sabato|domenica)\S* (\d+) (\w+) (\d{4})(?: (\d[\d:.]+|tbc|tba))?(?: (\d[\d:.]+|tba))?',l)
        if not m: continue
        d='%s-%02d-%02d'%(m[4],MESI.index(m[3])+1,int(m[2]));a,z=ora(m[5] or ''),ora(m[6] or '')
        if d>='2026-12-01': navi.append([d,a,'24:00' if z in('00:00',None) and a else z,m[1].title().replace('Msc','MSC').replace('Aidablu','AIDAblu')])
navi.sort(key=lambda n:(n[0],n[1] or ''));print('scali',len(navi),navi[:4],[n for n in navi if not n[1]])
js='(window.DATI=window.DATI||{}).vita='+json.dumps(dict(K=K,strade=strade,bus=bus,navi=navi),ensure_ascii=False,separators=(',',':'))+';\n'
open(QUI+'vita.js','w',encoding='utf-8',newline='').write('// strade © OpenStreetMap contributors (ODbL); orari bus: BusOne (https://busone.app), fonte NAP/CCISS, uso non commerciale; scali: Trieste Terminal Passeggeri\n'+js);print('KB',len(js)//1024,{k:len(json.dumps(v))//1024 for k,v in(('strade',strade),('bus',bus))})
