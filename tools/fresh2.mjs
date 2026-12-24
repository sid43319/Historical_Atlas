// polish on top of fresh.mjs / fresh-ui.mjs (run once)
import fs from 'fs';
let s=fs.readFileSync('app/engine.js','utf8'),c=fs.readFileSync('app/style.css','utf8');
const R=(a,b)=>{if(s.split(a).length!==2)throw Error(a);s=s.replace(a,()=>b)},C=(a,b)=>{if(c.split(a).length!==2)throw Error(a);c=c.replace(a,()=>b)};
// names may overhang a state a little, as on modern maps
R("minf = L.italic ? 11.5 : 10.5; if (raw < minf) return false;","minf = 11.5; if (raw < minf * (L.italic ? 0.9 : 0.5)) return false;");
R("f = raw > cap ? cap + (raw - cap) * 0.06 : raw;","f = raw < minf ? minf : raw > cap ? cap + (raw - cap) * 0.06 : raw;");
R("const shrink = Math.min(1, f / raw)","const shrink = f / raw");
R("clamp((raw - minf) / 1.5 + 0.35, 0, 1)","1");
C("border-radius:50%;display:grid;place-items:center}#page .top button:hover","border-radius:50%;display:grid;place-items:center;align-self:start}#page .top button:hover");
C("#when{width:158px}","#when{width:190px}");
C("scrollbar-width:thin;scrollbar-color:#c6ced6 transparent}","scrollbar-width:none}");
C(".tall #grow svg","#page .top button{align-self:center}.tall #grow svg");
fs.writeFileSync('app/engine.js',s);fs.writeFileSync('app/style.css',c);
