import json,base64,re
G=''  # si lancia dalla cartella con i dati scaricati
rd=lambda p:open(p,encoding='utf-8',newline='').read()
def wr(p,s): open(p,'w',encoding='utf-8',newline='').write(s)
# dati
b=open(G+'citta.bin','rb').read();n=3*600000;ps=[b[i:i+n] for i in range(0,len(b),n)]
wr('data/citta.js','DATI.citta=[\n'+',\n'.join(json.dumps(dict(formato='base64, vedi meta.js',parte=i,dati=base64.b64encode(p).decode())) for i,p in enumerate(ps))+'\n];\n')
m=rd('data/meta.js');k=m.index('=')+1;e=m.rstrip().rstrip(';');M=json.loads(e[k:]);M['H'].update(json.load(open(G+'h.json')));wr('data/meta.js',m[:k]+json.dumps(M,ensure_ascii=False,separators=(',',':'))+';\n')
a=rd('app.js')
def rep(o,n,c=1):
    global a
    assert a.count(o)==c,(a.count(o),o[:90]);a=a.replace(o,n)
rep("PESO={meta:2,citta:32,gradienti:43,suolo:5,centro:18}","PESO={meta:1,citta:31,gradienti:30,suolo:4,centro:14,quote:12,quote2:8}")
rep("const[mj,bn,fb,s1,s2]=await Promise.all([get('meta'),bin('citta'),bin('gradienti'),img('suolo'),img('centro')]);","const[mj,bn,fb,s1,s2,q1,q2]=await Promise.all([get('meta'),bin('citta'),bin('gradienti'),img('suolo'),img('centro'),img('quote'),img('quote2')]);")
rep("scene(s1,s2,phone);ui();","scene(s1,s2,q1,q2,phone);ui();")
rep("function scene(s1,s2,phone){","function scene(s1,s2,q1,q2,phone){")
rep("tg.computeVertexNormals();","{const up=new Int8Array(w*h*3);for(let i=1;i<up.length;i+=3)up[i]=127;tg.setAttribute('normal',new THREE.BufferAttribute(up,3,true))}")
rep(" T.gu={s1:{value:tex(s1)}",""" // rilievo LiDAR: pendenze calcolate una volta sola dalle quote (R*256+G, 5 cm), poi lette con le mipmap
 const rilievo=(im,cell)=>{const w=im.width,h=im.height,q=new THREE.Texture(im);q.flipY=false;q.generateMipmaps=false;q.minFilter=q.magFilter=THREE.NearestFilter;q.needsUpdate=true;
  const rt=new THREE.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});rt.texture.anisotropy=8;
  const m=new THREE.ShaderMaterial({uniforms:{q:{value:q}},depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D q;float z(ivec2 o){ivec2 p=clamp(ivec2(gl_FragCoord.xy)+o,ivec2(0),ivec2(${w-1},${h-1}));vec3 c=texelFetch(q,p,0).rgb;return (floor(c.r*255.+.5)*256.+floor(c.g*255.+.5))/20.;}
   void main(){float dx=z(ivec2(1,0))-z(ivec2(-1,0)),dy=z(ivec2(0,1))-z(ivec2(0,-1));vec3 n=normalize(vec3(-dx,-dy,${(2*cell).toFixed(1)}));float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=z(ivec2(i,j)*${Math.round(30/cell)});float o=(z(ivec2(0))-s/25.)/24.;gl_FragColor=vec4(n.xy*.5+.5,clamp(.5+o,0.,1.),1.);}`});
  const c=new THREE.Scene(),g2=new THREE.PlaneGeometry(2,2),me=new THREE.Mesh(g2,m);me.frustumCulled=false;c.add(me);T.r.setRenderTarget(rt);T.r.render(c,new THREE.Camera());T.r.setRenderTarget(null);g2.dispose();m.dispose();q.dispose();return rt.texture};
 T.gu={n1:{value:rilievo(q1,10)},n2:{value:rilievo(q2,5)},s1:{value:tex(s1)}""")
rep("s.fragmentShader=FG+'uniform sampler2D s1,s2,fV;uniform vec3 cL","s.fragmentShader=FG+'uniform sampler2D s1,s2,n1,n2,fV;uniform vec3 cL")
rep("q=mix(mix(cS,cO,ed),q,a.b);diffuseColor.rgb=q;`)};","""q*=mix(.8,1.12,ril.b);q=mix(mix(cS,cO,ed),q,a.b);diffuseColor.rgb=q;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 g=ril.rg*2.-1.;normal=normalize((viewMatrix*vec4(g.x*1.25,sqrt(max(1.-dot(g,g),.04)),-g.y*1.25,0.)).xyz);}`)};""")
rep("if(a.r<.5)discard;\n","if(a.r<.5)discard;vec3 ril=texture2D(n1,vP/E).rgb;{vec2 kb=smoothstep(0.,.03,k)*(1.-smoothstep(.97,1.,k));ril=mix(ril,texture2D(n2,k).rgb,kb.x*kb.y);}\n")
i=a.index("// Griglia locale adattata");j=a.index("const CARU=",i)
a=a[:i]+"// Da longitudine e latitudine alla griglia della mappa: UTM 33N (RDN2008) meno l'origine 396400, 5051000. Polinomio esatto al centimetro.\n"+a[j:]
rep("const ll=(lon,lat)=>[(lon-LON0)*SX,(lat-LAT0)*SY],","const ll=(lon,lat)=>{const u=lon-13.78,v=lat-45.67;return[8572.717+77890.933*u+1692.474*v-1387.794*u*v+.32*u*u+14.509*v*v,7107.049-1186.574*u+111099.859*v+.912*u*v+486.44*u*u+9.327*v*v]},")
rep("nt:'Il rilievo è del 2003: gli edifici più recenti non compaiono.'","nt:'La media di zona è del 2003. I singoli edifici sono aggiornati al rilievo 2017-2020.'")
assert 'LON0' not in a
wr('app.js',a)
h=rd('index.html');o='edificato della Carta tecnica regionale numerica, 2ª edizione, volo 2003. <a href="https://www.dati.gov.it/iodl/2.0/">IODL 2.0</a>. Forme semplificate, esclusi i volumi sotto 12 m².</dd></div>'
assert h.count(o)==1
h=h.replace(o,'edificato della Carta tecnica regionale numerica, 2ª edizione, volo 2003, aggiornato da noi con il Database territoriale speditivo, rilievo 2017-2020: tolti gli edifici non più presenti, aggiunti i nuovi. <a href="https://www.dati.gov.it/iodl/2.0/">IODL 2.0</a>. Altezze alla gronda, tetti piani, forme semplificate, esclusi i volumi sotto 12 m².</dd></div>\n<div><dt>Terreno</dt><dd>Protezione Civile FVG, modello digitale del terreno a 1 m, rilievo LiDAR del 2009, via Regione Friuli Venezia Giulia. <a href="https://www.dati.gov.it/iodl/2.0/">IODL 2.0</a>. Quote medie su 5 e 10 m. Fuori dal confine italiano, Copernicus.</dd></div>')
wr('index.html',h)
