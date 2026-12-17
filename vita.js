// La città che si muove: bus veri (GPS). Niente traffico o passanti simulati.
// Dati in data/vita.js (strumenti/vita/genera.py). D: dati; A: {hgt,st}
function vita(T,B,D,A){
 const{hgt,st}=A,K=D.K,by=q=>Uint8Array.from(atob(q),c=>c.charCodeAt(0)),u2=q=>new Uint16Array(by(q).buffer),pt=q=>Float32Array.from(u2(q),v=>v/K);
 const som=a=>{const r=new Uint32Array(a.length+1);for(let i=0;i<a.length;i++)r[i+1]=r[i]+a[i];return r},lim=(v,a,b)=>Math.max(a,Math.min(b,v));
 // ---------- forme: scatole con colore per vertice, muso verso +x
 const forma=()=>{const P=[],C=[],N=[],c=new THREE.Color(),o={add(g,col){g=g.index?g.toNonIndexed():g;c.set(col);const a=g.attributes.position;P.push(...a.array);N.push(...g.attributes.normal.array);for(let i=0;i<a.count;i++)C.push(c.r,c.g,c.b);return o},
   box:(x,y,z,l,h,w,col,s=1)=>{const g=new THREE.BoxGeometry(l,h,w),a=g.attributes.position;if(s!==1)for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*s);a.setZ(i,a.getZ(i)*(1-(1-s)*.6))}g.translate(x,y+h/2,z);g.computeVertexNormals();return o.add(g,col)},
   fine(){const g=new THREE.BufferGeometry();for(const[k,v]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,3));return g}};return o};
 const mat=new THREE.MeshLambertMaterial({vertexColors:true}),G=new THREE.Group();T.s.add(G);
 const schiera=(g,n)=>{const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);G.add(m);return m};
 const NB=160,OMB='#6f7277';
 const bus=schiera(forma().box(0,.02,0,12.6,.03,3,OMB).box(0,.35,0,12,2.75,2.55,'#343a42').box(0,1.35,0,11.7,1.1,2.6,'#a9b8c6').box(6,.5,0,.06,2.2,2.3,'#a9b8c6').box(6.02,2.55,0,.1,.42,2,'#f6c95e').box(0,3.1,0,10.6,.12,2.2,'#e9ecef').fine(),NB);
 const palina=schiera(forma().box(0,0,0,.09,2.5,.09,'#3a4048').box(0,1.9,0,.08,.75,.6,'#f6c95e').fine(),D.bus.fi.length);
 const traghetto=schiera(forma().box(0,-.6,0,22,1.9,6,'#e9ecef').box(-1.5,1.3,0,14,2.2,5,'#f7f8f9').box(-1.5,1.9,0,14.1,.8,5.05,'#5d6570').box(5,3.5,0,3,1.8,3.4,'#f7f8f9').fine(),12);
 // matrice: posizione, direzione nel piano (dx,dy in coordinate della mappa), pendenza, scala
 const metti=(m,i,x,y,z,dx,dy,p,k)=>{const a=m.instanceMatrix.array,o=i*16,q=1/Math.sqrt(1+p*p),sp=p*q,c=dx,s=dy;a[o]=c*q*k;a[o+1]=sp*k;a[o+2]=-s*q*k;a[o+3]=0;a[o+4]=-c*sp*k;a[o+5]=q*k;a[o+6]=s*sp*k;a[o+7]=0;a[o+8]=s*k;a[o+9]=0;a[o+10]=c*k;a[o+11]=0;a[o+12]=x;a[o+13]=z;a[o+14]=-y;a[o+15]=1};
 // ---------- bus veri: il punto GPS si aggancia al percorso della linea; tra un rilevamento e l'altro si avanza con i tempi medi della linea
 const Q=D.bus,sn=som(u2(Q.sn)),SP=pt(Q.sp),pr=by(Q.pr),ps=u2(Q.ps),po=som(by(Q.pn)),pf=u2(Q.pf),pd=u2(Q.pd),ptt=by(Q.pt),FP=pt(Q.fp),ro=new Map(Q.rotte.map((r,i)=>[r,i])),fi=new Map(Q.fi.map((r,i)=>[r,i])),sd=new Float32Array(SP.length/2);
 for(let s=0;s<sn.length-1;s++)for(let i=sn[s]+1;i<sn[s+1];i++)sd[i]=sd[i-1]+Math.hypot(SP[i*2]-SP[i*2-2],SP[i*2+1]-SP[i*2-1]);
 {let w=0;for(let i=0;i<Q.fi.length;i++)metti(palina,w++,FP[i*2],FP[i*2+1],Math.max(0,hgt(FP[i*2],FP[i*2+1])),1,0,0,1);palina.count=w;palina.instanceMatrix.needsUpdate=true}
 // q: {rotta, seq, fermata, x, y}; restituisce {p: schema, s: progressiva, e: scarto in metri}
 function aggancia(q){const r=ro.get(q.rotta);if(r==null)return null;const f=fi.get(q.fermata);let best=null;for(let p=0;p<pr.length;p++){if(pr[p]!==r)continue;const ok=q.seq>0&&q.seq<=po[p+1]-po[p]&&pf[po[p]+q.seq-1]===f,s=ps[p],lo=ok?pd[po[p]+Math.max(0,q.seq-2)]-60:-1,hi=ok?pd[po[p]+q.seq-1]+60:1e9;let b=null;
   for(let i=sn[s];i<sn[s+1]-1;i++){if(sd[i+1]<lo||sd[i]>hi)continue;const ax=SP[i*2],ay=SP[i*2+1],ux=SP[i*2+2]-ax,uy=SP[i*2+3]-ay,L=ux*ux+uy*uy||1,t=lim(((q.x-ax)*ux+(q.y-ay)*uy)/L,0,1),e=Math.hypot(ax+ux*t-q.x,ay+uy*t-q.y);if(!b||e<b.e)b={p,s:sd[i]+t*(sd[i+1]-sd[i]),e,ok}}
   if(b&&(!best||(b.ok?0:40)+b.e<(best.ok?0:40)+best.e))best=b}return best&&best.e<60?best:null}
 const tempo=(p,s)=>{let t=0;for(let i=po[p]+1;i<po[p+1];i++){const a=pd[i-1],b=pd[i],k=ptt[i]*5;if(s<b)return t+k*lim((s-a)/(b-a||1),0,1);t+=k}return t};
 const dove=(p,t)=>{for(let i=po[p]+1;i<po[p+1];i++){const k=ptt[i]*5;if(t<k)return pd[i-1]+(pd[i]-pd[i-1])*t/k;t-=k}return pd[po[p+1]-1]};
 const punto=(p,s)=>{const h=ps[p];let a=sn[h],b=sn[h+1]-2;s=lim(s,0,sd[sn[h+1]-1]);while(a<b){const m=a+b+1>>1;sd[m]<=s?a=m:b=m-1}const L=sd[a+1]-sd[a]||1,f=(s-sd[a])/L,dx=(SP[a*2+2]-SP[a*2])/L,dy=(SP[a*2+3]-SP[a*2+1])/L;return[SP[a*2]+dx*L*f,SP[a*2+1]+dy*L*f,dx,dy]};
 const FER=75; // oltre questi secondi senza un nuovo segnale il bus si ferma dov'è
 const stimaS=(b,ora)=>{if(b.g.s<30)return b.g.s;return dove(b.g.p,tempo(b.g.p,b.g.s)+lim(ora-b.ts,0,FER))};
 // aggiorna la posizione disegnata di un bus; ora in secondi secondo l'orologio del feed
 function segui(b,ora,dt){if(!b.g)return false;const m=stimaS(b,ora);if(b.s1==null||b.gp!==b.g.p||Math.abs(m-b.s1)>700)b.s1=m;else{const d=m-b.s1;b.s1+=lim(d*Math.min(1,dt/2200),-dt*.002,dt*.015)}b.gp=b.g.p;const[x,y,dx,dy]=punto(b.g.p,b.s1),q=b.dx==null?1:Math.min(1,dt/350);b.dx=(b.dx||0)+(dx-(b.dx||0))*q;b.dy=(b.dy||0)+(dy-(b.dy||0))*q;const l=Math.hypot(b.dx,b.dy)||1;b.dx/=l;b.dy/=l;b.x=x;b.y=y;return true}
 function disegnaBus(L){let w=0,k=0;const g=lim(st.d/520,1,2);for(const b of L){if(b.mare){if(k<12)metti(traghetto,k++,b.x,b.y,0,b.dx||1,b.dy||0,0,1);continue}if(w>=NB)break;const dx=b.dx??1,dy=b.dy??0,la=b.g?1.65:0,x=b.x+dy*la,y=b.y-dx*la;metti(bus,w++,x,y,Math.max(0,hgt(x,y))+.12,dx,dy,lim((hgt(x+dx*5,y+dy*5)-hgt(x-dx*5,y-dy*5))/10,-.25,.25),g)}bus.count=w;traghetto.count=k;bus.instanceMatrix.needsUpdate=traghetto.instanceMatrix.needsUpdate=true}
 const capolinea=b=>b.g?Q.fn[pf[po[b.g.p+1]-1]]:'';
 const roma=d=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(q=>[q.type,q.value]));return{g:`${p.year}-${p.month}-${p.day}`,o:`${p.hour}:${p.minute}`,h:+p.hour+p.minute/60}};
 return{aggancia,segui,disegnaBus,capolinea,roma,bus,palina,traghetto,fermate:{x:i=>FP[i*2],y:i=>FP[i*2+1],nome:i=>Q.fn[i],id:i=>Q.fi[i],indice:f=>fi.get(f),n:Q.fi.length}}}
