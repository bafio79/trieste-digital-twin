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
