// Sandbox: play one state from 1500. The rules live in sim.js, this file only shows them.
import * as S from './sim.js';
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>';
const PICKS=[['Ottoman Empire','A rising power between Europe and Asia','Good first game'],['Ming Dynasty','The most people of all, and a restless northern border','Good first game'],['Kingdom of France','Rich and central, with rivals on every side','Medium'],['Vijayanagara Empire','A wealthy southern kingdom facing the sultanates','Medium'],['Aztec Triple Alliance','Strong at home, with rivals close by','Medium'],['Songhai Empire','Master of the Niger, with room to grow','Medium'],['Grand Principality of Moscow','Huge, cold and thinly peopled','Hard'],['Kingdom of England','Two provinces and a great deal of sea','Hard']];
const SPEND=[['army','Army','A bigger force to attack and defend'],['growth','Growth','Makes your provinces richer over time'],['learning','Learning','Better know-how lifts income and armies'],['order','Order','Keeps people content and calms new land']];
const MINE='#2546d3',REAL='#e0602a';
export function initSandbox({P,atlas,med,emblem,esc,area,areaAt,family,store,col,onEnter,onLeave}){
  const $=id=>document.getElementById(id),el=$('sand'),dock=$('sandDock'),N=i=>P[i][0],phone=()=>innerWidth<=820,n1=v=>v>=100?Math.round(v).toLocaleString('en'):(Math.round(v*10)/10).toString();
  let map=null,recs=null,g=null,view=null,real=false,note='';
  const load=async()=>{if(!map)[map,recs]=await Promise.all([fetch('data/sandbox-1500.json').then(r=>{if(!r.ok)throw Error('sandbox data');return r.json()}),atlas.loadWorld('sandbox-1500.bin')])};
  const save=()=>store.set('sandbox',JSON.stringify(g)),saved=()=>{try{const s=JSON.parse(store.get('sandbox')||'null');return s?.v===1&&s.p.length===map.provinces.length?s:null}catch{return null}};
  const realArea=y=>Math.max(0,...family(g.me).map(i=>areaAt(i,y)));
  const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

  /* ---------- start ---------- */
  async function start(){
    const d=$('sandStart');d.innerHTML='<p>Setting up the world of 1500</p>';if(!d.open)d.showModal();
    try{await load()}catch(e){console.error(e);d.innerHTML='<p>The Sandbox could not load. Reload the page to try again.</p><form method="dialog"><button>Close</button></form>';return}
    const s=saved(),ix=n=>P.findIndex(p=>p.src===n),all=[...new Set(map.provinces.map(p=>p[0]))].sort((a,b)=>N(a).localeCompare(N(b)));
    d.innerHTML=`<div class="ch"><h2 id="sandTitle" tabindex="-1">Sandbox</h2><button class="x" data-close aria-label="Close">${X}</button></div>
    <p class="lead">Take charge of one state in 1500 and steer it to 1700. Spend, trade, make friends or go to war, then see how your world differs from the real one.</p>
    ${s&&!s.lost?`<div class="resume" style="--c:${col(s.me)}">${med(s.me)}<p><b>${esc(N(s.me))}, ${s.year}</b><br>Starting a new game replaces this one.</p><button data-resume>Continue</button></div>`:''}
    <h3>Choose a state</h3><div class="cards">${PICKS.map(([n,t,h])=>{const i=ix(n);return i<0?'':`<button data-i="${i}">${med(i)}<span><b>${esc(N(i))}</b>${esc(t)}<small>${h}</small></span></button>`}).join('')}</div>
    <div class="any"><label for="sandAny">Or any of the ${all.length} states</label><select id="sandAny">${all.map(i=>`<option value="${i}">${esc(N(i))}</option>`).join('')}</select><button data-any>Start</button></div>
    <p class="src">The 1500 borders come from Cliopatria. Provinces, armies, money and everything that happens next are made up for the game.</p>`;
    d.querySelector('h2').focus();
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('close'in b.dataset)d.close();else if('resume'in b.dataset){d.close();enter(s)}else if('any'in b.dataset){d.close();enter(S.newGame(map,+$('sandAny').value))}else if(b.dataset.i){d.close();enter(S.newGame(map,+b.dataset.i))}};
  }
  function enter(game){onEnter();g=game;view=null;real=false;note='';api.active=true;document.body.classList.add('sandy');el.hidden=dock.hidden=false;atlas.setEvents([]);pad();show();atlas.fitPolity(g.me);save()}
  function leave(){save();api.active=false;document.body.classList.remove('sandy');el.hidden=dock.hidden=true;atlas.select(null);atlas.setWorld(null);onLeave()}
  const pad=()=>atlas.setPadding(phone()?{top:70,left:8,right:8,bottom:innerHeight*.5+100}:{top:76,left:16,right:472,bottom:130});
  function draw(){if(real){atlas.setWorld(null);atlas.setYear(g.year)}else atlas.setWorld(recs,g.p.map(p=>p.o))}

  /* ---------- wording ---------- */
  const strength=(a,b)=>{const r=S.power(g,a)/(S.power(g,b)||.1);return r>2?'Much weaker than you':r>1.25?'Weaker than you':r>.8?'About as strong as you':r>.5?'Stronger than you':'Much stronger than you'};
  const mood=r=>r>=60?'Warm':r>=20?'Friendly':r>-20?'Neutral':r>-55?'Cold':'Hostile';
  const status=o=>S.warBetween(g,g.me,o)?'At war':S.allied(g,g.me,o)?'Ally':S.truceLeft(g,g.me,o)?'Truce':mood(S.relation(g,g.me,o));
  const score=w=>{const s=w.score*(w.A.includes(g.me)?1:-1);return s>=6?'You are winning clearly':s>=2?'You are ahead':s>-2?'Evenly matched':s>-6?'You are losing ground':'You are losing badly'};
  const chance=o=>{const c=S.peaceChance(g,g.me,o);return c>.7?'They would probably accept peace':c>.4?'They might accept peace':'They are unlikely to accept peace'};
  const tip=i=>{if(real||!g.s[i])return`<b>${esc(N(i))}</b><small>In the real ${g.year}</small>`;return`<b>${esc(N(i))}</b><small>${i===g.me?'You':`${status(i)}. ${strength(g.me,i)}`}</small>`};

  /* ---------- chart: your land against the real record ---------- */
  function chart(){
    const h=g.hist,y1=Math.max(S.END,g.year),R=[];for(let y=1500;y<=g.year;y+=S.TURN)R.push([y,realArea(y)]);
    const m=Math.max(...h.map(p=>p[1]),...R.map(p=>p[1]),1)*1.08,x=y=>(y-1500)/(y1-1500)*100,yy=a=>100-a/m*100,path=l=>l.map((p,i)=>`${i?'L':'M'}${x(p[0])} ${yy(p[1])}`).join('');
    return`<div class="duel"><div class="lg"><span><i style="background:${MINE}"></i>Your world <b data-a></b></span><span><i style="background:${REAL}"></i>Real history <b data-b></b></span><span class="yr" data-y></span></div>
    <div class="pl" tabindex="0" role="group" aria-label="Your land compared with real history. Use the left and right arrow keys to read values."><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path(R)}" stroke="${REAL}" vector-effect="non-scaling-stroke"/><path d="${path(h)}" stroke="${MINE}" vector-effect="non-scaling-stroke"/></svg><i class="cur"></i></div><div class="xs"><span>1500</span><span>${y1}</span></div></div>`}
  function wireChart(root){const pl=root.querySelector('.pl');if(!pl)return;const y1=Math.max(S.END,g.year);let k=g.hist.length-1;
    const put=i=>{k=Math.max(0,Math.min(g.hist.length-1,i));const[y,a]=g.hist[k];root.querySelector('[data-a]').textContent=a?area(a):'none';const r=realArea(y);root.querySelector('[data-b]').textContent=r?area(r):'not on the map';root.querySelector('[data-y]').textContent=y;pl.querySelector('.cur').style.left=(y-1500)/(y1-1500)*100+'%'};
    pl.onpointermove=e=>{const b=pl.getBoundingClientRect();put(Math.round((e.clientX-b.left)/b.width*(y1-1500)/S.TURN))};pl.onpointerleave=()=>put(1e9);pl.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();put(k+d)}};put(1e9)}

  /* ---------- panel ---------- */
  function top(i,sub,back){return`<div class="top" style="--c:${col(i)};--s:${P[i][10]}">${back?`<button data-back aria-label="Back to your state">${BACK}</button>`:''}<span class="em">${emblem(i)}</span><div><h2 tabindex="-1">${esc(N(i))}</h2><p>${sub}</p></div></div>`}
  function home(){
    const me=g.me,s=g.s[me],ord=S.alive(g).map(o=>[o,S.land(g,map,o)]).sort((a,b)=>b[1]-a[1]),rank=ord.findIndex(o=>o[0]===me)+1,ev=S.eventNow(g),wars=S.warsOf(g,me),used=S.KEYS.reduce((a,k)=>a+s.b[k],0),left=S.POINTS-used,inc=S.income(g,map,me);
    const nb=S.neighbours(g,map,me).filter(o=>!S.warBetween(g,me,o)).sort((a,b)=>S.power(g,b)-S.power(g,a)),un=g.p.filter(p=>p.o===me&&p.un>=60).length;
    if(!ord.some(o=>o[0]===me))return top(me,`Gone from the map in ${g.year}`)+`<div class="in"><section><p class="lead">Your state has lost its last province.</p><div class="acts"><button data-new>New game</button></div></section></div>`;
    return top(me,`${plural(S.provs(g,me).length,'province')}. Number ${rank} of ${ord.length} by land`)+`<div class="in">
    ${note?`<p class="note" role="status">${esc(note)}</p>`:''}
    ${ev?`<section class="ask"><h3>${esc(ev.t)}</h3><p>${esc(ev.d)}</p><div class="two">${['a','b'].map(k=>{const c=S.price(g,map,k),ok=S.afford(g,map,k);return`<button data-ev="${k}" ${ok?'':'disabled'}><b>${esc(ev[k][0])}</b><small>${esc(ev[k][1])}${c>0?`. ${ok?'Price':'Too expensive at'} ${n1(c)}`:c<0?`. Earns ${n1(-c)}`:''}</small></button>`}).join('')}</div></section>`:''}
    ${g.offer?`<section class="ask"><h3>${esc(N(g.offer.from))} offers peace</h3><p>Everyone keeps the land they hold now, and a truce follows.</p><div class="acts"><button data-yes>Accept</button><button data-no>Refuse</button></div></section>`:''}
    ${wars.map(w=>{const mineA=w.A.includes(me),foes=mineA?w.D:w.A,pals=(mineA?w.A:w.D).filter(o=>o!==me);return`<section><h3>War with ${esc(foes.map(N).join(' and '))}</h3><p>${score(w)}. ${chance(foes[0])}.${pals.length?` ${esc(pals.map(N).join(' and '))} fights beside you.`:''}</p><div class="acts"><button data-peace="${foes[0]}" ${w.asked===g.turn||w.t<1?'disabled':''}>${w.asked===g.turn?'Peace offer refused':'Offer peace'}</button><button data-i="${foes[0]}">About them</button></div>${w.t<1?'<p class="src">Peace talks can start after the first five years of fighting.</p>':''}</section>`}).join('')}
    ${g.log.length?`<section><h3>The last five years</h3><ul class="news">${g.log.slice(0,6).map(l=>`<li${l.who.includes(me)?' class="me"':''}>${esc(l.t)}</li>`).join('')}</ul></section>`:''}
    <section><h3>Spending</h3><p class="src">${left?`${plural(left,'point')} unspent. That share of income goes to savings.`:'Every point is spent, so nothing goes to savings.'}</p>${SPEND.map(([k,t,d])=>`<div class="sp"><div><b>${t}</b><small>${d}</small></div><button data-dn="${k}" aria-label="Less ${t.toLowerCase()}" ${s.b[k]?'':'disabled'}>&minus;</button><output aria-label="${t} points">${s.b[k]}</output><button data-up="${k}" aria-label="More ${t.toLowerCase()}" ${left?'':'disabled'}>+</button></div>`).join('')}
    ${un?`<p class="warn">${plural(un,'province')} close to revolt. More order would help.</p>`:''}${s.gold<0?'<p class="warn">You are in debt, which costs stability every turn.</p>':''}${s.stab<35?'<p class="warn">Stability is low, so unrest is growing.</p>':''}</section>
    <section><h3>Neighbours</h3>${nb.length?`<ul class="nb">${nb.slice(0,12).map(o=>`<li><button data-i="${o}">${med(o)}<span><b>${esc(N(o))}</b><small>${strength(me,o)}</small></span><em>${status(o)}</em></button></li>`).join('')}</ul>`:'<p>No other state is within reach by land or a short sea crossing.</p>'}</section>
    <section><h3>Land against real history</h3>${chart()}<p class="src">Real figures are from Cliopatria.</p></section></div>`}
  function other(o){
    const me=g.me,c=S.can(g,map,me,o),al=S.allied(g,me,o),w=S.warBetween(g,me,o),friends=S.allies(g,o).filter(x=>x!==me),rel=S.relation(g,me,o),cost=S.giftCost(g,map,me);
    if(!S.provs(g,o).length)return home();
    const act=(k,t,why,sub)=>`<div class="act"><button data-act="${k}" ${why?'disabled':''}>${t}</button><small>${esc(why||sub)}</small></div>`;
    return top(o,`${plural(S.provs(g,o).length,'province')}, ${area(S.land(g,map,o))}`,true)+`<div class="in">${note?`<p class="note" role="status">${esc(note)}</p>`:''}
    <section><div class="facts"><div><small>Strength</small><b>${strength(me,o)}</b></div><div><small>Relations</small><b>${status(o)}</b><small>${rel>0?'+':''}${rel} on a scale of -100 to 100</small></div></div>${friends.length?`<p class="src">Allied with ${esc(friends.map(N).join(' and '))}, who may join if you attack.</p>`:''}${S.warsOf(g,o).filter(x=>x!==w).length?'<p class="src">Already fighting another war.</p>':''}</section>
    <section><h3>What will you do?</h3>${w?act('peace',w.asked===g.turn?'Peace offer refused':'Offer peace',w.asked===g.turn?'Try again next turn.':w.t<1?'Talks can start after the first five years of fighting.':'',chance(o)):
    act('gift','Send an envoy',c.improve,`Costs ${n1(cost)} from savings, improves relations. ${plural(g.envoys,'envoy')} left this turn.`)+(al?act('leave','End the alliance','','They will take it badly.'):act('ally','Offer an alliance',c.alliance,'Allies often join when either of you is attacked.'))+act('war','Declare war',c.declare,'Costs a little stability and worries your neighbours.')}</section></div>`}
  function show(focus){
    const y=el.scrollTop;el.innerHTML=view!=null?other(view):home();if(view!=null&&!S.provs(g,view).length)view=null;wireChart(el);if(focus==='top'){el.scrollTop=0;el.querySelector('h2')?.focus({preventScroll:true})}else el.scrollTop=y;
    const s=g.s[g.me],inc=S.income(g,map,g.me),alive=S.provs(g,g.me).length>0,goal=S.armyGoal(g,map,g.me),st=(k,v,t)=>`<div title="${t}"><small>${k}</small><b>${v}</b></div>`;
    dock.innerHTML=`<div class="yr"><small>Year</small><b>${g.year}</b></div><div class="stats">${st('Savings',n1(s.gold),'Money put aside')+st('Income',n1(inc),'Earned every five years')+st('Army',n1(s.army),`Moving towards ${n1(goal)} at current spending`)+st('Stability',Math.round(s.stab)+'%','How settled your state is')+st('Know-how',s.tech.toFixed(2),'1.00 is the European and Asian level in 1500, for this game')}</div>
    <div class="go"><button data-real aria-pressed="${real}">Real map</button><button data-new>New game</button><button data-leave>Leave</button><button data-next ${alive?'':'disabled'}>Next 5 years</button></div>`;
    draw();atlas.select(real?null:view);
  }
  function next(){
    if(g.over&&!g.free)return end();if(S.eventNow(g)){view=null;note='Choose what to do about this first.';show('top');return}
    note='';real=false;view=null;S.step(g,map,N);save();show('top');if(g.over)end();
  }
  function end(){
    const d=$('sandEnd'),a=S.land(g,map,g.me),r=realArea(g.year),s0=g.start,ord=S.alive(g).map(o=>[o,S.land(g,map,o)]).sort((x,y)=>y[1]-x[1]);
    const gone=[...new Set(map.provinces.map(p=>p[0]))].length-ord.length;
    d.innerHTML=`<div class="ch"><h2 id="sandEndTitle" tabindex="-1">${g.lost?'Your state has fallen':`Your world in ${g.year}`}</h2><button class="x" data-close aria-label="Close">${X}</button></div>
    <p class="lead">${g.lost?`${esc(N(g.me))} lost its last province around ${g.year}.`:`${esc(N(g.me))} holds ${area(a)}, ${a>s0*1.05?`${(a/s0).toFixed(1)} times its size in 1500`:a<s0*.95?'less than it had in 1500':'about what it had in 1500'}.`} ${r?`In real history it held ${area(r)} in ${g.year}.`:`In real history it was no longer on this map in ${g.year}.`}</p>
    ${chart()}<h3>The largest states in your world</h3><ol class="big">${ord.slice(0,5).map(([o,k])=>`<li>${med(o)}<span>${esc(N(o))}${o===g.me?' (you)':''}</span><b>${area(k)}</b></li>`).join('')}</ol><p class="src">${gone>0?`${plural(gone,'state')} from 1500 ${gone===1?'is':'are'} gone. `:''}Your world is a game result, not a forecast. Real figures are from Cliopatria.</p>
    <div class="acts">${g.lost?'':'<button data-on>Keep playing</button>'}<button data-new>New game</button><button data-leave>Back to the atlas</button></div>`;
    wireChart(d);if(!d.open)d.showModal();d.querySelector('h2').focus();
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;d.close();if('on'in b.dataset){g.free=true;g.over=false;save();show()}else if('new'in b.dataset)start();else if('leave'in b.dataset)leave()};
  }
  el.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,s=g.s[g.me];note='';let same=null;
    if('back'in D){view=null;return show('top')}
    if(D.i){view=+D.i;real=false;show('top');atlas.fitPolity(view);return}
    if('new'in D)return start();
    if(D.up){s.b[D.up]++;same=`[data-up="${D.up}"]`}else if(D.dn){s.b[D.dn]--;same=`[data-dn="${D.dn}"]`}
    else if(D.ev){const x=S.eventNow(g);S.answer(g,map,D.ev);note=`${x[D.ev][0]}. ${x[D.ev][1]}.`}
    else if('yes'in D){S.acceptOffer(g,N);note='Peace is agreed. A truce holds for 15 years.'}else if('no'in D){g.offer=null;note='You refuse, and the war goes on.'}
    else if(D.peace||D.act==='peace')note=S.tryPeace(g,+(D.peace??view),N)?'Peace is agreed. A truce holds for 15 years.':'They refuse. You can ask again next turn.';
    else if(D.act==='gift')note=S.improve(g,map,g.me,view)?`Relations with ${N(view)} improve.`:'';
    else if(D.act==='ally')note=S.ally(g,map,g.me,view)?`${N(view)} is now your ally.`:'';
    else if(D.act==='leave'){S.leave(g,g.me,view);note='The alliance is over.'}
    else if(D.act==='war'){const w=S.declare(g,map,g.me,view,N);note=w?`You are at war with ${w.D.map(N).join(' and ')}. Fighting starts when you move on.`:''}
    save();show();const f=(same&&el.querySelector(same+':not([disabled])'))||(same&&el.querySelector(same)?.parentNode.querySelector('button:not([disabled])'))||el.querySelector('h2');f?.focus({preventScroll:true});if(note)el.scrollTop=0};
  dock.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('next'in b.dataset){next();dock.querySelector('[data-next]')?.focus({preventScroll:true})}else if('leave'in b.dataset)leave();else if('new'in b.dataset)start();else if('real'in b.dataset){real=!real;view=null;show();dock.querySelector('[data-real]').focus()}};
  for(const d of[$('sandStart'),$('sandEnd')])d.addEventListener('click',e=>{if(e.target===d)d.close()});
  const pick=i=>{if(real)return;note='';view=i==null||i===g.me?null:i;show('top')};
  const api={active:false,start,leave,pad,pick,tip,next,end,load,play(i,seed){return load().then(()=>enter(S.newGame(map,i,seed)))},get game(){return g},get map(){return map},rules:S};
  return api;
}
