import fs from 'fs';import {looks,contrast} from './looks.mjs';
const P=JSON.parse(fs.readFileSync('raw/props.json')),T=JSON.parse(fs.readFileSync('raw/pol.topojson'));
const G=Object.values(T.objects)[0].geometries;const strip=s=>s.replace(/^\((.*)\)$/,'$1');
// umbrellas that are groups of independent states, not one state
const GROUP=new Set(['Five Dynasties and Ten Kingdoms','Eighteen Kingdoms','Warring States China','Spring and Autumn States','Mahajanapadas','Taifas of Iberia','Duchies of Poland','Brythonic Kingdoms','Anglo-Saxon England','Bahrain','Commonwealth of Nations','Macedonian Empire','Phoenician Empire','Polish-Lithuania Kingdom']);
const parents=p=>(p.MemberOf||'').split(';').map(s=>s.trim()).filter(Boolean);
const rec=[];const compos=P.map((p,i)=>({p,i})).filter(o=>o.p.Components);
const compAt=(n,y)=>compos.find(o=>o.p.Name==n&&o.p.FromYear<=y&&o.p.ToYear>=y);
// split leaf records wherever their umbrella changes is unnecessary if MemberOf is per-record
P.forEach((p,i)=>{if(p.Components)return;let ms=parents(p).filter(m=>!GROUP.has(strip(m)));
 let root=null;if(ms.length){root=ms.find(m=>{const c=compAt(m,p.FromYear);return c&&!parents(c.p).some(x=>ms.includes(x))})||ms[0]}
 rec.push({i,name:strip(p.Name),root:strip(root||p.Name),grp:parents(p).map(strip).find(m=>GROUP.has(m)),p})});
const names=[],ni=new Map(),id=n=>{if(!ni.has(n)){ni.set(n,names.length);names.push(n)}return ni.get(n)};
rec.forEach(r=>{r.n=id(r.name);r.r=id(r.root)});
// entity facts
const E=names.map(n=>({n,f:1e9,t:-1e9,peak:0,py:0,w:'',q:'',s:[]}));
const tl=E.map(()=>new Map());
for(const p of P){const k=ni.get(strip(p.Name));if(k===undefined)continue;if(p.Components&&GROUP.has(strip(p.Name)))continue;const e=E[k];e.f=Math.min(e.f,p.FromYear);e.t=Math.max(e.t,p.ToYear);if(!e.w||p.Area>=e.peak){e.w=p.Wikipedia||e.w;e.q=p.Wikidata||e.q}
 // composite wins over same-named leaf
 const m=tl[k],isC=!!p.Components,key=p.FromYear;const o=m.get(key);if(!o||p.Area>o[1])m.set(key,[p.ToYear,p.Area,isC])}
E.forEach((e,k)=>{const a=[...tl[k]].sort((x,y)=>x[0]-y[0]);const anyC=a.some(x=>x[1][2]);const out=[];
 for(const[f,[t,A]]of a){// overlap: prefer larger
  const l=out[out.length-1];if(l&&l[1]>=f){if(A>l[2]){l[1]=f-1;if(l[1]<l[0])out.pop();out.push([f,t,A])}else if(t>l[1])out.push([l[1]+1,t,A]);}else out.push([f,t,A])}
 e.a=out.map(x=>[x[0],x[1],Math.round(x[2]/1000)]);for(const x of out)if(x[2]>e.peak){e.peak=x[2];e.py=x[0]}});
// neighbours via shared arcs, by root, time-overlapping
const use=new Map();rec.forEach((r,ri)=>{const seen=new Set();const w=a=>Array.isArray(a)?a.forEach(w):seen.add(a<0?~a:a);if(G[r.i].arcs)w(G[r.i].arcs);for(const a of seen){let u=use.get(a);if(!u)use.set(a,u=[]);u.push(ri)}});
const nb=E.map(()=>new Map());const nbN=E.map(()=>new Map());
for(const u of use.values())if(u.length<400)for(let a=0;a<u.length;a++)for(let b=a+1;b<u.length;b++){const A=rec[u[a]],B=rec[u[b]];const ov=Math.min(A.p.ToYear,B.p.ToYear)-Math.max(A.p.FromYear,B.p.FromYear)+1;if(ov<=0)continue;if(A.r!=B.r){nb[A.r].set(B.r,(nb[A.r].get(B.r)||0)+ov);nb[B.r].set(A.r,(nb[B.r].get(A.r)||0)+ov)}}
E.forEach((e,k)=>{e.nb=[...nb[k]].sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>x[0])});
// colours: greedy
const NC=24,order=E.map((_,k)=>k).sort((a,b)=>E[b].peak-E[a].peak);const col=new Array(E.length).fill(-1);
const pref={'Roman Republic':0,'Roman Empire':0,'Roman Kingdom':0,'Western Roman Empire':0,'British Empire':1,'Kingdom of England':1,'United Kingdom':1,'Kingdom of France':2,'First French Empire':2,'French Third Republic':2,'French Fourth Republic':2,'French Fifth Republic':2,'Mongol Empire':5,'Russian Empire':4,'Tsardom of Russia':4,'Union of Soviet Socialist Republics':0,'Russian Federation':4,'Ottoman Empire':8,'Spanish Empire':3,'Portuguese Empire':12,'Qing Dynasty':13,'Ming Dynasty':9,'Tang Dynasty':9,'Han Dynasty':0,'United States of America':6,'Abbasid Caliphate':11,'Umayyad Caliphate':8,'Achaemenid Empire':7,'Byzantine Empire':7,'Eastern Roman Empire':7};
for(const n in pref)if(ni.has(n))col[ni.get(n)]=pref[n];
for(const k of order)if(col[k]<0){const c=new Float64Array(NC);for(const[j,w]of nb[k])if(col[j]>=0)c[col[j]]+=10+Math.sqrt(w);let h=0;for(const ch of E[k].n)h=(h*31+ch.charCodeAt(0))>>>0;let b=0,bs=1e9;for(let q=0;q<NC;q++){const z=(q+h)%NC;if(c[z]<bs-1e-9){bs=c[z];b=z}}col[k]=b}
E.forEach((e,k)=>e.c=col[k]);
let clash=0,tot=0;nb.forEach((m,k)=>{for(const j of m.keys()){tot++;if(col[j]==col[k])clash++}});
const prof=new Map();for(const f of ['west','east'])for(const e of JSON.parse(fs.readFileSync(`app/data/empires-${f}.json`)))for(const n of e.names)prof.set(n,e.id);
const LK=looks(E.map(e=>e.n),E.map(e=>e.peak),nb,prof);console.log('similar neighbours',LK.bad.length,JSON.stringify(LK.bad.sort((a,b)=>b[2]-a[2]).slice(0,25)));console.log('low contrast',LK.out.filter(l=>l[2]&&contrast(l[0],l[1])<3).length,'with symbol',LK.out.filter(l=>l[2]).length);
// relations for pages
const rel=P0();function P0(){const all=JSON.parse(fs.readFileSync('raw/relations.json'));const o={};for(const p of all){const n=strip(p.Name),m=n.match(/^(.*?) (nominally subject to|subject to) (.*)$/),al=n.match(/^(Alliance between|Personal union of) (.*) (?:and|with) (.*)$/);let a,b,k;if(m){a=m[1];b=m[3];k=m[2]}else if(al){a=al[2];b=al[3];k=al[1].startsWith('All')?'allied with':'personal union with'}else continue;const key=[a,k,b].join('|');const x=o[key]??=[a,k,b,1e9,-1e9];x[3]=Math.min(x[3],p.FromYear);x[4]=Math.max(x[4],p.ToYear)}return Object.values(o)}
// binary
const buf=[];const vi=n=>{n=n>=0?n*2:-n*2-1;while(n>127){buf.push(n&127|128);n=Math.floor(n/128)}buf.push(n)};
vi(T.arcs.length);for(const a of T.arcs){vi(a.length);for(const[x,y]of a){vi(x);vi(y)}}
rec.sort((a,b)=>a.p.FromYear-b.p.FromYear);vi(rec.length);let kept=0;
for(const r of rec){const g=G[r.i],pl=!g.arcs?[]:g.type=='Polygon'?[g.arcs]:g.arcs;if(pl.length)kept++;vi(r.n);vi(r.r);vi(r.p.FromYear);vi(r.p.ToYear);vi(Math.round(r.p.Area/100));vi(pl.length);for(const p of pl){vi(p.length);for(const q of p){vi(q.length);let l=0;for(const a of q){vi(a-l);l=a}}}}
fs.writeFileSync('app/data/borders.bin',Buffer.from(buf));
const grp={};rec.forEach(r=>{if(r.grp)grp[r.n]=r.grp});
fs.writeFileSync('app/data/polities.json',JSON.stringify({scale:T.transform.scale,translate:T.transform.translate,relations:rel,groups:grp,polities:E.map((e,k)=>[e.n,e.f,e.t,Math.round(e.peak/1000),e.py,e.c,e.w,e.nb,e.a,...LK.out[k]])}).replace(/\],\[(?=")/g,'],\n['));
console.log('records',rec.length,'withgeom',kept,'entities',E.length,'clash',clash/tot,'bin',buf.length,'json',fs.statSync('app/data/polities.json').size,'rel',rel.length);
