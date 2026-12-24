// Runs the What if stories in app/stories. The format is described in tools/STORY-FORMAT.md.
// All outcomes are judgement calls made for this atlas, not predictions. No drawing code here, so every path can be tested.
import ww1 from './stories/ww1.js';
import ww2 from './stories/ww2.js';
import coldwar from './stories/coldwar.js';
import vietnam from './stories/vietnam.js';
import napoleon from './stories/napoleon.js';
import ottoman from './stories/ottoman.js';
import rome from './stories/rome.js';
import mongol from './stories/mongol.js';
import chola from './stories/chola.js';
import maratha from './stories/maratha.js';
export const STORIES={ww1,ww2,coldwar,vietnam,napoleon,ottoman,rome,mongol,chola,maratha};
/** The questions a role faces, given the answers so far, in order. */
export const steps=(s,role,G)=>STORIES[s].decisions.filter(d=>[].concat(d.role).includes(role)&&(!d.when||d.when(G)));
export const realFlags=s=>Object.fromEntries(STORIES[s].decisions.map(d=>[d.id,'real']));

/** Works out every date of a story. data is whatif-<story>.json; ix turns a state's source name into its number. */
export function run(story,data,flags,ix,role=STORIES[story].roles?.[0]?.id){
  const S=STORIES[story],F=data.frames,cells=data.cells.map(c=>({a:c[0],x:c[1],y:c[2],own:c[3],leaf:c[4]||c[3]})),real=Object.values(flags).every(v=>v==='real'),out=[];
  const ids=n=>new Set(n.map(ix)),sets=new Map(),set=n=>{const k=n.join('|');let s=sets.get(k);if(!s)sets.set(k,s=ids(n));return s};
  F.forEach((y,f)=>{
    const own=cells.map(c=>c.own[f]),pat=cells.map(()=>-1),each=(t,fn)=>cells.forEach((c,i)=>{if(t(Object.assign(c,{i})))fn(c,i)});
    const k={f,y,G:flags,
      is:(yr,...n)=>{const g=F.indexOf(yr),s=set(n);if(g<0)throw Error('no date '+yr);return c=>s.has(c.own[g])||s.has(c.leaf[g])},
      now:(...n)=>{const s=set(n);return c=>s.has(own[c.i])},
      was:(...n)=>{const s=set(n);return c=>!!f&&s.has(out[f-1].own[c.i])},
      give:(n,t)=>{const o=ix(n),hit=[];each(t,(c,i)=>hit.push(i));hit.forEach(i=>{own[i]=o;pat[i]=-1})},
      lean:(n,t)=>{const o=ix(n);each(t,(c,i)=>{if(own[i]!==o&&own[i]>=0)pat[i]=o})},
      copy:(yr,t)=>{const g=F.indexOf(yr),hit=[];each(t,(c,i)=>hit.push(i));hit.forEach(i=>{own[i]=cells[i].own[g];pat[i]=-1})},
      prev:t=>each(t,(c,i)=>{own[i]=out[f-1].own[i];pat[i]=out[f-1].pat[i]}),
      swap:(a,b)=>{const s=set(a),o=ix(b);pat.forEach((v,i)=>{if(s.has(v))pat[i]=own[i]===o?-1:o})}};
    S.build(k);S.names?.(k);out.push({year:y,own,pat});
  });
  return{frames:out,cells,real,end:S.end(flags,role)};
}
/** Land ruled and land influenced by each state on one date, in thousand km² */
export function totals(cells,fr){const m=new Map(),g=o=>{let v=m.get(o);if(!v)m.set(o,v={o,land:0,pull:0});return v};cells.forEach((c,i)=>{if(fr.own[i]>=0)g(fr.own[i]).land+=c.a;if(fr.pat[i]>=0)g(fr.pat[i]).pull+=c.a});return[...m.values()].sort((a,b)=>b.land+b.pull-a.land-a.pull)}
