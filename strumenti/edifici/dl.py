import sys,json,urllib.request,urllib.parse,time,os
from pyproj import Transformer
t=Transformer.from_crs(4326,6708,always_xy=True)
x0,y0=t.transform(13.66769,45.606633); print('origine stimata',x0,y0)
pts=[t.transform(a,b) for a in(13.6677,13.9021) for b in(45.6066,45.7468)]; print(pts)
bx=(y0-600,x0-600,y0+15750+600,x0+17800+600)
G='https://serviziogc.regione.fvg.it/geoserver/EDIFICI/ows?'
out=[];i=0
while True:
    q=dict(service='WFS',version='2.0.0',request='GetFeature',typeNames='EDIFICI:DBS_EDIFICATO',outputFormat='application/json',count=5000,startIndex=i,sortBy='ID1',srsName='urn:ogc:def:crs:EPSG::6708',bbox=','.join(map(str,bx))+',urn:ogc:def:crs:EPSG::6708')
    for k in range(4):
        try: j=json.load(urllib.request.urlopen(G+urllib.parse.urlencode(q),timeout=180)); break
        except Exception as e: print('riprovo',i,e); time.sleep(4)
    else: raise SystemExit('fallito')
    F=j['features']; out+=F; print(i,len(F),j.get('numberMatched'),flush=True)
    if len(F)<5000: break
    i+=5000
ids={f['properties']['ID1'] for f in out}; print('unici',len(ids),'totali',len(out))
json.dump(out,open('dbs.json','w')); print(os.path.getsize('dbs.json')/1e6,'MB')
