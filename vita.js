// La città che si muove: bus veri (GPS), auto e persone stimate, navi da crociera secondo il calendario del terminal.
// Dati in data/vita.js (strumenti/vita/genera.py). D: dati; A: {hgt,st,M,phone,calm}
function vita(T,B,D,A){
 const{hgt,st,M,phone,calm}=A,K=D.K,by=q=>Uint8Array.from(atob(q),c=>c.charCodeAt(0)),u2=q=>new Uint16Array(by(q).buffer),pt=q=>Float32Array.from(u2(q),v=>v/K);
 const som=a=>{const r=new Uint32Array(a.length+1);for(let i=0;i<a.length;i++)r[i+1]=r[i]+a[i];return r},lim=(v,a,b)=>Math.max(a,Math.min(b,v));
 // ---------- forme: scatole con colore per vertice, muso verso +x
 const forma=()=>{const P=[],C=[],N=[],c=new THREE.Color(),o={add(g,col){g=g.index?g.toNonIndexed():g;c.set(col);const a=g.attributes.position;P.push(...a.array);N.push(...g.attributes.normal.array);for(let i=0;i<a.count;i++)C.push(c.r,c.g,c.b);return o},
   box:(x,y,z,l,h,w,col,s=1)=>{const g=new THREE.BoxGeometry(l,h,w),a=g.attributes.position;if(s!==1)for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*s);a.setZ(i,a.getZ(i)*(1-(1-s)*.6))}g.translate(x,y+h/2,z);g.computeVertexNormals();return o.add(g,col)},
   fine(){const g=new THREE.BufferGeometry();for(const[k,v]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,3));return g}};return o};
 const mat=new THREE.MeshLambertMaterial({vertexColors:true}),G=new THREE.Group();T.s.add(G);
 const schiera=(g,n)=>{const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);G.add(m);return m};
 const NA=phone?220:520,NP=phone?320:900,NB=160,OMB='#6f7277';
 const auto=schiera(forma().box(0,.02,0,4.7,.03,2.1,OMB).box(0,.3,0,4.2,.62,1.76,'#ffffff').box(-.2,.9,0,2.5,.56,1.6,'#4a515a',.74).box(-.2,1.44,0,1.75,.06,1.36,'#ffffff').fine(),NA);
 const ped=schiera(forma().add(new THREE.CylinderGeometry(.11,.29,1.28,8).translate(0,.66,0),'#ffffff').add(new THREE.CylinderGeometry(.31,.33,.1,8).translate(0,.05,0),'#ffffff').add(new THREE.SphereGeometry(.19,8,6).translate(0,1.5,0),'#ffffff').fine(),NP);
 const bus=schiera(forma().box(0,.02,0,12.6,.03,3,OMB).box(0,.35,0,12,2.75,2.55,'#343a42').box(0,1.35,0,11.7,1.1,2.6,'#a9b8c6').box(6,.5,0,.06,2.2,2.3,'#a9b8c6').box(6.02,2.55,0,.1,.42,2,'#f6c95e').box(0,3.1,0,10.6,.12,2.2,'#e9ecef').fine(),NB);
 const palina=schiera(forma().box(0,0,0,.09,2.5,.09,'#3a4048').box(0,1.9,0,.08,.75,.6,'#f6c95e').fine(),D.bus.fi.length);
 const traghetto=schiera(forma().box(0,-.6,0,22,1.9,6,'#e9ecef').box(-1.5,1.3,0,14,2.2,5,'#f7f8f9').box(-1.5,1.9,0,14.1,.8,5.05,'#5d6570').box(5,3.5,0,3,1.8,3.4,'#f7f8f9').fine(),12);
 auto.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NA*3),3);ped.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NP*3),3);
 // matrice: posizione, direzione nel piano (dx,dy in coordinate della mappa), pendenza, scala
 const metti=(m,i,x,y,z,dx,dy,p,k)=>{const a=m.instanceMatrix.array,o=i*16,q=1/Math.sqrt(1+p*p),sp=p*q,c=dx,s=dy;a[o]=c*q*k;a[o+1]=sp*k;a[o+2]=-s*q*k;a[o+3]=0;a[o+4]=-c*sp*k;a[o+5]=q*k;a[o+6]=s*sp*k;a[o+7]=0;a[o+8]=s*k;a[o+9]=0;a[o+10]=c*k;a[o+11]=0;a[o+12]=x;a[o+13]=z;a[o+14]=-y;a[o+15]=1};
 // ---------- rete di strade e percorsi pedonali
 const R=D.strade,n=R.n,ea=u2(R.a),eb=u2(R.b),ef=by(R.f),ec=by(R.c),ew=u2(R.w),pk=som(u2(R.k)),XY=pt(R.p),sl=new Float32Array(XY.length/2),el=new Float32Array(n),mx=new Float32Array(n),my=new Float32Array(n);
 for(let e=0;e<n;e++){for(let i=pk[e];i<pk[e+1]-1;i++)el[e]+=sl[i]=Math.hypot(XY[i*2+2]-XY[i*2],XY[i*2+3]-XY[i*2+1]);const i=pk[e]+pk[e+1]-1>>1;mx[e]=XY[i*2];my[e]=XY[i*2+1]}
 const gr=new Uint16Array(R.nodi);for(let e=0;e<n;e++){gr[ea[e]]++;gr[eb[e]]++}const ns=som(gr),nl=new Uint32Array(n*2),us=ns.slice();for(let e=0;e<n;e++){nl[us[ea[e]]++]=e;nl[us[eb[e]]++]=e}
 // veicoli al giorno per senso di marcia. Principali e secondarie: media dei nove conteggi del Comune (PUMS, marzo 2019). Le altre classi sono ipotesi
 const FL=[12000,10000,6300,3850,2000,500,300,100],UN=[12000,10000,9800,6000,3000,650,400,150],VE=[90,70,38,35,30,28,22,12].map(v=>v/3.6),LAT=[0,0,6.6,5.8,4.9,3.9,3.6,2],CORS=1.65;
 const fl=new Float32Array(n);for(let e=0;e<n;e++)if(ec[e]<8)fl[e]=ef[e]&1?UN[ec[e]]:FL[ec[e]]*2;
 const ORE=M.ora[0][3].map((_,h)=>M.ora.reduce((a,q)=>a+q[3][h],0)),SOM=ORE.reduce((a,b)=>a+b,0);
 const quota=h=>{const i=Math.floor(h)%24,f=h-Math.floor(h),a=ORE[i],b=ORE[(i+1)%24],p=ORE[(i+23)%24];return(f<.5?p+(a-p)*(f+.5):a+(b-a)*(f-.5))/SOM};
 // persone a piedi: ore camminate in un giorno, divise per ora come il traffico. Ipotesi: 2 spostamenti a testa, 23% a piedi (PUMS 2024), 12 minuti l'uno;
 // 342 viaggi in bus all'anno a testa (Istat) con 5 minuti a piedi; ogni presenza turistica 2 ore (mese corrispondente del 2025)
 const AB=198622,mese=String(new Date().getMonth()+1).padStart(2,'0'),TU=(M.tour['2025-'+mese]||11e4)/30,PED=AB*2*.23*12/60+AB*342/365*5/60+TU*2;
 let WS=0;for(let e=0;e<n;e++)WS+=ew[e];let AS=0;for(let e=0;e<n;e++)if(ec[e]<8&&!(ef[e]&4))AS+=el[e]*fl[e]/VE[ec[e]]/3600;
 const stima=h=>({persone:PED*quota(h),auto:AS*quota(h)});
 const GRIGI=['#f2f4f6','#c3c8ce','#8d959f','#4b525b','#2b3037','#dde1e5'].map(c=>new THREE.Color(c)),GENTE=['#23272d','#3b4149','#f7f8f9','#f7f8f9','#6b737d'].map(c=>new THREE.Color(c));
 const AU=[],PE=[],cand={x:1e9,y:0,r:0,t:0};let ca=new Float32Array(0),ia=[],sa=0,cp=ca,ip=[],spp=0;
 function scegli(){const R0=lim(st.d*.95,260,phone?620:950),av=st.d*.25,x=st.x-Math.sin(st.az)*av,y=st.y+Math.cos(st.az)*av;if(Math.hypot(x-cand.x,y-cand.y)<R0*.07&&Math.abs(R0-cand.r)<R0*.08)return;Object.assign(cand,{x,y,r:R0});
  ia=[];ip=[];const wa=[],wp=[];sa=spp=0;for(let e=0;e<n;e++){if(ef[e]&4||Math.abs(mx[e]-x)>R0||Math.abs(my[e]-y)>R0||Math.hypot(mx[e]-x,my[e]-y)>R0)continue;if(fl[e]){ia.push(e);wa.push(sa+=el[e]*fl[e]/VE[ec[e]]/3600)}if(ew[e]){ip.push(e);wp.push(spp+=ew[e])}}ca=wa;cp=wp}
 const pesca=(c,s)=>{const v=Math.random()*s;let a=0,b=c.length-1;while(a<b){const m=a+b>>1;c[m]<v?a=m+1:b=m}return a};
 const nasce=(car)=>{const e=car?ia[pesca(ca,sa)]:ip[pesca(cp,spp)],o={e,v:1,i:0,t:0,k:0,fine:0,car};if(car)o.v=ef[e]&1?1:Math.random()<.5?1:-1;else o.v=Math.random()<.5?1:-1;
  let s=Math.random()*el[e],i=pk[e];while(i<pk[e+1]-2&&s>sl[i]){s-=sl[i];i++}o.i=i;o.t=s;posa(o);
  if(car){o.c=GRIGI[Math.random()*GRIGI.length|0];o.u=.82+Math.random()*.3;o.vel=0}else{o.c=GENTE[Math.random()*GENTE.length|0];o.u=.95+Math.random()*.6;o.l=Math.random()*2-1;o.h=.9+Math.random()*.18}
  const[dx,dy]=verso(o);o.dx=dx;o.dy=dy;return o};
 const posa=o=>{o.cor=o.car&&(ef[o.e]&1)&&(ef[o.e]>>4)>1?(Math.random()*Math.min(3,ef[o.e]>>4)|0):0};
 const verso=o=>{const i=o.i,L=sl[i]||1;return[(XY[i*2+2]-XY[i*2])/L*o.v,(XY[i*2+3]-XY[i*2+1])/L*o.v]};
 // al nodo si prosegue su una strada collegata, di preferenza le più frequentate; si torna indietro solo in fondo a un vicolo cieco
 function avanti(o){const nd=o.v>0?eb[o.e]:ea[o.e];let s=0,c=[],w=[];const[hx,hy]=[o.dx,o.dy];for(let j=ns[nd];j<ns[nd+1];j++){const e=nl[j];if(e===o.e)continue;let k=o.car?fl[e]:ew[e]/(el[e]+1);if(!k)continue;const v=ea[e]===nd?1:-1;if(o.car&&v<0&&ef[e]&1)continue;
   const i=v>0?pk[e]:pk[e+1]-2,L=sl[i]||1,dt=((XY[i*2+2]-XY[i*2])*hx+(XY[i*2+3]-XY[i*2+1])*hy)/L*v;k*=dt<-.7?.02:dt>.7?(o.car?3:2.4):1;s+=k;c.push([e,v]);w.push(s)}
  if(!s){if(o.car&&ef[o.e]&1)return false;o.v=-o.v;o.t=0;o.i=o.v>0?pk[o.e]:pk[o.e+1]-2;return true}
  const r=Math.random()*s;let a=0;while(w[a]<r)a++;[o.e,o.v]=c[a];o.i=o.v>0?pk[o.e]:pk[o.e+1]-2;o.t=o.v>0?0:sl[o.i];posa(o);return true}
 function cammina(o,m){if(o.v>0){o.t+=m;while(o.t>sl[o.i]){const r=o.t-sl[o.i];if(o.i<pk[o.e+1]-2){o.i++;o.t=r}else{if(!avanti(o))return false;if(o.v<0){o.t=sl[o.i]-Math.min(r,sl[o.i]*.9);break}o.t=Math.min(r,sl[o.i]*.9)}}}
  else{o.t-=m;while(o.t<0){const r=-o.t;if(o.i>pk[o.e]){o.i--;o.t=sl[o.i]-r}else{if(!avanti(o))return false;if(o.v>0){o.t=Math.min(r,sl[o.i]*.9);break}o.t=sl[o.i]-Math.min(r,sl[o.i]*.9)}}}return true}
 function quotaZ(o,x,y){const e=o.e;if(!(ef[e]&2))return hgt(x,y);const a=pk[e],b=pk[e+1]-1,za=hgt(XY[a*2],XY[a*2+1]),zb=hgt(XY[b*2],XY[b*2+1]);let s=o.t;for(let i=a;i<o.i;i++)s+=sl[i];return Math.max(za+(zb-za)*s/(el[e]||1),hgt(x,y))}
 function muovi(L,car,max,ora,dt){const sec=dt/1000,tot=car?sa*quota(ora):WS?PED*quota(ora)*spp/WS:0,voglio=Math.min(max,Math.round(tot));
  if(L.length<voglio&&(car?sa:spp)){let q=Math.min(voglio-L.length,L.length<voglio*.5?200:12);while(q--)L.push(nasce(car))}else if(L.length>voglio){let q=Math.min(4,L.length-voglio);while(q--)L[Math.random()*L.length|0].fine=1}
  if(car&&!calm){L.sort((a,b)=>a.e-b.e||a.v-b.v||a.cor-b.cor||(a.i-b.i||a.t-b.t)*a.v)}
  const m=car?auto:ped,g=car?lim(st.d/480,1,2.2):lim(st.d/260,1,2.6),col=m.instanceColor.array;let w=0;
  for(let j=0;j<L.length;j++){const o=L[j];o.k+=(o.fine?-1:1)*sec*2;if(o.k>1)o.k=1;if(o.k<0||Math.hypot(mx[o.e]-cand.x,my[o.e]-cand.y)>cand.r*1.25+el[o.e]){L[j]=L[L.length-1];L.pop();j--;continue}
   if(!calm){let v=o.u*(car?VE[ec[o.e]]:ec[o.e]===10?.6:1);
    if(car){const p=L[j+1];if(p&&p.e===o.e&&p.v===o.v&&p.cor===o.cor){const ga=Math.hypot(p.x-o.x,p.y-o.y);if(ga<7*g)v=0;else if(ga<14*g)v=Math.min(v,p.vel)}const[ax,ay]=verso(o);if(ax*o.dx+ay*o.dy<.9)v*=.45;o.vel+=(v-o.vel)*Math.min(1,sec*1.6);v=o.vel}
    if(!cammina(o,v*sec)){o.fine=1;o.k=0;continue}}
   const i=o.i,f=o.t/(sl[i]||1),[dx,dy]=verso(o),q=calm?1:Math.min(1,sec*(car?5:4));o.dx+=(dx-o.dx)*q;o.dy+=(dy-o.dy)*q;let l=Math.hypot(o.dx,o.dy);if(l<.05){o.dx=dx;o.dy=dy;l=1}o.dx/=l;o.dy/=l;
   let la;if(car)la=ef[o.e]&1?(o.cor-(Math.min(3,ef[o.e]>>4||1)-1)/2)*3.1:CORS;else{const c=ec[o.e];la=c<8?LAT[c]*(o.l<0?-1:1)+o.l*.5:o.l*(ef[o.e]&8?1.6:.9)}o.la=o.la==null?la:o.la+(la-o.la)*Math.min(1,sec*1.5);
   const x=o.x=XY[i*2]+(XY[i*2+2]-XY[i*2])*f+o.dy*o.la,y=o.y=XY[i*2+1]+(XY[i*2+3]-XY[i*2+1])*f-o.dx*o.la,z=quotaZ(o,x,y);let p=0;if(car&&!(ef[o.e]&2))p=lim((hgt(x+o.dx*2,y+o.dy*2)-hgt(x-o.dx*2,y-o.dy*2))/4,-.3,.3);
   metti(m,w,x,y,z+.12,o.dx,o.dy,p,g*o.k*(car?1:o.h));col[w*3]=o.c.r;col[w*3+1]=o.c.g;col[w*3+2]=o.c.b;w++}
  m.count=w;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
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
 // ---------- navi da crociera alla Stazione Marittima. Misure delle navi indicative: lunghezza, larghezza
 const NAVI={'Artemis':[60,11],'Athena':[60,11],'Wind Spirit':[134,16],'Marina':[239,32],'MSC Splendida':[333,38],'Allura':[241,32],'Sonata':[241,32],'Aurelia':[181,25],'Norwegian Aura':[344,42],'Marella Discovery 2':[264,32],'Marella Explorer':[262,32],'Enchanted Princess':[330,38],'Oosterdam':[285,32],'Mein Schiff 4':[293,36],'AIDAblu':[253,32],'Queen Elizabeth':[294,32],'Disney Wish':[341,39],'Azura':[290,36],'Aroya':[335,40],'Seven Seas Prestige':[257,33],'Amangati':[183,23],'Orient Express Corinthian':[220,25],'Silver Spirit':[211,27],'Silver Nova':[244,30],'Silver Dawn':[213,27],'Amera':[205,28],'Costa Deliziosa':[294,32]};
 // ormeggi: spigolo a terra, direzione del molo, verso l'acqua. Il calendario non dice il molo: prima il lato nord-est, poi il sud-ovest
 const MOLI=[[[7359,4893],[-.711,.703],[.703,.711]],[[7278,4808],[-.654,.756],[-.756,-.654]]];
 function nave(L,W){const f=forma(),hs=L>240?9.5:L>120?6.5:3.6,pi=L>300?10:L>240?8:L>180?6:L>120?3:2,dk=2.9,s=new THREE.Shape(),a=L/2,w=W/2;s.moveTo(-a,-w*.82);s.lineTo(-a*.9,-w);s.lineTo(a*.55,-w);s.quadraticCurveTo(a*.86,-w*.7,a,0);s.quadraticCurveTo(a*.86,w*.7,a*.55,w);s.lineTo(-a*.9,w);s.lineTo(-a,w*.82);
  const g=new THREE.ExtrudeGeometry(s,{depth:hs+.8,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);g.translate(0,-.8,0);f.add(g,'#eef1f4');f.box(-L*.02,hs*.42,0,L*.8,.9,W+.06,'#5d6570');
  for(let i=0;i<pi;i++){const k=1-i*.022,l=L*(.8-i*.012-(i>pi-3?.16:0)),x=-L*.055-i*L*.004;f.box(x,hs+i*dk,0,l,dk-.35,W*.93*k,'#f7f8fa');f.box(x,hs+i*dk+dk-.35,0,l+1,.35,W*.97*k,'#dfe3e8');f.box(x,hs+i*dk+.75,0,l-2,1.15,W*.93*k+.12,'#66707b')}
  const t=hs+pi*dk;f.box(L*.2,t,0,L*.05,dk,W*.9,'#f7f8fa');f.box(L*.2,t+.8,0,L*.05+.2,1.2,W*.9+.2,'#49515b');f.box(-L*.24,t,0,L*.055,L>120?8:3,W*.36,'#4b525b',.8);f.box(L*.14,t,0,.6,L>120?9:5,.6,'#c6cbd1');
  if(L>180)for(const z of[-1,1])for(let i=0;i<Math.round(L/22);i++)f.box(-L*.36+i*15,hs+.2,z*(W/2+.1),9,2,2,'#c9ced4');
  const m=new THREE.Mesh(f.fine(),mat);m.castShadow=m.receiveShadow=true;return m}
 const porto=new THREE.Group();T.s.add(porto);let chiave='';
 const roma=d=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(q=>[q.type,q.value]));return{g:`${p.year}-${p.month}-${p.day}`,o:`${p.hour}:${p.minute}`,h:+p.hour+p.minute/60}};
 // scali senza orario: in porto di giorno non è detto, quindi non si disegnano
 function navi(quando=new Date()){const r=roma(quando),qui=D.navi.filter(v=>v[0]===r.g&&v[1]&&v[2]&&v[1]<=r.o&&r.o<v[2]),dopo=D.navi.find(v=>v[0]>r.g||v[0]===r.g&&v[1]&&v[1]>r.o),k=qui.map(v=>v.join()).join('|');let cambia=false;
  if(k!==chiave){chiave=k;cambia=true;for(const m of[...porto.children]){porto.remove(m);m.geometry.dispose()}qui.slice(0,2).forEach((v,i)=>{const[L,W]=NAVI[v[3]]||[200,28],[c,d,o]=MOLI[i],t=14+L/2,u=W/2+3,m=nave(L,W);m.position.set(c[0]+d[0]*t+o[0]*u,-.6+.2,-(c[1]+d[1]*t+o[1]*u));m.rotation.y=Math.atan2(d[1],d[0]);m.userData={nome:v[3],fino:v[2],x:m.position.x,y:-m.position.z};porto.add(m)})}
  return{qui,dopo,cambia,nomi:porto.children.map(m=>m.userData)}}
 // ---------- un passo: restituisce true se qualcosa si è mosso
 let conto=0;function passo(dt,on,ora){const vA=on&&st.d<1700,vP=on&&st.d<1150;auto.visible=vA;ped.visible=vP;if(!vA&&!vP){if(AU.length||PE.length){AU.length=PE.length=0;auto.count=ped.count=0;cand.x=1e9}return false}scegli();if(vA)muovi(AU,1,NA,ora,dt);if(vP)muovi(PE,0,NP,ora,dt);else PE.length=0;conto++;return !calm||conto<40}
 return{passo,navi,stima,aggancia,segui,disegnaBus,capolinea,roma,bus,palina,traghetto,fermate:{x:i=>FP[i*2],y:i=>FP[i*2+1],nome:i=>Q.fn[i],id:i=>Q.fi[i],indice:f=>fi.get(f),n:Q.fi.length},stato:()=>({auto:AU.length,persone:PE.length})}}
