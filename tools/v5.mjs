// v5 engine step: signature colours and symbols on the land (from raw/v4, safe to rerun)
import fs from 'fs';
let g=fs.readFileSync('raw/v4/engine.js','utf8');
const G=(a,b)=>{if(g.split(a).length!==2)throw Error(g.split(a).length-1+'x '+a.slice(0,90));g=g.replace(a,()=>b)};
G("const col = PALETTE[P[g.idx][5] % 24], fill = sel === null || g.idx === sel || g.recs.some(r => r.n === sel) ? col : mix(col, '#f3f1ec', 0.66);","const fill = tint(g.idx, sel !== null && g.idx !== sel && !g.recs.some(r => r.n === sel));");
G("  function medallion(idx) {","  const tint = (idx, faded) => faded ? mix(P[idx][9], '#f3f1ec', 0.66) : P[idx][9];\n  function medallion(idx) {");
G("if (!emblem) return null;\n","if (!emblem || !P[idx][11]) return null;\n");
G("const col = PALETTE[P[idx][5] % 24], dark = mix(col, '#151a2d', 0.80);","const dark = P[idx][9];");
G("replace(/currentColor/g, CREAM); if","replace(/currentColor/g, P[idx][10]); if");
G("  // ---------- event pins ----------",`  // ---------- symbols set straight on the land ----------
  const symbols = new Map(), poles = new Map(), PN = 120, pcv = document.createElement('canvas'); pcv.width = pcv.height = PN + 8; const pcx = pcv.getContext('2d', { willReadFrequently: true });
  function symbol(idx, faded) {
    const [land, ink, id] = P[idx].slice(9, 12), field = tint(idx, faded), color = faded ? mix(land, '#151a2d', 0.3) : ink, k = id + field + color; let m = symbols.get(k); if (m) return m.c; symbols.set(k, m = { c: null });
    let svg = emblem(idx).replace(/var\\(--cut[^)]*\\)/g, field).replace(/currentColor/g, color); if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    svg = svg.replace(/<svg([^>]*)>/, (_, a) => \`<svg\${a.replace(/\\s(width|height|fill)="[^"]*"/g, '')} width="384" height="384" fill="\${color}">\`);
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 384; c.getContext('2d').drawImage(im, 0, 0, 384, 384); m.c = c; ovDirty = true; kick(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return null;
  }
  // the roomiest spot in a body: centre and radius of its largest inner circle, in Miller radians
  function pole(body) {
    const key = body.key + '/' + body.x0.toFixed(2); let p = poles.get(key); if (p) return p; if (poles.size > 6000) poles.clear();
    const x0 = body.x0 * RAD, y0 = mill(body.y0), w = body.x1 * RAD - x0, h = mill(body.y1) - y0, k = PN / Math.max(w, h), S = PN + 8;
    pcx.setTransform(1, 0, 0, 1, 0, 0); pcx.clearRect(0, 0, S, S); pcx.setTransform(k, 0, 0, k, 4 - x0 * k, 4 - y0 * k); pcx.beginPath();
    for (const it of body.items) for (const ring of it.pl) { eachPt(ring, (a, i, f) => f ? pcx.moveTo(a.X[i], a.Y[i]) : pcx.lineTo(a.X[i], a.Y[i])); pcx.closePath(); }
    pcx.fillStyle = pcx.strokeStyle = '#000'; pcx.lineWidth = 0.7 / k; pcx.fill('evenodd'); pcx.stroke();
    const px = pcx.getImageData(0, 0, S, S).data, d = new Float32Array(S * S); for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 110 ? 1e6 : 0;
    const Q = Math.SQRT2; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - S] + 1, d[i - S - 1] + Q, d[i - S + 1] + Q); }
    let b = 0, bi = 0; for (let y = S - 2; y > 0; y--) for (let x = S - 2; x > 0; x--) { const i = y * S + x; if (!d[i]) continue; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + S] + 1, d[i + S + 1] + Q, d[i + S - 1] + Q); if (d[i] > b) { b = d[i]; bi = i; } }
    p = { x: ((bi % S) + 0.5 - 4) / k + x0, y: (Math.floor(bi / S) + 0.5 - 4) / k + y0, r: b / k }; poles.set(key, p); return p;
  }
  // one symbol per roomy piece of land, so an overseas empire is marked at home too
  const drawAll = (idx, bs, faded, alpha) => { let any = false; for (let i = 0; i < bs.length && i < 8; i++) any = (!i || (layers.emblems && P[idx][11])) && drawBig(idx, bs[i], faded, alpha, i ? 22 : 14) || any; return any; };
  function drawBig(idx, body, faded, alpha, min) {
    const bare = !emblem || !P[idx][11] || !layers.emblems; if (bare && !layers.labels) return false; const c = pole(body), X = pj.g ? c.x : near(c.x, pj.cx); toScr(X, c.y, pos); const x = pos[0], y = pos[1]; if (pj.g && pos[2] < 0.42) return false;
    let loc = pj.s; if (pj.g) { toScr(X + 0.01, c.y, pos2); const a = Math.hypot(pos2[0] - x, pos2[1] - y); toScr(X, c.y + 0.01, pos2); loc = Math.min(a, Math.hypot(pos2[0] - x, pos2[1] - y)) * 100; }
    const R = c.r * loc; if (R < (bare ? 40 : min) || x < -R || x > W + R || y < -R || y > H + R) return false;
    const T = textOf(idx, false), f = clamp(R * 0.2, 11.5, 24), two = T.brk > 0 && T.total * f > 1.5 * R, e = T.brk > 0 && T.ch[T.brk] === '-' ? T.brk + 1 : T.brk;
    const rows = !layers.labels ? [] : two ? [T.ch.slice(0, e).join(''), T.ch.slice(T.brk + 1).join('')] : [T.ch.join('')], th = rows.length * f * 1.1;
    const S = bare ? 0 : Math.min(1.8 * R - th, 240, Math.min(W, H) * 0.34); if (!bare && S < 24) return false;
    const top = y - (S + th) / 2, bx = bare ? [] : [[x - S * 0.42, top + S * 0.06, x + S * 0.42, top + S * 0.96]], ws = two ? [T.la, T.lb] : [T.total];
    rows.forEach((_, i) => bx.push([x - ws[i] * f / 2, top + S + f * 1.1 * i, x + ws[i] * f / 2, top + S + f * 1.1 * (i + 1)])); const hit = b => boxes.some(q => !q.pin && b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]); if (bx.some(hit)) return false; // event dots may sit on a symbol
    const im = bare ? null : symbol(idx, faded); if (!im && !bare) return false; for (const b of bx) boxes.push([b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]);
    ctx.globalAlpha = alpha; if (im) ctx.drawImage(im, x - S / 2, top, S, S); const dark = lum(tint(idx, faded)) > 0.54;
    ctx.font = \`600 \${f}px \${FONT}\`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = f * 0.17; ctx.strokeStyle = dark ? 'rgba(255,255,255,.5)' : 'rgba(18,24,40,.6)'; ctx.fillStyle = dark ? INK : CREAM;
    rows.forEach((s, i) => { const v = top + S + f * (0.55 + 1.1 * i); ctx.strokeText(s, x, v); ctx.fillText(s, x, v); }); ctx.globalAlpha = 1; return true;
  }

  // ---------- event pins ----------`);
G("const dark = true;","const dark = lum(col) > 0.54;");
G("const L = layout(sg.idx, bodies(sg)[0], false); if (L) drawLabel(L, PALETTE[P[sg.idx][5] % 24], 1, true);","const bs = bodies(sg), big = drawAll(sg.idx, bs, false, 1), L = !big && layout(sg.idx, bs[0], false); if (L) drawLabel(L, tint(sg.idx), 1, true);");
G("const t = performance.now(), L = layout(","if (drawAll(g.idx, bs, !!sg, sg ? 0.8 : 1)) continue; const t = performance.now(), L = layout(");
G("if (L) drawLabel(L, PALETTE[P[g.idx][5] % 24], sg ? 0.7 : 1, v.zoom","if (L) drawLabel(L, tint(g.idx, !!sg), sg ? 0.7 : 1, v.zoom");
G("drawLabel(L, PALETTE[P[g.idx][5] % 24], sg && g !== sg ? 0.55 : 0.95, false)","drawLabel(L, tint(g.idx, sg && g !== sg), sg && g !== sg ? 0.55 : 0.95, false)");
G("shape(idx, y = year) {","shape(idx, y = year, holes = false) {");
G("const q = []; eachPt(pl[0], (a, i) => q.push([a.lon[i], a.lat[i]])); o.push(q); }","const qs = (holes ? pl : [pl[0]]).map(ring => { const q = []; eachPt(ring, (a, i) => q.push([a.lon[i], a.lat[i]])); return q; }); o.push(holes ? qs : qs[0]); }");
G("boxes.push([x - r, y - r, x + r, y + r]); }\n","boxes.push(Object.assign([x - r, y - r, x + r, y + r], { pin: true })); }\n");
G("A += (x - px) * (y + py) / 2 * Math.cos((y + py) / 2 * RAD);","A += (x - px) * Math.sin((y + py) / 2 * RAD) * DEG;");G("// area above uses y dx, which is exact enough for ranking","// equal-area ring area, in square degrees");
G("const fresh = win && !reducedMotion && needYear !== 'cut';","const fresh = win && !reducedMotion && needYear !== 'cut' && covered();");
G("(n.d / win.want > 1.9)) raster(false);","(n.d / win.want > 1.9)) { raster(false); fade = 1; }");
fs.writeFileSync('app/engine.js',g);
