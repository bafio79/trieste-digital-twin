import json,sys,numpy as np,rasterio,warnings,re
warnings.filterwarnings('ignore')
iso=sys.argv[1];J=[o for o in json.load(open('foto.json',encoding='utf-8')) if o['iso']==iso and o['n']]
ps=sorted({o['p'] for o in J});print(ps)
def im(o):
    with rasterio.open('img/'+o['n'].replace('.jp2','.jpg')) as s: A=s.read()
    return (A if len(A)==3 else np.repeat(A[:1],3,0)).transpose(1,2,0)
R=[];row=[];w=0;k=0
for o in J:
    if 'schema' in o['cap'] or 'individ' in o['cap'] : continue
    if not o['cap'] or o['W']<250 or re.match(r'1[789]\d\d|particolare|scala|atrio|ingresso|cavedio|corte|interno|lo sc|il sal|vano',o['cap'],re.I): continue
    A=im(o);H=470;s=H/A.shape[0];A=A[(np.arange(H)/s).astype(int)][:,(np.arange(int(A.shape[1]*s))/s).astype(int)]
    if w+A.shape[1]>1900: R.append(row);row=[];w=0
    row.append(A);w+=A.shape[1]+8;print(len(R)+1,len(row),o['p'],o['n'],o['W'],o['H'],o['cap'])
R.append(row)
for q in range(0,len(R),3):
    T=np.full((478*len(R[q:q+3]),1910,3),255,'uint8')
    for i,r in enumerate(R[q:q+3]):
        x=0
        for A in r: T[i*478:i*478+470,x:x+A.shape[1]]=A[:,:1910-x];x+=A.shape[1]+8
    with rasterio.open(f'foglio_{iso}_{q//3+1}.jpg','w',driver='JPEG',width=1910,height=T.shape[0],count=3,dtype='uint8',photometric='YCBCR',quality=90) as d: d.write(T.transpose(2,0,1))
