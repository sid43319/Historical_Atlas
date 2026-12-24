// Compare: two states at true size, with facts and land area over time.
const A='#2546d3',B='#e0602a',R=6371,RAD=Math.PI/180;
const vec=([lon,lat])=>{const c=Math.cos(lat*RAD);return[c*Math.cos(lon*RAD),c*Math.sin(lon*RAD),Math.sin(lat*RAD)]};
// Area-weighted middle of a set of polygons, from the summed surface normals
function middle(polys){
  const t=[0,0,0];
  for(const pl of polys)pl.forEach((ring,k)=>{const v=ring.map(vec),s=[0,0,0],m=[0,0,0];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];s[0]+=a[1]*b[2]-a[2]*b[1];s[1]+=a[2]*b[0]-a[0]*b[2];s[2]+=a[0]*b[1]-a[1]*b[0];for(let q=0;q<3;q++)m[q]+=a[q]}
    const g=(s[0]*m[0]+s[1]*m[1]+s[2]*m[2]<0?-1:1)*(k?-1:1);for(let q=0;q<3;q++)t[q]+=g*s[q]});
  const l=Math.hypot(...t)||1;return[Math.atan2(t[1],t[0]),Math.asin(t[2]/l)];
}
/** Lambert azimuthal equal-area, in km around the state's own middle: areas stay true. */
export function trueShape(polys){
  const[l0,p0]=middle(polys),s0=Math.sin(p0),c0=Math.cos(p0);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,km2=0,d='';
  for(const pl of polys)pl.forEach((ring,k)=>{let a=0;const q=ring.map(([lon,lat])=>{const l=lon*RAD-l0,p=lat*RAD,s=Math.sin(p),c=Math.cos(p),f=R*Math.sqrt(2/Math.max(1e-6,1+s0*s+c0*c*Math.cos(l))),x=f*c*Math.sin(l),y=-f*(c0*s-s0*c*Math.cos(l));x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);return[x,y]});
    for(let i=0;i<q.length;i++){const u=q[i],v=q[(i+1)%q.length];a+=u[0]*v[1]-v[0]*u[1]}km2+=(k?-1:1)*Math.abs(a/2);d+='M'+q.map(p=>p[0].toFixed(0)+' '+p[1].toFixed(0)).join('L')+'Z'});
  return{d,x0,x1,y0,y1,km2};
}
export function initCompare({P,atlas,med,esc,fmt,span,area,sizeLike,areaAt,fixYear,profileOf,findStates,openPage}){
  const $=id=>document.getElementById(id),dlg=$('compare'),pick=[null,null];let view='over',time='date',at=null;
  const ix=n=>P.findIndex(p=>p.src===n),PAIRS=[['Roman Empire','Han Dynasty'],['Mongol Empire','British Empire'],['Ottoman Empire','Mughal Empire'],['Inca Empire','Aztec Triple Alliance'],['Achaemenid Empire','Macedonian Empire']].map(p=>p.map(ix)).filter(p=>p.every(i=>i>=0));
  const shapes=new Map(),shapeOf=i=>{if(!shapes.has(i))shapes.set(i,trueShape(atlas.shape(i,P[i][4],true)));return shapes.get(i)};
  const years=i=>P[i][2]-P[i][1]+(P[i][1]<0&&P[i][2]>0?0:1),ord=y=>y<0?y+1:y,unord=o=>o<=0?o-1:o;
  $('cmpPairs').innerHTML='<span>Try</span>'+PAIRS.map((p,n)=>`<button data-p="${n}">${p.map(i=>esc(P[i][0].replace(/ (Empire|Dynasty|Triple Alliance)$/,''))).join(' and ')}</button>`).join('');
  $('cmpPairs').onclick=e=>{const b=e.target.closest('button');if(b){pick.splice(0,2,...PAIRS[+b.dataset.p]);draw()}};
  [0,1].forEach(n=>{const q=$('cmp'+n),list=$('cmpHits'+n);let hits=[],hi=0;
    const show=()=>{list.innerHTML=hits.length?hits.map((i,k)=>`<li role="option" id="ch${n}-${k}" data-k="${k}" aria-selected="${k===hi}">${med(i)}<span>${esc(P[i][0])}<small>${esc(span(P[i][1],P[i][2]))}</small></span></li>`).join(''):'<li>No match. Try a shorter name.</li>';list.hidden=false;q.setAttribute('aria-expanded',true);q.setAttribute('aria-activedescendant',`ch${n}-${hi}`);list.children[hi]?.scrollIntoView({block:'nearest'})};
    const close=()=>{list.hidden=true;q.setAttribute('aria-expanded',false);q.value=pick[n]!=null?P[pick[n]][0]:''},choose=i=>{if(i==null)return;pick[n]=i;close();draw()};
    q.onfocus=()=>q.select();q.oninput=()=>{hi=0;hits=q.value.trim()?findStates(q.value):[];q.value.trim()?show():list.hidden=true};
    q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!list.hidden)choose(hits[hi])}else if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close()}else if(/^Arrow(Up|Down)$/.test(e.key)&&hits.length){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;show()}};
    q.onblur=()=>setTimeout(close,150);list.onpointerdown=e=>{e.preventDefault();const l=e.target.closest('[data-k]');if(l)choose(hits[+l.dataset.k])}});
  const seg=(id,cb)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const o of $(id).children)o.setAttribute('aria-pressed',o===b);cb(b.dataset.v);draw()};
  seg('cmpView',v=>view=v);seg('cmpTime',v=>{time=v;at=null});
  $('cmpSwap').onclick=()=>{pick.reverse();draw()};$('cmpShut').onclick=()=>dlg.close();
  $('cmpFacts').onclick=e=>{const b=e.target.closest('[data-i]');if(b){dlg.close();openPage(+b.dataset.i,{jump:true})}};

  function drawShapes(){
    const s=pick.map(shapeOf),box=$('cmpMap').getBoundingClientRect(),W=Math.max(200,box.width),H=Math.max(200,box.height),w=s.map(q=>q.x1-q.x0),h=s.map(q=>q.y1-q.y0);let pos,fw,fh,x0,y0;
    if(view==='over'){pos=[[0,0],[0,0]];x0=Math.min(s[0].x0,s[1].x0);y0=Math.min(s[0].y0,s[1].y0);fw=Math.max(s[0].x1,s[1].x1)-x0;fh=Math.max(s[0].y1,s[1].y1)-y0}
    else{const down=H>W,gap=Math.max(...w,...h)*.07;fw=down?Math.max(...w):w[0]+w[1]+gap;fh=down?h[0]+h[1]+gap:Math.max(...h);x0=0;y0=0;pos=down?[[(fw-w[0])/2-s[0].x0,-s[0].y0],[(fw-w[1])/2-s[1].x0,h[0]+gap-s[1].y0]]:[[-s[0].x0,(fh-h[0])/2-s[0].y0],[w[0]+gap-s[1].x0,(fh-h[1])/2-s[1].y0]]}
    const k=Math.min((W-32)/fw,(H-84)/fh),vx=x0-(W/k-fw)/2,vy=y0-((H-40)/k-fh)/2,order=s[0].km2>=s[1].km2?[0,1]:[1,0];
    const nice=[50,100,200,500,1000,2000,5000].filter(n=>n*k<=W*.3).at(-1)||20;
    $('cmpMap').innerHTML=`<svg viewBox="${vx} ${vy} ${W/k} ${H/k}" role="img" aria-label="${esc(P[pick[0]][0])} and ${esc(P[pick[1]][0])} drawn at the same scale">${order.map(n=>`<g transform="translate(${pos[n]})"><path d="${s[n].d}" fill="none" stroke="${n?B:A}" stroke-width="${3/k}"/><path d="${s[n].d}" fill="${n?B:A}" fill-opacity="${view==='over'?.5:.85}" fill-rule="evenodd"/></g>`).join('')}</svg><div class="bar" style="width:${nice*k}px">${nice.toLocaleString('en')} km</div>`;
  }
  const popOf=i=>{const p=profileOf[i]?.population;return p&&p.year>=P[i][1]&&p.year<=P[i][2]?`${p.low===p.high?(+p.low).toLocaleString('en'):`${+p.low} to ${+p.high}`} ${p.unit}<small>Estimate, around ${fmt(p.year)}</small>`:'No sourced figure'};
  const the=p=>(/(Empire|Dynasty|Caliphate|Sultanate|Republic|Union|States|Monarchy|Shogunate|Horde|Khanate|Ilkhanate|Khaganate|Commonwealth|Alliance|Confederation|Confederacy|Kingdom|Tsardom|Emirate)$|^(Kingdom|Republic|Tsardom|Empire|Emirate|Sultanate|Duchy|Khanate|House|People's Republic) /.test(p[0])?'the ':'')+p[0],cap=s=>s[0].toUpperCase()+s.slice(1);
  function story(){
    const[a,b]=pick,[x,y]=pick.map(i=>P[i]),[big,sm]=x[3]>=y[3]?[x,y]:[y,x],r=big[3]/(sm[3]||.5),f=Math.max(x[1],y[1]),t=Math.min(x[2],y[2]),[one,two]=x[1]<=y[1]?[x,y]:[y,x],wait=ord(two[1])-ord(one[2]);
    return`${r<1.05?`At their largest, ${the(x)} and ${the(y)} covered about the same amount of land.`:`At its largest, ${the(big)} covered ${r<1.95?`${Math.round((r-1)*100)}% more land than`:`${r<10?r.toFixed(1):Math.round(r).toLocaleString('en')} times as much land as`} ${the(sm)}.`} ${t>=f?`Both are on the map ${f===t?`in ${fmt(f)}`:`from ${span(f,t)}`}${x[7].includes(b)||y[7].includes(a)?', and they shared a border':''}.`:wait<=1?`${cap(the(two))} follows directly after ${the(one)} on the map.`:`${cap(the(one))} leaves the map ${wait.toLocaleString('en')} years before ${the(two)} appears.`}`;
  }
  function facts(){
    const row=(l,f)=>`<tr><th scope="row">${l}</th>${pick.map(i=>`<td>${f(i)}</td>`).join('')}</tr>`;
    $('cmpFacts').innerHTML=`<thead><tr><td></td>${pick.map((i,n)=>`<th scope="col"><i style="background:${n?B:A}"></i>${esc(P[i][0])}</th>`).join('')}</tr></thead><tbody>${row('Most land',i=>`<b>${area(P[i][3])}</b><small>${sizeLike(P[i][3])}</small>`)}${row('Reached in',i=>fmt(P[i][4]))}${row('On the map',i=>esc(span(P[i][1],P[i][2])))}${row('Lasted',i=>years(i)===1?'1 year':`${years(i).toLocaleString('en')} years`)}${row('Population',i=>popOf(i))}${row('Read more',i=>`<button data-i="${i}">Open page</button>`)}</tbody>`;
  }
  const zero=i=>time==='age'?ord(P[i][1]):0,range=()=>[Math.min(...pick.map(i=>ord(P[i][1])-zero(i))),Math.max(...pick.map(i=>ord(P[i][2])+1-zero(i)))];
  const label=o=>time==='age'?`Year ${Math.max(1,Math.floor(o)+1)}`:fmt(unord(Math.floor(o)));
  function chart(){
    const[f,t]=range(),m=Math.max(...pick.map(i=>P[i][3]))||1,X=o=>(o-f)/(t-f||1)*100,Y=a=>100-a/m*94;
    const path=i=>{const z=zero(i);let end=null,d='',fill='';for(const[p,q,a]of P[i][8]){if(!a&&P[i][3]>20)continue;const x0=X(ord(p)-z),x1=X(ord(q)+1-z);d+=(end!==null&&Math.abs(end-x0)<1e-6?'L':'M')+`${x0} ${Y(a)}L${x1} ${Y(a)}`;fill+=`M${x0} 100V${Y(a)}H${x1}V100Z`;end=x1}return[d,fill]};
    const tick=[1,2,5,10,20,25,50,100,200,250,500,1000].find(s=>(t-f)/s<=(innerWidth<700?4:8))||2000,xs=[];for(let o=Math.ceil(f/tick)*tick;o<=t;o+=tick)xs.push(o);
    const name=o=>time==='age'?(o?o.toLocaleString('en'):'Start'):fmt(o<=0?(o===0?1:o):o);
    $('cmpChart').innerHTML=`<div class="yl"><span style="top:${Y(m)}%">${area(m)}</span><span style="top:${Y(m/2)}%">${area(m/2)}</span></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[m,m/2].map(a=>`<line x1="0" x2="100" y1="${Y(a)}" y2="${Y(a)}" stroke="#d9dfeb" vector-effect="non-scaling-stroke"/>`).join('')}${pick.map((i,n)=>{const[d,q]=path(i);return`<path d="${q}" fill="${n?B:A}" opacity=".12" stroke="none"/><path d="${d}" fill="none" stroke="${n?B:A}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}).join('')}<line x1="0" x2="100" y1="100" y2="100" stroke="#151a2d" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><i id="cmpCross" hidden></i><div class="xl">${xs.map(o=>[o,X(o)]).filter(([,x])=>x>=0&&x<=100).map(([o,x])=>`<span style="left:${x}%${x<4?';translate:0':x>96?';translate:-100%':''}">${name(o)}</span>`).join('')}</div>`;
    $('cmpAge').textContent=time==='age'?'Years since each one first appears on the map':'Calendar years';
    read();
  }
  function read(){
    const[f,t]=range(),c=$('cmpCross');c.hidden=at===null;if(at!==null)c.style.left=(at-f)/(t-f||1)*100+'%';
    $('cmpRead').innerHTML=pick.map((i,n)=>{let v='';if(at!==null){const y=unord(Math.floor(at)+zero(i)),a=y>=P[i][1]&&y<=P[i][2]?areaAt(i,y):0,on=P[i][8].some(s=>s[0]<=y&&s[1]>=y&&(s[2]||P[i][3]<=20));v=on?area(a):'not mapped'}return`<span><i style="background:${n?B:A}"></i>${esc(P[i][0])}${v?` <b>${v}</b>`:''}</span>`}).join('')+(at!==null?`<span class="yr">${label(at)}</span>`:'');
  }
  const plot=$('cmpChart');plot.onpointermove=plot.onpointerdown=e=>{const r=plot.getBoundingClientRect(),[f,t]=range();at=Math.max(f,Math.min(t-1,f+(t-f)*(e.clientX-r.left)/r.width));read()};plot.onpointerleave=e=>{if(e.pointerType==='mouse'){at=null;read()}};
  plot.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const[f,t]=range(),s=Math.max(1,Math.round((t-f)/100));at=at===null?(d>0?f:t-1):Math.max(f,Math.min(t-1,at+d*s));read()};
  function draw(){
    at=null;[0,1].forEach(n=>{$('cmp'+n).value=P[pick[n]][0];$('cmpMed'+n).innerHTML=med(pick[n])});
    $('cmpStory').textContent=story();drawShapes();facts();chart();
  }
  addEventListener('resize',()=>{if(dlg.open)drawShapes()});
  return{open(i){if(i!=null){const pair=PAIRS.find(p=>p.includes(i));let j=pair?pair.find(k=>k!==i):null;if(j==null){const same=P.map((p,k)=>k).filter(k=>k!==i&&P[k][1]<=P[i][4]&&P[k][2]>=P[i][4]);j=same.sort((a,b)=>P[b][3]-P[a][3])[0]??PAIRS[0][0]}pick[0]=i;pick[1]=j}else if(pick[0]==null)pick.splice(0,2,...PAIRS[0]);dlg.showModal();dlg.scrollTop=0;draw();$('cmpTitle').focus()},set(a,b){pick[0]=a;pick[1]=b;draw()},shapeOf,pick};
}
