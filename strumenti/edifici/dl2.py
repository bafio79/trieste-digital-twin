import sys,json,urllib.request,urllib.parse,time
L=sys.argv[1];E,N=396400,5051000;bx=(N-300,E-300,N+15750+300,E+17800+300)
G='https://serviziogc.regione.fvg.it/geoserver/EDIFICI/ows?';u=G+urllib.parse.urlencode(dict(service='WFS',version='2.0.0',request='DescribeFeatureType',typeNames=L,outputFormat='application/json'))
P=json.load(urllib.request.urlopen(u,timeout=90))['featureTypes'][0]['properties'];print([(p['name'],p['localType']) for p in P]);key=[p['name'] for p in P if p['localType']!='Geometry' and 'olygon' not in p['localType']]
key=next((k for k in key if k.upper() in('ID1','IC_ID','OBJECTID','ID','FID')),key[0]);print('ordino per',key)
out=[];i=0
while True:
    q=dict(service='WFS',version='2.0.0',request='GetFeature',typeNames=L,outputFormat='application/json',count=5000,startIndex=i,sortBy=key,srsName='urn:ogc:def:crs:EPSG::6708',bbox=','.join(map(str,bx))+',urn:ogc:def:crs:EPSG::6708')
    for k in range(4):
        try: j=json.load(urllib.request.urlopen(G+urllib.parse.urlencode(q),timeout=180)); break
        except Exception as e: print('riprovo',i,e);time.sleep(4)
    else: raise SystemExit('fallito')
    F=j['features'];out+=F;print(i,len(F),j.get('numberMatched'),flush=True)
    if len(F)<5000: break
    i+=5000
print('unici',len({f['id'] for f in out}),len(out));json.dump(out,open('ctrn.json','w'));[print(f['properties'],str(f['geometry'])[:150]) for f in out[:3]]
