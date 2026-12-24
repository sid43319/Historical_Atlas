import fs from 'fs';import jpeg from 'jpeg-js';
const b=fs.readFileSync('raw/terrain/GRAY_50M_SR_OB.tif');const W=10800,H=5400;
const le=b.toString('latin1',0,2)=='II',u16=o=>le?b.readUInt16LE(o):b.readUInt16BE(o),u32=o=>le?b.readUInt32LE(o):b.readUInt32BE(o);
let o=u32(4),n=u16(o),t={};for(let i=0;i<n;i++){const p=o+2+i*12;t[u16(p)]=[u16(p+2),u32(p+4),u16(p+2)==3&&u32(p+4)==1?u16(p+8):u32(p+8)]}
console.log(t);if(t[256][2]!=W||t[259][2]!=1)throw 'fmt';
const rps=t[278]?.[2]??H,ns=t[273][1],off=i=>ns==1?t[273][2]:u32(t[273][2]+4*i);
const spp=t[277]?.[2]??1;const px=(x,y)=>b[off(Math.floor(y/rps))+((y%rps)*W+x)*spp];
for(const w of [8192,4096]){const h=w/2,d=Buffer.alloc(w*h*4),s=W/w;
 for(let y=0;y<h;y++){const y0=Math.floor(y*s),y1=Math.min(H,Math.ceil((y+1)*s));for(let x=0;x<w;x++){const x0=Math.floor(x*s),x1=Math.min(W,Math.ceil((x+1)*s));let a=0,c=0;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){a+=px(i,j);c++}const v=a/c,q=(y*w+x)*4;d[q]=d[q+1]=d[q+2]=v;d[q+3]=255}}
 const r=jpeg.encode({data:d,width:w,height:h},w>5000?74:80).data;fs.writeFileSync(`app/data/relief-${w}.jpg`,r);console.log(w,r.length)}
