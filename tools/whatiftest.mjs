// Runs every combination of every What if story. Usage: node tools/whatiftest.mjs [show story id=option ...]
import fs from 'fs';import{STORIES,realFlags,run,totals}from'../app/whatif-stories.js';
const P=JSON.parse(fs.readFileSync('app/data/polities.json')).polities,ix=n=>{const i=P.findIndex(p=>p[0]===n);if(i<0)throw Error('no state '+n);return i};
const load=s=>JSON.parse(fs.readFileSync(`app/data/whatif-${s}.json`)),A=process.argv.slice(2);
if(A[0]==='show'){const G={...realFlags(A[1]),...Object.fromEntries(A.slice(2).map(v=>v.split('=')))},r=run(A[1],load(A[1]),G,ix);console.log(r.end.join(' | '));for(const f of r.frames)console.log(f.year,totals(r.cells,f).filter(t=>STORIES[A[1]].follow.map(ix).includes(t.o)||t.pull>100).slice(0,9).map(t=>`${P[t.o][0]} ${Math.round(t.land)}${t.pull?'+'+Math.round(t.pull):''}`).join(', '));process.exit()}
for(const s in STORIES){const d=load(s),D=STORIES[s].decisions;let all=[{}],bad=[],tiny=0,ends=new Set(),same=0;for(const q of D)all=all.flatMap(g=>q.o.map(o=>({...g,[q.id]:o[0]})));
  const base=run(s,d,realFlags(s),ix);base.frames.forEach((f,i)=>f.own.forEach((o,c)=>{if(o!==d.cells[c][3][i])bad.push('real changed '+f.year)}));
  for(const G of all){let r;try{r=run(s,d,G,ix)}catch(e){bad.push(JSON.stringify(G)+' '+e.message);continue}ends.add(r.end[0]);
    if(!r.end[2]||(!r.real&&!r.end[1]))bad.push('no ending '+JSON.stringify(G));
    const early=Math.min(...D.filter(q=>G[q.id]!=='real').map(q=>q.year));r.frames.forEach((f,i)=>{let diff=0;f.own.forEach((o,c)=>{if(o!==base.frames[i].own[c]||f.pat[c]!==base.frames[i].pat[c])diff+=d.cells[c][0];if(f.pat[c]===o&&o>=0)bad.push('influences itself '+f.year)});if(f.year<early&&diff>0)bad.push(`changes ${f.year} before ${early}: ${Math.round(diff)}k ${JSON.stringify(G)}`);if(i===r.frames.length-1&&!r.real&&!diff)same++})}
  // every single change must be visible somewhere
  for(const q of D)for(const o of q.o.slice(1)){const r=run(s,d,{...realFlags(s),[q.id]:o[0]},ix);let m=0;r.frames.forEach((f,i)=>f.own.forEach((v,c)=>{if(v!==base.frames[i].own[c])m+=d.cells[c][0]}));if(m<50)bad.push(`${q.id}=${o[0]} changes only ${Math.round(m)}k km2`)}
  console.log(s,'combinations',all.length,'endings',ends.size,'end map same as real',same,'problems',bad.length,[...new Set(bad)].slice(0,6))}
