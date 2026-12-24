import {createAtlas} from './engine.js';
import {SYMBOLS} from './symbols.js';
import {initCompare} from './compare.js';
import {initWhatIf} from './whatif.js';
import {emblemSvg,EMBLEMS} from './emblems.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FIRST=-3400,LAST=2024,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>innerWidth<=820;
const fmt=y=>y<0?`${(-y)} BCE`:y<1000?`${y} CE`:`${y}`;
const span=(a,b)=>a<0&&b<0?`${-a} to ${-b} BCE`:`${fmt(a)} to ${b>=LAST?'today':fmt(b)}`;
const fixYear=(y,dir=1)=>{y=Math.round(Math.max(FIRST,Math.min(LAST,y)));return y===0?(dir<0?-1:1):y};
const area=k=>k>=1000?`${(k/1000).toFixed(k>=10000?1:2)} million km²`:k>=1?`${Math.round(k).toLocaleString('en')},000 km²`:'under 1,000 km²';
const get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});

// Names the source spells formally, shown the way people say them
const NAMES={'Union of Soviet Socialist Republics':'Soviet Union','Republics of the Soviet Union':'Soviet Republics','United States of America':'United States','Kuomintang':'Republic of China','Communist Party of China':'Chinese Communists','French Fifth Republic':'France','Brazilian Republic':'Brazil','Unitary State of Brazil':'Brazil','Federated Republic of Brazil':'Brazil','Republic of Brazil':'Brazil','Commonwealth of Australia':'Australia','Federated Republic of Germany':'Germany','Socialist Federal Republic of Yugoslavia':'Yugoslavia','Kingdom of Yugoslavia':'Yugoslavia','Federated Republic of Mexico':'Mexico','Centralist Republic of Mexico':'Mexico','Second Federal Republic of Mexico':'Mexico',"Great Socialist People's Libyan Arab Jamahiriya":'Libya','Libyan Arab Republic':'Libya','State of Libya':'Libya','Arab Republic of Egypt':'Egypt',"People's Democratic Republic of Algeria":'Algeria','Islamic Republic of Iran':'Iran','Kingdom of Saudi Arabia':'Saudi Arabia','Union of Myanmar':'Myanmar',"People's Republic of Angola":'Angola','Kingdom of Thailand':'Thailand','Socialist Republic of Vietnam':'Vietnam','Islamic Republic of Pakistan':'Pakistan','Federal Republic of Nigeria':'Nigeria','Federal Republic of Somalia':'Somalia','Republic of the Philippines':'Philippines','Republic of the Niger':'Niger','Argentine Republic':'Argentina','Russian Federation':'Russia'};
const friendly=(n,to)=>NAMES[n]||(to>=LAST&&/^Republic of (?!China|the Congo|Korea|Ireland|Cyprus|Macedonia)/.test(n)?n.replace('Republic of ',''):n);

let P,profiles,events,profileOf=[],atlas,year=1279,sel=null,playing=null,rate=1,curEvent=null;
const SPEEDS=[.5,1,2,4];
const col=i=>P[i][9];
const emblem=i=>{const id=P[i][11]||profileOf[i]?.id;return SYMBOLS[id]?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${SYMBOLS[id]}</svg>`:emblemSvg(id,P[i][0])};
const med=i=>`<span class="med" style="--c:${col(i)};--s:${P[i][10]}">${emblem(i)}</span>`;
const store={get(k){try{return localStorage.getItem('atlas-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('atlas-'+k,v)}catch{}}};

/* ---------- time scale: recent centuries get more room ---------- */
const STOPS=[[-3400,0],[-1000,.15],[500,.41],[1500,.67],[2024,1]];
const toX=y=>{for(let i=1;i<STOPS.length;i++){const[a,p]=STOPS[i-1],[b,q]=STOPS[i];if(y<=b)return p+(y-a)/(b-a)*(q-p)}return 1};
const toY=x=>{for(let i=1;i<STOPS.length;i++){const[a,p]=STOPS[i-1],[b,q]=STOPS[i];if(x<=q)return a+(x-p)/(q-p)*(b-a)}return LAST};
const areaAt=(i,y)=>{for(const[f,t,a]of P[i][8])if(f<=y&&t>=y)return a;return 0};

// a ruler: a fine mark for every century, a longer one with its year wherever there is room
function ticks(){const w=$('track').clientWidth,k=7.7,gap=phone()?14:18;let last=-99,o='';const big=new Set();for(const y of [-3000,-2000,-1000,1,500,1000,1500,1600,1700,1800,1900,2000]){const x=toX(y)*w,m=fmt(y).length*k,l=Math.min(w-m,Math.max(0,x-m/2));if(l<last+gap)continue;last=l+m;big.add(y);o+=`<span style="left:${l}px;width:${m}px">${fmt(y)}</span>`}for(let c=-34;c<=20;c++){const y=c*100||1;o+=`<i${big.has(y)?' class="b"':''} style="left:${toX(y)*w}px"></i>`}$('ticks').innerHTML=o}

/* ---------- year ---------- */
const spanFor=y=>y<-1000?90:y<1?30:y<1000?22:y<1500?14:y<1800?9:5;
const liveEvents=y=>events.filter(e=>e.year<=y&&(e.end??e.year)+spanFor(e.year)>=y);
const ERAS=[[-3400,'First cities and kingdoms'],[-1200,'Iron Age kingdoms'],[-550,'The first great empires'],[-200,'Rome and Han'],[300,'Migrations and new faiths'],[632,'Caliphates and Tang China'],[1000,'Steppe and crusades'],[1206,'The Mongol century'],[1368,'After the Mongols'],[1492,'Oceans joined'],[1650,'Gunpowder empires'],[1776,'Revolutions'],[1870,'High imperialism'],[1914,'World wars'],[1946,'The Cold War'],[1992,'After the Soviet Union']];
function setYear(y,{dir=1,animate=true}={}){
  y=fixYear(y,dir);year=y;atlas.setYear(y,{animate:animate&&!calm});atlas.setEvents(liveEvents(y));
  if(document.activeElement!==$('year'))$('year').value=fmt(y);
  $('era').textContent=ERAS.findLast(e=>e[0]<=y)[1];$('head').style.left=$('done').style.width=toX(y)*100+'%';
  const t=$('track');t.setAttribute('aria-valuenow',y);t.setAttribute('aria-valuetext',fmt(y));
  ranks();if(sel!=null)pageNow();store.set('year',y);
}
function ranks(){
  const v=atlas.visible().slice(0,8),m=v[0]?.area||1;
  $('ranks').innerHTML=`<li class="src">Largest in ${esc(fmt(year))}, million km²</li>`+v.map(o=>`<li><button data-i="${o.idx}" style="--c:${col(o.idx)}">${med(o.idx)}<span class="n">${esc(P[o.idx][0])}</span><span class="a">${(o.area/1e6).toFixed(o.area<1e6?2:1)}</span><i style="width:${o.area/m*100}%"></i></button></li>`).join('');
}
const step=y=>y<-1000?20:y<500?5:y<1500?3:1;
function play(on=!playing){
  clearInterval(playing);playing=null;
  if(on){if(year>=LAST)setYear(FIRST);let carry=0;playing=setInterval(()=>{if(document.hidden)return;carry+=step(year)*rate;const n=Math.floor(carry);if(!n)return;carry-=n;setYear(year+n);if(year>=LAST)play(false)},170)}
  $('playIcon').setAttribute('d',playing?'M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z':'M7 4.5v15l13-7.5z');$('play').setAttribute('aria-label',playing?'Pause timeline':'Play timeline');
}

/* ---------- state page ---------- */
const LANDS=[[17098,'Russia'],[9834,'the United States'],[3287,'India'],[2780,'Argentina'],[1285,'Peru'],[643,'France'],[301,'Italy'],[41,'Switzerland'],[2.6,'Luxembourg']];
function sizeLike(k){const l=LANDS.find(l=>k>=l[0]*.85)||LANDS.at(-1),r=k/l[0];return r<.85?`smaller than modern ${l[1]}`:r<1.2?`about the size of modern ${l[1]}`:`about ${r<10?r.toFixed(1):Math.round(r)} times modern ${l[1]}`}
function family(i){const p=profileOf[i];return p?p.idx:[i]}
const gaps=i=>{const o=[],a=P[i][8];for(let k=1;k<a.length;k++){const f=a[k-1][1]+1||1,t=a[k][0]-1||-1;if(t>=f)o.push([f,t])}return o.sort((x,y)=>y[1]-y[0]-x[1]+x[0])};
function summary(i){const[n,f,t,k,py,,,nb]=P[i],live=t>=LAST,yrs=t-f+(f<0&&t>0?0:1),b=nb.filter(j=>P[j][1]<=py&&P[j][2]>=py).slice(0,3).map(j=>P[j][0]);return `This map shows it for ${yrs===1?'a single year':`about ${yrs.toLocaleString('en')} years`}${live?', and it still exists':''}. It covered the most land around ${fmt(py)}, ${sizeLike(k)}${b.length?`, when its neighbours included ${b.length>1?b.slice(0,-1).join(', ')+' and '+b.at(-1):b[0]}`:''}.`}
function openPage(i,{fly=true,jump=false}={}){
  sel=i;const p=P[i],pr=profileOf[i],el=$('page');closeEvent();
  if(jump||(!atlas.exists(i,year)&&!family(i).some(j=>atlas.exists(j,year)))){play(false);setYear(jump===true||!jump?p[4]:jump,{})}
  const rel=REL.filter(r=>r[0]===p.src||r[2]===p.src),near=p[7].filter(j=>P[j][1]<=p[2]&&P[j][2]>=p[1]).slice(0,7);
  const pop=pr?.population;
  el.style.setProperty('--c',col(i));el.style.setProperty('--s',P[i][10]);
  const holes=gaps(i);
  el.innerHTML=`<div class="top"><span class="em">${emblem(i)}</span><div><h2 tabindex="-1">${esc(p[0])}</h2><p>Mapped ${esc(span(p[1],p[2]))}</p></div><button id="grow" aria-expanded="false" aria-label="Expand details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14.5 6-6 6 6"/></svg></button><button id="shut" aria-label="Close details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="in">
  ${pr?`<div>${plain(pr.title)!==plain(p[0])?`<h3>Part of the story of ${esc(pr.title)}</h3>`:''}<p class="lead">${esc(pr.blurb)}</p></div>`:`<p class="lead">${esc(summary(i))}</p>`}
  <div class="acts do"><button data-cmp>Compare</button><button data-redraw>Redraw</button>${p[6]?`<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(p[6].replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedia</a>`:''}</div>
  <section><div class="facts" id="facts"></div>
  <p class="src">Measured from the drawn borders, so approximate${p[1]<-1000?'. This early, borders are rough sketches':''}. Source: <a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a>.</p></section>
  ${pop?`<section><small>Population around ${esc(fmt(pop.year))}</small><b class="num">${pop.low===pop.high?(+pop.low).toLocaleString('en'):`${+pop.low} to ${+pop.high}`} ${esc(pop.unit)}</b><p class="src">Historical estimate or count. Source: ${esc(pop.source)}. ${esc(pop.note)}</p></section>`:''}
  <section><h3>Land area over time</h3><div class="plot"><span id="yMax"></span><svg id="spark" role="img" aria-label="Land area over time, in square kilometres. Click to go to a year."></svg><div class="xs"><span>${esc(fmt(sparkSpan()[0]))}</span><span>${esc(fmt(sparkSpan()[1]))}</span></div></div><p class="src">Click the chart to go to that year.${family(i).length>1?` It joins ${family(i).length} mapped states in this story and shows the largest at each date.`:''}${holes.length?` No borders in the source for ${esc(holes.slice(0,3).map(g=>span(...g)).join(', '))}${holes.length>3?` and ${holes.length-3} shorter breaks`:''}.`:''}</p>
  <div class="acts"><button data-peak>Go to peak, ${esc(fmt(p[4]))}</button></div></section>
  ${pr?.milestones?.length?`<section class="steps"><h3>Turning points</h3>${pr.milestones.map(m=>`<button data-y="${+m.year}"><b>${esc(fmt(m.year))}</b><span>${esc(m.text)}</span></button>`).join('')}</section>`:''}
  <div class="more">
  ${pr?.rulers?.length?`<details><summary>Rulers to know</summary><div class="steps">${pr.rulers.map(m=>`<button data-y="${+m.from}"><b>${esc(m.from===m.to?`c. ${fmt(m.from)}`:m.from<0&&m.to<0?`${-m.from}–${-m.to} BCE`:m.from<0?`${-m.from} BCE–${m.to}`:`${m.from}–${m.to}`)}</b><span>${esc(m.name)}<br><small>${esc(m.note)}</small></span></button>`).join('')}</div></details>`:''}
  ${pr?.whyItMattered||pr?.fell?`<details><summary>Why it mattered and how it ended</summary><p>${esc(pr.whyItMattered)}</p><p>${esc(pr.fell)}</p></details>`:''}
  ${pr?.capitals?.length?`<details><summary>${pr.capitals.length>1?'Capitals and main cities':'Capital'}</summary><p>${pr.capitals.map(c=>esc(c.name)).join(', ')}</p></details>`:''}
  ${rel.length?`<details><summary>Ties to other states</summary>${rel.map(r=>`<p>${esc(r[0]===p.src?`${r[1][0].toUpperCase()+r[1].slice(1)} ${r[2]}`:/subject/.test(r[1])?`Overlord of ${r[0]}${/nom/.test(r[1])?', in name':''}`:`${r[1][0].toUpperCase()+r[1].slice(1)} ${r[0]}`)}, ${esc(span(r[3],r[4]))}</p>`).join('')}</details>`:''}
  ${near.length?`<details><summary>Neighbours</summary><div class="chips">${near.map(j=>`<button data-i="${j}">${esc(P[j][0])}</button>`).join('')}</div></details>`:''}
  <details><summary>About the emblem and dates</summary><p>${pr?`${esc(EMBLEMS[pr.id]?.label||'Generated crest')}. ${esc(pr.emblemNote)}`:p[11]?'A simplified drawing of a flag or state symbol linked to this country. It stands in for every period shown here.':'This crest was generated for the atlas and is not a historical symbol, so it stays off the map.'}</p>${pr?.spanNote?`<p>${esc(pr.spanNote)}</p>`:''}<p>Mapped years are the ones the border data covers. They can differ from the dates historians give for the state itself.</p></details>
  </div></div>`;
  el.hidden=false;el.scrollTop=0;el.classList.remove('tall');$('rankBtn').setAttribute('aria-expanded',false);$('ranks').hidden=true;el.querySelector('h2').focus({preventScroll:true});document.body.classList.add('paged');pad();atlas.select(i);if(fly)focus(i);spark();pageNow();
}
const present=i=>atlas.exists(i,year)?i:family(i).find(j=>atlas.exists(j,year));
const focus=i=>{const j=present(i);if(j!=null)atlas.fitPolity(j,year)};
const famArea=(i,y)=>Math.max(...family(i).map(j=>areaAt(j,y)));
function pageNow(){
  if(!$('facts'))return;
  const p=P[sel],a=famArea(sel,year),j=present(sel),v=atlas.visible(),r=v.findIndex(o=>o.idx===j)+1;
  $('facts').innerHTML=`<div><small>Land area, ${esc(fmt(year))}</small><b>${j!=null?area(a):'Not on the map'}</b><small>${j!=null?sizeLike(a):'Move the timeline to '+esc(span(p[1],p[2]))}</small>${r?`<small>Number ${r} of ${v.length} mapped</small>`:''}</div><div><small>Largest, ${esc(fmt(p[4]))}</small><b>${area(p[3])}</b><small>${sizeLike(p[3])}</small></div>`;
  const l=$('sparkNow'),[f,t]=sparkSpan();if(l){const x=Math.max(0,Math.min(100,(year-f)/(t-f||1)*100));l.setAttribute('x1',x);l.setAttribute('x2',x)}
  if(j!=null)atlas.select(j);
}
const sparkSpan=()=>{const f=family(sel);return[Math.min(...f.map(j=>P[j][1])),Math.max(...f.map(j=>P[j][2]))]};
function spark(){
  const[f,t]=sparkSpan(),N=150,v=[...Array(N+1)].map((_,k)=>famArea(sel,fixYear(f+(t-f)*k/N))),m=Math.max(...v)||1;
  $('spark').setAttribute('viewBox','0 0 100 100');$('spark').setAttribute('preserveAspectRatio','none');
  $('yMax').textContent=area(m);
  $('spark').innerHTML=`<line x1="0" x2="100" y1="14" y2="14" stroke="#151a2d" stroke-opacity=".25" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><path fill="${col(sel)}" d="M0 100${v.map((a,k)=>`L${k/N*100} ${100-a/m*86}`).join('')}L100 100Z"/><line id="sparkNow" y1="0" y2="100" stroke="#151a2d" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
}
function closePage(){const back=$('page').contains(document.activeElement);sel=null;if(back)$('stage').focus({preventScroll:true});$('page').hidden=true;document.body.classList.remove('paged');atlas.select(null);pad()}
function pad(){if(wi?.active)return wi.pad();const o=sel!=null;atlas.setPadding(phone()?{top:o?70:120,left:8,right:8,bottom:o?innerHeight*.38+130:130}:{top:76,left:16,right:o?472:16,bottom:92})}

/* ---------- events ---------- */
function openEvent(e,{fly=true}={}){
  curEvent=e;const i=events.indexOf(e),el=$('eventCard');if(phone()&&sel!=null)closePage();
  el.innerHTML=`<button class="x" aria-label="Close">&times;</button><p class="quiet">${e.approx?'Around ':''}${esc(e.end?span(e.year,e.end):fmt(e.year))}</p><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p><div class="acts"><button data-e="${i-1}" ${i?'':'disabled'}>Earlier</button><button data-e="${i+1}" ${i<events.length-1?'':'disabled'}>Later</button>${e.wiki?`<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(e.wiki.replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedia</a>`:''}</div>`;
  el.hidden=false;if(fly){play(false);if(!liveEvents(year).includes(e))setYear(e.year);atlas.flyTo({lon:e.lon,lat:e.lat,zoom:4,duration:1400})}
}
function closeEvent(){curEvent=null;$('eventCard').hidden=true}

/* ---------- search ---------- */
let hits=[],hi=0,cmp=null,wi=null;
const findStates=s=>{const q=plain(s.trim()),score=n=>{const a=plain(n),i=a.indexOf(q);return i<0?0:a===q?4:i===0?3:/[\s'-]/.test(a[i-1])?2:q.length>2?1:0};return P.map((p,i)=>({i,s:Math.max(score(p[0]),score(p.src)),b:p[3]})).filter(o=>o.s).sort((a,b)=>b.s-a.s||b.b-a.b).slice(0,8).map(o=>o.i)};
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function parseYear(s){const m=s.trim().match(/^(-?\d{1,4})\s*(bce?|b\.c\.(?:e\.)?|ce|ad|a\.d\.)?$/i);if(!m)return null;let y=+m[1];if(/^b/i.test(m[2]||''))y=-Math.abs(y);return y&&y>=FIRST&&y<=LAST?y:null}
function search(s){
  const q=plain(s.trim());hits=[];if(q){const y=parseYear(s);if(y)hits.push({k:'y',y});
    const score=n=>{const a=plain(n),i=a.indexOf(q);return i<0?0:a===q?4:i===0?3:/[\s'-]/.test(a[i-1])?2:q.length>2?1:0};
    const e=P.map((p,i)=>({k:'p',i,s:Math.max(score(p[0]),score(p.src),profileOf[i]?score(profileOf[i].title)*.9:0),b:p[3]})).filter(o=>o.s).sort((a,b)=>b.s-a.s||b.b-a.b).slice(0,8);
    const v=events.map(e=>({k:'e',e,s:score(e.title)})).filter(o=>o.s).sort((a,b)=>b.s-a.s||b.e.weight-a.e.weight).slice(0,5);hits.push(...e,...v)}
  else hits=atlas.visible().slice(0,6).map(o=>({k:'p',i:o.idx}));
  hi=0;const el=$('hits');el.hidden=!hits.length&&!q;$('q').setAttribute('aria-expanded',!el.hidden);
  el.innerHTML=(q?'':`<li class="src" role="presentation">On the map in ${esc(fmt(year))}</li>`)+(hits.length?hits.map((h,n)=>`<li role="option" id="hit${n}" data-n="${n}" aria-selected="${n===hi}">${h.k==='p'?`${med(h.i)}<span>${esc(P[h.i][0])}<small>${esc(span(P[h.i][1],P[h.i][2]))}</small></span>`:h.k==='e'?`<span>${esc(h.e.title)}<small>Event, ${esc(fmt(h.e.year))}</small></span>`:`<span>Go to ${esc(fmt(h.y))}</span>`}</li>`).join(''):'<li>No match. Try a shorter name, or a year like 323 BCE.</li>');
}
function pick(h){if(!h)return;$('hits').hidden=true;$('q').setAttribute('aria-expanded',false);$('q').value='';$('q').blur();if(h.k==='y'){play(false);setYear(h.y)}else if(h.k==='p')openPage(h.i);else openEvent(h.e)}

/* ---------- surprise ---------- */
const seen=[];
function surprise(){
  play(false);const pool=[...profiles.filter(p=>p.main!=null).map(p=>({id:'p'+p.id,go:()=>openPage(p.main,{jump:P[p.main][4]})})),...events.map((e,i)=>({id:'e'+i,go:()=>{closePage();openEvent(e)}})).filter((_,i)=>events[i].weight>=2)];
  const half=Math.random()<.5,c=pool.filter(x=>(x.id[0]==='p')===half&&!seen.includes(x.id)),x=c[Math.floor(Math.random()*c.length)]||pool[0];
  seen.push(x.id);if(seen.length>50)seen.shift();x.go();
}

/* ---------- start ---------- */
let REL=[];
async function start(){
  const[data,w,e,ev]=await Promise.all([get('data/polities.json'),get('data/empires-west.json'),get('data/empires-east.json'),get('data/events.json')]);
  P=data.polities;REL=data.relations;profiles=[...w,...e];events=ev.sort((a,b)=>a.year-b.year);
  const ix=new Map(P.map((p,i)=>[p[0],i]));
  for(const p of profiles){p.idx=p.names.map(n=>ix.get(n)).filter(i=>i!=null);p.idx.forEach(i=>profileOf[i]=p);p.main=p.idx.length?p.idx.reduce((a,b)=>P[b][3]>P[a][3]?b:a):null}
  P.forEach(p=>{p.src=p[0];p[0]=friendly(p[0],p[2])});
  atlas=await createAtlas({stage:$('stage'),polities:data,emblem,events:[],reducedMotion:calm,onProgress:(f,l)=>{$('bar').value=f;if(l)$('loadText').textContent=l}});
  window.atlasApp={atlas,openPage,closePage,openEvent,setYear,surprise,play,search,parseYear,fixYear,get year(){return year},get P(){return P},get events(){return events},get profiles(){return profiles},profileOf};
  const LAY={terrain:'Shaded terrain',labels:'Names',emblems:'Emblems',events:'Events',rivers:'Rivers'},on={terrain:true,labels:true,emblems:true,events:true,rivers:true};
  $('layers').innerHTML='<h2>Show on the map</h2>'+Object.entries(LAY).map(([k,l])=>`<label><input type="checkbox" id="lay-${k}" checked>${l}</label>`).join('')+'<button id="luckMenu">Surprise me</button><button id="aboutBtn">About and sources</button>';
  $('layers').onchange=ev=>{on[ev.target.id.slice(4)]=ev.target.checked;atlas.setLayers({...on})};
  cmp=initCompare({P,atlas,med,esc,fmt,span,area,sizeLike,areaAt,fixYear,profileOf,findStates,openPage});window.atlasApp.compare=cmp;
  wi=initWhatIf({P,atlas,med,emblem,esc,fmt,area,areaAt,store,col,calm,findStates,setAtlasYear:y=>setYear(y,{animate:false}),onEnter(){play(false);closePage();closeEvent();$('ranks').hidden=true;$('rankBtn').setAttribute('aria-expanded',false)},onLeave(){setYear(year);pad()}});window.atlasApp.whatif=wi;$('wiBtn').onclick=()=>{play(false);wi.start()};$('luckMenu').onclick=()=>{$('layers').hidden=true;$('layersBtn').setAttribute('aria-expanded',false);surprise()};
  $('cmpBtn').onclick=()=>{play(false);cmp.open()};
  atlas.on('select',s=>{$('layers').hidden=true;if(wi.active)return wi.pick(s);s?openPage(s.idx,{fly:false}):(closePage(),closeEvent())});
  atlas.on('event',e=>openEvent(e,{fly:false}));
  atlas.on('hover',h=>{const t=$('tip');t.hidden=!h||matchMedia('(hover:none)').matches;if(t.hidden)return;t.innerHTML=wi.active?wi.tip(h):`<b>${esc(P[h.idx][0])}</b><small>${h.leaf!=null&&h.leaf!==h.idx?esc(P[h.leaf][0])+'<br>':''}${esc(span(P[h.idx][1],P[h.idx][2]))}</small>`;t.style.left=Math.min(h.x+16,innerWidth-t.offsetWidth-8)+'px';t.style.top=Math.min(h.y+16,innerHeight-t.offsetHeight-8)+'px'});
  $('stage').onpointerleave=()=>$('tip').hidden=true;
  const mode=m=>{atlas.setMode(m);$('flat').setAttribute('aria-pressed',m==='flat');$('globe').setAttribute('aria-pressed',m==='globe');store.set('mode',m)};
  $('flat').onclick=()=>mode('flat');$('globe').onclick=()=>mode('globe');
  $('zin').onclick=()=>atlas.zoomBy(1.6);$('zout').onclick=()=>atlas.zoomBy(1/1.6);$('zhome').onclick=()=>atlas.resetView();
  $('surprise').onclick=surprise;$('aboutBtn').onclick=()=>{$('layers').hidden=true;$('layersBtn').setAttribute('aria-expanded',false);$('about').showModal()};
  $('prev').onclick=()=>{play(false);setYear(year-1,{dir:-1})};$('next').onclick=()=>{play(false);setYear(year+1)};
  $('layersBtn').onclick=()=>{const l=$('layers');l.hidden=!l.hidden;$('ranks').hidden=true;$('rankBtn').setAttribute('aria-expanded',false);$('layersBtn').setAttribute('aria-expanded',!l.hidden)};
  $('play').onclick=()=>play();$('speed').onclick=()=>{rate=SPEEDS[(SPEEDS.indexOf(rate)+1)%SPEEDS.length];$('speed').textContent=(rate===.5?'½':rate)+'×'};
  $('rankBtn').onclick=()=>{const l=$('ranks');l.hidden=!l.hidden;$('layers').hidden=true;$('layersBtn').setAttribute('aria-expanded',false);$('rankBtn').setAttribute('aria-expanded',!l.hidden)};
  $('ranks').onclick=e=>{const b=e.target.closest('[data-i]');if(b)openPage(+b.dataset.i)};
  $('page').onclick=e=>{const b=e.target.closest('button');if(e.target.closest('#spark')){const r=$('spark').getBoundingClientRect(),[f,t]=sparkSpan();play(false);setYear(f+(t-f)*(e.clientX-r.left)/r.width);focus(sel);return}
    if(!b)return;if(b.id==='shut')closePage();else if('redraw'in b.dataset){const j=present(sel);wi.redraw(j??sel,j!=null?year:P[sel][4])}else if(b.id==='grow'){const t=$('page').classList.toggle('tall');b.setAttribute('aria-expanded',t);b.setAttribute('aria-label',t?'Shrink details':'Expand details')}else if(b.dataset.i)openPage(+b.dataset.i);else if(b.dataset.y){play(false);setYear(+b.dataset.y);focus(sel)}else if('cmp'in b.dataset)cmp.open(sel);else if('peak'in b.dataset){play(false);setYear(P[sel][4]);focus(sel)}};
  $('eventCard').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.className==='x')closeEvent();else if(events[+b.dataset.e])openEvent(events[+b.dataset.e])};
  const q=$('q');q.oninput=()=>search(q.value);q.onfocus=()=>search(q.value);q.onblur=()=>setTimeout(()=>$('hits').hidden=true,150);
  $('hits').onpointerdown=e=>{const l=e.target.closest('[data-n]');e.preventDefault();if(l)pick(hits[+l.dataset.n])};
  q.onkeydown=e=>{if(e.key==='Enter')pick(hits[hi]);else if(e.key==='Escape'){q.value='';q.blur()}else if(/^Arrow(Up|Down)$/.test(e.key)&&hits.length){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;const o=[...$('hits').querySelectorAll('[data-n]')];o.forEach((l,n)=>l.setAttribute('aria-selected',n===hi));o[hi].scrollIntoView({block:'nearest'});q.setAttribute('aria-activedescendant','hit'+hi)}};
  const yi=$('year');yi.onfocus=()=>{play(false);yi.select()};yi.onkeydown=e=>{if(e.key==='Enter'){const y=parseYear(yi.value);yi.blur();if(y)setYear(y)}else if(e.key==='Escape')yi.blur()};yi.onblur=()=>setTimeout(()=>yi.value=fmt(year));
  // timeline
  const tr=$('track');let drag=false,raf=0,want=0;const at=e=>{const r=tr.getBoundingClientRect();return toY(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)))};
  const go=y=>{want=y;raf||=requestAnimationFrame(()=>{raf=0;const n=fixYear(want,want<0?-1:1);if(n!==year)setYear(n,{animate:false})})};
  tr.onpointerdown=e=>{drag=true;tr.setPointerCapture(e.pointerId);play(false);$('ghost').hidden=true;go(at(e))};
  tr.onpointermove=e=>{if(drag)return go(at(e));if(e.pointerType==='touch')return;const y=fixYear(at(e)),g=$('ghost');g.hidden=false;g.style.left=toX(y)*100+'%';g.dataset.y=`${fmt(y)}, ${ERAS.findLast(e=>e[0]<=y)[1]}`;g.className=toX(y)>.85?'r':toX(y)<.15?'l':''};
  tr.onpointerup=tr.onpointercancel=()=>drag=false;tr.onpointerleave=()=>$('ghost').hidden=true;
  tr.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:100,PageDown:-100}[e.key];if(d){e.preventDefault();play(false);setYear(year+d*(e.shiftKey?25:1),{dir:d})}else if(e.key==='Home'){e.preventDefault();setYear(FIRST)}else if(e.key==='End'){e.preventDefault();setYear(LAST)}};
  addEventListener('keydown',e=>{if(wi.active||$('wiStart').open||$('about').open||$('compare').open||/INPUT|BUTTON|A/.test(document.activeElement.tagName))return;if(e.key==='Escape'&&!$('layers').hidden){$('layers').hidden=true;$('layersBtn').focus();return}if(e.key===' '){e.preventDefault();play()}else if(e.key==='Escape'){if(curEvent)closeEvent();else if(sel!=null)closePage()}else if(e.key==='/'){e.preventDefault();q.focus()}});
  new ResizeObserver(()=>{ticks();pad()}).observe(tr);
  document.fonts?.ready.then(()=>{ticks();atlas.redraw()});
  pad();if(store.get('mode')==='globe')mode('globe');setYear(parseYear(store.get('year')||'')||1279,{animate:false});
  $('load').style.opacity=0;setTimeout(()=>$('load').remove(),calm?0:650);
}
start().catch(e=>{console.error(e);$('loadText').textContent='The map could not load. Reload the page to try again.'});
