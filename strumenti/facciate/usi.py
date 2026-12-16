# dalla cartella del progetto: python strumenti/facciate/usi.py <cartella con fus.pkl ed ep.npy di edifici/>
# chiese e industrie: i bit 64/128 di ep.npy, riportati agli edifici della mappa per posizione -> strumenti/facciate/usi.json
import sys,pickle,json,numpy as np,shapely,re
sys.path.insert(0,'strumenti');src=open('strumenti/facciate/genera.py',encoding='utf-8').read()
g={'__file__':'strumenti/facciate/genera.py'};exec(src[:src.index('# isolato: volumi')],g)
G0=sys.argv[1];F=pickle.load(open(G0+'/fus.pkl','rb'));e=np.load(G0+'/ep.npy')
R={}
for nome,bit in(('chiese',64),('industrie',128)):
    P=[shapely.transform(shapely.make_valid(F[i][0]),lambda c:c-[396400,5051000]) for i in np.flatnonzero(e&bit)]
    a,b=g['tr'].query(P,predicate='intersects');R[nome]=sorted({int(j) for i,j in zip(a,b) if shapely.intersection(P[i],g['G'][j]).area>.7*g['area'][j]});print(nome,len(P),len(R[nome]))
json.dump(R,open('strumenti/facciate/usi.json','w'),separators=(',',':'))
