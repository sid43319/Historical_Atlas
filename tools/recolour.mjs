// Brings every state colour into one family: same hue as before, but a shared range of lightness and strength,
// and never too close to a neighbour. Always starts from tools/colours-v5.json, so it is safe to rerun.
import fs from 'fs';
const F='app/data/polities.json',B='tools/colours-v5.json',D=JSON.parse(fs.readFileSync(F)),P=D.polities;
if(!fs.existsSync(B))fs.writeFileSync(B,JSON.stringify(P.map(p=>[p[9],p[10]])));
const old=JSON.parse(fs.readFileSync(B)),lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,gam=v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)));
const rgb=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)));
const lab=h=>{const[r,g,b]=rgb(h),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const hex=(L,C,H)=>{const a=C*Math.cos(H),b=C*Math.sin(H),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return'#'+[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>gam(v).toString(16).padStart(2,'0')).join('')};
const lch=h=>{const[l,a,b]=lab(h);return[l,Math.hypot(a,b),Math.atan2(b,a)]},dist=(a,b)=>{const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
const Y=h=>{const[r,g,b]=rgb(h);return.2126*r+.7152*g+.0722*b},con=(a,b)=>{const x=Y(a)+.05,y=Y(b)+.05;return x>y?x/y:y/x};
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),uses={},known=i=>!!P[i][11]||uses[old[i][0]]<30;old.forEach(o=>uses[o[0]]=(uses[o[0]]||0)+1); // a colour picked for one state, not from the shared set
// well-known empires keep their own hue and stand a little stronger than the rest
const out=P.map((p,i)=>{const[l,c,h]=lch(old[i][0]);return known(i)?hex(.535+cl((l-.33)/.55,0,1)*.235,Math.min(.148,c*.78),h):null});
const PAL=[];for(const[L,C]of[[.80,.062],[.735,.074]])for(let k=0;k<14;k++)PAL.push(hex(L,C*(k%14>8&&k%14<11?.9:1),(18+k*360/14+(L<.77?12:0))*Math.PI/180));
const nb=P.map(()=>new Set());P.forEach((p,i)=>p[7].forEach(j=>{if(P[j][1]<=p[2]+1&&P[j][2]>=p[1]-1){nb[i].add(j);nb[j].add(i)}}));
// two well-known neighbours that come out alike: the smaller one gets lighter
for(let pass=0;pass<4;pass++)P.forEach((p,i)=>{if(!known(i))return;for(const j of nb[i])if(known(j)&&P[j][3]>=p[3]&&dist(out[i],out[j])<.05){const[L,c,h]=lch(out[i]);out[i]=hex(L+.045>.82?L-.12:L+.045,c*.92,h)}});
const order=P.map((_,i)=>i).filter(i=>!out[i]).sort((a,b)=>P[b][3]-P[a][3]);
for(let pass=0;pass<3;pass++)for(const i of order){const[,,h]=lch(old[i][0]);let best=null,bs=-1e9;for(const c of PAL){let near=1;for(const j of nb[i])if(out[j])near=Math.min(near,dist(c,out[j]));const g=Math.abs(Math.atan2(Math.sin(lch(c)[2]-h),Math.cos(lch(c)[2]-h))),s=Math.min(near,.1)*30-g*.55;if(s>bs){bs=s;best=c}}out[i]=best}
P.forEach((p,i)=>{p[9]=out[i];const s=old[i][1],[,c,h]=lch(out[i]),dark=hex(.3,Math.min(.07,c),h);p[10]=[s,'#fff6df',dark].find(k=>con(k,out[i])>=1.95)||dark});
fs.writeFileSync(F,JSON.stringify(D));
let close=0,pairs=0;nb.forEach((s,i)=>s.forEach(j=>{if(i<j){pairs++;if(dist(out[i],out[j])<.045)close++}}));
const Ls=out.map(c=>lab(c)[0]);console.log('states',P.length,'lightness',Math.min(...Ls).toFixed(2),'to',Math.max(...Ls).toFixed(2),'(was',Math.min(...old.map(o=>lab(o[0])[0])).toFixed(2),'to',Math.max(...old.map(o=>lab(o[0])[0])).toFixed(2)+')','neighbours too alike',close,'of',pairs,'(was',(()=>{let n=0;nb.forEach((s,i)=>s.forEach(j=>{if(i<j&&dist(old[i][0],old[j][0])<.045)n++}));return n})()+')','lowest symbol contrast',Math.min(...P.map((p,i)=>con(p[10],p[9]))).toFixed(2));
