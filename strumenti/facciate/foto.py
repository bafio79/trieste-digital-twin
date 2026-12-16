import re,zlib,json,glob,html,os,sys,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pdf import PDF
out=[];fl=collections.Counter()
for q,p in enumerate(sorted(glob.glob('pdf/*.pdf'))):
    P=PDF(p);x=open(os.path.basename(p)[:-4]+'.grid',encoding='cp1252',errors='replace').read().split('\f');L=open(os.path.basename(p)[:-4]+'.txt',encoding='cp1252',errors='replace').read().split('\f')
    for i,n in enumerate(P.pages()):
        T=[]
        K={}
        for l in L[i].split('\n'):
            for m in re.split(r' {2,}',l.strip()): K.setdefault(m.replace(' ',''),m)
        for r,l in enumerate(x[i].split('\n')):
            for m in re.finditer(r'\S+(?: {1,3}\S+)*',l): T.append([m.start()*3,r*6,m.end()*3,r*6+6,(lambda c:K.get(c,c))(m[0].replace(' ',''))])
        m=re.search(r'ISOLATO\s*(\d{3})\b',L[i]);iso=m[1] if m else None
        d=P.d(n);mb=list(map(float,re.search(rb'/MediaBox ?\[([^\]]*)\]',d)[1].split()))
        xo=re.search(rb'/XObject ?<<(.*?)>>',d,re.S);xo=dict(re.findall(rb'/(\w+) (\d+) 0 R',xo[1])) if xo else {}
        cs=re.search(rb'/Contents ?(\[[^\]]*\]|\d+ \d+ R)',d);s=b''
        for c in [z for y in (re.findall(rb'(\d+) \d+ R',cs[1]) if cs else []) for z in ([y] if int(y) in P.o else re.findall(rb'(\d+) \d+ R',P.d(int(y))))]:
            h,r=P.raw(int(c));s+=b'\n'+(zlib.decompressobj().decompress(r) if b'Flate' in h else r)
        st=[];M=(1,0,0,1,0,0)
        for m in re.finditer(rb'(?<![\w/])(q|Q)(?!\w)|((?:[-\d.]+\s+){6})cm|/(\w+)\s+Do',s):
            if m[1]==b'q': st.append(M)
            elif m[1]: M=st.pop() if st else (1,0,0,1,0,0)
            elif m[2]:
                a,b,c,e,f,g=map(float,m[2].split());A,B,C,D,E,F=M;M=(a*A+b*C,a*B+b*D,c*A+e*C,c*B+e*D,f*A+g*C+E,f*B+g*D+F)
            elif m[3] in xo:
                k=int(xo[m[3]])
                if k not in P.o: continue
                h,r=P.raw(k)
                if b'/Image' not in h: continue
                W=int(re.search(rb'/Width (\d+)',h)[1]);H=int(re.search(rb'/Height (\d+)',h)[1]);ft=re.search(rb'/Filter ?\[?/(\w+)',h);ft=ft[1].decode() if ft else '-';fl[ft]+=1
                X=M[4]-mb[0];Y=mb[3]-M[5];w,hh=M[0],M[3]
                cap=[t for t in T if X-12<t[0]<X+w-5 and -8<t[1]-Y<32];cap=' '.join(t[4] for t in sorted(cap,key=lambda t:t[1]))
                nm=''
                if ft=='DCTDecode': nm=f'{q}_{i+1:03d}_{k}.jpg';open('img/'+nm,'wb').write(r)
                if ft=='JPXDecode': nm=f'{q}_{i+1:03d}_{k}.jp2';open('img/'+nm,'wb').write(r)
                out.append(dict(f=q,p=i+1,iso=iso,n=nm,W=W,H=H,w=round(w),h=round(hh),cap=cap,ft=ft))
json.dump(out,open('foto.json','w',encoding='utf-8'),ensure_ascii=False)
print(fl,len(out));J=[o for o in out if o['n'] and o['cap']];print('con didascalia',len(J),'px',collections.Counter((o['W']//200*200) for o in J).most_common(8))
for o in J[:14]: print(o)
print(len({o['iso'] for o in out}))
