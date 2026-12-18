// Lingue: il sito è scritto in italiano; qui ogni testo visibile viene sostituito con la traduzione
// della lingua scelta, presa da lingue/<codice>.js. Le frasi con '#' hanno un valore inserito dal codice.
// Le lingue delle comunità hanno l'interfaccia tradotta; i testi lunghi che mancano restano in inglese.
(()=>{'use strict';
const LINGUE=[
 ['it','Italiano'],['sl','Slovenščina'],['en','English'],
 ['sr','Српски'],['ro','Română'],['sq','Shqip'],['uk','Українська'],['ur','اردو',1],['hr','Hrvatski'],['zh','中文'],
 ['ar','العربية',1],['fr','Français'],['bn','বাংলা'],['fa','دری',1],['tr','Türkçe'],['bs','Bosanski'],['mk','Македонски'],
 ['bg','Български'],['ka','ქართული'],['ru','Русский']];
const CODICI=LINGUE.map(l=>l[0]),D={},ATTR=['title','aria-label','placeholder','data-tip','alt'];
let L='it',dz=null,re=[],fatto=new WeakMap,orig=new WeakMap,oa=new WeakMap,mo=null,attesa=[];
window.LINGUA=(c,d)=>{D[c]=d;const f=attesa.filter(a=>a[0]===c);attesa=attesa.filter(a=>a[0]!==c);f.forEach(a=>a[1]())};
const carica=c=>new Promise(ok=>{if(D[c]||c==='it')return ok();attesa.push([c,ok]);const s=document.createElement('script');s.src=`lingue/${c}.js?v=3`;s.onerror=()=>{D[c]={};ok()};document.head.appendChild(s)});
const NUM=/^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$|^-?\d+,\d+$/;
function numero(v){if(L==='it'||!NUM.test(v))return v;const n=+v.replace(/\./g,'').replace(',','.'),d=(v.split(',')[1]||'').length;return n.toLocaleString(L,{minimumFractionDigits:d,maximumFractionDigits:d})}
function prepara(){
 // dizionario della lingua, con l'inglese sotto per le frasi non ancora tradotte
 dz=L==='it'?null:Object.assign({},L==='en'?{}:D.en||{},D[L]||{});re=[];if(!dz)return;
 const proprio=D[L]||{};for(const k in dz)if(k.includes('#')){const p=k.split('#').map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));re.push([new RegExp('^'+p.join('(.+?)')+'$'),dz[k],k in proprio||L==='en'?dz:D.en||{}])}
 re.sort((a,b)=>b[0].source.length-a[0].source.length)}
function tr(s,prof=0){
 if(!dz)return null;const t=s.trim();if(!t)return null;let v=dz[t];
 if(v===undefined){for(const[r,o,dd]of re){const m=t.match(r);if(m){const g=m.slice(1).map(x=>NUM.test(x)?numero(x):dd[x.trim()]??(prof<2&&/[ ,]/.test(x)?tr(x,prof+1):null)??x);let i=0;v=o.replace(/#(\d)?/g,(_,n)=>n?g[n-1]??'':g[i++]??'');break}}}
 // 'Tipo, luogo' nei cartellini: si traduce il tipo, il nome resta
 if(v===undefined){const m=t.match(/^(.+?), (.+)$/);if(m&&dz[m[1]]!==undefined)v=dz[m[1]]+(L==='zh'?'，':L==='ar'||L==='ur'||L==='fa'?'، ':', ')+(dz[m[2]]??m[2])}
 // messaggi su più righe: riga per riga
 if(v===undefined&&t.includes('\n')&&!prof)v=t.split('\n').map(r=>tr(r,1)??r).join('\n');
 if(v===undefined)return null;const a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0];return a+v+b}
function testo(n,forza){
 const f=fatto.get(n);if(f===n.data&&!forza)return;if(f!==n.data)orig.set(n,n.data);const o=orig.get(n),v=L==='it'?o:tr(o)??o;if(n.data!==v)n.data=v;fatto.set(n,v)}
function attributi(e,forza){
 let m=oa.get(e);if(!m){m={};oa.set(e,m)}
 for(const a of ATTR){if(!e.hasAttribute(a))continue;const c=e.getAttribute(a),k=m[a]&&m[a][1]===c;if(k&&!forza)continue;const o=k?m[a][0]:c,v=L==='it'?o:tr(o)??o;m[a]=[o,v];if(c!==v)e.setAttribute(a,v)}}
function albero(r,forza){
 if(r.nodeType===3){if(!salta(r.parentNode))testo(r,forza);return}if(r.nodeType!==1||salta(r))return;attributi(r,forza);
 const w=document.createTreeWalker(r,5,{acceptNode:n=>n.nodeType===1&&salta(n)?2:1});let n;while(n=w.nextNode())n.nodeType===3?testo(n,forza):attributi(n,forza)}
const salta=e=>e&&e.nodeType===1&&(e.nodeName==='SCRIPT'||e.nodeName==='STYLE'||e.getAttribute('translate')==='no');
function osserva(){
 mo=new MutationObserver(R=>{for(const r of R){if(r.type==='characterData'){if(!salta(r.target.parentNode))testo(r.target)}else if(r.type==='attributes')attributi(r.target);else r.addedNodes.forEach(n=>albero(n))}});
 mo.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
const RTL=()=>(LINGUE.find(l=>l[0]===L)||[])[2];
async function scegli(c,salva=true){
 if(!CODICI.includes(c))c='it';await carica('en');await carica(c);L=c;prepara();
 document.documentElement.lang=c;document.documentElement.classList.toggle('rtl',!!RTL());
 for(const id of['side','big','dlg','sel','hits','tip','msg','lngs'])document.getElementById(id)?.setAttribute('dir',RTL()?'rtl':'ltr');
 const tt=document.querySelector('title');if(tt){orig.get(tt)??orig.set(tt,document.title);document.title=L==='it'?orig.get(tt):tr(orig.get(tt))??orig.get(tt)}
 albero(document.body,true);const b=document.getElementById('lng');if(b){b.textContent=c.toUpperCase();b.dataset.n=LINGUE.find(l=>l[0]===c)[1];b.setAttribute('aria-label','Lingua: '+(LINGUE.find(l=>l[0]===c)[1]))}
 if(salva){const u=new URL(location.href);c==='it'?u.searchParams.delete('l'):u.searchParams.set('l',c);history.replaceState(history.state,'',u)}
 dispatchEvent(new Event('lingua'))}
window.T=s=>L==='it'?s:tr(s)??s;window.lingua=()=>L;
// per controllare le traduzioni: testi visibili rimasti in italiano
window.__mancanti=()=>{const o=new Set(),W=document.createTreeWalker(document.body,4);let n;while(n=W.nextNode()){const t=(orig.get(n)??n.data).trim();if(t.length>1&&/[a-zà-ù]{2}/i.test(t)&&!salta(n.parentElement)&&!n.parentElement.closest('[translate=no]')&&tr(t)===null)o.add(t)}return[...o]};
function menu(){
 const b=document.getElementById('lng'),m=document.getElementById('lngs');if(!b||!m)return;
 m.innerHTML=`<p translate="no">${LINGUE.slice(0,3).map(l=>`<button lang="${l[0]}" data-l="${l[0]}">${l[1]}</button>`).join('')}</p><p class="lc" translate="no">${LINGUE.slice(3).map(l=>`<button lang="${l[0]}" data-l="${l[0]}"${l[2]?' dir="rtl"':''}>${l[1]}</button>`).join('')}</p><small>Le altre lingue sono quelle delle comunità più numerose di Trieste (Istat, residenti stranieri al 1° gennaio 2025). Traduzione automatica di Claude: l’interfaccia è tradotta, i testi lunghi sono in inglese.</small>`;
 const chiudi=()=>{m.hidden=true;b.setAttribute('aria-expanded','false')};
 b.onclick=e=>{e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));if(!m.hidden){m.querySelectorAll('[data-l]').forEach(x=>x.toggleAttribute('aria-current',x.dataset.l===L));(m.querySelector('[aria-current]')||m.querySelector('button')).focus()}};
 m.onclick=e=>{const x=e.target.closest('[data-l]');if(x){chiudi();scegli(x.dataset.l);b.focus()}};
 addEventListener('pointerdown',e=>{if(!m.hidden&&!m.contains(e.target)&&e.target!==b)chiudi()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){e.stopImmediatePropagation();chiudi();b.focus()}});
 // nella schermata iniziale e nel racconto la barra di ricerca non c'è: il tastino sta da solo in alto a destra
 const casa=b.parentNode,f=document.createElement('div');f.id='lngf';document.body.append(f);
 const sposta=()=>{const d=document.body.classList.contains('tell')?f:casa;if(b.parentNode!==d){chiudi();d.append(b,m)}};
 sposta();new MutationObserver(sposta).observe(document.body,{attributes:true,attributeFilter:['class']})}
osserva();
const q=new URLSearchParams(location.search).get('l'),nav=(navigator.languages||[navigator.language||'it']).map(x=>x.toLowerCase().split('-')[0]).find(x=>CODICI.includes(x));
const avvia=()=>{menu();const c=q||nav||'it';if(c!=='it')scegli(c,!!q)};
document.readyState==='loading'?addEventListener('DOMContentLoaded',avvia):avvia();
})();
