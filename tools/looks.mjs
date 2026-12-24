// Signature colours: [land, symbol]. Keyed by profile id, with overrides per state name [land, symbol, symbol id].
const W='#ffffff',G='#ffd45c',K='#1a1a1f';
export const BY_PROFILE={sumer:['#d9a35a',K],akkad:['#c9853a','#3a1a10'],egypt:['#e6b93f','#174a7c'],babylon:['#2c64b0',G],assyria:['#7a2f45','#f3d9a4'],hittites:['#9a4a33',G],kush:['#b5703a','#fff1d2'],phoenicia:['#7d3c8c',W],carthage:['#8a3b86',W],'greek-city-states':['#4f9bd1',W],macedon:['#e6b13a','#8b1e1e'],ptolemaic:['#e3a93a','#3a2a75'],seleucid:['#3e8e7e',W],achaemenid:['#2f6fb0',G],parthian:['#4f7f9f',W],sasanian:['#2f7f8f',G],rome:['#b3262e',G],byzantine:['#7b2d7b',G],axum:['#3b8a5a',G],carolingian:['#3556a8',G],'holy-roman':['#ebb93c',K],'kievan-rus':['#3f78c2',G],england:['#c6283a',G],france:['#2d4fa8',G],napoleonic:['#2b3f8f',G],spain:['#e9b330','#b01f2b'],portugal:['#1f7a4d',G],dutch:['#ee7f2d','#1f2f6b'],britain:['#e58a9b','#1d2f6f'],austria:['#f0dc9c',K],'prussia-germany':['#22456b',W],'nazi-germany':['#4a4340',W],russia:['#2d6e4e',G],ussr:['#b0151a',G],sweden:['#2f74c0',G],'poland-lithuania':['#cf4f74',W],usa:['#2c4a8c',W],mali:['#d99a2b',K],songhai:['#b5652f','#fff1d2'],ethiopia:['#3e9a4f',G],bornu:['#5d7fa8',W],maya:['#2f8f7a','#fff1d2'],aztec:['#b8402f',G],inca:['#e0a92f','#8b1e1e'],olmec:['#5f7f4a','#fff1d2'],haudenosaunee:['#5a3f8f',W],rashidun:['#3a3f4a',W],umayyad:['#4d9a6a',W],abbasid:['#2e3238',G],fatimid:['#2f8a4e',W],ayyubid:['#e2b93d','#8e1f2a'],mamluk:['#e8cf6a','#8e1f2a'],cordoba:['#3f8f63',W],'almoravid-almohad':['#8e3b36','#fff1d2'],seljuk:['#3c86a8',W],ottoman:['#c02a35',W],safavid:['#3f78b8',G],timurid:['#356fae',W],delhi:['#4c8c4a',G],mughal:['#2f7d4f',G],indus:['#c58a4a',K],maurya:['#e08a2e','#24365f'],gupta:['#b83b3b',G],kushan:['#c9a23a',K],chola:['#b5303a',G],vijayanagara:['#d9772f',K],maratha:['#f0832b','#5a1a12'],sikh:['#2b4f9a',G],shang:['#4f8a80','#fff1d2'],zhou:['#6fae8f',K],qin:['#33363d','#e0ba72'],han:['#b02a30',G],tang:['#e0a83a','#7a1f1a'],song:['#4a8fa8',W],yuan:['#3c6fb5',W],ming:['#c23a32',G],qing:['#f2c53d','#1f4e9c'],xiongnu:['#7d6237',G],huns:['#7c5a3c','#fff1d2'],gokturk:['#3d9bb8',K],uyghur:['#7a5aa8',W],tibet:['#8b2f4f',G],khazaria:['#4f7fc0',W],mongol:['#2f66c4',W],'golden-horde':['#e3b23f','#5a2a1f'],ilkhanate:['#3a9a8f',K],khwarezm:['#8f4f9f',W],khmer:['#b04a3a','#fff1d2'],srivijaya:['#d08f3a',K],majapahit:['#b5323a',W],ayutthaya:['#a33f5f',G],goguryeo:['#5b4a9a',G],joseon:['#5aa0c8','#14305c'],tokugawa:['#5b4a8f',W],japan:['#e46a5e','#fff6e0']};
const CK=['#4468cc',W,'cockade'],GE=['#f0c93c',K,'prussia-germany'],BR=['#23874a',G,'brazil'],CR=(c,s=W)=>[c,s,'ottoman'],IT=['#4f9a6a',W,'star'],MX=['#2f7d4f',W,'aztec'],EG=['#c8363d',G,'ayyubid'],CN=['#cf2222',G,'china'],ROC=['#2a4fa3',W,'whitesun'],SUN=['#3f8fcf',G,'sun'];
export const BY_NAME={
 'German Empire':['#43474d',W,'prussia-germany'],'German Africa':['#43474d',W,'prussia-germany'],'North German Confederation':['#43474d',W,'prussia-germany'],
 'French Third Republic':CK,'French Fourth Republic':CK,'French Fifth Republic':CK,'French Africa':CK,'French Second Republic':CK,
 'Russian Federation':['#3b6fb6',G,'russia'],'Canada':['#d8383c',W,'maple'],"People's Republic of China":CN,'Republic of China':ROC,'Kuomintang':ROC,'Communist Party of China':['#cf2222',G,'ussr'],
 'Brazilian Republic':BR,'Unitary State of Brazil':BR,'Federated Republic of Brazil':BR,'Republic of Brazil':BR,'Empire of Brazil':['#23874a',G,'portugal'],
 'Commonwealth of Australia':['#2f4b9b',W,'southern'],'Republic of India':['#ee9238','#1f2f7f','maurya'],'Argentine Republic':SUN,'Kazakhstan':['#35b0c0',G,'sun'],
 'Mexico':MX,'Federated Republic of Mexico':MX,'Centralist Republic of Mexico':MX,'Second Federal Republic of Mexico':MX,'First Mexican Empire':MX,
 'Kingdom of Egypt':CR('#2f8a4e'),'Khedivate of Egypt':CR('#c8363d'),'Republic of Egypt':EG,'Arab Republic of Egypt':EG,
 'Republic of Turkey':CR('#d4313b'),'Islamic Republic of Pakistan':CR('#1f6b45'),"People's Democratic Republic of Algeria":CR('#6fae4f','#b01f2b'),'Kingdom of Libya':CR('#33363d'),'State of Libya':CR('#33363d'),
 'Democratic Republic of the Congo':['#3f8fe0',G,'star'],'Kingdom of Italy':IT,'Italian Africa':IT,'Republic of Italy':IT,
 'Denmark':['#c0304c',W,'dannebrog'],'Denmark-Norway':['#c0304c',W,'dannebrog'],'Kingdom of Denmark':['#c0304c',W,'dannebrog'],'Kingdom of Sweden':['#2f74c0',G,'sweden'],
 'Federal Republic of Germany':GE,'Federated Republic of Germany':GE,'Republic of Vietnam':['#e8c33f','#b01f2b','star'],'Democratic Republic of Vietnam':['#c92a2a',G,'star'],'Socialist Republic of Vietnam':['#c92a2a',G,'star'],
};
const PALE=['#e9775f','#f2b0b4','#6fa5e3','#f3c065','#74c096','#9196de','#66bed3','#b492da','#4bab99','#f2a564','#c9a581','#9aabc2','#b3cd68','#f6dda0','#63b0bc','#d98aac','#cf8d73','#c7bbee','#e2cd5d','#9bd4c0','#f5b9a0','#b6b47a','#9bbcee','#cfdf95'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lab=h=>{let[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]};
export const dE=(a,b)=>{const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
const shade=(h,t)=>hex(rgb(h).map(v=>t>0?v+(255-v)*t:v*(1+t)));
export const contrast=(a,b)=>{const L=h=>{const c=rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]},x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/** names, peak areas, neighbour maps, profile id by name -> [[land, symbol, symbol id]] */
export function looks(names,peak,nb,prof){
  const out=names.map(n=>{const p=prof.get(n),b=BY_NAME[n];return b?[...b]:p&&BY_PROFILE[p]?[...BY_PROFILE[p],p==='nazi-germany'?'':p]:null});
  const order=names.map((_,k)=>k).sort((a,b)=>(!!out[b]-!!out[a])||peak[b]-peak[a]),done=new Set(),MIN=15;
  const near=(k,c)=>{let m=99;for(const j of nb[k].keys())if(done.has(j))m=Math.min(m,dE(c,out[j][0]));return m};
  for(const k of order){
    if(out[k]){const base=out[k][0];let best=base,bs=near(k,base);if(bs<MIN)for(const t of[.14,-.14,.26,-.26,.38,-.38]){const c=shade(base,t),s=near(k,c);if(s>bs+2){best=c;bs=s}if(bs>=MIN)break}
      out[k][0]=best;if(contrast(best,out[k][1])<1.9)out[k][1]=contrast(best,W)>contrast(best,K)?W:K}
    else{let h=0;for(const ch of names[k])h=(h*31+ch.charCodeAt(0))>>>0;let best='',bs=-1;for(let q=0;q<PALE.length;q++){const c=PALE[(q+h)%PALE.length],s=Math.min(30,near(k,c));if(s>bs+1){best=c;bs=s}}out[k]=[best,K,'']}
    done.add(k)}
  const bad=[];nb.forEach((m,k)=>{for(const[j,w]of m)if(j>k){const d=dE(out[k][0],out[j][0]);if(d<11)bad.push([names[k],names[j],w,Math.round(d)])}});
  return{out,bad};
}
