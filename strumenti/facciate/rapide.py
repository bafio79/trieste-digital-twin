# facciate descritte in breve: isolati.txt + muri.json (numero del muro sulla tavola -> edificio, muro)
#   =049                                  isolato (=160:158 quando la scheda 158 sta sul blocco 160 di muri.json)
#   4,0,.5|via Valdirivo 13|14|a r-*6 ro r|R C      muro[,da,a]|indirizzo|finestre per piano|piani dal basso|opzioni
# piano terra: a arco, r finestra, v vetrina, s finestrella, p portico; due lettere si alternano; !3 portale alla posizione 3
# altri piani: r rettangolare, A ad arco, 2 bifora, 3 trifora, m ammezzato; poi cornice - t o x(alternata), p persiane, b balconi a tutte, *1,2 balconi, +0,5:3 altro tipo a quelle posizioni
# opzioni: R bugnato al piano terra, R2 fino al primo piano, l lesene agli angoli, L lesene tra le finestre, C cornicione, B balaustra, g4.5 altezza del piano terra
import re,json,os
Q=os.path.dirname(os.path.abspath(__file__))
def eq(n):
    m=.5/n;return [round(m+(1-2*m)*i/(n-1),3) for i in range(n)] if n>1 else [.5]
def piani(h,W,n,righe,op):
    T=righe.split();x=eq(n);bay=W/n;big='C' in op;corn=.9 if big else .5;gm=[o for o in op if re.match(r'g[\d.]+$',o)]
    pesi=[.72 if t[0]=='m' else 1 for t in T[1:]];s=sum(pesi) or 1
    g=float(gm[0][1:]) if gm else min(5.2,max(3,(h-corn)/(s+1.3)*1.3)) if len(T)>1 else h-corn
    f=(h-corn-g)/s;F=[];y=g;por=[];k=T[0]
    if '!' in k: k,p=k.split('!');por=[int(v) for v in p.split(',')]
    ws=lambda w,m=.62:round(min(w,bay*m),2)
    def G(c,idx):
        if not idx: return
        if c=='a': F.append(dict(t='arco',y=0,h=round(g*.76,2),w=ws(2),x=idx))
        elif c=='p': F.append(dict(t='arco',y=0,h=round(g*.86,2),w=ws(3.2,.78),x=idx))
        elif c=='v': F.append(dict(t='vetrina',y=0,h=round(g*.72,2),w=ws(2.4,.7),x=idx))
        elif c=='s': F.append(dict(t='r',y=round(g*.4,2),h=round(g*.28,2),w=ws(1),x=idx))
        else: F.append(dict(t='r',y=round(g*.18,2),h=round(g*.48,2),w=ws(1.2),x=idx))
    al=[i for i in range(n) if i not in por]
    if len(k)==1: G(k,al)
    else:
        for j,c in enumerate(k): G(c,[i for i in al if i%len(k)==j])
    if por: F.append(dict(t='arco' if k[0] in 'ap' else 'portone',y=0,h=round(g*.8,2),w=ws(1.8,.7),x=por))
    fasce=[[round(g-.15,2),.3]];rust=g if 'R' in op else 0;y0=g
    for j,t in enumerate(T[1:]):
        fh=f*pesi[j];m=re.match(r'([rA23mv])((?:[-toxpb]|\*[\d,]+|\*b|\+[\d,]+:[rA23])*)$',t);assert m,(t,righe)
        ty,sg=m.groups();ty='3' if ty=='v' else ty;ba=re.search(r'\*([\d,]+)',sg);ba=ba and ba[1];u=re.search(r'\+([\d,]+):([rA23])',sg);alt,ta=u.groups() if u else (None,None)
        sg=re.sub(r'\*[\d,]+|\+[\d,]+:.','',sg);cap=re.search('[-tox]',sg);cap=cap[0] if cap else '';pe='p' in sg;bb='b' in sg;wh=min(2.5,fh*(.55 if j==len(T)-2 and j else .6));
        if ty=='m': wh=min(1.5,fh*.55)
        yy=y+(fh-wh)*.5;ba=set(map(int,ba.split(','))) if ba else set();alt=set(map(int,alt.split(','))) if alt else set()
        if bb: ba=set(range(n))
        assert all(i<n for i in ba|alt),righe
        for special in(False,True):
            for bal in(False,True):
                idx=[i for i in range(n) if (i in alt)==special and (i in ba)==bal]
                if not idx: continue
                q=ta if special else ty;r=dict(t={'r':'r','A':'a','2':'r2','3':'r3','m':'r'}[q],y=round(yy-(.2 if bal else 0),2),h=round(wh+(.2 if bal else 0),2),w=ws({'2':1.9,'3':2.7}.get(q,1.1),.75 if q in '23' else .55),x=idx)
                if cap: r['cap']=''.join(('to'[i%2] if cap=='x' else cap) for i in idx)
                if pe and bay>2.2 and q in 'rA': r['pers']=1
                if bal: r['bal']=1
                F.append(r)
        y+=fh
        if j==0 and 'R2' in op: rust=y
        if j==0: fasce.append([round(y-.1,2),.35 if 'R2' in op else .13]);y0=y if 'R2' in op else g
    d=dict(x=x,corn=corn,fasce=fasce,righe=F)
    if rust: d['rust']=round(rust-.15,2)
    if 'L' in op: d['pil']=[[.012]+[round(i/n,3) for i in range(1,n)]+[.988],round(y0+.25,2),round(h-corn-.1,2),.45]
    elif 'l' in op: d['pil']=[[.018,.982],round(y0+.25,2),round(h-corn-.1,2),.6]
    if 'B' in op: d['balu']=.8
    return d
def tutte(muro,B,np):
    MU=json.load(open(os.path.join(Q,'muri.json')));L=[];iso=None
    for nr,l in enumerate(open(os.path.join(Q,'isolati.txt'),encoding='utf-8'),1):
        l=l.strip()
        if not l or l[0]=='#': continue
        if l[0]=='=': iso,_,sch=l[1:].strip().partition(':');sch=sch or iso;continue
        c=[v.strip() for v in l.split('|')];w=c[0].split(',')
        try:
            i,v=MU[iso][int(w[0])];a,b=muro(i,v);p,q=(float(w[1]),float(w[2])) if len(w)>1 else (0,1);A=a+(b-a)*p;E=a+(b-a)*q;W=float(np.hypot(*(E-A)));h=float(B['h'][i])/10
            no=c[1] if c[1][0].isupper() else 'Casa di '+c[1]
            L.append(dict(n=no,a=[round(float(t),2) for t in A],b=[round(float(t),2) for t in E],z=round(float(B['z'][i])/10-10,1),h=h,e=int(i),foto='Comune di Trieste, schede PPCS, isolato '+sch,**piani(h,W,int(c[2]),c[3],c[4].split() if len(c)>4 else [])))
        except Exception as e: print('RIGA',nr,iso,l[:70],repr(e)[:120])
    return L
