import json
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))));import mappa as old,numpy as np
M,B=old.load();o=np.r_[0,np.cumsum(B['cnt'])]
def poly(i):
    a,b=o[i],o[i+1];return np.c_[B['ox'][i]+B['rx'][a:b]/20,B['oy'][i]+B['ry'][a:b]/20]
def muro(i,v0,v1=None):
    P=poly(i);we=B['we'][o[i]:o[i+1]];v1=v0 if v1 is None else v1;a=P[v0];b=P[v1+we[v1]];t=(b-a)/np.hypot(*(b-a));n=np.array([t[1],-t[0]])
    u=(P-a)@t;L=np.hypot(*(b-a));k=(u>-.5)&(u<L+.5);d=max(0,((P-a)@n)[k].max());return a+n*d,b+n*d
def F(n,i,v0,v1=None,h=None,**k):
    a,b=muro(i,v0,v1);r=dict(n=n,a=[round(float(q),2) for q in a],b=[round(float(q),2) for q in b],z=round(B['z'][i]/10-10,1),h=h or B['h'][i]/10,e=int(i),**k);print(n,i,'L',round(float(np.hypot(*(b-a))),1),'h',r['h']);return r
for i in range(M['H']['n']):
    P=poly(i)
    if abs(P[:,0].mean()-7636)<12 and abs(P[:,1].mean()-4843)<12: print('torre?',i,P.mean(0).round(1),np.ptp(P,0).round(1),B['h'][i]/10,B['z'][i]/10-10)
T=[i for i in range(M['H']['n']) if i==6499]
for i in T:
    P=poly(i);we=B['we'][o[i]:o[i+1]]
    print('T',i,B['h'][i]/10,[(v,round(float(np.hypot(*(P[v+we[v]]-P[v]))),1),int(np.degrees(np.arctan2(-(P[v+we[v]]-P[v])[0],(P[v+we[v]]-P[v])[1])))) for v in range(len(P))])
L=[]
# y e altezze in metri dal suolo, x in frazione della larghezza
xm=[.061,.144,.227,.311,.397,.498,.6,.685,.77,.855,.94];lat=[0,2,3,4,6,7,8,10]
L.append(F('Palazzo del Municipio',6498,17,3,foto='Palazzo del Municipio Trieste 2026-01-22 01.jpg',x=xm,rust=5.3,corn=1.3,fasce=[[5.1,.35],[7.6,.3],[14.9,.35],[16.6,.25]],
 pil=[[.005,.103,.185,.27,.354,.425,.571,.643,.728,.812,.897,.995],8.2,20.4,.55],
 righe=[dict(t='arco',y=0,h=4.7,w=2.7),dict(t='a3',y=5.7,h=1.5,w=2.5),dict(t='r2',y=9.2,h=2.1,w=2,x=lat,bal=1),dict(t='a2',y=12.1,h=2.1,w=2,x=lat,cap='ooooooooooo'),dict(t='a3',y=17.2,h=1.7,w=2.6,x=lat),dict(t='nicchia',y=9.2,h=10,w=3.3,x=[1,5,9],bal=1)],
 lun=[[.144,7.4,1.9],[.498,7.8,2],[.855,7.4,1.9]]))
xp=[.062,.143,.221,.308,.401,.498,.597,.692,.778,.856,.935]
L.append(F('Palazzo Pitteri',6493,8,foto='Trieste - Palazzo Pitteri - 2026-09-19 20-39-54 001.jpeg',x=xp,rust=7.1,corn=.9,fasce=[[3.9,.15],[7.1,.4],[15.1,.25]],
 pil=[[.262,.352,.445,.553,.642,.733],7.5,15.1,.85],
 righe=[dict(t='vetrina',y=0,h=3.5,w=1.5,x=[0,1,2,3,4,6,7,8,9,10]),dict(t='portone',y=0,h=3.6,w=2.1,x=[5]),dict(t='r',y=5.3,h=1.05,w=1.05),dict(t='r',y=8.3,h=1.9,w=1,x=[0,1,2,3,4,6,7,8,9,10],cap='---ot.to---'),dict(t='nicchia',y=7.7,h=4,w=2.1,x=[5],bal=1),dict(t='r',y=12.2,h=1.65,w=1,cap='---toto t---'.replace(' ','')),dict(t='r',y=15.6,h=.6,w=1)]))
xd=[.141,.237,.419,.504,.589,.766,.861]
L.append(F("Grand Hotel Duchi d'Aosta",6447,6,foto="Trieste - Grand Hotel Duchi d'Aosta - 2026-09-19 19-43-58 001.jpeg",x=xd,corn=.9,balu=.8,fasce=[[4.7,.3],[9.1,.6],[13.4,.3]],
 pil=[[.023,.072,.303,.35,.655,.702,.93,.977],.3,17.6,.8],
 righe=[dict(t='vetrina',y=0,h=3.6,w=3.6,xs=[.189,.504,.813]),dict(t='a',y=6,h=2,w=1.15),dict(t='r',y=10.5,h=2.2,w=1.15),dict(t='a',y=14.4,h=2.05,w=1.15)],stat=[[.504,2.4,5.6]]))
def st(h,**k): return dict(foto='Casa Stratti (Trieste) 01.jpg',corn=.7,fasce=[[4.1,.35],[7.4,.15],[15.2,.25]],**k)
gr=lambda top:[dict(t='vetrina',y=0,h=3.4,w=2),dict(t='r',y=4.9,h=1.5,w=1.1),dict(t='r',y=8.2,h=2.1,w=1.15,cap='-'*9,bal=0),dict(t='r',y=12,h=1.9,w=1.1,cap='-'*9)]+top
x3=[.18,.5,.82];x7=[.07,.213,.357,.5,.643,.787,.93]
A=muro(6501,4)[0];E_=muro(6860,10)[1]
pav=dict(x=x3,balu=.9,pil=[[.03,.34,.66,.97],7.7,19.4,.6],righe=gr([dict(t='r',y=16,h=1.4,w=1.05),dict(t='r',y=20.2,h=1.6,w=1.1)]))
for p,q,h,k in((0,.277,24,pav),(.277,.724,19.6,dict(x=x7,righe=gr([dict(t='r',y=16,h=1.4,w=1.05)]),stat=[[.5,2.6,5.5]])),(.724,1,24,pav)):
    r=F('Casa Stratti',6860,10,h=h,**k,**st(h));r['a']=[round(float(v),2) for v in A+(E_-A)*p];r['b']=[round(float(v),2) for v in A+(E_-A)*q];L.append(r)
mo=lambda n:dict(foto='Palazzo Modello Trieste 2026-01-22 01.jpg',x=[(i+.5)/n for i in range(n)],corn=1,fasce=[[5.6,.5],[9.3,.3],[17.9,.35]],pil=[[i/n if 0<i<n else (.015 if i==0 else .985) for i in range(n+1)],0,17.9,.5],
 righe=[dict(t='vetrina',y=0,h=4.8,w=1.75),dict(t='r2',y=6.6,h=2,w=1.65,bal=1),dict(t='r',y=10.1,h=2.2,w=1.1,bal=1),dict(t='a',y=14.1,h=2.4,w=1.1,bal=1,cap='o'*n),dict(t='r2',y=19,h=1.1,w=1.4)])
L.append(F('Palazzo Modello',6865,0,**mo(10)));L.append(F('Palazzo Modello',6865,1,**mo(5)))
x6=lambda rev:[round(1-v if rev else v,3) for v in ([.09,.245,.4,.555,.71,.9][::-1] if rev else [.09,.245,.4,.555,.71,.9])]
def pr(rev):
    e=5 if not rev else 0;c=''.join('o' if i==e else '.' for i in range(6))
    return dict(foto='Trieste - Palazzo della Prefettura (24827396438).jpg',x=x6(rev),rust=10.2,corn=.8,balu=1,fasce=[[1.2,.2],[6,.2],[10.2,.4],[15.9,.35]],pil=[[.8,.985] if not rev else [.015,.2],10.6,20,.6],mos=[[11,15.7],[16.4,19.6]],
     righe=[dict(t='r',y=2.4,h=2.2,w=1.3,cap='------'),dict(t='r',y=7,h=1.9,w=1.15),dict(t='a',y=11.4,h=3,w=1.5,bal=1,cap=c),dict(t='r',y=17,h=1.9,w=1.2)])
L.append(F('Palazzo del Governo',6502,5,**pr(False)));L.append(F('Palazzo del Governo',6503,7,**pr(True)))
L.append(F('Palazzo del Governo',6500,3,h=21,foto='Trieste - Palazzo della Prefettura (24827396438).jpg',x=[.21,.5,.79],corn=1,balu=1,fasce=[[7.8,.6],[17.2,.3]],pil=[[.04,.355,.645,.96],0,17,.9],righe=[dict(t='arco',y=0,h=6.8,w=3.1),dict(t='arco',y=9,h=7.2,w=3.1,bal=1),dict(t='tondo',y=17.9,h=1.2,w=1.2)],stat=[[.08,1.8,1.4],[.92,1.8,1.4]]))
for i in T:
    P=poly(i);we=B['we'][o[i]:o[i+1]]
    for v in range(len(P)):
        d=P[v+we[v]]-P[v];g=np.degrees(np.arctan2(-d[0],d[1]))
        if abs(g-125)<15 and np.hypot(*d)>5: L.append(F('Torre del Municipio',i,v,foto='Palazzo del Municipio Trieste 2026-01-22 01.jpg',x=[.5],base=22.2,corn=1,fasce=[[23.2,.3],[26.3,.4],[32.2,.4]],pil=[[.06,.94],22.2,float(B['h'][i]/10)-1.2,.8],righe=[dict(t='a3',y=23.8,h=1.9,w=3.6),dict(t='orologio',y=27.2,h=4.2,w=4.2),dict(t='a3',y=33,h=2.2,w=3.6)],lun=[[.5,6.5,1.8]]))

# ---- isolati 082, 083, 086 dalle schede del Comune (Piano particolareggiato del centro storico)
def eq(n,m=None):
    m=m or .5/n;return [round(m+(1-2*m)*i/(n-1),3) for i in range(n)]
def G(nome,iso,i,v,p=0,q=1,**k):
    r=F(nome,i,v,foto='Comune di Trieste, schede PPCS, isolato '+iso,**k);A=np.array(r['a']);E=np.array(r['b'])
    if p or q<1: r['a']=[round(float(t),2) for t in A+(E-A)*p];r['b']=[round(float(t),2) for t in A+(E-A)*q]
    L.append(r)
R=lambda t,y,h,w,**k:dict(t=t,y=y,h=h,w=w,**k)
# 082, palazzo Genel 1873
gx=[.06,.145,.23,.33,.415,.5,.585,.67,.77,.855,.94];lt=[0,1,2,8,9,10];ce=[3,4,5,6,7];co=[.287,.373,.458,.542,.627,.713]
for v in(0,2): G('Palazzo Genel','082',6567,v,x=gx,rust=25.2,corn=1,fasce=[[5.6,.35],[9.4,.4],[14.3,.2],[19,.3]],pil=[co,9.8,24.2,.95],urne=co,
  righe=[R('arco',0,4.5,2),R('r',6.5,2.2,1.25,x=lt+[4,5,6][:0]),R('r',6.5,2.2,1.25,x=ce),R('r',10.6,2.4,1.2,x=lt,cap='oooooo'),R('r',10.6,2.4,1.2,x=ce,bal=1),R('r',15.1,2.3,1.2,x=lt,cap='------'),R('r',15.1,2.3,1.1,x=ce),R('r',20.1,2,1.15)])
for v in(1,3): G('Palazzo Genel','082',6567,v,x=eq(11),rust=25.2,corn=1,fasce=[[5.6,.35],[9.4,.4],[14.3,.2],[19,.3]],
  righe=[R('arco',0,4.5,2),R('r',6.5,2.2,1.25,x=[0,1,2,3,4,6,7,8,9,10]),R('r',6.5,2.4,1.5,x=[5],bal=1),R('r',10.6,2.4,1.2,cap='o'*11),R('r',15.1,2.3,1.2,cap='-'*11),R('r',20.1,2,1.15)])
# 083, casa neoclassica 1790, rist. 1866
for v in range(4): G('Casa di piazza Ponterosso 6' if v==2 else 'Casa di via San Spiridione 12' if v==0 else 'Case di via Genova 10 e via Bellini','083',7184,v,x=eq(10),rust=4.4,corn=.6,fasce=[[4.4,.35],[8.7,.25],[12.9,.25]],pil=[[.015,.985],4.8,17,.9],
  righe=[R('arco',0,3.4,1.7),*([R('r',5.4,2,1.1,x=[0,1,2,3,6,7,8,9],pers=1,cap='.'*10),R('r',5.2,2.3,1.1,x=[4,5],bal=1)] if v==2 else [R('r',5.4,2,1.1,pers=1)]),R('r',9.5,2.1,1.1,pers=1,cap='-'*10),R('r',13.7,1.8,1.1,pers=1)])
# 086
def c41(x,tri,bal): return dict(x=x,rust=9,corn=1.3,fasce=[[4.6,.25],[9,.5],[17.2,.25]],righe=[R('vetrina',.5,3.6,1.7,x=[i for i in range(len(x)) if i!=tri]),R('vetrina',.5,3.6,3.4,x=[tri]),R('r',5.7,2.2,1.3,x=[i for i in range(len(x)) if i!=tri],bal=1),R('r3',5.7,2.2,3.4,x=[tri],bal=1),R('r',10.2,2.1,1.1,x=[i for i in range(len(x)) if i!=tri]),R('r3',10.2,2.1,3.2,x=[tri],cap='o'*5),R('r',13.8,2,1.1,x=[i for i in range(len(x)) if i!=tri],cap='-'*5),R('r3',13.8,2,3.2,x=[tri],cap='-'*5),R('r',18.2,1.7,1.1)])
G('Casa di via Genova 9','086',6565,26,.613,1,**c41([.09,.28,.56,.82,.95][:4],2,0))
G('Casa di via Cassa di Risparmio 13','086',6565,28,**c41([.1,.3,.55,.8],2,0))
G('Casa di via Cassa di Risparmio 13, ingresso','086',6565,27,x=[.5],rust=9,corn=1.3,fasce=[[9,.5],[17.2,.25]],righe=[R('portone',0,3.7,1.7),R('r',5.6,2.2,1.2),R('r',10.2,2.3,1.2,bal=1),R('r',13.8,2,1.1,cap='-'),R('r',18.2,1.7,1.1)])
G('Casa di via Genova 11','086',6565,26,0,.613,x=eq(9),rust=8.9,corn=.9,fasce=[[4.6,.3],[8.9,.5],[13.3,.2]],righe=[R('arco',0,3.6,1.8,x=[0,1,2,3,5,6,7,8]),R('arco',0,4,2,x=[4]),R('r',5.5,2.3,1.2),R('r',10.2,2.2,1.15,bal=1,cap='tttttttttt'),R('r',14.5,1.9,1.1,cap='-'*9),R('r',18.8,1.7,1.05)],pil=[[.447,.553],0,4.4,.5])
G('Casa di piazza Ponterosso 2','086',6571,11,.605,1,x=eq(5),rust=6.8,corn=.9,balu=.8,fasce=[[4,.25],[6.8,.4]],righe=[R('arco',0,3.3,2.2,xs=[.2,.5,.8]),R('r',4.7,1.5,1.1,cap='-----'),R('a',8,2,1.1,cap='ttttt',bal=1),R('r',11.9,1.7,1.1,cap='-----'),R('r',15.4,1.7,1.1,x=[0,1,3,4],cap='-----'),R('r',15.4,1.8,1.1,x=[2],bal=1)])
def c49(n): return dict(x=eq(n),rust=6.6,corn=.6,balu=.8,fasce=[[3.9,.2],[6.6,.5],[13.6,.7]],pil=[[round(i/n,3) if 0<i<n else (.02 if i==0 else .98) for i in range(n+1)],7.1,13.6,.7],urne=[round(i/n,3) if 0<i<n else (.03 if i==0 else .97) for i in range(n+1)],righe=[R('r',0,2.9,1.5,cap='o'*n),R('r',4.5,1.6,1.1),R('arco',7.2,5.2,1.9,bal=1),R('r',15.4,1.8,1.15,cap='t'*n)])
G('Casa di piazza Ponterosso 3','086',6571,11,0,.605,**c49(5));G('Casa di via Roma 14','086',6571,10,.46,1,**c49(3))
G('Casa di via Roma 12','086',6571,10,0,.46,x=[.17,.5,.83],rust=4.1,corn=.7,fasce=[[4.1,.35],[8,.25],[11.9,.25],[15.6,.25]],pil=[[.03,.32,.68,.97],4.5,19.2,.4],righe=[R('arco',0,3.2,1.7)]+[q for y,h,b in((5.1,2.2,1),(9,2.1,1),(12.7,2,0),(16.3,1.8,0)) for q in(R('a',y,h,1,x=[0,2],cap='ooo'),R('a2',y,h,1.9,x=[1],cap='ooo',**({'bal':1} if b else {})))])
for v,n in((5,4),(6,5)): G('Casa di via Mazzini 18','086',6570,v,x=eq(n),corn=.5,fasce=[[3.7,.35]],righe=[R('vetrina',0,3.1,3),R('r',4.8,1.8,1.05,x=[i for i in range(n) if i!=2 or n==4]),*([R('r',4.6,2.1,1.05,x=[2],bal=1)] if n==5 else []),R('r',8.1,1.7,1.05,pers=1),R('r',11.4,1.1,.95)])
G('Casa di via Mazzini 14','086',6565,14,x=eq(5),rust=5,corn=.5,fasce=[[5,.35]],righe=[R('arco',0,3.6,1.7,x=[0,2,4]),R('r',0,2.9,1,x=[1,3]),R('r',6.1,2,1.1,cap='-----'),R('r',9.9,1.9,1.1,cap='-----'),R('r',13.6,1.8,1.1,cap='-----'),R('r',17,1.6,1.05,cap='-----'),R('r',20.3,1.5,1)])
G('Casa di via Mazzini 16','086',6569,5,x=eq(4),corn=.5,fasce=[[4.2,.35],[5.1,.15],[8.5,.25]],righe=[R('vetrina',0,3.4,2),R('a',5.6,2.3,1.1,cap='oooo',pers=1),R('r',9.3,1.7,1.05,pers=1,cap='----'),R('r',12.3,1.6,1.05,pers=1,cap='----'),R('r',15.3,1.4,1,pers=1)])
def c42(n): return dict(x=eq(n),corn=.6,rust=4.3,fasce=[[4.3,.35],[8,.15]],pil=[[.02,.98],4.7,17.6,.7])
G('Casa di via Mazzini 10','086',6516,1,0,.445,**c42(5),righe=[R('arco',0,3.4,1.8),R('r',5.3,2,1.1,pers=1),R('r',9,1.8,1.1),R('r',12.2,1.7,1.1,cap='-----'),R('r',15.2,1.5,1.05,pers=1)])
G('Casa di via Cassa di Risparmio 11','086',6516,0,**c42(8),righe=[R('vetrina',0,3.3,1.6),R('r',5.3,2,1.05,x=[0,1,2,3,6,7],pers=1),R('r',5.1,2.2,1.1,x=[4,5],bal=1),R('r',9,1.8,1.05),R('r',12.2,1.7,1.05,cap='-'*8),R('r',15.2,1.5,1,pers=1)])
G('Casa di via Mazzini 12','086',6516,1,.445,1,x=eq(8),rust=5,corn=.7,fasce=[[5,.35],[9,.15]],righe=[R('arco',0,3.9,1.5,x=[0,2,4,6]),R('r',0,2.8,1.1,x=[1,3,5,7]),R('r',6,1.9,1.05),R('r',9.9,2.1,1.1,x=[0,1,3,4,5,7],cap='-'*8),R('r',9.9,2.2,1.1,x=[2,6],bal=1,cap='tttttttt'),R('r',14.4,1.6,1.05)])

# ---- isolato 081, Palazzo Carciotti (dal prospetto quotato della scheda)
def no(n,*e): return [i for i in range(n) if i not in e]
pc=[.051,.127,.204,.273,.347,.418,.496,.571,.643,.718,.792,.867,.945];cc=[.312,.382,.457,.534,.607,.682];al=[0,1,2,3,9,10,11,12];cn=[4,5,6,7,8]
def carc(**k): return dict(x=pc,rust=5,corn=.9,fasce=[[5,.35],[9.6,.3],[13.9,.3]],pil=[cc,5.4,14,1],baluc=[.29,.705,.9],stat=[[q,2.3,1.1] for q in cc],
  righe=[R('r',.6,3,1.5,x=no(13,6)),R('arco',0,3.9,2.1,x=[6]),R('r',6.2,2.3,1.3,x=al,cap='-'*8,pers=1),R('a',6,2.8,1.3,x=cn,bal=1),R('r',10.4,2.1,1.3,x=al,pers=1),R('r',10.4,2.1,1.2,x=cn)],**k)
r=dict(n='Palazzo Carciotti',a=None);P=poly(6453);A=P[9];E=P[6];t=(E-A)/np.hypot(*(E-A));nn=np.array([t[1],-t[0]]);q=poly(6460);s=np.r_[P,q];u=(s-A)@t;d=max(0,((s-A)@nn)[(u>-.5)&(u<np.hypot(*(E-A))+.5)].max())
L.append(dict(n='Palazzo Carciotti',a=[round(float(v),2) for v in A+nn*d],b=[round(float(v),2) for v in E+nn*d],z=round(B['z'][6453]/10-10,1),h=15.8,foto='Comune di Trieste, schede PPCS, isolato 081',**carc()))
G('Palazzo Carciotti, via della Cassa di Risparmio 12','081',6453,7,**carc())
for v,e in((6,22),(8,2)): G('Palazzo Carciotti','081',6453,v,x=eq(25),rust=5,corn=.9,fasce=[[5,.35],[9.6,.3],[13.9,.3]],righe=[R('r',.6,3,1.4,x=no(25,e,12)),R('arco',0,3.9,2,x=[e,12]),R('r',6.2,2.3,1.2,x=no(25,e),cap='-'*25,pers=1),R('r',6,2.6,1.3,x=[e],bal=1),R('r',10.4,2.1,1.2,pers=1)])
# 063, via Rossini 8-12
G('Casa di via Rossini 8','063',6685,5,0,.45,x=eq(9),rust=5,corn=.6,fasce=[[5,.35],[10.2,.2],[14.6,.25]],pil=[[.02,.27,.385,.5,.615,.73,.98],5.4,18.9,.45],righe=[R('arco',0,3.7,2,x=[0,2,4,6,8]),R('r',.6,2.5,1.1,x=[1,3,5,7]),R('r',6,2.3,1.1,x=[0,1,2,6,7,8],cap='oo...oo.o'.replace('.','t'),pers=1),R('r',5.8,2.5,1.1,x=[3,4,5],bal=1,cap='ttttttttt'),R('r',11,2.1,1.1,pers=1),R('r',15.4,1.8,1.1,pers=1)])
G('Casa di via Rossini 10','063',6685,5,.45,.73,x=eq(7),corn=.5,rust=4.6,fasce=[[4.6,.3]],righe=[R('arco',0,3.4,1.5),R('r',5.7,2.2,1.1,pers=1),R('r',10.3,2.1,1.1,pers=1,cap='.......'),R('r',14.8,1.9,1.1,pers=1)],pil=[[.285,.43,.57,.715],4.9,19.3,.3])
def c1435(n,c): return dict(x=eq(n),corn=.5,rust=4.5,fasce=[[4.5,.3],[9.1,.25],[13.9,.3]],pil=[c,4.8,13.9,.45],righe=[R('arco',0,3.3,1.5),R('r',5.6,2.2,1.1),R('r',10,2.1,1.1),R('r',15,1.9,1.1)])
G('Casa di via Rossini 12','063',6685,5,.73,1,**c1435(6,[.25,.415,.585,.75]));G('Casa di via Roma 16','063',6685,0,**c1435(5,[.2,.4,.6,.8]))
def c1434(n): return dict(x=eq(n),corn=.7,rust=8.8,fasce=[[4.4,.35],[8.8,.4],[15.9,.15]],righe=[R('arco',0,3.3,1.5),R('r',5.4,2,1.1,pers=1),R('r',9.7,2.2,1.1,cap='o'*n,pers=1),R('r',13.2,1.9,1.1,cap='t'*n,pers=1),R('r',16.7,1.7,1.05,pers=1)])
c=c1434(5);c['righe'][2]=R('r',9.7,2.2,1.1,x=[0,1,3,4],cap='ooooo',pers=1);c['righe'].append(R('r',9.5,2.4,1.2,x=[2],cap='ooooo',bal=1))
G('Casa di via Roma 18','063',6686,8,**c);G('Casa di via Machiavelli 11','063',6686,9,**c1434(6))
G('Casa di via Machiavelli 9','063',6685,3,0,.38,x=eq(7),corn=.6,rust=4.7,fasce=[[4.7,.35],[14.2,.2]],pil=[[.285,.43,.57,.715],5,14.2,.4],mos=[[14.5,15.5]],righe=[R('vetrina',0,3.2,1.8,x=no(7,3)),R('arco',0,3.6,1.8,x=[3]),R('r',5.9,2.3,1.1,x=no(7,3),cap='-------'),R('r',5.7,2.5,1.1,x=[3],bal=1),R('r',10.5,2.1,1.1),R('r',16,1.8,1.1)])
def c1438(n): return dict(x=eq(n),rust=5,corn=.6,fasce=[[5,.35],[10.2,.2],[14.6,.25]],righe=[R('arco',0,3.7,1.9,x=list(range(0,n,2))),R('r',.8,2,1.1,x=list(range(1,n,2))),R('r',6,2.3,1.1,cap=('to'*n)[:n],pers=1),R('r',11,2.1,1.1,cap='-'*n,pers=1),R('r',15.4,1.8,1.1)])
G('Casa di via Machiavelli 7','063',6685,3,.38,1,**c1438(11))
c=c1438(11);c['righe'][2]=R('r',6,2.3,1.1,x=no(11,4,5,6),cap='totototototo',pers=1);c['righe'].append(R('r',5.8,2.5,1.1,x=[4,5,6],bal=1,cap='t'*11))
G('Casa di via Trento 1','063',6685,4,**c)
# 064, via Rossini 14-16
def c064(n,b,bl): return dict(x=eq(n),rust=4.9,corn=.6,fasce=[[4.9,.4],[9.3,.15],[13.2,.3]],righe=[R('arco',0,3.7,1.7),R('a',5.9,2.4,1.1,x=no(n,*b),cap='o'*n,pers=1),*([R('a',5.7,2.6,1.1,x=b,cap='t'*n,bal=1)] if b else []),R('r',10.1,2.1,1.1,cap='-'*n,pers=1),R('r',14,1.8,1.1)],**bl)
G('Case di via Rossini 14-16','064',7185,3,**c064(22,[5,6,7,15,16,17],{}))
G('Case di via Machiavelli 13-15','064',7185,1,**c064(22,[],{}))
G('Casa di via Roma 11','064',7185,2,**c064(11,[],{}));G('Casa di via Filzi 2','064',7185,0,**c064(11,[5],{}))
# 065, piazza Sant'Antonio Nuovo
def c1565(n,b): return dict(x=eq(n),rust=4.2,corn=.5,fasce=[[4.2,.35],[8.3,.15],[12.5,.15]],righe=[R('r',.8,2.2,1.2,x=no(n,*b)),*([R('portone',0,3,1.5,x=b)] if b else []),R('r',5.2,2,1.1,x=no(n,*b),cap='-'*n),R('r',9.2,2,1.1,x=no(n,*b),cap='-'*n),*([R('r',5,2.2,1.1,x=b,bal=1,cap='-'*n),R('r',9,2.2,1.1,x=b,bal=1,cap='-'*n)] if b else []),R('r',13.4,1.8,1.1)])
G("Casa di piazza Sant'Antonio Nuovo 1",'065',6289,5,0,.43,**c1565(7,[3]));G('Case di via Filzi 1-3','065',6289,4,**c1565(11,[5]))
G("Casa di piazza Sant'Antonio Nuovo 2",'065',6289,5,.43,1,x=[.055,.2,.3,.395,.49,.575,.665,.755,.83,.9,.965],rust=4.3,corn=.5,fasce=[[4.3,.3],[12.6,.15]],pil=[[.15,.25,.35,.44,.53,.62,.71,.795,.865,.935],4.7,12.4,.25],righe=[R('vetrina',0,3,1.6,x=no(11,5)),R('arco',0,3.5,1.7,x=[5]),R('r',5.4,2,1.1,x=no(11,5)),R('r',5.2,2.2,1.1,x=[5],bal=1,pers=1),R('r',9.3,2,1.1,x=no(11,5)),R('r',9.1,2.2,1.1,x=[5],bal=1,pers=1),R('r',13.4,1.8,1.05)])
G('Casa di via Machiavelli 17','065',6289,3,.7,1,**c1565(5,[2]))
def c1561(n,b): return dict(x=eq(n),rust=9.6,corn=1.1,fasce=[[1.2,.2],[5.6,.3],[9.6,.45],[19,.4]],pil=[[.025,.15,.85,.975],10,18.9,.6],righe=[R('arco',1.6,3,1.3,x=no(n,*b)),*([R('portone',0,4,1.8,x=b)] if b else []),R('r',6.5,2.1,1.1),R('a',10.6,2.3,1.1,x=no(n,*b),cap=('t'+'o'*(n-2)+'t')),*([R('a',10.4,2.5,1.2,x=b,bal=1,cap='t'*n)] if b else []),R('r',15.2,2,1.1),R('r',20.1,1.8,1.1)])
G("Palazzo di piazza Sant'Antonio Nuovo 3",'065',6290,9,**c1561(6,[]));G('Palazzo di via XXX Ottobre 2','065',6290,10,**c1561(9,[4]));G('Palazzo di via Machiavelli 21','065',6290,11,**c1561(6,[]))
# 087
def c1485(n): return dict(x=eq(n),rust=8.6,corn=1,fasce=[[4.9,.3],[8.6,.4],[12.6,.15],[16.6,.15],[20.4,.3]],righe=[R('arco',0,4.2,2.4),R('r2',5.9,1.8,2),R('r',9.4,2.1,1.2,bal=1,cap='-'*n),R('r',13.4,2,1.2,cap='-'*n),R('r',17.3,2,1.2),R('a',21.3,2.2,1.2)])
G('Casa di piazza Ponterosso 4','087',6573,8,**c1485(4));G('Casa di via Roma 9','087',6573,5,0,.45,**c1485(4))
def c1484(x,po): return dict(x=x,corn=.5,fasce=[[4.6,.2],[8.6,.6]],pil=[[.02,.21,.4,.6,.79,.98],0,8.5,.8],righe=[R('vetrina',1,3.3,2.2,x=no(5,*po)),*([R('portone',0,3.9,2,x=po)] if po else []),R('vetrina',5.3,2.8,2.2),R('r3',9.9,2.1,2.6),R('r3',13.6,2.1,2.6,x=[1,2,3]),R('r2',13.6,2.3,2.2,x=[0,4]),R('r3',17.2,2.2,2.6,x=[1,2,3]),R('r2',17.2,2.3,2.2,x=[0,4],bal=1),R('a3',21.3,2.2,2.6,x=[1,2,3]),R('a3',21.3,2.5,2.4,x=[0,4],bal=1)])
G('Palazzo di via Roma 7','087',6573,5,.45,1,**c1484([.115,.305,.5,.695,.885],[2]));G('Palazzo di via Mazzini 20','087',6573,6,**c1484([.115,.305,.5,.695,.885],[]))
G('Casa di piazza Ponterosso 5','087',6572,18,x=eq(5),corn=.5,fasce=[[4.1,.35]],righe=[R('arco',0,3.4,1.5,x=[0,2,4]),R('vetrina',0,2.8,1.3,x=[1,3]),R('r',5,2,1.1,x=[0,1,3,4],pers=1),R('r',4.8,2.3,1.1,x=[2],bal=1,cap='ttttt'),R('r',9,1.8,1.1,pers=1),R('r',12.6,1.6,1.05,pers=1)])
G('Casa di via Mazzini 22','087',6572,1,0,.5,x=eq(6),corn=.4,fasce=[[3.6,.3]],righe=[R('r',0,2.7,1.4,x=no(6,3)),R('portone',0,2.8,1.4,x=[3]),R('r',4.5,1.7,1,x=no(6,3),cap='------'),R('r',4.4,1.8,1,x=[3],bal=1),R('r',7.5,1.5,1,cap='------'),R('r',10.3,1.4,1,cap='------'),R('r',13.1,1.2,.95)])
G('Casa di via Mazzini 24','087',6572,1,.5,1,x=eq(5),corn=.4,fasce=[[3.6,.3],[9.7,.12],[12.6,.12]],righe=[R('r',0,2.7,1.4,x=[0,1,3,4]),R('portone',0,2.8,1.5,x=[2]),R('r',4.5,1.7,1.1,x=[0,1,3,4],cap='-----'),R('r',4.4,1.8,1.1,x=[2],bal=1,cap='ttttt'),R('r',7.5,1.5,1.1,cap='-----'),R('r',10.3,1.4,1.05,cap='-----'),R('r',13.1,1.2,1)])
G('Casa di via Genova 13','087',7132,6,x=eq(4),corn=.9,fasce=[[4.4,.3],[8,.3],[21.2,.25]],righe=[R('vetrina',0,3.6,2.2),R('r',5.2,1.8,1.1),R('r',9.1,1.9,1.15,bal=1),R('r',12.3,1.8,1.1,x=[1,2],cap='oooo'),R('r',12.1,2,1.1,x=[0,3],bal=1),R('r',15.4,1.8,1.1,x=[0,3]),R('r',15.2,2,1.1,x=[1,2],bal=1),R('r',18.5,1.6,1.1),R('r',22,1.5,1.1)])
G('Casa di via Genova 15','087',7131,9,.52,1,x=eq(6),rust=8,corn=.7,fasce=[[4.3,.3],[8,.35]],righe=[R('arco',0,3.4,1.4),R('r',5.2,1.8,1.1),R('r',9,2,1.1,bal=1,cap='tttttt'),R('r',12.4,1.8,1.1,cap='oooooo'),R('r',15.6,1.7,1.1,cap='------'),R('r',18.7,1.6,1.05)])
def c1492(n,b): return dict(x=eq(n),rust=8,corn=.7,fasce=[[4.3,.3],[8,.35]],pil=[[.02,.98],8.4,21.2,.6],righe=[R('arco',0,3.3,1.5),R('r',5.1,1.9,1.1,pers=1),R('r',9,2,1.1,x=no(n,*b),cap='o'*n,pers=1),*([R('r',8.8,2.2,1.1,x=b,cap='o'*n,bal=1)] if b else []),R('r',12.4,1.9,1.1,cap='t'*n,pers=1),R('r',15.7,1.7,1.1,cap='-'*n,pers=1),R('r',18.8,1.5,1.05,pers=1)])
G('Casa di via Genova 17','087',7131,9,0,.52,**c1492(5,[]));G('Casa di via San Spiridione 10','087',7131,8,.55,1,**c1492(6,[2]))
def c1491(n,b): return dict(x=eq(n),rust=8.6,corn=.8,fasce=[[4.6,.3],[8.6,.4],[12.6,.15],[16.2,.15]],pil=[[.02,.98],9,21,.7],righe=[R('arco',0,3.9,1.8),R('r',5.6,1.9,1.1,pers=1),R('r',9.6,2,1.1,x=no(n,*b),cap='-'*n,pers=1),*([R('r',9.4,2.2,1.1,x=b,bal=1,cap='t'*n),R('r',13.1,2.1,1.1,x=b,bal=1)] if b else []),R('r',13.3,1.9,1.1,x=no(n,*b),cap='t'*n),R('r',17.2,1.7,1.1)])
G('Casa di via Mazzini 26','087',7131,7,**c1491(7,[3]));G('Casa di via San Spiridione 8','087',7131,8,0,.55,**c1491(6,[]))
# facciata unica su più volumi: dal punto A al punto E, portata alla sporgenza massima dei volumi bs
def piano(nome,iso,A,E,bs,h=None,**k):
    A=np.array(A,float);E=np.array(E,float);D=np.hypot(*(E-A));t=(E-A)/D;nn=np.array([t[1],-t[0]]);s=np.concatenate([poly(b) for b in bs]);u=(s-A)@t;d=max(0,((s-A)@nn)[(u>-.5)&(u<D+.5)].max());assert d<6,(nome,d)
    print(nome,bs,'L',round(D,1),'sporge',round(d,1))
    L.append(dict(n=nome,a=[round(float(v),2) for v in A+nn*d],b=[round(float(v),2) for v in E+nn*d],z=round(min(B['z'][b] for b in bs)/10-10,1),h=h or min(B['h'][b] for b in bs)/10,foto='Comune di Trieste, schede PPCS, isolato '+iso,**k))
def rv(n): return list(range(n))
def md(n,k=1): c=n//2;return [c] if k==1 else [c-1,c,c+1]
# ---- 058, piazza Duca degli Abruzzi
def c1368(n,p): 
    al=no(n,*p);return dict(x=eq(n),rust=6.6,corn=1.1,fasce=[[2,.2],[6.6,.5],[12,.2],[17.2,.3]],righe=[R('r',.5,.9,1.2,x=al),R('r',2.8,2.6,1.4,x=al),R('r',8,2.6,1.3,cap=('ot'*n)[:n],bal=1),R('r',13.1,2.3,1.3,cap='-'*n),R('a',18.5,1.9,1.2)])
P=poly(6621);c=c1368(11,[4,5,6]);c['righe']+=[R('portone',0,5,2.2,x=[5]),R('arco',0,4.6,1.7,x=[4,6])];c.update(pil=[[.36,.45,.55,.64],0,6.5,.8],stat=[[.4,4,1.2],[.6,4,1.2]])
piano('Palazzo di piazza Duca degli Abruzzi 2','058',P[11],P[8],[6621],**c)
G('Palazzo di piazza Duca degli Abruzzi 2','058',6621,8,0,.51,**c1368(15,[]));G('Palazzo di piazza Duca degli Abruzzi 2','058',6621,10,.51,1,**c1368(15,[]))
def c1366(n,p): al=no(n,*p);return dict(x=eq(n),rust=6.6,corn=1,fasce=[[2,.2],[6.6,.4],[17.2,.2]],righe=[R('r',.5,.9,1.2,x=al),R('r',2.8,2.6,1.4,x=al),*([R('arco',0,5.2,2,x=p)] if p else []),R('r',8,2.4,1.3,cap=('to'*n)[:n]),R('r',13.1,2.2,1.3,cap='-'*n),R('a',18.5,1.8,1.1)])
G('Casa di via Machiavelli 6','058',6621,8,.51,.69,**c1366(6,[5]));G('Casa di via Torrebianca 5','058',6621,10,.31,.51,**c1366(7,[]))
def c1365(n,e): al=no(n,*e);return dict(x=eq(n),corn=1,fasce=[[4.8,.45],[8.7,.25],[17.6,.25]],pil=[[.012,round(1/n,3),round(1-1/n,3),.988],4.9,22.6,.7],righe=[R('vetrina',0,4.2,2),R('r',5.8,2,1.2,x=al),R('r2',5.6,2.4,2.2,x=e,bal=1),R('r',10,2.2,1.2,x=al,cap='-'*n),R('r3',9.8,2.6,2.4,x=e,bal=1),R('a',14,2.3,1.2,x=al),R('a',13.8,2.8,1.7,x=e,bal=1),R('r',19,1.9,1.2,x=al),R('r3',19,1.9,2.4,x=e)])
G('Casa di via Machiavelli 8','058',6621,8,.69,1,**c1365(9,[8]));G('Casa di via Trento 4','058',6621,9,**c1365(10,[0,9]));G('Casa di via Torrebianca 7','058',6621,10,0,.31,**c1365(9,[0]))
# ---- 062, via Rossini 2-6 e Palazzo Gopcevich
def c5202(x,s): al=no(len(x),s);ys=[7.4,10.8,14.2,17.6,21];return dict(x=x,corn=.8,rust=5.6,fasce=[[5.6,.9],[24.4,.7]],pil=[[round(x[s]-.07,3),round(x[s]+.07,3)],6.6,28,.7],righe=[R('vetrina',0,4.3,2.6,x=al),R('portone',0,4.6,2.4,x=[s]),*[R('r2',y,1.9,1.9,x=al) for y in ys],*[R('r3',y,2.9,3,x=[s]) for y in ys],R('r2',25.6,1.5,1.8)])
piano('Palazzo di piazza Duca degli Abruzzi 1','062',poly(6509)[9],poly(6462)[1],[6509,6461,6462],**c5202([.06,.165,.27,.375,.5,.625,.73,.835,.94],4))
G('Palazzo di piazza Duca degli Abruzzi 1','062',6462,1,**c5202([.1,.27,.44,.61,.84],4))
D=[2,10];si=no(13,*D)
G('Palazzo Gopcevich','062',6463,10,x=eq(13),rust=5.1,corn=1,mos=[[6,21.6]],fasce=[[5.1,.4],[9.6,.2],[13.6,.2],[17.6,.2]],righe=[R('a',1.2,2.4,1.1,x=no(13,2,6,10)),R('portone',0,3.8,1.9,x=[2,6,10]),R('a',6.3,2.3,1.2,x=no(13,2,5,6,7,10)),R('a',6.1,2.5,1.2,x=[5,6,7],bal=1),R('a2',6.1,2.6,2.3,x=D,bal=1),R('a',10.4,2.2,1.2,x=si,cap='-'*13),R('a2',10.2,2.4,2.3,x=D,bal=1,cap='oo'),R('a',14.4,2.1,1.2,x=si,cap='-'*13),R('a2',14.4,2.1,2.3,x=D,cap='oo'),R('a',18.3,2,1.1,x=si),R('a2',18.3,2,2.2,x=D)])
def c5805(x,d,t,s,ar,at): 
    n=len(x);ys=[5.9,9.9,13.8,17.8];o=dict(x=x,corn=.5,fasce=[[4.7,.35]],righe=[R('arco',0,3.6,1.8,x=ar),R('r',1.1,1.9,1.2,x=no(n,*ar))])
    for y in ys: o['righe']+=[R('r',y,2,1.1,x=s,cap='-'*n),R('r3',y-(.3 if y<6 else 0),2.3 if y<6 else 2,2.7,x=t,bal=int(y<6),cap='-'*n),*([R('r2',y,2,1.9,x=d,cap='-'*n)] if d else [])]
    return o
G('Casa di via Rossini 6','062',6463,11,**c5805([.05,.15,.28,.4,.49,.6,.77,.93],[0],[2,6],[1,3,4,5,7],[0,2,4,6],0))
G('Casa di via Machiavelli 5','062',6463,13,0,.47,**c5805([.07,.2,.33,.44,.53,.67,.8,.93],[0,7],[2,5],[1,3,4,6],[1,5,7],0))
G('Casa di via Trento 2','062',6463,12,**c5805(eq(10),[],[5],no(10,5),[1,5],0))
G('Casa di via Machiavelli 3','062',6463,13,.47,1,x=eq(14),rust=4.6,corn=.6,fasce=[[4.6,.3],[9.1,.2]],righe=[R('r',.7,2.4,1.1,x=no(14,3,7)),R('portone',0,3.4,2.6,x=[3]),R('portone',0,3.5,1.6,x=[7]),R('r',5.7,2.2,1.1,x=no(14,6,7,8),pers=1),R('r',5.5,2.4,1.1,x=[6,7,8],bal=1,pers=1),R('r',10.2,2.1,1.1,x=no(14,3,4,10,11),cap='-'*14,pers=1),R('r',10,2.3,1.1,x=[3,4,10,11],bal=1,cap='----',pers=1),R('r',14.3,2,1.1,cap='-'*14,pers=1),R('r',18.6,1.8,1.1,pers=1)])
# ---- 059, via Trento, via Roma
G('Casa di via Trento 5','059',6687,15,0,.5,x=[.1,.24,.42,.53,.64,.8,.93],corn=.5,fasce=[[3.7,.15]],righe=[R('arco',0,2.8,1.7,x=[1,3]),R('r',.8,1.7,1,x=[0,5,6]),R('r',4.4,1.8,1,x=[0,1,5,6],cap='-'*7),R('r',4.3,1.9,1,x=[2,3,4],bal=1,cap='---'),R('r',7.6,1.7,1,cap='-'*7),R('r',10.7,1.5,1)])
def c1428(n): return dict(x=eq(n),rust=3.6,corn=.5,fasce=[[3.6,.35],[7.2,.12],[10.3,.12]],pil=[[.015,.985],3.9,13.2,.6],righe=[R('r',.4,2.5,1.3),R('r',4.5,1.8,1,cap='-'*n,pers=1),R('r',7.7,1.7,1,cap='-'*n,pers=1),R('r',10.8,1.6,1,pers=1)])
G('Casa di via Trento 3','059',6687,15,.5,1,**c1428(5));G('Casa di via Machiavelli 10','059',6687,16,0,.29,**c1428(7))
G('Casa di via Torrebianca 9','059',6687,14,x=eq(8),corn=.5,fasce=[[3.7,.15]],righe=[R('arco',0,2.8,1.7,x=[5]),R('r',.8,1.7,1,x=no(8,5)),R('r',4.4,1.8,1,cap='-'*8),R('r',7.6,1.7,1,cap='-'*8),R('r',10.7,1.5,1)])
G('Casa di via Machiavelli 12','059',6687,16,.29,.39,x=[.18,.5,.82],corn=.5,rust=3.5,fasce=[[3.5,.3]],righe=[R('vetrina',0,2.7,1.5),R('r',4.3,1.8,1,cap='---'),R('r',7.5,1.7,1,cap='---'),R('r',10.7,1.6,1)])
G('Casa di via Machiavelli 14','059',6687,16,.39,.5,x=[.15,.38,.62,.85],corn=.4,fasce=[[3.6,.2]],righe=[R('vetrina',0,2.7,1.3),R('r',4.4,1.8,1,cap='----',pers=1),R('r',7.6,1.7,1,cap='----',pers=1),R('r',10.7,1.5,1,pers=1)])
def c1433(n,b): return dict(x=eq(n),rust=4.6,corn=.5,fasce=[[4.6,.25],[8.2,.15]],righe=[R('vetrina',0,3.3,1.4,x=[i for i in range(0,n,2) if i not in b]),R('r',.3,2.2,.9,x=[i for i in range(1,n,2) if i not in b]),*([R('arco',0,3.6,1.7,x=b)] if b else []),R('r',5.4,1.8,1),R('r',9.3,2.5,1.05,x=no(n,*b)),*([R('r',9.1,2.7,1.05,x=b,bal=1)] if b else [])])
G('Casa di via Roma 20','059',6687,0,**c1433(13,[6]));G('Casa di via Machiavelli 16','059',6687,16,.5,1,**c1433(14,[]));G('Casa di via Torrebianca 15','059',6687,1,**c1433(14,[]))
G('Casa di via Torrebianca 13','059',6688,8,0,.5,x=[.14,.38,.62,.86],corn=.5,fasce=[[4,.4]],righe=[R('r',0,3.2,1.3),R('r',4.9,1.9,1,cap='----'),R('r',7.9,1.9,1,cap='----'),R('r',10.9,1.9,1,cap='----'),R('r',13.9,1.8,1)])
G('Casa di via Torrebianca 11','059',6688,8,.5,1,x=[.2,.5,.8],corn=.5,rust=4.8,fasce=[[4.8,.35]],righe=[R('arco',0,3.6,1.8),R('r',5.9,2.2,1.1,cap='---'),R('r',9.9,2.1,1.1,cap='---'),R('r',13.7,1.9,1.1)])
# ---- 060, via Roma 13, via Filzi 4
def c1497(n,f,e,c=()):
    al=no(n,*e);return dict(x=eq(n),rust=9,corn=.9,fasce=[[1,.2],[4.9,.35],[9,.4],[13.9,.15]],righe=[R('arco',0,4.2,1.9,x=sorted(set(e)|set(c))),R('arco',.8,3.2,1.3,x=no(n,*e,*c)),R('r',5.9,2,1.2),R(f,10.2,2.2,1.15,x=[i for i in al if i not in c],cap=('to'*n)[:n]),R(f,10,2.4,1.2,x=sorted(set(e)|set(c)),bal=1,cap='o'*n),R('r',14.9,2,1.15,cap='-'*n)])
G('Casa di via Roma 13','060',6292,6,**c1497(11,'r',[0,10],[5]));G('Casa di via Machiavelli 18','060',6292,7,**c1497(4,'r',[0]));G('Casa di via Torrebianca 17','060',6292,5,**c1497(4,'r',[3]))
G('Casa di via Filzi 4','060',6295,23,**c1497(11,'a',[0,10],[5]));G('Casa di via Machiavelli 24','060',6295,22,**c1497(4,'a',[3]));G('Casa di via Torrebianca 23','060',6295,24,0,.41,**c1497(4,'a',[0]))
G('Casa di via Machiavelli 20','060',6291,1,x=eq(8),rust=8.8,corn=.6,fasce=[[4.7,.45],[8.8,.2]],righe=[R('vetrina',0,4.1,2),R('r',5.9,2,1.1),R('r',9.8,2.1,1.1,x=[0,1,2,6,7],cap='-'*5),R('r',9.6,2.3,1.1,x=[3,4,5],bal=1,cap='---'),R('r',13.5,2,1.1,cap='-'*8),R('r',17.2,1.9,1.1),R('r',20.8,1.8,1.1)])
G('Casa di via Machiavelli 22','060',6294,3,x=eq(7),rust=4.2,corn=.5,fasce=[[4.2,.25]],righe=[R('arco',0,3.1,1.4,x=[1,3]),R('r',.5,2.2,1.2,x=[0,2,6]),R('vetrina',0,2.9,2.4,x=[5]),R('r',5.1,2.2,1.1,x=no(7,3),cap='t'*7,pers=1),R('r',4.9,2.4,1.1,x=[3],bal=1,cap='t',pers=1),R('r',9.2,2,1.1,cap='-'*7,pers=1),R('r',13.1,1.7,1.1,pers=1)])
G('Casa di via Torrebianca 21','060',6295,24,.41,1,x=eq(7),corn=.5,fasce=[[4.4,.25],[8,.12]],righe=[R('arco',0,3.4,2.2,x=[1,5]),R('arco',0,3.6,1.7,x=[3]),R('r',.8,2,1,x=[0,2,4,6]),R('r',5.3,1.9,1.05,x=no(7,3),cap='-'*7,pers=1),R('r',5.1,2.1,1.05,x=[3],bal=1,cap='-'),R('r',9,1.8,1.05,cap='-'*7,pers=1),R('r',12.6,1.7,1.05,cap='-'*7,pers=1),R('r',16.2,1.6,1.05,pers=1)])
G('Casa di via Torrebianca 19','060',6293,20,x=eq(8),corn=.5,righe=[R('arco',0,3.2,2,x=[1,4]),R('r',.5,2.2,1.2,x=no(8,1,4)),R('r',5,1.9,1.1,x=no(8,4),cap='-'*8,pers=1),R('r',4.8,2.1,1.1,x=[4],bal=1,cap='-'),R('r',8.9,1.8,1.1,cap='-'*8,pers=1),R('r',12.8,1.7,1.1,pers=1)])
# ---- 061, via XXX Ottobre 4
lg=[3,4,5,6,7];xl=[.07,.18,.28,.385,.445,.5,.555,.615,.72,.82,.93]
G('Casa di via XXX Ottobre 4','061',6354,0,x=xl,corn=.7,fasce=[[5.6,.4]],baluc=None,pil=[[.355,.415,.4725,.5275,.585,.645],6.7,16.2,.75],righe=[R('r',.1,3,1.3,x=[0,2,8,10]),R('portone',0,3.6,1.6,x=[1,9]),R('arco',0,4.3,1.6,x=lg),R('r',7,2.4,1.3,x=no(11,*lg),cap='-'*11),R('r',7,2.4,1.2,x=lg,cap='t'*5,bal=1),R('r',12.6,1.9,1.2)])
def c1560(n,p): return dict(x=eq(n),corn=.6,fasce=[[5.6,.35]],righe=[R('r',.4,2.8,1.4,x=no(n,p)),R('arco',0,4.2,1.8,x=[p]),R('r',7,2.4,1.3,cap='-'*n),R('r',12.6,1.9,1.2)])
G('Casa di via Torrebianca 31','061',6354,1,**c1560(7,4));G('Casa di via Machiavelli 30','061',6354,15,.66,1,**c1560(7,3))
G('Casa di via Torrebianca 29','061',6355,9,0,.5,x=eq(5),corn=.5,fasce=[[4.9,.35]],pil=[[.02,.2,.4,.6,.8,.98],0,3.4,.35],righe=[R('arco',0,4.4,1.9),R('r',6,2.2,1.1,cap='-----',pers=1),R('r',10.6,2.1,1.1,cap='-----'),R('r',15.2,2,1.1)])
G('Casa di via Torrebianca 27','061',6355,9,.5,1,x=eq(5),corn=.4,fasce=[[4.5,.25]],rust=4.5,righe=[R('arco',0,3.6,1.9,x=[0,2,4]),R('r',.6,2.3,1.1,x=[1,3]),R('r',5.5,2,1.1,cap='-----',pers=1),R('r',9.2,1.9,1.1,cap='-----'),R('r',12.9,1.8,1.1,cap='-----'),R('r',16.6,1.6,1.1)])
def c1555(n,b): 
    c=md(n);b3=md(n,3) if b else [];return dict(x=eq(n),rust=4.6,corn=.6,fasce=[[4.6,.4],[9.3,.12]],righe=[R('arco',.2,3.4,1.3),R('r',5.8,2.2,1.1,x=no(n,*b3),cap='-'*n,pers=1),*([R('r',5.6,2.4,1.1,x=b3,cap='---',bal=1,pers=1)] if b else []),R('r',10.1,2.1,1.1,x=no(n,*c) if b else rv(n),cap='t'*n,pers=1),*([R('r',9.9,2.3,1.1,x=c,cap='t',bal=1)] if b else []),R('r',14.4,1.8,1.1,pers=1)])
G('Casa di via Torrebianca 25','061',6354,13,**c1555(9,1));G('Casa di via Filzi 7','061',6354,14,0,.6,**c1555(7,0))
G('Casa di via Filzi 5','061',6354,14,.6,1,x=eq(5),corn=.5,fasce=[[4.3,.25]],rust=8.3,righe=[R('vetrina',0,3.4,1.6),R('r',5.2,2.1,1.1,x=[0,1,2],cap='---'),R('r',5,2.3,1.1,x=[3,4],bal=1),R('r',9.2,2,1.1,cap='-----',pers=1),R('r',13.4,1.8,1.1,pers=1)])
G('Casa di via Machiavelli 28','061',6354,15,.27,.66,x=eq(9),corn=.5,fasce=[[4.4,.25],[8,.15]],righe=[R('arco',0,3.5,1.8,x=[1,4]),R('r',.3,2.6,1.3,x=no(9,1,4)),R('r',5.2,1.9,1.1,pers=1),R('r',8.8,1.9,1.1,x=no(9,4),cap='-'*9,pers=1),R('r',8.6,2.1,1.1,x=[4],bal=1,cap='o'),R('r',12.2,1.6,1.05,cap='-'*9,pers=1),R('r',15.2,1.2,1.05)])
# ---- 084, piazza Sant'Antonio Nuovo 6-7, via Genova 12-14
def c1569(n): return dict(x=eq(n),rust=6,corn=1.2,fasce=[[1,.2],[6,.6],[11.1,.15],[15.7,.15]],righe=[R('arco',0,5.2,2.2),R('r',7.4,2.2,1.25,cap='t'*n),R('r',12,2.2,1.25,cap='o'*n),R('r',16.7,2,1.2,cap='-'*n)])
G("Palazzo di piazza Sant'Antonio Nuovo 6",'084',7190,5,**c1569(9));G('Palazzo di via Dante 14','084',7190,4,**c1569(10));G('Palazzo di via Genova 14','084',7190,3,**c1569(9))
G("Casa di piazza Sant'Antonio Nuovo 7",'084',7191,8,x=eq(5),corn=.5,fasce=[[4.6,.12],[9.2,.12]],righe=[R('arco',0,3.4,1.6),R('a',5.6,2.6,1.1,cap='ttttt'),R('r',10.2,1.8,1.05)])
G('Casa di via Genova 12','084',7189,7,x=[.18,.5,.82],corn=.5,fasce=[[5,.15]],righe=[R('vetrina',0,3.6,2),R('a',7,3,1.3,cap='.t.'),R('r',13.2,1.9,1.1)])
# ---- 085, riva Tre Novembre 11, Cassa di Risparmio
ce=[4,5,6,7]
def c1357(n,c,an): al=no(n,*c,*an);w=eq(n);return dict(x=w,rust=5.9,corn=1.1,fasce=[[5.9,.35],[10.1,.35],[19,.2]],pil=[([round((w[c[0]]+w[c[0]-1])/2,3),round((w[c[-1]]+w[c[-1]+1])/2,3)] if c else [])+[.012,.988],10.6,19,.7],righe=[R('vetrina',0,2.9,1.4,x=[i for i in range(n) if i%2==0]),R('arco',0,4.8,2.3,x=[i for i in range(n) if i%2]),R('r2',7,2,1.3,cap='-'*n),R('r2',11.4,2.3,1.3,x=al,cap='-'*n),*([R('r2',11.2,2.5,1.3,x=sorted([*c,*an]),bal=1,cap='-'*n)] if c or an else []),R('r2',15.7,2,1.3,cap='-'*n),R('r2',20.3,1.7,1.3)])
G('Palazzo di riva Tre Novembre 11','085',6450,13,**c1357(12,ce,[0,11]));G('Palazzo di via Mazzini 2','085',6450,14,**c1357(8,[],[0]));G('Palazzo di via Genova 1','085',6450,12,**c1357(14,[],[13]))
G('Casa di via Mazzini 4','085',6451,10,0,.63,x=eq(10),rust=4.6,corn=.6,fasce=[[4.6,.35],[12.9,.2]],pil=[[.39,.5,.6,.71],9,17,.4],righe=[R('r',.5,2.9,1.4,x=no(10,2,5)),R('arco',0,3.7,1.8,x=[2,5]),R('r',5.8,2.2,1.1,x=[0,1,2,3,7,8,9],cap='t'*7),R('r',5.6,2.4,1.1,x=[4,5,6],bal=1,cap='ttt'),R('r',9.9,2,1.1),R('r',14.2,1.7,1.1)])
pl=[.02,.2,.36,.51,.66,.81,.98]
def c1351(e): return dict(x=eq(6),corn=.7,fasce=[[4.2,.2]],pil=[pl,4.5,17,.35],righe=[R('arco',0,3.6,1.9,x=[e,3]),R('r',.6,2.3,1.2,x=no(6,e,3)),R('r',5,2,1.1,x=no(6,3)),R('r',4.9,2.1,1.1,x=[3],bal=1),R('r',9.2,2,1.1,cap='------'),R('r',13.6,1.7,1.1)])
G('Casa di via Mazzini 6','085',6451,10,.63,1,**c1351(0));G('Casa di via Genova 7','085',6451,16,0,.55,**c1351(2))
G('Casa di via Genova 5','085',6451,16,.55,1,x=eq(5),corn=.5,fasce=[[4.5,.2],[12.9,.15]],righe=[R('r',.8,2.5,1.2,x=no(5,2)),R('arco',0,3.4,1.7,x=[2]),R('r',5.8,2.2,1.1,cap='-----'),R('r',9.9,2.1,1.1,cap='-----'),R('r',14.2,1.7,1.1)])
def c1352(n,b,p=()): w=eq(n);return dict(x=w,rust=10.3,corn=1.3,fasce=[[1.1,.25],[4.4,.3],[10.3,.8],[20.1,.3]],pil=[[.02]+[round((w[i]+w[i+1])/2,3) for i in range(n-1)]+[.98],11.3,20,.5],righe=[R('r',1.7,2,1.4,x=no(n,*p)),*([R('portone',0,4.1,2,x=list(p))] if p else []),R('a',5.5,3.8,1.7,bal=1),R('r',11.9,2.2,1.3,cap='t'*n),R('a',15.8,2.9,1.4,x=no(n,*b)),R('a',15.6,3.1,1.4,x=b,bal=1),R('r3',21.3,1.3,1.9)])
G('Palazzo della Cassa di Risparmio, via Mazzini 8','085',6566,1,**c1352(5,[1,3]));P=poly(6566);piano('Palazzo della Cassa di Risparmio','085',P[2],P[7],[6566],**c1352(9,[1,4,7],[4]));G('Palazzo della Cassa di Risparmio, via Genova 9','085',6566,7,**c1352(5,[1,3]))
# ---- 088, via Mazzini 28-32, via Genova 19-23
def c1575(n,e): return dict(x=eq(n),corn=.8,fasce=[[5.4,.5],[9.4,.4],[18,.2]],pil=[[.015,round(1/n,3),round(1-1/n,3),.985],9.9,18,.5],righe=[R('vetrina',0,4.8,2.2,x=no(n,*e)),R('arco',0,4.9,2.4,x=e),R('r',6.4,2,1.5),R('a',10.6,2.5,1.15,cap=('o-'*n)[:n],bal=1),R('r',14.8,2,1.1,cap='-'*n),R('r',19.2,1.9,1.1)])
G('Casa di via San Spiridione 7','088',7181,25,**c1575(11,[0,10]));G('Casa di via Mazzini 28','088',7181,26,**c1575(4,[0]));G('Casa di via Genova 19','088',7181,24,**c1575(5,[4]))
G('Casa di via Mazzini 30','088',6933,7,0,.55,x=eq(11),corn=.8,fasce=[[4.9,.6]],righe=[R('vetrina',0,4.3,2.5),R('r',6,1.9,1.1,cap='-'*11),R('r',9.6,2,1.1,x=no(11,4,5,6),cap='-'*11),R('r',9.4,2.2,1.1,x=[4,5,6],bal=1,cap='---'),R('r',13.2,1.9,1.1,x=no(11,2,8),cap='-'*11),R('r',13,2.1,1.1,x=[2,8],bal=1,cap='--'),R('r',16.7,1.7,1.05,cap='-'*11)])
def c1572(n,b): return dict(x=eq(n),corn=.8,fasce=[[4.6,.6],[12.6,.15]],pil=[[.015,.985],5.2,19.4,.6],righe=[R('vetrina',0,4,2),*([R('r',5.8,1.9,1.05,x=no(n,*b),cap='-'*n,pers=1),R('r',5.6,2.1,1.05,x=b,bal=1),R('r',9.5,1.9,1.05,x=no(n,*b),cap='-'*n,pers=1),R('r',9.3,2.1,1.05,x=b,bal=1)] if b else [R('r',5.8,1.9,1.05,cap='-'*n,pers=1),R('r',9.5,1.9,1.05,cap='-'*n,pers=1)]),R('r',13.3,1.8,1.05,cap='-'*n,pers=1),R('r',16.8,1.6,1.05,pers=1)])
G('Casa di via Mazzini 32','088',6933,7,.55,1,**c1572(9,[4]));G('Casa di via Dante 10','088',6933,8,**c1572(6,[]))
def c1571(n,c): b=md(n) if c else [];o=no(n,*b);return dict(x=eq(n),corn=.5,fasce=[[4.7,.3],[15,.12]],righe=[R('vetrina',0,3.4,2.2,x=o),*([R('arco',0,3.7,1.8,x=b)] if b else []),R('r',5.6,2,1.1,x=o,cap='-'*n),R('r',9.3,1.9,1.1,x=o,cap='-'*n),*([R('r',5.4,2.2,1.1,x=b,bal=1,cap='-'),R('r',9.1,2.1,1.1,x=b,bal=1,cap='t')] if b else []),R('r',12.6,1.7,1.05,cap='-'*n),R('r',16,1.6,1.05)])
G('Casa di via Dante 12','088',7182,10,**c1571(6,0));G('Casa di via Genova 23','088',7182,11,0,.5,**c1571(9,1))
G('Casa di via Genova 21','088',7182,11,.5,1,x=eq(10),rust=4.7,corn=.5,fasce=[[4.7,.3],[9.2,.12],[13.6,.12]],righe=[R('r',.2,3,1.4,x=no(10,4)),R('arco',0,3.7,1.8,x=[4]),R('r',6,2.1,1.1,x=[1,2,3,5,6,7,8],cap='-'*7),R('a',6,2.4,1.1,x=[0,9],cap='oo'),R('r',5.8,2.3,1.1,x=[4],bal=1,cap='-'),R('r',10.2,2,1.1,cap='-'*10),R('r',14.6,1.8,1.1)])
for r in L: r.get('baluc',1) is None and r.pop('baluc')
import rapide
RA=rapide.tutte(muro,B,np);L+=RA;print('facciate rapide',len(RA),'totale',len(L))
open(old.P+'facciate.js','w',encoding='utf-8',newline='').write('// facciate ridisegnate a mano dalle foto indicate (Wikimedia Commons e, dove indicato, schede del Comune di Trieste). Coordinate della mappa; y, h e w in metri, x in frazione della larghezza\nDATI.facciate=[\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=(',',':')) for q in L)+'\n];\n')
