// Cuts the map into pieces for each What if story, along the real borders of several years.
// Usage: node tools/whatif.mjs [story ...]  ->  app/data/whatif-<story>.bin (same format as borders.bin) and .json
import fs from 'fs';import{createRequire}from'module';const ms=createRequire(import.meta.url)('mapshaper');
// frames: the dates shown. cut: extra years whose borders are only used as cutting lines. grid: [lon0,lon1,lat0,lat1,step] cuts up large areas
const STORIES={
  ww1:{frames:[1914,1915,1916,1917,1918,1920,1925,1935],cut:[2020],grid:[19,46,43,61,3.5]},
  vietnam:{frames:[1953,1955,1960,1965,1968,1973,1976,1988],cut:[],grid:[100,110,8,24,1.6]},
  ww2:{frames:[1938,1940,1941,1942,1943,1944,1946,1960],cut:[2020],grid:[27,75,42,70,5]},
  rome:{frames:[376,400,440,477,530,565,630,700,800],cut:[117],grid:null},
  mongol:{frames:[1227,1241,1259,1279,1300,1340,1380],cut:[],grid:[66,93,20,33,5]},
  chola:{frames:[1000,1030,1060,1100,1150,1192,1206,1236],cut:[1300],grid:[70,90,20,34,4]},
  napoleon:{frames:[1804,1807,1810,1812,1815,1830,1850],cut:[1790,1914],grid:null},
  ottoman:{frames:[1683,1700,1740,1800,1850,1880,1914,1925],cut:[2020],grid:null},
  coldwar:{frames:[1946,1950,1960,1975,1988,1992,2010],cut:[],grid:null},
  maratha:{frames:[1757,1765,1775,1800,1818,1850],cut:[1740],grid:[72,89,22,32,4]}};
const D=JSON.parse(fs.readFileSync('app/data/polities.json')),P=D.polities,[sx,sy]=D.scale,[tx,ty]=D.translate,RAD=Math.PI/180;
const b=fs.readFileSync('app/data/borders.bin');let o=0;const vi=()=>{let n=0,m=1,c;do{c=b[o++];n+=(c&127)*m;m*=128}while(c>127);return n%2?-(n+1)/2:n/2};
const arcs=Array.from({length:vi()},()=>{let x=0,y=0;return Array.from({length:vi()},()=>[x+=vi(),y+=vi()])});
const all=Array.from({length:vi()},()=>{const r={n:vi(),r:vi(),from:vi(),to:vi(),area:vi()*100};r.polys=Array.from({length:vi()},()=>Array.from({length:vi()},()=>{let l=0;return Array.from({length:vi()},()=>l+=vi())}));return r}).filter(r=>r.polys.length);
const at=y=>all.filter(r=>r.from<=y&&r.to>=y);
const ring=g=>{const q=[];for(const ai of g){const a=ai<0?[...arcs[~ai]].reverse():arcs[ai];q.push(...(q.length?a.slice(1):a))}return q.map(([x,y])=>[+(x*sx+tx).toFixed(7),+(y*sy+ty).toFixed(7)])};
const geo=r=>r.geo||={type:'MultiPolygon',coordinates:r.polys.map(p=>p.map(ring))};
const box=r=>r.box||=(()=>{let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const p of geo(r).coordinates)for(const[x,y]of p[0]){a=Math.min(a,x);c=Math.max(c,x);d=Math.min(d,y);e=Math.max(e,y)}return[a,c,d,e]})();
const inside=(r,x,y)=>{const q=box(r);if(x<q[0]||x>q[1]||y<q[2]||y>q[3])return false;let c=false;for(const pl of geo(r).coordinates)for(const g of pl)for(let i=0,j=g.length-1;i<g.length;j=i++){const[a,s]=g[i],[d,e]=g[j];if((s>y)!==(e>y)&&x<(d-a)*(y-s)/(e-s)+a)c=!c}return c};
const sph=r=>{let s=0;for(let i=0;i<r.length;i++){const[a,c]=r[i],[d,e]=r[(i+1)%r.length];s+=(d-a)*RAD*(2+Math.sin(c*RAD)+Math.sin(e*RAD))}return Math.abs(s*6371*6371/2)};
for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(STORIES)){
  const S=STORIES[name],seen=new Set(),feats=[];for(const y of[...S.frames,...S.cut])for(const r of at(y))if(!seen.has(r)){seen.add(r);feats.push({type:'Feature',properties:{},geometry:geo(r)})}
  if(S.grid){const[a,c,d,e,st]=S.grid;let k=5;const j=()=>((k=k*16807%2147483647)/2147483647-.5)*st*.5,pt=new Map(),p=(i,n)=>{const q=i+','+n;if(!pt.has(q))pt.set(q,[a+i*st+j(),d+n*st+j()]);return pt.get(q)};
    // cutting lines wander like real frontiers instead of running straight
    const edges=new Map(),edge=(i,n,u,v)=>{const q=[i,n,u,v].join(),r=[u,v,i,n].join();if(edges.has(r))return[...edges.get(r)].reverse();if(!edges.has(q)){let l=[p(i,n),p(u,v)];for(let g=0;g<5;g++)l=l.flatMap((s,m)=>{const t=l[m+1];if(!t)return[s];const h=j()*.62;return[s,[(s[0]+t[0])/2-(t[1]-s[1])/st*h,(s[1]+t[1])/2+(t[0]-s[0])/st*h]]});edges.set(q,l)}return edges.get(q)};
    for(let i=0;a+i*st<c;i++)for(let n=0;d+n*st<e;n++)feats.push({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[...edge(i,n,i,n+1),...edge(i,n+1,i+1,n+1).slice(1),...edge(i+1,n+1,i+1,n).slice(1),...edge(i+1,n,i,n).slice(1)]]}})}
  const res=await ms.applyCommands('-i a.json snap -mosaic -explode -each "ix=this.innerX,iy=this.innerY" -o t.json format=topojson no-quantization',{'a.json':{type:'FeatureCollection',features:feats}});
  const T=JSON.parse(res['t.json']),G=Object.values(T.objects)[0].geometries.filter(g=>g.arcs),F=S.frames.map(y=>{const l=at(y),t=new Map();for(const r of l)t.set(r.r,(t.get(r.r)||0)+r.area);return l.sort((a,b)=>t.get(a.r)-t.get(b.r))}); // where records overlap, the smaller state wins, as on the atlas
  const tring=g=>{const q=[];for(const ai of g){const a=ai<0?[...T.arcs[~ai]].reverse():T.arcs[ai];q.push(...(q.length?a.slice(1):a))}return q};
  const raw=G.map(g=>{const pl=g.type==='Polygon'?[g.arcs]:g.arcs,{ix:x,iy:y}=g.properties;return{pl,x,y,own:F.map(l=>{const r=l.find(r=>inside(r,x,y));return r?r.r:-1}),leaf:F.map(l=>{const r=l.find(r=>inside(r,x,y));return r?r.n:-1}),area:pl.reduce((s,p)=>s+p.reduce((t,r,i)=>t+(i?-1:1)*sph(tring(r)),0),0)}});
  // slivers left between slightly different versions of a border join the neighbour they share most of their edge with
  const len=a=>T.arcs[a].reduce((s,q,i,l)=>i?s+Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1]):0,0),use=new Map();raw.forEach((c,i)=>c.pl.flat(2).forEach(a=>{const q=a<0?~a:a;(use.get(q)||use.set(q,[]).get(q)).push(i)}));
  for(const[i,c]of[...raw.entries()].sort((a,b)=>b[1].area-a[1].area)){if(c.area>400)continue;const m=new Map();for(const a of c.pl.flat(2)){const q=a<0?~a:a;for(const n of use.get(q))if(n!==i&&raw[n].area>c.area&&raw[n].own.some(v=>v>=0))m.set(n,(m.get(n)||0)+len(q))}
    const best=[...m].sort((a,b)=>b[1]-a[1])[0];if(best){const n=raw[best[0]];Object.assign(c,{own:n.own,leaf:n.leaf,x:n.x,y:n.y})}}
  const cells=raw.filter(c=>c.area>1&&c.own.some(v=>v>=0));
  const used=new Map(),list=[];const id=a=>{const k=a<0?~a:a;if(!used.has(k)){used.set(k,list.length);list.push(T.arcs[k].map(([x,y])=>[Math.round((x-tx)/sx),Math.round((y-ty)/sy)]).filter((p,i,l)=>!i||i===l.length-1||p[0]!==l[i-1][0]||p[1]!==l[i-1][1]))}const v=used.get(k);return a<0?~v:v};
  for(const c of cells)c.pl=c.pl.map(p=>p.map(r=>r.map(id)));
  const buf=[],w=n=>{n=n>=0?n*2:-n*2-1;while(n>127){buf.push(n&127|128);n=Math.floor(n/128)}buf.push(n)};
  w(list.length);for(const a of list){w(a.length);let x=0,y=0;for(const[p,q]of a){w(p-x);w(q-y);x=p;y=q}}
  w(cells.length);for(const c of cells){w(0);w(0);w(1);w(1);w(Math.round(c.area/100));w(c.pl.length);for(const q of c.pl){w(q.length);for(const r of q){w(r.length);let l=0;for(const a of r){w(a-l);l=a}}}}
  fs.writeFileSync(`app/data/whatif-${name}.bin`,Buffer.from(buf));
  fs.writeFileSync(`app/data/whatif-${name}.json`,JSON.stringify({frames:S.frames,cells:cells.map(c=>[Math.round(c.area/1000*10)/10,+c.x.toFixed(2),+c.y.toFixed(2),c.own,c.leaf.every((v,i)=>v===c.own[i])?0:c.leaf])}));
  // compare each date's total per state with the real record
  const off=[];S.frames.forEach((y,f)=>{const m=new Map(),t=new Map();for(const c of cells)m.set(c.own[f],(m.get(c.own[f])||0)+c.area);for(const r of F[f])t.set(r.r,(t.get(r.r)||0)+r.area);for(const[k,a]of t)if(a>2e4&&Math.abs((m.get(k)||0)/a-1)>.03)off.push(`${y} ${P[k][0]} ${Math.round(a/1e3)}k drawn ${Math.round((m.get(k)||0)/1e3)}k`)});
  console.log(name,'pieces',cells.length,'bin KB',buf.length>>10,'json KB',fs.statSync(`app/data/whatif-${name}.json`).size>>10,'off >3%:',off.length,off.slice(0,6).join('; '));
}
