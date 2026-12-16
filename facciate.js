'use strict';
// Disegna una facciata schematica a partire dalla sua descrizione (data/facciate.js).
// Restituisce una tela: la base è il suolo, sopra la gronda restano trasparenti i fondi di fastigi e statue.
const SOPRA=7; // metri disponibili sopra la gronda
function disegnaFacciata(f,k){
 const L=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]),b0=f.base||0,H=f.h-b0,c=document.createElement('canvas');c.width=Math.round(L*k);c.height=Math.round((H+SOPRA)*k);
 const g=c.getContext('2d'),INK='#4a5058',MUR='#d9dce0',PIE='#eceef0',VET='#646c76',OMB='rgba(40,46,54,.22)',Y=y=>(H+SOPRA-(y-b0))*k,X=x=>x*L*k;
 g.lineJoin='round';const lw=Math.max(1,k*.055);g.lineWidth=lw;g.strokeStyle=INK;
 const box=(x,y,w,h,col,st=1)=>{g.fillStyle=col;g.fillRect(x-w*k/2,Y(y+h),w*k,h*k);if(st){g.lineWidth=lw;g.strokeRect(x-w*k/2,Y(y+h),w*k,h*k)}};
 const arco=(x,y,w,h,col,st=1)=>{const r=w*k/2;g.beginPath();g.moveTo(x-r,Y(y));g.lineTo(x-r,Y(y+h)+r);g.arc(x,Y(y+h)+r,r,Math.PI,0);g.lineTo(x+r,Y(y));g.closePath();g.fillStyle=col;g.fill();if(st)g.stroke()};
 const infissi=(x,y,w,h,n)=>{g.strokeStyle='#c3c8ce';g.lineWidth=lw*.9;g.beginPath();for(let i=1;i<n;i++){const u=x-w*k/2+w*k*i/n;g.moveTo(u,Y(y));g.lineTo(u,Y(y+h))}g.moveTo(x-w*k/2,Y(y+h*.66));g.lineTo(x+w*k/2,Y(y+h*.66));g.stroke();g.strokeStyle=INK};
 const balaustra=(x,y,w,h)=>{box(x,y,w,h,PIE);g.lineWidth=lw*.8;g.beginPath();for(let u=x-w*k/2+.2*k;u<x+w*k/2-.1*k;u+=.24*k){g.moveTo(u,Y(y+h*.15));g.lineTo(u,Y(y+h*.82))}g.stroke();g.fillStyle=INK;g.fillRect(x-w*k/2,Y(y+h*.86),w*k,lw)};
 const cimasa=(x,y,w,t)=>{const r=w*k*.72,a=.5*k;g.fillStyle=PIE;g.beginPath();if(t==='t'){g.moveTo(x-r,Y(y));g.lineTo(x,Y(y)-a*1.1);g.lineTo(x+r,Y(y))}else if(t==='o'){g.moveTo(x-r,Y(y));g.quadraticCurveTo(x,Y(y)-a*2.2,x+r,Y(y))}else g.rect(x-r,Y(y)-a*.4,r*2,a*.4);g.closePath();g.fill();g.lineWidth=lw;g.stroke();g.fillStyle=OMB;g.fillRect(x-r,Y(y)+lw/2,r*2,.1*k)};
 // muro, bugnato, fasce di mosaico
 g.fillStyle=MUR;g.fillRect(0,Y(f.h),c.width,H*k);
 if(f.rust){g.fillStyle=PIE;g.fillRect(0,Y(f.rust),c.width,f.rust*k);g.lineWidth=lw*.6;g.strokeStyle='#aeb4bb';g.beginPath();for(let y=.55;y<f.rust;y+=.55){g.moveTo(0,Y(y));g.lineTo(c.width,Y(y))}g.stroke();g.strokeStyle=INK}
 for(const[a,b]of f.mos||[]){g.fillStyle='#c3c7cb';g.fillRect(0,Y(b),c.width,(b-a)*k);g.strokeStyle='#9aa1a9';g.lineWidth=lw*.6;const p=.62*k;g.beginPath();for(let y=Y(b)+p/2;y<Y(a);y+=p)for(let x=p/2;x<c.width;x+=p){g.moveTo(x,y-p*.36);g.lineTo(x+p*.36,y);g.lineTo(x,y+p*.36);g.lineTo(x-p*.36,y);g.closePath()}g.stroke();g.strokeStyle=INK}
 // lesene con capitello
 const[px,p0,p1,pw]=f.pil||[[]];for(const x of px){g.fillStyle=OMB;g.fillRect(X(x)+pw*k/2,Y(p1),.12*k,(p1-p0)*k);box(X(x),p0,pw,p1-p0,PIE);box(X(x),p1-.55,pw*1.25,.5,PIE);box(X(x),p0,pw*1.2,.35,PIE)}
 // fasce marcapiano
 for(const[y,h]of f.fasce||[]){g.fillStyle=PIE;g.fillRect(0,Y(y+h),c.width,h*k);g.fillStyle=INK;g.fillRect(0,Y(y+h),c.width,lw);g.fillRect(0,Y(y),c.width,lw);g.fillStyle=OMB;g.fillRect(0,Y(y)+lw,c.width,.16*k)}
 // aperture
 for(const r of f.righe){const{t,y,h,w}=r,xs=r.xs||(r.x||f.x.map((_,i)=>i)).map(i=>f.x[i]);xs.forEach((q,j)=>{const x=X(q),i=r.xs?j:(r.x?r.x[j]:j),n=+t[1]||0,cap=r.cap&&r.cap[i];
  if(t==='arco'){arco(x,y,w+.5,h+.25,PIE);arco(x,y,w,h,VET);g.lineWidth=lw;g.beginPath();g.moveTo(x-w*k/2,Y(y+h-w/2));g.lineTo(x+w*k/2,Y(y+h-w/2));g.stroke()}
  else if(t==='vetrina'){box(x,y,w+.3,h+.2,PIE);box(x,y,w,h,VET);infissi(x,y,w,h,Math.max(2,Math.round(w/1.2)))}
  else if(t==='portone'){box(x,y,w+.7,h+.3,PIE);box(x,y,w,h,'#4d545d');infissi(x,y,w,h,2);cimasa(x,y+h+.45,w+.5,'-')}
  else if(t==='nicchia'){arco(x,y,w+.5,h+.25,PIE);arco(x,y,w,h,'#b9bfc6');const a=w*.62;box(x,y,a,h*.42,VET);infissi(x,y,a,h*.42,2);arco(x,y+h*.5,a,h*.36,VET)}
  else if(t==='orologio'){const R=w*k/2,cy=Y(y+h/2);g.fillStyle=PIE;g.beginPath();g.arc(x,cy,R,0,7);g.fill();g.lineWidth=lw*1.6;g.stroke();g.beginPath();g.arc(x,cy,R*.74,0,7);g.lineWidth=lw;g.stroke();g.beginPath();for(let a=0;a<12;a++){const s=Math.sin(a*Math.PI/6),o=Math.cos(a*Math.PI/6);g.moveTo(x+s*R*.78,cy-o*R*.78);g.lineTo(x+s*R*.95,cy-o*R*.95)}g.moveTo(x,cy);g.lineTo(x-R*.38,cy-R*.22);g.moveTo(x,cy);g.lineTo(x+R*.34,cy-R*.52);g.lineWidth=lw*1.8;g.stroke()}
  else if(t==='tondo'){g.beginPath();g.arc(x,Y(y+h/2),w*k/2,0,7);g.fillStyle=VET;g.fill();g.lineWidth=lw*1.6;g.stroke()}
  else{const ar=t[0]==='a',m=n||1,s=w/m,v=n?s*.74:w;if(cap&&cap!=='.'&&ar&&!n)arco(x,y,w+1,h+.5,PIE);for(let a=0;a<m;a++){const u=x+(a-(m-1)/2)*s*k,e=n?.14:.36;if(ar){arco(u,y,v+e,h+e/2,PIE);arco(u,y,v,h,VET);if(!n)infissi(u,y,v,h-w/2,2)}else{box(u,y-.1,v+e,h+e/2+.1,PIE);box(u,y,v,h,VET);infissi(u,y,v,h,n?1:2)}}
   if(r.pers)for(const d of[-1,1]){const pw=w*.46,u=x+d*(w/2+pw/2+.08)*k;box(u,y,pw,h*(ar?.82:1),'#c9ced4');g.lineWidth=lw*.5;g.strokeStyle='#8b939c';g.beginPath();for(let q=.22;q<h*(ar?.82:1)-.1;q+=.22){g.moveTo(u-pw*k*.36,Y(y+q));g.lineTo(u+pw*k*.36,Y(y+q))}g.stroke();g.strokeStyle=INK}
   if(!r.bal)box(x,y-.2,w+.5,.16,PIE);if(cap&&cap!=='.'&&!(ar&&!n))cimasa(x,y+h+.32,w+.3,cap)}
  if(r.bal)balaustra(x,y-.15,w+.9,.95)})}
 // cornicione con mensole, balaustra, fastigi, statue
 const co=f.corn||.6;g.fillStyle=PIE;g.fillRect(0,Y(f.h),c.width,co*k);g.fillStyle=OMB;g.fillRect(0,Y(f.h-co),c.width,.3*k);g.fillStyle=INK;g.fillRect(0,Y(f.h),c.width,lw*1.4);g.fillRect(0,Y(f.h-co),c.width,lw);g.fillRect(0,Y(f.h-co*.45),c.width,lw);g.fillStyle='#b4bac1';for(let x=.25*k;x<c.width;x+=.62*k)g.fillRect(x,Y(f.h-co*.45),.2*k,co*.5*k);
 for(const[x,w,h]of f.lun||[]){const e=(r,col)=>{g.beginPath();g.ellipse(X(x),Y(f.h),w*k/2*r,h*k*r,0,Math.PI,0);g.closePath();g.fillStyle=col;g.fill();g.lineWidth=lw;g.stroke()};e(1,PIE);e(.74,'#c5cad0')}
 if(f.balu)balaustra(c.width/2,f.h,L-.1,f.balu);const bc=f.baluc;if(bc)balaustra(X((bc[0]+bc[1])/2),f.h,(bc[1]-bc[0])*L,bc[2]);
 for(const x of f.urne||[]){const b=f.h+(f.balu||0),u=X(x);box(u,b,.8,.35,PIE);g.fillStyle=PIE;g.beginPath();g.moveTo(u-.2*k,Y(b+.35));g.quadraticCurveTo(u-.62*k,Y(b+1.1),u-.32*k,Y(b+1.35));g.lineTo(u+.32*k,Y(b+1.35));g.quadraticCurveTo(u+.62*k,Y(b+1.1),u+.2*k,Y(b+.35));g.closePath();g.fill();g.lineWidth=lw;g.stroke();box(u,b+1.35,.75,.14,PIE)}
 for(const[x,h,w]of f.stat||[]){const b=f.h+(f.balu||(bc?bc[2]:0)),u=X(x);g.fillStyle='#c5cad0';g.beginPath();g.moveTo(u-w*k/2,Y(b));g.quadraticCurveTo(u-w*k*.3,Y(b+h*.5),u-.45*k,Y(b+h*.45));g.lineTo(u-.3*k,Y(b+h*.8));g.arc(u,Y(b+h*.88),.26*k,Math.PI,0);g.lineTo(u+.45*k,Y(b+h*.45));g.quadraticCurveTo(u+w*k*.3,Y(b+h*.5),u+w*k/2,Y(b));g.closePath();g.fill();g.lineWidth=lw;g.stroke()}
 g.lineWidth=lw*1.4;g.beginPath();g.moveTo(0,Y(b0));g.lineTo(0,Y(f.h));g.moveTo(c.width,Y(b0));g.lineTo(c.width,Y(f.h));g.stroke();
 return{tela:c,L,H}}
// ---------- facciate disegnate dalla scheda grafica: un solo oggetto per tutta la città.
// Ogni muro porta misure e numero di ricetta; le ricette (file di finestre, cornici, fasce) stanno in una texture.
const RIGHE=14,COL=3+RIGHE*2;
// dalla sigla del tipo ("a r- r|R C", vedi strumenti/facciate/rapide.py) alle file di finestre
function daTipo(tipo,h){
 if(tipo[0]==='Y'){const u=tipo.slice(2),b={corn:u==='chiesa'?.7:.2,rust:0,pil:0,fasce:[]};
  if(u==='chiesa')return{...b,pil:h>7?2:0,fasce:[[.5,.25]],righe:[{t:'arco',y:h*.3,h:h*.42,w:Math.min(1.7,h*.17)}]};
  if(u==='capannone')return{...b,pil:2,righe:[{t:'nastro',y:h*.7,h:Math.min(1.5,h*.17),w:9},{t:'serranda',y:0,h:Math.min(4.2,h*.55),w:3.6,alt:1}]};
  return{...b,righe:u==='rimessa'?[{t:'serranda',y:0,h:Math.min(2.3,h*.76),w:2.4}]:[{t:'moderna',y:h*.42,h:Math.min(.9,h*.34),w:1}]}}
 if(tipo[0]==='M'){const[,t,f,p,s]=tipo.split('|'),n=+p,q=(h-.3)/n,R=(y,w,hh,alt,rip)=>({t:'moderna',y:y+(q-hh)*(hh>1.8?.45:.62),h:hh,w,alt,rip}),righe=[];
  if(t==='v')righe.push({t:'vetrina',y:0,h:q*.8,w:2.6});else if(t==='r') righe.push(R(0,1.2,Math.min(1.25,q*.45)));
  if(n>1){const a=Math.min(1.4,q*.48);if(f==='c')righe.push(R(q,.7,Math.min(.9,q*.3),1,n-1));else if(f==='p')righe.push(R(q,.8,Math.min(1.2,q*.42),0,n-1));else if(f==='k')righe.push(R(q,1.8,a,1,n-1),R(q,.85,a,2,n-1));else if(f==='n')righe.push({...R(q,9,a,0,n-1),t:'nastro'});else righe.push(f==='t'?R(q,1.15,Math.min(2.1,q*.7),0,n-1):R(q,1.4,a,0,n-1))}
  return{corn:.3,rust:0,pil:0,fasce:[],righe,passo:q,solai:s?1:0}}
 const[pp,op]=tipo.split('|'),T=pp.split(' '),O=op.split(' '),big=O.includes('C'),corn=big?.9:.5,pesi=T.slice(1).map(t=>t[0]==='m'?.72:1),s=pesi.reduce((a,b)=>a+b,0)||1;
 const g=T.length>1?Math.min(5.2,Math.max(Math.min(3,(h-corn)/(s+1)),(h-corn)/(s+1.3)*1.3)):h-corn,f=(h-corn-g)/s,righe=[],k=T[0];let y=g;
 [...k].forEach((c,j)=>{const alt=k.length>1?j+1:0,q=h=>Math.min(h,2.9);righe.push(c==='a'?{t:'arco',y:0,h:g*.76,w:2,alt}:c==='v'?{t:'vetrina',y:0,h:g*.72,w:2.4,alt}:c==='s'?{t:'r',y:g*.4,h:g*.28,w:1,alt}:{t:'r',y:g*.24,h:q(g*.46),w:1.15,alt})});
 const fasce=T.length>1?[[g-.15,.3]]:[];let rust=O.includes('R')?g:0;
 T.slice(1).forEach((t,j)=>{const fh=f*pesi[j],m=t[0]==='m',wh=m?Math.min(1.5,fh*.55):Math.min(2.5,fh*(j===T.length-2&&j?.55:.6)),c=/[-tox]/.exec(t.slice(1));righe.push({t:{r:'r',m:'r',A:'a',2:'r2',3:'r3',v:'r3'}[t[0]],y:y+(fh-wh)/2,h:wh,w:t[0]==='2'?1.9:t[0]==='3'||t[0]==='v'?2.7:1.1,cap:c&&c[0],pers:t.includes('p')});y+=fh;if(!j){if(O.includes('R2'))rust=y;if(T.length>2)fasce.push([y-.1,O.includes('R2')?.35:.13])}});
 return{corn,rust,fasce,righe,pil:O.includes('L')?2:O.includes('l')?1:0}}
function muriFacciate(T,B,FAC,RIC,comune){
 const by=RIC?Uint8Array.from(atob(RIC.muri),c=>c.charCodeAt(0)):new Uint8Array(0),NG=by.length/12,u16=(c,j)=>by[c*NG+j]+by[(c+6)*NG+j]*256,N=FAC.length+NG,A=new Float32Array(N*4),Q=new Float32Array(N*4),E=new Float32Array(N*2),ric=[],chiavi=new Map();
 const riga=(y,h,w,t,cap,pers,alt,mask,bal,quanti,rip)=>[y,h,w,({r:0,a:1,arco:1,nicchia:1,r2:2,a2:3,r3:4,a3:5,vetrina:6,portone:7,tondo:8,orologio:8,moderna:9,nastro:10,serranda:11}[t]||0)+16*cap+128*(pers?1:0)+256*(alt||0),mask,bal,quanti,rip||0];
 const capi={'-':1,t:2,o:3,x:4},metti=(d,h)=>{const v=new Float32Array(COL*4);v.set([d.corn,d.rust||0,d.pil||0,d.righe.length,...(d.fasce[0]||[0,0]),...(d.fasce[1]||[0,0]),...(d.fasce[2]||[0,0]),d.passo||0,d.solai||0]);d.righe.slice(0,RIGHE).forEach((r,i)=>v.set(r,12+i*8));ric.push(v);return ric.length-1};
 FAC.forEach((f,i)=>{const n=Math.max(1,f.x.length),b0=f.base||0,rr=f.righe.map(r=>{const xs=r.xs||r.x||f.x.map((_,j)=>j);let m=0;for(const j of xs)if(j<24)m+=2**j;const c=r.cap?[...r.cap].filter(q=>capi[q]):[],cap=!c.length?0:c.includes('t')&&c.includes('o')?4:capi[c[0]];return riga(r.y,r.h,r.w,r.t,cap,r.pers,0,xs.length===n?-1:m,r.bal?1:0,xs.length/n)});
  const k=metti({corn:f.corn||.6,rust:f.rust,pil:f.pil&&f.pil[0].length?f.pil[0].length>3?2:1:0,fasce:f.fasce||[],righe:rr},f.h);
  A.set([f.a[0],f.a[1],f.b[0],f.b[1]],i*4);Q.set([f.z,f.h,n,k],i*4);E.set([f.e??-1,1],i*2)});
 // inizio dei vertici di ogni edificio
 const ini=new Uint32Array(B.cnt.length+1);for(let i=0;i<B.cnt.length;i++)ini[i+1]=ini[i]+B.cnt[i];
 let e=0;for(let j=0;j<NG;j++){e+=u16(0,j);const va=u16(1,j),vb=u16(2,j),pq=u16(3,j),nb=u16(4,j),tp=u16(5,j),s=ini[e],px=v=>B.ox[e]+B.rx[s+v]/20,py=v=>B.oy[e]+B.ry[s+v]/20,x0=px(va),y0=py(va),L=Math.hypot(px(vb)-x0,py(vb)-y0),ux=(px(vb)-x0)/L,uy=(py(vb)-y0)/L;
  let d=0;for(let v=0;v<B.cnt[e];v++){const x=px(v)-x0,y=py(v)-y0,u=x*ux+y*uy,o=x*uy-y*ux;if(u>-.2&&u<L+.2&&o>d&&o<.8)d=o}
  const p=(pq&255)/255*L,q=(pq>>8)/255*L,P=u=>[x0+ux*u+uy*d,y0+uy*u-ux*d],a=P(p),b=P(q),h=B.h[e]/10,z=B.z[e]/10-10,ch=tp+'/'+B.h[e];let k=chiavi.get(ch);
  if(k===undefined){const r=daTipo(RIC.tipi[tp],h);r.righe=r.righe.map(r=>riga(r.y,r.h,r.w,r.t,capi[r.cap]||0,r.pers,r.alt,-1,0,1,r.rip));k=metti(r,h);chiavi.set(ch,k)}
  const i=FAC.length+j;if(NUDI.has(e))continue;A.set([...a,...b],i*4);Q.set([z,h,nb,k],i*4);E.set([e,0],i*2)}
 const muri=e=>{const r=[];for(let i=0;i<N;i++)if(E[i*2]===e)r.push({vera:FAC[i]||null,segno:i<FAC.length?'':/^Y/.test(RIC.tipi[u16(5,i-FAC.length)])?RIC.tipi[u16(5,i-FAC.length)].slice(2):'',a:[A[i*4],A[i*4+1]],b:[A[i*4+2],A[i*4+3]]});return r};
 const PR=Math.max(1,Math.floor(4096/COL)),alt=Math.ceil(ric.length/PR),D=new Float32Array(PR*COL*alt*4);ric.forEach((v,i)=>D.set(v,((i/PR|0)*PR*COL+i%PR*COL)*4));
 const tex=new THREE.DataTexture(D,PR*COL,alt,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
 const g=new THREE.InstancedBufferGeometry();g.instanceCount=N;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iQ',new THREE.InstancedBufferAttribute(Q,4));g.setAttribute('iE',new THREE.InstancedBufferAttribute(E,2));
 const col=h=>{const c=new THREE.Color('#'+h);return`vec3(${[c.r,c.g,c.b].map(v=>v.toFixed(4))})`},m=new THREE.MeshLambertMaterial();
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,T.u,{tF:{value:tex}});
  s.vertexShader=`attribute vec4 iA,iQ;attribute vec2 iE;uniform sampler2D tD,tE,fA,fB;uniform vec2 uFs;uniform float uHt;varying vec2 vW,vM;varying vec4 vA;flat varying vec4 vF;flat varying vec3 vI;\n`+s.vertexShader.replace('#include <beginnormal_vertex>','vec2 dr=iA.zw-iA.xy;float LL=length(dr);dr/=LL;vec3 objectNormal=vec3(dr.y,0.,dr.x);').replace('#include <begin_vertex>',`
   vec2 pq=mix(iA.xy,iA.zw,position.x)+vec2(dr.y,-dr.x)*.22;vec3 transformed=vec3(pq.x,iQ.x+position.y*iQ.y,-pq.y);vW=pq;vM=vec2(position.x*LL,position.y*iQ.y);vF=vec4(LL,iQ.yzw);
   int ib=int(max(iE.x,0.)+.5);ivec2 ic=ivec2(ib%256,ib/256);vec4 d=texelFetch(tD,ic,0);vec2 bu=vec2(d.z,${comune.H}.-d.w)/uFs;vA=vec4(texture2D(fA,bu).rg,texture2D(fB,bu).rg);vA.x=mix(vA.x,(d.y-4.)/22.,uHt);vI=vec3(floor(texelFetch(tE,ic,0).r*255.+.5),iE.y,iE.x);`);
  s.fragmentShader=T.FG+`uniform highp sampler2D tF;uniform float uEp,uHt;varying vec2 vW,vM;varying vec4 vA;flat varying vec4 vF;flat varying vec3 vI;vec3 luce;
  const vec3 MUR=${col('d9dce0')},PIE=${col('eceef0')},VET=${col('646c76')},INK=${col('4a5058')},SHU=${col('c9ced4')},MUL=${col('c3c8ce')},OMB=${col('aeb4bb')};vec2 px;
  float bx(float d,float w,float p){return clamp((min(d+p*.5,w*.5)-max(d-p*.5,-w*.5))/p,0.,1.);}
  float lato(float a,float b,float y){return clamp((min(y+px.y*.5,b)-max(y-px.y*.5,a))/px.y,0.,1.);}
  vec4 ft(int i,int k){return texelFetch(tF,ivec2((k%${PR})*${COL}+i,k/${PR}),0);}
  vec3 facciata(){float L=vF.x,h=vF.y,n=vF.z,Y=vM.y,y=Y,x=vM.x,vera=vI.y;int k=int(vF.w+.5);px=max(fwidth(vM),vec2(1e-3));vec4 t0=ft(0,k),t1=ft(1,k),t2=ft(2,k);vec3 c=MUR;
   float bay=L/n,id=clamp(floor(x/bay),0.,n-1.),dx=x-(id+.5)*bay,lon=smoothstep(.45,1.1,px.x/bay),fine=1.-smoothstep(.03,.13,px.y);
   #define CX(w) mix(bx(dx,w,px.x),min(1.,(w)/bay),lon)
   if(t0.y>0.){float r=lato(0.,t0.y,y);c=mix(c,PIE,r);c=mix(c,OMB,r*(1.-smoothstep(.12,.35,px.y))*bx(mod(y,.55)-.275,.045,px.y)*.9);}
   if(t0.z>.5){float q=t0.z>1.5?abs(x-round(x/bay)*bay):min(x,L-x)-.3;float p=bx(t0.z>1.5?q:q,t0.z>1.5?.45:.6,px.x)*lato(t0.y>0.?t0.y+.2:t1.x+.4,h-t0.x,y);c=mix(c,PIE,p);}
   for(int j=0;j<3;j++){vec2 q=j==0?t1.xy:j==1?t1.zw:t2.xy;if(q.y>0.){c=mix(c,MUR*.8,lato(q.x-.16,q.x,y));c=mix(c,PIE,lato(q.x,q.x+q.y,y));}}
   if(t2.w>.5){float q=mod(y+.14,t2.z);c=mix(c,PIE,(y>t2.z*.6?1.:0.)*mix(lato(0.,.28,q),.28/t2.z,smoothstep(.5,1.5,px.y/t2.z*2.)));}
   int nr=int(t0.w+.5);for(int j=0;j<${RIGHE};j++){if(j>=nr)break;vec4 r=ft(3+j*2,k),s=ft(4+j*2,k);float y=Y;if(s.w>1.5)y-=clamp(floor((y-r.x+(t2.z-r.y)*.5)/t2.z),0.,s.w-1.)*t2.z;if(y<r.x-.9-px.y||y>r.x+r.y+1.5+px.y)continue;
    float cd=floor(r.w+.5),tp=mod(cd,16.),cap=mod(floor(cd/16.),8.),per=mod(floor(cd/128.),2.),alt=floor(cd/256.),qui=s.x<-.5?1.:floor(mod(s.x/exp2(id),2.));if(alt>.5)qui=mod(id,2.)==alt-1.?1.:0.;qui=mix(qui,alt>.5?.5:s.z,lon);if(qui<.01)continue;
    float w=min(r.z,bay*(tp>1.5&&tp<5.5?.75:tp>9.5?.9:tp>5.5?.7:.58)),m=tp>3.5&&tp<5.5?3.:tp>1.5&&tp<3.5?2.:1.,ar=(tp==1.||tp==3.||tp==5.||tp==8.)?1.:0.,wm=w/m,v=m>1.5?wm*.76:w,du=m>1.5?dx-(clamp(floor((dx+w*.5)/wm),0.,m-1.)-(m-1.)*.5)*wm:dx,e=tp>8.5?.1:m>1.5?.12:.34;
    float a0=r.x,a1=r.x+r.y,kk=clamp(abs(du)/(v*.5),0.,1.),kf=clamp(abs(du)/((v+e)*.5),0.,1.),top=a1-ar*v*.5*(1.-sqrt(1.-kk*kk)),tf=a1+e*.5-ar*(v+e)*.5*(1.-sqrt(1.-kf*kf));
    if(tp==8.){float rr=length(vec2(dx,y-(a0+a1)*.5));c=mix(c,VET,qui*(1.-lon)*smoothstep(w*.5+px.x*.5,w*.5-px.x*.5,rr));continue;}
    #define CU(q) (m>1.5?mix(bx(du,q,px.x),min(1.,(q)*m/bay),lon):CX(q))
    float bordo=tp>5.5?a0:a0-.1;
    if(per>.5){float pw=min(w*.46,(bay-w)*.5-.12),g=bx(abs(dx)-(w*.5+pw*.5+.06),pw,px.x),hp=lato(a0,a1-ar*r.y*.18,y);g=mix(g,2.*pw/bay,lon);c=mix(c,SHU*mix(.93,.8+.2*step(.5,fract(y/.22)),fine*.6),g*hp*qui);}
    float fr=CU(v+e)*lato(bordo,tf,y)*qui,ve=CU(v)*lato(a0,top,y)*qui;
    if(vera>.5)c=mix(c,INK,CU(v+e+.1)*lato(bordo,tf+.05,y)*qui*fine*.55);
    c=mix(c,PIE,fr);c=mix(c,tp==7.?INK:tp>10.5?SHU*(.84+.12*mix(.5,step(.5,fract(y/.24)),fine)):VET,ve);
    if(tp<10.5)c=mix(c,MUL,ve*fine*max(m>1.5?0.:bx(du,.06,px.x),bx(y-(a0+(a1-a0)*(ar>.5?.6:.66)),.06,px.y))*.85);
    if(tp<5.5&&s.y<.5){c=mix(c,PIE,CX(w+.5)*lato(a0-.2,a0-.04,y)*qui);c=mix(c,OMB,CX(w+.5)*lato(a0-.28,a0-.2,y)*qui*.8);}
    if(cap>.5){float tc=cap>3.5?(mod(id,2.)<.5?2.:3.):cap,b=a1+(ar>.5&&m<1.5?.42:.32),W=(w+.3)*1.44,hh=tc<1.5?.2:tc<2.5?.55:.5,q=clamp((y-b)/hh,0.,1.);float ww=tc<1.5?W:tc<2.5?W*(1.-q):W*sqrt(1.-q);float g=mix(bx(dx,max(ww,.01),px.x),min(1.,ww/bay),lon)*lato(b,b+hh,y)*qui;c=mix(c,PIE,g);c=mix(c,OMB,mix(bx(dx,W,px.x),W/bay,lon)*lato(b-.13,b,y)*qui);if(vera>.5)c=mix(c,INK,mix(bx(dx,W,px.x),W/bay,lon)*lato(b-.04,b+.03,y)*qui*fine*.6);}
    if(s.y>.5){float g=CX(w+.9)*qui;c=mix(c,PIE,g*lato(a0-.15,a0+.8,y));c=mix(c,OMB,g*lato(a0-.05,a0+.62,y)*mix(.3,.55*step(.5,fract(x/.24)),fine));c=mix(c,INK,g*lato(a0-.24,a0-.15,y)*.7);}}
   float co=t0.x;c=mix(c,MUR*.78,lato(h-co-.3,h-co,y));c=mix(c,PIE,lato(h-co,h+9.,y));c=mix(c,OMB,bx(y-(h-co*.45),.07,px.y)*.8);
   return c;}\n`+s.fragmentShader.replace('#include <color_fragment>',`vec3 fc=facciata();float ep=mod(vI.x,16.);vec3 q=fc*mix(1.,.55,uDk)*mix(.93,1.,vI.y);vec4 f=fld(vW);q=mix(q,q*(f.rgb*1.1+.05),f.a*.9*uBl);
   {vec3 ce=ep<.5?vec3(.2,.27,.35):rmp((ep-1.)/6.,.25);ce=mix(ce,ce*.8+.06,uDk);if(uLo>-.5)ce=mix(mix(vec3(.72,.74,.77),vec3(.07,.075,.085),uDk),mix(vec3(.012,.014,.018),vec3(.95),uDk),ep<.5?0.:band((ep-1.)/6.));float rp=dot(fc,vec3(.333))/.714;q=mix(q,ce*mix(.86,1.,uDk)*mix(1.,rp,.75)+(rp<1.?0.:.0),uEp);
   q=mix(q,mix(fc*mix(1.,.55,uDk),rmp(vA.x,.25)*rp,smoothstep(.1,.5,vA.y)*band(vA.x)*uT),uHt*uBl);}
   luce=q*.16;diffuseColor.rgb=q;`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=luce;')};
 const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;return{me,muri}}
