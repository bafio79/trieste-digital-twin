import pickle,json,base64,re,numpy as np,shapely,zlib,struct,sys
import os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))));import mappa as old
E,N,W,H=396400,5051000,17800,15750;R=old.P
M,B0=old.load()
# ---- edifici
F=pickle.load(open('fus.pkl','rb'));ox=[];oy=[];rx=[];ry=[];cn=[];tri=[];tc=[];we=[];zz=[];hh=[];nv=0;bad=0
EP=np.load('ep.npy');ee=[]
for (s,b,t,nm,new),e0 in zip(F,EP):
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
        zz.append(round((max(b,0)+10)*10));hh.append(round((t-b)*10));ee.append(int(e0))
print('edifici',len(ox),'vertici',len(rx),'tri',len(tri)//3,'scartati',bad,'max rx',max(rx),max(ry))
tc=[t*3 for t in tc]
# pareti cieche: subito fuori dal muro c'e' un altro edificio
PP=[];k=0;VX=np.array(ox).repeat(cn)+np.array(rx)/20;VY=np.array(oy).repeat(cn)+np.array(ry)/20;WE=np.array(we);ID=np.arange(len(cn)).repeat(cn)
for i,c in enumerate(cn):
    r=[];s=k
    for v in range(k,k+c):
        if WE[v]<0: r.append(np.c_[VX[s:v+1],VY[s:v+1]]);s=v+1
    PP.append(shapely.make_valid(shapely.Polygon(r[0],r[1:])));k+=c
nx=np.arange(len(VX))+WE;dx=VX[nx]-VX;dy=VY[nx]-VY;LL=np.maximum(np.hypot(dx,dy),1e-6);top=np.array(zz)+np.array(hh);hit=np.zeros(len(VX),int);T=shapely.STRtree(PP)
for q in(.2,.5,.8):
    p=shapely.points(VX+dx*q+dy/LL*.7,VY+dy*q-dx/LL*.7);a,b=T.query(p,predicate='within');m=(ID[a]!=b)&(top[b]>np.array(zz)[ID[a]]+30);z=np.zeros(len(VX),bool);z[a[m]]=1;hit+=z
ci=hit>=2;print('pareti cieche',ci.sum(),'su',len(ci),'lunghezza %',round(LL[ci].sum()/LL.sum()*100));bt=np.packbits(np.r_[ci,np.zeros(-len(ci)%16,bool)],bitorder='little').view('<u2')
A=dict(ox=(ox,'<u2'),oy=(oy,'<u2'),rx=(rx,'<u2'),ry=(ry,'<u2'),cnt=(cn,'<u2'),tri=(tri,'<u2'),tc=(tc,'<u2'),we=(we,'<i2'),z=(zz,'<u2'),h=(hh,'<u2'),dem=(B0['dem'],'<u2'),ep=(ee,'<u2'),ci=(bt,'<u2'))
buf=b'';off={}
for k,(v,t) in A.items(): v=np.asarray(v);assert v.min()>=(-32768 if t=='<i2' else 0) and v.max()<65536;off[k]=[len(buf),len(v),t];buf+=v.astype(t).tobytes()
for k in A:
    if k not in('ep','ci') and k in B0: assert np.array_equal(np.asarray(A[k][0]),B0[k]),k
print('identici ai dati attuali; epoche',np.bincount(np.array(ee)&15),'con finestre',sum(not e&16 for e in ee),'datati singolarmente',sum(bool(e&32) for e in ee))
n=1800000;ps=[buf[i:i+n] for i in range(0,len(buf),n)]
open(R+'citta.js','w',encoding='utf-8',newline='').write('DATI.citta=[\n'+',\n'.join(json.dumps(dict(formato='base64, vedi meta.js',parte=i,dati=base64.b64encode(p).decode())) for i,p in enumerate(ps))+'\n];\n')
M['H']['off']=off;M['epoche']=json.load(open('istat.json'))['ts'];open(R+'meta.js','w',encoding='utf-8',newline='').write('DATI.meta='+json.dumps(M,ensure_ascii=False,separators=(',',':'))+';\n');print(len(buf)/1e6,'MB')
