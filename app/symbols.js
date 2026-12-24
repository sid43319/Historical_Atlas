// Simplified national symbols for modern states that have no written profile. viewBox 0 0 100 100.
const star=(x,y,r,n=5,k=.382,t=0)=>'M'+Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n+t,q=i%2?r*k:r;return`${(x+q*Math.sin(a)).toFixed(1)} ${(y-q*Math.cos(a)).toFixed(1)}`}).join('L')+'Z';
const half=[[0,6],[9,23],[19,18],[14.5,43],[27,30.5],[30,38],[44,35.5],[39.5,50],[45.5,54],[25,71],[27.5,78],[3,75],[4,95]];
const leaf='M'+[...half.map(([x,y])=>[50+x,y]),...half.slice(1).reverse().map(([x,y])=>[50-x,y])].map(p=>p.join(' ')).join('L')+'Z';
const rays=(n,a,b,w)=>Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,q=(r,o)=>`${(50+r*Math.sin(t)+o*Math.cos(t)).toFixed(1)} ${(50-r*Math.cos(t)+o*Math.sin(t)).toFixed(1)}`;return`M${q(a,-w)}L${q(b,0)}L${q(a,w)}Z`}).join('');
const at=(cx,cy,r,big,x,y)=>star(x,y,r,5,.382,Math.atan2(big[0]-x,-(big[1]-y)));
export const SYMBOLS={
  maple:`<path d="${leaf}"/>`,
  china:`<path d="${star(38,54,33)}${[[72,22],[86,38],[86,59],[72,75]].map(([x,y])=>at(0,0,9.5,[38,54],x,y)).join('')}"/>`,
  star:`<path d="${star(50,54,46)}"/>`,
  whitesun:`<circle cx="50" cy="50" r="22"/><path d="${rays(12,27,46,6.4)}"/>`,
  sun:`<circle cx="50" cy="50" r="21"/><path d="${rays(16,25,46,3.6)}"/>`,
  southern:`<path d="${star(26,62,20,7,.5)}${star(74,88,9,7,.45)}${star(56,48,9,7,.45)}${star(74,16,9,7,.45)}${star(91,40,9,7,.45)}${star(81,57,5)}"/>`,
  dannebrog:`<path d="M30 8H46V40H96V56H46V92H30V56H4V40H30Z"/>`,
  brazil:`<path d="M50 14L97 50L50 86L3 50Z"/><circle cx="50" cy="50" r="21" fill="#23408f"/><path d="M30.5 43Q52 40 69.6 57.6" fill="none" stroke="#fff" stroke-width="5"/>`,
  cockade:`<circle cx="50" cy="50" r="46" fill="#fff"/><circle cx="50" cy="50" r="42" fill="#d6303f"/><circle cx="50" cy="50" r="29" fill="#fff"/><circle cx="50" cy="50" r="15.5" fill="#1f3a93"/>`,
};
