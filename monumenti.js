// chiese e monumenti modellati a mano sulle foto libere di Wikimedia Commons. Piante e posizioni dalla Carta tecnica regionale; le misure in alzato sono stimate dalle foto.
// QUOTE: altezze corrette dei volumi; SENZA_TETTO: niente falde generate; NUDI: niente finestre generate
const QUOTE={6416:1.2,6418:28.5,6404:14.5,6403:17.5,6405:17.5,6737:25,6460:19.5,4008:26,19972:3,19973:3,19974:3,19975:3,19976:3,6987:.9,6639:9.5,7135:22.8},
 SENZA_TETTO=new Set([6416,6417,6418,7183,7186,7187,7188,6403,6404,6405,7133,7135,6737,6738,6798,6733,6740,7902,7848,9977,9978,10671,10615,6460,6499,6399,4006,4008,17026,17074,17075,17076,17077,17078,17079,19972,19973,19974,19975,19976,6987,6639,6979,7759,5968]),
 NUDI=new Set([7133,6416,6418,7187,7183,7186,7188,6403,6404,6405,7135,6737,6740,6798,7848,7902,9978,10671,4006,4008,6460,6987,6639,6733,19972,19973,19974,19975,19976,7759,5968,6979,17026]);
function monumenti(T,B,hgt){
 const W={pietra:[],tetto:[],rame:[],buio:[],telaio:[]},nomi=new Map(),ini=new Uint32Array(B.cnt.length+1);for(let i=0;i<B.cnt.length;i++)ini[i+1]=ini[i]+B.cnt[i];
 const base=e=>B.z[e]/10-10,alto=e=>B.h[e]/10;
 // un monumento: origine, asse (verso l'esterno della facciata), quota; u lungo l'asse, v a sinistra
 const M=(nome,ids,o,d,z0)=>{const L=Math.hypot(...d),dx=d[0]/L,dy=d[1]/L;for(const e of ids)nomi.set(e,nome);
  const w=(u,v,z)=>[o[0]+u*dx-v*dy,z0+z,-(o[1]+u*dy+v*dx)];
  const tri=(m,a,b,c)=>W[m].push(w(...a),w(...b),w(...c)),quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d)};
  const k={w,tri,quad};
  // tronco di piramide; con lati uguali è una scatola, con 0 una piramide. a = rotazione in gradi
  k.tronco=(u,v,z,lu,lv,lu2,lv2,h,m='pietra',a=0)=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),p=(x,y,q)=>[u+x*c-y*s,v+x*s+y*c,q],g=(x,y,q)=>[[-x,-y],[x,-y],[x,y],[-x,y]].map(r=>p(r[0]/2,r[1]/2,q)),A=g(lu,lv,z),C=g(lu2,lv2,z+h);for(let i=0;i<4;i++){const j=(i+1)%4;quad(m,A[i],A[j],C[j],C[i])}if(lu2*lv2>0)quad(m,C[0],C[1],C[2],C[3])};
  k.box=(u,v,z,lu,lv,h,m,a)=>k.tronco(u,v,z,lu,lv,lu,lv,h,m,a);
  // tetto a due falde con timpani; asse 'u' o 'v' = direzione del colmo
  k.falde=(u,v,z,lu,lv,h,asse='u',m='tetto',sp=.35)=>{const U=lu/2,V=lv/2,p=asse==='u'?(s,t,q)=>[u+s*U,v+t*V,q]:(s,t,q)=>[u+t*U,v+s*V,q];for(const s of[-1,1])tri('pietra',p(s,-1,z),p(s,1,z),p(s,0,z+h));for(const t of[-1,1])quad(m,p(-1,t,z),p(1,t,z),p(1,0,z+h+sp*.3),p(-1,0,z+h+sp*.3))};
  // timpano classico: cornice sporgente e campo rientrante
  k.frontone=(u,v,z,lu,lv,h)=>{k.box(u,v,z,lu+.5,lv+.8,.5);k.falde(u,v,z+.5,lu,lv,h-.5,'u','pietra');const c=.45;for(const s of[-1,1])quad('pietra',[u+lu/2+.3,v+s*lv/2+s*.4,z+.5],[u+lu/2+.3,v,z+h+.35],[u+lu/2+.3,v,z+h-c],[u+lu/2+.3,v+s*(lv/2-1.6),z+.5])};
  k.cil=(u,v,z,r,r2,h,m='pietra',n=20,tappo=1,a=0)=>{for(let i=0;i<n;i++){const p=(i+a)/n*2*Math.PI,q=(i+1+a)/n*2*Math.PI,A=[u+r*Math.cos(p),v+r*Math.sin(p),z],C=[u+r*Math.cos(q),v+r*Math.sin(q),z],D=[u+r2*Math.cos(q),v+r2*Math.sin(q),z+h],E=[u+r2*Math.cos(p),v+r2*Math.sin(p),z+h];quad(m,A,C,D,E);if(tappo&&r2)tri(m,E,D,[u,v,z+h])}};
  // cupola a spicchi, con costoloni
  k.cup=(u,v,z,r,h,m='rame',n=24,cost=0)=>{const J=8;for(let j=0;j<J;j++){const f=j/J*Math.PI/2,g=(j+1)/J*Math.PI/2;k.cil(u,v,z+h*Math.sin(f),r*Math.cos(f),r*Math.cos(g)+(j===J-1?1e-3:0),h*(Math.sin(g)-Math.sin(f)),m,n,0)}
   for(let i=0;i<cost;i++){const a=i/cost*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=.09*Math.sqrt(r);for(let j=0;j<J;j++){const P=f=>{const R=(r+.14)*Math.cos(f),Z=z+(h+.1)*Math.sin(f);return[[u+R*c-e*s,v+R*s+e*c,Z],[u+R*c+e*s,v+R*s-e*c,Z]]},[A,C]=P(j/J*Math.PI/2),[D,E]=P((j+1)/J*Math.PI/2);quad('tetto',A,C,E,D)}}};
  k.croce=(u,v,z,h,a=0)=>{k.cil(u,v,z-.2,.28,.28,.5,'pietra',8);k.box(u,v,z,.16,.16,h,'telaio');k.box(u,v,z+h*.62,a?h*.5:.16,a?.16:h*.5,.16,'telaio')};
  k.colonna=(u,v,z,r,h)=>{k.box(u,v,z,r*2.5,r*2.5,r*.5);k.cil(u,v,z+r*.5,r,r*.85,h-r*1.4,'pietra',12);k.box(u,v,z+h-r*.9,r*2.7,r*2.7,r*.9)};
  k.statua=(u,v,z,h)=>{k.box(u,v,z,h*.36,h*.36,h*.18);k.cil(u,v,z+h*.18,h*.15,h*.1,h*.62,'pietra',7);k.cil(u,v,z+h*.8,h*.075,h*.06,h*.2,'pietra',7)};
  // piano verticale rivolto verso l'angolo a (0 = davanti, 90 = sinistra); P = contorno [larghezza, quota]
  const piano=(m,u,v,a,P,f)=>{const A=a*Math.PI/180,c=Math.cos(A),s=Math.sin(A),q=([x,z])=>[u+f*c-x*s,v+f*s+x*c,z],g=[P.reduce((t,p)=>t+p[0],0)/P.length,P.reduce((t,p)=>t+p[1],0)/P.length];for(let i=0;i<P.length;i++)tri(m,q(P[i]),q(P[(i+1)%P.length]),q(g))};
  k.piano=piano;
  const arcoP=(w,z,h,og)=>{const R=w/2,P=[[-R,z],[R,z]];if(og){const H=h-w*.95;for(let i=0;i<=5;i++){const f=i/5*Math.PI/3;P.push([-R+w*Math.cos(f),z+H+w*Math.sin(f)])}for(let i=4;i>=0;i--){const f=i/5*Math.PI/3;P.push([R-w*Math.cos(f),z+H+w*Math.sin(f)])}}else for(let i=0;i<=10;i++){const f=i/10*Math.PI;P.push([R*Math.cos(f),z+h-R+R*Math.sin(f)])}return P};
  k.arco=(u,v,z,w,h,a=0,og=0,m='buio')=>{const e=Math.min(.32,w*.2);piano('telaio',u,v,a,arcoP(w+2*e,z,h+e,og),.1);piano(m,u,v,a,arcoP(w,z,h,og),.16)};
  k.fin=(u,v,z,w,h,a=0,cap=0)=>{const r=(W,A,C)=>[[-W/2,A],[W/2,A],[W/2,C],[-W/2,C]];piano('telaio',u,v,a,r(w+.5,z-.15,z+h+.25),.1);piano('buio',u,v,a,r(w,z,z+h),.16);if(cap)piano('pietra',u,v,a,[[-w*.85,z+h+.4],[w*.85,z+h+.4],[0,z+h+.4+w*.45]],.2)};
  k.lesena=(u,v,z,w,h,a=0,m='pietra')=>{const A=a*Math.PI/180;k.box(u+.12*Math.cos(A),v+.12*Math.sin(A),z,w,.5,h,m,a+90);k.box(u+.16*Math.cos(A),v+.16*Math.sin(A),z+h-.6,w*1.3,.7,.6,'pietra',a+90)};
  k.rosone=(u,v,z,r,a=0,petali=8)=>{const c=(R,n=28,x=0,y=0)=>Array.from({length:n},(_,i)=>[x+R*Math.cos(i/n*2*Math.PI),z+y+R*Math.sin(i/n*2*Math.PI)]);piano('telaio',u,v,a,c(r),.14);piano('pietra',u,v,a,c(r*.9),.18);for(let i=0;i<petali;i++){const f=(i+.5)/petali*2*Math.PI;piano('buio',u,v,a,c(r*Math.min(.26,.56*Math.sin(Math.PI/petali)),14,r*.6*Math.cos(f),r*.6*Math.sin(f)),.22)}piano('buio',u,v,a,c(r*.2,14),.22)};
  k.orologio=(u,v,z,r,a=0)=>{const c=R=>Array.from({length:24},(_,i)=>[R*Math.cos(i/12*Math.PI),z+R*Math.sin(i/12*Math.PI)]);piano('telaio',u,v,a,c(r),.14);piano('pietra',u,v,a,c(r*.86),.18);piano('buio',u,v,a,[[-.07,z],[.07,z],[.07,z+r*.7],[-.07,z+r*.7]],.22);piano('buio',u,v,a,[[0,z-.07],[r*.5,z-.07],[r*.5,z+.07],[0,z+.07]],.22)};
  k.balaustra=(u,v,z,l,asse='v',h=1.1)=>{const V=asse==='v',b=(q,z,a,h,m)=>k.box(V?u:u+q,V?v+q:v,z,V?.35:a,V?a:.35,h,m);b(0,z,l,.22);b(0,z+h-.2,l,.2);for(let q=-l/2;q<=l/2+.01;q+=l/Math.max(1,Math.round(l/.55)))b(q,z+.2,.2,h-.4)};
  // cella campanaria quadrata con archi sui quattro lati
  k.cella=(u,v,z,l,h,n,w,ah,a=0,og=0)=>{k.box(u,v,z,l,l,h,'pietra',a);for(let i=0;i<4;i++){const A=a+i*90,r=A*Math.PI/180;for(let j=0;j<n;j++){const x=(j-(n-1)/2)*w*1.45;k.arco(u+l/2*Math.cos(r)-x*Math.sin(r),v+l/2*Math.sin(r)+x*Math.cos(r),z+(h-ah)*.45,w,ah,A,og)}}k.box(u,v,z-.25,l+.5,l+.5,.35,'pietra',a);k.box(u,v,z+h-.3,l+.8,l+.8,.45,'pietra',a)};
  k.lati=(e,f)=>{const s=ini[e],n=B.cnt[e];for(let q=0;q<n;q++){const i=s+q,j=i+B.we[i],p=h=>[B.ox[e]+B.rx[h]/20,B.oy[e]+B.ry[h]/20],a=p(i),b=p(j);f(a,b,Math.hypot(b[0]-a[0],b[1]-a[1]))}};
  return k};
 // merlatura lungo il contorno di un volume
 const merli=(e,h=1.1,p=1.5,sp=.5)=>{const z=base(e)+alto(e);M0.lati(e,(a,b,L)=>{if(L<.8)return;const k=M('',[],a,[b[0]-a[0],b[1]-a[1]],z),n=Math.max(1,Math.round(L/p));k.box(L/2,0,-.9,L+.3,.7,.5);k.box(L/2,0,0,L,sp,.55);for(let i=0;i<n;i++)k.box((i+.5)*L/n,0,.55,L/n*.55,sp,h-.55)})},M0=M('',[],[0,0],[1,0],0);
 // archi o finestre ripetute sui lati esterni di un volume
 const aperture=(e,z,w,h,p,og=0,min=3)=>M0.lati(e,(a,b,L)=>{if(L<min)return;const k=M('',[],a,[b[0]-a[0],b[1]-a[1]],base(e)),n=Math.max(1,Math.round(L/p));for(let i=0;i<n;i++)k.arco((i+.5)*L/n,0,z,w,h,-90,og)});
 const pt=(o,d,x,y)=>{const L=Math.hypot(...d),a=d[0]/L,b=d[1]/L;return[(x-o[0])*a+(y-o[1])*b,-(x-o[0])*b+(y-o[1])*a]};
 let k,o,d;

 // Sant'Antonio Taumaturgo (Nobile): pronao esastilo, attico con sei statue, cupola ribassata
 k=M("Chiesa di Sant'Antonio Taumaturgo",[6416,6417,6418,6464,6465],[8124.45,5058.9],[-.9237,.3832],2.2);
 for(let i=0;i<4;i++)k.box(5.6+i*.45,0,0,11.6,27.6-i*.5,1.2-i*.3);
 for(let i=0;i<6;i++){k.colonna(9.6,(i-2.5)*4.35,1.2,.85,12.4);k.lesena(0,(i-2.5)*4.35,1.2,1.5,12.4)}for(const s of[-1,1])k.colonna(4.8,s*10.9,1.2,.85,12.4);
 k.box(5.4,0,13.6,10.9,24.6,2.3);k.frontone(5.4,0,15.9,10.9,24.6,4.4);k.fin(0,0,1.2,3.2,7.5,0,1);for(const s of[-1,1])k.fin(0,s*8.7,1.2,2,5,0);
 k.box(-.4,0,21.4,1.4,28.4,.6);k.box(-.4,0,25.5,1.6,28.8,.7);k.balaustra(-.3,0,26.2,27.4);for(let i=0;i<6;i++)k.statua(-.3,(i-2.5)*4.9,26.9,2.9);
 k.falde(-35,0,25.9,67,26,2.6);k.cil(-31.9,-.4,28.2,10.7,10.7,1.2);k.cil(-31.9,-.4,29.4,10.1,10.1,.8);k.cup(-31.9,-.4,30.2,9.9,6.2,'rame',32,16);k.croce(-31.9,-.4,36.6,2.2);

 // San Spiridione: cupola su tamburo, calotte sui bracci, torrette a nord
 o=[8021,5055.6];d=[.921,-.389];k=M('Tempio serbo-ortodosso di San Spiridione',[7183,7186,7187,7188],o,d,1.8);
 k.box(0,0,24.9,15,15,.7);k.cil(0,0,25.6,7.1,7.1,4.2,'pietra',32);for(let i=0;i<16;i++){const a=i*22.5,r=a*Math.PI/180;k.arco(7.05*Math.cos(r),7.05*Math.sin(r),26.3,1.35,2.7,a)}k.cil(0,0,29.6,7.5,7.5,.5,'pietra',32);k.cup(0,0,30.1,7.2,5.8,'rame',32,16);k.croce(0,0,36.2,2.2,1);
 for(const s of[1,-1]){k.box(-1,s*9.6,15,13.6,11,.4);k.cil(-1,s*9.4,15.2,6,6,1.1,'pietra',28);k.cup(-1,s*9.4,16.3,5.8,4.7,'rame',28,14);k.croce(-1,s*9.4,21,1.2)
  const y=s*15.7,a=s*90;k.box(-1,y-.35*s,14.5,18.6,1,.8);k.box(-1,y-.35*s,4.6,18.6,.9,.4);k.arco(-1,y,.2,2.6,4.8,a);for(const x of[-2.1,.1])k.arco(x,y,7.4,1.3,3.8,a);for(const x of[-6,4])k.arco(x,y,7.2,1.6,4.2,a)}
 for(const[x,y]of[[-10,8.3],[7.9,8.3]]){k.cil(x,y,0,2.5,2.5,23.6,'pietra',12);k.cil(x,y,23.6,2.85,2.85,.5,'pietra',12);k.cil(x,y,24.1,2.3,2.3,3.8,'pietra',8);for(let i=0;i<8;i++){const a=i*45+22.5,r=a*Math.PI/180;k.arco(x+2.13*Math.cos(r),y+2.13*Math.sin(r),24.5,1.05,2.9,a)}k.cil(x,y,27.9,2.7,2.7,.4,'pietra',12);k.cup(x,y,28.3,2.5,1.9,'rame',16,8);k.croce(x,y,30.3,1.1,1)}
 k.cil(16,0,21.3,6.3,6.3,.8,'pietra',28);k.cup(16,0,22.1,6,4.6,'rame',28,14);
 k.falde(-12.5,-.4,21.5,9.6,16.6,5.2,'u','rame');k.box(-17.1,-.4,20.9,.7,17,.7);k.arco(-17,-.4,.3,2.8,5.4,180);for(const y of[-5.4,4.6])k.arco(-17,y,.3,1.8,4.2,180);k.box(-17.1,-.4,9.6,.6,17,.45);for(const y of[-3.2,-.4,2.4])k.arco(-17,y,12.6,1.9,y===-.4?6.4:5.2,180);for(const s of[1,-1])for(const x of[-14.6,-12.2])k.arco(x,s*8-.4,11,1.1,3.6,s*90);

 // San Nicolò dei Greci (Pertsch): facciata con frontone fra due campanili
 k=M('Chiesa di San Nicolò dei Greci',[6403,6404,6405],[7703.85,5073.6],[-.9187,.3948],.8);
 k.box(-.3,0,12.9,1.2,25.2,1.6);k.frontone(-1.4,0,14.5,2.6,24.6,4);k.falde(-16,0,14.5,27,16.5,3.6);for(const y of[-11.6,-7.4,-3.1,3.1,7.4,11.6])k.lesena(0,y,1,1.15,11.9);k.box(.1,0,0,.6,24.9,1);
 k.fin(0,0,.4,2.3,4.6,0,1);k.arco(0,0,10,3,1.6);for(const y of[-9.5,-5.2,5.2,9.5])k.fin(0,y,5,1.5,3.3,0,1);k.fin(0,0,7,2.6,1.7);
 for(const y of[9.3,-9.6]){k.box(-2.8,y,17.1,6.3,6.3,.5);k.balaustra(.2,y,17.6,5.8,'v',.9);k.cella(-2.8,y,17.6,4.9,6.4,1,1.7,3.5);for(const a of[0,90,180,270]){const r=a*Math.PI/180;k.orologio(-2.8+2.45*Math.cos(r),y+2.45*Math.sin(r),22.7,.7,a)}k.cup(-2.8,y,24.1,3.1,2.6,'rame',8,8);k.cil(-2.8,y,26.5,.5,.2,.9,'rame',8);k.croce(-2.8,y,27.4,1.4)}k.croce(-.4,0,19,1.6);

 // Cattedrale di San Giusto: navata a capanna, rosone, campanile tozzo
 k=M('Cattedrale di San Giusto',[7133,7135,7136,6588,6589,7137],[7926,4506],[-1,.02],61.6);
 k.falde(-17,-3.3,13.5,33.5,19.2,4.6);k.cil(-40,1,13.5,6.6,.1,3,'tetto',18,0);k.rosone(.05,1.7,9.3,3.1,0,12);k.arco(0,1.7,0,2.4,4.4);k.arco(0,5.2,0,1.4,3);k.arco(0,-1.7,0,1.4,3);k.fin(0,1.7,14,1,1.5);for(const x of[-5,-11,-17,-28,-33])for(const s of[-1,1])k.arco(x,-3.3+s*(9.62),10.7,.9,1.7,s*90);
 {const[u,v]=pt([7926,4506],[-1,.02],7924.1,4518.7);k.box(u,v,16.2,10.4,10.4,.3);k.cil(u,v,0,0,0,0);for(let i=0;i<4;i++){const a=i*90,r=a*Math.PI/180;for(const x of[-3,0,3])k.arco(u+5.02*Math.cos(r)-x*Math.sin(r),v+5.02*Math.sin(r)+x*Math.cos(r),17.4,1.75,3.5,a);k.arco(u+5.02*Math.cos(r),v+5.02*Math.sin(r),10.6,.9,2.2,a)}k.tronco(u,v,23,11.4,11.4,0,0,2.7,'tetto')}
 {const[u,v]=pt([7926,4506],[-1,.02],7950.4,4497.8);k.cil(u,v,9.5,3.9,3.9,5.2,'pietra',8);k.cil(u,v,14.7,4.4,.1,1.9,'tetto',8,0)}

 // Santa Maria Maggiore: facciata barocca a due ordini, cupola ottagona
 o=[7703.4,4701];d=[-.067,.998];k=M('Chiesa di Santa Maria Maggiore',[6737,6738,6798,6799,6800],o,d,18.4);
 k.box(-.2,0,0,1.6,28.6,20.3);k.box(0,0,10.6,2.4,29.4,1.3);k.box(0,0,19.8,2.4,29.6,1.2);for(const z of[[1,9.6],[11.9,7.9]]){for(const y of[-13.1,-10.6,-5.6,-3.6,3.6,5.6,10.6,13.1])k.lesena(.6,y,z[0],1.3,z[1],0,'telaio')}
 k.box(0,0,21,1.8,13.5,1.2);k.frontone(0,0,22.2,1.8,12.6,3);k.croce(0,0,25.6,2);k.arco(.6,0,.3,2.8,5.4);k.arco(.6,0,6.6,2.2,3.4);k.arco(.6,0,12.8,2.6,5.4);for(const y of[-8.1,8.1]){k.arco(.6,y,1,1.7,3.4);k.arco(.6,y,6.6,1.5,2.4);k.arco(.6,y,13.4,1.7,3.4)}for(const s of[-1,1])k.statua(0,s*13,21,2.2);
 k.falde(-23,0,19.5,43,25.5,4.6);{const[u,v]=pt(o,d,7705.4,4672.1);k.cil(u,v,19.5,7.8,7.8,5.2,'pietra',8,1,.5);for(let i=0;i<8;i++){const a=i*45,r=a*Math.PI/180;k.arco(u+7.2*Math.cos(r),v+7.2*Math.sin(r),20.8,1.8,2.9,a)}k.cil(u,v,24.7,8.2,8.2,.4,'pietra',8,1,.5);k.cil(u,v,25.1,8,1.5,4,'tetto',8,1,.5);k.cil(u,v,29.1,1.3,1.3,2.2,'pietra',8);k.cup(u,v,31.3,1.5,1.2,'rame',8);k.croce(u,v,32.5,1.3)}
 {const[u,v]=pt(o,d,7716.4,4656.4);k.cella(u,v,30.4,6.1,5.6,2,1.3,3.2);k.tronco(u,v,36.2,7,7,0,0,3.2,'tetto')}

 // San Silvestro: aula romanica in pietra, rosone, campanile con bifore
 o=[7675,4703.6];d=[-.46,.888];k=M('Basilica di San Silvestro',[6733,6740],o,d,13);
 k.falde(0,-.2,8.1,16.6,15.9,4.2);k.rosone(8.1,-.2,7.9,1.7,0,8);k.fin(8.1,-.2,10.6,.7,.8);for(const y of[-5,4.6])k.arco(8.1,y,2.4,.9,2.4);k.rosone(-8.4,-.2,8,.8,180,4);for(const y of[-5,4.6])k.fin(-8.4,y,3,1,1.7,180);
 {const[u,v]=pt(o,d,7681.8,4705.4);k.cella(u,v,14.4,4.2,3.9,2,.95,2.5);k.tronco(u,v,18.4,5.2,5.2,0,0,1.9,'tetto');k.arco(u,v-2.15,.2,1.6,3.4,-90)}

 // Chiesa evangelica luterana: neogotica, guglia traforata
 o=[7935.5,5438.3];d=[-.365,-.931];k=M('Chiesa evangelica luterana',[7848,7902,8162,8163],o,d,1.3);
 k.falde(-12.5,0,13.7,25,10.6,8.6);for(const s of[-1,1]){k.falde(-3.4,s*6.6,11.5,7,6.4,7.4);k.falde(-14,s*7.5,13.7,15,4.4,.1);k.arco(.1,s*6.6,4.4,1.9,6.6,0,1);for(const x of[-9,-13.5,-18])k.arco(x,s*9.6,3.4,1.5,7.2,s*90,1);for(const y of[3.4,9.7])k.tronco(.1,s*y,0,1,1,.7,.7,13.5),k.tronco(.1,s*y,13.5,.9,.9,0,0,3);for(const x of[-6.8,-11.2,-15.8,-20.4])k.tronco(x,s*9.9,0,.8,1.1,.6,.5,12),k.tronco(x,s*9.9,12,.7,.7,0,0,2.4);k.croce(.2,s*6.6,18.9,.9)}
 k.box(1.2,0,0,6,6.6,19);k.falde(2.4,0,18.6,3.8,6.8,5.4);k.arco(4.25,0,9.6,2.6,6.6,0,1);k.falde(4.6,0,5.6,2.4,4.6,3.8,'u','pietra');k.box(4.4,0,0,2,4.6,5.6);k.arco(5.45,0,.3,2.4,5.2,0,1);for(const s of[-1,1])for(const x of[4.2,-1.6])k.tronco(x,s*3.3,0,1.2,1.2,.8,.8,20),k.tronco(x,s*3.3,20,1,1,0,0,4);
 k.cil(1.2,0,19,3.3,3,6.4,'pietra',8,1,.5);k.cil(1.2,0,25.2,3.5,3.5,.5,'pietra',8,1,.5);k.cil(1.2,0,25.7,2.5,2.4,7.6,'pietra',8,1,.5);for(let i=0;i<8;i++){const a=i*45,r=a*Math.PI/180,q=r+Math.PI/8;k.arco(1.2+2.28*Math.cos(r),2.28*Math.sin(r),26.2,1.15,6.2,a,1);k.arco(1.2+2.95*Math.cos(r),2.95*Math.sin(r),20.6,.9,3.6,a,1);k.tronco(1.2+2.9*Math.cos(q),2.9*Math.sin(q),25.7,.55,.55,.45,.45,7.8);k.tronco(1.2+2.9*Math.cos(q),2.9*Math.sin(q),33.5,.6,.6,0,0,2.4)}
 k.cil(1.2,0,33.3,2.55,.12,13.5,'pietra',8,0,.5);for(let i=0;i<8;i++)for(let j=1;j<8;j++){const q=(i+.5)*Math.PI/4,R=2.6*(1-j/8.6);k.tronco(1.2+R*Math.cos(q),R*Math.sin(q),33.3+j*1.62,.32,.32,0,0,.6)}k.croce(1.2,0,46.8,1.3);

 // Sinagoga (Berlam): grande parete col rosone, torre merlata, calotta dell'abside
 o=[8548.75,5256.1];d=[-.528,.849];k=M('Sinagoga di Trieste',[9977,9978,9979,10671,10615],o,d,7.4);
 k.rosone(0,1.2,18.4,5.3,0,6);k.box(-.1,0,26.6,.9,27.9,1.6);for(let i=0;i<9;i++)k.fin(0,-11.6+i*2.9,24.9,.3,1.1);k.arco(0,-9.6,.2,2.2,4.6);k.arco(0,0,.2,2.6,5.2);k.fin(0,0,9.2,1.9,1.8);
 k.box(-13.5,0,28.2,24,24.6,1.3);k.tronco(-13.5,0,29.5,21,21.5,13,13.5,3.2,'tetto');
 {const[u,v]=pt(o,d,8542.3,5236);k.box(u,v,30.6,16.6,10.5,.5);k.arco(u,v+5,17,5.6,9.4,90);k.arco(u,v+5,.2,3.6,7.6,90);k.box(u,v+4.9,12.4,10,.7,.6);for(const s of[-1,1])k.arco(u+s*5.5,v+5,20,1.1,3,90)}
 for(const e of[9978])merli(e,1.8,2);k.cil(-13.4,-14.4,14.3,7.2,7.2,3.2,'pietra',28);for(let i=0;i<9;i++){const a=-160+i*17.5,r=a*Math.PI/180;k.arco(-13.4+7.15*Math.cos(r),-14.4+7.15*Math.sin(r),14.9,.9,1.9,a)}k.cup(-13.4,-14.4,17.5,7,4.6,'rame',28,14);

 // Palazzo Carciotti: colonne giganti, attico con statue, cupola di rame
 o=[7735.4,5174];d=[-.934,.357];k=M('Palazzo Carciotti',[6453,6460],o,d,.7);
 for(let i=0;i<6;i++){k.box(1.1,(i-2.5)*2.75,0,1.6,1.6,4.6);k.colonna(1.1,(i-2.5)*2.75,4.6,.56,9.2)}k.box(.8,0,13.8,2.4,16,1.9);k.box(.8,0,4.2,2.4,16,.4);
 for(const y of[-4,0,4])k.arco(-.6,y,16.2,1.5,2.6);k.balaustra(-.7,0,19.5,9.6,'v',.9);k.cil(-6.8,.1,19.5,5.5,5.5,3.6,'pietra',28);for(let i=0;i<12;i++){const r=i*Math.PI/6;k.arco(-6.8+5.45*Math.cos(r),.1+5.45*Math.sin(r),20.3,1,2,i*30)}k.cil(-6.8,.1,23,5.8,5.8,.5,'pietra',28);k.cup(-6.8,.1,23.5,5.5,5,'rame',28,14);k.cil(-6.8,.1,28.4,.5,.3,1.2,'rame',8);

 // Torre del Municipio
 {const c=[7635.3,4840.5];k=M('Palazzo del Municipio',[6498,6499],c,[-.586,.81],.7);k.box(0,0,37.3,7.9,10.7,.8);k.tronco(0,0,38.1,6.4,9,3.2,4.4,3.2,'rame');k.box(0,0,41.3,2,2.6,1.8);k.tronco(0,0,43.1,2.6,3.2,0,0,2,'rame');k.croce(0,0,45,1.6)}

 // Teatro Verdi: gruppo scultoreo verso la piazza, copertura a botte scura verso il mare
 o=[7664.5,4976.7];d=[.607,-.794];k=M('Teatro Verdi',[6399],o,d,.7);
 k.tronco(-51,0,18.9,32,44.4,25,36,4.6,'buio');k.tronco(-51,0,23.5,25,36,17,27,1.6,'buio');k.tronco(-17.6,0,18.9,33,44,23,30,3.4,'tetto');
 k.box(-.8,0,18.9,1.6,13,1.2);k.tronco(-.8,0,20.1,1.5,10,1.2,5,1.1);k.statua(-.8,0,21.2,3.4);for(const s of[-1,1])k.statua(-.8,s*3.4,20.4,2.2);

 // Lanterna: torre rastremata sul bastione
 k=M('Lanterna',[4006,4008],[6665.1,4820.6],[0,-1],2);k.cil(0,0,7.1,3.75,3.15,18.4,'pietra',24);k.box(0,0,0,0,0,0);k.cil(0,0,25.5,3.2,3.9,1.1,'pietra',24);k.cil(0,0,26.6,3.9,3.9,.9,'pietra',24);k.cil(0,0,27.5,2.3,2.3,3.1,'buio',10);for(let i=0;i<10;i++){const r=i*Math.PI/5;k.box(2.3*Math.cos(r),2.3*Math.sin(r),27.5,.16,.16,3.1,'telaio')}k.cil(0,0,30.6,2.6,.3,1.5,'rame',10);k.cil(0,0,32.1,.15,.1,1.4,'telaio',6);for(const z of[12,17,22])k.fin(3.45-(z-12)*.03,0,z,.6,1.2);
 M0.lati(4006,(a,b,L)=>{if(L>2&&L<9){const q=M('',[],a,[b[0]-a[0],b[1]-a[1]],2);q.fin(L/2,0,.8,.9,1.5,-90);q.fin(L/2,0,4.4,.9,.8,-90);q.box(L/2,0,6.5,L+.2,.7,.5);q.box(L/2,0,3.4,L+.1,.5,.3)}});

 // Faro della Vittoria (Berlam): basamento a gradoni, colonna scanalata, coffa, lanterna e Vittoria alata
 {const z=hgt(6790,7760);k=M('Faro della Vittoria',[],[6790,7760],[-.55,-.83],z-1);for(let i=0;i<7;i++)k.box(0,0,i*.75,24-i*1.3,24-i*1.3,.75);k.tronco(0,0,5.2,13.6,13.6,11.6,11.6,8);k.cil(0,0,5.2,8.2,7.4,8,'pietra',28);k.cil(0,0,13.2,7.6,7.6,.8,'pietra',28);k.cil(0,0,14,6,5.4,5,'pietra',28);k.cil(0,0,18.2,5.4,6.1,.8,'pietra',28);k.cil(0,0,19,6.1,6.1,1.1,'pietra',28);k.tronco(4.6,0,5.2,6,6.4,3,4,15);k.statua(5.2,0,20.2,8.4);
  k.cil(0,0,20.1,4.3,3.5,31,'pietra',24);for(let i=0;i<16;i++){const q=i*Math.PI/8;k.tri('telaio',[4.36*Math.cos(q-.06),4.36*Math.sin(q-.06),21],[4.36*Math.cos(q+.06),4.36*Math.sin(q+.06),21],[3.58*Math.cos(q),3.58*Math.sin(q),50])}
  k.cil(0,0,50.6,3.6,5,1.8,'pietra',24);k.cil(0,0,52.4,5,5,1.2,'pietra',24);k.cil(0,0,53.6,2.7,2.7,4,'rame',16);for(let i=0;i<10;i++){const r=i*Math.PI/5;k.arco(2.66*Math.cos(r),2.66*Math.sin(r),54.1,1,2.8,i*36)}k.cup(0,0,57.6,2.9,2.4,'rame',16,8);k.cil(0,0,59.8,.8,.5,5,'rame',8);k.cil(0,0,64.8,.45,.4,1,'rame',8);for(const s of[-1,1])k.tri('rame',[0,s*.4,63.6],[-.6,s*3,67.4],[-.4,s*.9,61.4])}

 // Castello di Miramare: merli su tutti i corpi, torre con torrette angolari
 for(const e of[17026,17074,17075,17076,17077,17078]){nomi.set(e,'Castello di Miramare');merli(e,1.2,1.7,.5)}
 M0.lati(17026,(a,b)=>{const q=M('',[],a,[b[0]-a[0],b[1]-a[1]],3.3);q.cil(0,0,30.5,.7,1.15,2,'pietra',10);q.cil(0,0,32.5,1.15,1.15,5.6,'pietra',10);q.cil(0,0,38.1,1.35,1.35,.4,'pietra',10);for(let i=0;i<5;i++){const r=i*Math.PI/2.5;q.box(1.1*Math.cos(r),1.1*Math.sin(r),38.5,.5,.5,.7)}});aperture(17026,28.6,1.2,3,2.6);aperture(17026,20,1.2,2.4,4);aperture(17026,11,1.2,2.4,4);k=M('',[],[3343,10793.4],[1,0],3.3);k.cil(0,0,35.8,.12,.08,7,'telaio',6);k.box(1.1,0,41.2,2,.06,1.4,'telaio');

 // Santuario di Monte Grisa: prisma trapezio in calcestruzzo, facce a triangoli
 o=[6230.5,9695.7];d=[-.445,-.896];k=M('Santuario di Monte Grisa',[19968,19969,19970,19971,19972,19973,19974,19975,19976],o,d,326);
 {const L=32,Wb=33,Wt=13,H=40,z=3,w=q=>Wb+(Wt-Wb)*q;const p=(s,q,t)=>[s*L/2,t*w(q)/2,z+H*q];for(const s of[-1,1])k.quad('pietra',p(s,0,-1),p(s,0,1),p(s,1,1),p(s,1,-1));for(const t of[-1,1])k.quad('pietra',p(-1,0,t),p(1,0,t),p(1,1,t),p(-1,1,t));k.quad('pietra',p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1));
  const n=11,a=3.3,hh=H/n;for(const s of[-1,1])for(let j=0;j<n;j++){const q0=j/n,q1=(j+1)/n,m=Math.ceil(w(q0)/a)+1;for(let i=-m;i<=m;i++){const x=(i+(j%2)/2)*a,e=.34;for(const g of[0,1]){const T3=g?[[x+a/2-a/2+e,q1],[x+a/2+a/2-e,q1],[x+a/2,q0]]:[[x-a/2+e,q0],[x+a/2-e,q0],[x,q1]],zz=T3.map(([y,q])=>{const c=(q0+q1)/2;return[s*(L/2+.12),y,z+H*(c+(q-c)*.8)]});if(zz.every(([,y,h])=>Math.abs(y)<w((h-z)/H)/2-.4))k.tri('buio',...zz)}}}
  k.croce(0,0,z+H,4,0);k.box(0,0,z-.4,L+3,Wb+3,.8);k.box(-2,-24,0,22,15,18);k.box(-2,-24,18,22.8,15.8,.6)}

 // Borsa Vecchia (Mollari): pronao dorico, frontone con orologio
 o=[7761.2,4951.6];d=[.70,-.714];k=M('Palazzo della Borsa Vecchia',[6987,6988,6989],o,d,.7);
 k.box(-7.4,-1.2,0,2.6,29,16.8);for(let i=0;i<4;i++)k.colonna(-.9,(i-1.5)*4.9,.9,.8,11.6);for(const s of[-1,1])k.colonna(-5.2,s*7.35,.9,.8,11.6);k.box(-3,0,12.5,6.2,18,2.3);k.frontone(-3,0,14.8,6.2,18,4);k.orologio(.45,0,16.9,1.1);k.fin(-6.1,0,.9,2.6,6,0,1);for(const s of[-1,1]){k.arco(-6.1,s*5,1.4,1.8,4);k.fin(-6.1,s*5,8,1.5,2.2);k.arco(-6.1,s*11.2,2,1.6,3.4);k.fin(-6.1,s*11.2,8,1.5,2.4)}k.balaustra(-6.6,-1.2,16.8,28.4);for(const y of[-14.6,12.4])k.statua(-6.6,y,17.6,2.8);

 // Tempio anglicano: tempietto con quattro colonne
 o=[7705.5,4513];d=[.757,.653];k=M('Tempio anglicano',[6639],o,d,18.5);k.falde(-8.5,0,9.5,16.6,13.5,2.6);k.box(.1,0,7.7,1.8,14,1.8);k.frontone(0,0,9.5,1.6,13.2,2.9);k.fin(-.1,0,.4,7.6,6.9);for(const y of[-6,6])k.box(.4,y,0,1,1.4,7.7);for(const y of[-3.6,-1.2,1.2,3.6])k.colonna(.5,y,.3,.46,7.4);for(const s of[-1,1])for(const x of[-4,-8,-12])k.arco(x,s*6.75,2.6,1.5,3.6,s*90);

 // Ex Pescheria: torre dell'acqua con orologio
 o=[7192.2,4689.1];d=[-.66,.75];k=M('Ex Pescheria, Salone degli Incanti',[6974,6979],o,d,1.8);k.box(0,0,24.6,8.6,8,.5);k.box(0,0,26,9.2,8.6,.9);for(let i=0;i<4;i++){const a=i*90,r=a*Math.PI/180,q=i%2?3.45:3.8;k.orologio(q*Math.cos(r),q*Math.sin(r),20.5,1.5,a);for(const z of[4,10,15])k.arco(q*Math.cos(r),q*Math.sin(r),z,1,2.2,a);for(const x of[-2.4,0,2.4])k.arco(q*Math.cos(r)-x*Math.sin(r),q*Math.sin(r)+x*Math.cos(r),23,1,1.5,a)}k.cella(0,0,27.2,4.4,3.8,1,1.6,2.6);k.cup(0,0,31.1,2.5,1.9,'rame',16,8);

 // campanili di San Giacomo e della Beata Vergine del Soccorso
 {o=[8502.8,4052.1];k=M('Chiesa di San Giacomo',[7680,7757,7758,7759],o,[.517,-.856],51.5);k.box(0,0,27.6,7.9,7.9,.5);for(let i=0;i<4;i++){const a=i*90,r=a*Math.PI/180;for(const x of[-1.3,1.3])k.arco(3.75*Math.cos(r)-x*Math.sin(r),3.75*Math.sin(r)+x*Math.cos(r),28.8,1.7,3.8,a);k.orologio(3.75*Math.cos(r),3.75*Math.sin(r),24.6,1.2,a)}k.box(0,0,33.8,8.3,8.3,.6);k.tronco(0,0,34.4,8,8,0,0,3,'tetto');k.croce(0,0,37.2,1.6)}
 {o=[7394.2,4561.3];k=M('Chiesa della Beata Vergine del Soccorso',[5965,5967,5968],o,[.9,.44],3.4);k.box(0,0,20.4,6.1,6.1,.5);for(let i=0;i<4;i++){const a=i*90,r=a*Math.PI/180;k.arco(2.75*Math.cos(r),2.75*Math.sin(r),21.4,1.7,4,a)}k.box(0,0,27.2,6.3,6.3,.6);k.cil(0,0,27.8,2.3,2.2,2.4,'pietra',8,1,.5);k.cil(0,0,30.2,2.5,.1,6.8,'pietra',8,0,.5);k.croce(0,0,36.8,1.4)}

 // Arco di Riccardo
 {const z=hgt(7667,4652);k=M('Arco di Riccardo',[],[7667,4654],[.83,.55],z-.6);for(const s of[-1,1]){k.box(0,s*2.35,0,2.1,1.15,5);k.lesena(1.05,s*2.35,0,.8,5);k.lesena(-1.05,s*2.35,0,.8,5,180)}const R=1.78;for(const u of[-1,1])for(let i=0;i<10;i++){const f=i*Math.PI/10,g=f+Math.PI/10,A=f=>[u,R*Math.cos(f),3.2+R*Math.sin(f)],C=f=>[u,2.9*Math.cos(f),Math.max(3.2,5.6)];k.quad('pietra',A(f),A(g),[u,2.9*Math.cos(g),5.6],[u,2.9*Math.cos(f),5.6]);if(u>0)k.quad('pietra',A(f),A(g),[-1,R*Math.cos(g),3.2+R*Math.sin(g)],[-1,R*Math.cos(f),3.2+R*Math.sin(f)])}k.box(0,0,5.5,2.5,6.3,.5);k.box(0,0,6,2,5.8,1.2);k.box(0,0,7.2,2.4,6.2,.35)}

 const col={pietra:'#e6e8eb',tetto:'#c6cbd1',rame:'#8e9aa8',buio:'#5d6570',telaio:'#b4bac2'},g=new THREE.Group();let n=0;
 for(const m in W){const P=new Float32Array(W[m].length*3);W[m].forEach((p,i)=>P.set(p,i*3));n+=W[m].length/3;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.computeVertexNormals();const me=new THREE.Mesh(G,T.tinta(new THREE.MeshLambertMaterial({color:col[m],side:THREE.DoubleSide})));me.castShadow=m!=='buio'&&m!=='telaio';me.receiveShadow=true;me.frustumCulled=false;g.add(me)}
 return{g,nomi,n}}
