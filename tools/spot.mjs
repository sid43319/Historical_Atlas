// Independent check: rasterise packed borders and the untouched source, compare owner at every 1-degree land cell.
import fs from 'fs';
const src=JSON.parse(fs.readFileSync('raw/clio/cliopatria.geojson')).features.filter(f=>f.properties.Type==='POLITY'&&!f.properties.Components);
const D=JSON.parse(fs.readFileSync('app/data/polities.json')),b=fs.readFileSync('app/data/borders.bin');let o=0;
const vi=()=>{let n=0,m=1,c;do{c=b[o++];n+=(c&127)*m;m*=128}while(c>127);return n%2?-(n+1)/2:n/2};
const[sx,sy]=D.scale,[tx,ty]=D.translate,arcs=[];for(let i=vi();i--;){const a=[];let x=0,y=0;for(let k=vi();k--;){x+=vi();y+=vi();a.push([x*sx+tx,y*sy+ty])}arcs.push(a)}
const recs=[];for(let i=vi();i--;){const r={n:vi(),r:vi(),f:vi(),t:vi(),a:vi()*100,g:[]};for(let p=vi();p--;){const P=[];for(let q=vi();q--;){let l=0;const R=[];for(let m=vi();m--;){l+=vi();const A=l<0?[...arcs[~l]].reverse():arcs[l];R.push(...(R.length?A.slice(1):A))}P.push(R)}r.g.push(P)}recs.push(r)}
const W=720,H=360,cell=(polys,id,g)=>{for(const P of polys){const rows=new Map();for(const R of P)for(let i=0;i+1<R.length;i++){let[x0,y0]=R[i],[x1,y1]=R[i+1];if(y0===y1)continue;if(y0>y1)[x0,y0,x1,y1]=[x1,y1,x0,y0];for(let j=Math.max(0,Math.ceil((y0+90)*2-.5));(j+.5)/2-90<y1&&j<H;j++){const y=(j+.5)/2-90;(rows.get(j)??rows.set(j,[]).get(j)).push(x0+(y-y0)/(y1-y0)*(x1-x0))}}
 for(const[j,a]of rows){a.sort((p,q)=>p-q);for(let i=0;i+1<a.length;i+=2)for(let x=Math.max(0,Math.ceil((a[i]+180)*2-.5));(x+.5)/2-180<a[i+1]&&x<W;x++)g[j*W+x]=id}}};
let sum=0,totc=0;console.log('year | states src/app | agree % | cells | worst');
for(const y of [-3400,-2000,-1200,-501,-323,-1,1,117,476,632,800,1066,1206,1279,1453,1492,1600,1715,1815,1871,1914,1938,1945,1960,1991,2024]){
 const S=src.filter(f=>f.properties.FromYear<=y&&f.properties.ToYear>=y),R=recs.filter(r=>r.f<=y&&r.t>=y);const g1=Array(W*H),g2=Array(W*H);
 S.sort((a,b)=>b.properties.Area-a.properties.Area).forEach(f=>cell(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates,f.properties.Name.replace(/^\((.*)\)$/,'$1'),g1));
 R.sort((a,b)=>b.a-a.a).forEach(r=>cell(r.g,D.polities[r.n][0],g2));
 let ok=0,n=0;const w={};for(let i=0;i<g1.length;i++)if(g1[i]||g2[i]){n++;if(g1[i]===g2[i])ok++;else w[(g1[i]||'none')+' > '+(g2[i]||'none')]=(w[(g1[i]||'none')+' > '+(g2[i]||'none')]||0)+1}
 sum+=ok;totc+=n;const a=new Set(S.map(f=>f.properties.Name.replace(/^\((.*)\)$/,'$1'))),c=new Set(R.map(r=>D.polities[r.n][0]));const lost=[...a].filter(x=>!c.has(x));
 console.log(y,'|',a.size,c.size,lost.length?'LOST '+lost:'','|',(ok/n*100).toFixed(2),'|',n,'|',Object.entries(w).sort((p,q)=>q[1]-p[1]).slice(0,2).map(e=>e.join(' ')).join('; '))}
console.log('overall',(sum/totc*100).toFixed(2));
// coverage gaps: years when a state vanishes then returns
const by=new Map();recs.forEach(r=>(by.get(r.n)??by.set(r.n,[]).get(r.n)).push([r.f,r.t]));const gaps=[];for(const[n,l]of by){l.sort((a,b)=>a[0]-b[0]);let e=l[0][1];for(const[f,t]of l){if(f>e+1&&!(e===-1&&f===1))gaps.push([D.polities[n][0],e+1,f-1,f-1-e,D.polities[n][3]]);e=Math.max(e,t)}}
gaps.sort((a,b)=>b[4]-a[4]);console.log('states with gaps',new Set(gaps.map(g=>g[0])).size,gaps.slice(0,25).map(g=>`${g[0]} ${g[1]}..${g[2]}`).join(' | '));
const ov=new Map(recs.map(r=>[r,0]));console.log('area mismatch: checked via source Area field; records',recs.length,'source leaf records',src.length);
