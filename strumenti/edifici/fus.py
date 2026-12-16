import json,numpy as np,shapely,collections,pickle
from shapely.geometry import shape
from shapely import STRtree
E,N=396400,5051000;W,H=17800,15750
g=np.load('dtm.npy');X0,Y0,GH=395600,5050700,16800
def zt(x,y):
    v=g[np.clip((GH-(y-Y0)).astype(int),0,GH-1),np.clip((x-X0).astype(int),0,g.shape[1]-1)]; return v
def parts(f):
    s=shapely.force_2d(shapely.make_valid(shape(f['geometry']))); return [p for p in shapely.get_parts(s) if p.geom_type=='Polygon'] if s.geom_type!='GeometryCollection' else [q for p in shapely.get_parts(s) for q in shapely.get_parts(p) if q.geom_type=='Polygon']
C=[];Cp=[]
for f in json.load(open('ctrn.json')):
    p=f['properties']
    for s in parts(f):
        if s.area>=8: C.append(s);Cp.append((p['QUOTA_PIEDE'],p['QUOTA_GRONDA'],p['ALTEZZA'],p['NOME']))
D=[];Dz=[]
for f in json.load(open('dbs.json')):
    gm=f['geometry'];rs=[gm['coordinates'][0]] if gm['type']=='Polygon' else [c[0] for c in gm['coordinates']]
    z=np.median([p[2] for r in rs for p in r if len(p)>2] or [np.nan])
    for s in parts(f):
        if s.area>=8: D.append(s);Dz.append(z)
C=np.array(C);D=np.array(D);Dz=np.array(Dz);print('CTRN',len(C),'DBS',len(D));print(collections.Counter(p[3] for p in Cp).most_common(25))
tD=STRtree(D);tC=STRtree(C)
ci,di=tD.query(C,predicate='intersects');ar=shapely.area(shapely.intersection(C[ci],D[di]))
cov=np.bincount(ci,ar,len(C))/shapely.area(C);cov=np.minimum(cov,1)
print('copertura dei vecchi: <15%',(cov<.15).sum(),' 15-50%',((cov>=.15)&(cov<.5)).sum(),'>=50%',(cov>=.5).sum());a=shapely.area(C);print('area persa',a[cov<.15].sum()/a.sum(),'di cui piccoli <40mq',((cov<.15)&(a<40)).sum())
keep=cov>=.3
dcov=np.bincount(di,np.where(keep[ci],ar,0),len(D))/shapely.area(D)
out=[]
# altezza aggiornata se il vecchio volume coincide con un solo edificio nuovo ma la quota e' cambiata (sopraelevato/rifatto)
iou={};upd=0
aC,aD=a,shapely.area(D)
for c,d,s in zip(ci,di,ar):
    if s/(aC[c]+aD[d]-s)>.75: iou[c]=d
def base(s):
    xy=shapely.get_coordinates(s);z=zt(xy[:,0],xy[:,1]);z=z[np.isfinite(z)];return float(np.percentile(z,10)) if len(z) else np.nan
miss=0
for i in np.flatnonzero(keep):
    pi,gr,al,nm=Cp[i];b=base(C[i])
    if not np.isfinite(b):
        b=pi;miss+=1
    if gr is None or al is None or al<=0: top=b+3
    else: top=gr
    if i in iou and np.isfinite(Dz[iou[i]]) and 4<abs(Dz[iou[i]]-top)<25 and 2.5<Dz[iou[i]]-b<75: top=Dz[iou[i]];upd+=1
    if not 1.5<top-b<75: top=b+(al if al and 1.5<al<75 else 3)
    out.append((C[i],b,top,nm or '',0))
new=0
keepC=C[keep];tk=STRtree(keepC)
for d in np.flatnonzero(dcov<.85):
    s=D[d];b=base(s)
    if not np.isfinite(b) or not np.isfinite(Dz[d]) or Dz[d]-b>45: continue
    if dcov[d]>0:
        k=tk.query(s,predicate='intersects'); s=s.difference(shapely.unary_union(keepC[k]).buffer(.6)) if len(k) else s
        s=s.buffer(-1.2).buffer(1.2)
    for p in shapely.get_parts(s):
        if p.geom_type=='Polygon' and p.area>=20 and Dz[d]-b>2: out.append((p,b,float(Dz[d]),'NUOVO 2017-2020',1));new+=1
hs=np.array([o[2]-o[1] for o in out]);print('tenuti',keep.sum(),'aggiornati',upd,'aggiunti',new,'tot',len(out),'senza dtm',miss);print('altezze',np.percentile(hs,[0,1,5,50,95,99,100]).round(1),'<1.5m:',(hs<1.5).sum())
ar2=np.array([o[0].area for o in out]);nn=np.array([o[4] for o in out]);print('area nuovi',ar2[nn==1].sum(),'area tot',ar2.sum())
for o in sorted(out,key=lambda o:o[1]-o[2])[:8]: print(round(o[2]-o[1],1),o[3],round(o[0].area),[round(v) for v in (o[0].centroid.x-E,o[0].centroid.y-N)])
pickle.dump(out,open('fus.pkl','wb'))
