// Sandbox rules. No drawing and no page access, so the whole game can be tested on its own.
// Every number here is a game estimate, not historical data.
export const TURN=5,END=1700,POINTS=10,KEYS=['army','growth','learning','order'];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rng(g){g.seed=(g.seed+0x6D2B79F5)|0;let t=Math.imul(g.seed^g.seed>>>15,1|g.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const pick=(g,a)=>a[Math.floor(rng(g)*a.length)];
const rk=(a,b)=>a<b?a+'_'+b:b+'_'+a;

/** map = {year, provinces:[[owner, km2/1000, people, lon, lat, land neighbours, sea neighbours]]} */
export function newGame(map,me,seed=Date.now()|0){
  const g={v:1,hist:[],seed,year:map.year,turn:0,me,p:map.provinces.map(q=>({o:q[0],core:q[0],dev:1,un:5,hold:0})),s:{},rel:{},truce:{},ally:{},wars:[],log:[],offer:null,event:null,seen:[],envoys:2,peak:0,over:false};
  for(const o of new Set(map.provinces.map(q=>q[0])))g.s[o]=state(g,map,o);
  for(const o in g.s){g.s[o].army=target(g,map,+o)}
  // neighbours start wary, others neutral
  for(const o in g.s)for(const n of neighbours(g,map,+o))if(+o<n)g.rel[rk(+o,n)]=Math.round(-25+rng(g)*45);
  g.peak=land(g,map,me);g.start=g.peak;g.s[me].b={army:3,growth:3,learning:1,order:2};g.s[me].gold=Math.round(income(g,map,me));g.hist=[[g.year,g.start]];return g;
}
function state(g,map,o){const am=map.provinces.some(q=>q[0]===o&&q[3]<-30);return{gold:0,army:0,tech:am?.8:1,stab:55+Math.round(rng(g)*15),b:{army:3,growth:3,learning:2,order:2},bold:.4+rng(g)*1.2}}
export const provs=(g,o)=>{const r=[];g.p.forEach((p,i)=>{if(p.o===o)r.push(i)});return r};
export const land=(g,map,o)=>g.p.reduce((a,p,i)=>a+(p.o===o?map.provinces[i][1]:0),0);
export const people=(g,map,o)=>g.p.reduce((a,p,i)=>a+(p.o===o?map.provinces[i][2]*p.dev:0),0);
export const alive=g=>{const a=new Set();for(const p of g.p)a.add(p.o);return[...a]};
export function income(g,map,o){let t=0;g.p.forEach((p,i)=>{if(p.o===o)t+=(map.provinces[i][2]+.25)*p.dev*(1-p.un/140)*(p.core===o?1:.75)});const s=g.s[o];return t*(.6+.4*s.tech)*(.7+s.stab/200)}
const target=(g,map,o)=>1+income(g,map,o)*g.s[o].b.army*.75;
export const armyGoal=target;
export function neighbours(g,map,o){const r=new Set();g.p.forEach((p,i)=>{if(p.o!==o)return;for(const k of[5,6])for(const j of map.provinces[i][k])if(g.p[j].o!==o)r.add(g.p[j].o)});return[...r]}
export const relation=(g,a,b)=>g.rel[rk(a,b)]??0;
const shift=(g,a,b,d)=>{const k=rk(a,b);g.rel[k]=clamp(Math.round((g.rel[k]??0)+d),-100,100)};
export const allied=(g,a,b)=>!!g.ally[rk(a,b)];
export const allies=(g,a)=>Object.keys(g.ally).map(k=>k.split('_').map(Number)).filter(k=>k.includes(a)).map(k=>k[0]===a?k[1]:k[0]).filter(x=>provs(g,x).length);
export const truceLeft=(g,a,b)=>Math.max(0,(g.truce[rk(a,b)]??0)-g.turn);
export const warBetween=(g,a,b)=>g.wars.find(w=>(w.A.includes(a)&&w.D.includes(b))||(w.A.includes(b)&&w.D.includes(a)));
export const warsOf=(g,a)=>g.wars.filter(w=>w.A.includes(a)||w.D.includes(a));
export function power(g,o){const s=g.s[o];return s.army*s.tech*s.tech*(.6+s.stab/125)/Math.max(1,warsOf(g,o).length)}
const say=(g,t,who=[],big=false)=>g.log.push({t,who,big});

/* ---------- diplomacy ---------- */
export const giftCost=(g,map,o)=>Math.max(1,Math.round(income(g,map,o)*.25));
export function can(g,map,a,b){
  const n=neighbours(g,map,a).includes(b),war=!!warBetween(g,a,b),al=allied(g,a,b),tr=truceLeft(g,a,b),rel=relation(g,a,b);
  return{near:n,war,
    improve:war?'You are at war.':g.envoys<1?'No envoys left this turn.':g.s[a].gold<giftCost(g,map,a)?'Not enough savings.':rel>=100?'Relations are as good as they get.':'',
    alliance:war?'You are at war.':al?'':g.envoys<1?'No envoys left this turn.':allies(g,a).length>=3?'Three alliances is the limit.':rel<40?`Needs relations of 40 (now ${rel}).`:'',
    declare:war?'Already at war.':al?'End the alliance first.':tr?`Truce for ${tr*TURN} more years.`:!n?'You share no border or short sea route.':''};
}
export function improve(g,map,a,b){if(can(g,map,a,b).improve)return false;g.s[a].gold-=giftCost(g,map,a);g.envoys--;shift(g,a,b,22);return true}
export function ally(g,map,a,b){if(can(g,map,a,b).alliance||allied(g,a,b))return false;g.envoys--;g.ally[rk(a,b)]=1;return true}
export function leave(g,a,b){delete g.ally[rk(a,b)];shift(g,a,b,-35)}
export function declare(g,map,a,b,names){
  if(warBetween(g,a,b)||allied(g,a,b)||truceLeft(g,a,b)||!neighbours(g,map,a).includes(b))return null;
  const A=[a],D=[b],free=x=>warsOf(g,x).length<2;
  for(const x of allies(g,b))if(x!==a&&!allied(g,x,a)&&!truceLeft(g,x,a)&&free(x)&&(x===g.me||rng(g)<.8))D.push(x);
  for(const x of allies(g,a))if(!D.includes(x)&&!allied(g,x,b)&&!truceLeft(g,x,b)&&free(x)&&x!==g.me&&rng(g)<.55)A.push(x);
  const w={A,D,t:0,score:0,from:g.year,had:provs(g,g.me).length,lost:0};g.wars.push(w);shift(g,a,b,-60);for(const n of neighbours(g,map,a))if(n!==b)shift(g,a,n,-8);g.s[a].stab=clamp(g.s[a].stab-4,0,100);
  say(g,`${names(a)} declares war on ${names(b)}${D.length>1?`, joined by ${D.slice(1).map(names).join(' and ')}`:''}.`,[...A,...D],true);return w;
}
/** chance that b accepts peace from a, 0..1 */
export function peaceChance(g,a,b){const w=warBetween(g,a,b);if(!w)return 0;const side=w.A.includes(b)?1:-1,win=w.score*side,s=g.s[b];return clamp(.35+w.t*.09-win*.09+(45-s.stab)/90+(power(g,a)>power(g,b)*1.3?.2:-.05),.05,.95)}
export function peace(g,w,names){g.wars=g.wars.filter(x=>x!==w);for(const a of w.A)for(const d of w.D){g.truce[rk(a,d)]=g.turn+3;shift(g,a,d,15)}say(g,`${names(w.A[0])} and ${names(w.D[0])} make peace.`,[...w.A,...w.D],true);if(g.offer&&g.offer.w===warKey(w))g.offer=null}
export const warKey=w=>w.A[0]+'>'+w.D[0]+'@'+w.from;
export function tryPeace(g,b,names){const w=warBetween(g,g.me,b);if(!w||w.asked===g.turn)return false;w.asked=g.turn;if(rng(g)<peaceChance(g,g.me,b)){peace(g,w,names);return true}return false}

/* ---------- war ---------- */
function front(g,map,side,foe){const r=[];g.p.forEach((p,i)=>{if(!foe.includes(p.o))return;let by=new Map();for(const j of map.provinces[i][5])if(side.includes(g.p[j].o))by.set(g.p[j].o,(by.get(g.p[j].o)||0)+2);for(const j of map.provinces[i][6])if(side.includes(g.p[j].o))by.set(g.p[j].o,(by.get(g.p[j].o)||0)+.7);if(by.size){const[o,k]=[...by].sort((a,b)=>b[1]-a[1])[0];
  // taking back your own land comes first
  r.push({i,o:side.includes(p.core)&&p.core!==p.o?p.core:o,k:k+(side.includes(p.core)?3:0)+rng(g)*2})}});return r.sort((a,b)=>b.k-a.k)}
function fight(g,map,w,names){
  const sum=l=>l.reduce((a,o)=>a+power(g,o),0),a=sum(w.A)*(.8+rng(g)*.4),d=sum(w.D)*1.2*(.8+rng(g)*.4),r=a/(a+d||1);w.t++;
  const won=r>.53?w.A:r<.47?w.D:null,lost=won===w.A?w.D:w.A,m=Math.abs(r-.5);let took=[];
  if(won){const f=front(g,map,won,lost),size=lost.reduce((s,o)=>s+provs(g,o).length,0),n=Math.min(f.length,Math.max(1,Math.round(Math.min(m*14,1+size*.3))));
    for(const c of f.slice(0,n)){const p=g.p[c.i];if(provs(g,p.o).length<=2&&m<.22&&p.core===p.o)continue;took.push([c.i,p.o]);p.o=c.o;p.un=p.core===c.o?20:56;p.hold=0;p.dev=Math.max(.5,p.dev*.94)}
    w.score+=(won===w.A?1:-1)*Math.max(took.length?1:0,Math.round(m*8))}
  for(const o of[...w.A,...w.D]){const s=g.s[o],mine=w.A.includes(o)?w.A:w.D;s.army*=mine===won?.9:won?.8-m*.25:.86;s.stab=clamp(s.stab-(mine===won?2:5),0,100)}
  if(took.length&&(won.includes(g.me)||lost.includes(g.me)||took.length>2))say(g,`${names(won[0])} takes ${took.length} ${took.length>1?'provinces':'province'} from ${names(took[0][1])}.`,[...won,...lost]);
  else if([...w.A,...w.D].includes(g.me))say(g,won?`${names(won[0])} wins in the field but takes no land.`:`${names(w.A[0])} and ${names(w.D[0])} fight to a standstill.`,[g.me]);
  w.lost+=took.filter(t=>t[1]===g.me).length-took.filter(t=>g.p[t[0]].o===g.me).length;
}
function bury(g,names){const live=new Set(alive(g));for(const w of[...g.wars]){for(const side of['A','D'])w[side]=w[side].filter(o=>live.has(o));if(!w.A.length||!w.D.length)g.wars=g.wars.filter(x=>x!==w)}
  for(const o in g.s)if(!live.has(+o)&&!g.s[o].dead){g.s[o].dead=g.year;say(g,`${names(+o)} loses its last land and disappears from the map.`,[+o],true);for(const k in g.ally)if(k.split('_').includes(o))delete g.ally[k]}}

/* ---------- events for the player ---------- */
export const EVENTS=[
  {id:'harvest',t:'A run of bad harvests',d:'Grain is short and prices are climbing.',a:['Open the granaries','Costs savings, keeps the peace',(g,x)=>{x.pay(0.32);x.stab(4)}],b:['Let the markets settle it','Free, but people go hungry',(g,x)=>{x.stab(-9);x.dev(-.03)}]},
  {id:'traders',t:'Foreign merchants ask for a quarter',d:'They promise customs money and new goods.',a:['Welcome them','Savings now, some grumbling',(g,x)=>{x.pay(-0.36);x.stab(-3)}],b:['Keep trade in local hands','Calmer streets, slower growth',(g,x)=>{x.stab(4)}]},
  {id:'scholars',t:'Scholars seek a patron',d:'A circle of astronomers and engineers wants a home.',a:['Fund them','Costs savings, raises know-how',(g,x)=>{x.pay(0.36);x.tech(.05)}],b:['Not now','Nothing changes',()=>{}]},
  {id:'heir',t:'A disputed succession',d:'Two branches of the ruling family both claim the throne.',a:['Buy off the loser','Costs savings',(g,x)=>{x.pay(0.44);x.stab(2)}],b:['Back the stronger claim','Hard feelings linger',(g,x)=>{x.stab(-10);x.army(1.06)}]},
  {id:'plague',t:'Sickness in the ports',d:'Ships arrive with fever aboard.',a:['Close the harbours','Trade suffers, lives are saved',(g,x)=>{x.pay(0.28);x.dev(-.01)}],b:['Keep them open','Trade goes on, and so does the fever',(g,x)=>{x.dev(-.05);x.stab(-4)}]},
  {id:'guns',t:'A gunfounder offers his craft',d:'He can cast cannon, for a price.',a:['Hire him','Costs savings, stronger army',(g,x)=>{x.pay(0.4);x.army(1.15);x.tech(.02)}],b:['Send him away','He may try a neighbour',()=>{}]},
  {id:'nobles',t:'The great families want lower taxes',d:'They hint that their loyalty has limits.',a:['Agree','Less money, steadier rule',(g,x)=>{x.pay(0.4);x.stab(8)}],b:['Refuse','They will remember it',(g,x)=>{x.stab(-7);x.pay(-0.16)}]},
  {id:'faith',t:'A new preacher draws crowds',d:'Some call it renewal, others call it trouble.',a:['Tolerate it','Know-how grows, order slips',(g,x)=>{x.stab(-4);x.tech(.03)}],b:['Forbid it','Order holds, resentment builds',(g,x)=>{x.stab(3);x.unrest(8)}]},
  {id:'canal',t:'Engineers propose a great canal',d:'It would join your farms to your cities.',a:['Dig it','Costly, but your land grows richer',(g,x)=>{x.pay(0.64);x.dev(.06)}],b:['Too expensive','Nothing changes',()=>{}]},
  {id:'veterans',t:'Unpaid veterans march on the capital',d:'They want what they were promised.',a:['Pay them','Costs savings',(g,x)=>{x.pay(0.32);x.stab(3)}],b:['Disband them','A smaller army and bitter talk',(g,x)=>{x.army(.85);x.stab(-4)}]},
];
/** savings an answer would use (negative when it earns) */
export function price(g,map,which){const e=eventNow(g);let c=0;if(e)e[which][2](g,{pay:k=>c+=k,stab(){},tech(){},army(){},dev(){},unrest(){}});return c*income(g,map,g.me)}
export const afford=(g,map,which)=>price(g,map,which)<=Math.max(0,g.s[g.me].gold);
export function answer(g,map,which){const e=EVENTS.find(e=>e.id===g.event);if(!e||!afford(g,map,which))return;const s=g.s[g.me],inc=income(g,map,g.me),mine=()=>g.p.filter(p=>p.o===g.me);
  e[which][2](g,{pay:k=>s.gold-=inc*k,stab:d=>s.stab=clamp(s.stab+d,0,100),tech:d=>s.tech+=d,army:k=>s.army*=k,dev:d=>mine().forEach(p=>p.dev=clamp(p.dev+d,.4,3)),unrest:d=>mine().forEach(p=>p.un=clamp(p.un+d,0,100))});g.event=null}
export const eventNow=g=>EVENTS.find(e=>e.id===g.event);

/* ---------- one turn ---------- */
function think(g,map,o,names){
  const s=g.s[o],war=warsOf(g,o),n=neighbours(g,map,o);s.b=war.length?{army:6,growth:1,learning:1,order:2}:s.stab<40?{army:2,growth:2,learning:1,order:5}:s.bold>1.1?{army:4,growth:2,learning:2,order:2}:{army:3,growth:3,learning:2,order:2};
  if(war.length||s.stab<38||s.army<target(g,map,o)*.6)return;
  if(rng(g)<.1){const f=n.filter(x=>x!==g.me&&!allied(g,o,x)&&relation(g,o,x)>25&&allies(g,o).length<2&&allies(g,x).length<2);if(f.length)g.ally[rk(o,pick(g,f))]=1}
  if(rng(g)<.13*s.bold){const mine=power(g,o)+allies(g,o).reduce((a,x)=>a+power(g,x)*.4,0),t=n.filter(x=>!allied(g,o,x)&&!truceLeft(g,o,x)&&relation(g,o,x)<15&&(x!==g.me||(g.turn>=4&&rng(g)<.6))).map(x=>({x,r:mine/(power(g,x)+allies(g,x).reduce((a,y)=>a+power(g,y)*.7,0)+.3)})).filter(q=>q.r>1.45).sort((a,b)=>relation(g,o,a.x)-relation(g,o,b.x));if(t.length)declare(g,map,o,t[0].x,names)}
}
export function step(g,map,names){
  if(g.over&&!g.free)return g;g.log=[];g.offer=null;const A=alive(g);
  for(const o of A)if(o!==g.me)think(g,map,o,names);
  const best=Math.max(...A.map(o=>g.s[o].tech));
  for(const o of A){const s=g.s[o],inc=income(g,map,o),b=s.b,used=KEYS.reduce((a,k)=>a+b[k],0);s.gold+=inc*(POINTS-used)/POINTS;if(o!==g.me)s.gold=Math.min(s.gold,inc*2);
    if(s.gold<0)s.stab=clamp(s.stab-6,0,100);
    const goal=target(g,map,o);s.army+=(goal-s.army)*(goal>s.army?.45:.6);
    s.tech+=.011*b.learning*(1+Math.max(0,best-s.tech)*1.5);
    const mine=provs(g,o),alien=mine.filter(i=>g.p[i].core!==o).length/mine.length,size=Math.min(4,Math.max(0,mine.length-20)*.05);
    s.stab=clamp(s.stab+(55-s.stab)*.15+b.order*2.6-5-alien*8-size,0,100);
    for(const i of mine){const p=g.p[i];p.dev=clamp(p.dev+.006*b.growth*(2.2-p.dev),.4,3);p.un=clamp(p.un+(p.core===o?-9:1.5)-b.order*1.6+(s.stab<30?7:s.stab>65?-3:0),0,100);if(p.core!==o){p.hold=p.un<35?p.hold+1:0;if(p.hold>=6){p.core=o;p.hold=0}}}}
  for(const w of[...g.wars])if(g.wars.includes(w)&&w.A.length&&w.D.length){fight(g,map,w,names);bury(g,names)}
  // revolts
  const fresh=new Map();g.p.forEach((p,i)=>{if(p.un<78||rng(g)>.22)return;if(p.core!==p.o){const from=p.o,back=p.core;p.o=back;p.un=15;if(g.s[back].dead){delete g.s[back].dead;g.s[back].army=0;g.s[back].gold=0;g.s[back].stab=60}g.s[back].army+=1.5+map.provinces[i][2]*1.2;g.truce[rk(back,from)]=Math.max(g.truce[rk(back,from)]??0,g.turn+2);const k=back+'_'+from;fresh.set(k,(fresh.get(k)||0)+1)}else{p.dev*=.93;p.un=45;g.s[p.o].army*=.95;if(p.o===g.me)say(g,'A revolt breaks out at home and does lasting damage.',[g.me])}});
  for(const[k,n]of fresh){const[a,b]=k.split('_').map(Number);say(g,`${n>1?`${n} provinces rise`:'A province rises'} against ${names(b)} and ${n>1?'return':'returns'} to ${names(a)}.`,[a,b],b===g.me)}
  bury(g,names);
  // an enemy that has taken about a third of the player's land settles for that
  for(const w of[...g.wars])if((w.A.includes(g.me)||w.D.includes(g.me))&&w.lost>=Math.max(2,Math.ceil(w.had*.3))){const foe=(w.A.includes(g.me)?w.D:w.A)[0];say(g,`${names(foe)} settles for the land it has taken.`,[g.me,foe],true);peace(g,w,names)}
  // peace
  for(const w of[...g.wars]){const a=w.A[0],d=w.D[0],mine=w.A.includes(g.me)||w.D.includes(g.me);if(w.t<2)continue;
    if(!mine){if(rng(g)<Math.max(peaceChance(g,a,d),peaceChance(g,d,a))*.55)peace(g,w,names)}
    else{const foe=w.A.includes(g.me)?d:a;if(rng(g)<peaceChance(g,g.me,foe)*.5)g.offer={w:warKey(w),from:foe}}}
  // relations drift back towards neutral
  for(const k in g.rel)g.rel[k]=Math.round(g.rel[k]*.94);for(const k in g.ally){const[a,b]=k.split('_').map(Number);shift(g,a,b,3)}
  g.turn++;g.year+=TURN;g.envoys=2;g.hist.push([g.year,land(g,map,g.me)]);
  const mineNow=provs(g,g.me).length;g.peak=Math.max(g.peak,land(g,map,g.me));
  if(!mineNow){g.over=true;g.lost=true}else if(g.year>=END&&!g.free)g.over=true;
  if(!g.over&&!g.event&&rng(g)<.42){const e=EVENTS.filter(e=>!g.seen.slice(-6).includes(e.id));const x=pick(g,e);g.event=x.id;g.seen.push(x.id)}
  // your own news first, then your neighbours'
  const nb=new Set(neighbours(g,map,g.me)),near=l=>l.who.includes(g.me)?2:l.who.some(o=>nb.has(o))?1:0;
  g.log.sort((a,b)=>near(b)-near(a)||b.big-a.big);return g;
}
export function acceptOffer(g,names){const w=g.wars.find(w=>g.offer&&warKey(w)===g.offer.w);if(w)peace(g,w,names);g.offer=null}
