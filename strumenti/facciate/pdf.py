import re,zlib,sys
class PDF:
    def __init__(s,p):
        s.b=b=open(p,'rb').read();s.o={}
        for m in re.finditer(rb'(?<!\d)(\d+) (\d+) obj\b',b): s.o[int(m[1])]=m.end()
        s.c={}
        for n in list(s.o):
            h=b[s.o[n]:s.o[n]+400]
            if b'/ObjStm' in h.split(b'stream')[0]:
                d,st=s.raw(n);t=zlib.decompressobj().decompress(st);N=int(re.search(rb'/N (\d+)',d)[1]);F=int(re.search(rb'/First (\d+)',d)[1]);q=list(map(int,t[:F].split()[:2*N]))
                for i in range(N):
                    a=q[2*i+1];e=q[2*i+3] if i<N-1 else len(t)-F;s.c.setdefault(q[2*i],t[F+a:F+e])
    def raw(s,n):
        a=s.o[n];b=s.b;e=b.find(b'endobj',a);st=b.find(b'stream',a)
        if st<0 or st>e: return b[a:e],None
        d=b[a:st];i=st+6;i+=2 if b[i:i+2]==b'\r\n' else 1
        L=re.search(rb'/Length (\d+)( \d+ R)?',d);l=int(L[1])
        if L[2]: l=int(re.search(rb'\d+',s.d(l))[0])
        return d,b[i:i+l]
    def d(s,n): return s.c[n] if n in s.c else s.raw(n)[0]
    def pages(s):
        for k in list(s.o)+list(s.c):
            t=s.d(k)
            if re.search(rb'/Type ?/Catalog',t): r=int(re.search(rb'/Pages (\d+)',t)[1])
        out=[]
        def w(n):
            t=s.d(n);m=re.search(rb'/Kids ?\[([^\]]*)\]',t)
            if m:
                for x in re.findall(rb'(\d+) \d+ R',m[1]): w(int(x))
            else: out.append(n)
        w(r);return out
if __name__=='__main__':
    P=PDF(sys.argv[1]);pg=P.pages();print(len(P.o),len(P.c),len(pg));print(P.d(pg[4])[:900])
