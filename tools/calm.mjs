import fs from 'fs';let s=fs.readFileSync('app/engine.js','utf8');
const r=(a,b)=>{if(s.split(a).length!==2)throw Error(s.split(a).length-1+'x '+a.slice(0,70));s=s.replace(a,()=>b)};
// palette: muted printing inks
r(`'#9e2436', '#cf6a78', '#3560a8', '#c8922e', '#3f6b45', '#3b3f7d', '#6a93ae', '#7b4a86',
  '#23826d', '#cc5232', '#a87850', '#4c5560', '#86a24a', '#d9a066', '#2f7f94', '#a8486f',
  '#8c3f27', '#8d86bd', '#b5a53c', '#5c7f7a', '#d2876a', '#5f5a2c', '#5d86c9', '#a1a583',`,
`'#9b5353', '#b87f82', '#5f7ba3', '#b3935a', '#68846a', '#676a92', '#8199a8', '#866f8e',
  '#5a8a7e', '#b47560', '#9c8168', '#6d757d', '#8b9c6c', '#bd9f7c', '#5f8b98', '#9c6b80',
  '#8a6354', '#938fb0', '#a39a66', '#74908c', '#b78f7d', '#7f7b58', '#7b93bb', '#9b9d86',`);
// space and globe rim
r("space += tw*.5*vec3(.9,.95,1.)*smoothstep(.5,.0,length(fract(px/(3.*uDpr))-.5));","");
r("space += vec3(.20,.46,.50)*halo*.62;","space += vec3(.20,.40,.44)*halo*.16;");
r("mix(.40,1.07,pow(z,.55)) - .10*","mix(.66,1.02,pow(z,.6)) - .04*");
r("col += vec3(.16,.36,.38)*pow(clamp(r,0.,1.),9.)*.40;","col += vec3(.16,.36,.38)*pow(clamp(r,0.,1.),12.)*.12;");
// flat quiet sea
r("(relief-.35)*3.0*uTerrain","(relief-.35)*.35*uTerrain");
r("vec3 deep = vec3(.038,.150,.180), shelf = vec3(.145,.365,.385);","vec3 deep = vec3(.075,.150,.175), shelf = vec3(.105,.200,.228);");
r("pow(cs.g,2.2)*.80;","pow(cs.g,1.6)*.55;");
r("  ocean += vec3(.16,.26,.25)*rings*.24*(1.-land);\n","");
r("  float cd = max(0.,-sd)/uDpr;\n  float rings = exp(-cd/9.)*(.5+.5*cos(cd*1.15));\n","");r("  // engraved water lines hugging the coast\n","");
// soft relief, receding empty land
r("pow(relief/.635, 1.30)","pow(relief/.635, .62)");r("sh = clamp(sh,.42,1.38);","sh = clamp(sh,.72,1.14);");
r("vec3(.800,.735,.600)","vec3(.465,.490,.470)");r("*.03-.015;",'*.008-.004;');
r("state *= 1.-.26*shore*(1.-far);","state *= 1.-.05*shore*(1.-far);");r("ground *= 1.-.16*shore*(1.-far);","ground *= 1.-.05*shore*(1.-far);");
r("mix(ground, state, .90)","mix(ground, state, .96)");
r("cl*mix(.45,.80,fine)","cl*mix(.25,.55,fine)");r("col *= 1.-.34*dot(v,v);","col *= 1.-.08*dot(v,v);");
// crisp borders, no inner halo
r("px.strokeStyle = 'rgba(28,12,8,.085)'; for (const q of [13, 9, 5.5, 3]) { px.lineWidth = lw(q * zf); px.stroke(L.outer); }","");
r("'rgba(24,62,74,.42)'","'rgba(30,62,74,.26)'");r("'rgba(60,98,104,.28)'","'rgba(40,70,78,.22)'");
r("'rgba(255,240,205,.34)'; px.lineWidth = lw(0.8 * zf)","'rgba(255,250,238,.30)'; px.lineWidth = lw(0.7 * zf)");
r("'rgba(30,20,16,.80)'; px.lineWidth = lw(clamp(0.95 * zf, 0.7, 1.4))","'rgba(20,32,37,.88)'; px.lineWidth = lw(clamp(0.95 * zf, 0.8, 1.3))");
r("mix(col, '#c9bb99', 0.52)","mix(col, '#7c8481', 0.55)");
r("[[9, 'rgba(255,214,130,.16)'], [5, 'rgba(255,220,145,.32)'], [1.8, GOLD]]","[[3.2, 'rgba(14,28,33,.7)'], [1.6, '#fffaf0']]");
r("[[3.5, 'rgba(255,241,208,.28)'], [1.3, 'rgba(255,241,208,.95)']]","[[1.4, 'rgba(255,250,240,.9)']]");
// lettering: straighter, smaller, lighter
r("clamp(C, -0.45 * L, 0.45 * L); B = clamp(B, -0.4 * L, 0.4 * L)","clamp(C, -0.16 * L, 0.16 * L); B = clamp(B, -0.2 * L, 0.2 * L)");
r("Math.abs(th) > 1 ? 0.52 : Math.abs(th) > 0.6 ? 0.7 : 0.92","Math.abs(th) > 0.9 ? 0.36 : Math.abs(th) > 0.45 ? 0.5 : 0.74");
r("L.italic ? 19 : 46","L.italic ? 15 : 27");r("L.italic ? 11 : 9.5;","L.italic ? 12 : 11;");
s=s.replaceAll("'700'","'600'").replaceAll('italic 600','italic 500');r('`700 20px','`600 20px');
r("'rgba(20,10,8,.52)'; q.lineWidth = e * (z ? 0.15 : 0.19)","'rgba(18,30,35,.62)'; q.lineWidth = e * (z ? 0.13 : 0.18)");
r("r = clamp(f * 0.62 + 5, 11, 26)","r = clamp(f * 0.5 + 5, 11, 18)");
// medallions only for the biggest states
r("if (L) drawLabel(L, PALETTE[P[g.idx][5] % 24], sg ? 0.62 : 1, true);","if (L) drawLabel(L, PALETTE[P[g.idx][5] % 24], sg ? 0.7 : 1, v.zoom > 2.2 || s.roots.indexOf(g) < 5);");
r("rgba(16,10,8,.9)'; q.fill(); q.beginPath(); q.arc(80, 80, 73, 0, TAU); q.fillStyle = CREAM; q.fill(); q.beginPath(); q.arc(80, 80, 67, 0, TAU);","rgba(255,250,240,.85)'; q.fill(); q.beginPath(); q.arc(80, 80, 72, 0, TAU);");
// pins: quiet dots until zoomed in; only headline events carry a title at world scale
r("const r = e.weight > 2 ? 11 : 9,","const r = v.zoom > 2.2 ? 9 : 5,");
r("ctx.arc(x, y, r - 1.5, 0, TAU); ctx.fillStyle = PIN[e.kind] || PIN.politics; ctx.fill(); icon(e.kind, x, y, (r - 1.5) * 0.98);","ctx.arc(x, y, r - 1.5, 0, TAU); ctx.fillStyle = r > 6 ? PIN[e.kind] || PIN.politics : '#e2694a'; ctx.fill(); if (r > 6) icon(e.kind, x, y, (r - 1.5) * 0.98); if (e.weight < 3 && v.zoom < 1.8) continue;");
s=s.replace("ctx.font = `600 14.5px ${FONT}`","ctx.font = `600 14px \"Alegreya Sans\", \"Segoe UI\", sans-serif`");
fs.writeFileSync('app/engine.js',s);
