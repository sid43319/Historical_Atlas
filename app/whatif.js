// What if: take a side and answer its real dilemmas one at a time, watch a war unfold, or redraw any empire by hand.
import {STORIES,realFlags,run,totals,steps} from './whatif-stories.js';
import {trueShape} from './compare.js';
// the year whose outline stands for each story on its card
const FACE={ww1:1916,vietnam:1968,ww2:1942,rome:400,mongol:1279,chola:1030,maratha:1760,napoleon:1812,ottoman:1683,coldwar:1975};
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',PLAY='M7 4.5v15l13-7.5z',PAUSE='M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z';
const FREE=[['Roman Empire',117],['Gupta Empire',414],['Mali Empire',1340],['Inca Empire',1500],['Ottoman Empire',1683],['Napoleonic Empire',1812]];
export function initWhatIf({P,atlas,med,emblem,esc,fmt,area,areaAt,store,col,calm,findStates,setAtlasYear,onEnter,onLeave}){
  const $=id=>document.getElementById(id),el=$('wi'),dock=$('wiDock'),dlg=$('wiStart'),N=i=>P[i][0],phone=()=>innerWidth<=820;
  const bySrc=new Map(P.map((p,i)=>[p.src,i])),ix=n=>{const i=bySrc.get(n);if(i==null)throw Error('no state '+n);return i};
  const data={};let mode=null,story=null,flags=null,mine=null,base=null,k=0,real=false,timer=0,phase='brief',role=null,q=null,done=[],order={},step=0,who=false; // stories
  let me=null,yr=0,pieces=null,first=null,own=null,pat=null,tool='take',undo=[]; // redraw
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);

  const faces={};
  // the heartland only: far-off islands and colonies would shrink the outline to a speck
  const heart=ps=>{const b=ps.map(p=>{const x=p[0].map(q=>q[0]),y=p[0].map(q=>q[1]),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y);return{p,x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0}}),B=b.reduce((a,c)=>c.w*c.h>a.w*a.h?c:a,b[0]);return b.filter(c=>c.w*c.h>B.w*B.h*.002&&Math.hypot(c.x-B.x,c.y-B.y)<Math.hypot(B.w,B.h)*.85).map(c=>c.p)};
  function face(id){if(faces[id])return faces[id];const i=ix(STORIES[id].lead),polys=heart(atlas.shape(i,FACE[id],true));if(!polys.length)return med(i);
    const s=trueShape(polys),w=s.x1-s.x0,h=s.y1-s.y0,W=116,H=84,k=Math.min((W-20)/w,(H-20)/h);
    return faces[id]=`<svg class="face" viewBox="${s.x0-(W/k-w)/2} ${s.y0-(H/k-h)/2} ${W/k} ${H/k}" aria-hidden="true"><path d="${s.d}" fill="${col(i)}" stroke="#fff" stroke-width="${.9/k}" fill-rule="evenodd"/></svg>`}

  /* ---------- choosing ---------- */
  // war rooms: each side has one colour in a few close shades, so allies still have borders between them
  const BLUE=[['#5aa2e0','#0c1824'],['#7bb5e6','#0c1824'],['#4389c6','#0c1824'],['#94c3ea','#0c1824']],AMBER=[['#e3a03a','#1f1405'],['#ebb663','#1f1405'],['#c98a2a','#1f1405'],['#f0c684','#1f1405']],CORAL=[['#e0604c','#1f0a07'],['#e8806f','#1f0a07'],['#c84f3d','#fff1e6'],['#ee9d8f','#1f0a07']],REST=['#39414f','#a9b3c0'];
  // blue for the western side where there is one
  const sideOf=(id,s)=>id==='vietnam'?s?BLUE:CORAL:s?id==='ww1'||id==='ww2'?AMBER:CORAL:BLUE;
  const wmed=(i,s,n=0,id=story)=>{const c=sideOf(id,s)[n%4];return`<span class="med" style="--c:${c[0]};--s:${c[1]}">${emblem(i)}</span>`};
  const camps=(id,y,G)=>{const c=STORIES[id].camp({y,G});return[c.a.map(ix),c.b.map(ix)]};
  function start(){
    const last=(()=>{try{return JSON.parse(store.get('redraw')||'null')}catch{return null}})(),all=Object.entries(STORIES);
    const war=([id,s])=>{const c=camps(id,FACE[id],realFlags(id));return`<button data-s="${id}"><span class="vs">${c.map((l,n)=>`<span>${l.slice(0,3).map((i,j)=>wmed(i,n,j,id)).join('')}</span>`).join('<em>against</em>')}</span><b>${esc(s.title)}</b><small>${esc(s.short)}</small></button>`};
    dlg.innerHTML=`<div class="ch"><h2 id="wiTitle" tabindex="-1">What if?</h2><button class="x" data-close aria-label="Close">${X}</button></div>
    <p class="lead">Take a side, face the choices its leaders faced, and see where yours lead.</p>
    <h3>War rooms</h3><p>See who stood with whom. Watch what unfolded, or step in and change it.</p><div class="wars">${all.filter(e=>e[1].war).map(war).join('')}</div>
    <h3>Empires at a crossroads</h3><div class="stories">${all.filter(e=>!e[1].war).map(([id,s])=>`<button data-s="${id}">${face(id)}<span><small>${esc(s.short)}</small><b>${esc(s.title)}</b></span></button>`).join('')}</div>
    <h3>Or redraw any empire yourself</h3><p>Pick one, then click the lands it should rule or influence.</p>
    <div class="any"><input id="wiFind" type="text" placeholder="Search for any state" autocomplete="off" spellcheck="false" aria-label="Search for a state to redraw"></div>
    <div class="chips" id="wiChips"></div>${last&&bySrc.has(last.me)?`<div class="acts"><button data-last>Continue ${esc(N(bySrc.get(last.me)))}, ${esc(fmt(last.yr))}</button></div>`:''}`;
    const chips=()=>{const q=$('wiFind').value.trim(),l=q?findStates(q).map(i=>[i,P[i][4]]):FREE.filter(([n])=>bySrc.has(n)).map(([n,y])=>[bySrc.get(n),y]);$('wiChips').innerHTML=l.length?l.map(([i,y])=>`<button data-r="${i}" data-y="${y}">${med(i)}${esc(N(i))}, ${esc(fmt(y))}</button>`).join(''):'<p>No state by that name.</p>'};
    chips();$('wiFind').oninput=chips;$('wiFind').onkeydown=e=>{if(e.key==='Enter')$('wiChips').querySelector('button')?.click()};
    dlg.onclick=e=>{if(e.target===dlg)return dlg.close();const b=e.target.closest('button');if(!b)return;dlg.close();if(b.dataset.s)openStory(b.dataset.s);else if(b.dataset.r)redraw(+b.dataset.r,+b.dataset.y);else if('last'in b.dataset)redraw(bySrc.get(last.me),last.yr,last)};
    if(!dlg.open)dlg.showModal();dlg.querySelector('h2').focus();
  }
  function enter(m){if(!api.active)onEnter();mode=m;api.active=true;document.body.classList.add('wi');document.body.classList.toggle('war',m==='story'&&!!STORIES[story].war);document.body.classList.toggle('era',m==='story'&&!STORIES[story].war);if(m!=='story')atlas.setTheme(null);el.hidden=dock.hidden=false;atlas.select(null);atlas.setEvents([]);pad()}
  function leave(){stop();api.active=false;mode=null;document.body.classList.remove('wi','war','era');el.hidden=dock.hidden=true;atlas.setTheme(null);atlas.setWorld(null);onLeave()}
  const pad=()=>atlas.setPadding(phone()?{top:70,left:8,right:8,bottom:Math.min(innerHeight-250,dock.offsetHeight+innerHeight*(innerWidth<560?.42:.4)+24)}:{top:76,left:16,right:472,bottom:130});

  /* ---------- stories ---------- */
  async function openStory(id){
    try{if(!data[id])data[id]=await Promise.all([fetch(`data/whatif-${id}.json`).then(r=>{if(!r.ok)throw Error(id);return r.json()}),atlas.loadWorld(`whatif-${id}.bin`)])}
    catch(e){console.error(e);dlg.innerHTML='<p>This story could not load. Reload the page to try again.</p><form method="dialog"><button>Close</button></form>';if(!dlg.open)dlg.showModal();return}
    stop();story=id;base=run(id,data[id][0],realFlags(id),ix);enter('story');brief();atlas.flyTo({...STORIES[id].view,zoom:STORIES[id].view.zoom*(innerWidth<560?.5:phone()?.72:1),duration:calm?0:900});
  }
  const solve=()=>{mine=run(story,data[story][0],flags,ix,role)},S=()=>STORIES[story],now=()=>(real?base:mine).frames[k],last=()=>mine.frames.length-1;
  // the map never runs ahead of the question being asked, or it would give the answer away
  const before=y=>Math.max(0,mine.frames.findLastIndex(f=>f.year<y)),
  // a later date is safe to show if it looks the same whatever you answer
  safe=d=>{const n=mine.frames.findLastIndex(f=>f.year<=d.year);if(n<=before(d.year))return before(d.year);const looks=new Set(d.o.map(([o])=>{const G={...flags,[d.id]:o},f=run(story,data[story][0],G,ix,role).frames[n];return f.own.join()+f.pat.join()+(S().war?camps(story,f.year,G).join('/'):'')}));return looks.size===1?n:before(d.year)},upcoming=()=>steps(story,role,flags).find(d=>!done.includes(d.id));
  const go=p=>{phase=p;who=false;el.scrollTop=0;show();el.querySelector('h2,h3')?.focus({preventScroll:true})};
  function reset(r){stop();role=r;flags=realFlags(story);done=[];order={};real=false;q=null;k=0;solve()}
  function brief(){reset(S().roles[0].id);role=null;go('brief')}
  // where to look when a side is far from the middle of the story
  const LOOK={ww2:{japan:[128,20,2.2],usa:[-20,30,1.05],us:[-20,30,1.05]},ww1:{usa:[-30,44,1.7],us:[-30,44,1.7]},coldwar:{china:[108,34,2.3],prc:[108,34,2.3]}};
  function take(r){reset(r);next();const v=LOOK[story]?.[r],w=STORIES[story].view;atlas.flyTo({lon:v?v[0]:w.lon,lat:v?v[1]:w.lat,zoom:(v?v[2]:w.zoom)*(innerWidth<560?.6:phone()?.72:1),duration:calm?0:900})}
  function next(){stop();q=upcoming();if(q){k=Math.max(k,safe(q));
    // options come in a random order, so their place says nothing about which one is real
    order[q.id]??=q.o.map(o=>[Math.random(),o]).sort((a,b)=>a[0]-b[0]).map(o=>o[1]);go('ask')}else{k=0;phase='end';who=false;el.scrollTop=0;playFrom(0);el.querySelector('h2')?.focus({preventScroll:true})}}
  function answer(o){if(phase!=='ask')return;flags={...flags,[q.id]:o};done.push(q.id);solve();const nx=upcoming(),i=mine.frames.findIndex(f=>f.year>=q.year),lim=nx?safe(nx):last();k=Math.max(k,Math.min(i<0?last():i,lim));go('then')}
  function back(){const id=done.pop();if(id==null)return brief();flags={...flags,[id]:'real'};solve();k=0;next()}
  function watch(n,keep){if(!keep)stop();real=true;role=null;step=Math.max(0,Math.min(S().watch.length-1,n));k=Math.max(0,base.frames.findIndex(f=>f.year===S().watch[step].year));go('watch')}
  function playWatch(){if(timer){stop();return show()}if(step>=S().watch.length-1)watch(0,true);timer=setInterval(()=>{if(document.hidden)return;if(step>=S().watch.length-1){stop();show()}else watch(step+1,true)},7000);show()}
  function dates(){reset(S().roles[0].id);role=null;real=true;phase='dates';playFrom(0)}
  function map(){const f=now();if(S().war){const of=new Map(),side=new Map();camps(story,f.year,real?realFlags(story):flags).forEach((l,s)=>l.forEach((i,n)=>{of.set(i,sideOf(story,s)[n%4]);side.set(i,s)}));atlas.setTheme({key:[...of].map(([i,c])=>i+c[0]).join(),of,side,rest:REST})}else{const l=[...new Set([...S().follow,S().lead,...S().roles.map(r=>r.state)].map(ix))];atlas.setTheme({key:'era'+story,light:true,of:new Map(l.map(i=>[i,[col(i),P[i][10]]]))})}atlas.setWorld(data[story][1],f.own,f.pat)}
  function stop(){clearInterval(timer);timer=0}
  function playFrom(i){stop();k=i;if(calm){k=last();return show()}timer=setInterval(()=>{if(document.hidden)return;if(k>=last())stop();else k++;show()},1100);show()}
  const paint=o=>{if(!S().war)return col(o);const c=camps(story,now().year,real?realFlags(story):flags),s=c.findIndex(l=>l.includes(o));return s<0?'#8a95a3':sideOf(story,s)[0][0]};
  const smed=o=>{if(!S().war)return med(o);const c=camps(story,now().year,real?realFlags(story):flags),s=c.findIndex(l=>l.includes(o));return s<0?`<span class="med" style="--c:${REST[0]};--s:${REST[1]}">${emblem(o)}</span>`:wmed(o,s,c[s].indexOf(o))};
  function powers(){
    const f=now(),T=new Map(totals(mine.cells,f).map(t=>[t.o,t])),R=new Map(totals(base.cells,base.frames[k]).map(t=>[t.o,t])),z={land:0,pull:0},F=S().follow.map(ix);
    const l=F.map(o=>({o,a:T.get(o)||z,r:R.get(o)||z})).filter(v=>v.a.land+v.a.pull>=20||v.r.land+v.r.pull>=20).sort((a,b)=>b.a.land+b.a.pull-a.a.land-a.a.pull),m=Math.max(1,...l.map(v=>Math.max(v.a.land+v.a.pull,v.r.land+v.r.pull)));
    return l.length?bars(l.map(v=>({o:v.o,land:v.a.land,pull:v.a.pull,was:mine.real||real?null:v.r.land+v.r.pull})),m,paint,smed):'<p>None of the main powers is on the map at this date.</p>'}
  const bars=(l,m,c=col,d=med)=>`<ul class="pow">${l.map(v=>{const same=v.was!=null&&Math.abs(v.was-v.land-v.pull)<Math.max(15,v.was*.01);return`<li style="--c:${c(v.o)}">${d(v.o)}<div><b>${esc(N(v.o))}</b><span class="bar"><i style="width:${v.land/m*100}%"></i><i class="st" style="width:${v.pull/m*100}%"></i>${v.was!=null&&!same&&v.was>=1?`<u style="left:${v.was/m*100}%"></u>`:''}</span><small>${v.land>=1?`Rules ${area(v.land)}`:v.pull>=1?'Rules nothing here':'Gone from the map'}${v.pull>=1?`, influences ${area(v.pull)}`:''}${v.was==null?'':same?'. Same as in reality':v.was>=1?`. Really ${area(v.was)}`:'. Really none'}</small></div></li>`}).join('')}</ul>`;
  const key=line=>`<p class="key"><span><i></i>Rules</span><span><i class="st"></i>Influences</span>${line?'<span><u></u>In reality</span>':''}</p>`;
  const R=()=>S().roles.find(r=>r.id===role),head=(small,h,i)=>`<div class="top" style="--c:${paint(i)};--s:${S().war?'#0c1824':P[i][10]}"><span class="em">${emblem(i)}</span><div><p>${esc(small)}</p><h2 tabindex="-1">${esc(h)}</h2></div><button class="shut" data-leave data-k="leave" aria-label="Close What if">${X}</button></div>`;
  const art=n=>/^(United|Soviet)/.test(n)?'the '+n:n.replace(/^The /,'the ');
  const tag=i=>{if(!S().war)return'';const s=camps(story,mine.frames[0].year,realFlags(story)).findIndex(l=>l.includes(i));return s<0?'<em>Not at war yet</em>':`<em style="--c:${sideOf(story,s)[0][0]}">${esc(cap(S().camps[s].short))}</em>`},cap=t=>t[0].toUpperCase()+t.slice(1);
  const roles=()=>`<div class="roles">${S().roles.map(r=>`<button data-role="${r.id}" data-k="r${r.id}">${smed(ix(r.state))}<span><b>${esc(r.name)}${tag(ix(r.state))}</b><small>${esc(r.brief)}</small></span></button>`).join('')}</div>`;
  const note='<section><p class="src">Borders up to each change come from Cliopatria. What follows is a judgement made for this atlas, kept simple on purpose, and historians would argue over all of it. Striped land is influenced, not ruled.</p></section>';
  // everyone on each side at this date, with the date they joined
  function roster(){const f=now(),G=real?realFlags(story):flags,here=new Set(f.own),C=mine.frames.slice(0,k+1).map(m=>camps(story,m.year,G)),since=(i,s)=>{let n=k;while(n>0&&C[n-1][s].includes(i))n--;return n?`since ${mine.frames[n].year}`:'from the start'};
    return`<div class="top plain"><div><p>${f.year}</p><h2 tabindex="-1">Who is on whose side</h2></div><button class="shut" data-who data-k="who2" aria-label="Back to the story">${X}</button></div><div class="in"><section class="roster">${C[k].map((l,s)=>`<div style="--c:${sideOf(story,s)[0][0]}"><h3>${esc(S().camps[s].name)}</h3><ul>${l.map((i,n)=>[i,n]).filter(([i])=>here.has(i)).map(([i,n])=>`<li>${wmed(i,s,n)}<span><b>${esc(N(i))}</b><small>${since(i,s)}</small></span></li>`).join('')||'<li>Nobody on the map</li>'}</ul></div>`).join('')}</section><section class="legend"><p><i class="n"></i>Neutral, or not in this story</p><p><i class="st"></i>Stripes: under that power's influence</p><p><i class="fr"></i>Where the two sides meet</p></section></div>`}
  // every main power at this date, with its land and influence
  function balance(){const f=now();return`<div class="top plain"><div><p>${f.year}</p><h2 tabindex="-1">Balance of power</h2></div><button class="shut" data-who data-k="who2" aria-label="Back to the story">${X}</button></div><div class="in"><section>${key(!mine.real&&!real)}${powers()}</section><section class="legend"><p><i class="st"></i>Stripes: under that power's influence</p><p><i class="n"></i>Pale: states outside this story</p></section></div>`}
  function panel(){if(who)return S().war?roster():balance();const s=S(),f=now(),lead=ix(s.lead);
    if(phase==='brief')return head(s.short,s.title,lead)+`<div class="in"><section class="res"><p>${esc(s.intro)}</p><button class="see" data-watch data-k="watch"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PLAY}"/></svg><span><b>Watch what really unfolded</b>${s.watch?`<small>${s.watch.length} moments, ${s.watch[0].year} to ${s.watch.at(-1).year}</small>`:''}</span></button></section><section><h3>Or take a side and change it</h3>${roles()}</section></div>`;
    if(phase==='watch'){const w=s.watch[step],n=s.watch.length;return head(s.title,w.title,lead)+`<div class="in"><section class="res beat"><b class="yr">${w.year}</b><p>${esc(w.text)}</p>${moved()}<div class="nav"><button data-w="${step-1}" data-k="wb" ${step?'':'disabled'}>Back</button><span>${step+1} of ${n}</span>${step<n-1?`<button class="main" data-w="${step+1}" data-k="wn">Next</button>`:'<button class="main" data-brief data-k="wn">Take a side</button>'}</div></section></div>`}
    if(phase==='dates')return head('What really happened',s.title,lead)+`<div class="in"><section><h3>Power in ${f.year}</h3>${key()}${powers()}</section><section><h3>Take a side</h3>${roles()}</section></div>`;
    const r=R(),i=ix(r.state);
    if(phase==='ask')return head(`You lead ${art(r.name)}`,q.q,i)+`<div class="in"><section class="ask"><b class="yr">${q.year}</b><p>${esc(q.scene)}</p><div class="opts">${order[q.id].map(([o,t,why],n)=>`<button data-o="${o}" data-k="o${o}"><i aria-hidden="true">${'ABCD'[n]}</i><b>${esc(t)}</b><small>${esc(why)}</small></button>`).join('')}</div><div class="nav"><button data-back data-k="back">Back</button><span>Choice ${done.length+1}</span></div></section></div>`;
    if(phase==='then'){const o=q.o.find(o=>o[0]===flags[q.id]);return head(`${r.name}, ${q.year}`,o[1],i)+`<div class="in"><section class="res beat"><p>${esc(o[3])}</p>${moved()}<div class="nav"><button data-back data-k="back">Undo</button><button class="main" data-next data-k="next">${upcoming()?'Go on':'See how it ends'}</button></div></section></div>`}
    const[h,odds,txt,more]=mine.end;
    return head(`${s.title}, as ${art(r.name)}`,h,i)+`<div class="in"><section class="res">${odds&&!mine.real?`<span class="odds">${esc(odds)}</span>`:''}<p>${esc(txt)}</p>${more?.length?`<dl>${more.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`:''}</section>
    <section><h3>Your choices and theirs</h3><ol class="log">${done.map(id=>{const d=s.decisions.find(d=>d.id===id),o=d.o.find(o=>o[0]===flags[id]),same=o[0]==='real',asked=!d.when||d.when(realFlags(story));return`<li><b class="yr">${d.year}</b><p>${esc(d.q)}</p><p><b>You:</b> ${esc(o[1])}</p><p>${!asked?'This question never came up in real history.':same?'That is what really happened.':`<b>Really:</b> ${esc(d.o[0][1])}`}</p></li>`}).join('')}</ol><div class="acts"><button data-role="${role}" data-k="again">Play ${esc(r.name)} again</button><button data-brief data-k="sides">Try another side</button></div></section>
    <section><h3>Power in ${f.year}${real?', real history':''}</h3>${key(!mine.real&&!real)}${powers()}</section>${note}</div>`}
  // who joined, left or changed side since the date before
  function moved(){if(!S().war||!k)return'';const G=real?realFlags(story):flags,at=n=>{const c=camps(story,mine.frames[n].year,G);return i=>c.findIndex(l=>l.includes(i))},a=at(k-1),b=at(k),all=new Set([k-1,k].flatMap(n=>camps(story,mine.frames[n].year,G).flat())),here=new Set(now().own),to=[[],[],[],[]];for(const i of all)if(a(i)!==b(i)&&here.has(i))to[b(i)<0?2+a(i):b(i)].push(N(i));
    const o=to.map((l,s)=>l.length?`${l.length>5?`${l.slice(0,4).join(', ')} and ${l.length-4} more`:list(l)} ${s<2?'joined':'left'} ${/^(France|Hanoi|Saigon)$/.test(S().camps[s%2].short)?'':'the '}${S().camps[s%2].short}`:'').filter(Boolean);return o.length?`<p class="moved"><b>Since ${mine.frames[k-1].year}:</b> ${esc(o.join('. '))}.</p>`:''}
  const LIST='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.4"/><circle cx="4.5" cy="12" r="1.4"/><circle cx="4.5" cy="18" r="1.4"/></svg>';
  // the main powers as one strip, each as wide as its share of their land
  function strip(){const f=now(),T=new Map(totals(mine.cells,f).map(t=>[t.o,t.land])),me=role&&ix(R().state),l=[...new Set(S().follow.map(ix))].map(i=>[i,T.get(i)||0]).filter(v=>v[1]>=5).sort((a,b)=>b[1]-a[1]),all=l.reduce((a,v)=>a+v[1],0)||1,m=innerWidth<560?3:phone()||innerWidth<1200?4:5;
    return`<div class="powers"><div class="names">${l.slice(0,m).map(([i,a])=>`<span${i===me?' class="me"':''}>${med(i)}<span><b>${esc(N(i))}</b><small>${area(a)}</small></span></span>`).join('')||'<span>None of the main powers is on the map at this date.</span>'}</div><button data-who data-k="who" aria-expanded="${who}" aria-label="Balance of power" title="Balance of power">${LIST}<span>Powers</span></button><div class="band" aria-hidden="true">${l.map(([i,a])=>`<i style="flex-grow:${(a/all*100).toFixed(1)};background:${col(i)}"></i>`).join('')}</div></div>`}
  function sides(){if(!S().war)return strip();const f=now(),here=new Set(f.own),me=role&&ix(R().state),C=camps(story,f.year,real?realFlags(story):flags),T=new Map(totals(mine.cells,f).map(t=>[t.o,t.land])),land=C.map(l=>[...new Set(l)].reduce((a,i)=>a+(T.get(i)||0),0)),all=land[0]+land[1]||1;
    const block=(l,s)=>{const a=l.map((i,n)=>[i,n]).filter(([i])=>here.has(i)||i===me).sort((x,y)=>(y[0]===me)-(x[0]===me)),m=phone()?innerWidth<560?4:6:innerWidth<1200?5:7;return`<div style="--c:${sideOf(story,s)[0][0]}"><b>${esc(cap(S().camps[s][phone()?'short':'name']))}</b><span>${a.slice(0,m).map(([i,n])=>`<span class="w${i===me?' me':''}" title="${esc(N(i))}" role="img" aria-label="${esc(N(i))}${i===me?', your side':''}">${wmed(i,s,n)}</span>`).join('')}${a.length>m?`<small>+${a.length-m}</small>`:''}</span></div>`};
    return`<div class="sides">${block(C[0],0)}<button data-who data-k="who" aria-expanded="${who}">${LIST}<span>Who's who</span></button>${block(C[1],1)}<div class="bal" role="img" aria-label="Land held: ${esc(S().camps[0].name)} ${area(land[0])}, ${esc(S().camps[1].name)} ${area(land[1])}"><small>${area(land[0])}</small><span><i style="width:${land[0]/all*100}%;--c:${sideOf(story,0)[0][0]}"></i><i style="width:${land[1]/all*100}%;--c:${sideOf(story,1)[0][0]}"></i></span><small>${area(land[1])}</small></div></div>`}
  function show(){
    if(mode==='free')return showFree();
    const y=el.scrollTop,act=document.activeElement?.closest?.('#wi,#wiDock')&&document.activeElement.dataset.k,f=now(),time=phase==='end'||phase==='dates';
    const off=time?mine.frames.map((m,n)=>!real&&m.own.some((o,i)=>o!==base.frames[n].own[i]||m.pat[i]!==base.frames[n].pat[i])):[];
    el.dataset.phase=phase;el.classList.add('fit');el.innerHTML=panel();el.scrollTop=y;
    const icon=(d,l)=>`<button class="play" ${d} data-k="play" aria-label="${l}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${timer?PAUSE:PLAY}"/></svg></button>`,W=S().watch;
    dock.innerHTML=sides()+(phase==='watch'?icon('data-playw',timer?'Pause':'Play the story')+`<div class="beats" role="group" aria-label="Moments">${W.map((w,n)=>`<button data-w="${n}" data-k="b${n}" aria-pressed="${n===step}"${n<step?' class="past"':''} aria-label="${w.year}, ${esc(w.title)}" title="${esc(w.title)}"><i></i><span>${n&&W[n-1].year===w.year?'':w.year}</span></button>`).join('')}</div>`:time?`<button class="play" data-play data-k="play" aria-label="${timer?'Pause':'Play from the start'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${timer?PAUSE:PLAY}"/></svg></button><div class="yrs" role="group" aria-label="Date">${mine.frames.map((m,n)=>`<button data-f="${n}" data-k="f${n}" aria-pressed="${n===k}"${off[n]?' class="off" title="Differs from real history"':''}>${m.year}</button>`).join('')}</div>`:phase==='brief'?`<div class="yr"><b>${f.year}</b></div>`:`<div class="path"><b>${phase==='ask'?q.year:f.year}</b><span role="img" aria-label="${done.length} ${done.length===1?'choice':'choices'} made">${done.map(()=>'<i class="on"></i>').join('')}${phase==='ask'?'<i class="now"></i>':''}</span></div>`)
    +`<div class="go">${phase==='end'&&!mine.real?`<div class="seg" role="group" aria-label="Which history"><button data-v="mine" data-k="mine" aria-pressed="${!real}">Yours</button><button data-v="real" data-k="real" aria-pressed="${real}">Real</button></div>`:''}${phase==='brief'||phase==='end'?'':'<button data-brief data-k="start">Start over</button>'}<button data-new data-k="new">All stories</button></div>`;
    const wd=dock.offsetHeight+'px';if(document.body.style.getPropertyValue('--wd')!==wd){document.body.style.setProperty('--wd',wd);pad()}
    dock.querySelector('[data-f][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
    if(act)(el.querySelector(`[data-k="${act}"]:not(:disabled)`)||dock.querySelector(`[data-k="${act}"]`)||el.querySelector('h2')).focus({preventScroll:true});map();
  }

  /* ---------- redraw ---------- */
  function redraw(i,y,from){
    if(!atlas.exists(i,y))y=P[i][4];me=i;yr=y;setAtlasYear(y);enter('free');atlas.setWorld(null);pieces=atlas.piecesAt(y);
    // where a state is recorded as part of another, the larger one is what the map shows
    first=pieces.map(r=>r.r);const root=pieces.find(r=>r.r===i)?i:pieces.find(r=>r.n===i)?.r??i;me=root;own=[...first];pat=first.map(()=>-1);undo=[];tool='take';
    if(from){const t=new Set(from.take),p=new Set(from.pull);pieces.forEach((r,n)=>{const s=P[r.n].src;if(t.has(s))own[n]=me;else if(p.has(s))pat[n]=me})}
    atlas.fitPolity(me);el.classList.remove('fit');el.scrollTop=0;show();el.querySelector('h2').focus({preventScroll:true})}
  const landOf=o=>pieces.reduce((a,r,n)=>a+(o(n)?r.area/1000:0),0);
  function change(leaf,t){const hit=pieces.map((r,n)=>n).filter(n=>pieces[n].n===leaf&&first[n]!==me);if(!hit.length)return false;
    undo.push([[...own],[...pat]]);const same=t==='take'?hit.every(n=>own[n]===me):hit.every(n=>pat[n]===me);
    for(const n of hit){own[n]=t==='take'&&!same?me:first[n];pat[n]=t==='pull'&&!same?me:-1}keep();show();return true}
  function keep(){const g=f=>[...new Set(pieces.filter((r,n)=>f(n)).map(r=>P[r.n].src))];store.set('redraw',JSON.stringify({me:P[me].src,yr,take:g(n=>own[n]===me&&first[n]!==me),pull:g(n=>pat[n]===me)}))}
  function showFree(){
    const y=el.scrollTop,act=document.activeElement?.closest?.('#wi,#wiDock')&&document.activeElement.dataset.k,was=landOf(n=>first[n]===me),land=landOf(n=>own[n]===me),pull=landOf(n=>pat[n]===me),names=f=>[...new Set(pieces.filter((r,n)=>f(n)).map(r=>r.n))],took=names(n=>own[n]===me&&first[n]!==me),led=names(n=>pat[n]===me);
    const all=new Map();pieces.forEach((r,n)=>all.set(own[n],(all.get(own[n])||0)+r.area/1000));const ord=[...all].sort((a,b)=>b[1]-a[1]),rank=ord.findIndex(o=>o[0]===me)+1,rows=[me,...ord.map(o=>o[0]).filter(o=>o!==me).slice(0,4)].map(o=>({o,land:all.get(o)||0,pull:o===me?pull:0,was:o===me&&(took.length||led.length)?was:null})),m=Math.max(...rows.map(r=>r.land+r.pull),was);
    const chips=(l,t)=>`<div class="chips">${l.map(i=>`<button data-un="${i}" data-t="${t}" data-k="un${i}" aria-label="Give back ${esc(N(i))}">${med(i)}${esc(N(i))}<span aria-hidden="true">&times;</span></button>`).join('')}</div>`;
    el.innerHTML=`<div class="top" style="--c:${col(me)};--s:${P[me][10]}"><span class="em">${emblem(me)}</span><div><h2 tabindex="-1">${esc(N(me))}</h2><p>Redrawing ${esc(fmt(yr))}</p></div></div><div class="in">
    <section class="res"><h3>${took.length||led.length?`${land>was*1.02?`${(land/was).toFixed(1)} times its real size`:'The same land, more influence'}`:'Click a land on the map'}</h3><p>${took.length||led.length?`It rules ${area(land)}, number ${rank} in the world${pull?`, and influences another ${area(pull)}`:''}. In reality it ruled ${area(was)}.`:'Click a state to add it to the empire. Switch to Influence below the map to make states allies or clients instead. Click again to give one back.'}</p></section>
    ${took.length?`<section><h3>Added</h3>${chips(took,'take')}</section>`:''}${led.length?`<section><h3>Under influence</h3>${chips(led,'pull')}</section>`:''}
    <section><h3>The largest powers now</h3>${key(took.length||led.length)}${bars(rows,m)}</section>
    <section><p class="src">Starting borders come from Cliopatria. The rest is yours.</p></section></div>`;
    el.scrollTop=y;
    dock.innerHTML=`<div class="yr"><b>${esc(fmt(yr))}</b></div><div class="seg" role="group" aria-label="What a click does"><button data-tool="take" data-k="take" aria-pressed="${tool==='take'}">Rule</button><button data-tool="pull" data-k="pull" aria-pressed="${tool==='pull'}">Influence</button></div><div class="go"><button data-undo data-k="undo" ${undo.length?'':'disabled'}>Undo</button><button data-clear data-k="clear" ${took.length||led.length?'':'disabled'}>Start over</button><button data-new data-k="new">What if?</button><button data-leave data-k="leave">Close</button></div>`;
    if(act)(el.querySelector(`[data-k="${act}"]:not(:disabled)`)||dock.querySelector(`[data-k="${act}"]:not(:disabled)`)||el.querySelector('h2')).focus({preventScroll:true});
    atlas.setWorld(pieces,own,pat,{plain:false,keepNames:true});
  }

  /* ---------- clicks ---------- */
  const common=D=>{if('leave'in D)leave();else if('who'in D){who=!who;el.scrollTop=0;show();el.querySelector('h2')?.focus({preventScroll:true})}else if(D.w)watch(+D.w);else if('playw'in D)playWatch();else if('brief'in D)brief();else if(D.role)take(D.role);else return false;return true};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(common(D))return;if(D.o)answer(D.o);else if('next'in D)next();else if('back'in D)back();else if('watch'in D)S().watch?watch(0):dates();else if(D.un)change(+D.un,D.t)};
  dock.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(common(D))return;
    if('play'in D){if(timer){stop();show()}else playFrom(k>=last()?0:k)}else if(D.f){stop();k=+D.f;show()}else if(D.v){real=D.v==='real';show()}else if(D.tool){tool=D.tool;show()}
    else if('undo'in D){[own,pat]=undo.pop();keep();show()}else if('clear'in D){undo.push([own,pat]);own=[...first];pat=first.map(()=>-1);keep();show()}else if('new'in D){stop();if(mode==='story')show();start()}else if('leave'in D)leave()};
  addEventListener('keydown',e=>{if(!api.active||mode!=='story'||dlg.open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;const n='1234'.indexOf(e.key),L='abcd'.indexOf(e.key.toLowerCase()),st=e.target.id==='stage';
    if(who&&e.key==='Escape'){who=false;show()}else if(!who&&phase==='ask'&&e.key.length===1&&(n>=0||L>=0)){const o=order[q.id][n>=0?n:L];if(o)answer(o[0])}else if(!who&&phase==='watch'&&!st&&/^Arrow(Left|Right)$/.test(e.key))watch(step+(e.key==='ArrowRight'?1:-1));else return;e.preventDefault()});
  const pick=s=>{if(mode==='free'&&s)change(s.leaf,tool)};
  const tip=h=>{const p=h.pat>=0?`Influenced by ${esc(N(h.pat))}`:'';if(mode!=='free'){const y=now().year,s=S().war?camps(story,y,real?realFlags(story):flags).findIndex(l=>l.includes(h.idx)):-2;return`<b>${esc(N(h.idx))}</b><small>${p||(s===-2?y:s<0?'Neutral':esc(S().camps[s].name))}</small>`}const own0=h.idx===me&&h.leaf!==me;return`<b>${esc(N(own0?h.leaf:h.idx))}</b><small>${own0&&first[pieces.findIndex(r=>r.n===h.leaf)]!==me?`Added to ${esc(N(me))}`:p||(h.idx===me?'Your empire':`Click to ${tool==='take'?'add':'influence'}`)}</small>`};
  const api={active:false,start,leave,pad,pick,tip,openStory,redraw,change,take,answer,next,back,watch,brief,stories:STORIES,get state(){return{mode,story,flags,k,real,mine,base,phase,role,q,done,step,me,yr,own,pat,pieces,first,playing:!!timer}}};
  return api;
}
