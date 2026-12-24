import fs from 'fs';let s=fs.readFileSync('raw/v2/engine.js','utf8');
const r=(a,b)=>{if(s.split(a).length!==2)throw Error(s.split(a).length-1+'x '+a.slice(0,70));s=s.replace(a,()=>b)};
const pal=['#f27d70','#f7a3b7','#6fa8fb','#ffca5f','#7fd08e','#8f90f2','#62b9d3','#b88fe9','#4ac5aa','#ff9d63','#dbaa7f','#a3b3c5','#bbd962','#ffdc94','#55b3ba','#e88bba','#da8f70','#c7b8f6','#e8d558','#97cfb9','#ffb8a2','#b9b872','#92b6f6','#d0e193'];
s=s.replace(/export const PALETTE = \[[\s\S]*?\];/,'export const PALETTE = [\n  '+[0,8,16].map(i=>pal.slice(i,i+8).map(x=>`'${x}'`).join(', ')).join(',\n  ')+',\n];');
r("const INK = '#14262c', CREAM = '#fbf1da'","const INK = '#111820', CREAM = '#ffffff'");
r(`'"Cormorant Garamond", Georgia, "Times New Roman", serif'`,`'"Instrument Sans", "Segoe UI", system-ui, sans-serif'`);
s=s.replaceAll('"Cormorant Garamond"','"Instrument Sans"').replaceAll('italic 500','500').replaceAll('"Alegreya Sans", "Segoe UI", sans-serif','"Instrument Sans", "Segoe UI", sans-serif');
r("if (!it) s = s.toUpperCase();","");
// straight, tight lettering
r("if (m >= 5 && Math.abs(det) > 1e-14)","if (false)");
r("if (Math.abs(th) > 0.12) tryAxis(th, Math.abs(th) > 0.9 ? 0.36 : Math.abs(th) > 0.45 ? 0.5 : 0.74); ","");
r("0.03 * f, (two ? 0.35 : 1.15) * f)","0, 0.05 * f)");
r("L.italic ? 15 : 27","L.italic ? 13 : 24");r("L.italic ? 12.5 : 10.5;","L.italic ? 11.5 : 10.5;");
r("if (L.wet === undefined) { let w = 0; for (let i = 0; i < n; i++) if (coastAt(wrapLon(L.pos[i * 4] * DEG), unmill(L.pos[i * 4 + 1])) < 128) w++; L.wet = w / n; } const dark = L.wet < 0.25;","const dark = true;");
r("'rgba(255,252,244,.42)'","'rgba(255,255,255,.5)'");
// light sea, white land
r("vec3 deep = vec3(.075,.150,.175), shelf = vec3(.105,.200,.228);","vec3 deep = vec3(.735,.872,.930), shelf = vec3(.815,.922,.960);");
r("vec3(.520,.525,.490)","vec3(.972,.966,.948)");r("sh = clamp(sh,.72,1.14);","sh = clamp(sh,.84,1.03);");
r("vec3(.045,.085,.09), cl*mix(.25,.55,fine)","vec3(.47,.68,.78), cl*mix(.10,.45,fine)");
r("col *= 1.-.08*dot(v,v);","");
r("space = mix(vec3(.022,.052,.066), vec3(.035,.085,.1), exp(-max(r-1.,0.)*1.6));","space = mix(vec3(.940,.957,.968), vec3(.985,.992,.996), exp(-max(r-1.,0.)*2.2));");
r("space += vec3(.20,.40,.44)*halo*.16;","space -= vec3(.10,.055,.03)*halo;");
r("mix(.66,1.02,pow(z,.6)) - .04*","mix(.90,1.01,pow(z,.5)) - .03*");
r("col += vec3(.16,.36,.38)*pow(clamp(r,0.,1.),12.)*.12;","");r("space = vec3(.030,.095,.115);","space = vec3(.735,.872,.930);");
// white borders
r("'rgba(20,32,37,.88)'; px.lineWidth = lw(clamp(0.95 * zf, 0.8, 1.3))","'rgba(255,255,255,.96)'; px.lineWidth = lw(clamp(1.35 * zf, 0.9, 2.2))");
r("'rgba(255,250,238,.30)'","'rgba(255,255,255,.5)'");
r("'rgba(30,62,74,.26)'","'rgba(40,110,150,.22)'");r("'rgba(40,70,78,.22)'","'rgba(90,160,195,.30)'");
r("mix(col, '#93968c', 0.5)","mix(col, '#f3f1ec', 0.66)");
r("[[3.2, 'rgba(14,28,33,.7)'], [1.6, '#fffaf0']]","[[5, 'rgba(255,255,255,.9)'], [2, '#111820']]");r("[[1.4, 'rgba(255,250,240,.9)']]","[[1.6, '#111820']]");
r("dark = mix(col, '#120c0a', 0.38)","dark = mix(col, '#111820', 0.80)");
r("q.arc(80, 80, 77, 0, TAU); q.fillStyle = 'rgba(255,250,240,.85)'","q.arc(80, 80, 78, 0, TAU); q.fillStyle = '#fff'");
r("'#e2694a'","'#111820'");r("'rgba(8,10,12,.45)'","'rgba(17,24,32,.18)'");
r("'rgba(12,16,18,.78)'","'rgba(255,255,255,.92)'");r("'#fff6e2'","INK");
r("Math.min(1, Math.max(f / raw, Math.min(1, (W * 0.62) / spanPx) * 0.95))","Math.min(1, f / raw)");
fs.writeFileSync('app/engine.js',s);
