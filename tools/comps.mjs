import fs from 'fs';const P=JSON.parse(fs.readFileSync('raw/props.json'));
const c={};for(const p of P)if(p.Components){const o=c[p.Name]??={f:1e9,t:-1e9,a:0,s:new Set()};o.f=Math.min(o.f,p.FromYear);o.t=Math.max(o.t,p.ToYear);o.a=Math.max(o.a,p.Area);p.Components.split(';').forEach(s=>o.s.add(s))}
console.log(Object.entries(c).sort((a,b)=>b[1].a-a[1].a).map(([k,o])=>`${k} ${o.f}..${o.t} ${(o.a/1e6).toFixed(2)} [${o.s.size}] ${[...o.s].slice(0,5).join('; ')}`).join('\n'));
const n={};for(const p of P)if(!p.Components&&!c['('+p.Name+')']){const o=n[p.Name]??={f:1e9,t:-1e9,a:0};o.f=Math.min(o.f,p.FromYear);o.t=Math.max(o.t,p.ToYear);o.a=Math.max(o.a,p.Area)}
console.log('\n#### others .25-1.4M\n'+Object.entries(n).filter(e=>e[1].a>.25e6&&e[1].a<1.42e6).sort((a,b)=>a[1].f-b[1].f).map(([k,o])=>`${k} ${o.f}..${o.t}`).join(' | '));
console.log('\n#### ancient small\n'+Object.entries(n).filter(e=>e[1].a<=.25e6&&e[1].f<-300).map(([k,o])=>`${k} ${o.f}..${o.t}`).join(' | '));
