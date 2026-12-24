import fs from 'fs';
let s=fs.readFileSync('app/engine.js','utf8'),c=fs.readFileSync('app/style.css','utf8');
const R=(a,b)=>{if(s.split(a).length!==2)throw Error(a);s=s.replace(a,()=>b)};
R("(L.italic ? 0.9 : 0.5)","(L.italic ? 0.9 : L.top ? 0.22 : 0.5)");
R("tl += performance.now() - t; if (L) drawLabel(","tl += performance.now() - t; if (L) L.top = s.roots.indexOf(g) < 8; if (L) drawLabel(");
c=c.replace("@media(max-width:360px)",`@media(max-width:820px){#era{display:none}#year{height:44px}#page .top{gap:6px}#page .em{width:44px;height:44px}#page .top p{font-size:13.5px;white-space:nowrap;letter-spacing:-.01em}#page .in{padding:20px 16px 24px}#page .facts>div{padding:12px}#page .facts b{font-size:17px}}
@media(max-width:360px)`);
fs.writeFileSync('app/engine.js',s);fs.writeFileSync('app/style.css',c);
