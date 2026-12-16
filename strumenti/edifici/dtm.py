import zipfile,glob,numpy as np,io
X0,Y0=395600,5050700; W,H=19200,16800   # copre la mappa con margine
g=np.full((H,W),np.nan,np.float32)
for f in sorted(glob.glob('dtm/*.zip')):
    z=zipfile.ZipFile(f)
    for i in z.infolist():
        if not i.filename.endswith('.asc'): continue
        b=z.read(i);h={};L=b.split(b'\n',6)
        for l in L[:6]: k,v=l.split(); h[k.decode().lower()]=float(v)
        a=np.array(L[6].split(),np.float32).reshape(int(h['nrows']),int(h['ncols'])); nd=h['nodata_value']; a[a==nd]=np.nan
        assert abs(h['cellsize']-1)<1e-6,h
        xl=h.get('xllcorner',h.get('xllcenter',0)-.5);yl=h.get('yllcorner',h.get('yllcenter',0)-.5)
        c=round(xl-X0); r=round(H-(yl-Y0)-a.shape[0]); r0,c0=max(0,-r),max(0,-c); r1=min(a.shape[0],H-r);c1=min(a.shape[1],W-c)
        if r1<=r0 or c1<=c0: continue
        s=g[r+r0:r+r1,c+c0:c+c1];q=a[r0:r1,c0:c1];m=~np.isnan(q);s[m]=q[m]
    print(f[-27:-19],h['nodata_value'],round(xl,2),round(yl,2),flush=True)
np.save('dtm.npy',g);print('copertura',np.isfinite(g).mean(),np.nanmin(g),np.nanmax(g),np.nanpercentile(g,[1,50,99]))
