# epoca per edificio: carta 1a ed. + carta 2003 + DBS 2017-20 per il singolo edificio, Istat 2011 per la zona
import zipfile,json,csv,io,struct,pickle,collections,numpy as np,shapely
from shapely import STRtree
from shapely.geometry import shape
from pyproj import Transformer
E,N=396400,5051000;Q='../epoca/'
F=pickle.load(open('fus.pkl','rb'));G=np.array([f[0] for f in F]);nw=np.array([f[4] for f in F]);nm=[f[3] for f in F];ar=shapely.area(G)
def parts(f):
    s=shapely.force_2d(shapely.make_valid(shape(f['geometry'])));return [p for q in shapely.get_parts(s) for p in shapely.get_parts(q) if p.geom_type=='Polygon']
tipo={}
for f in json.load(open('ctrn.json',encoding='utf-8')):
    for p in parts(f): tipo[p.wkb]=f['properties']['TIPO']
tp=np.array([tipo.get(g.wkb,'') for g in G]);print(collections.Counter(tp))
e1=np.array([p for f in json.load(open(Q+'ed1/110.json',encoding='utf-8'))['features'] for p in parts(f)])
a,b=STRtree(e1).query(G,predicate='intersects');cov=np.minimum(np.bincount(a,shapely.area(shapely.intersection(G[a],e1[b])),len(G))/ar,1)
for t in set(tp): m=tp==t;print(repr(t),m.sum(),'copertura 1a ed. mediana',np.median(cov[m]).round(2),'<20%',(cov[m]<.2).mean().round(2))
m=tp=='NUOVO';print('x/y estensione ed1',shapely.total_bounds(e1)-[E,N,E,N])
# sezioni Istat
z=zipfile.ZipFile(Q+'sez/a.zip');d=z.read('R06_11_WGS84/R06_11_WGS84.dbf');n,hl,rl=struct.unpack('<IHH',d[4:12]);off=1;c={}
for i in range(32,hl-1,32): c[d[i:i+11].split(b'\0')[0].decode()]=(off,d[i+16]);off+=d[i+16]
get=lambda r,k:d[hl+r*rl+c[k][0]:hl+r*rl+sum(c[k])].decode('latin1').strip()
s=z.read('R06_11_WGS84/R06_11_WGS84.shp');x=100;T=Transformer.from_crs(32632,6708,always_xy=True);S=[];Si=[]
for r in range(n):
    L=struct.unpack('>i',s[x+4:x+8])[0]*2;q=s[x+8:x+8+L];x+=8+L
    if r<1: print('dbf',{q:get(r,q) for q in c})
    if not 32000<float(get(r,'PRO_COM').replace(',','.') or 0)<33000: continue
    np_,npt=struct.unpack('<2i',q[36:44]);I=[*struct.unpack(f'<{np_}i',q[44:44+4*np_]),npt];P=np.frombuffer(q,'<f8',npt*2,44+4*np_).reshape(-1,2);P=np.c_[T.transform(P[:,0],P[:,1])]
    rg=[shapely.Polygon(P[I[k]:I[k+1]]) for k in range(np_)];g=rg[0]
    for u in rg[1:]: g=g.symmetric_difference(u.buffer(0)) if not g.is_empty else u
    S.append(shapely.make_valid(g));Si.append(int(float(get(r,'SEZ2011'))))
R={int(r['SEZ2011']):r for r in csv.DictReader(io.StringIO(zipfile.ZipFile(Q+'istat/a.zip').read('Sezioni di Censimento/R06_indicatori_2011_sezioni.csv').decode('latin1')),delimiter=';')}
v=lambda r,k:int(r[k]) if r[k] not in('','null') else 0
S=np.array(S);K=np.array([[v(R[i],f'E{j}') for j in range(8,17)] if i in R else [0]*9 for i in Si]);print('sezioni',len(S),'con dati',(K.sum(1)>0).sum(),'edifici datati',K.sum(0),K.sum())
pt=shapely.point_on_surface(G);a,b=STRtree(S).query(pt,predicate='within');sz=np.full(len(G),-1);sz[a]=b;print('edifici senza sezione',(sz<0).sum())
# mediana tra le epoche fino al 1990
A=K[:,:6];t=A.sum(1);cs=np.cumsum(A,1);med=np.where(t>=3,(cs*2>=t[:,None]).argmax(1)+1,0);sh=A.max(1)/np.maximum(t,1);print('classi mediane',np.bincount(med),'quota epoca piu frequente, mediana',np.median(sh[t>=3]).round(2))
civ=np.array([x=='EDIFICIO CIVILE' for x in nm])|np.array([x in('EDIFICIO DI CULTO','SEDE COMUNALE') for x in nm])
grande=np.array([x=='STABILIMENTO, OPIFICIO' for x in nm])
ep=np.zeros(len(G),int);k=civ&(sz>=0)&np.array([x!='EDIFICIO DI CULTO' for x in nm]);ep[k]=med[sz[k]]
res=K.sum(1);n90=K[:,5:8].sum(1);n03=K[:,7:].sum(1);ok=lambda n:(sz>=0)&((n[sz]>0)|(res[sz]==0))
B=(civ|grande)&(nw==0)&(tp=='NUOVO')&(cov<.2)&(ar>=40)&ok(n90)
nb=np.bincount(sz[B&(sz>=0)],minlength=len(S));B&=(res[sz]==0)|(nb[sz]<=3*n90[sz]+1)   # troppi rispetto a Istat: non sono nuovi
dat=np.flatnonzero(ep>0);q,w=STRtree(G[dat]).query_nearest(G,all_matches=False);vic=np.zeros(len(G),int);vic[q]=ep[dat[w]];B&=(res[sz]>0)|grande|(vic>=3)
vec=G[nw==0];x,y=STRtree(vec).query(G,predicate='dwithin',distance=1.5);tocca=np.bincount(x,minlength=len(G))>0
H=np.array([f[2]-f[1] for f in F]);C=(nw==1)&~tocca&(cov<.2)&(ar>=60)&(H>=3.5)&ok(n03)
m=(((nw==1)&~C)|((tp=='NUOVO')&civ))&(ar>=40);ep[m]=med[sz[m]];ep[B]=6;ep[C]=7
print('1981-2003 singoli',B.sum(),'dopo 2003',C.sum(),'su',(nw==1).sum(),'Istat 1991-2005',K[:,6:8].sum(),'Istat dopo 2001',K[:,7:].sum());print('classi',np.bincount(ep,minlength=8),'area %',(np.bincount(ep,ar,8)/ar.sum()*100).round(1))
# castello di San Giusto e simili
ll=Transformer.from_crs(6706,6708,always_xy=True);c0=shapely.Point(*ll.transform(13.7735,45.6468));cast=shapely.distance(G,c0)<1;print('castello',ep[cast],ar[cast])
ll2=lambda x,y:shapely.Point(E+x,N+y)
fin=(np.array([x in('EDIFICIO CIVILE','SEDE COMUNALE') for x in nm])|((nw==1)&~((ar>1200)&(H<14))))&~((nw==1)&(shapely.distance(G,c0)<50))
chi=np.array([x=='EDIFICIO DI CULTO' for x in nm]);ind=grande|((nw==1)&(ar>1200)&(H<14)&~cast);np.save('ep.npy',ep|((~fin).astype(int)<<4)|((B|C).astype(int)<<5)|(chi.astype(int)<<6)|(ind.astype(int)<<7));print('con finestre',fin.sum())
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))));import mappa as old
for q in old.meta()['places']:
    if any(w in q[0] for w in('Unit','Teresiano','Melara','Opicina','Cavana','Vito','Giacomo','Borgo San Sergio','Barcola','Altura','Chiarbola','Servola','Gretta','Giusto','Giuseppina')): k=np.flatnonzero(shapely.distance(G,ll2(q[2],q[3]))<250);print(q[0].encode('ascii','replace').decode(),np.bincount(ep[k],minlength=8))
json.dump(dict(ts=K[[s//10**7 in(32006,) or str(s).startswith('32006') for s in Si]].sum(0).tolist()),open('istat.json','w'));print(open('istat.json').read())
q=[p for p in old.meta()['places'] if p[0].startswith('San Giusto')][0];k=np.flatnonzero((shapely.distance(G,ll2(q[2],q[3]))<250)&(ep==6))
for s,c in collections.Counter(sz[k]).items(): print('San Giusto sez',Si[s],c,'Istat',K[s],'singoli',B[k][sz[k]==s].sum())
