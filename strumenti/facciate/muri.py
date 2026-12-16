import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))));import mappa as old,numpy as np,shapely
M,B=old.load();o=np.r_[0,np.cumsum(B['cnt'])]
x0,x1,y0,y1=map(float,sys.argv[1:5]);PP={}
for i in range(M['H']['n']):
    a,b=o[i],o[i+1];P=np.c_[B['ox'][i]+B['rx'][a:b]/20,B['oy'][i]+B['ry'][a:b]/20];c=P.mean(0)
    if x0-40<c[0]<x1+40 and y0-40<c[1]<y1+40: PP[i]=(P,B['we'][a:b],c)
def poly(P,we):
    r=[];s=0
    for v in range(len(P)):
        if we[v]<0: r.append(P[s:v+1]);s=v+1
    return shapely.make_valid(shapely.Polygon(r[0]))
Q={i:poly(*q[:2]) for i,q in PP.items()}
for i,(P,we,c) in PP.items():
    if not(x0<c[0]<x1 and y0<c[1]<y1): continue
    w=[]
    for v in range(len(P)):
        d=P[v+we[v]]-P[v];L=np.hypot(*d)
        if L<3 : continue
        n=np.array([d[1],-d[0]])/L
        if any(sum(q.contains(shapely.Point(*(P[v]+d*f+n*k))) for f in(.2,.5,.8))>=2 for q in Q.values() for k in(.7,7)): continue
        w.append(f"{v}:{L:.1f}@{int(np.degrees(np.arctan2(n[1],n[0])))}({P[v][0]:.0f},{P[v][1]:.0f})")
    if w: print(i,c.round().astype(int),'h',B['h'][i]/10,' '.join(w))
