
import rasterio,glob,os,numpy as np,warnings,sys
warnings.filterwarnings('ignore');n=e=0
for p in glob.glob(sys.argv[1]+'/*.jp2'):
    try:
        with rasterio.open(p) as s: A=s.read()
        A=A[:3] if len(A)>=3 else np.repeat(A[:1],3,0)
        with rasterio.open(p[:-3]+'jpg','w',driver='JPEG',width=A.shape[2],height=A.shape[1],count=3,dtype='uint8',photometric='YCBCR',quality=88) as d: d.write(A.astype('uint8'))
        n+=1
    except Exception as x:
        e+=1
        if e<3: print(x)
print(n,e)
