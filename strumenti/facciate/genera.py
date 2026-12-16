# facciate ricostruite degli edifici senza rilievo. Prima del 1945: tipi ricavati dalle facciate vere. Dopo: tipi moderni generici (moderno())
#   ogni edificio prende piani, forme e cornici da una delle facciate rilevate più simili (altezza e distanza);
#   le finestre per piano vengono dalla lunghezza del muro e dal passo di quel tipo. Niente balconi né portoni: non si possono sapere.
#   python strumenti/facciate/genera.py   (dopo fac.py) riscrive data/ricostruite.js
import json,os,re,sys,base64,collections
Q=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[Q,os.path.dirname(Q)]
import numpy as np,shapely,mappa
EPOCHE={0,1,2,3,4,5,6,7}
M,B=mappa.load();o=np.r_[0,np.cumsum(B['cnt'])];N=M['H']['n'];ep=B['ep'];H=B['h']/10
def poly(i):
    a,b=o[i],o[i+1];return np.c_[B['ox'][i]+B['rx'][a:b]/20,B['oy'][i]+B['ry'][a:b]/20],B['we'][a:b]
def anelli(i):
    P,we=poly(i);v=0;R=[]
    visti=np.zeros(len(P),bool)
    for s in range(len(P)):
        if visti[s]: continue
        r=[];v=s
        while not visti[v]: visti[v]=True;r.append(v);v=v+we[v]
        R.append(r)
    return P,R
def pg(i):
    P,R=anelli(i);R=[r for r in R if len(r)>2];g=[shapely.Polygon(P[r]) for r in R];k=max(range(len(g)),key=lambda j:g[j].area)
    return shapely.Polygon(P[R[k]],[P[r] for j,r in enumerate(R) if j!=k]).buffer(0)
G=np.array([pg(i) for i in range(N)]);tr=shapely.STRtree(G);area=shapely.area(G);cen=shapely.get_coordinates(shapely.centroid(G))
# isolato: volumi che si toccano
a,b=tr.query(G,predicate='dwithin',distance=.6);pa=np.arange(N)
def rad(x):
    while pa[x]!=x: pa[x]=pa[pa[x]];x=pa[x]
    return x
for x,y in zip(a,b):
    if x<y: pa[rad(x)]=rad(y)
iso=np.array([rad(i) for i in range(N)])
# ---- tipi: dalle righe di isolati.txt, senza balconi, portoni ed eccezioni
t=open(mappa.P+'facciate.js',encoding='utf-8').read();V=json.loads(t[t.index('=')+1:].rstrip().rstrip(';'))
def pulisci(p,op):
    w=p.split();w[0]=w[0].split('!')[0]
    w=[w[0]]+[re.sub(r'\*[\d,]+|\+[\d,]+:.|b','',k) for k in w[1:]]
    return ' '.join(w)+'|'+' '.join(k for k in op.split() if k in('R','R2','l','L','C'))
MU=json.load(open(Q+'/muri.json'));D=[];blk=None
for l in open(Q+'/isolati.txt',encoding='utf-8'):
    l=l.strip()
    if not l or l[0]=='#': continue
    if l[0]=='=': blk=l[1:].split(':')[0].strip();continue
    c=[k.strip() for k in l.split('|')];w=c[0].split(',');i,v=MU[blk][int(w[0])];P,we=poly(i);W=float(np.hypot(*(P[v+we[v]]-P[v])))*(float(w[2])-float(w[1]) if len(w)>1 else 1);n=int(c[2])
    f=len(c[3].split())
    if n<3 or W<7 or ep[i]&15 not in(1,2) or not 2.9<H[i]/f<5.6 or 'p' in c[3].split()[0] or f>7: continue
    D.append((*cen[i],H[i],f,W/n,int(ep[i]&15),pulisci(c[3],c[4] if len(c)>4 else '')))
cnt=collections.Counter(d[6] for d in D);tipi=[k for k,_ in cnt.most_common(220)];D=[d for d in D if d[6] in set(tipi)];X=np.array([d[:6] for d in D])
print('facciate modello',len(D),'tipi',len(tipi),'altezze',np.percentile(X[:,2],[0,5,50,95,100]))
idx={k:j for j,k in enumerate(tipi)}
def tipo(s):
    if s not in idx: idx[s]=len(tipi);tipi.append(s)
    return idx[s]
# dopo il 1945 non ci sono ancora abbastanza facciate vere: piani da 3 metri circa e finestre senza cornice, varianti per epoca
#   M|piano terra (r finestre, v vetrine)|forma (q quadrata, t alta, k grande e piccola alternate, n a nastro)|piani|s = solai in vista
MOD={0:('q',3.2,3.5,0),3:('qqt',3.25,3.3,.15),4:('qqkt',3.1,3.4,.45),5:('qkkn',3.05,3.7,.55),6:('qkt',3.1,3.7,.3),7:('qtkn',3.15,3.8,.2)}
def moderno(i,e):
    h=H[i];F,piano,passo,sol=MOD[e];c=(i*2654435761&0xffffffff)>>8;n=max(1,min(40,round((h-.3)/piano)))
    if n<3: return f'M|r|{"q" if c%3 else "t"}|{n}|',passo+.2
    return f'M|{"v" if c//7%5<(3 if n>4 else 1) else "r"}|{F[c%len(F)]}|{n}|{"s" if c//41%100<sol*100 else ""}',passo+(c//97%5-2)*.1
# ciò che non è una casa ha un segno generico, dichiarato tale nella scheda: Y|chiesa, capannone, rimessa o annesso
USI=json.load(open(Q+'/usi.json'));CH=set(USI['chiese']);IN=set(USI['industrie'])
def scegli(i):
    h=H[i];e=int(ep[i])&15;a=area[i];c=(i*2654435761&0xffffffff)>>8
    if i in CH: return 'Y|chiesa',5.5
    if i in IN or ep[i]&16 and a>=200 and h<8.5: return 'Y|capannone',6
    if h<3.5 and (a<60 or ep[i]&16): return 'Y|'+('rimessa' if c%3 else 'annesso'),3.2
    if a<40 or ep[i]&16 and a<60: return f'M|r|p|{max(1,round((h-.3)/3.1))}|',3.2
    if h<3.2: return 'Y|annesso',3.2
    if ep[i]&16: return moderno(i,e if e>2 else 0)
    if e not in(1,2): return moderno(i,e)
    if h<8.5:
        f=max(1,round((h-.4)/3.1));return ' '.join(['r']*f)+'|',3.2+(i*7%5)*.15
    dist=np.hypot(X[:,0]-cen[i,0],X[:,1]-cen[i,1])/400;c=np.where(X[:,5]==e,0,4)+np.minimum(dist,5)+abs(X[:,2]-h)*1.3+np.where((h/X[:,3]<3)|(h/X[:,3]>5.4),99,0)
    k=np.argsort(c)[:6][(i*2654435761>>7)%6]
    if c[k]>40: # troppo alto per i modelli: si tengono solo i piani
        return ' '.join(['r']*max(2,min(9,round(h/3.5))))+'|',3.3
    # lontano dal centro gli ornamenti dei palazzi non sono credibili: restano piani e ritmo
    return (D[k][6] if dist.min()<2.5 else spoglio(D[k][6])),X[k,4]
def spoglio(s): # sui cortili: stessi piani, nessun ornamento
    if s[0]=='Y': return s
    if s[0]=='M': return s.replace('M|v','M|r')
    p=s.split('|')[0].split();return ' '.join(['r']+['m' if k[0]=='m' else 'r' for k in p[1:]])+'|'
veri=[(np.array(f['a']),np.array(f['b'])) for f in V];VT=shapely.STRtree([shapely.LineString(v) for v in veri])
R=[];st=collections.Counter();fatti=set()
for i in range(N):
    e=int(ep[i])
    if (e&15) not in EPOCHE: continue
    s,passo=scegli(i);P,A=anelli(i)
    for r in A:
        m=len(r);E=[]
        for j in range(m): # lati lunghi almeno 1 m, uniti quando proseguono dritti
            p,q=P[r[j]],P[r[(j+1)%m]];L=np.hypot(*(q-p))
            if L<1: continue
            u=(q-p)/L
            if E and abs(E[-1][2]@u)>.994 and E[-1][2]@u>0 and abs((p-P[E[-1][1]])@np.array([-u[1],u[0]]))<.5 and np.hypot(*(p-P[E[-1][1]]))<1.2: E[-1][1]=r[(j+1)%m];w=P[E[-1][1]]-P[E[-1][0]];E[-1][2]=w/np.hypot(*w)
            else: E.append([r[j],r[(j+1)%m],u])
        for va,vb,u in E:
            p,q=P[va],P[vb];L=float(np.hypot(*(q-p)))
            if L<1.5: continue
            n=np.array([u[1],-u[0]]);S=p+np.outer([.2,.5,.8],q-p);near=tr.query(shapely.LineString([p,q]).buffer(14))
            gi=[j for j in near if j!=i];hit=lambda d:sum(any(shapely.contains_xy(G[j],*z) for j in gi) for z in S+n*d)
            if shapely.contains_xy(G[i],*(S[1]+n*.4)): st['girati']+=1;continue
            if hit(.7)>=2 or hit(2.2)>=2: 
                # muro contro un altro edificio: se spunta sopra il vicino ha i solai e qualche finestrella
                alto=[max([B['z'][j]/10-10+H[j] for j in gi if any(shapely.contains_xy(G[j],*(z+n*d)) for d in(.7,2.2))] or [-99]) for z in S]
                if min(alto)>B['z'][i]/10-10+H[i]-2.5: st['coperti']+=1;continue
                st['ciechi']+=1;cieco=1
            else: cieco=0
            ray=shapely.LineString([S[1]+n*.6,S[1]+n*13]);corte=any(iso[j]==iso[i] and G[j].intersects(ray) for j in near)
            # parti già disegnate dal vero
            lib=[(0,L)]
            for k in VT.query(shapely.LineString([p,q]).buffer(2)):
                c,d=veri[k];nn=np.array([u[1],-u[0]])
                if abs((c-p)@nn)>2 or abs((d-p)@nn)>2: continue
                x,y=sorted([(c-p)@u,(d-p)@u]);z=[]
                for f,g in lib: z+=[(f,min(g,x)),(max(f,y),g)]
                lib=[(f,g) for f,g in z if g-f>1.2]
            for f,g in lib:
                nb=max(1,min(40,round((g-f)/passo)))
                R.append((i,va,vb,round(f/L*255)|round(g/L*255)<<8,nb,tipo(f'M|x|c|{max(2,round((H[i]-.3)/3.2))}|s' if cieco and s[0]!='Y' else spoglio(s) if corte else s)));st['cieco' if cieco else 'cortile' if corte else 'strada']+=1;fatti.add(i)
R=np.array(R);print(dict(st),'edifici',len(fatti),'muri',len(R),'tipi',len(tipi))
us=sorted(set(R[:,5].tolist()));mp={k:j for j,k in enumerate(us)};R[:,5]=[mp[k] for k in R[:,5]]
# per colonne, byte bassi e alti separati, edifici per differenza: si comprime molto meglio
R[1:,0]=np.diff(R[:,0]);W=R.astype('<u2').T.copy();W=np.concatenate([W.astype('u1'),(W>>8).astype('u1')])
open(mappa.P+'ricostruite.js','w',encoding='utf-8').write('(window.DATI=window.DATI||{}).ricostruite='+json.dumps(dict(tipi=[tipi[k] for k in us],muri=base64.b64encode(W.tobytes()).decode()),ensure_ascii=False,separators=(',',':'))+';\n')
print('KB',os.path.getsize(mappa.P+'ricostruite.js')//1024)
