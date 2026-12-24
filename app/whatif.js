// What if: flip real turning points and see the map and influence that follow, or redraw any empire by hand.
import {STORIES,realFlags,run,totals} from './whatif-stories.js';
import {trueShape} from './compare.js';
// the year whose outline stands for each story on its card
const FACE={ww2:1942,rome:400,mongol:1279,chola:1030,maratha:1760,napoleon:1812,ottoman:1683,coldwar:1975};
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',PLAY='M7 4.5v15l13-7.5z',PAUSE='M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z';
const FREE=[['Roman Empire',117],['Gupta Empire',414],['Mali Empire',1340],['Inca Empire',1500],['Ottoman Empire',1683],['Napoleonic Empire',1812]];
export function initWhatIf({P,atlas,med,emblem,esc,fmt,area,areaAt,store,col,calm,findStates,setAtlasYear,onEnter,onLeave}){
  const $=id=>document.getElementById(id),el=$('wi'),dock=$('wiDock'),dlg=$('wiStart'),N=i=>P[i][0],phone=()=>innerWidth<=820;
  const bySrc=new Map(P.map((p,i)=>[p.src,i])),ix=n=>{const i=bySrc.get(n);if(i==null)throw Error('no state '+n);return i};
  const data={};let mode=null,story=null,flags=null,mine=null,base=null,k=0,real=false,timer=0; // stories
  let me=null,yr=0,pieces=null,first=null,own=null,pat=null,tool='take',undo=[]; // redraw
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);

  const faces={};
  // the heartland only: far-off islands and colonies would shrink the outline to a speck
  const heart=ps=>{const b=ps.map(p=>{const x=p[0].map(q=>q[0]),y=p[0].map(q=>q[1]),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y);return{p,x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0}}),B=b.reduce((a,c)=>c.w*c.h>a.w*a.h?c:a,b[0]);return b.filter(c=>c.w*c.h>B.w*B.h*.002&&Math.hypot(c.x-B.x,c.y-B.y)<Math.hypot(B.w,B.h)*.85).map(c=>c.p)};
  function face(id){if(faces[id])return faces[id];const i=ix(STORIES[id].lead),polys=heart(atlas.shape(i,FACE[id],true));if(!polys.length)return med(i);
    const s=trueShape(polys),w=s.x1-s.x0,h=s.y1-s.y0,W=116,H=84,k=Math.min((W-20)/w,(H-20)/h);
    return faces[id]=`<svg class="face" viewBox="${s.x0-(W/k-w)/2} ${s.y0-(H/k-h)/2} ${W/k} ${H/k}" aria-hidden="true"><path d="${s.d}" fill="${col(i)}" stroke="#fff" stroke-width="${.9/k}" fill-rule="evenodd"/></svg>`}

  /* ---------- choosing ---------- */
  function start(){
    const last=(()=>{try{return JSON.parse(store.get('redraw')||'null')}catch{return null}})();
    dlg.innerHTML=`<div class="ch"><h2 id="wiTitle" tabindex="-1">What if?</h2><button class="x" data-close aria-label="Close">${X}</button></div>
    <p class="lead">Change a few real turning points and watch the map go another way.</p>
    <div class="stories">${Object.entries(STORIES).map(([id,s])=>{return`<button data-s="${id}">${face(id)}<span><small>${esc(s.short)}</small><b>${esc(s.title)}</b></span></button>`}).join('')}</div>
    <h3>Or redraw any empire yourself</h3><p>Pick one, then click the lands it should rule or influence.</p>
    <div class="any"><input id="wiFind" type="text" placeholder="Search for any state" autocomplete="off" spellcheck="false" aria-label="Search for a state to redraw"></div>
    <div class="chips" id="wiChips"></div>${last&&bySrc.has(last.me)?`<div class="acts"><button data-last>Continue ${esc(N(bySrc.get(last.me)))}, ${esc(fmt(last.yr))}</button></div>`:''}`;
    const chips=()=>{const q=$('wiFind').value.trim(),l=q?findStates(q).map(i=>[i,P[i][4]]):FREE.filter(([n])=>bySrc.has(n)).map(([n,y])=>[bySrc.get(n),y]);$('wiChips').innerHTML=l.length?l.map(([i,y])=>`<button data-r="${i}" data-y="${y}">${med(i)}${esc(N(i))}, ${esc(fmt(y))}</button>`).join(''):'<p>No state by that name.</p>'};
    chips();$('wiFind').oninput=chips;$('wiFind').onkeydown=e=>{if(e.key==='Enter')$('wiChips').querySelector('button')?.click()};
    dlg.onclick=e=>{if(e.target===dlg)return dlg.close();const b=e.target.closest('button');if(!b)return;dlg.close();if(b.dataset.s)openStory(b.dataset.s);else if(b.dataset.r)redraw(+b.dataset.r,+b.dataset.y);else if('last'in b.dataset)redraw(bySrc.get(last.me),last.yr,last)};
    if(!dlg.open)dlg.showModal();dlg.querySelector('h2').focus();
  }
  function enter(m){if(!api.active)onEnter();mode=m;api.active=true;document.body.classList.add('wi');el.hidden=dock.hidden=false;atlas.select(null);atlas.setEvents([]);pad()}
  function leave(){stop();api.active=false;mode=null;document.body.classList.remove('wi');el.hidden=dock.hidden=true;atlas.setWorld(null);onLeave()}
  const pad=()=>atlas.setPadding(phone()?{top:70,left:8,right:8,bottom:innerHeight*.46+110}:{top:76,left:16,right:472,bottom:130});

  /* ---------- stories ---------- */
  async function openStory(id,G){
    try{if(!data[id])data[id]=await Promise.all([fetch(`data/whatif-${id}.json`).then(r=>{if(!r.ok)throw Error(id);return r.json()}),atlas.loadWorld(`whatif-${id}.bin`)])}
    catch(e){console.error(e);dlg.innerHTML='<p>This story could not load. Reload the page to try again.</p><form method="dialog"><button>Close</button></form>';if(!dlg.open)dlg.showModal();return}
    story=id;flags=G||realFlags(id);real=false;base=run(id,data[id][0],realFlags(id),ix);k=0;enter('story');solve();el.scrollTop=0;atlas.flyTo({...STORIES[id].view,zoom:STORIES[id].view.zoom*(phone()?.8:1),duration:calm?0:900});show();el.querySelector('h2').focus({preventScroll:true});
  }
  const solve=()=>{mine=run(story,data[story][0],flags,ix)};
  const now=()=>(real?base:mine).frames[k];
  function map(){const f=now();atlas.setWorld(data[story][1],f.own,f.pat)}
  function stop(){clearInterval(timer);timer=0}
  function playFrom(i){stop();k=i;show();if(calm){k=mine.frames.length-1;return show()}timer=setInterval(()=>{if(document.hidden)return;if(k>=mine.frames.length-1)stop();else k++;show()},1100)}
  function flip(id,o){flags={...flags,[id]:o};real=false;solve();const y=STORIES[story].decisions.find(d=>d.id===id).year,i=mine.frames.findIndex(f=>f.year>=y);playFrom(Math.max(0,i-(mine.frames[i]?.year===y?0:1)))}
  function powers(){
    const f=now(),T=new Map(totals(mine.cells,f).map(t=>[t.o,t])),R=new Map(totals(base.cells,base.frames[k]).map(t=>[t.o,t])),z={land:0,pull:0},S=STORIES[story].follow.map(ix),lead=ix(STORIES[story].lead);
    const l=S.map(o=>({o,a:T.get(o)||z,r:R.get(o)||z})).filter(v=>v.a.land+v.a.pull>=20||v.r.land+v.r.pull>=20).sort((a,b)=>b.a.land+b.a.pull-a.a.land-a.a.pull),m=Math.max(1,...l.map(v=>Math.max(v.a.land+v.a.pull,v.r.land+v.r.pull)));
    return l.length?bars(l.map(v=>({o:v.o,land:v.a.land,pull:v.a.pull,was:mine.real||real?null:v.r.land+v.r.pull})),m):'<p>None of the main powers is on the map at this date.</p>'}
  const bars=(l,m)=>`<ul class="pow">${l.map(v=>{const same=v.was!=null&&Math.abs(v.was-v.land-v.pull)<Math.max(15,v.was*.01);return`<li style="--c:${col(v.o)}">${med(v.o)}<div><b>${esc(N(v.o))}</b><span class="bar"><i style="width:${v.land/m*100}%"></i><i class="st" style="width:${v.pull/m*100}%"></i>${v.was!=null&&!same&&v.was>=1?`<u style="left:${v.was/m*100}%"></u>`:''}</span><small>${v.land>=1?`Rules ${area(v.land)}`:v.pull>=1?'Rules nothing here':'Gone from the map'}${v.pull>=1?`, influences ${area(v.pull)}`:''}${v.was==null?'':same?'. Same as in reality':v.was>=1?`. Really ${area(v.was)}`:'. Really none'}</small></div></li>`}).join('')}</ul>`;
  const key=(line)=>`<p class="key"><span><i></i>Rules</span><span><i class="st"></i>Influences</span>${line?'<span><u></u>In reality</span>':''}</p>`;
  function show(){
    if(mode==='free')return showFree();
    const off=mine.frames.map((m,n)=>!real&&m.own.some((o,i)=>o!==base.frames[n].own[i]||m.pat[i]!==base.frames[n].pat[i])),S=STORIES[story],y=el.scrollTop,f=now(),act=document.activeElement?.closest?.('#wi,#wiDock')&&document.activeElement.dataset.k,i=ix(S.lead),[h,odds,txt]=mine.end;
    el.innerHTML=`<div class="top" style="--c:${col(i)};--s:${P[i][10]}"><span class="em">${emblem(i)}</span><div><p>${esc(S.title)}</p><h2 tabindex="-1">${esc(h)}</h2></div></div><div class="in">
    <section class="res">${odds?`<span class="odds">${esc(odds)}</span>`:''}<p>${esc(txt)}</p></section>
    <section><h3>Turning points</h3><p>${esc(S.intro)}</p>${S.decisions.map(d=>`<fieldset><legend><b>${d.year}</b>${esc(d.q)}</legend>${d.o.map(([o,t,s])=>{const on=flags[d.id]===o;return`<button data-d="${d.id}" data-o="${o}" data-k="${d.id}-${o}" aria-pressed="${on}"${o==='real'?'':' class="alt"'}><span>${esc(t)}${o==='real'?'<em>What happened</em>':''}</span>${on?`<small>${esc(s)}</small>`:''}</button>`}).join('')}</fieldset>`).join('')}${mine.real?'':'<div class="acts"><button data-reset data-k="reset">Put history back</button></div>'}</section>
    <section><h3>Power in ${f.year}${real?', real history':''}</h3>${key(!mine.real&&!real)}${powers()}</section>
    <section><p class="src">Borders up to each change come from Cliopatria. What follows is a judgement made for this atlas, kept simple on purpose, and historians would argue over all of it. Striped land is influenced, not ruled.</p></section></div>`;
    el.scrollTop=y;
    dock.innerHTML=`<button class="play" data-play data-k="play" aria-label="${timer?'Pause':'Play from the start'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${timer?PAUSE:PLAY}"/></svg></button><div class="yrs" role="group" aria-label="Date">${mine.frames.map((q,n)=>`<button data-f="${n}" data-k="f${n}" aria-pressed="${n===k}"${off[n]?` class="off" title="Differs from real history"`:''}>${q.year}</button>`).join('')}</div>
    <div class="go"><div class="seg" role="group" aria-label="Which history"><button data-v="mine" data-k="mine" aria-pressed="${!real}">Your version</button><button data-v="real" data-k="real" aria-pressed="${real}">Real history</button></div><button data-new data-k="new">Stories</button><button data-leave data-k="leave">Close</button></div>`;
    dock.querySelector('[data-f][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
    if(act)(el.querySelector(`[data-k="${act}"]`)||dock.querySelector(`[data-k="${act}"]`)||el.querySelector('h2')).focus({preventScroll:true});map();
  }

  /* ---------- redraw ---------- */
  function redraw(i,y,from){
    if(!atlas.exists(i,y))y=P[i][4];me=i;yr=y;setAtlasYear(y);enter('free');atlas.setWorld(null);pieces=atlas.piecesAt(y);
    // where a state is recorded as part of another, the larger one is what the map shows
    first=pieces.map(r=>r.r);const root=pieces.find(r=>r.r===i)?i:pieces.find(r=>r.n===i)?.r??i;me=root;own=[...first];pat=first.map(()=>-1);undo=[];tool='take';
    if(from){const t=new Set(from.take),p=new Set(from.pull);pieces.forEach((r,n)=>{const s=P[r.n].src;if(t.has(s))own[n]=me;else if(p.has(s))pat[n]=me})}
    atlas.fitPolity(me);el.scrollTop=0;show();el.querySelector('h2').focus({preventScroll:true})}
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
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.d){if(flags[D.d]!==D.o)flip(D.d,D.o)}else if('reset'in D){flags=realFlags(story);solve();stop();real=false;k=mine.frames.length-1;show()}else if(D.un)change(+D.un,D.t)};
  dock.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if('play'in D){if(timer){stop();show()}else playFrom(k>=mine.frames.length-1?0:k)}else if(D.f){stop();k=+D.f;show()}else if(D.v){real=D.v==='real';show()}else if(D.tool){tool=D.tool;show()}
    else if('undo'in D){[own,pat]=undo.pop();keep();show()}else if('clear'in D){undo.push([own,pat]);own=[...first];pat=first.map(()=>-1);keep();show()}else if('new'in D){stop();if(mode==='story')show();start()}else if('leave'in D)leave()};
  const pick=s=>{if(mode==='free'&&s)change(s.leaf,tool)};
  const tip=h=>{const p=h.pat>=0?`Influenced by ${esc(N(h.pat))}`:'';if(mode!=='free')return`<b>${esc(N(h.idx))}</b><small>${p||now().year}</small>`;const own0=h.idx===me&&h.leaf!==me;return`<b>${esc(N(own0?h.leaf:h.idx))}</b><small>${own0&&first[pieces.findIndex(r=>r.n===h.leaf)]!==me?`Added to ${esc(N(me))}`:p||(h.idx===me?'Your empire':`Click to ${tool==='take'?'add':'influence'}`)}</small>`};
  const api={active:false,start,leave,pad,pick,tip,openStory,redraw,flip,change,stories:STORIES,get state(){return{mode,story,flags,k,real,mine,base,me,yr,own,pat,pieces,first,playing:!!timer}}};
  return api;
}
