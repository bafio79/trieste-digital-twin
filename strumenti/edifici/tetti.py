# tetti a falde, ricostruiti: ogni lato libero genera una falda (scheletro della pianta), i lati contro un vicino alto uguale diventano timpani.
#   Le altezze della Regione sono alla gronda: le falde si appoggiano sopra. Pendenza e tetto piano dipendono da epoca, altezza e uso: sono verosimili, non rilevati.
#   python strumenti/edifici/tetti.py   riscrive data/tetti.js
import sys,os,json,math,random,base64,collections
Q=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[Q,Q+'/facciate']
import numpy as np,shapely,mappa
src=open(Q+'/facciate/genera.py',encoding='utf-8').read();g={'__file__':Q+'/facciate/genera.py'};exec(src[:src.index('# isolato: volumi')],g)
B,o,N,H,ep,G,tr,area,anelli=[g[k] for k in('B','o','N','H','ep','G','tr','area','anelli')]
U=json.load(open(Q+'/facciate/usi.json'));CH=set(U['chiese']);IN=set(U['industrie']);top=B['z']/10-10+H
PIANI={44102,44103,44104} # Castello di San Giusto: bastioni
STORICI={6453} # Palazzo Carciotti: storico, ma senza epoca nei dati
def falda(i): # pendenza, altezza massima del tetto, timpani sui lati corti; None = piano
    e=int(ep[i])&15;h=H[i];c=((i*2654435761&0xffffffff)>>9)%100;a=area[i]
    if i in PIANI: return None
    if i in STORICI: return .42,4.2,0
    if i in CH: return (.55,9,1) if a>60 else (.8,6,0)
    if i in IN or ep[i]&16 and a>=200 and h<8.5: return (.14,2.6,1) if c<65 else None
    if a<16: return None
    if h<3.5: return (.28,2,1) if c<70 else None
    if e in(1,2): return .42,4.2,0
    lim={0:(90,60),3:(92,70),4:(90,35),5:(85,20),6:(85,40),7:(60,20)}[e][int(h>=11)]
    return (.36,3.6,c%3==0) if c<lim else None
def scheletro(anelli_,vel,tmax):
    """anelli_: liste di punti con l'interno a sinistra; vel: 1 falda, 0 timpano. Restituisce archi (p,t,p,t) e anelli rimasti a tmax"""
    E=[];L=[]
    for P,w in zip(anelli_,vel):
        n=len(P);l=[]
        for k in range(n):
            (x,y),(x2,y2)=P[k],P[(k+1)%n];d=math.hypot(x2-x,y2-y);ux,uy=(x2-x)/d,(y2-y)/d;E.append((ux,uy,-uy,ux,-uy*x+ux*y,w[k]));l.append([len(E)-1,0.])
        L.append(l)
    def V(i,j): # x=A+B t
        _,_,a,b,c,w=E[i];_,_,a2,b2,c2,w2=E[j];D=a*b2-b*a2
        if abs(D)<1e-9: raise ValueError
        return (c*b2-b*c2)/D,(a*c2-c*a2)/D,(w*b2-b*w2)/D,(a*w2-w*a2)/D
    at=lambda v,t:(v[0]+v[2]*t,v[1]+v[3]*t)
    now=0.;arc=[];giri=0;resti=[]
    def muori(i,j,t0,t): v=V(i,j);arc.append((*at(v,t0),t0,*at(v,t),t))
    while L:
        giri+=1
        if giri>400: raise ValueError
        best=(tmax,None);VV=[[V(l[k][0],l[(k+1)%len(l)][0]) for k in range(len(l))] for l in L]
        for a,l in enumerate(L):
            n=len(l)
            for k in range(n):
                u=E[l[k][0]];p,q=VV[a][k-1],VV[a][k];s=(q[0]-p[0])*u[0]+(q[1]-p[1])*u[1];b=(q[2]-p[2])*u[0]+(q[3]-p[3])*u[1]
                if b<-1e-12:
                    t=max(now,-s/b)
                    if t<best[0] and -s/b>now-1e-3: best=(t,('c',a,k))
                i,j=l[k][0],l[(k+1)%n][0];e,f=E[i],E[j]
                if e[0]*f[1]-e[1]*f[0]<-1e-7 and (e[5] or f[5]): # angolo rientrante
                    for a2,l2 in enumerate(L):
                        m=len(l2)
                        for k2 in range(m):
                            kk=l2[k2][0]
                            if kk==i or kk==j: continue
                            z=E[kk];r=z[2]*q[2]+z[3]*q[3]-z[5]
                            if r>-1e-12: continue
                            t=(z[4]-z[2]*q[0]-z[3]*q[1])/r
                            if t<now-1e-6 or t>=best[0]: continue
                            x,y=at(q,t);A=at(VV[a2][k2-1],t);C=at(VV[a2][k2],t)
                            if (x-A[0])*z[0]+(y-A[1])*z[1]>-1e-6 and (C[0]-x)*z[0]+(C[1]-y)*z[1]>-1e-6: best=(max(now,t),('s',a,k,a2,k2))
        t,ev=best;now=t
        if ev is None:
            for l in L:
                pl=[]
                for k in range(len(l)): i,j=l[k][0],l[(k+1)%len(l)][0];muori(i,j,l[k][1],t);pl.append(at(V(i,j),t))
                resti.append(pl)
            break
        if ev[0]=='c':
            _,a,k=ev;l=L[a];n=len(l)
            if n<=3:
                for k in range(n): muori(l[k][0],l[(k+1)%n][0],l[k][1],t)
                L.pop(a);continue
            i,kk,j=l[k-1],l[k],l[(k+1)%n];muori(i[0],kk[0],i[1],t);muori(kk[0],j[0],kk[1],t);i[1]=t;l.pop(k)
        else:
            _,a,k,a2,k2=ev;l=L[a];n=len(l);muori(l[k][0],l[(k+1)%n][0],l[k][1],t)
            if a==a2:
                r=l[k+1:]+l[:k+1];q=(k2-k-1)%n;z=r[q] # r[0]=j ... r[-1]=i
                u1=[list(x) for x in r[:q+1]];u1[-1]=[z[0],t];u2=[list(x) for x in r[q:]];u2[-1]=[r[-1][0],t];L.pop(a);new=[u1,u2]
            else:
                l2=L[a2];r=l[k+1:]+l[:k+1];s=l2[k2:]+l2[:k2];new=[[list(x) for x in r[:-1]]+[[r[-1][0],t]]+[list(x) for x in s]+[[s[0][0],t]]]
                for q in sorted((a,a2),reverse=True): L.pop(q)
            for u in new:
                if len(u)>2: L.append(u)
                else:
                    for x in u:
                        pass
                    if len(u)==2: # due lati che si toccano: colmo fra i due vertici
                        try: muori(u[0][0],u[1][0],u[0][1],t);muori(u[1][0],u[0][0],u[1][1],t)
                        except ValueError: pass
    return arc,resti
def tetto(i,f,liberi=0):
    pend,hm,tim=f;P,R=anelli(i);an=[];ve=[];idx=[]
    for r in R:
        c=list(r)
        while len(c)>3: # via i vertici quasi allineati
            q=P[c];a=np.roll(q,1,0);b=np.roll(q,-1,0);d=b-a;s=abs((q[:,0]-a[:,0])*d[:,1]-(q[:,1]-a[:,1])*d[:,0])/np.maximum(np.hypot(*d.T),1e-6);k=int(s.argmin())
            if s[k]>.3: break
            c.pop(k)
        if len(c)>2 and abs(shapely.Polygon(P[c]).area)>2: idx.append(c)
    if sum(map(len,idx))>70: raise ValueError
    # timpani: subito fuori dal lato c'è un vicino alto almeno quasi uguale
    for c in idx:
        q=P[c];b=np.roll(q,-1,0);d=b-q;l=np.hypot(*d.T);n=np.c_[d[:,1],-d[:,0]]/l[:,None];w=[]
        for k in range(len(c)):
            hit=0
            for s in(.25,.5,.75):
                z=shapely.Point(q[k]+d[k]*s+n[k]*.6);hit+=any(j!=i and top[j]>top[i]-1 for j in tr.query(z,predicate='within'))
            w.append(0. if hit>=2 and not liberi else 1.)
        if tim and not liberi and len(c)==4 and all(w) and len(idx)==1:
            s=0 if l[0]+l[2]<l[1]+l[3] else 1
            if l[s]+l[s+2]<.92*(l[1-s]+l[3-s]): w[s]=w[s+2]=0.
        for k in range(len(c)): # lati quasi allineati: stessa sorte
            j=(k+1)%len(c);cr=(d[k]@d[j])/(l[k]*l[j])
            if cr>.985 and w[k]!=w[j]: w[k]=w[j]=max(w[k],w[j])
        ve.append(w)
    if not any(x for w in ve for x in w): raise LookupError
    pg=shapely.Polygon(P[idx[0]],[P[c] for c in idx[1:]]) if len(idx)>1 else shapely.Polygon(P[idx[0]])
    if not pg.is_valid: raise ValueError
    for prova in range(5):
        rnd=random.Random(i*7+prova);e=.004*(1+prova)
        try:
            PA=[[(x+rnd.uniform(-e,e),y+rnd.uniform(-e,e)) for x,y in P[c]] for c in idx];arc,resti=scheletro(PA,ve,hm/pend)
        except (ValueError,ZeroDivisionError,OverflowError): continue
        a=np.array(arc)
        if not np.isfinite(a).all() or abs(a[:,:2]-P[0]).max()>500: continue
        nod=np.r_[a[:,:3],a[:,3:]];nod=np.r_[nod,[[x,y,0] for p in PA for x,y in p]]
        seg=[shapely.LineString([q[:2],q[3:5]]) for q in arc if math.hypot(q[0]-q[3],q[1]-q[4])>.03]+[shapely.LinearRing(p) for p in PA]+[shapely.LinearRing(p) for p in resti if len(p)>2]
        fc=[f for f in shapely.get_parts(shapely.polygonize(shapely.get_parts(shapely.union_all(seg,grid_size=.02)))) if f.area>.05 and shapely.contains_xy(pg.buffer(.05),*f.representative_point().coords[0])]
        if not fc or abs(sum(f.area for f in fc)-pg.area)>.02*pg.area+.5: continue
        def alt(x,y):
            d=np.hypot(nod[:,0]-x,nod[:,1]-y);m=d<.07;return float(nod[m,2].max() if m.any() else nod[d.argmin(),2])*pend
        vert=[];key={}
        def v(x,y):
            k=(round(x,2),round(y,2))
            if k not in key: key[k]=len(vert);vert.append((x,y,alt(x,y)))
            return key[k]
        tri=[]
        for t in shapely.get_parts(shapely.constrained_delaunay_triangles(np.array(fc))).tolist():
            if t.geom_type=='GeometryCollection':
                for u in t.geoms: tri.append([v(*p) for p in u.exterior.coords[:3]])
            else: tri.append([v(*p) for p in t.exterior.coords[:3]])
        # controllo: nessuna falda più ripida del previsto
        W=np.array(vert);T=np.array(tri);p,q,r=W[T[:,0]],W[T[:,1]],W[T[:,2]];n=np.cross(q-p,r-p);ar=abs(n[:,2])/2;rip=np.hypot(n[:,0],n[:,1])/np.maximum(abs(n[:,2]),1e-9)
        if (ar[rip>pend*1.25]).sum()>.03*pg.area+.3: continue
        gab=[]
        for p,w in zip(PA,ve):
            for k,x in enumerate(w):
                if x: continue
                A=np.array(p[k]);D=np.array(p[(k+1)%len(p)])-A;l=np.hypot(*D);D/=l;s=(W[:,:2]-A)@D;d=abs((W[:,0]-A[0])*D[1]-(W[:,1]-A[1])*D[0]);m=np.flatnonzero((d<.06)&(s>-.06)&(s<l+.06));m=m[np.argsort(s[m])]
                gab+=[(m[j],m[j+1]) for j in range(len(m)-1) if W[m[j],2]+W[m[j+1],2]>.1]
        return W,T,gab
    raise ValueError
def prova(i,f): # se la pianta è difficile: falde su tutti i lati, poi tetto più basso e tronco
    p,h,t=f
    for k,(q,l) in enumerate([(f,0),(f,1),((p,h*.5,0),0),((p,h*.5,0),1),((p,h*.2,0),1)]):
        try: return tetto(i,q,l)
        except LookupError: raise
        except Exception:
            if k==4: raise
if __name__=='__main__':
    st=collections.Counter();NV=[];NT=[];NG=[];VX=[];VY=[];VZ=[];TT=[];GG=[];ID=[]
    for i in range(N):
        f=falda(i)
        if f is None: st['piani']+=1;continue
        try: W,T,ga=prova(i,f)
        except LookupError: st['chiusi']+=1;continue
        except Exception as e: st['falliti '+type(e).__name__]+=1;continue
        if len(W)>255 or len(T)>255 or len(ga)>255: st['grandi']+=1;continue
        a=o[i];ox,oy=B['ox'][i],B['oy'][i];x=np.clip(np.round((W[:,0]-ox)*10),0,65535);y=np.clip(np.round((W[:,1]-oy)*10),0,65535);z=np.clip(np.round(W[:,2]*20),0,255)
        # in gronda (z=0) basta il numero del vertice della pianta, già nei dati degli edifici
        P=anelli(i)[0];D=np.hypot(W[:,None,0]-P[None,:,0],W[:,None,1]-P[None,:,1]);k=D.argmin(1);rif=(z==0)&(D.min(1)<.1)&(k<256);z[(z==0)&~rif]=1;x[rif]=k[rif];y[rif]=0
        # ordine regolare: prima la gronda, triangoli per vertice più basso -> si comprime meglio
        q=np.lexsort((x,z));inv=np.argsort(q);x,y,z=x[q],y[q],z[q];T=inv[T];T=np.array([np.roll(u,-int(u.argmin())) for u in T]);T=T[np.lexsort(T.T[::-1])];ga=sorted((int(inv[u]),int(inv[v])) for u,v in ga)
        ID.append(i);NV.append(len(W));NT.append(len(T));NG.append(len(ga));VX+=x.tolist();VY+=y.tolist();VZ+=z.tolist();TT+=T.ravel().tolist();GG+=[int(q) for z in ga for q in z];st['a falde']+=1
    print(dict(st),'vertici',len(VX),'triangoli',len(TT)//3,'timpani',len(GG)//2)
    lo=lambda v:(np.array(v).astype('<u2')&255).astype('u1').tobytes();hi=lambda v:(np.array(v).astype('<u2')>>8).astype('u1').tobytes();d=np.diff([0]+ID)
    b=lo(d)+hi(d)+lo(NV)+lo(NT)+lo(NG)+lo(VX)+hi(VX)+lo(VY)+hi(VY)+lo(VZ)+lo(TT[::3])+lo(np.subtract(TT[1::3],TT[::3]))+lo(np.subtract(TT[2::3],TT[1::3])%256)+lo(GG[::2])+lo(GG[1::2])
    open(mappa.P+'tetti.js','w',encoding='utf-8').write('(window.DATI=window.DATI||{}).tetti='+json.dumps(dict(n=len(ID),v=len(VX),t=len(TT),g=len(GG),dati=base64.b64encode(b).decode()),separators=(',',':'))+';\n')
    print('KB',os.path.getsize(mappa.P+'tetti.js')//1024)
