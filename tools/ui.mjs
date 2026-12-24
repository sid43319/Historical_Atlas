import fs from 'fs';
let h=fs.readFileSync('app/index.html','utf8'),s=fs.readFileSync('app/main.js','utf8'),c=fs.readFileSync('app/style.css','utf8');
const mk=(g,set)=>(a,b)=>{const t=g();if(t.split(a).length!==2)throw Error(t.split(a).length-1+'x '+a.slice(0,80));set(t.replace(a,()=>b))};
const H=mk(()=>h,v=>h=v),J=mk(()=>s,v=>s=v);
/* ---- html ---- */
H('<h2><button id="rankBtn" aria-expanded="true">Largest in <span id="rankYear"></span></button></h2>\n  <ol id="ranks"></ol>','<button id="rankBtn" aria-expanded="false" aria-controls="ranks">Largest states</button>\n  <ol id="ranks" hidden></ol>');
H('    <button id="layersBtn" aria-expanded="false" aria-controls="layers">Layers</button>\n    <button id="aboutBtn">About</button>','    <button id="layersBtn" aria-expanded="false" aria-controls="layers">Options</button>');
H('<div><input id="year"','<button id="prev" class="step" aria-label="Previous year"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button>\n    <div id="when"><input id="year"');
H('<p id="era"></p></div>','<p id="era"></p></div>\n    <button id="next" class="step" aria-label="Next year"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button>');
H('Dark ocean, printed-atlas colours, serif lettering.','Calm dark ocean, muted colours, crisp borders, serif names.');
H('There was no year 0','Some states also have breaks in the source, and their pages list those years. There was no year 0');
/* ---- js ---- */
J("$('rankYear').textContent=fmt(year);","");
J("const c=$('ridge'),w=c.clientWidth","const c=$('ridge');if(!showChart)return;const w=c.clientWidth");
J("  g.globalAlpha=1;g.fillStyle='#a9c3c2';g.font='14px \"Alegreya Sans\",sans-serif';g.textBaseline='bottom';\n  let last=-99;for(const y of [-3000,-2000,-1000,-500,1,500,1000,1250,1500,1600,1700,1800,1900,2000]){const x=toX(y)*w,s=fmt(y),m=g.measureText(s).width;const l=Math.min(w-m,Math.max(0,x-m/2));if(l<last+12)continue;last=l+m;g.fillText(s,l,h);g.fillRect(x-.5,base,1,4)}\n}",
`}
function ticks(){const w=$('track').clientWidth;let last=-99,o='';for(const y of [-3000,-2000,-1000,1,500,1000,1500,1600,1700,1800,1900,2000]){const x=toX(y)*w,m=fmt(y).length*7.4,l=Math.min(w-m,Math.max(0,x-m/2));if(l<last+16)continue;last=l+m;o+=\`<span style="left:\${l}px">\${fmt(y)}</span>\`}$('ticks').innerHTML=o}`);
J("base=h-20,","base=h,");
H('<canvas id="ridge"></canvas>','<canvas id="ridge"></canvas><div id="rail"><i id="done"></i></div><div id="ticks" aria-hidden="true"></div>');
J("$('head').style.left=toX(y)*100+'%';","$('head').style.left=$('done').style.width=toX(y)*100+'%';");
J("let P,profiles","let showChart=false;\nlet P,profiles");
J("new ResizeObserver(()=>{drawRidge();pad()})","new ResizeObserver(()=>{ticks();drawRidge();pad()})");
J("rivers:'Rivers and lakes'}","rivers:'Rivers'}");
J("$('layers').innerHTML=Object.entries(LAY).map(([k,l])=>`<label><input type=\"checkbox\" id=\"lay-${k}\" checked>${l}</label>`).join('');","$('layers').innerHTML='<h2>Show on the map</h2>'+Object.entries(LAY).map(([k,l])=>`<label><input type=\"checkbox\" id=\"lay-${k}\" checked>${l}</label>`).join('')+'<h2>Timeline</h2><label><input type=\"checkbox\" id=\"lay-chart\">Territory chart</label><button id=\"aboutBtn\">About and sources</button>';\n  const chart=v=>{showChart=v;$('lay-chart').checked=v;document.body.classList.toggle('chart',v);store.set('chart',v?1:0);requestAnimationFrame(drawRidge)};");
J("$('layers').onchange=ev=>{","$('layers').onchange=ev=>{if(ev.target.id==='lay-chart')return chart(ev.target.checked);");
J("$('aboutBtn').onclick=()=>$('about').showModal();","$('aboutBtn').onclick=()=>{$('layers').hidden=true;$('layersBtn').setAttribute('aria-expanded',false);$('about').showModal()};\n  $('prev').onclick=()=>{play(false);setYear(year-1,{dir:-1})};$('next').onclick=()=>{play(false);setYear(year+1)};");
J("pad();if(store.get('mode')","chart(store.get('chart')==='1');pad();if(store.get('mode')");
J("fmt=y=>y<0?`${-y} BCE`:y<1000?","fmt=y=>y<0?`${(-y)} BCE`:y<1000?");
J("{top:70,left:o?20:250,right:o?400:20,bottom:16}","{top:72,left:16,right:o?376:16,bottom:16}");
J("{top:110,left:10,right:10,bottom:o?innerHeight*.52:10}","{top:o?64:112,left:8,right:8,bottom:o?innerHeight*.42:8}");
J("if(e.key===' ')","if(e.key==='Escape'&&!$('layers').hidden){$('layers').hidden=true;$('layersBtn').focus();return}if(e.key===' ')");
J("function closePage(){sel=null;","function closePage(){const back=$('page').contains(document.activeElement);sel=null;if(back)$('stage').focus({preventScroll:true});");
// page
const a=s.indexOf("  el.innerHTML=`<div class=\"top\">"),b=s.indexOf("el.hidden=false;el.scrollTop=0;document.body.classList.add('paged')");
const sec=s.slice(a,b);if(a<0||b<0)throw 'page';
const steps=`\${pr?.milestones?.length?\`<section class="steps"><h3>Turning points</h3>\${pr.milestones.map(m=>\`<button data-y="\${+m.year}"><b>\${esc(fmt(m.year))}</b><span>\${esc(m.text)}</span></button>\`).join('')}</section>\`:''}`;
const more=(t,body)=>`<details><summary>${t}</summary>${body}</details>`;
const rulers=sec.match(/\$\{pr\.rulers\.map\([\s\S]*?\.join\(''\)\}/)[0],ties=sec.match(/\$\{rel\.map\([\s\S]*?\.join\(''\)\}/)[0],near=sec.match(/<div class="chips">[\s\S]*?\.join\(''\)\}<\/div>/)[0],wiki=sec.match(/\$\{p\[6\]\?`<a[\s\S]*?:''\}/)[0],lead=sec.match(/\$\{pr\?`<div>[\s\S]*?summary\(i\)\)\}<\/p>`\}/)[0];
s=s.slice(0,a)+`  const holes=gaps(i);
  el.innerHTML=\`<div class="top"><span class="med big">\${emblem(i)}</span><div><h2 tabindex="-1">\${esc(p[0])}</h2><p>Mapped \${esc(span(p[1],p[2]))}</p></div><button id="grow" aria-expanded="false" aria-label="Expand details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14.5 6-6 6 6"/></svg></button><button id="shut" aria-label="Close details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="in">
  ${lead}
  <section><div class="facts" id="facts"></div>
  <p class="src">Measured from the drawn borders, so approximate\${p[1]<-1000?'. This early, borders are rough sketches':''}. Source: <a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a>.</p></section>
  \${pop?\`<section><small>Population around \${esc(fmt(pop.year))}</small><b class="num">\${pop.low===pop.high?(+pop.low).toLocaleString('en'):\`\${+pop.low} to \${+pop.high}\`} \${esc(pop.unit)}</b><p class="src">Historical estimate or count. Source: \${esc(pop.source)}. \${esc(pop.note)}</p></section>\`:''}
  <section><h3>Land area over time</h3><div class="plot"><span id="yMax"></span><svg id="spark" role="img" aria-label="Land area over time, in square kilometres. Click to go to a year."></svg><div class="xs"><span>\${esc(fmt(sparkSpan()[0]))}</span><span>\${esc(fmt(sparkSpan()[1]))}</span></div></div><p class="src">Click the chart to go to that year.\${family(i).length>1?\` It joins \${family(i).length} mapped states in this story and shows the largest at each date.\`:''}\${holes.length?\` No borders in the source for \${esc(holes.slice(0,3).map(g=>span(...g)).join(', '))}\${holes.length>3?\` and \${holes.length-3} shorter breaks\`:''}.\`:''}</p>
  <div class="acts"><button data-peak>Go to peak, \${esc(fmt(p[4]))}</button>${wiki}</div></section>
  ${steps}
  <div class="more">
  \${pr?.rulers?.length?\`${more('Rulers to know',`<div class="steps">${rulers}</div>`)}\`:''}
  \${pr?.whyItMattered||pr?.fell?\`${more('Why it mattered and how it ended',"<p>${esc(pr.whyItMattered)}</p><p>${esc(pr.fell)}</p>")}\`:''}
  \${pr?.capitals?.length?\`${more("${pr.capitals.length>1?'Capitals and main cities':'Capital'}","<p>${pr.capitals.map(c=>esc(c.name)).join(', ')}</p>")}\`:''}
  \${rel.length?\`${more('Ties to other states',ties)}\`:''}
  \${near.length?\`${more('Neighbours',near)}\`:''}
  ${more('About the emblem and dates',"<p>${pr?`${esc(EMBLEMS[pr.id]?.label||'Generated crest')}. ${esc(pr.emblemNote)}`:'This crest was generated for the atlas and is not a historical symbol.'}</p>${pr?.spanNote?`<p>${esc(pr.spanNote)}</p>`:''}<p>Mapped years are the ones the border data covers. They can differ from the dates historians give for the state itself.</p>")}
  </div></div>\`;
  `+s.slice(b);
J("el.hidden=false;el.scrollTop=0;","el.hidden=false;el.scrollTop=0;el.classList.remove('tall');$('rankBtn').setAttribute('aria-expanded',false);$('ranks').hidden=true;el.querySelector('h2').focus({preventScroll:true});");
J("function summary(i){","const gaps=i=>{const o=[],a=P[i][8];for(let k=1;k<a.length;k++){const f=a[k-1][1]+1||1,t=a[k][0]-1||-1;if(t>=f)o.push([f,t])}return o.sort((x,y)=>y[1]-y[0]-x[1]+x[0])};\nfunction summary(i){");
J("$('spark').innerHTML=`","$('yMax').textContent=area(m);\n  $('spark').innerHTML=`<line x1=\"0\" x2=\"100\" y1=\"14\" y2=\"14\" stroke=\"#a9c3c2\" stroke-opacity=\".45\" stroke-dasharray=\"3 4\" vector-effect=\"non-scaling-stroke\"/>");
J("if(b.id==='shut')closePage();","if(b.id==='shut')closePage();else if(b.id==='grow'){const t=$('page').classList.toggle('tall');b.setAttribute('aria-expanded',t);b.setAttribute('aria-label',t?'Shrink details':'Expand details')}");
J("<small>Land in ${esc(fmt(year))}</small>","<small>Land area, ${esc(fmt(year))}</small>");J("<small>Peak, ${esc(fmt(p[4]))}</small>","<small>Largest, ${esc(fmt(p[4]))}</small>");
J("Rank ${r} of ${v.length}","Number ${r} of ${v.length} mapped");
J("`<li><button data-i","`<li><button data-i");
J("$('ranks').innerHTML=v.map(","$('ranks').innerHTML=`<li class=\"src\">Land in ${esc(fmt(year))}, million km²</li>`+v.map(");
J("${short(o.area/1000)}</span>","${(o.area/1e6).toFixed(o.area<1e6?2:1)}</span>");
s=s.replace(/^const short=.*\n/m,'');
/* ---- css ---- */
const cut=(from,to)=>{const i=c.indexOf(from),j=c.indexOf(to,i);if(i<0||j<0)throw 'css '+from;return[i,j]};
c=c.replace('--foot:132px','--foot:84px').replace('--deep:#0b252c;--panel:#103039;--lift:#1a424c;--line:#2b5660','--deep:#12272d;--panel:#182f36;--lift:#24414a;--line:#35545d').replace('--hot:#ff7452','--hot:#f08a68').replaceAll('#ff8d70','#f59f82');
let[i1,j1]=cut('#rank{','#zoom{position');
c=c.slice(0,i1)+`#rank{position:fixed;left:16px;top:70px;width:236px;z-index:3}
body.paged #rank{display:none}
#rankBtn{padding:0 14px}
#ranks{background:var(--panel);border-radius:6px;margin-top:4px;padding:8px}
#ranks .src{padding:4px 6px}
#rank li button{display:grid;grid-template-columns:28px 1fr auto;gap:9px;align-items:center;width:100%;min-height:44px;padding:0 6px;text-align:left;background:none}
#rank li button:hover{background:var(--lift)}
#rank .med{width:28px;height:28px}
#rank .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rank .a{color:var(--soft);font-variant-numeric:tabular-nums}
#rank i{display:none}
@media(min-width:821px){body.paged header{right:360px}}
@media(max-width:1560px) and (min-width:821px){body.paged h1{display:none}}
`+c.slice(j1);
[i1,j1]=cut('#page{position:fixed','#eventCard{left');
c=c.slice(0,i1)+`#page{position:fixed;top:0;right:0;bottom:var(--foot);width:360px;background:var(--panel);overflow:auto;z-index:7;scrollbar-color:var(--line) transparent}
#page .top{position:sticky;top:0;background:var(--panel);display:grid;grid-template-columns:auto 1fr auto auto;gap:4px 12px;align-items:center;padding:14px 8px 12px 18px;z-index:1}
#page .top button{width:44px;padding:0;background:none;display:grid;place-items:center}#page .top button:hover{background:var(--lift)}#page .top button svg{width:22px}
#grow{display:none!important}
.med.big{width:56px;height:56px}
#page h2{font:600 27px/1.05 var(--serif);text-wrap:balance;outline:0}
#page .top p{color:var(--soft);font-size:15px;margin-top:3px}
#page .in{padding:6px 18px 28px;display:grid;gap:24px}
#page h3,dialog h3{font:600 21px/1.15 var(--serif);margin-bottom:8px}
#page .lead{font-size:17px;line-height:1.5}
#page .facts{display:grid;grid-template-columns:1fr 1fr;gap:16px}
#page .facts b,.num{display:block;font:600 24px/1.15 var(--serif);font-variant-numeric:lining-nums}
#page small{color:var(--soft);font-size:14px;line-height:1.35;display:block}
.src,.quiet{color:var(--soft);font-size:14px;line-height:1.4}#page .src{margin-top:8px}
.plot{position:relative}#yMax{position:absolute;left:0;top:-4px;font-size:14px;color:var(--ink)}
#spark{width:100%;height:100px;display:block;cursor:pointer;stroke:none;border-bottom:1px solid var(--line)}
.xs{display:flex;justify-content:space-between;color:var(--soft);font-size:14px;margin-top:3px}
.steps button{display:grid;grid-template-columns:84px 1fr;gap:10px;text-align:left;width:calc(100% + 16px);margin:0 -8px;background:none;padding:9px 8px;min-height:44px;align-items:baseline}
.steps button:hover{background:var(--lift)}
.more{border-top:1px solid var(--line)}
details{border-bottom:1px solid var(--line)}summary{min-height:48px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:500;list-style:none}summary::-webkit-details-marker{display:none}
summary::after{content:"";width:8px;height:8px;border:solid var(--soft);border-width:0 2px 2px 0;rotate:45deg;margin:0 6px 4px}details[open] summary::after{rotate:225deg;margin-bottom:-4px}
details p{margin-bottom:12px}details .steps,details .chips{margin-bottom:12px}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chips button{background:var(--lift);padding:0 12px}.chips button:hover{background:var(--line)}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.acts button,.acts a{background:var(--lift);border-radius:6px;min-height:44px;padding:0 14px;display:inline-flex;align-items:center;text-decoration:none}.acts :is(button,a):hover{background:var(--line)}.acts button:disabled{opacity:.45;cursor:default}
`+c.slice(j1);
c=c.replace('right:404px','right:376px').replace('calc(50% - 194px)','calc(50% - 180px)');
c=c.replace('.med{flex:none;','.med{--c2:color-mix(in srgb,var(--c) 62%,#0c1c21);flex:none;').replace('--cut:var(--c);background:var(--c);display:grid','--cut:var(--c2);background:var(--c2);display:grid');
c=c.replace('#layers{top:66px;right:16px;padding:8px}','#layers{top:66px;right:16px;padding:14px 8px 8px;width:220px}#layers h2{font:600 19px/1 var(--serif);padding:0 12px;margin:4px 0}#layers button{width:100%;background:var(--lift);margin-top:8px}body.paged #layers{right:376px}');
[i1,j1]=cut('footer{position:fixed','#ghost{background');
c=c.slice(0,i1)+`footer{position:fixed;inset:auto 0 0;height:var(--foot);background:var(--deep);display:grid;grid-template-columns:auto 1fr;gap:28px;padding:0 24px 0 16px;z-index:8;align-items:center}
#now{display:grid;grid-template-columns:52px 44px 150px 44px 48px;gap:4px;align-items:center}
#play{width:52px;height:52px;border-radius:50%;background:var(--hot);color:#2a0d05;padding:0;display:grid;place-items:center}#play:hover{background:#f59f82}
#play svg{width:26px;fill:currentColor;stroke:none}
.step,#speed{padding:0;background:none;display:grid;place-items:center}.step svg{width:22px}
#when{text-align:center}
#year{font:600 34px/1 var(--serif);background:none;border:0;border-bottom:1px solid var(--line);width:100%;height:44px;padding:0;text-align:center;font-variant-numeric:lining-nums}
#year:hover,#year:focus{border-color:var(--hot)}
#era{color:var(--soft);font-size:14px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px}
#track{position:relative;height:60px;cursor:ew-resize;touch-action:none;border-radius:4px}
#rail{position:absolute;left:0;right:0;top:22px;height:3px;border-radius:2px;background:var(--line)}#done{display:block;height:100%;background:var(--hot);border-radius:2px}
#ticks span{position:absolute;bottom:0;color:var(--soft);font-size:14px;white-space:nowrap}
#ridge{display:none}
.chart{--foot:128px}.chart #track{height:108px}.chart #rail{top:76px}.chart #ridge{display:block;position:absolute;left:0;top:4px;width:100%;height:72px}
#head,#ghost{position:absolute;pointer-events:none}
#head{top:15px;width:17px;height:17px;margin-left:-8px;border-radius:50%;background:var(--hot);border:3px solid var(--deep);box-shadow:0 0 0 1.5px var(--hot)}.chart #head{top:69px}
#ghost{top:0;width:1px;height:24px}.chart #ghost{height:78px}
`+c.slice(j1);
c=c.replace('bottom:0;left:6px;background:var(--panel)','top:-6px;left:6px;background:var(--lift)');
[i1]=cut('@media(max-width:820px){','@media(max-height');j1=c.indexOf('@media(max-height');
c=c.slice(0,i1)+`@media(max-width:820px){
 :root{--foot:132px}.chart{--foot:176px}
 header{flex-wrap:wrap;gap:8px;padding:10px 12px}#search{flex:1 1 100%}nav{margin:0;width:100%;gap:8px}#surprise{flex:1;white-space:nowrap}
 #rank{top:118px;left:12px}
 #page{top:auto;left:0;width:auto;height:42vh;border-radius:14px 14px 0 0;transition:height .25s}#page.tall{height:calc(100vh - var(--foot) - 60px)}
 #grow{display:grid!important}#grow svg{transition:rotate .2s}.tall #grow svg{rotate:180deg}
 .med.big{width:46px;height:46px}#page h2{font-size:24px}
 body.paged :is(#zoom,nav){display:none}body.paged #eventCard{left:50%}
 #zoom{right:12px}#layers,body.paged #layers{top:116px;right:12px}
 footer{grid-template-columns:1fr;gap:2px;padding:8px 14px 6px;align-content:center}#now{grid-template-columns:48px 44px 1fr 44px 44px}#play{width:48px;height:48px}#track{height:56px}
}
`+c.slice(j1).replace(/^@media\(max-height.*\n/,'');
fs.writeFileSync('app/index.html',h);fs.writeFileSync('app/main.js',s);fs.writeFileSync('app/style.css',c);
