// chiese e monumenti modellati a mano sulle foto libere di Wikimedia Commons. Piante e posizioni dalla Carta tecnica regionale; le misure in alzato sono stimate dalle foto.
// QUOTE: altezze corrette dei volumi; SENZA_TETTO: niente falde generate; NUDI: niente finestre generate (chiese, campanili, mura, resti antichi: o rilevati o lasciati ciechi)
const QUOTE={6416:1.2,6418:28.5,6404:14.5,6403:17.5,6405:17.5,6737:25,6460:19.5,4008:26,19972:3,19973:3,19974:3,19975:3,19976:3,6987:.9,6639:9.5,7135:22.8},
 SENZA_TETTO=new Set([6416,6417,6418,7183,7186,7187,7188,6403,6404,6405,7133,7135,6737,6738,6798,6733,6740,7902,7848,9977,9978,10671,10615,6460,6499,6399,4006,4008,17026,17074,17075,17076,17077,17078,17079,19972,19973,19974,19975,19976,6987,6639,6979,7759,5968,6601,6662,6753,6754,6755,7037,7039,7680,7967,7968,7969,7973,7977,9945,9949,10532,11188,11189,11264,32178,32179,32299,40303,44102,44103,44104,46604]),
 NUDI=new Set([7133,6416,6418,7187,7183,7186,7188,6403,6404,6405,7135,6737,6740,6798,7848,7902,9978,10671,4006,4008,6460,6987,6639,6733,19972,19973,19974,19975,19976,7759,5968,6979,17026,146,493,494,946,947,948,951,1453,1619,1620,1623,2086,2089,2092,2093,2094,2149,2151,2152,2153,2756,2757,3456,3457,3502,3503,3559,4005,4880,4881,4975,4984,4985,4993,5043,5044,5045,5046,5264,5275,5276,5282,5283,5284,5285,5286,5287,5368,5369,5370,5372,5375,5647,5965,5967,6126,6127,6173,6174,6180,6311,6315,6316,6417,6464,6465,6588,6589,6594,6595,6596,6597,6598,6601,6661,6662,6664,6665,6666,6738,6753,6754,6755,6799,6800,6929,6971,6972,6973,6981,7035,7036,7037,7038,7039,7090,7091,7092,7136,7584,7585,7588,7633,7680,7757,7758,7765,7940,7967,7968,7969,7973,7977,8081,8082,8083,8162,8163,8357,8485,8731,9442,9941,9944,9945,9946,9949,9950,9953,9955,9977,9979,10249,10254,10255,10256,10257,10529,10531,10532,10533,10615,11188,11189,11190,11192,11193,11194,11195,11264,11268,11269,12220,12491,12492,12493,12494,12502,12807,14656,14711,14712,14713,15325,15326,15821,15867,16021,16059,16061,17082,17084,17102,17234,17615,18133,18803,18870,19058,19059,19087,19088,19187,19357,19534,19689,19690,19749,19750,19969,19970,19971,19977,19978,19979,19980,20023,20412,20493,20599,21030,21088,21894,21895,21936,21941,22681,23083,23562,23999,24045,24046,24047,24051,24052,24089,24321,24331,24728,25668,25669,25732,25781,26786,26788,27126,27128,28833,29226,29227,29228,29229,29231,29377,29378,29656,30148,30149,30150,30201,30263,30715,30716,30717,30722,30743,31452,31663,31664,32172,32178,32179,32299,32303,32305,32684,32686,32687,32688,32785,32786,32787,33272,33273,33274,33276,33601,33648,33649,33654,33655,33656,33847,33905,34380,34381,35416,35473,35474,35939,36220,36330,36536,36711,36712,36713,37459,37789,37790,38035,38367,38368,38492,38686,38687,38688,38689,38798,38874,39066,39089,39090,39091,39092,39295,39296,39300,39670,39723,40303,40537,40570,40571,40786,40864,44004,44005,44102,44103,44104,46604,7137,10218,10219,17074,17075,17076,17077,17078]);
// VIA: volumi tolti. Sala Tripcovich, demolita; spalti di San Giusto e teatro romano, che nei dati sono blocchi pieni e qui sono ricostruiti
const VIA=[7967,7968,7969,7973,7977,44102,44103,44104,6601,6662,46604];
// scavo del teatro romano: il terreno a maglia larga coprirebbe la cavea; cortile del castello, per la sua pavimentazione. [x,y,raggio,quota]
const SCAVI=[[7890.6,4806.4,33,-.5],[8026,4562,28,70.2],[10325,5911,17,95.3]];
function monumenti(T,B,hgt){
 const W={pietra:[],tetto:[],rame:[],buio:[],telaio:[],suolo:[],corten:[]},nomi=new Map(),ini=new Uint32Array(B.cnt.length+1);for(let i=0;i<B.cnt.length;i++)ini[i+1]=ini[i]+B.cnt[i];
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
 M0.lati(17026,(a,b)=>{const q=M('',[],a,[b[0]-a[0],b[1]-a[1]],3.3);q.cil(0,0,30.5,.7,1.15,2,'pietra',10);q.cil(0,0,32.5,1.15,1.15,5.6,'pietra',10);q.cil(0,0,38.1,1.35,1.35,.4,'pietra',10);for(let i=0;i<5;i++){const r=i*Math.PI/2.5;q.box(1.1*Math.cos(r),1.1*Math.sin(r),38.5,.5,.5,.7)}});// finestre a bifora: tre ordini sopra la terrazza, più alto il piano nobile; verso il mare il piano basso
 for(const e of[17074,17075,17076,17077,17078])M0.lati(e,(a,b,L)=>{if(L<3)return;const q=M('',[],a,[b[0]-a[0],b[1]-a[1]],0),n=Math.max(1,Math.round(L/5.6));for(let i=0;i<n;i++)for(const s of L<4?[0]:[-.62,.62]){const x=(i+.5)*L/n+s;q.arco(x,0,11.7,.85,2.7,-90);q.arco(x,0,16.6,.85,3.2,-90);q.arco(x,0,22,.85,2.1,-90);if(base(e)<6)q.arco(x,0,7,.85,2,-90)}for(const z of[15.6,20.9])q.box(L/2,0,z,L+.1,.4,.3)});
 for(const[x,y]of[[3381.1,10820.4],[3399.9,10809.5],[3390.2,10793.9],[3344.3,10819.9],[3361.9,10817],[3375.4,10786.4]]){const q=M('',[],[x,y],[1,0],0);q.cil(0,0,24.2,.5,.95,1.4,'pietra',10);q.cil(0,0,25.6,.95,.95,3.6,'pietra',10);q.cil(0,0,29.2,1.15,1.15,.5,'pietra',10)}
 aperture(17026,28.6,1.2,3,2.6);aperture(17026,20,1.2,2.4,4);aperture(17026,11,1.2,2.4,4);k=M('',[],[3343,10793.4],[1,0],3.3);k.cil(0,0,35.8,.12,.08,7,'telaio',6);k.box(1.1,0,41.2,2,.06,1.4,'telaio');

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

 // ---- edifici monumentali rilevati sulle foto libere: muri ciechi dove sono ciechi, aperture solo dove ci sono
 // righe di aperture uguali lungo un muro a-b (il fuori è a destra di chi va da a a b); quote assolute
 const fila=(a,b,z,w,h,n,t='fin',mg=2)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=M('',[],a,[b[0]-a[0],b[1]-a[1]],0);for(let i=0;i<n;i++){const x=n>1?mg+(L-2*mg)*i/(n-1):L/2;t==='arco'?k.arco(x,0,z,w,h,-90):k.fin(x,0,z,w,h,-90,t==='cap')}return[k,L]};
 // mura a scarpa con cordone e parapetto: P in senso antiorario, i primi n lati guardano fuori
 const mura=(P,zt,n,{sc=.15,co=2.6,par=1.1,sp=.9,chiuso=1}={})=>{const N=P.length,E=chiuso?N:N-1,nor=i=>{const a=P[i],b=P[(i+1)%N],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/L,(a[0]-b[0])/L]};let zb=1e9;
  for(let i=0;i<E;i++)for(let q=0;q<=4;q++){const a=P[i],b=P[(i+1)%N];zb=Math.min(zb,hgt(a[0]+(b[0]-a[0])*q/4,a[1]+(b[1]-a[1])*q/4))}zb-=2;
  const zc=zt-co,off=(i,d)=>{let e=(i-1+N)%N,g=i;if(!chiuso){if(!i)e=g;if(i===N-1)g=e}const A=nor(e),C=nor(g),p=e<n?d:0,q=g<n?d:0,D=A[0]*C[1]-A[1]*C[0],P0=P[i];return Math.abs(D)<.15?[P0[0]+(A[0]*p+C[0]*q)/2,P0[1]+(A[1]*p+C[1]*q)/2]:[P0[0]+(p*C[1]-q*A[1])/D,P0[1]+(A[0]*q-C[0]*p)/D]};
  const v=(p,z)=>[p[0],z,-p[1]],Q=(m,a,b,c,d)=>W[m].push(a,b,c,a,c,d),an=(d1,z1,d2,z2,m='pietra')=>{for(let i=0;i<n;i++){const j=(i+1)%N;Q(m,v(off(i,d1),z1),v(off(j,d1),z1),v(off(j,d2),z2),v(off(i,d2),z2))}};
  an(sc*(zc-zb),zb,0,zc);an(0,zc-.1,.28,zc,'telaio');an(.28,zc,.28,zc+.35,'telaio');an(.28,zc+.35,0,zc+.45);an(0,zc+.4,0,zt);an(0,zt,-sp,zt);an(-sp,zt,-sp,zt-par);
  for(let i=n;i<E;i++){const j=(i+1)%N;Q('pietra',v(P[i],zb),v(P[j],zb),v(P[j],zt-par),v(P[i],zt-par))}if(chiuso)suolo(P,zt-par)};
 const suolo=(P,z,m='tetto')=>{for(const f of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]))for(const i of f)W[m].push([P[i][0],z,-P[i][1]])};

 // Castello di San Giusto: perimetro e quote dei parapetti dal volume regionale, cortile aperto a quota 71
 for(const e of[6594,6595,6596,6597,6598,6661,6664,6665,6666,6753,6754])nomi.set(e,'Castello di San Giusto');
 suolo([[7996,4609],[8003,4604],[8009,4598.5],[8048.5,4581.5],[8063,4579.5],[8074,4571.8],[8066,4558],[8033,4517],[8027,4524],[8017.2,4536.5],[8003.5,4527],[7992,4549],[7997.8,4551],[7996.5,4573]],71.15,'suolo');
 mura([[8004.2,4608.5],[8002.8,4617.5],[7999.9,4623.9],[7997.6,4627.7],[7994.6,4630.8],[7991.9,4632.7],[7988.1,4634.4],[7981.9,4635.8],[7976.2,4635],[7971.4,4632.1],[7967.6,4627.1],[7965.9,4620.9],[7966.4,4615.1],[7969,4609.1],[7973.2,4604.9],[7980.6,4603.2],[7980.4,4608.9],[7982,4619.5],[7994.4,4618.2],[7995.1,4611]],77.5,14,{sc:.1});
 mura([[7973.2,4605],[7974.6,4594],[7982.4,4594],[7982.4,4604.5]],77.6,2,{sc:0});
 {const z=hgt(7978.5,4593);fila([7974.6,4594],[7982.4,4594],z,2.8,4.2,1,'arco');fila([7974.6,4594],[7982.4,4594],z+5.4,.8,.8,2,'fin',2.2)}
 mura([[8073.9,4549.2],[8081,4541.9],[8082,4541.8],[8127.5,4588.3],[8126.4,4590.6],[8069.9,4601.4],[8068,4597],[8065.5,4581.8],[8067.4,4556.4]],77.6,5);
 mura([[8007.8,4504],[7977,4487.5],[7977,4471.5],[7978.9,4470.8],[7994.9,4475.2],[8028,4461.6],[8039.3,4488.5],[8027.3,4496.8],[8021.5,4491],[8016.7,4492.6]],73.2,7);
 mura([[8069,4601.4],[8055,4604],[8050.4,4586.7],[8011.1,4603.1],[8003,4606.3],[8002.1,4604.4],[8008.9,4598.8],[8048.8,4581.7],[8049.4,4583.6],[8063.1,4579.6],[8074.8,4571.4],[8078.4,4572.6],[8065.1,4581.8]],78.5,4);
 mura([[8011.1,4603.1],[8003.6,4606.1],[8002.1,4604.4],[8008.9,4598.8]],81.6,1,{sc:0,co:1,par:.5});
 mura([[8031.1,4503.6],[8067.4,4556.4],[8065.8,4562],[8035.3,4518.4],[8029.4,4522.1],[8020.4,4515.5],[8027.6,4506.8]],78.6,1);
 mura([[7982.5,4594],[7985.6,4549.4],[7999.4,4524.1],[8009.9,4503.4],[8017.1,4493],[8019.4,4491.4],[8021.1,4491.5],[8025.6,4495.4],[8031.1,4503.6]],76,8,{chiuso:0,par:0,sp:.05,co:.6,sc:.1});
 fila([7982.65,4592],[7985.6,4549.6],79.7,.8,.95,9);fila([7997.5,4573.5],[7995.8,4608.5],77.4,.95,2.5,8);fila([7997.5,4573.5],[7995.8,4608.5],73.4,.8,.9,8);
 k=M('',[],[7988,4612.8],[1,0],0);k.cil(-3,4,86.2,1.5,1.5,2.4,'pietra',14);k.cil(-3,4,88.6,1.7,.1,.8,'tetto',14,0);k.cil(-5,15,76.4,.16,.09,13,'telaio',6);k.box(-3.9,15,87.6,2.1,.06,1.4,'telaio');

 // Foro e basilica romana: lastricato e rocchi delle colonne (posizioni schematiche, limiti dal rilievo)
 {let z=0;for(let i=-3;i<=3;i++)for(const s of[-11,0,11])z=Math.max(z,hgt(7952.8+s,4575+i*10));k=M('',[],[7952.8,4575],[0,1],z-.15);k.box(0,0,-2.2,60,22.4,2.5,'suolo');for(let i=0;i<13;i++)for(const s of[-1,1]){const x=-27+i*4.5,h=[.7,1.3,.5,1,1.7,.8][(i*5+(s>0?2:0))%6];if(s<0&&(i===1||i===2)){k.box(x,s*6.4,.3,1.3,1.3,.4);k.cil(x,s*6.4,.7,.5,.42,7.6,'pietra',12);k.box(x,s*6.4,8.3,1.2,1.2,.6)}else k.cil(x,s*6.4,.3,.5,.5,h,'pietra',12)}}

 // Tor Cucherna: torre medievale a dorso tondo, aperta verso monte con un grande arco
 nomi.set(6755,'Tor Cucherna');merli(6755,1.5,1.7,.6);fila([7945.8,4728.4],[7948.6,4720.2],31,5.4,10,1,'arco');fila([7954.2,4729.6],[7950.9,4730.8],38.5,.8,1.6,1,'arco');

 // Teatro romano: cavea di 12 gradini rilevata sulla pianta regionale, prato oltre la precinzione, resti della scena
 {const c=[7890.6,4806.4],s0=[.885,.466],n0=[-.466,.885],z0=.9,zg=r=>r<19.2?z0+.5+(r-9.9)*.6:6.9+(r-19.2)*.55,P=(r,a,z)=>{const x=Math.cos(a),y=-Math.sin(a);return[c[0]+r*(x*s0[0]+y*n0[0]),z,-(c[1]+r*(x*s0[1]+y*n0[1]))]},Q=(m,a,b,d,e)=>W[m].push(a,b,d,a,d,e),J=40;k=M('',[],c,n0,z0);
  for(let j=0;j<J;j++){const a=Math.PI*j/J,b=Math.PI*(j+1)/J;for(let i=0;i<12;i++){const r=9.9+i*.775,q=r+.775,z=zg(r),y=i?zg(r-.775):z0-1;Q('telaio',P(r,a,y),P(r,b,y),P(r,b,z),P(r,a,z));Q('pietra',P(r,a,z),P(r,b,z),P(q,b,z),P(q,a,z))}
   Q('pietra',P(19.2,a,6.2),P(19.2,b,6.2),P(19.2,b,7.5),P(19.2,a,7.5));Q('pietra',P(19.2,a,7.5),P(19.2,b,7.5),P(19.9,b,7.5),P(19.9,a,7.5));for(let i=0;i<4;i++)Q('tetto',P(19.9+i*2.9,a,zg(19.9+i*2.9)),P(19.9+i*2.9,b,zg(19.9+i*2.9)),P(22.8+i*2.9,b,zg(22.8+i*2.9)),P(22.8+i*2.9,a,zg(22.8+i*2.9)));Q('pietra',P(31.5,a,8),P(31.5,b,8),P(31.5,b,zg(31.5)+.9),P(31.5,a,zg(31.5)+.9))}
  for(const a of[0,Math.PI])for(const[r,q]of[[9.9,19.2],[19.2,31.5]])Q('pietra',P(r,a,-1),P(q,a,-1),P(q,a,zg(q)),P(r,a,zg(r)));
  for(let i=1;i<8;i++){const a=i*Math.PI/8;for(const d of[-.35,.35])Q('pietra',P(19.9,a+d/19.9,5),P(31.5,a+d/31.5,9),P(31.5,a+d/31.5,zg(31.5)+.5),P(19.9,a+d/19.9,zg(19.9)+.7));Q('pietra',P(19.9,a-.35/19.9,zg(19.9)+.7),P(19.9,a+.35/19.9,zg(19.9)+.7),P(31.5,a+.35/31.5,zg(31.5)+.5),P(31.5,a-.35/31.5,zg(31.5)+.5))}
  suolo(Array.from({length:21},(_,j)=>{const p=P(9.9,Math.PI*j/20,0);return[p[0],-p[2]]}),z0,'suolo');
  k.box(4.5,0,-1.5,9,40,1.5,'suolo');k.box(8.6,0,-.2,1,38,1.2);k.box(19,2,-1,1.2,62,2.2);k.box(13.8,0,-1.2,9.4,56,1.2,'suolo');for(let i=0;i<13;i++)k.box(11.6+(i%3)*1.9,-24+i*4,0,1.4,1.6+(i%2),.7+(i*7%5)*.3);for(const y of[-17,-9,9,17])k.cil(10.6,y,0,.45,.42,1.6+(y>0?.9:0),'pietra',12)}

 // Palazzo di Giustizia (E. Nordio, R. Berlam): basamento a bugnato, portico gigante al centro, attico con statue
 {for(const e of[11188,11189,11190,11192,11193,11194,11195,44004,44005,10218,10219])nomi.set(e,'Palazzo di Giustizia');
  const a=[8493.1,5428.8],b=[8484.9,5454.6],c=[(a[0]+b[0])/2,(a[1]+b[1])/2];k=M('',[],c,[-.953,-.303],9.4);k.box(.5,0,0,1.4,27.6,6.6);k.box(.7,0,6.6,1.9,28,.5);for(let i=0;i<3;i++)k.arco(1.2,(i-1)*4.6,.2,2.6,5,0);for(const y of[-10.2,10.2])k.fin(1.2,y,1.6,1.6,3,0);
  for(let i=0;i<6;i++){k.colonna(1.05,(i-2.5)*4.6,7.1,.8,12.6);k.statua(.6,(i-2.5)*4.6,22.8,2.8)}for(let i=0;i<5;i++){k.fin(0,(i-2)*4.6,8.6,1.7,4,0,1);k.fin(0,(i-2)*4.6,15,1.6,3.2,0)}k.box(.8,0,19.7,2.4,28.4,2.4);k.box(.9,0,22.1,2.9,29,.6);
  const ali=(p,q,nn,f)=>{const[k1,L]=fila(p,q,11.4,1.5,2.8,nn,'fin',2.4);fila(p,q,18.2,1.5,3.4,nn,'cap',2.4);fila(p,q,24.6,1.5,2.8,nn,'fin',2.4);k1.box(L/2,0,16.2,L+.4,.7,.5);k1.box(L/2,0,29.2,L+.6,1,.8);if(f)for(const x of[.9,L-.9])k1.box(x,-.2,16.7,1.3,.7,12.5)};
  ali([8483.4,5491.4],[8491.8,5460.6],7);ali([8504.3,5427.5],[8513.8,5396.8],7);ali([8513,5396.2],[8516.4,5386.7],2,1);ali([8521,5385.4],[8528.2,5392.6],2,1);ali([8488.9,5507.6],[8489.6,5499.1],1,1);ali([8529.6,5525.8],[8488.9,5507.6],11);ali([8580.5,5453.9],[8535.6,5523.7],18);ali([8528.2,5392.6],[8563,5423],10)}

 // Politeama Rossetti: due avancorpi e loggia colonnata su viale XX Settembre
 for(const e of[10529,10531,10532,10533])nomi.set(e,'Politeama Rossetti');
 for(const[a,b,zt]of[[[8918.6,5177.6],[8903.9,5172.1],40],[[8871.9,5163.8],[8855.9,5160.4],39.5]]){const[k1,L]=fila(a,b,15.4,2.4,5,1,'arco');fila(a,b,23.4,1.7,4,3,'arco',3.2);fila(a,b,29.6,1.5,2.2,3,'fin',3.2);fila(a,b,34.2,1.3,2.6,3,'arco',3.2);for(const z of[22,28.6,33.2])k1.box(L/2,0,z,L+.3,.7,.5);k1.box(L/2,0,zt-1,L+.8,1.2,.9);for(const x of[.8,L-.8])k1.box(x,-.15,22.5,1.2,.6,zt-23.5)}
 {const a=[8904.5,5165.6],b=[8873.2,5157.1],[k1,L]=fila(a,b,16.4,2,4.4,7,'arco',3);fila(a,b,23.4,1.7,5,7,'arco',3);for(let i=0;i<8;i++)k1.colonna(.9+(L-1.8)*i/7,-1.6,22.6,.5,8);k1.box(L/2,-1,21.8,L,3,.8);k1.box(L/2,-1,30.6,L,3,1.5);k1.balaustra(L/2,-2.2,32.1,L,'u',1)}
 {k=M('',[],[8894,5142.4],[.26,-.966],0);k.tronco(0,0,35.4,30,32,8,12,4.6,'tetto')}

 // Stazione Marittima (Nordio, Zaninovich): fronte in travertino, loggiati continui sui moli
 for(const e of[7035,7036,7037,7038,7039])nomi.set(e,'Stazione Marittima');
 {const a=[7298.4,4854.5],b=[7313.3,4867.9],[k1,L]=fila(a,b,3.6,2.2,11,4,'fin',3.2);for(const x of[.6,5.4,L/2,L-5.4,L-.6])k1.box(x,-.5,1.4,1.1,1.1,15);k1.box(L/2,0,16.4,L+1,2,1.1);k1.piano('pietra',L/2,0,-90,[[-L/2,17.5],[L/2,17.5],[L/2,18.8],[L*.34,20],[L*.17,20.7],[0,21],[-L*.17,20.7],[-L*.34,20],[-L/2,18.8]],.4);k1.orologio(L/2,0,19.1,1.1,-90);k1.box(L/2,-1.9,5.6,9,3.6,.4);
  for(const[p,q]of[[[7287.8,4846.6],[7297.2,4855]],[[7313.4,4868.9],[7322.9,4876.9]]]){const[k2,l]=fila(p,q,6,1.2,7,4,'fin',1.6);fila(p,q,2.2,1.2,2,4,'fin',1.6);k2.box(l/2,0,15.8,l+.6,.9,1.1)}
  for(const[p,q]of[[[7313.5,4881.6],[7254.6,4949]],[[7226,4923.9],[7284.7,4856.4]]]){const[k2,l]=fila(p,q,9.2,2.9,2.6,23,'fin',2.4);fila(p,q,13,2.9,2.2,23,'fin',2.4);k2.box(l/2,0,12.2,l,.5,.4);k2.box(l/2,0,16.2,l+.4,1,.8)}}
 fila([7315.8,4883.6],[7209.6,5005.4],2,4.4,5.6,24,'arco',3.6);

 // Università (Fagnoni, Nordio): propilei in testa alle ali, alto zoccolo cieco, finestre in griglia
 for(const e of[32178,32179,32299,32303,32305])nomi.set(e,"Università degli Studi, edificio centrale");
 for(const[a,b,zt]of[[[9536,5836.5],[9548.8,5822.6],116.1],[[9586.7,5782.4],[9599.2,5769.1],116.4]]){const[k1,L]=fila(a,b,zt-9.3,2.7,7.6,4,'fin',3.2);k1.piano('telaio',L/2,0,-90,[[-L*.36,zt-15.6],[L*.36,zt-15.6],[L*.36,zt-11.4],[-L*.36,zt-11.4]],.14);k1.box(L/2,0,zt-.9,L+.5,.9,1);k1.box(L/2,0,zt-10.4,L+.3,.7,.5)}
 for(const[a,b]of[[[9548.8,5822.6],[9576.5,5849.1]],[[9614.3,5808.6],[9586.7,5782.4]]])for(const[z,h]of[[101.4,4.2],[108.4,4.6]])fila(a,b,z,1.5,h,10,'fin',2.4);
 for(const z of[99.4,103.8,108.2,112.6,117,121.4])fila([9576.5,5849.1],[9615,5809.2],z,1.3,2.3,16,'fin',2.4);fila([9589,5836.2],[9602.5,5822.2],94.2,1.5,4.2,6,'fin',1.4);

 // Risiera di San Sabba: lo stabilimento visto dal cortile, torre cieca, finestrelle ad arco ribassato
 for(const e of[493,494,946,947,948])nomi.set(e,'Risiera di San Sabba, monumento nazionale');
 for(const z of[4.2,8,11.8,15.6,19.4])fila([9196,1639.7],[9208.8,1625.3],z,1,1.7,5,'arco',2);fila([9188.3,1639.1],[9191.4,1635.8],27,.9,1.5,1,'arco');fila([9188.3,1639.1],[9191.4,1635.8],18,.9,1.5,1,'arco');

 // San Giacomo: facciata a capanna con archetti, finestrone e portale
 {const c=[8466.8,4095.9];k=M('',[],c,[-.51,.86],51.2);k.falde(-22,0,19.5,44,13.8,4,'u');k.box(.2,0,19,.9,14.2,.5);k.arco(0,0,8.6,2.8,6.4);k.box(.3,0,0,1,5.2,6);k.falde(.3,0,6,1.1,5.4,1.5,'u','pietra');k.fin(.8,0,.2,2.4,4.6);for(const s of[-1,1]){k.lesena(0,s*6.4,0,1,19);for(let i=0;i<7;i++)k.arco(0,s*(.9+i*.85),19.1+(6-i)*.46,.5,.8)}k.croce(0,0,23.8,1.9);
  for(const[a,b]of[[[8462.5,4089.6],[8458.5,4087.2]],[[8478.5,4099.2],[8474.2,4096.4]]])fila(a,b,51.4,1.4,3,1,'cap')}

 // San Vincenzo de' Paoli: facciata a timpano con grande oculo, tre archi e portali laterali; campanile a bifore
 {k=M('',[],[9181.7,4181.9],[0,1],44.2);k.falde(-25,0,20.6,50,12,4.2,'u');k.frontone(0,0,20.4,1.2,12.2,4.4);k.rosone(.1,0,16,2.1,0,10);k.arco(.1,0,.2,3.4,7);for(let i=0;i<5;i++)k.arco(.1,(i-2)*1.9,9,1.2,2.4);k.box(.2,0,8,.9,12,.6);k.box(.2,0,12.2,.9,12,.5);for(const s of[-1,1]){k.lesena(0,s*5.6,0,1.1,20);k.arco(-2.1,s*8.4,.2,2,4.6);for(const y of[-1,0,1])k.arco(-2.1,s*8.4+y*1.1,8,.8,2);k.box(-2.1,s*8.4,11.4,.8,4.8,.5);k.tronco(-2.6,s*10,13.6,1.1,1.1,.9,.9,2.4);k.tronco(-2.6,s*10,16,1.2,1.2,0,0,2.8)}k.croce(0,0,25.2,2)}
 {k=M('',[],[9168.7,4141.8],[0,1],44);k.box(0,0,21.4,6.2,6.2,.5);k.cella(0,0,21.9,5,6.6,2,1.2,3.6);k.cil(0,0,28.8,2.2,2.1,1.8,'pietra',8,1,.5);k.cup(0,0,30.6,2.4,2.2,'rame',8,8);k.croce(0,0,32.8,2);for(const a of[0,90,180,270]){const r=a*Math.PI/180;for(const z of[8,14])k.fin(2.72*Math.cos(r),2.72*Math.sin(r),z,.7,1.5,a)}}
 {k=M('',[],[9182.9,4132.4],[0,-1],44.5);for(const a of[-58,-20,20,58]){const r=a*Math.PI/180;k.arco(8.05*Math.cos(r),8.05*Math.sin(r),4,1.2,3.4,a);k.arco(8.05*Math.cos(r),8.05*Math.sin(r),10.2,1.6,2.2,a)}}

 // Sacro Cuore: alta parete gradonata a fasce, trifora, profondo portale bianco
 {const c=[8879.2,5500.4];k=M('',[],c,[-.773,-.634],17.3);k.box(-.6,0,19,1.6,13.4,3.4);k.box(-.6,0,22.4,1.6,10.4,1.1);for(let i=0;i<9;i++)k.box(0,0,2.4+i*2.1,.5,13.1,.35,'telaio');for(const y of[-1.7,0,1.7])k.arco(.2,y,18.6,1.1,y?2.4:2.9);
  k.box(.5,0,0,2,8,13.2);k.falde(.5,0,13.2,2,8,3.2,'u','pietra');k.arco(1.5,0,.2,4.6,6.6,0,0,'telaio');k.arco(1.55,0,.2,3.2,5.6,0,0,'telaio');k.fin(1.65,0,.2,2,3.4);for(const y of[-1.5,0,1.5])k.arco(1.5,y,8.2,1,y?3:3.8);k.falde(-17,0,19.4,33,12.6,2.6,'u')}

 // Beata Vergine del Rosario: facciata barocca con lesene, oculo, lunetta e portale a timpano
 {const c=[7770.2,4820.45];k=M('',[],c,[-.32,.947],.9);k.falde(-11,0,14.5,22,15,3.6,'u');k.frontone(0,0,14.3,1,15.2,3.9);k.rosone(.2,0,16.2,.8,0,4);for(const y of[-7,-2.9,2.9,7])k.lesena(0,y,1.2,1,13,0,'telaio');k.box(0,0,0,.7,15.2,1.1);k.arco(0,0,10.2,2.1,1.2);k.fin(0,0,.2,2,4.2,0,1);for(const y of[-4.9,4.9])k.arco(0,y,5.6,1.2,2.8);k.croce(0,0,18.6,1.5)}

 // Salone degli Incanti: i due corpi laterali hanno grandi finestre termali ad arco
 for(const e of[6971,6972,6973])nomi.set(e,'Ex Pescheria, Salone degli Incanti');
 fila([7141.9,4639.8],[7187.6,4679.8],4.2,5,7.6,7,'arco',5);fila([7163.4,4708],[7117.3,4668.2],4.2,5,7.6,7,'arco',5);

 // Scalone monumentale del parco di San Giovanni, posizione e quote dal LiDAR: pianerottolo centrale, due rampe basse e due alte
 {const z0=95.4,zp=100.2-z0,zt=104.75-z0,n=14;k=M('',[],[10332.3,5925.3],[-.53,-.848],z0);k.box(-8,0,-3,16,32,zt+3,'suolo');k.box(.1,0,-1,.5,32,zt+1);k.box(2.5,0,-1,5,5.2,zp+1);k.box(4,0,-3,10,30,3.5,'suolo');
  for(const t of[-1,1]){for(let i=0;i<n;i++){const a=2.6+(i+.5)*.46,h=zp+(zt-zp)*(i+1)/n,b=zp-(zp-.6)*(i+1)/n;k.box(1.2,t*a,-1,2.4,.46,h+1);k.box(2.35,t*a,h,.28,.46,.95);k.box(3.7,t*a,-1,2.6,.46,b+1);k.box(4.95,t*a,b,.28,.46,.95)}k.box(1.2,t*9.9,-1,2.4,1.8,zt+1);k.box(1.2,t*10.7,zt,2.4,.3,1);for(const y of[12,14])k.arco(.35,t*y,.6,1.4,4.2)}
  for(const y of[-1.6,0,1.6])k.arco(5,y,.6,1.1,2.9);k.balaustra(4.85,0,zp,5.2);k.balaustra(.1,0,zt,17.6);for(const t of[-1,1])k.balaustra(.1,t*13.4,zt,5);
  // cameo: "Il tuffo", Fabio Santarossa e Alice Micol Moro, acciaio corten, 2013. Sezioni incrociate come nell'opera vera
  k=M('',[],[10334.4,5928.7],[-.53,-.848],104.75);k.box(0,0,0,2.8,2.8,.55);const c=1.9,q0=.55,C='corten';for(let i=0;i<=15;i++)k.box(0,-c/2+c*i/15,q0,c,.045,c,C);for(const z of[0,c-.06])for(const u of[-c/2,c/2])k.box(u,0,q0+z,.06,c,.06,C);
  for(const t of[-1,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=-.66+i*.42+(j%2?.08:-.02),z=q0+.27+j*.46,r=.17+.02*((i*3+j*5)%3);k.piano('buio',0,t*(c/2+.03),t*90,[[0,r],[r*.95,r*.4],[r*.8,-r*.6],[0,-r*.95],[-r*.9,-r*.45],[-r*.85,r*.55]].map(([a,b])=>[-t*x+a,z+b]),.01)}
  const z1=q0+c,corpo=P=>{let pr=null;const N=P.length-1,tot=P[N][2]-P[0][2],ns=Math.max(3,Math.round(tot/.085));for(let i=0;i<=ns;i++){const z=P[0][2]+tot*i/ns;let j=0;while(j<N-1&&P[j+1][2]<z)j++;const A=P[j],D=P[j+1],f=(z-A[2])/(D[2]-A[2]),[u,v,,ru,rv]=A.map((a,x)=>a+(D[x]-a)*f),g=[];for(let a=0;a<10;a++){const w=a*Math.PI/5;g.push([u+ru*Math.cos(w),v+rv*Math.sin(w),z1+z])}for(let a=1;a<9;a++)for(const d of[0,.025])k.tri(C,...[g[0],g[a],g[a+1]].map(p=>[p[0],p[1],p[2]+d]));
   const o=[];for(const t of[-.5,0,.5])o.push([[u-ru*(t?.8:1),v+rv*t,z1+z],[u+ru*(t?.8:1),v+rv*t,z1+z]],[[u+ru*t,v-rv*(t?.8:1),z1+z],[u+ru*t,v+rv*(t?.8:1),z1+z]]);if(pr)o.forEach((e,x)=>k.quad(C,pr[x][0],pr[x][1],e[1],e[0]));pr=o}};
  // profilo dal disegno dell'opera: piedi sul bordo anteriore del cubo, petto in fuori, braccia tese all'indietro
  corpo([[.36,.16,0,.15,.07],[.32,.16,.1,.09,.08],[.46,.16,.55,.13,.1],[.58,.12,1.12,.2,.15]]);corpo([[.84,-.16,0,.14,.07],[.8,-.16,.1,.09,.08],[.8,-.16,.55,.13,.1],[.64,-.12,1.12,.2,.15]]);
  corpo([[.58,0,1.08,.23,.26],[.66,0,1.42,.15,.2],[.79,0,1.75,.19,.26],[.83,0,1.98,.15,.31],[.87,0,2.1,.08,.12],[.91,0,2.2,.09,.09],[.95,0,2.36,.14,.12],[.97,0,2.52,.13,.11],[.97,0,2.66,.05,.05]]);
  // braccia: dischi perpendicolari infilati su due piani, come nelle foto
  for(const[t,h]of[[1,2.5],[-1,2.36]]){const A=[.78,t*.28,1.95],E=[-.06,t*.74,h],D=A.map((a,x)=>E[x]-a),L=Math.hypot(...D),e=D.map(a=>a/L),H=Math.hypot(e[0],e[1]),a1=[-e[1]/H,e[0]/H,0],b1=[-e[2]*e[0]/H,-e[2]*e[1]/H,H],q=(f,x,y)=>[0,1,2].map(c=>A[c]+D[c]*f+a1[c]*x+b1[c]*y+(c===2?z1:0)),R=f=>.115*(1-f)+.055*f+.02*Math.sin(f*9);
   for(let i=0;i<=11;i++){const f=i/11,r=R(f)*(i===11?.6:1);for(const d of[0,.02]){const g=Array.from({length:10},(_,w)=>q(f+d,r*Math.cos(w*Math.PI/5),r*1.15*Math.sin(w*Math.PI/5)));for(let w=1;w<9;w++)k.tri(C,g[0],g[w],g[w+1])}if(i<11){const n=(i+1)/11,s=R(n)*(i===10?.6:1);for(const o of[-.5,0,.5])k.quad(C,q(f,-r*.85,r*o),q(f,r*.85,r*o),q(n,s*.85,s*o),q(n,-s*.85,s*o));k.quad(C,q(f,0,-r),q(f,0,r),q(n,0,s),q(n,0,-s))}}}}

 const col={pietra:'#e6e8eb',tetto:'#c6cbd1',rame:'#8e9aa8',buio:'#5d6570',telaio:'#b4bac2',suolo:'#aaa9a7',corten:'#b5673a'},g=new THREE.Group();let n=0;
 for(const m in W){const P=new Float32Array(W[m].length*3);W[m].forEach((p,i)=>P.set(p,i*3));n+=W[m].length/3;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.computeVertexNormals();const me=new THREE.Mesh(G,T.tinta(new THREE.MeshLambertMaterial({color:col[m],side:THREE.DoubleSide})));me.castShadow=m!=='buio'&&m!=='telaio';me.receiveShadow=true;me.frustumCulled=false;g.add(me)}
 return{g,nomi,n}}
