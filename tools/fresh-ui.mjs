import fs from 'fs';
let h=fs.readFileSync('raw/v2/index.html','utf8'),s=fs.readFileSync('raw/v2/main.js','utf8');
const J=(a,b)=>{if(s.split(a).length!==2)throw Error(s.split(a).length-1+'x '+a.slice(0,80));s=s.replace(a,()=>b)};
const i0=h.indexOf('<header>'),i1=h.indexOf('<dialog id="about">');
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
h=h.slice(0,i0)+`<header>
  <div id="search">
    ${ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>')}
    <input id="q" type="search" placeholder="Search empires, events, years" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hits" aria-label="Search empires, events or years">
    <ul id="hits" role="listbox" hidden></ul>
  </div>
  <nav>
    <div class="seg" role="group" aria-label="Projection"><button id="flat" aria-pressed="true">Map</button><button id="globe" aria-pressed="false">Globe</button></div>
    <button id="surprise">Surprise me</button>
    <button id="layersBtn" class="round" aria-label="Options" aria-expanded="false" aria-controls="layers">${ic('<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>')}</button>
  </nav>
</header>
<div id="layers" class="card" hidden></div>
<aside id="page" class="card" aria-label="State details" hidden></aside>
<div id="eventCard" class="card" role="dialog" aria-label="Event" hidden></div>
<div id="tip" hidden></div>
<div id="zoom" class="card"><button id="zin" aria-label="Zoom in">${ic('<path d="M12 5v14M5 12h14"/>')}</button><button id="zout" aria-label="Zoom out">${ic('<path d="M5 12h14"/>')}</button><button id="zhome" aria-label="Whole world">${ic('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')}</button></div>

<ol id="ranks" class="card" hidden></ol>
<footer class="card">
  <button id="play" aria-label="Play timeline">${ic('<path id="playIcon" d="M7 4.5v15l13-7.5z"/>')}</button>
  <div id="when"><input id="year" aria-label="Year, for example 1279 or 323 BCE" spellcheck="false" autocomplete="off"><p id="era"></p></div>
  <div id="steps"><button id="prev" aria-label="Previous year">${ic('<path d="m14.5 6-6 6 6 6"/>')}</button><button id="next" aria-label="Next year">${ic('<path d="m9.5 6 6 6-6 6"/>')}</button><button id="speed" aria-label="Playback speed">1&times;</button></div>
  <div id="rank" role="group" aria-label="Largest states this year"><div id="top3"></div><button id="rankBtn" aria-expanded="false" aria-controls="ranks">Largest</button></div>
  <div id="track" role="slider" tabindex="0" aria-label="Year" aria-valuemin="-3400" aria-valuemax="2024"><div id="rail"><i id="done"></i></div><div id="ticks" aria-hidden="true"></div><div id="head"></div><div id="ghost" hidden></div></div>
</footer>

<div id="load"><div><h1>Atlas of empires</h1><p id="loadText">Unrolling the maps</p><progress id="bar" max="1" value="0"></progress></div></div>

`+h.slice(i1);
h=h.replace(/family=Alegreya[^"]*/,'family=Instrument+Sans:wght@400;500;600;700&display=swap').replace('Calm dark ocean, muted colours, crisp borders, serif names.','Bright light-blue sea, fresh colours, white borders, floating controls.');
/* js */
s=s.replace(/^function drawRidge\(\)\{[\s\S]*?^\}\n/m,'');
J("ticks();drawRidge();pad()","ticks();pad()");J("{drawRidge();atlas.redraw()}","{ticks();atlas.redraw()}");
s=s.replace(/\n  const chart=v=>.*\n/,'\n');J("if(ev.target.id==='lay-chart')return chart(ev.target.checked);","");J("chart(store.get('chart')==='1');","");
J("+'<h2>Timeline</h2><label><input type=\"checkbox\" id=\"lay-chart\">Territory chart</label><button","+'<button");
J("let showChart=false;\n","");
J(".length*7.4,",".length*7.6,");
J("  $('ranks').innerHTML=","  $('top3').innerHTML=v.slice(0,3).map(o=>`<button data-i=\"${o.idx}\" style=\"--c:${col(o.idx)}\">${esc(P[o.idx][0])}</button>`).join('');\n  $('ranks').innerHTML=");
J("$('ranks').onclick=e=>{const b=e.target.closest('[data-i]');if(b)openPage(+b.dataset.i)};","$('ranks').onclick=$('top3').onclick=e=>{const b=e.target.closest('[data-i]');if(b)openPage(+b.dataset.i)};");
J("Land in ${esc(fmt(year))}, million km²","Largest in ${esc(fmt(year))}, million km²");
J("{top:o?64:112,left:8,right:8,bottom:o?innerHeight*.42:8}:{top:72,left:16,right:o?376:16,bottom:16}","{top:o?70:120,left:8,right:8,bottom:o?innerHeight*.5:176}:{top:76,left:16,right:o?412:16,bottom:136}");
J("<div class=\"top\"><span class=\"med big\">${emblem(i)}</span><div><h2","<div class=\"top\"><span class=\"em\">${emblem(i)}</span><div><h2");
J("stroke=\"#a9c3c2\" stroke-opacity=\".45\"","stroke=\"#111820\" stroke-opacity=\".25\"");J("stroke=\"#ff7452\" stroke-width=\"2\"","stroke=\"#111820\" stroke-width=\"2\"");
fs.writeFileSync('app/index.html',h);fs.writeFileSync('app/main.js',s);
fs.writeFileSync('app/style.css',`:root{color-scheme:light;--ink:#111820;--soft:#56626e;--fill:#eff2f5;--line:#e1e6eb;--card:#fff;--sea:#bcdeed;--sh:0 1px 2px #1118200f,0 10px 34px #11182026;--g:16px;--dock:120px}
*{box-sizing:border-box;min-width:0}
html,body{height:100%;margin:0;overflow:hidden}
body{background:var(--sea);color:var(--ink);font:15px/1.5 "Instrument Sans","Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ol,ul{margin:0;padding:0}ol,ul{list-style:none}
button,input{font:inherit;color:inherit}
button{background:none;border:0;border-radius:12px;min-height:44px;padding:0 16px;cursor:pointer;font-weight:500}
button:hover{background:var(--fill)}
:focus-visible{outline:2.5px solid var(--ink);outline-offset:2px}
[hidden]{display:none!important}
a{color:inherit;text-underline-offset:3px;text-decoration-color:#1118204d}a:hover{text-decoration-color:currentColor}
svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.card{background:var(--card);border-radius:22px;box-shadow:var(--sh)}
#stage{position:fixed;inset:0;outline-offset:-4px;touch-action:none;overflow:hidden}
header{position:fixed;inset:var(--g) var(--g) auto;display:flex;justify-content:space-between;gap:12px;pointer-events:none;z-index:5}header>*{pointer-events:auto}
#search{position:relative;flex:0 1 340px}
#search>svg{position:absolute;left:17px;top:14px;width:20px}
#q{width:100%;height:48px;border:0;border-radius:24px;padding:0 18px 0 47px;background:var(--card);box-shadow:var(--sh);font-size:16px}#q::placeholder{color:var(--soft)}
#hits{position:absolute;top:56px;left:0;width:max(100%,320px);max-width:calc(100vw - 32px);background:var(--card);border-radius:22px;padding:8px;max-height:min(440px,60vh);overflow:auto;box-shadow:var(--sh)}
#hits li{display:flex;gap:12px;align-items:center;padding:7px 10px;border-radius:14px;cursor:pointer;min-height:50px;font-weight:500}
#hits li[aria-selected=true],#hits li:hover{background:var(--fill)}
#hits small{display:block;color:var(--soft);font-size:14px;font-weight:400;line-height:1.3}
.med{flex:none;width:36px;height:36px;border-radius:50%;background:var(--c);--cut:var(--c);display:grid;place-items:center}.med svg,.em svg{width:84%;height:84%;fill:currentColor;stroke:none}
nav{display:flex;gap:8px}nav>*{box-shadow:var(--sh);height:48px;border-radius:24px;background:var(--card)}
.seg{display:flex;padding:4px}.seg button{border-radius:20px;min-height:40px;height:40px}.seg [aria-pressed=true]{background:var(--ink);color:#fff}
.round{width:48px;padding:0;display:grid;place-items:center}.round svg{width:22px}
#layers{position:fixed;z-index:9;top:74px;right:var(--g);width:230px;padding:16px 10px 10px}
#layers h2{font-size:15px;font-weight:600;padding:0 10px 6px}
#layers label{display:flex;justify-content:space-between;flex-direction:row-reverse;align-items:center;min-height:44px;padding:0 10px;border-radius:12px;cursor:pointer}#layers label:hover{background:var(--fill)}
#layers input{appearance:none;width:42px;height:26px;border-radius:13px;background:#c6ced6;position:relative;margin:0;cursor:pointer;transition:background .15s}#layers input::after{content:"";position:absolute;inset:3px auto 3px 3px;width:20px;border-radius:50%;background:#fff;transition:translate .15s}#layers input:checked{background:var(--ink)}#layers input:checked::after{translate:16px}
#layers button{width:100%;background:var(--fill);margin-top:8px}
#zoom{position:fixed;right:var(--g);bottom:calc(var(--dock) + var(--g) + 14px);display:grid;z-index:3;padding:3px}#zoom button{width:44px;padding:0;display:grid;place-items:center;border-radius:19px}#zoom svg{width:20px}
footer{position:fixed;z-index:8;left:50%;translate:-50% 0;bottom:var(--g);width:min(1080px,calc(100vw - 32px));height:var(--dock);display:grid;grid-template-columns:52px auto auto 1fr;gap:0 16px;align-items:center;padding:12px 22px 10px 18px;border-radius:28px!important}
#play{width:52px;height:52px;border-radius:50%;background:var(--ink);color:#fff;padding:0;display:grid;place-items:center}#play:hover{background:#2c3640}#play svg{width:24px;fill:currentColor;stroke:none}
#when{width:158px}
#year{font-weight:700;font-size:32px;line-height:1;letter-spacing:-.035em;border:0;background:none;width:100%;height:36px;padding:0;border-radius:6px;font-variant-numeric:tabular-nums;cursor:text}#year:hover{background:var(--fill)}
#era{color:var(--soft);font-size:14px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#steps{display:flex}#steps button{width:44px;padding:0;display:grid;place-items:center}#steps svg{width:20px}
#rank{display:flex;justify-content:flex-end;gap:4px}#top3{display:flex;overflow:hidden}
#top3 button{display:flex;align-items:center;gap:8px;padding:0 11px;white-space:nowrap}#top3 button::before{content:"";width:12px;height:12px;border-radius:50%;background:var(--c)}
#rankBtn{background:var(--fill)}#rankBtn:hover,#rankBtn[aria-expanded=true]{background:var(--line)}
#ranks{position:fixed;z-index:8;right:max(var(--g),calc(50vw - 540px));bottom:calc(var(--dock) + var(--g) + 12px);width:310px;padding:12px 8px 8px}
#ranks .src{padding:2px 12px 6px}#ranks li button{display:grid;grid-template-columns:32px 1fr auto;gap:12px;align-items:center;width:100%;padding:4px 12px 4px 8px;text-align:left}
#ranks .med{width:32px;height:32px}#ranks .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ranks .a{font-variant-numeric:tabular-nums;color:var(--soft)}#ranks i{display:none}
#track{grid-column:1/-1;position:relative;height:42px;cursor:ew-resize;touch-action:none;margin:0 4px;border-radius:6px}
#rail{position:absolute;inset:3px 0 auto;height:16px;--t:repeating-linear-gradient(90deg,var(--k) 0 2px,transparent 2px 7px);--k:#cbd3da;background:var(--t)}
#done{position:absolute;inset:0 auto 0 0;--k:var(--ink);background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 7px)}
#head,#ghost{position:absolute;pointer-events:none;translate:-50% 0}#head{top:-3px;width:6px;height:28px;border-radius:3px;background:#ff5436;box-shadow:0 0 0 3px #fff}
#ghost{top:0;width:2px;height:22px;background:#11182066}#ghost::after{content:attr(data-y);position:absolute;bottom:30px;left:50%;translate:-50% 0;background:var(--ink);color:#fff;font-size:14px;font-weight:500;padding:3px 10px;border-radius:9px;white-space:nowrap}
#ticks span{position:absolute;bottom:-3px;color:var(--soft);font-size:13px;white-space:nowrap}
#page{position:fixed;z-index:7;top:var(--g);right:var(--g);bottom:var(--g);width:384px;overflow:auto;scrollbar-width:thin;scrollbar-color:#c6ced6 transparent}
#page .top{background:var(--c);padding:22px 22px 20px;display:grid;grid-template-columns:1fr auto auto;gap:14px 4px}
#page .em{width:104px;height:104px;margin:-4px 0 0 -8px;--cut:var(--c);display:block}#page .em svg{width:100%;height:100%}
#page .top>div{grid-column:1/-1;grid-row:2}#page .top button{width:44px;padding:0;background:#ffffff80;border-radius:50%;display:grid;place-items:center}#page .top button:hover{background:#fff}#page .top button svg{width:20px}
#grow{display:none!important}#shut{grid-column:3}
#page h2{font-weight:700;font-size:32px;line-height:1.04;letter-spacing:-.035em;text-wrap:balance;outline:0}#page .top p{margin-top:6px;font-weight:500}
#page .in{padding:22px 22px 26px;display:grid;gap:28px}
#page h3,dialog h3{font-weight:600;font-size:17px;letter-spacing:-.01em;line-height:1.25;margin-bottom:8px}
#page .lead{font-size:16px}
#page .facts{display:grid;grid-template-columns:1fr 1fr;gap:10px}#page .facts>div{background:var(--fill);border-radius:16px;padding:12px 14px}
#page .facts b,.num{display:block;font-weight:700;font-size:19px;line-height:1.3;letter-spacing:-.03em;white-space:nowrap}.num{font-size:24px}
#page small{color:var(--soft);font-size:14px;line-height:1.35;display:block}
.src,.quiet{color:var(--soft);font-size:14px;line-height:1.45}#page .src{margin-top:10px}
.plot{position:relative;padding-top:14px}#yMax{position:absolute;left:0;top:0;font-size:14px;color:var(--soft)}
#spark{width:100%;height:110px;display:block;cursor:pointer;stroke:none;border-radius:0 0 6px 6px}
.xs{display:flex;justify-content:space-between;color:var(--soft);font-size:14px;margin-top:4px}
.steps button{display:grid;grid-template-columns:82px 1fr;gap:12px;text-align:left;width:calc(100% + 24px);margin:0 -12px;padding:9px 12px;align-items:baseline;font-weight:400}.steps b{font-weight:600}
details{border-top:1px solid var(--line)}summary{min-height:52px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:600;list-style:none}summary::-webkit-details-marker{display:none}
summary::after{content:"";width:8px;height:8px;border:solid var(--ink);border-width:0 2px 2px 0;rotate:45deg;margin:0 6px 4px}details[open] summary::after{rotate:225deg;margin-bottom:-4px}
details p{margin-bottom:12px}details .steps,details .chips{margin-bottom:12px}
.chips,.acts{display:flex;flex-wrap:wrap;gap:8px}.acts{margin-top:14px}.chips button,.acts button,.acts a{background:var(--fill);border-radius:22px;min-height:44px;padding:0 16px;display:inline-flex;align-items:center;text-decoration:none;font-weight:500}:is(.chips,.acts) :is(button,a):hover{background:var(--line)}.acts button:disabled{opacity:.4;cursor:default}
#eventCard{position:fixed;z-index:6;left:50%;translate:-50% 0;bottom:calc(var(--dock) + var(--g) + 14px);width:min(440px,calc(100vw - 32px));padding:20px 22px;max-height:50vh;overflow:auto}
#eventCard h2{font-weight:700;font-size:25px;line-height:1.1;letter-spacing:-.03em;margin:3px 44px 8px 0;text-wrap:balance}#eventCard .x{position:absolute;top:12px;right:12px;width:44px;padding:0;font-size:24px;border-radius:50%;background:var(--fill)}
#tip{position:fixed;z-index:4;pointer-events:none;background:var(--ink);color:#fff;padding:8px 13px;border-radius:13px;max-width:260px;line-height:1.3}#tip b{font-weight:600;display:block}#tip small{color:#c9d1d9;font-size:14px}
#load{position:fixed;inset:0;background:var(--sea);z-index:20;display:grid;place-items:center;text-align:center;transition:opacity .5s}
h1{font-weight:700;font-size:clamp(44px,8vw,88px);line-height:1;letter-spacing:-.05em}#load p{margin:16px 0}
progress{width:240px;height:6px;appearance:none;border:0;border-radius:3px;overflow:hidden;background:#fff9}progress::-webkit-progress-bar{background:#fff9}progress::-webkit-progress-value{background:var(--ink)}progress::-moz-progress-bar{background:var(--ink)}
dialog{background:var(--card);color:var(--ink);border:0;border-radius:26px;max-width:600px;width:calc(100vw - 32px);padding:30px;max-height:86vh;box-shadow:var(--sh)}dialog::backdrop{background:#11182059}
dialog h2{font-weight:700;font-size:30px;letter-spacing:-.035em;line-height:1.1;margin-bottom:14px}dialog p{margin-bottom:12px}dialog h3{margin-top:20px}dialog button{background:var(--ink);color:#fff;border-radius:22px;margin-top:6px}dialog button:hover{background:#2c3640}
@media(min-width:821px){body.paged header{right:416px}body.paged #zoom,body.paged #layers{right:416px}body.paged footer{left:var(--g);translate:none;width:calc(100vw - 432px)}body.paged #eventCard{left:calc(50% - 200px)}body.paged #top3{display:none}body.paged #ranks{right:416px}}
@media(max-width:1000px){#top3{display:none}}
@media(max-width:820px){
 :root{--g:12px;--dock:128px}
 header{flex-wrap:wrap;gap:8px}#search{flex:1 1 100%}nav{width:100%}#surprise{flex:1;white-space:nowrap}body.paged nav,body.paged #zoom{display:none}#layers{top:128px}
 footer{width:calc(100vw - 24px);grid-template-columns:48px 1fr auto auto;gap:0 6px;padding:12px 14px 10px}#play{width:48px;height:48px}#when{width:auto;padding-left:6px}#year{font-size:27px}#speed{display:none!important}#steps button{width:44px}#rankBtn{padding:0 12px}
 #page{left:var(--g);width:auto;top:auto;bottom:calc(var(--dock) + var(--g) + 8px);height:36vh;transition:height .25s}#page.tall{height:calc(100vh - var(--dock) - 96px)}
 #page .top{position:sticky;top:0;z-index:1;grid-template-columns:auto 1fr auto auto;align-items:center;padding:12px 12px 12px 14px;gap:8px}#page .em{width:52px;height:52px;margin:0}#page .top>div{grid-column:2;grid-row:1}#page h2{font-size:22px}#page .top p{margin-top:2px;font-size:14px}#grow{display:grid!important}#shut{grid-column:auto}#grow svg{transition:rotate .2s}.tall #grow svg{rotate:180deg}
 #ranks{right:var(--g)}
}
@media(max-width:360px){#rankBtn{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`);
