// Splits the states of one year into provinces for the Sandbox.
// Usage: node tools/provinces.mjs [year]  ->  app/data/sandbox-<year>.bin (same format as borders.bin) and .json
import fs from 'fs';import{createRequire}from'module';const ms=createRequire(import.meta.url)('mapshaper');
const YEAR=+(process.argv[2]||1500),D=JSON.parse(fs.readFileSync('app/data/polities.json')),P=D.polities,[sx,sy]=D.scale,[tx,ty]=D.translate,RAD=Math.PI/180;
/* read borders.bin */
const b=fs.readFileSync('app/data/borders.bin');let o=0;const vi=()=>{let n=0,m=1,c;do{c=b[o++];n+=(c&127)*m;m*=128}while(c>127);return n%2?-(n+1)/2:n/2};
const arcs=Array.from({length:vi()},()=>{let x=0,y=0;return Array.from({length:vi()},()=>[x+=vi(),y+=vi()])});
const recs=Array.from({length:vi()},()=>{const r={n:vi(),r:vi(),from:vi(),to:vi(),area:vi()*100};r.polys=Array.from({length:vi()},()=>Array.from({length:vi()},()=>{let l=0;return Array.from({length:vi()},()=>l+=vi())}));return r}).filter(r=>r.from<=YEAR&&r.to>=YEAR&&r.polys.length);
const ring=g=>{const q=[];for(const ai of g){const a=ai<0?[...arcs[~ai]].reverse():arcs[ai];q.push(...(q.length?a.slice(1):a))}return q.map(([x,y])=>[x*sx+tx,y*sy+ty])};
/* rough people per square km around 1500: a game estimate, first match wins */
const DENS=[[29,33,22,32,14],[-104,-95,16,21.5,26],[-95,-86,13,22,7],[-82,-62,-35,5,5],[-80,-68,38,46,1],[105,112,-9,-5.5,16],[112,123,21,42,28],[102,112,22,36,17],[112,135,42,54,1.2],[128,146,30,42,38],[124,130,33,41,25],[86,93,21,27,40],[72,86,21,32,26],[72,82,8,21,20],[66,72,22,36,9],[78,102,27.5,40,.9],[73,97,36,48,1.1],[92,110,5,28,6],[95,140,-11,20,5],[87,122,40,55,.7],[44,66,25,40,5],[46,87,40,54,.9],[36,44,30,42,8],[26,45,36,42,13],[34,60,12,30,1.6],[2,8,48.5,54,38],[7,19,37,46.5,34],[-6,2,49.5,60,16],[-5,8,42,51,33],[-10,4,36,44,15],[6,19,46,55,24],[19,30,38,48,11],[14,31,48,57,9],[24,50,48,60,4.5],[4,32,55,72,1.4],[30,180,56,80,.12],[-18,12,30,37,8],[-18,38,18,30,.4],[-18,15,4,18,6],[15,34,8,18,3],[34,48,3,16,7],[10,40,-35,4,4]];
const dens=(lon,lat)=>{for(const[a,c,d,e,v]of DENS)if(lon>=a&&lon<=c&&lat>=d&&lat<=e)return v;return 2};
const inside=(polys,x,y)=>{let c=false;for(const pl of polys)for(const r of pl)for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,q]=r[i],[d,e]=r[j];if((q>y)!==(e>y)&&x<(d-a)*(y-q)/(e-q)+a)c=!c}return c};
const mill=y=>1.25*Math.log(Math.tan(Math.PI/4+.4*y*RAD))/RAD,unmill=y=>(2.5*Math.atan(Math.exp(.8*y*RAD))-.625*Math.PI)/RAD;
/* cells */
const feats=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const r of recs){const polys=r.polys.map(pl=>pl.map(ring)),all=polys.flatMap(p=>p[0]),x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1]));
  const st=Math.max(.12,Math.min(.9,Math.sqrt((x1-x0)*(y1-y0)/1600))),pts=[];for(let y=y0+st/2;y<y1;y+=st)for(let x=x0+st/2;x<x1;x+=st)if(inside(polys,x,y))pts.push([x,mill(y),Math.cos(y*RAD),dens(x,y)]);
  // busier land gets smaller provinces
  const W=pts.reduce((a,p)=>a+p[2],0)||1,mean=pts.reduce((a,p)=>a+p[2]*p[3],0)/W,size=mean>18?52e3:mean>7?70e3:mean>2.5?115e3:mean>.5?230e3:450e3,k=Math.max(1,Math.min(pts.length>>2||1,Math.round(r.area/size)));
  const geo={type:'MultiPolygon',coordinates:polys};if(k===1){feats.push({type:'Feature',properties:{o:r.r},geometry:geo});continue}
  let c=[pts[Math.floor(rnd()*pts.length)].slice(0,2)];while(c.length<k){let B=null,bd=-1;for(const p of pts){const d=Math.min(...c.map(q=>(p[0]-q[0])**2+(p[1]-q[1])**2));if(d>bd){bd=d;B=p}}c.push([B[0],B[1]])}
  for(let it=0;it<25;it++){const s=c.map(()=>[0,0,0]);for(const p of pts){let m=0,md=1e9;c.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<md){md=d;m=i}});s[m][0]+=p[0]*p[2];s[m][1]+=p[1]*p[2];s[m][2]+=p[2]}c=c.map((q,i)=>s[i][2]?[s[i][0]/s[i][2],s[i][1]/s[i][2]]:q)}
  const M=5,cells=c.map((q,i)=>{let poly=[[x0-M,mill(y0)-M],[x1+M,mill(y0)-M],[x1+M,mill(y1)+M],[x0-M,mill(y1)+M]];c.forEach((p,j)=>{if(i===j)return;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,dx=p[0]-q[0],dy=p[1]-q[1],side=v=>(v[0]-mx)*dx+(v[1]-my)*dy,out=[];poly.forEach((v,n)=>{const w=poly[(n+1)%poly.length],a=side(v),e=side(w);if(a<=0)out.push(v);if(a*e<0){const t=a/(a-e);out.push([v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t])}});poly=out});
    const ll=poly.map(([x,y])=>[+x.toFixed(6),+Math.max(-89,Math.min(89,unmill(y))).toFixed(6)]);return{type:'Feature',properties:{o:r.r},geometry:{type:'Polygon',coordinates:[[...ll,ll[0]]]}}});
  const out=await ms.applyCommands('-i c.json s.json combine-files -clip target=c source=s -o out.json format=geojson target=c',{'c.json':{type:'FeatureCollection',features:cells},'s.json':{type:'Feature',properties:{},geometry:geo}});
  feats.push(...JSON.parse(out['out.json']).features.filter(f=>f.geometry));
}
const res=await ms.applyCommands('-i a.json snap -clean -o t.json format=topojson no-quantization',{'a.json':{type:'FeatureCollection',features:feats}});
const T=JSON.parse(res['t.json']),G=Object.values(T.objects)[0].geometries.filter(g=>g.arcs);
const I=T.arcs.map(a=>a.map(([x,y])=>[Math.round((x-tx)/sx),Math.round((y-ty)/sy)]).filter((p,i,l)=>!i||i===l.length-1||p[0]!==l[i-1][0]||p[1]!==l[i-1][1]));
/* facts */
const sph=r=>{let s=0;for(let i=0;i<r.length;i++){const[a,c]=r[i],[d,e]=r[(i+1)%r.length];s+=(d-a)*RAD*(2+Math.sin(c*RAD)+Math.sin(e*RAD))}return Math.abs(s*6371*6371/2)};
const tring=g=>{const q=[];for(const ai of g){const a=ai<0?[...T.arcs[~ai]].reverse():T.arcs[ai];q.push(...(q.length?a.slice(1):a))}return q};
const prov=G.map(g=>{const pl=g.type==='Polygon'?[g.arcs]:g.arcs,rings=pl.map(p=>p.map(tring)),A=rings.map(p=>p.reduce((s,r,i)=>s+(i?-1:1)*sph(r),0)),big=rings[A.indexOf(Math.max(...A))][0],area=A.reduce((a,c)=>a+c,0);
  let lon=0,lat=0;for(const[x,y]of big){lon+=x/big.length;lat+=y/big.length}return{o:g.properties.o,pl,area,lon,lat,pts:rings.flatMap(p=>p[0]).filter((_,i)=>i%2===0)}}).filter(p=>p.area>150);
const use=new Map();prov.forEach((p,i)=>{for(const q of p.pl)for(const r of q)for(const a of r){const k=a<0?~a:a;let u=use.get(k);if(!u)use.set(k,u=new Set());u.add(i)}});
const nb=prov.map(()=>new Set()),sea=prov.map(()=>new Set());for(const u of use.values())for(const a of u)for(const c of u)if(a!==c)nb[a].add(c);
const km=(a,c)=>{const p=a[1]*RAD,q=c[1]*RAD;return 6371*Math.hypot((a[0]-c[0])*RAD*Math.cos((p+q)/2),p-q)},bx=prov.map(p=>[Math.min(...p.pts.map(q=>q[0])),Math.max(...p.pts.map(q=>q[0])),Math.min(...p.pts.map(q=>q[1])),Math.max(...p.pts.map(q=>q[1]))]);
const land=()=>{const c=prov.map(()=>-1);let n=0;prov.forEach((_,i)=>{if(c[i]>=0)return;const q=[i];c[i]=n;while(q.length)for(const j of nb[q.pop()])if(c[j]<0){c[j]=n;q.push(j)}n++});return c};
const near=(i,j,max)=>{if(bx[i][0]-bx[j][1]>12||bx[j][0]-bx[i][1]>12||bx[i][2]-bx[j][3]>8||bx[j][2]-bx[i][3]>8)return 1e9;let m=1e9;for(const p of prov[i].pts)for(const q of prov[j].pts){if(Math.abs(p[1]-q[1])>8)continue;const d=km(p,q);if(d<m)m=d}return m};
const comp=land();for(let i=0;i<prov.length;i++)for(let j=i+1;j<prov.length;j++)if(comp[i]!==comp[j]&&near(i,j)<260){sea[i].add(j);sea[j].add(i)}
// far-off islands get one long sea lane to the nearest shore
for(let i=0;i<prov.length;i++)if(!nb[i].size&&!sea[i].size){let m=1500,mj=-1;prov.forEach((p,j)=>{if(j===i)return;const d=km([prov[i].lon,prov[i].lat],[p.lon,p.lat]);if(d<m){m=d;mj=j}});if(mj>=0){sea[i].add(mj);sea[mj].add(i)}}
/* write */
const buf=[];const w=n=>{n=n>=0?n*2:-n*2-1;while(n>127){buf.push(n&127|128);n=Math.floor(n/128)}buf.push(n)};
w(I.length);for(const a of I){w(a.length);let x=0,y=0;for(const[p,q]of a){w(p-x);w(q-y);x=p;y=q}}
w(prov.length);for(const p of prov){w(p.o);w(p.o);w(YEAR);w(YEAR);w(Math.round(p.area/100));w(p.pl.length);for(const q of p.pl){w(q.length);for(const r of q){w(r.length);let l=0;for(const a of r){w(a-l);l=a}}}}
fs.writeFileSync(`app/data/sandbox-${YEAR}.bin`,Buffer.from(buf));
const out=prov.map((p,i)=>[p.o,Math.round(p.area/1000),+(p.area*dens(p.lon,p.lat)/1e6).toFixed(2),+p.lon.toFixed(1),+p.lat.toFixed(1),[...nb[i]],[...sea[i]]]);
fs.writeFileSync(`app/data/sandbox-${YEAR}.json`,JSON.stringify({year:YEAR,provinces:out}));
const st=new Map();out.forEach(p=>{const s=st.get(p[0])||[0,0,0];s[0]++;s[1]+=p[1];s[2]+=p[2];st.set(p[0],s)});const src=new Map();recs.forEach(r=>src.set(r.r,(src.get(r.r)||0)+r.area/1000));
const off=[...src].filter(([k,a])=>a>20&&Math.abs((st.get(k)?.[1]||0)/a-1)>.05).map(([k,a])=>[P[k][0],Math.round(a),st.get(k)?.[1]]);
console.log('provinces',prov.length,'states',st.size,'of',src.size,'bin',buf.length,'area off by >5%',JSON.stringify(off),'isolated',out.filter(p=>!p[5].length&&!p[6].length).map(p=>P[p[0]][0]).join(', '));
console.log([...st].sort((a,b)=>b[1][2]-a[1][2]).slice(0,45).map(([k,s])=>`${P[k][0]} ${s[0]}p ${s[1]}k ${s[2].toFixed(1)}m`).join(' | '));
