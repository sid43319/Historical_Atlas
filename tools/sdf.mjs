import fs from 'fs';import {PNG} from 'pngjs';
const W=8192,H=4096,m=new Uint8Array(W*H);
function fill(file,val){for(const f of JSON.parse(fs.readFileSync(file)).features){if(!f.geometry||(val==0&&f.properties.scalerank>3))continue;const P=f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 for(const p of P){const rows=new Map();for(const r of p)for(let i=0;i<r.length-1;i++){let [x0,y0]=r[i],[x1,y1]=r[i+1];x0=(x0+180)/360*W;x1=(x1+180)/360*W;y0=(90-y0)/180*H;y1=(90-y1)/180*H;if(y0>y1)[x0,y0,x1,y1]=[x1,y1,x0,y0];
  for(let y=Math.max(0,Math.ceil(y0-.5));y+.5<y1&&y<H;y++){let a=rows.get(y);if(!a)rows.set(y,a=[]);a.push(x0+(y+.5-y0)/(y1-y0)*(x1-x0))}}
  for(const [y,a] of rows){a.sort((p,q)=>p-q);for(let i=0;i+1<a.length;i+=2)for(let x=Math.max(0,Math.ceil(a[i]-.5));x+.5<a[i+1]&&x<W;x++)m[y*W+x]=val}}}}
fill('raw/ne/ne_50m_land.geojson',1);fill('raw/ne/ne_50m_lakes.geojson',0);
const INF=1e9;
function edt(on){const g=new Float32Array(W*H);for(let i=0;i<g.length;i++)g[i]=m[i]==on?0:INF;
 const N=Math.max(W,H),f=new Float64Array(N),v=new Int32Array(N),z=new Float64Array(N+1);
 const one=(o,s,n)=>{for(let i=0;i<n;i++)f[i]=g[o+i*s];let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s2;do{const r=v[k];s2=(f[q]+q*q-f[r]-r*r)/(2*q-2*r)}while(s2<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s2;z[k+1]=INF}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const r=v[k];g[o+q*s]=Math.min(INF,(q-r)**2+f[r])}};
 for(let x=0;x<W;x++)one(x,W,H);for(let y=0;y<H;y++)one(y*W,1,W);return g}
const a=edt(0),b=edt(1);// a: dist to water (inside land), b: dist to land
const w=W/2,h=H/2,p=new PNG({width:w,height:h,colorType:2});const c=v=>Math.max(0,Math.min(255,Math.round(v)));
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const q=(2*y+j)*W+2*x+i;s+=Math.sqrt(a[q])-Math.sqrt(b[q])}s/=4;const q=(y*w+x)*4;p.data[q]=c(128+s*10);p.data[q+1]=c(255*Math.exp(Math.min(0,s)/22));p.data[q+2]=0;p.data[q+3]=255}
const out=PNG.sync.write(p,{colorType:2});fs.writeFileSync('app/data/coast.png',out);console.log('sdf',out.length);
