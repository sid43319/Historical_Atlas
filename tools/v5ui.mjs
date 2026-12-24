import fs from 'fs';
let s=fs.readFileSync('raw/v4/main.js','utf8'),h=fs.readFileSync('raw/v4/index.html','utf8'),c=fs.readFileSync('raw/v4/style.css','utf8');
const mk=(g,p)=>(a,b)=>{const t=g();if(t.split(a).length!==2)throw Error(t.split(a).length-1+'x '+a.slice(0,90));p(t.replace(a,()=>b))},J=mk(()=>s,v=>s=v),H=mk(()=>h,v=>h=v),C=mk(()=>c,v=>c=v);
J("import {createAtlas,PALETTE} from './engine.js';","import {createAtlas} from './engine.js';\nimport {SYMBOLS} from './symbols.js';\nimport {initCompare} from './compare.js';");
J("const col=i=>PALETTE[P[i][5]];","const col=i=>P[i][9];");
J("const emblem=i=>emblemSvg(profileOf[i]?.id,P[i][0]);","const emblem=i=>{const id=P[i][11]||profileOf[i]?.id;return SYMBOLS[id]?`<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\">${SYMBOLS[id]}</svg>`:emblemSvg(id,P[i][0])};");
J('style="--c:${col(i)}">${emblem(i)}</span>`;','style="--c:${col(i)};--s:${P[i][10]}">${emblem(i)}</span>`;');
J("el.style.setProperty('--c',col(i));","el.style.setProperty('--c',col(i));el.style.setProperty('--s',P[i][10]);");
J(":'This crest was generated for the atlas and is not a historical symbol.'",":p[11]?'A simplified drawing of a flag or state symbol linked to this country. It stands in for every period shown here.':'This crest was generated for the atlas and is not a historical symbol, so it stays off the map.'");
J("Go to peak, ${esc(fmt(p[4]))}</button>","Go to peak, ${esc(fmt(p[4]))}</button><button data-cmp>Compare</button>");
J("else if('peak'in b.dataset)","else if('cmp'in b.dataset)cmp.open(sel);else if('peak'in b.dataset)");
J("let hits=[],hi=0;","let hits=[],hi=0,cmp=null;\nconst findStates=s=>{const q=plain(s.trim()),score=n=>{const a=plain(n),i=a.indexOf(q);return i<0?0:a===q?4:i===0?3:/[\\s'-]/.test(a[i-1])?2:q.length>2?1:0};return P.map((p,i)=>({i,s:Math.max(score(p[0]),score(p.src)),b:p[3]})).filter(o=>o.s).sort((a,b)=>b.s-a.s||b.b-a.b).slice(0,8).map(o=>o.i)};");
J("+'<button id=\"aboutBtn\">","+'<button id=\"cmpMenu\">Compare empires</button><button id=\"aboutBtn\">");
J("  atlas.on('select',s=>","  cmp=initCompare({P,atlas,med,esc,fmt,span,area,sizeLike,areaAt,fixYear,profileOf,findStates,openPage});window.atlasApp.compare=cmp;\n  $('cmpBtn').onclick=()=>{play(false);cmp.open()};$('cmpMenu').onclick=()=>{$('layers').hidden=true;$('layersBtn').setAttribute('aria-expanded',false);play(false);cmp.open()};\n  atlas.on('select',s=>");
J("if($('about').open||","if($('about').open||$('compare').open||");
H('    <button id="surprise">','    <button id="cmpBtn">Compare</button>\n    <button id="surprise">');
const srch='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v14m0 0-3.5-3.5M7 18l3.5-3.5M17 20V6m0 0-3.5 3.5M17 6l3.5 3.5"/></svg>';
const pk=(n,l)=>`<div class="pick" style="--k:${n?'#e0602a':'#2546d3'}"><span id="cmpMed${n}"></span><input id="cmp${n}" type="text" role="combobox" autocomplete="off" spellcheck="false" aria-expanded="false" aria-controls="cmpHits${n}" aria-label="${l} state"><ul id="cmpHits${n}" role="listbox" hidden></ul></div>`;
H('<dialog id="about">',`<dialog id="compare" aria-labelledby="cmpTitle">
  <div class="ch"><h2 id="cmpTitle" tabindex="-1">Compare empires</h2><button id="cmpShut" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="picks">${pk(0,'First')}<button id="cmpSwap" aria-label="Swap the two">${srch}</button>${pk(1,'Second')}</div>
  <div id="cmpPairs"></div>
  <p id="cmpStory" aria-live="polite"></p>
  <div class="grid"><section><div class="hd"><h3>True size</h3><div class="seg" id="cmpView" role="group" aria-label="Layout"><button data-v="over" aria-pressed="true">Overlap</button><button data-v="side" aria-pressed="false">Side by side</button></div></div><div id="cmpMap"></div><p class="src">Each at its largest, to the same scale, with areas kept true. The shapes are moved together to compare size, so an overlap is not shared land. Very large empires look bent toward the edges.</p></section>
  <section><h3>Side by side facts</h3><table id="cmpFacts"></table></section></div>
  <section><div class="hd"><h3>Land area over time</h3><div class="seg" id="cmpTime" role="group" aria-label="Time scale"><button data-v="date" aria-pressed="true">By date</button><button data-v="age" aria-pressed="false">By age</button></div></div><div id="cmpRead"></div><div id="cmpChart" tabindex="0" role="group" aria-label="Land area of both states over time. Use the left and right arrow keys to read values."></div><p class="src"><span id="cmpAge"></span>. Breaks in a line are years the source has no borders for. Source: Cliopatria, measured from the drawn borders.</p></section>
</dialog>
<dialog id="about">`);
h=h.replace(/Pale slate-blue sea[^.]*\./,'Pale slate-blue sea, signature empire colours with large symbols, cobalt accent, white sectioned panel.');
c=c.replace(/\.med\{([^}]*)\}/,(_,a)=>`.med{${a};color:var(--s)}`);
c=c.replace(/#page \.em\{width:72px([^}]*)\}/,(_,a)=>`#page .em{width:72px${a};color:var(--s)}`);
c=c.replace("body.paged #surprise{display:none}","body.paged :is(#surprise,#cmpBtn){display:none}");
C("@media(max-width:360px)",`#layers #cmpMenu{display:none}
dialog#compare{max-width:1180px;width:calc(100vw - 48px);max-height:calc(100dvh - 48px);padding:0 28px 28px;background:#fff;overflow:auto;scrollbar-width:thin;scrollbar-color:#aab3c6 transparent}
#compare .ch{position:sticky;top:0;z-index:4;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:20px 0 12px}#compare h2{margin:0;outline:0}
#compare button{background:var(--fill);color:var(--ink);margin:0}#compare button:hover{background:var(--line)}#cmpShut,#cmpSwap{width:44px;padding:0;border-radius:50%;display:grid;place-items:center}#compare .ch svg,#cmpSwap svg{width:20px}#cmpSwap{rotate:90deg}
.picks{display:grid;grid-template-columns:1fr 44px 1fr;gap:12px;align-items:center}.pick{position:relative;display:flex;align-items:center;gap:10px;background:var(--fill);border-radius:16px;padding:8px 10px;border-bottom:4px solid var(--k)}.pick input{border:0;background:none;width:100%;height:44px;font-size:20px;font-weight:600;letter-spacing:-.02em;padding:0 6px;border-radius:8px;text-overflow:ellipsis}.pick .med{width:44px;height:44px}
.pick ul{position:absolute;z-index:6;top:calc(100% + 8px);left:0;right:0;background:#fff;border-radius:18px;box-shadow:var(--sh);padding:8px;max-height:320px;overflow:auto}.pick li{display:flex;gap:12px;align-items:center;min-height:50px;padding:6px 10px;border-radius:12px;cursor:pointer;font-weight:500}.pick li .med{width:36px;height:36px}.pick li:hover,.pick li[aria-selected=true]{background:var(--fill)}.pick small{display:block;color:var(--soft);font-size:14px;font-weight:400}
#cmpPairs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px;color:var(--soft)}#cmpPairs button{border-radius:22px;font-size:15px}
#cmpStory{font-size:20px;line-height:1.45;font-weight:500;letter-spacing:-.01em;margin:22px 0 24px;max-width:62ch;text-wrap:pretty}
#compare .grid{display:grid;grid-template-columns:1.15fr 1fr;gap:32px}#compare section{border-top:1px solid var(--line);padding-top:20px;margin-top:0}#compare section h3{margin:0}#compare .grid+section{margin-top:26px}
#compare .hd{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:52px}#compare .seg{background:var(--fill);border-radius:26px}#compare .seg button{background:none;min-height:44px;height:44px;border-radius:22px}#compare .seg [aria-pressed=true]{background:var(--ink);color:#fff}
#cmpMap{position:relative;height:380px;margin:12px 0;background:#eef1f8;border-radius:18px;overflow:hidden}#cmpMap svg{width:100%;height:100%;display:block;stroke-width:0}#cmpMap .bar{position:absolute;left:18px;bottom:12px;border-bottom:2px solid var(--ink);text-align:center;font-size:14px;font-weight:500;white-space:nowrap}
#compare .src{font-size:15px}
#cmpFacts{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:14px;font-size:16px;line-height:1.4}#cmpFacts td,#cmpFacts th{text-align:left;vertical-align:top;padding:11px 10px 11px 0;border-bottom:1px solid var(--line)}#cmpFacts tr>:first-child{width:27%;color:var(--soft);font-weight:400}#cmpFacts thead th{font-weight:700;font-size:17px;line-height:1.25}#cmpFacts b{font-weight:700;font-size:17px;letter-spacing:-.02em}#cmpFacts small{display:block;color:var(--soft);font-size:15px}#cmpFacts tbody tr:last-child>*{border:0}
#cmpFacts i,#cmpRead i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px}
#cmpRead{display:flex;flex-wrap:wrap;gap:4px 24px;min-height:28px;margin:10px 0 14px;font-size:16px}#cmpRead b{font-weight:700;margin-left:4px}#cmpRead .yr{margin-left:auto;font-weight:700}
#cmpChart{position:relative;height:230px;margin-bottom:34px;touch-action:pan-y;cursor:crosshair}#cmpChart svg{width:100%;height:100%;display:block;overflow:visible;stroke-width:1}#cmpCross{position:absolute;top:0;bottom:0;width:2px;background:var(--ink);translate:-1px 0;pointer-events:none}
.yl span{position:absolute;left:0;translate:0 -100%;font-size:14px;color:var(--soft);line-height:1.5;background:#ffffffc9;padding-right:6px;z-index:1;pointer-events:none}.xl span{position:absolute;top:calc(100% + 6px);translate:-50% 0;font-size:15px;font-weight:500;white-space:nowrap}
@media(max-width:820px){#cmpBtn{display:none}#layers #cmpMenu{display:block}dialog#compare{width:100vw;max-width:none;height:100dvh;max-height:none;border-radius:0;margin:0;padding:0 16px 24px}.picks{grid-template-columns:1fr;gap:8px}#cmpSwap{justify-self:center;rotate:none}.pick input{font-size:18px}#cmpStory{font-size:18px}#compare .grid{grid-template-columns:1fr;gap:26px}#cmpMap{height:320px}#cmpFacts{font-size:15px}#cmpFacts b{font-size:15px}#cmpFacts tr>:first-child{width:24%}#compare .hd{flex-wrap:wrap}#cmpRead .yr{margin:0}}
@media(max-width:360px)`);
fs.writeFileSync('app/main.js',s);fs.writeFileSync('app/index.html',h);fs.writeFileSync('app/style.css',c);
