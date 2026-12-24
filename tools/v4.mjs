// builds v4 from raw/v3 (safe to rerun)
import fs from 'fs';
let g=fs.readFileSync('raw/v3/engine.js','utf8'),s=fs.readFileSync('raw/v3/main.js','utf8'),h=fs.readFileSync('raw/v3/index.html','utf8'),c=fs.readFileSync('raw/v3/style.css','utf8');
const mk=(get,set)=>(a,b)=>{const t=get();if(t.split(a).length!==2)throw Error(t.split(a).length-1+'x '+a.slice(0,90));set(t.replace(a,()=>b))};
const G=mk(()=>g,v=>g=v),J=mk(()=>s,v=>s=v),H=mk(()=>h,v=>h=v),C=mk(()=>c,v=>c=v);
/* ---- map: emblems no longer depend on names ---- */
G("if (layers.labels) {\n","if (layers.labels || layers.emblems) {\n");
G("const raw = L.f * loc, minf","if (!layers.labels) return wantMedal && drawEmblem(L, cx, cy, alpha, loc);\n    const raw = L.f * loc, minf");
G("  function drawLabel(","  // Names off: the emblem stands alone in the middle of its state\n  function drawEmblem(L, x, y, alpha, loc) {\n    const mid = L.midw * loc, r = clamp(mid * 0.3, 11, 18); if (mid < 2 * r * 0.8 || x < -r || x > W + r || y < -r || y > H + r || !free(x - r, y - r, x + r, y + r)) return false;\n    const m = medallion(L.idx); if (!m) return false; boxes.push([x - r - 2, y - r - 2, x + r + 2, y + r + 2]);\n    ctx.globalAlpha = alpha; ctx.drawImage(m, x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; return true;\n  }\n  function drawLabel(");
/* ---- colours ---- */
const pal=['#e9775f','#f2b0b4','#4f8fdb','#f3b53f','#62b884','#7a80d9','#4bb0c9','#a67fd3','#2fae98','#f2944a','#c99c70','#8fa3bd','#a5c44f','#f6d685','#3f9fae','#d6769f','#c9785a','#bcaeea','#dfc641','#8accb5','#f5ab8d','#a8a660','#86aeea','#c5d97f'];
g=g.replace(/export const PALETTE = \[[\s\S]*?\];/,'export const PALETTE = [\n  '+[0,8,16].map(i=>pal.slice(i,i+8).map(x=>`'${x}'`).join(', ')).join(',\n  ')+',\n];');
G("vec3 deep = vec3(.735,.872,.930), shelf = vec3(.815,.922,.960);","vec3 deep = vec3(.800,.843,.910), shelf = vec3(.862,.895,.945);");
G("space = vec3(.735,.872,.930);","space = vec3(.800,.843,.910);");
G("vec3(.972,.966,.948)","vec3(.985,.985,.985)");G("vec3(.47,.68,.78)","vec3(.50,.58,.72)");
g=g.replaceAll('#111820','#151a2d').replaceAll('rgba(40,110,150,.22)','rgba(60,90,150,.22)').replaceAll('rgba(90,160,195,.30)','rgba(110,140,195,.30)');
/* ---- timeline ---- */
const f0=h.indexOf('<footer'),f1=h.indexOf('</footer>');const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
h=h.slice(0,f0)+`<footer class="card">
  <button id="play" aria-label="Play timeline">${ic('<path id="playIcon" d="M7 4.5v15l13-7.5z"/>')}</button>
  <div id="when"><button id="prev" aria-label="Previous year">${ic('<path d="m14.5 6-6 6 6 6"/>')}</button><input id="year" aria-label="Year, for example 1279 or 323 BCE" spellcheck="false" autocomplete="off"><button id="next" aria-label="Next year">${ic('<path d="m9.5 6 6 6-6 6"/>')}</button></div>
  <p id="era"></p>
  <div id="more"><button id="speed" aria-label="Playback speed">1&times;</button><button id="rankBtn" aria-expanded="false" aria-controls="ranks">Largest states</button></div>
  <div id="track" role="slider" tabindex="0" aria-label="Year" aria-valuemin="-3400" aria-valuemax="2024"><div id="rail"><i id="done"></i><div id="cuts"></div></div><div id="ticks" aria-hidden="true"></div><div id="head"></div><div id="ghost" hidden></div></div>
`+h.slice(f1);
s=s.replace(/^function ticks\(\)\{.*$/m,()=>"function ticks(){const w=$('track').clientWidth,k=phone()?8:8.8;let last=-99,o='';for(const y of [-3000,-2000,-1000,1,500,1000,1500,1600,1700,1800,1900,2000]){const x=toX(y)*w,m=fmt(y).length*k,l=Math.min(w-m,Math.max(0,x-m/2));if(l<last+(phone()?12:26))continue;last=l+m;o+=`<i style=\"left:${x}px\"></i><span style=\"left:${l}px;width:${m}px\">${fmt(y)}</span>`}$('ticks').innerHTML=o;$('cuts').innerHTML=ERAS.slice(1).map(e=>`<i style=\"left:${toX(e[0])*100}%\"></i>`).join('')}");
J("  $('top3').innerHTML=v.slice(0,3).map(o=>`<button data-i=\"${o.idx}\" style=\"--c:${col(o.idx)}\">${esc(P[o.idx][0])}</button>`).join('');\n","");
J("$('ranks').onclick=$('top3').onclick=","$('ranks').onclick=");
J("g.dataset.y=fmt(y);","g.dataset.y=`${fmt(y)}, ${ERAS.findLast(e=>e[0]<=y)[1]}`;");
J("g.className=toX(y)>.85?'r':''","g.className=toX(y)>.85?'r':toX(y)<.15?'l':''");
J("right:o?412:16,bottom:136}","right:o?472:16,bottom:156}");J("bottom:o?innerHeight*.5:176}","bottom:o?innerHeight*.52:176}");
s=s.replaceAll('stroke="#111820"','stroke="#151a2d"');
/* ---- styles ---- */
c=c.replaceAll('#1118','#151a').replace('--ink:#151a20','--ink:#151a2d');
c=c.replaceAll('#151a200f','#151a2d14').replaceAll('#151a2026','#151a2d29').replaceAll('#151a204d','#151a2d66').replaceAll('#151a2066','#151a2d80').replaceAll('#151a2059','#151a2d66').replaceAll('#2c3640','#1b37b3');
C('--soft:#56626e;--fill:#eff2f5;--line:#e1e6eb;--card:#fff;--sea:#bcdeed','--soft:#4c546b;--fill:#eef1f8;--line:#d9dfeb;--card:#fff;--sea:#ccd7e8;--blue:#2546d3');C('--dock:120px','--dock:136px');
c=c.replaceAll('#c6ced6','#aab3c6');
c=c.replace(/^footer\{[\s\S]*?(?=^#ranks\{)/m,`footer{position:fixed;z-index:8;left:var(--g);right:var(--g);bottom:var(--g);height:var(--dock);display:grid;grid-template-columns:52px auto 1fr auto;gap:0 14px;align-items:center;padding:12px 24px 12px 18px}
#play{width:52px;height:52px;border-radius:50%;background:var(--blue);color:#fff;padding:0;display:grid;place-items:center}#play:hover{background:#1b37b3}#play svg{width:24px;fill:currentColor;stroke:none}
#when{display:flex;align-items:center}#when button{width:44px;padding:0;display:grid;place-items:center}#when svg{width:22px}
#year{font-weight:700;font-size:30px;line-height:1;letter-spacing:-.03em;border:0;background:none;width:152px;height:44px;padding:0;text-align:center;border-radius:12px;font-variant-numeric:tabular-nums;cursor:text}#year:hover{background:var(--fill)}
#era{font-size:18px;font-weight:500;line-height:1.25;color:var(--soft)}
#more{display:flex;gap:8px}#more button{background:var(--fill)}#more button:hover,#rankBtn[aria-expanded=true]{background:var(--line)}#speed{min-width:52px;padding:0 10px}
`);
c=c.replace(/^#ranks\{.*$/m,"#ranks{position:fixed;z-index:8;right:var(--g);bottom:calc(var(--dock) + var(--g) + 12px);width:340px;padding:14px 8px 8px}");
c=c.replace(/^#track\{[\s\S]*?(?=^#page\{)/m,`#track{grid-column:1/-1;position:relative;height:50px;cursor:pointer;touch-action:none;margin:0 6px;border-radius:8px}
#rail{position:absolute;inset:8px 0 auto;height:10px;border-radius:5px;background:#cfd7e6;overflow:hidden}
#done{position:absolute;inset:0 auto 0 0;background:var(--blue)}#cuts i{position:absolute;top:0;bottom:0;width:2px;background:#fff}
#head,#ghost{position:absolute;pointer-events:none;translate:-50% 0}#head{top:1px;width:24px;height:24px;border-radius:50%;background:#fff;border:6px solid var(--blue);box-shadow:0 1px 5px #151a2d59}
#ghost{top:4px;width:2px;height:18px;background:var(--ink)}#ghost::after{content:attr(data-y);position:absolute;bottom:26px;left:50%;translate:-50% 0;background:var(--ink);color:#fff;font-size:15px;font-weight:500;padding:5px 12px;border-radius:10px;white-space:nowrap}#ghost.r::after{left:auto;right:-12px;translate:none}#ghost.l::after{left:-12px;translate:none}
#ticks i{position:absolute;top:21px;width:2px;height:5px;margin-left:-1px;background:#8e98ae}#ticks span{position:absolute;bottom:0;color:var(--ink);font-size:15px;font-weight:500;line-height:20px;text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums}
`);
c=c.replace(/^#page\{[\s\S]*?(?=^#eventCard\{)/m,`#page{position:fixed;z-index:7;top:var(--g);right:var(--g);bottom:var(--g);width:440px;overflow:auto;scrollbar-width:thin;scrollbar-color:#aab3c6 transparent;scrollbar-gutter:stable}
#page .top{position:sticky;top:0;z-index:1;background:#fff;border-bottom:1px solid var(--line);padding:20px 14px 18px 24px;display:grid;grid-template-columns:72px 1fr auto auto;gap:0 14px;align-items:center}
#page .em{width:72px;height:72px;border-radius:50%;background:var(--c);--cut:var(--c);display:grid;place-items:center}
#page .top button{width:44px;padding:0;background:var(--fill);border-radius:50%;display:grid;place-items:center;align-self:start}#page .top button:hover{background:var(--line)}#page .top button svg{width:20px}
#grow{display:none!important}#shut{grid-column:4}
#page h2{font-weight:700;font-size:28px;line-height:1.1;letter-spacing:-.03em;text-wrap:balance;outline:0}#page .top p{margin-top:5px;font-size:16px;color:var(--soft)}
#page .in{display:grid;gap:10px;background:#e3e8f2}#page .in>*{background:#fff;padding:24px 14px 26px 24px}
#page h3,dialog h3{font-weight:700;font-size:20px;letter-spacing:-.015em;line-height:1.25;margin-bottom:10px}
#page .lead{font-size:18px;line-height:1.55}
#page .facts{display:grid;grid-template-columns:1fr 1fr}#page .facts>div+div{border-left:1px solid var(--line);padding-left:18px}#page .facts>div{padding-right:12px}
#page .facts b,.num{display:block;font-weight:700;font-size:21px;line-height:1.3;letter-spacing:-.03em;white-space:nowrap;margin:2px 0 4px}#page .num{font-size:28px}
#page small{color:var(--soft);font-size:16px;line-height:1.4;display:block}
.src,.quiet{color:var(--soft);font-size:15px;line-height:1.5}#page .src{margin-top:14px;font-size:16px}
.plot{position:relative;padding-top:18px}#yMax{position:absolute;left:0;top:0;font-size:15px;font-weight:500}
#spark{width:100%;height:124px;display:block;cursor:pointer;stroke:none;border-bottom:2px solid var(--ink)}
.xs{display:flex;justify-content:space-between;font-size:15px;font-weight:500;margin-top:6px}
.steps button{display:grid;grid-template-columns:92px 1fr;gap:14px;text-align:left;width:calc(100% + 16px);margin:0 -8px;padding:12px 8px;align-items:baseline;font-weight:400;font-size:17px;line-height:1.45;border-radius:0;border-top:1px solid var(--line)}.steps h3+button,details .steps button:first-child{border-top:0}.steps b{font-weight:700;color:var(--blue);font-size:16px}
#page .more{padding-top:6px;padding-bottom:10px}details+details{border-top:1px solid var(--line)}summary{min-height:58px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;font-weight:600;font-size:18px;line-height:1.3;list-style:none}summary::-webkit-details-marker{display:none}
summary::after{content:"";flex:none;width:9px;height:9px;border:solid var(--blue);border-width:0 2px 2px 0;rotate:45deg;margin:0 8px 4px}details[open] summary::after{rotate:225deg;margin-bottom:-4px}
details p{margin-bottom:14px;font-size:17px;line-height:1.55}details .steps,details .chips{margin-bottom:14px}
.chips,.acts{display:flex;flex-wrap:wrap;gap:8px}.acts{margin-top:16px}.chips button,.acts button,.acts a{background:var(--fill);border-radius:22px;min-height:44px;padding:0 16px;display:inline-flex;align-items:center;text-decoration:none;font-weight:500;font-size:16px}:is(.chips,.acts) :is(button,a):hover{background:var(--line)}.acts button:disabled{opacity:.4;cursor:default}
`);
c=c.replace('#eventCard h2{','#eventCard>p:not(.quiet){font-size:17px}#eventCard h2{');
C(':focus-visible{outline:2.5px solid var(--ink)',':focus-visible{outline:3px solid var(--blue)');
c=c.replace(/^@media\(min-width:821px\)[\s\S]*$/m,`@media(min-width:821px){body.paged :is(header,footer){right:472px}body.paged :is(#zoom,#layers,#ranks){right:472px}body.paged #eventCard{left:calc(50% - 228px)}}
@media(min-width:821px) and (max-width:1200px){#page{width:380px}body.paged :is(header,footer,#zoom,#layers,#ranks){right:412px}body.paged #era{display:none}body.paged footer{grid-template-columns:52px 1fr auto}body.paged #surprise{display:none}}
@media(max-width:820px){
 :root{--g:12px;--dock:132px}
 header{flex-wrap:wrap;gap:8px}#search{flex:1 1 100%}nav{width:100%}#surprise{flex:1;white-space:nowrap}body.paged nav,body.paged #zoom{display:none}#layers{top:128px}
 footer{grid-template-columns:48px 1fr auto;gap:0 4px;padding:12px 14px 10px}#play{width:48px;height:48px}#year{width:104px;font-size:24px}#when button{flex:none}#era,#speed{display:none}#rankBtn{padding:0 9px;font-size:0}#rankBtn::before{content:"Largest";font-size:15px}
 #ticks span{font-size:14px}#ranks{left:var(--g);width:auto}
 #page{left:var(--g);width:auto;top:auto;bottom:calc(var(--dock) + var(--g) + 8px);height:38vh;transition:height .25s;scrollbar-gutter:auto;scrollbar-width:none}#page.tall{height:calc(100vh - var(--dock) - 96px)}
 #page .top{grid-template-columns:48px 1fr auto auto;padding:12px 10px 12px 12px;gap:0 6px}#page .em{width:48px;height:48px}#page h2{font-size:21px}#page .top p{margin-top:2px;font-size:14px;letter-spacing:-.02em;white-space:nowrap}#page .top button{align-self:center}#grow{display:grid!important}#grow svg{transition:rotate .2s}.tall #grow svg{rotate:180deg}
 #page .in>*{padding:20px 16px 22px}#page .lead{font-size:17px}#page .facts b{font-size:18px}#page .facts>div{padding-right:8px}#page .facts>div+div{padding-left:12px}
}
@media(max-width:360px){#rankBtn{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`);
h=h.replace('Bright light-blue sea, fresh colours, white borders, floating controls.','Pale slate-blue sea, clear colours, cobalt accent, white sectioned panel, solid timeline.');
fs.writeFileSync('app/engine.js',g);fs.writeFileSync('app/main.js',s);fs.writeFileSync('app/index.html',h);fs.writeFileSync('app/style.css',c);
