# legge i dati della mappa (data/*.js)
import re,json,base64,os,numpy as np
P=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data','')
def blob(n):
    s=open(P+n+'.js',encoding='utf-8').read(); return b''.join(base64.b64decode(x) for x in re.findall(r'"dati"\s*:\s*"([^"]+)"',s) or re.findall(r'dati:"([^"]+)"',s))
def meta():
    s=open(P+'meta.js',encoding='utf-8').read(); return json.loads(s[s.index('=')+1:].rstrip().rstrip(';'))
def load():
    M=meta();b=blob('citta');H=M['H'];return M,{k:np.frombuffer(b,t,n,o) for k,(o,n,t) in H['off'].items()}
