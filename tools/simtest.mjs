// Plays many Sandbox games without a screen. Usage: node tools/simtest.mjs [first seed] [games] [style]
import fs from 'fs';import*as S from '../app/sim.js';
const map=JSON.parse(fs.readFileSync('app/data/sandbox-1500.json')),P=JSON.parse(fs.readFileSync('app/data/polities.json')).polities,N=i=>P[i][0];
const[from=1,games=30,style='idle']=process.argv.slice(2).map((v,i)=>i<2?+v:v),ix=n=>P.findIndex(p=>p[0]===n);
const who=['Ottoman Empire','Ming Dynasty','Kingdom of France','Kingdom of England','Inca Empire','Songhai Empire','Vijayanagara Empire','Grand Principality of Moscow','Aztec Triple Alliance','Kingdom of Portugal'].map(ix);
const tot=map.provinces.reduce((a,p)=>a+p[1],0),out={games:0,lost:0,left:[],top:[],wars:[],grow:{},tech:[],bad:[],ms:0};
const check=(g,l)=>{for(const p of g.p)if(!Number.isFinite(p.dev)||!Number.isFinite(p.un)||!g.s[p.o])return l+' province';for(const o in g.s){const s=g.s[o];for(const k of['gold','army','tech','stab'])if(!Number.isFinite(s[k])||(k!=='gold'&&s[k]<0))return l+' '+N(+o)+' '+k+' '+s[k]}for(const w of g.wars)if(!w.A.length||!w.D.length||w.A.some(a=>w.D.includes(a)))return l+' war';return''};
const t0=performance.now();
for(let n=0;n<games;n++){const me=who[(from+n)%who.length],g=S.newGame(map,me,(from+n)*7919);let wars=0;const s0=S.land(g,map,me);
  while(!g.over){const s=g.s[me];if(g.event)S.answer(g,map,S.afford(g,map,'a')?'a':'b');
    if(style==='war'){s.b=S.warsOf(g,me).length?{army:6,growth:1,learning:1,order:2}:{army:4,growth:2,learning:2,order:2};if(g.offer&&s.stab<40)S.acceptOffer(g,N);if(!S.warsOf(g,me).length&&s.stab>45){const c=S.neighbours(g,map,me).filter(x=>!S.can(g,map,me,x).declare&&S.power(g,me)>1.4*S.power(g,x));c.sort((x,y)=>S.land(g,map,y)-S.land(g,map,x));if(c.length&&g.p.filter(p=>p.o===me&&p.core!==me).length<S.provs(g,me).length*.35)S.declare(g,map,me,c[0],N)}
      if(!S.warsOf(g,me).length&&g.p.some(p=>p.o===me&&p.core!==me))s.b={army:3,growth:2,learning:1,order:4};for(const w of S.warsOf(g,me))if(w.t>3)S.tryPeace(g,w.A[0]===me?w.D[0]:w.A[0],N)}
    if(style==='casual'){for(const w of S.warsOf(g,me))if(w.t>3)S.tryPeace(g,w.A[0]===me?w.D[0]:w.A[0],N);if(!S.warsOf(g,me).length&&s.stab>45){const c=S.neighbours(g,map,me).filter(x=>!S.can(g,map,me,x).declare&&S.power(g,me)>1.4*S.power(g,x));if(c.length)S.declare(g,map,me,c[0],N)}}
    if(style==='build'){for(const x of S.neighbours(g,map,me)){if(!S.can(g,map,me,x).improve)S.improve(g,map,me,x);if(!S.can(g,map,me,x).alliance)S.ally(g,map,me,x)}s.b={army:2,growth:4,learning:2,order:2};if(g.offer)S.acceptOffer(g,N)}
    const before=g.wars.length;S.step(g,map,N);wars+=Math.max(0,g.wars.length-before);const e=check(g,'seed '+(from+n)+' turn '+g.turn);if(e){out.bad.push(e);break}if(g.s[me].gold<-.01){out.bad.push('debt');break}
    if(JSON.stringify(JSON.parse(JSON.stringify(g)))!==JSON.stringify(g)){out.bad.push('save');break}}
  const a=S.alive(g).map(o=>[o,S.land(g,map,o)]).sort((x,y)=>y[1]-x[1]);out.games++;if(g.lost)out.lost++;out.left.push(a.length);out.top.push(a[0][1]/tot);out.wars.push(wars);out.tech.push(Math.max(...S.alive(g).map(o=>g.s[o].tech)));(out.grow[N(me)]??=[]).push(+(S.land(g,map,me)/s0).toFixed(2))}
const st=a=>{a=[...a].sort((x,y)=>x-y);return[a[0],a[a.length>>1],a.at(-1)].map(v=>+v.toFixed(2)).join('/')};
console.log(style,JSON.stringify({games:out.games,lost:out.lost,'states left':st(out.left),'largest share':st(out.top),'tech':st(out.tech),bad:out.bad.slice(0,5),msPerGame:Math.round((performance.now()-t0)/games)}),'\n  land kept',JSON.stringify(out.grow));
