import fs from 'fs';const s={},r=n=>Math.round(n*100);
for(const x of ['land','lakes','rivers_lake_centerlines']){const out=[];for(const f of JSON.parse(fs.readFileSync(`raw/ne/ne_50m_${x}.geojson`)).features){if(!f.geometry)continue;const k=f.properties.scalerank;if(x!='land'&&k>(x=='lakes'?3:5))continue;
const w=c=>{if(!c.length)return;if(typeof c[0][0]=='number'){const a=[];let px,py;for(const p of c){const X=r(p[0]),Y=r(p[1]);if(X!==px||Y!==py)a.push(X,Y);px=X;py=Y}if(a.length>=4)out.push(a)}else c.forEach(w)};w(f.geometry.coordinates)}s[x.split('_')[0]]=out}
fs.writeFileSync('app/data/base.json',JSON.stringify(s));console.log(fs.statSync('app/data/base.json').size,Object.entries(s).map(([k,v])=>k+v.length)+'');
