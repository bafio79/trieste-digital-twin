import pickle,json,base64,re,numpy as np,shapely,zlib,struct,sys
import os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))));import mappa as old
E,N,W,H=396400,5051000,17800,15750;R=old.P
M,B0=old.load()
# ---- terreno: 5 m senza mare, poi 10 m e 20 m
g=np.load('dtm.npy');r0=16800-(N+H-5050700);c0=E-395600
f=g[r0:r0+H,c0:c0+W].copy();f[f<.5]=np.nan
b5=f.reshape(H//5,5,W//5,5);cnt=np.isfinite(b5).sum((1,3));z5=np.where(cnt>=5,np.nansum(b5,(1,3))/np.maximum(cnt,1),np.nan).astype(np.float32);del f,b5,g
val=np.isfinite(z5)
def blur(a,n):
    for _ in range(n):
        p=np.pad(a,1,mode='edge');a=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:]+4*p[1:-1,1:-1])/8
    return a
# vecchio modello (Copernicus) ricampionato, per Slovenia e mare
w0,h0=M['H']['dem'];D0=B0['dem'].reshape(h0,w0)/10-10
def samp(nw,nh):
    u=np.clip((np.arange(nw)+.5)/nw*w0-.5,0,w0-1.01);v=np.clip((np.arange(nh)+.5)/nh*h0-.5,0,h0-1.01);a=u.astype(int);b=v.astype(int);p=u-a;q=(v-b)[:,None]
    return (D0[b][:,a]*(1-p)+D0[b][:,a+1]*p)*(1-q)+(D0[b+1][:,a]*(1-p)+D0[b+1][:,a+1]*p)*q
o5=samp(W//5,H//5).astype(np.float32)
d=(z5-o5)[val];print('LiDAR - vecchio: mediana',np.median(d).round(2),'p5/p95',np.percentile(d,[5,95]).round(1),'rms',np.sqrt((d**2).mean()).round(2))
# banchine: la quota di terra si estende 40 m sul mare
z=np.where(val,z5,0);k=val.copy()
for _ in range(8):
    p=np.pad(z,1);m=np.pad(k,1).astype(np.float32);s=sum(p[a:a+z.shape[0],b:b+z.shape[1]]*m[a:a+z.shape[0],b:b+z.shape[1]] for a in(0,1,2) for b in(0,1,2));c=sum(m[a:a+z.shape[0],b:b+z.shape[1]] for a in(0,1,2) for b in(0,1,2))
    n=(~k)&(c>0);z=np.where(n,s/np.maximum(c,1),z);k|=n
wt=blur(blur(val.astype(np.float32),60),0);wt=np.clip((wt-.5)*2,0,1);near=k
hi=o5>8  # terra non coperta: si sfuma verso il vecchio modello; costa: quota di banchina
a=np.where(val,np.where(o5>8,wt,1),0);z5f=np.where(val,z*a+o5*(1-a),np.where(near&~hi,z,o5))
z5f=np.clip(z5f,0,6000).astype(np.float32)
def red(a,n): return a.reshape(a.shape[0]//n,n,a.shape[1]//n,n).mean((1,3))
pad=lambda a,n:np.pad(a,((0,-a.shape[0]%n),(0,-a.shape[1]%n)),mode='edge')
z10=red(pad(z5f,2),2);nw,nh=890,788   # ~20 m
def rs(a,nw,nh):
    hh,ww=a.shape;u=np.clip((np.arange(nw)+.5)/nw*ww-.5,0,ww-1.01);v=np.clip((np.arange(nh)+.5)/nh*hh-.5,0,hh-1.01);i=u.astype(int);j=v.astype(int);p=u-i;q=(v-j)[:,None];return (a[j][:,i]*(1-p)+a[j][:,i+1]*p)*(1-q)+(a[j+1][:,i]*(1-p)+a[j+1][:,i+1]*p)*q
z20=rs(blur(z5f,2),nw,nh);dem=np.round((z20+10)*10).astype('<u2')
def png(a):
    u=np.round(a*20).astype(np.uint16);hh,ww=u.shape;rgb=np.zeros((hh,ww,3),np.uint8);rgb[...,0]=u>>8;rgb[...,1]=u&255   # 5 cm
    out=bytearray();prev=np.zeros(ww*3,np.int16)
    for r in rgb.reshape(hh,-1).astype(np.int16):
        l=np.r_[np.zeros(3,np.int16),r[:-3]];ul=np.r_[np.zeros(3,np.int16),prev[:-3]];p=l+prev-ul;pa,pb,pc=abs(p-l),abs(p-prev),abs(p-ul);pr=np.where((pa<=pb)&(pa<=pc),l,np.where(pb<=pc,prev,ul));out+=b'\x04'+((r-pr)&255).astype(np.uint8).tobytes();prev=r
    ch=lambda t,x:struct.pack('>I',len(x))+t+x+struct.pack('>I',zlib.crc32(t+x))
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',ww,hh,8,2,0,0,0))+ch(b'IDAT',zlib.compress(bytes(out),9))+ch(b'IEND',b'')
K=M['H']['core'];print('core',K)
kx,ky,ks=K;core=z5f[(H-ky-ks)//5:(H-ky)//5,kx//5:(kx+ks)//5];print(core.shape)
for n,a in(('quote',z10),('quote2',core)):
    p=png(a);s=base64.b64encode(p).decode();open(R+n+'.js','w',newline='\n').write(f'DATI.{n}="{s}"\n');print(n,a.shape,len(s)/1e6,'MB')
# ---- edifici
F=pickle.load(open('fus.pkl','rb'));ox=[];oy=[];rx=[];ry=[];cn=[];tri=[];tc=[];we=[];zz=[];hh=[];nv=0;bad=0
for s,b,t,nm,new in F:
    s=shapely.make_valid(s.simplify(.25))
    for p in shapely.get_parts(s):
        if p.geom_type!='Polygon' or p.area<12 or t-b<1.5: continue
        x0,y0,x1,y1=p.bounds;x0-=E;x1-=E;y0-=N;y1-=N
        if x0<0 or y0<0 or x1>W or y1>H: continue
        p=shapely.geometry.polygon.orient(p);rings=[np.array(r.coords)[:-1] for r in [p.exterior,*[i for i in p.interiors if shapely.Polygon(i).area>6]]]
        q=shapely.Polygon(rings[0],rings[1:])
        try: T=shapely.get_parts(shapely.constrained_delaunay_triangles(q))
        except Exception: bad+=1;continue
        P=np.vstack(rings);key={(round(a,4),round(c,4)):i for i,(a,c) in enumerate(P)}
        idx=[[key.get((round(a,4),round(c,4)),-1) for a,c in np.array(u.exterior.coords)[:3]] for u in T]
        if not idx or min(map(min,idx))<0: bad+=1;continue
        fx,fy=int(x0),int(y0);ox.append(fx);oy.append(fy);U=np.round((P-[E+fx,N+fy])*20).astype(int);rx+=U[:,0].tolist();ry+=U[:,1].tolist();cn.append(len(P));tc.append(len(idx))
        for u in idx:
            a,c,e=P[u];cr=(c[0]-a[0])*(e[1]-a[1])-(c[1]-a[1])*(e[0]-a[0]);tri+=u if cr>0 else [u[0],u[2],u[1]]
        for r in rings: n=len(r);we+=[1]*(n-1)+[1-n]
        zz.append(round((max(b,0)+10)*10));hh.append(round((t-b)*10))
print('edifici',len(ox),'vertici',len(rx),'tri',len(tri)//3,'scartati',bad,'max rx',max(rx),max(ry))
# verso dei triangoli uguale al vecchio file
st=np.r_[0,np.cumsum(B0['cnt'])];tt=np.r_[0,np.cumsum(B0['tc'].astype(int))];sg=0
for i in range(300):
    for q in range(1):
        a,c,e=[(int(B0['rx'][st[i]+j]),int(B0['ry'][st[i]+j])) for j in B0['tri'][tt[i]*(3 if len(B0['tri'])>tt[-1] else 1):][:3]];sg+=np.sign((c[0]-a[0])*(e[1]-a[1])-(c[1]-a[1])*(e[0]-a[0]))
print('verso vecchio',sg,'tc vecchio[0..3]',B0['tc'][:4],'cnt',B0['cnt'][:4],'somma tc',tt[-1],'len tri',len(B0['tri']))
if len(B0['tri'])==tt[-1]: tc=[t*3 for t in tc]
A=dict(ox=(ox,'<u2'),oy=(oy,'<u2'),rx=(rx,'<u2'),ry=(ry,'<u2'),cnt=(cn,'<u2'),tri=(tri,'<u2'),tc=(tc,'<u2'),we=(we,'<i2'),z=(zz,'<u2'),h=(hh,'<u2'),dem=(dem.ravel(),'<u2'))
buf=b'';off={}
for k,(v,t) in A.items(): v=np.asarray(v);assert v.min()>=(-32768 if t=='<i2' else 0) and v.max()<65536;off[k]=[len(buf),len(v),t];buf+=v.astype(t).tobytes()
src=open(R+'citta.js',encoding='utf-8').read();print(src[:120].replace('\n','|'),src.count('"dati"'),src[-60:])
open('citta.bin','wb').write(buf);json.dump(dict(off=off,n=len(ox),nv=len(rx),nt=len(tri),nw=len(we),dem=[nw,nh]),open('h.json','w'));print(len(buf)/1e6,'MB')
