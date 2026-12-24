import fs from 'fs';
const d=JSON.parse(fs.readFileSync(process.argv[2]));const F=d.features;
console.log(F.length,F[0].properties,F[5000].properties);
let v=0,pre={};for(const f of F){const w=c=>{if(typeof c[0]==='number'){v++;const p=(String(c[0]).split('.')[1]||'').length;pre[p]=(pre[p]||0)+1}else c.forEach(w)};w(f.geometry.coordinates)}
console.log('verts',v,pre);
const t={};F.forEach(f=>t[f.properties.Type]=(t[f.properties.Type]||0)+1);console.log(t);
const by={};for(const f of F){const p=f.properties,b=by[p.Name]??={n:0,a:0,y:0,f:1e9,t:-1e9,T:p.Type,m:p.MemberOf||p.Components};b.n++;if(p.Area>b.a){b.a=p.Area;b.y=p.FromYear}b.f=Math.min(b.f,p.FromYear);b.t=Math.max(b.t,p.ToYear)}
const L=Object.entries(by).sort((a,b)=>b[1].a-a[1].a);console.log('names',L.length);
console.log(L.slice(0,230).map(([k,b])=>`${k}|${(b.a/1e6).toFixed(2)}@${b.y}|${b.f}..${b.t}|${b.n}${b.T=='POLITY'?'':'R'}`).join('\n'));
for(const y of [-3000,-2000,-1200,-500,-1,0,1,117,800,1279,1500,1700,1914,1950,2024]){const a=F.filter(f=>f.properties.FromYear<=y&&f.properties.ToYear>=y);console.log(y,a.length,a.filter(f=>f.properties.Type!='POLITY').length)}
