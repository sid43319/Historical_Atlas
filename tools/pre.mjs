import fs from 'fs';
const d=JSON.parse(fs.readFileSync('raw/clio/cliopatria.geojson'));
const F=d.features.filter(f=>f.properties.Type=='POLITY');
// composites: does the union of components cover them?
const comp=F.filter(f=>f.properties.Components);console.log('composites',comp.length,'paren',F.filter(f=>/^\(/.test(f.properties.Name)).length);
const L=F.filter(f=>!f.properties.Components);const bad={};let ok=0;
for(const c of comp){const p=c.properties,y=p.FromYear,cs=p.Components.split(';').map(s=>s.trim());let a=0;for(const l of L){const q=l.properties;if(q.FromYear<=y&&q.ToYear>=y&&(cs.includes(q.Name)))a+=q.Area}
 const r=a/p.Area;if(Math.abs(r-1)>.03)(bad[p.Name]??=[]).push(y+':'+r.toFixed(2));else ok++}
console.log('ok',ok);for(const k in bad)console.log(k,bad[k].length,bad[k].slice(0,6).join(' '));
console.log(comp.slice(0,400).filter((_,i)=>i%40==0).map(f=>f.properties));
console.log('multi members',[...new Set(L.map(f=>f.properties.MemberOf).filter(m=>/;/.test(m)))].slice(0,20));
console.log('nested',comp.filter(f=>f.properties.MemberOf).slice(0,10).map(f=>f.properties.Name+' in '+f.properties.MemberOf));
fs.writeFileSync('raw/pol.geojson',JSON.stringify({type:'FeatureCollection',features:F.map((f,i)=>({type:'Feature',properties:{i},geometry:f.geometry}))}));
fs.writeFileSync('raw/props.json',JSON.stringify(F.map(f=>f.properties)));
