// Map engine: WebGL terrain + political texture, with a 2D overlay for labels, emblems and pins.
export const PALETTE = [
  '#e9775f', '#f2b0b4', '#4f8fdb', '#f3b53f', '#62b884', '#7a80d9', '#4bb0c9', '#a67fd3',
  '#2fae98', '#f2944a', '#c99c70', '#8fa3bd', '#a5c44f', '#f6d685', '#3f9fae', '#d6769f',
  '#c9785a', '#bcaeea', '#dfc641', '#8accb5', '#f5ab8d', '#a8a660', '#86aeea', '#c5d97f',
];
const INK = '#151a2d', CREAM = '#ffffff', GOLD = '#ffe3a0';
const PI = Math.PI, TAU = 2 * PI, RAD = PI / 180, DEG = 180 / PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mill = lat => 1.25 * Math.log(Math.tan(PI / 4 + 0.4 * clamp(lat, -89.9, 89.9) * RAD));
const unmill = y => (2.5 * Math.atan(Math.exp(0.8 * y)) - 0.625 * PI) * DEG;
const wrapLon = l => { l = (l + 180) % 360; return (l < 0 ? l + 360 : l) - 180; };
const near = (x, c) => x - TAU * Math.round((x - c) / TAU);
const YMAX = mill(84), YMIN = mill(-60), YPOLE = mill(89.9);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lum = h => { const [r, g, b] = rgb(h); return (0.3 * r + 0.59 * g + 0.11 * b) / 255; };

const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
out vec4 o;
uniform sampler2D uRelief, uCoast, uA, uB;
uniform vec2 uRes, uOrg, uCen; uniform float uS, uGlobe, uMix, uTerrain, uTexW, uDpr, uDark;
uniform vec4 uWA, uWB; // window: centre x, centre y, half w, half h (miller)
const float PI = 3.14159265358979;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec4 pol(sampler2D t, vec4 w, vec2 m){
  float dx = m.x-w.x; dx -= 2.*PI*round(dx/(2.*PI));
  vec2 q = vec2(dx, m.y-w.y)/w.zw;
  vec4 c = texture(t, q*vec2(.5,-.5)+.5);
  return (abs(q.x)>1.||abs(q.y)>1.) ? vec4(0) : c;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  vec2 d = (px-uOrg)/uS; d.y = -d.y;
  float lat, lon, limb = 1., edge = 1., dens = uS;
  vec3 space = vec3(0);
  if(uGlobe>.5){
    float r = length(d);
    vec2 cell = floor(px/(3.*uDpr)); float s = hash(cell);
    float tw = smoothstep(.9975,1.,s);
    space = mix(vec3(.940,.957,.968), vec3(.985,.992,.996), exp(-max(r-1.,0.)*2.2)); space = mix(space, vec3(.035,.052,.078), uDark);
    
    float halo = exp(-max(r-1.,0.)*11.);
    space -= vec3(.10,.055,.03)*halo*(1.-uDark);
    edge = 1.-smoothstep(-.75,.75,(r-1.)*uS);
    if(edge<=0.){ o = vec4(space,1.); return; }
    if(r>.99999){ d *= .99999/r; r=.99999; }
    float z = sqrt(max(0.,1.-r*r));
    float sp = sin(uCen.y), cp = cos(uCen.y);
    lat = asin(clamp(z*sp+d.y*cp,-1.,1.));
    lon = uCen.x+atan(d.x, z*cp-d.y*sp);
    vec2 li = d-vec2(-.35,.4);
    limb = mix(.90,1.01,pow(z,.5)) - .03*smoothstep(.2,1.5,length(li));
    dens = uS*max(z,.25);
  } else {
    lon = uCen.x+d.x;
    float Y = uCen.y+d.y;
    lat = 2.5*atan(exp(.8*Y))-.625*PI;
    lat = clamp(lat,-1.57,1.57);
    space = mix(vec3(.725,.796,.835),vec3(.055,.082,.118),uDark);
    edge = 1.-smoothstep(2.26,2.30,abs(Y));
  }
  float Y = 1.25*log(tan(PI/4.+.4*lat));
  vec2 uv = vec2(lon/(2.*PI)+.5, .5-lat/PI);
  float lodR = max(0.,log2(uTexW/(2.*PI*dens)));
  float relief = textureLod(uRelief, uv, lodR).r;
  vec2 cs = textureLod(uCoast, uv, max(0.,log2(4096./(2.*PI*dens)))).rg;
  // signed distance to coast in device pixels
  float sd = (cs.r*255.-128.)/10.*(2.*PI/8192.)*dens;
  float land = smoothstep(-.6,.6,sd);
  float fine = clamp(dens/900.,0.,1.);
  // ocean
  float sea = (relief-.35)*.35*uTerrain;
  vec3 deep = mix(vec3(.725,.796,.835),vec3(.055,.082,.118),uDark), shelf = mix(vec3(.815,.868,.890),vec3(.105,.150,.200),uDark);
  vec3 ocean = deep*(1.+sea) + (shelf-deep)*pow(cs.g,1.6)*.55;
  // land
  float sh = mix(1., pow(relief/.635, .62), uTerrain);
  sh = clamp(sh,.80,1.03);
  vec3 vell = mix(vec3(.957,.937,.900),vec3(.165,.192,.225),uDark);
  float grain = hash(floor(px))*.008-.004;
  vec3 ground = vell*mix(1.,sh,.95)+grain;
  vec4 A = pol(uA,uWA,vec2(lon,Y)), B = pol(uB,uWB,vec2(lon,Y));
  vec4 p = mix(A,B,uMix);
  float far = 1.-smoothstep(0.,.035,cs.r);   // open water: an islet the coast layer lacks
  float pm = max(land, far);
  vec3 pc = p.a>.001 ? p.rgb/p.a : vec3(0);
  vec3 state = pc*mix(1.,sh,.95)+grain;
  // deepen colour toward the shore, as a printed wash would
  float shore = exp(-max(0.,sd)/uDpr/4.5);
  state *= 1.-.05*shore*(1.-far);
  ground *= 1.-.05*shore*(1.-far);
  vec3 landc = mix(ground, state, .96);
  vec3 col = mix(ocean, ground, land);
  col = mix(col, landc, p.a*pm);
  // coastline
  float cl = 1.-smoothstep(.35*uDpr,1.05*uDpr,abs(sd));
  col = mix(col, mix(vec3(.36,.47,.53),vec3(.42,.50,.58),uDark), cl*mix(.10,.45,fine));
  if(uGlobe>.5){
    float r = length((px-uOrg)/uS);
    col *= limb;
    
  } else {
    vec2 v = px/uRes-.5; 
  }
  o = vec4(mix(space,col,edge),1.);
}`;

function decode(buf, polities) {
  const b = new Uint8Array(buf); let o = 0;
  const vi = () => { let n = 0, m = 1, c; do { c = b[o++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n % 2 ? -(n + 1) / 2 : n / 2; };
  const { scale: [sx, sy], translate: [tx, ty] } = polities;
  const na = vi(), arcs = new Array(na);
  for (let i = 0; i < na; i++) {
    const n = vi(), lon = new Float32Array(n), lat = new Float32Array(n), X = new Float32Array(n), Y = new Float32Array(n);
    let x = 0, y = 0;
    for (let k = 0; k < n; k++) { x += vi(); y += vi(); lon[k] = x * sx + tx; lat[k] = y * sy + ty; X[k] = lon[k] * RAD; Y[k] = mill(lat[k]); }
    arcs[i] = { lon, lat, X, Y, n, coast: null };
  }
  const nr = vi(), recs = new Array(nr);
  for (let i = 0; i < nr; i++) {
    const r = { id: i, n: vi(), r: vi(), from: vi(), to: vi(), area: vi() * 100, polys: null, path: null, info: null };
    const np = vi(); r.polys = new Array(np);
    for (let p = 0; p < np; p++) {
      const nq = vi(), rings = new Array(nq);
      for (let q = 0; q < nq; q++) { const m = vi(), g = new Array(m); let l = 0; for (let k = 0; k < m; k++) g[k] = l += vi(); rings[q] = g; }
      r.polys[p] = rings;
    }
    recs[i] = r;
  }
  return { arcs, recs };
}

async function grab(url, prog) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  if (!r.body) return r.arrayBuffer();
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; prog(n); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer;
}

export async function createAtlas({ stage, polities, emblem, events = [], reducedMotion = false, onProgress = () => {}, labelName }) {
  const P = polities.polities, base = new URL('./data/', import.meta.url);
  const glc = document.createElement('canvas'), ovc = document.createElement('canvas');
  for (const c of [glc, ovc]) { c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; stage.append(c); }
  ovc.style.touchAction = 'none'; if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
  if (!stage.hasAttribute('tabindex')) stage.tabIndex = 0;
  const gl = glc.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('This atlas needs WebGL 2, which this browser does not provide.');
  const ctx = ovc.getContext('2d');

  // ---------- loading ----------
  const phone = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820;
  const reliefW = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && !phone ? 8192 : 4096;
  const files = { [`relief-${reliefW}.jpg`]: reliefW > 5000 ? 2363754 : 699030, 'coast.png': 2287750, 'borders.bin': 3207961, 'base.json': 1200000 };
  const got = {}, totalB = Object.values(files).reduce((a, b) => a + b, 0);
  const load = f => grab(new URL(f, base), n => { got[f] = Math.min(n, files[f]); onProgress(0.92 * Object.values(got).reduce((a, b) => a + b, 0) / totalB, 'Unrolling the charts'); });
  const bmp = buf => createImageBitmap(new Blob([buf]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const [reliefBuf, coastBuf, binBuf, baseBuf] = await Promise.all([load(`relief-${reliefW}.jpg`), load('coast.png'), load('borders.bin'), load('base.json').catch(() => null)]);
  onProgress(0.94, 'Drawing the borders');
  const [reliefImg, coastImg] = await Promise.all([bmp(reliefBuf), bmp(coastBuf)]);
  const { arcs, recs } = decode(binBuf, polities);
  const baseMap = baseBuf ? JSON.parse(new TextDecoder().decode(baseBuf)) : { land: [], lakes: [], rivers: [] };
  // CPU copy of the coast field, used to tell shoreline from land border
  const CW = 2048, CH = 1024, cc = document.createElement('canvas'); cc.width = CW; cc.height = CH;
  const c2 = cc.getContext('2d', { willReadFrequently: true }); c2.drawImage(coastImg, 0, 0, CW, CH);
  const cd = c2.getImageData(0, 0, CW, CH).data;
  const coastAt = (lon, lat) => cd[(clamp(Math.floor((90 - lat) / 180 * CH), 0, CH - 1) * CW + clamp(Math.floor((lon + 180) / 360 * CW), 0, CW - 1)) * 4];
  const coastal = a => {
    if (a.coast) return a.coast; const c = a.coast = new Uint8Array(a.n);
    for (let i = 0; i < a.n; i++) c[i] = coastAt(a.lon[i], a.lat[i]) < 172 ? 1 : 0;
    return c;
  };
  arcs.forEach(coastal);
  const riverPath = new Path2D();
  for (const r of baseMap.rivers || []) for (let i = 0; i < r.length; i += 2) { const x = r[i] / 100 * RAD, y = mill(r[i + 1] / 100); i ? riverPath.lineTo(x, y) : riverPath.moveTo(x, y); }

  // ---------- geometry helpers ----------
  const eachPt = (ring, fn) => { let first = true; for (const ai of ring) { const rev = ai < 0, a = arcs[rev ? ~ai : ai], n = a.n; for (let k = first ? 0 : 1; k < n; k++) { const i = rev ? n - 1 - k : k; fn(a, i, first && k === 0); } first = false; } };
  const recPath = r => { if (r.path) return r.path; const p = new Path2D(); for (const pl of r.polys) for (const ring of pl) { eachPt(ring, (a, i, f) => f ? p.moveTo(a.X[i], a.Y[i]) : p.lineTo(a.X[i], a.Y[i])); p.closePath(); } return r.path = p; };
  const info = r => {
    if (r.info) return r.info;
    let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
    const ps = r.polys.map(pl => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, A = 0, px = 0, py = 0, sx = 0, sy = 0, n = 0;
      eachPt(pl[0], (a, i, f) => { const x = a.lon[i], y = a.lat[i]; if (!f) A += (x - px) * Math.sin((y + py) / 2 * RAD) * DEG; px = x; py = y; sx += x; sy += y; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; });
      X0 = Math.min(X0, x0); X1 = Math.max(X1, x1); Y0 = Math.min(Y0, y0); Y1 = Math.max(Y1, y1);
      return { x0, x1, y0, y1, A: Math.abs(A) };
    });
    // equal-area ring area, in square degrees
    return r.info = { ps, x0: X0, x1: X1, y0: Y0, y1: Y1 };
  };
  const inPoly = (pl, x, y) => { let c = false; for (const ring of pl) { let px = 0, py = 0; eachPt(ring, (a, i, f) => { const qx = a.lon[i], qy = a.lat[i]; if (!f && (qy > y) !== (py > y) && x < (px - qx) * (y - qy) / (py - qy) + qx) c = !c; px = qx; py = qy; }); } return c; };

  // ---------- year state ----------
  const yearCache = new Map();
  // A sandbox world replaces the recorded borders: provinces whose owners can change
  let world = null; const packs = new Map();
  function worldState() {
    if (world.s) return world.s; const roots = new Map();
    for (const r of world.recs) { let g = roots.get(r.r); if (!g) roots.set(r.r, g = { idx: r.r, recs: [], area: 0 }); g.recs.push(r); g.area += r.area; }
    return world.s = { key: world.key, list: world.recs, roots: [...roots.values()].sort((a, b) => b.area - a.area), byRoot: roots, lines: null };
  }
  function stateAt(y) {
    if (world) return worldState();
    let s = yearCache.get(y); if (s) return s;
    const list = recs.filter(r => r.from <= y && r.to >= y), key = list.map(r => r.id).join();
    for (const o of yearCache.values()) if (o.key === key) { yearCache.set(y, o); return o; }
    const roots = new Map(); for (const r of list) { let g = roots.get(r.r); if (!g) roots.set(r.r, g = { idx: r.r, recs: [], area: 0 }); g.recs.push(r); g.area += r.area; }
    s = { key, list, roots: [...roots.values()].sort((a, b) => b.area - a.area), byRoot: roots, lines: null };
    if (yearCache.size > 90) yearCache.delete(yearCache.keys().next().value);
    yearCache.set(y, s); return s;
  }
  function lines(s) {
    if (s.lines) return s.lines;
    const use = new Map();
    for (const r of s.list) for (const pl of r.polys) for (const ring of pl) for (const ai of ring) { const a = ai < 0 ? ~ai : ai, u = use.get(a); if (u === undefined) use.set(a, r.r); else if (u !== r.r) use.set(a, -1); else use.set(a, -2); }
    const outer = new Path2D(), inner = new Path2D();
    for (const [ai, u] of use) {
      const a = arcs[ai], c = coastal(a), p = u === -2 ? inner : outer; let pen = false;
      for (let i = 1; i < a.n; i++) {
        const skip = (c[i] && c[i - 1] && u !== -1) || (Math.abs(a.lon[i]) > 179.9 && Math.abs(a.lon[i - 1]) > 179.9);
        if (skip) { pen = false; continue; }
        if (!pen) { p.moveTo(a.X[i - 1], a.Y[i - 1]); pen = true; } p.lineTo(a.X[i], a.Y[i]);
      }
    }
    return s.lines = { outer, inner };
  }
  // the line where two opposing sides touch
  function front(s) {
    if (s.front && s.frontKey === theme.key) return s.front; const use = new Map(), p = new Path2D(), side = theme.side;
    for (const r of s.list) { const q = side.get(r.r); if (q === undefined) continue; for (const pl of r.polys) for (const ring of pl) for (const ai of ring) { const a = ai < 0 ? ~ai : ai; use.set(a, (use.get(a) || 0) | (q ? 2 : 1)); } }
    for (const [ai, u] of use) if (u === 3) { const a = arcs[ai]; p.moveTo(a.X[0], a.Y[0]); for (let i = 1; i < a.n; i++) p.lineTo(a.X[i], a.Y[i]); }
    s.frontKey = theme.key; return s.front = p;
  }
  // connected main body of a root (joined by shared arcs)
  const bodyCache = new Map();
  function bodies(g) {
    const key = g.recs.map(r => r.id).join(); let b = bodyCache.get(key); if (b) return b;
    const items = []; for (const r of g.recs) { const inf = info(r); r.polys.forEach((pl, k) => items.push({ pl, b: inf.ps[k], r })); }
    const par = items.map((_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    if (g.recs.length > 1) { const seen = new Map(); items.forEach((it, i) => { for (const ring of it.pl) for (const ai of ring) { const a = ai < 0 ? ~ai : ai, j = seen.get(a); if (j === undefined) seen.set(a, i); else par[find(i)] = find(j); } }); }
    const m = new Map(); items.forEach((it, i) => { const f = find(i); let q = m.get(f); if (!q) m.set(f, q = { key, items: [], A: 0, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }); q.items.push(it); q.A += it.b.A; q.x0 = Math.min(q.x0, it.b.x0); q.x1 = Math.max(q.x1, it.b.x1); q.y0 = Math.min(q.y0, it.b.y0); q.y1 = Math.max(q.y1, it.b.y1); });
    b = [...m.values()].sort((a, b) => b.A - a.A); if (bodyCache.size > 9000) bodyCache.clear(); bodyCache.set(key, b); return b;
  }

  // ---------- label layout, in Miller radians ----------
  const meas = document.createElement('canvas').getContext('2d'); const FONT = '"Instrument Sans", "Segoe UI", system-ui, sans-serif';
  const glyphs = new Map();
  function textOf(idx, it) {
    const k = idx + (it ? 'i' : 'c'); let g = glyphs.get(k); if (g) return g;
    let s = labelName ? labelName(idx) : P[idx][0]; 
    meas.font = `${it ? '500' : '600'} 100px ${FONT}`;
    const ch = [...s], w = ch.map(c => meas.measureText(c).width / 100); const sum = (a, b) => { let t = 0; for (let i = a; i < b; i++) t += w[i]; return t; };
    g = { ch, w, total: sum(0, ch.length), brk: -1, wide: 0 };
    if (g.total > 5) ch.forEach((c, i) => { if (c === ' ' || c === '-') { const a = sum(0, c === '-' ? i + 1 : i), b = sum(i + 1, ch.length), m = Math.max(a, b); if (g.brk < 0 || m < g.wide) { g.brk = i; g.wide = m; g.la = a; g.lb = b; } } });
    glyphs.set(k, g); return g;
  }
  const layCache = new Map(), sprites = new Map();
  function layout(idx, body, italic) {
    const key = idx + (italic ? 'i' : 'c') + body.key + '/' + body.x0.toFixed(2); if (layCache.has(key)) return layCache.get(key);
    if (layCache.size > 12000) layCache.clear();
    const segs = []; let sx = 0, sy = 0, W = 0;
    for (const it of body.items) for (const ring of it.pl) { let px = 0, py = 0; eachPt(ring, (a, i, f) => { const x = a.X[i], y = a.Y[i]; if (!f) { segs.push(px, py, x, y); const l = Math.hypot(x - px, y - py); sx += (x + px) / 2 * l; sy += (y + py) / 2 * l; W += l; } px = x; py = y; }); }
    if (!W) { layCache.set(key, null); return null; }
    const mx = sx / W, my = sy / W; let xx = 0, xy = 0, yy = 0;
    for (let i = 0; i < segs.length; i += 4) { const x = (segs[i] + segs[i + 2]) / 2 - mx, y = (segs[i + 1] + segs[i + 3]) / 2 - my, l = Math.hypot(segs[i + 2] - segs[i], segs[i + 3] - segs[i + 1]); xx += x * x * l; xy += x * y * l; yy += y * y * l; }
    let th = 0.5 * Math.atan2(2 * xy, xx - yy); if (th > 1.35) th -= PI; // read upward when near vertical
    const T = textOf(idx, italic); let best = null;
    const tryAxis = (t, bias, sea) => {
      const c = Math.cos(t), s = Math.sin(t), N = 22; let u0 = 1e9, u1 = -1e9; const n = segs.length, q = new Float64Array(n);
      for (let i = 0; i < n; i += 2) { const x = segs[i] - mx, y = segs[i + 1] - my, u = x * c + y * s; q[i] = u; q[i + 1] = -x * s + y * c; if (u < u0) u0 = u; if (u > u1) u1 = u; }
      const st = (u1 - u0) / N, hit = Array.from({ length: N }, () => []);
      for (let i = 0; i < n; i += 4) { let a = q[i], b = q[i + 2]; if (a === b) continue; const va = q[i + 1], vb = q[i + 3], lo = Math.min(a, b), hi = Math.max(a, b); for (let k = Math.max(0, Math.ceil((lo - u0) / st - 0.5)); k < N; k++) { const u = u0 + (k + 0.5) * st; if (u >= hi) break; if (u >= lo) hit[k].push(va + (u - a) / (b - a) * (vb - va)); } }
      const mid = new Float64Array(N), wid = new Float64Array(N);
      for (let k = 0; k < N; k++) { const h = hit[k].sort((a, b) => a - b); let b0 = 0, b1 = 0; for (let i = 0; i + 1 < h.length; i += 2) { let a = h[i], b = h[i + 1]; while (i + 3 < h.length && h[i + 2] - b < 0.004) { i += 2; b = h[i + 1]; } if (b - a > b1 - b0) { b0 = a; b1 = b; } } 
        if (sea && h.length > 3) { // span straits and inland seas that the realm encloses
          const x = (mx + u0 + (k + 0.5) * st) * DEG; let a = h[0], b = h[1]; const water = (p, q) => { for (const z of [0.2, 0.4, 0.6, 0.8]) if (coastAt(x, unmill(my + p + (q - p) * z)) > 135) return false; return true; };
          for (let i = 2; i + 1 < h.length; i += 2) { if (h[i] - b < 0.004 || (h[i] - b < 0.3 && water(b, h[i]))) b = h[i + 1]; else { if (b - a > b1 - b0) { b0 = a; b1 = b; } a = h[i]; b = h[i + 1]; } } if (b - a > b1 - b0) { b0 = a; b1 = b; }
        }
        mid[k] = (b0 + b1) / 2; wid[k] = b1 - b0; }
      for (let a = 0; a < N; a++) for (let b = a; b < N; b++) {
        // weighted quadratic through slice middles
        let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, r0 = 0, r1 = 0, r2 = 0; const uc = u0 + (a + b + 1) / 2 * st, L = (b - a + 1) * st;
        for (let k = a; k <= b; k++) { const x = (u0 + (k + 0.5) * st - uc) / L, w = wid[k] + 1e-6, x2 = x * x; s0 += w; s1 += w * x; s2 += w * x2; s3 += w * x2 * x; s4 += w * x2 * x2; r0 += w * mid[k]; r1 += w * x * mid[k]; r2 += w * x2 * mid[k]; }
        let A, B, C; const m = b - a + 1;
        const det = s0 * (s2 * s4 - s3 * s3) - s1 * (s1 * s4 - s3 * s2) + s2 * (s1 * s3 - s2 * s2);
        if (false) { A = (r0 * (s2 * s4 - s3 * s3) - s1 * (r1 * s4 - s3 * r2) + s2 * (r1 * s3 - s2 * r2)) / det; B = (s0 * (r1 * s4 - r2 * s3) - r0 * (s1 * s4 - s3 * s2) + s2 * (s1 * r2 - r1 * s2)) / det; C = (s0 * (s2 * r2 - s3 * r1) - s1 * (s1 * r2 - r1 * s2) + r0 * (s1 * s3 - s2 * s2)) / det; C = clamp(C, -0.16 * L, 0.16 * L); B = clamp(B, -0.2 * L, 0.2 * L); A = (r0 - B * s1 - C * s2) / s0; }
        else { A = r0 / s0; B = 0; C = 0; }
        let room = 1e9; for (let k = a; k <= b; k++) { const x = (u0 + (k + 0.5) * st - uc) / L, v = A + B * x + C * x * x, h = wid[k] / 2 - Math.abs(v - mid[k]); if (h < room) room = h; if (room <= 0) break; }
        if (room <= 0) continue;
        let f = Math.min(room * 1.55, L * 0.90 / (T.total * 1.06)) * bias, two = false;
        if (T.brk > 0) { const g = Math.min(room * 0.80, L * 0.90 / (T.wide * 1.06)) * bias; if (g > f * 1.45) { f = g; two = true; } }
        if (!best || f > best.score) best = { score: f, f: f / bias, two, t, uc, L, A, B, C, room, midw: wid[(a + b) >> 1] };
      }
    };
    tryAxis(0, 1); if (body.A > 60) tryAxis(0, 0.7, true);
    let out = null;
    if (best) {
      const { t, uc, L, A, B, C, f, two } = best, c = Math.cos(t), s = Math.sin(t);
      const at = x => { const u = uc + x * L, v = A + B * x + C * x * x; return [mx + u * c - v * s, my + u * s + v * c]; };
      const pos = []; let span = 0;
      const row = []; const line = (a, b, tot, dv) => {
        const n = b - a, gap = n > 1 ? clamp((L * 0.82 - tot * f) / (n - 1), 0, 0.05 * f) : 0, sp = tot * f + gap * (n - 1); span = Math.max(span, sp); let u = -sp / 2;
        for (let i = a; i < b; i++) { const w = T.w[i], x = (u + w * f / 2) / L, p = at(x), q = at(x + 0.004); pos.push(p[0], p[1], q[0], q[1]); row.push(dv); u += w * f + gap; }
      };
      if (two) { const e = T.ch[T.brk] === '-' ? T.brk + 1 : T.brk; line(0, e, T.la, 0.54); if (e === T.brk) { pos.push(...at(0), ...at(0.004)); row.push(0); } line(T.brk + 1, T.ch.length, T.lb, -0.54); } else line(0, T.ch.length, T.total, 0);
      const m = at(0); out = { idx, f, pos, row, T, mx: m[0], my: m[1], nx: -s, ny: c, midw: best.midw, rows: two ? 2 : 1, span, italic, lat: unmill(m[1]) };
    }
    layCache.set(key, out); return out;
  }

  // ---------- view ----------
  let W = 1, H = 1, dpr = 1, mode = 'flat', year = 1500, sel = null, hov = null, hovLeaf = null, pad = { left: 0, right: 0, top: 0, bottom: 0 };
  const layers = { terrain: true, labels: true, emblems: true, events: true, rivers: true };
  const v = { lon: 20, lat: 24, zoom: 1 }; let evs = events, dead = false;
  const lis = {}; const emit = (t, d) => (lis[t] || []).forEach(f => f(d));
  const org = () => [(pad.left + W - pad.right) / 2, (pad.top + H - pad.bottom) / 2];
  const base1 = () => { const w = Math.max(80, W - pad.left - pad.right), h = Math.max(80, H - pad.top - pad.bottom); return mode === 'flat' ? Math.max(W / TAU, h / (YMAX - YMIN) * 0.92) : Math.min(w, h) * 0.455; };
  const S = () => base1() * v.zoom;
  const minZoom = () => mode === 'flat' ? Math.min(1, W / TAU / base1()) : 0.55, maxZoom = () => 5200 / base1();
  function clampView() {
    v.zoom = clamp(v.zoom, minZoom(), maxZoom()); v.lon = wrapLon(v.lon);
    if (mode === 'flat') { const s = S(), oy = org()[1]; let y = mill(v.lat); const hi = YMAX - (oy - pad.top) / s, lo = YMIN + (H - pad.bottom - oy) / s; y = lo > hi ? (lo + hi) / 2 : clamp(y, lo, hi); v.lat = unmill(y); }
    else v.lat = clamp(v.lat, -88, 88);
  }
  // Miller radians -> screen; returns false when behind the globe
  const out2 = [0, 0, 1]; let pj = null;
  function prep() { const [ox, oy] = org(), s = S(); pj = { ox, oy, s, cx: v.lon * RAD, cy: mill(v.lat), sp: Math.sin(v.lat * RAD), cp: Math.cos(v.lat * RAD), g: mode === 'globe' }; }
  function toScr(X, Y, o = out2) {
    if (!pj.g) { o[0] = pj.ox + (X - pj.cx) * pj.s; o[1] = pj.oy - (Y - pj.cy) * pj.s; o[2] = 1; return o; }
    const la = unmill(Y) * RAD, dl = X - pj.cx, cl = Math.cos(la), sl = Math.sin(la), cd = Math.cos(dl);
    o[0] = pj.ox + pj.s * cl * Math.sin(dl); o[1] = pj.oy - pj.s * (pj.cp * sl - pj.sp * cl * cd); o[2] = pj.sp * sl + pj.cp * cl * cd; return o;
  }
  function unproj(x, y) {
    prep(); const dx = (x - pj.ox) / pj.s, dy = (pj.oy - y) / pj.s;
    if (!pj.g) { const Y = pj.cy + dy; return Math.abs(Y) > YPOLE ? null : { lon: wrapLon((pj.cx + dx) * DEG), lat: unmill(Y) }; }
    const r2 = dx * dx + dy * dy; if (r2 > 1) return null; const z = Math.sqrt(1 - r2);
    return { lat: Math.asin(clamp(z * pj.sp + dy * pj.cp, -1, 1)) * DEG, lon: wrapLon((pj.cx + Math.atan2(dx, z * pj.cp - dy * pj.sp)) * DEG) };
  }

  // ---------- GL ----------
  let G = null;
  function initGL() {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    const tex = (img, unit, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    tex(reliefImg, 0, true); tex(coastImg, 1, true);
    G = { U: Object.fromEntries(['uRelief', 'uCoast', 'uA', 'uB', 'uRes', 'uOrg', 'uCen', 'uS', 'uGlobe', 'uMix', 'uTerrain', 'uTexW', 'uDpr', 'uDark', 'uWA', 'uWB'].map(n => [n, U(n)])), cur: { t: tex(null, 2), w: [0, 0, 1, 1] }, prev: { t: tex(null, 3), w: [0, 0, 1, 1] } };
    gl.uniform1i(G.U.uRelief, 0); gl.uniform1i(G.U.uCoast, 1); gl.uniform1i(G.U.uA, 2); gl.uniform1i(G.U.uB, 3); gl.uniform1f(G.U.uTexW, reliefW);
  }
  initGL();
  glc.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; });
  glc.addEventListener('webglcontextrestored', () => { dead = false; initGL(); win = null; kick(); });

  // ---------- political raster ----------
  const pc = document.createElement('canvas'), px = pc.getContext('2d'); let win = null, fade = 1, fadeT = 0, theme = null, dark = 0, darkTo = 0, darkT = 0, flash = null, shown = null; const stats = { raster: 0, upload: 0, overlay: 0, layout: 0 };
  const MAXW = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), MAXH = 2560;
  function wantWindow() {
    const s = S() * dpr, yc = mode === 'flat' ? mill(v.lat) : mill(clamp(v.lat, -78, 78)); let hw, hh, x = v.lon * RAD, y;
    if (mode === 'flat') { hw = W / 2 / S() + Math.abs(org()[0] - W / 2) / S(); hh = H / 2 / S() + Math.abs(org()[1] - H / 2) / S(); y = yc; }
    else { const r = Math.asin(clamp(Math.hypot(W, H) / 2 / S(), 0, 1)); const la0 = v.lat - r * DEG, la1 = v.lat + r * DEG; const top = mill(Math.min(la1, 84)), bot = mill(Math.max(la0, -60)); hw = (la1 > 80 || la0 < -80) ? PI : Math.min(PI, Math.asin(Math.min(1, Math.sin(r) / Math.cos(clamp(v.lat, -79, 79) * RAD))) + 0.02); if (r > 1.5) hw = Math.min(PI, Math.max(hw, 1.65)); hh = (top - bot) / 2; y = (top + bot) / 2; }
    return { x, y, hw, hh, d: s };
  }
  function raster(newYear) {
    const n = wantWindow(), mg = 1.45; let hw = Math.min(PI, n.hw * mg), y1 = Math.min(YMAX + 0.12, n.y + n.hh * mg), y0 = Math.max(YMIN - 0.1, n.y - n.hh * mg);
    if (y1 <= y0) { y0 = YMIN; y1 = YMAX; }
    if (hw > 2.4) hw = PI; const hh = (y1 - y0) / 2, cy = (y0 + y1) / 2, cx = n.x;
    const d = Math.min(n.d, MAXW / (2 * hw), MAXH / (2 * hh)), w = Math.max(2, Math.round(2 * hw * d)), h = Math.max(2, Math.round(2 * hh * d));
    const t0 = performance.now(), s = stateAt(year), L = lines(s); stats.lines = performance.now() - t0;
    if (pc.width !== w || pc.height !== h) { pc.width = w; pc.height = h; } else { px.setTransform(1, 0, 0, 1, 0, 0); px.clearRect(0, 0, w, h); }
    const k = d / dpr; // css px per radian
    const lw = d => d / k; px.lineJoin = 'round'; px.lineCap = 'butt';
    for (let off = -1; off <= 1; off++) {
      const ox = off * TAU; if (ox - PI - 0.05 > cx + hw || ox + PI + 0.05 < cx - hw) continue;
      px.setTransform(d, 0, 0, -d, (ox - cx + hw) * d, (cy + hh) * d); px.globalCompositeOperation = 'source-over';
      const X0 = cx - hw - ox, X1 = cx + hw - ox;
      for (const g of s.roots) {
        const fill = tint(g.idx, sel !== null && g.idx !== sel && !g.recs.some(r => r.n === sel));
        px.fillStyle = fill; let path = null, one = null;
        for (const r of g.recs) { const b = info(r); if (b.x1 * RAD < X0 || b.x0 * RAD > X1 || mill(b.y1) < y0 || mill(b.y0) > y1) continue; if (!one) one = recPath(r); else { if (!path) { path = new Path2D(one); } path.addPath(recPath(r)); } }
        if (one) px.fill(path || one);
      }
      if (world && world.pats) for (const [who, rs] of world.pats) { // stripes in the colour of the power that has influence there
        const path = new Path2D(); for (const r of rs) { const b = info(r); if (b.x1 * RAD < X0 || b.x0 * RAD > X1) continue; path.addPath(recPath(r)); }
        const u = dpr * 5, c = document.createElement('canvas'); c.width = c.height = Math.round(u * 2); const q = c.getContext('2d'), z = c.width; q.strokeStyle = land(who); q.lineWidth = z * 0.36; q.beginPath(); for (const o of [-z, 0, z]) { q.moveTo(o - 2, z + 2); q.lineTo(o + z + 2, -2); } q.stroke();
        const pt = px.createPattern(c, 'repeat'); pt.setTransform(new DOMMatrix().scale(1 / d, 1 / d)); px.fillStyle = pt; px.globalAlpha = 0.6; px.fill(path); px.globalAlpha = 1;
      }
      px.globalCompositeOperation = 'source-atop'; const zf = clamp(k / 420, 0.55, 1.7);
      
      if (layers.rivers) { px.strokeStyle = 'rgba(50,85,110,.22)'; px.lineWidth = lw(clamp(k / 900, 0.35, 1.3)); px.stroke(riverPath); }
      px.globalCompositeOperation = 'source-over';
      if (layers.rivers) { px.strokeStyle = night() ? 'rgba(90,115,140,.22)' : 'rgba(105,145,165,.40)'; px.stroke(riverPath); }
      px.strokeStyle = night() ? 'rgba(12,17,24,.35)' : 'rgba(255,250,238,.4)'; px.lineWidth = lw(0.7 * zf); if (!world || !world.plain) px.stroke(L.inner);
      px.strokeStyle = night() ? 'rgba(12,17,24,.9)' : 'rgba(255,251,241,.92)'; px.lineWidth = lw(clamp(1.2 * zf, 0.8, 1.9)); px.stroke(L.outer);
      if (theme && theme.side) { const F = front(s); px.lineCap = 'round'; for (const [w, c] of [[9, 'rgba(255,226,160,.13)'], [5, 'rgba(255,226,160,.22)'], [1.9, '#fff3d6']]) { px.lineWidth = lw(w * clamp(zf, 0.7, 1.4)); px.strokeStyle = c; px.stroke(F); } px.lineCap = 'butt'; }
    }
    const t1 = performance.now();
    if (newYear) { const t = G.prev; G.prev = G.cur; G.cur = t; }
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, G.cur.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    if (G.cur.tw === w && G.cur.th === h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pc); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pc);
    G.cur.tw = w; G.cur.th = h; G.cur.w = [cx, cy, hw, hh]; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    win = { cx, cy, hw, hh, d, want: n.d, key: s.key, theme: theme && theme.key, sel, mode, rivers: layers.rivers }; stats.raster = t1 - t0; stats.upload = performance.now() - t1;
  }
  function covered() {
    if (!win) return false; const n = wantWindow(), dx = Math.abs(near(n.x, win.cx) - win.cx);
    if (win.hw < 3.1 && dx + n.hw > win.hw + 1e-6) return false;
    if (Math.min(YMAX, n.y + n.hh) > win.cy + win.hh + 1e-3 || Math.max(YMIN, n.y - n.hh) < win.cy - win.hh - 1e-3) return false;
    return true;
  }

  // ---------- emblems ----------
  const medal = new Map();
  // a theme gives chosen states a colour of their own and sets everyone else back into the dark
  const night = () => !!theme && !theme.light; // a light theme keeps every colour but washes out the states outside the story
  const land = idx => theme ? (theme.of.get(idx) || (theme.light ? [mix(P[idx][9], '#ece5d6', 0.66)] : theme.rest))[0] : P[idx][9], ink = idx => theme ? (theme.of.get(idx) || (theme.light ? [0, P[idx][10]] : theme.rest))[1] : P[idx][10], quiet = idx => !!theme && !theme.of.has(idx);
  const tint = (idx, faded) => faded ? mix(land(idx), night() ? '#20262e' : '#efe9dc', 0.64) : land(idx);
  function medallion(idx) {
    let m = medal.get(idx); if (m) return m.ok ? m.c : null; m = { ok: false }; medal.set(idx, m); if (!emblem || !P[idx][11]) return null;
    const dark = land(idx);
    let svg = emblem(idx) || ''; if (!svg) return null;
    svg = svg.replace(/var\(--cut[^)]*\)/g, dark).replace(/currentColor/g, ink(idx)); if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    svg = svg.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height)="[^"]*"/g, '')} width="160" height="160">`);
    const im = new Image(); im.onload = () => {
      const N = 160, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high';
      q.beginPath(); q.arc(80, 80, 78, 0, TAU); q.fillStyle = night() ? '#0f151d' : '#fff'; q.fill(); q.beginPath(); q.arc(80, 80, 72, 0, TAU); q.fillStyle = dark; q.fill();
      q.drawImage(im, 16, 16, 128, 128); m.c = c; m.ok = true; ovDirty = true; kick();
    }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return null;
  }

  // ---------- symbols set straight on the land ----------
  const symbols = new Map(), poles = new Map(), PN = 120, pcv = document.createElement('canvas'); pcv.width = pcv.height = PN + 8; const pcx = pcv.getContext('2d', { willReadFrequently: true });
  function symbol(idx, faded) {
    const id = P[idx][11], field = tint(idx, faded), color = faded ? mix(land(idx), '#151a2d', 0.3) : ink(idx), k = id + field + color; let m = symbols.get(k); if (m) return m.c; symbols.set(k, m = { c: null });
    let svg = emblem(idx).replace(/var\(--cut[^)]*\)/g, field).replace(/currentColor/g, color); if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    svg = svg.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|fill)="[^"]*"/g, '')} width="384" height="384" fill="${color}">`);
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
    if (quiet(idx)) { alpha *= 0.62; min = 1e9; } const bare = !emblem || !P[idx][11] || !layers.emblems || quiet(idx); if (bare && !layers.labels) return false; const c = pole(body), X = pj.g ? c.x : near(c.x, pj.cx); toScr(X, c.y, pos); const x = pos[0], y = pos[1]; if (pj.g && pos[2] < 0.42) return false;
    let loc = pj.s; if (pj.g) { toScr(X + 0.01, c.y, pos2); const a = Math.hypot(pos2[0] - x, pos2[1] - y); toScr(X, c.y + 0.01, pos2); loc = Math.min(a, Math.hypot(pos2[0] - x, pos2[1] - y)) * 100; }
    const R = c.r * loc; if (R < (bare ? 40 : min) || x < -R || x > W + R || y < -R || y > H + R) return false;
    const T = textOf(idx, false), f = clamp(R * 0.2, 11.5, 24), two = T.brk > 0 && T.total * f > 1.5 * R, e = T.brk > 0 && T.ch[T.brk] === '-' ? T.brk + 1 : T.brk;
    const rows = !layers.labels ? [] : two ? [T.ch.slice(0, e).join(''), T.ch.slice(T.brk + 1).join('')] : [T.ch.join('')], th = rows.length * f * 1.1;
    const S = bare ? 0 : Math.min(1.8 * R - th, 240, Math.min(W, H) * 0.34); if (!bare && S < 24) return false;
    const top = y - (S + th) / 2, bx = bare ? [] : [[x - S * 0.42, top + S * 0.06, x + S * 0.42, top + S * 0.96]], ws = two ? [T.la, T.lb] : [T.total];
    rows.forEach((_, i) => bx.push([x - ws[i] * f / 2, top + S + f * 1.1 * i, x + ws[i] * f / 2, top + S + f * 1.1 * (i + 1)])); const hit = b => boxes.some(q => !q.pin && b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]); if (bx.some(hit)) return false; // event dots may sit on a symbol
    const im = bare ? null : symbol(idx, faded); if (!im && !bare) return false; for (const b of bx) boxes.push([b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]);
    ctx.globalAlpha = alpha; if (im) ctx.drawImage(im, x - S / 2, top, S, S); const dark = lum(tint(idx, faded)) > 0.54;
    ctx.font = `600 ${f}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = f * 0.17; ctx.strokeStyle = dark ? 'rgba(255,255,255,.5)' : 'rgba(18,24,40,.6)'; ctx.fillStyle = dark ? INK : CREAM;
    rows.forEach((s, i) => { const v = top + S + f * (0.55 + 1.1 * i); ctx.strokeText(s, x, v); ctx.fillText(s, x, v); }); ctx.globalAlpha = 1; return true;
  }

  // ---------- event pins ----------
  const PIN = { battle: '#a3312b', founding: '#2f6d55', fall: '#4b4650', discovery: '#2a6a8a', building: '#9a6b2c', culture: '#7a4b86', faith: '#b08a2e', disaster: '#6d2f1e', politics: '#37507f' };
  function icon(k, x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.scale(r / 10, r / 10); ctx.strokeStyle = ctx.fillStyle = CREAM; ctx.lineWidth = 1.7; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); const m = (...a) => { ctx.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]); };
    if (k === 'battle') { m(-4.5, -4.5, 4, 4); m(4.5, -4.5, -4, 4); m(-5, 2, -2, 5); m(5, 2, 2, 5); ctx.stroke(); }
    else if (k === 'founding') { m(-3, 5.5, -3, -5.5); ctx.stroke(); ctx.beginPath(); m(-3, -5, 5, -2.6, -3, 0); ctx.fill(); }
    else if (k === 'fall') { m(-5, 5, 5, 5); m(-3, 5, -3, -1, -1, -3); m(2.6, 5, 2.6, 1.5); m(-4.5, -4.5, -1, -5); ctx.stroke(); }
    else if (k === 'discovery') { for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? 2 : 6.2; ctx.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } ctx.closePath(); ctx.fill(); }
    else if (k === 'building') { m(-5.5, -2, 0, -5.5, 5.5, -2); ctx.closePath(); ctx.fill(); ctx.beginPath(); m(-4, -1, -4, 4); m(0, -1, 0, 4); m(4, -1, 4, 4); m(-5.5, 5, 5.5, 5); ctx.stroke(); }
    else if (k === 'culture') { m(-5, 5, 4.5, -5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-3, 3); ctx.quadraticCurveTo(-3, -4, 5, -5.5); ctx.quadraticCurveTo(4.5, 2, -3, 3); ctx.fill(); }
    else if (k === 'faith') { for (let i = 0; i < 8; i++) { const a = i * PI / 4; m(Math.cos(a) * 3.6, Math.sin(a) * 3.6, Math.cos(a) * 6, Math.sin(a) * 6); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill(); }
    else if (k === 'disaster') { ctx.moveTo(0, -6); ctx.quadraticCurveTo(5.5, 0, 3.6, 3.6); ctx.quadraticCurveTo(0, 7, -3.6, 3.6); ctx.quadraticCurveTo(-5, 1, -2, -1.5); ctx.quadraticCurveTo(-0.5, -3, 0, -6); ctx.fill(); }
    else { ctx.rect(-3.8, -5, 7.6, 10); ctx.stroke(); ctx.beginPath(); m(-1.8, -2, 1.8, -2); m(-1.8, 0.6, 1.8, 0.6); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- glyph sprites: text with its halo, pre-drawn at four sizes ----------
  const SZ = [18, 34, 64, 112];
  function sprite(ch, w, italic, dark, z) {
    const k = ch + (italic ? 1 : 0) + (dark ? 1 : 0) + z; let c = sprites.get(k); if (c) return c; const e = SZ[z], hw = Math.ceil((w * 0.5 + 0.35) * e), hh = Math.ceil(0.8 * e);
    c = document.createElement('canvas'); c.width = 2 * hw; c.height = 2 * hh; const q = c.getContext('2d'); q.font = `${italic ? '500' : '600'} ${e}px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
    q.strokeStyle = dark ? 'rgba(255,255,255,.5)' : 'rgba(18,30,35,.62)'; q.lineWidth = e * (z ? 0.13 : 0.18); q.strokeText(ch, hw, hh + e * 0.05); q.fillStyle = dark ? INK : CREAM; q.fillText(ch, hw, hh + e * 0.05); sprites.set(k, c); return c;
  }

  // ---------- overlay ----------
  let boxes = [], pins = [], ovDirty = true; const pos = [0, 0, 1], pos2 = [0, 0, 1];
  const free = (a, b, c, d) => { for (const q of boxes) if (a < q[2] && c > q[0] && b < q[3] && d > q[1]) return false; return true; };
  function outline(g, style) {
    const run = p => {
      if (!pj.g) {
        const path = new Path2D(); for (const r of g.recs) path.addPath(recPath(r));
        ctx.save(); for (let o = -1; o <= 1; o++) { const ox = pj.ox + (o * TAU - pj.cx) * pj.s; if (ox + PI * pj.s < 0 || ox - PI * pj.s > W) continue; ctx.setTransform(dpr * pj.s, 0, 0, -dpr * pj.s, dpr * ox, dpr * (pj.oy + pj.cy * pj.s)); for (const [w, c] of style) { ctx.lineWidth = w / pj.s; ctx.strokeStyle = c; ctx.stroke(path); } } ctx.restore(); return;
      }
      ctx.beginPath(); for (const r of g.recs) for (const pl of r.polys) for (const ring of pl) { let pen = false, lx = 0, ly = 0; eachPt(ring, (a, i) => { toScr(a.X[i], a.Y[i], pos); if (pos[2] <= 0) { pen = false; return; } if (!pen) { ctx.moveTo(pos[0], pos[1]); pen = true; } else if (Math.abs(pos[0] - lx) + Math.abs(pos[1] - ly) > 0.7) ctx.lineTo(pos[0], pos[1]); else return; lx = pos[0]; ly = pos[1]; }); }
      for (const [w, c] of style) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
    }; ctx.lineJoin = 'round'; run();
  }
  const groupOf = (s, idx) => { const g = s.byRoot.get(idx); if (g) return g; const r = s.list.filter(r => r.n === idx); return r.length ? { idx, recs: r, area: r.reduce((a, b) => a + b.area, 0) } : null; };
  // Names off: the emblem stands alone in the middle of its state
  function drawEmblem(L, x, y, alpha, loc) {
    const mid = L.midw * loc, r = clamp(mid * 0.3, 11, 18); if (mid < 2 * r * 0.8 || x < -r || x > W + r || y < -r || y > H + r || !free(x - r, y - r, x + r, y + r)) return false;
    const m = medallion(L.idx); if (!m) return false; boxes.push([x - r - 2, y - r - 2, x + r + 2, y + r + 2]);
    ctx.globalAlpha = alpha; ctx.drawImage(m, x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; return true;
  }
  function drawLabel(L, col, alpha, wantMedal) {
    const X = pj.g ? L.mx : near(L.mx, pj.cx); toScr(X, L.my, pos); const off = X - L.mx, cx = pos[0], cy = pos[1];
    if (pj.g && pos[2] < 0.42) return false;
    let loc = pj.s, nx = L.nx, ny = -L.ny;
    if (pj.g) { // local scale along and across the baseline on the sphere
      toScr(X + L.ny * 0.01, L.my - L.nx * 0.01, pos2); const al = Math.hypot(pos2[0] - cx, pos2[1] - cy) * 100; toScr(X + L.nx * 0.01, L.my + L.ny * 0.01, pos2); const ac = Math.hypot(pos2[0] - cx, pos2[1] - cy) * 100;
      nx = (pos2[0] - cx) / (ac / 100); ny = (pos2[1] - cy) / (ac / 100); loc = Math.min(al, ac * 1.1);
    }
    if (!layers.labels) return wantMedal && drawEmblem(L, cx, cy, alpha, loc);
    const raw = L.f * loc, minf = 11.5; if (raw < minf * (L.italic ? 0.9 : L.top ? 0.22 : 0.5)) return false;
    const spanPx = L.span * loc; if (cx + spanPx < 0 || cx - spanPx > W || cy + spanPx < 0 || cy - spanPx > H) return false;
    const cap = L.italic ? 13 : 24, f = raw < minf ? minf : raw > cap ? cap + (raw - cap) * 0.06 : raw;
    // keep the word readable when the state fills the screen
    const shrink = f / raw, n = L.T.ch.length;
    const r = clamp(f * 0.5 + 5, 11, 18), midPx = L.midw * loc; let md = wantMedal && !quiet(L.idx) && layers.emblems && midPx > f * 1.05 * L.rows + 2 * r + 4 && f > 10.5 ? medallion(L.idx) : null;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const sh = md ? r + 1 : 0, G2 = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const bx = [];
    for (let i = 0; i < n; i++) {
      const j = i * 4, ax = L.mx + (L.pos[j] - L.mx) * shrink + off, ay = L.my + (L.pos[j + 1] - L.my) * shrink; toScr(ax, ay, pos); if (pos[2] <= 0.12) return false;
      toScr(ax + L.pos[j + 2] - L.pos[j], ay + L.pos[j + 3] - L.pos[j + 1], pos2);
      const dv = L.row[i] * f - sh, gx = pos[0] + nx * dv, gy = pos[1] + ny * dv; G2.push(gx, gy, Math.atan2(pos2[1] - pos[1], pos2[0] - pos[0])); if (L.T.ch[i] === ' ') continue;
      const q = f * 0.46; bx.push([gx - q, gy - q, gx + q, gy + q]); x0 = Math.min(x0, gx); x1 = Math.max(x1, gx); y0 = Math.min(y0, gy); y1 = Math.max(y1, gy);
    }
    for (const b of bx) if (!free(...b)) return false;
    const eo = f * (L.rows > 1 ? 1.04 : 0.5) + 1, ex = cx + nx * eo, ey = cy + ny * eo; if (md) { if (!free(ex - r, ey - r, ex + r, ey + r)) md = null; else bx.push([ex - r, ey - r, ex + r, ey + r]); }
    for (const b of bx) boxes.push([b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]);
    const dark = lum(col) > 0.54; ctx.globalAlpha = alpha * (quiet(L.idx) ? 0.62 : 1) * (pj.g ? clamp((toScr(L.mx, L.my, pos)[2] - 0.42) * 6, 0, 1) : 1);
    const D = dpr, z = f * D < 17 ? 0 : f * D < 33 ? 1 : f * D < 62 ? 2 : 3, q = f / SZ[z] * D;
    for (let i = 0; i < n; i++) { const c = L.T.ch[i]; if (c === ' ') continue; const a = G2[i * 3 + 2], ca = Math.cos(a) * q, sa = Math.sin(a) * q, im = sprite(c, L.T.w[i], L.italic, dark, z); ctx.setTransform(ca, sa, -sa, ca, G2[i * 3] * D, G2[i * 3 + 1] * D); ctx.drawImage(im, -im.width / 2, -im.height / 2); }
    ctx.setTransform(D, 0, 0, D, 0, 0); if (md) ctx.drawImage(md, ex - r, ey - r, 2 * r, 2 * r); ctx.globalAlpha = 1; return true;
  }
  function overlay() {
    const t0 = performance.now(); prep(); const s = stateAt(year); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); boxes = []; pins = [];
    if (flash && !pj.g) { // land that has just changed hands lights up and fades
      const q = clamp((performance.now() - flash.t) / 1700, 0, 1); ctx.save(); ctx.fillStyle = `rgba(255,246,220,${0.8 * (1 - q) * (1 - q)})`;
      for (let o = -1; o <= 1; o++) { const ox = pj.ox + (o * TAU - pj.cx) * pj.s; if (ox + PI * pj.s < 0 || ox - PI * pj.s > W) continue; ctx.setTransform(dpr * pj.s, 0, 0, -dpr * pj.s, dpr * ox, dpr * (pj.oy + pj.cy * pj.s)); ctx.fill(flash.path); } ctx.restore();
    }
    if (hov !== null && hov !== sel) { const g = groupOf(s, hov); if (g) outline(g, [[1.6, night() ? '#f4ead2' : '#151a2d']]); }
    const sg = sel !== null ? groupOf(s, sel) : null; if (sg) outline(sg, [[5, 'rgba(255,255,255,.9)'], [2, '#151a2d']]);
    // place important pins first so labels flow round them
    if (layers.events) {
      const show = evs.filter(e => e.weight >= (v.zoom > 3.2 ? 1 : v.zoom > 1.5 ? 2 : 3) || evs.length < 5).sort((a, b) => b.weight - a.weight);
      for (const e of show) { toScr(pj.g ? e.lon * RAD : near(e.lon * RAD, pj.cx), mill(e.lat), pos); if (pos[2] < 0.08 || pos[0] < -20 || pos[0] > W + 20 || pos[1] < -20 || pos[1] > H + 20) continue; const r = v.zoom > 2.2 ? 9 : 5, x = pos[0], y = pos[1]; if (!free(x - r, y - r, x + r, y + r)) continue; pins.push({ e, x, y, r }); boxes.push(Object.assign([x - r, y - r, x + r, y + r], { pin: true })); }
    }
    if (layers.labels || layers.emblems) {
      const loc = pj.s; let tl = 0;
      if (sg) { const bs = bodies(sg), big = drawAll(sg.idx, bs, false, 1), L = !big && layout(sg.idx, bs[0], false); if (L) drawLabel(L, tint(sg.idx), 1, true); }
      for (const g of s.roots) {
        if (sg && g.idx === sg.idx) continue; const bs = bodies(g); if (!bs.length || Math.max((bs[0].x1 - bs[0].x0) * RAD * loc, (bs[0].y1 - bs[0].y0) * RAD * loc) < 24) continue;
        if (drawAll(g.idx, bs, !!sg, sg ? 0.8 : 1)) continue; const t = performance.now(), L = layout(g.idx, bs[0], false); tl += performance.now() - t; if (L) L.top = s.roots.indexOf(g) < 8; if (L) drawLabel(L, tint(g.idx, !!sg), sg ? 0.7 : 1, v.zoom > 2.2 || s.roots.indexOf(g) < 5);
      }
      for (const g of s.roots) if (g.recs.length > 1 || g.recs[0].n !== g.idx) {
        const m = new Map(); for (const r of g.recs) if (r.n !== g.idx) { let q = m.get(r.n); if (!q) m.set(r.n, q = { idx: r.n, recs: [] }); q.recs.push(r); }
        for (const q of m.values()) { const b = bodies(q)[0]; if (!b || Math.max(b.x1 - b.x0, b.y1 - b.y0) * RAD * loc < 45) continue; const L = layout(q.idx, b, true); if (L) drawLabel(L, tint(g.idx, sg && g !== sg), sg && g !== sg ? 0.55 : 0.95, false); }
      }
      stats.layout = tl;
    }
    for (const p of pins) {
      const { e, x, y, r } = p; ctx.beginPath(); ctx.arc(x, y + 1.5, r + 1, 0, TAU); ctx.fillStyle = 'rgba(17,24,32,.18)'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = CREAM; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, TAU); ctx.fillStyle = r > 6 ? PIN[e.kind] || PIN.politics : '#151a2d'; ctx.fill(); if (r > 6) icon(e.kind, x, y, (r - 1.5) * 0.98); if (e.weight < 3 && v.zoom < 1.8) continue;
      ctx.font = `600 14px "Instrument Sans", "Segoe UI", sans-serif`; const w = ctx.measureText(e.title).width; for (const side of [1, -1]) { const a = side > 0 ? x + r + 4 : x - r - 4 - w; if (a < 4 || a + w > W - 4 || !free(a, y - 8, a + w, y + 8)) continue; boxes.push([a, y - 8, a + w, y + 8]); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.6; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.strokeText(e.title, a, y + 0.5); ctx.fillStyle = INK; ctx.fillText(e.title, a, y + 0.5); p.x1 = side > 0 ? a + w : x + r; p.x0 = side > 0 ? x - r : a; break; }
    }
    ovDirty = false; stats.overlay = performance.now() - t0;
  }

  // ---------- frame loop (runs only while something changes) ----------
  let raf = 0, last = 0, needYear = true, zt = null, zAt = null, fly = null, inert = null, viewDirty = true, settle = 0;
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function zoomAround(z, at) {
    const p = at && unproj(at[0], at[1]); v.zoom = clamp(z, minZoom(), maxZoom());
    if (p) for (let i = 0; i < 2; i++) { const q = unproj(at[0], at[1]); if (!q) break; v.lon += near((p.lon - q.lon) * RAD, 0) * DEG; if (mode === 'flat') v.lat = unmill(mill(v.lat) + mill(p.lat) - mill(q.lat)); else v.lat = clamp(v.lat + p.lat - q.lat, -88, 88); }
    clampView();
  }
  function frame(t) {
    raf = 0; if (dead) return; const dt = Math.min(50, Math.max(1, t - last)); last = t; let more = false;
    if (zt !== null) { const k = reducedMotion ? 1 : 1 - Math.exp(-dt / 70), z = v.zoom * Math.pow(zt / v.zoom, k); if (Math.abs(Math.log(zt / z)) < 0.002) { zoomAround(zt, zAt); zt = null; } else { zoomAround(z, zAt); more = true; } viewDirty = true; }
    if (inert) { const k = Math.exp(-dt / 260); pan(inert.x * dt, inert.y * dt); inert.x *= k; inert.y *= k; if (Math.hypot(inert.x, inert.y) < 0.02) inert = null; else more = true; viewDirty = true; }
    if (fly) { const q = clamp((t - fly.t) / fly.d, 0, 1), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; v.zoom = Math.exp(Math.log(fly.z0) + (Math.log(fly.z1) - Math.log(fly.z0)) * e - fly.dip * Math.sin(PI * e)); v.lon = fly.lon0 + fly.dl * e; v.lat = fly.lat0 + fly.dp * e; clampView(); if (q >= 1) fly = null; else more = true; viewDirty = true; }
    if (viewDirty) { clampView(); ovDirty = true; settle = t + 130; }
    const s = stateAt(year), n = win && wantWindow(), stale = !win || win.key !== s.key || win.theme !== (theme && theme.key) || win.sel !== sel || win.rivers !== layers.rivers;
    if (stale) { const fresh = win && !reducedMotion && needYear !== 'cut' && covered(); raster(!!fresh); if (fresh) { fade = 0; fadeT = t; } else fade = 1; ovDirty = true; }
    else if (!covered() || (n.d / win.want > 1.9)) { raster(false); fade = 1; }
    else if (Math.abs(Math.log(n.d / win.want)) > 0.12 || win.mode !== mode) { if (t > settle && !more) raster(false); else more = true; }
    needYear = false; const dk = night() ? 1 : 0; if (dark !== dk) { if (darkTo !== dk) { darkTo = dk; darkT = t; } dark = reducedMotion ? dk : clamp(dk ? (t - darkT) / 420 : 1 - (t - darkT) / 420, 0, 1); more = true; } else darkTo = dk;
    if (fade < 1) { fade = clamp((t - fadeT) / 250, 0, 1); if (fade < 1) more = true; }
    if (flash) { if (t - flash.t > 1700) flash = null; ovDirty = true; more = true; }
    draw(); if (ovDirty) overlay();
    if (viewDirty) { viewDirty = false; emit('view', { zoom: v.zoom, lon: v.lon, lat: v.lat }); }
    if (more) { if (!raf) raf = requestAnimationFrame(frame); }
  }
  function draw() {
    prep(); const U = G.U; gl.viewport(0, 0, glc.width, glc.height); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, G.prev.t); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, G.cur.t);
    gl.uniform2f(U.uRes, glc.width, glc.height); gl.uniform2f(U.uOrg, pj.ox * dpr, pj.oy * dpr); gl.uniform2f(U.uCen, pj.cx, pj.g ? v.lat * RAD : pj.cy); gl.uniform1f(U.uS, pj.s * dpr); gl.uniform1f(U.uGlobe, pj.g ? 1 : 0); gl.uniform1f(U.uMix, fade); gl.uniform1f(U.uTerrain, layers.terrain ? 1 : 0); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uDark, dark); gl.uniform4fv(U.uWA, G.prev.w); gl.uniform4fv(U.uWB, G.cur.w); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function pan(dx, dy) { const s = S(); if (mode === 'flat') { v.lon -= dx / s * DEG; v.lat = unmill(clamp(mill(v.lat) + dy / s, -2.2, 2.2)); } else { v.lon -= dx / s * DEG / Math.max(0.3, Math.cos(v.lat * RAD)); v.lat += dy / s * DEG; } clampView(); }

  // ---------- input ----------
  const ptr = new Map(); let moved = 0, track = [], pinch = null, lastTap = null;
  const loc = e => { const r = ovc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const at = (lon, lat) => { const s = stateAt(year); lon = wrapLon(lon); for (let i = s.roots.length - 1; i >= 0; i--) for (const r of s.roots[i].recs) { const b = info(r); if (lon < b.x0 || lon > b.x1 || lat < b.y0 || lat > b.y1) continue; for (let k = 0; k < r.polys.length; k++) { const q = b.ps[k]; if (lon >= q.x0 && lon <= q.x1 && lat >= q.y0 && lat <= q.y1 && inPoly(r.polys[k], lon, lat)) return { root: r.r, leaf: r.n, pat: r.pat ?? -1 }; } } return null; };
  const pinAt = (x, y) => { for (let i = pins.length - 1; i >= 0; i--) { const p = pins[i]; if (y > p.y - p.r - 3 && y < p.y + p.r + 3 && x > (p.x0 ?? p.x - p.r) - 3 && x < (p.x1 ?? p.x + p.r) + 3) return p; } return null; };
  function doHover(e) {
    const [x, y] = loc(e), pin = pinAt(x, y), q = pin ? null : unproj(x, y), h = q && at(q.lon, q.lat); ovc.style.cursor = pin || h ? 'pointer' : 'grab';
    const nh = h ? h.root : null; if (nh !== hov) { hov = nh; ovDirty = true; kick(); } const was = hovLeaf; hovLeaf = h ? h.leaf : null; if (h) emit('hover', { idx: h.root, leaf: h.leaf, pat: h.pat, x: e.clientX, y: e.clientY, lon: q.lon, lat: q.lat }); else if (was !== null) emit('hover', null);
  }
  const clearHover = () => { if (hov !== null || hovLeaf !== null) { hov = hovLeaf = null; ovDirty = true; kick(); emit('hover', null); } };
  ovc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; try { ovc.setPointerCapture(e.pointerId); } catch {} stage.focus({ preventScroll: true }); ptr.set(e.pointerId, loc(e)); fly = inert = null; if (ptr.size === 1) { moved = 0; track = [[e.timeStamp, ...loc(e)]]; } else { zt = null; moved = 99; const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  ovc.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) { if (e.pointerType !== 'touch') doHover(e); return; } const q = loc(e);
    if (ptr.size === 1) { moved += Math.hypot(q[0] - p[0], q[1] - p[1]); ptr.set(e.pointerId, q); if (moved < 5) return; ovc.style.cursor = 'grabbing'; clearHover(); zt = null; pan(q[0] - p[0], q[1] - p[1]); track.push([e.timeStamp, ...q]); if (track.length > 6) track.shift(); }
    else { const A = [...ptr.values()], m0 = [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2]; ptr.set(e.pointerId, q); const B = [...ptr.values()], m1 = [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2], d = Math.hypot(B[0][0] - B[1][0], B[0][1] - B[1][1]); pan(m1[0] - m0[0], m1[1] - m0[1]); if (pinch > 5 && d > 5) zoomAround(v.zoom * d / pinch, m1); pinch = d; }
    viewDirty = true; kick();
  });
  const up = e => {
    if (!ptr.delete(e.pointerId)) return; ovc.style.cursor = 'grab'; if (ptr.size) { moved = 99; track = []; return; } if (e.type === 'pointercancel') return;
    if (moved < 5) { const [x, y] = loc(e), pin = pinAt(x, y); if (lastTap && e.timeStamp - lastTap[0] < 320 && Math.hypot(x - lastTap[1], y - lastTap[2]) < 24) { lastTap = null; zt = clamp(v.zoom * 2, minZoom(), maxZoom()); zAt = [x, y]; kick(); return; } lastTap = [e.timeStamp, x, y]; if (pin) { emit('event', pin.e); return; } const q = unproj(x, y), h = q && at(q.lon, q.lat); emit('select', h ? { idx: h.root, leaf: h.leaf } : null); return; }
    if (!reducedMotion && track.length > 2) { const a = track[0], b = track[track.length - 1], dt = b[0] - a[0]; if (dt > 0 && e.timeStamp - b[0] < 60) { inert = { x: clamp((b[1] - a[1]) / dt, -3, 3), y: clamp((b[2] - a[2]) / dt, -3, 3) }; kick(); } }
  };
  ovc.addEventListener('pointerup', up); ovc.addEventListener('pointercancel', up); ovc.addEventListener('pointerleave', e => { if (!ptr.size) clearHover(); });
  ovc.addEventListener('wheel', e => { e.preventDefault(); fly = inert = null; const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 300 : 1); zt = clamp((zt ?? v.zoom) * Math.exp(-clamp(d, -240, 240) * (e.ctrlKey ? 0.009 : 0.0019)), minZoom(), maxZoom()); zAt = loc(e); kick(); }, { passive: false });
  stage.addEventListener('keydown', e => { if (e.target !== stage || e.ctrlKey || e.metaKey || e.altKey) return; const m = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key]; if (m) { fly = null; if (reducedMotion) pan(...m); else inert = { x: m[0] / 200, y: m[1] / 200 }; viewDirty = true; } else if (e.key === '+' || e.key === '=') api.zoomBy(1.6); else if (e.key === '-' || e.key === '_') api.zoomBy(1 / 1.6); else return; e.preventDefault(); kick(); });
  const resize = () => { const r = stage.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, devicePixelRatio || 1); for (const c of [glc, ovc]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } viewDirty = true; if (r.width) { raf && cancelAnimationFrame(raf); raf = 0; last = performance.now(); frame(last); } };

  // ---------- public ----------
  const shapeRecs = (idx, y) => groupOf(stateAt(y), idx);
  const api = {
    setYear(y, { animate = true } = {}) { y = Math.round(y); if (y === 0) y = 1; if (y === year && win) return; year = y; needYear = animate ? true : 'cut'; ovDirty = true; kick(); },
    /** Runs one frame now, for callers that cannot wait for the next animation frame. */
    flush() { if (raf) cancelAnimationFrame(raf); raf = 0; frame(performance.now()); },
    get year() { return year; }, get mode() { return mode; }, get view() { return { ...v }; }, stats,
    setMode(m) { if (m === mode) return; const s = S(), f = mode === 'flat'; fly = inert = zt = null; const full = v.zoom <= 1.15; mode = m; v.zoom = full ? 1 : clamp(s * (f ? 1 : 1) / base1(), 1, maxZoom()); clampView(); win = null; needYear = 'cut'; viewDirty = true; kick(); },
    flyTo({ lon = v.lon, lat = v.lat, zoom = v.zoom, duration = 1100 } = {}) {
      inert = zt = null; const z = clamp(zoom, minZoom(), maxZoom()); if (reducedMotion || duration <= 0) { v.lon = lon; v.lat = lat; v.zoom = z; clampView(); viewDirty = true; kick(); return; }
      const dl = near((lon - v.lon) * RAD, 0) * DEG, dp = lat - v.lat, far = Math.hypot(dl, dp) * RAD * base1() * Math.min(z, v.zoom) / Math.max(W, 1); fly = { t: performance.now(), d: duration, z0: v.zoom, z1: z, lon0: v.lon, lat0: v.lat, dl, dp, dip: Math.min(0.9, Math.max(0, far - 0.8) * 0.45) }; kick();
    },
    fitPolity(idx, y = year) {
      const g = shapeRecs(idx, y); if (!g) return false; const bs = bodies(g), M = bs[0]; if (!M) return false; let { x0, x1, y0, y1 } = M; for (const b of bs) if (b.A > M.A * 0.12) { const a0 = Math.min(x0, b.x0), a1 = Math.max(x1, b.x1); if (a1 - a0 < 110) { x0 = a0; x1 = a1; y0 = Math.min(y0, b.y0); y1 = Math.max(y1, b.y1); } }
      const w = Math.max(80, W - pad.left - pad.right), h = Math.max(80, H - pad.top - pad.bottom), Y0 = mill(y0), Y1 = mill(y1), lat = unmill((Y0 + Y1) / 2); const c = mode === 'globe' ? Math.cos(lat * RAD) : 1, hy = mode === 'globe' ? (y1 - y0) * RAD : Y1 - Y0;
      const s = Math.min(w * 0.72 / Math.max(0.03, (x1 - x0) * RAD * c), h * 0.72 / Math.max(0.03, hy)); api.flyTo({ lon: (x0 + x1) / 2, lat, zoom: clamp(s / base1(), 1, 9) }); return true;
    },
    /** Loads a province file made by tools/provinces.mjs. */
    async loadWorld(file) {
      if (packs.has(file)) return packs.get(file); const d = decode(await grab(new URL(file, base), () => {}), polities), k = arcs.length, id = 1e6 * (packs.size + 1);
      for (const a of d.arcs) { coastal(a); arcs.push(a); } for (const r of d.recs) { r.id += id; r.polys = r.polys.map(pl => pl.map(q => q.map(a => a < 0 ? ~(~a + k) : a + k))); }
      packs.set(file, d.recs); return d.recs;
    },
    /** Copies of the recorded pieces of land for a year, safe to give new owners. */
    piecesAt: y => recs.filter(r => r.from <= y && r.to >= y).map(r => ({ ...r })),
    /** Shows these pieces with new owners (-1: nobody) and, in pats, the power that has influence over each. Null brings the recorded borders back. */
    setWorld(pieces, owners, pats, { plain = true, keepNames = false } = {}) {
      if (pieces) {
        if (shown && shown.pieces === pieces && !reducedMotion) { const l = pieces.filter((r, i) => owners[i] >= 0 && owners[i] !== shown.owners[i]); if (l.length) { const path = new Path2D(); for (const r of l) path.addPath(recPath(r)); flash = { path, t: performance.now() }; } }
        shown = { pieces, owners };
        const m = new Map(); pieces.forEach((r, i) => { r.r = owners[i]; if (!keepNames) r.n = owners[i]; r.pat = pats ? pats[i] : -1; if (r.pat >= 0 && r.r >= 0) { if (!m.has(r.pat)) m.set(r.pat, []); m.get(r.pat).push(r); } });
        world = { recs: pieces.filter(r => r.r >= 0), key: 'w' + owners.join() + '/' + (pats || []).join(), s: null, plain, pats: m.size ? m : null };
      } else { world = null; shown = flash = null; }
      hov = hovLeaf = null; needYear = true; ovDirty = true; kick();
    },
    /** War room colours: of maps a state to [land, symbol], rest is for everyone else. Null brings the usual colours back. */
    setTheme(t) { if ((t && t.key) === (theme && theme.key)) return; theme = t; medal.clear(); needYear = true; ovDirty = true; kick(); },
    select(idx) { idx = idx ?? null; if (idx === sel) return; sel = idx; needYear = true; ovDirty = true; kick(); },
    visible: () => stateAt(year).roots.map(g => { const b = bodies(g)[0], L = b && layout(g.idx, b, false); return { idx: g.idx, area: g.area, lon: L ? wrapLon(L.mx * DEG) : b ? (b.x0 + b.x1) / 2 : 0, lat: L ? L.lat : b ? (b.y0 + b.y1) / 2 : 0 }; }),
    exists: (idx, y = year) => !!shapeRecs(idx, y), members: (idx, y = year) => { const g = stateAt(y).byRoot.get(idx); return g ? [...new Set(g.recs.map(r => r.n))] : []; },
    shape(idx, y = year, holes = false) { const g = shapeRecs(idx, y), o = []; if (g) for (const r of g.recs) for (const pl of r.polys) { const qs = (holes ? pl : [pl[0]]).map(ring => { const q = []; eachPt(ring, (a, i) => q.push([a.lon[i], a.lat[i]])); return q; }); o.push(holes ? qs : qs[0]); } return o; },
    at, pointAt(cx, cy) { const r = ovc.getBoundingClientRect(); return unproj(cx - r.left, cy - r.top); },
    setPadding(p) { pad = { ...pad, ...p }; viewDirty = true; kick(); }, setLayers(l) { Object.assign(layers, l); ovDirty = true; kick(); },
    setEvents(e) { if (e === evs || (e.length === evs.length && e.every((x, i) => x === evs[i]))) return; evs = e; ovDirty = true; kick(); },
    zoomBy(f) { fly = inert = null; zt = clamp((zt ?? v.zoom) * f, minZoom(), maxZoom()); zAt = org(); kick(); }, resetView() { api.flyTo({ lon: 20, lat: 24, zoom: 1 }); },
    redraw() { glyphs.clear(); layCache.clear(); sprites.clear(); win = null; needYear = 'cut'; ovDirty = true; kick(); }, on(t, f) { (lis[t] ||= []).push(f); return api; },
  };
  try { await Promise.race([Promise.all([document.fonts.load(`600 20px "Instrument Sans"`), document.fonts.load(`500 20px "Instrument Sans"`)]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  document.fonts.addEventListener?.('loadingdone', () => { glyphs.clear(); layCache.clear(); sprites.clear(); ovDirty = true; kick(); });
  const ro = new ResizeObserver(resize); ro.observe(stage); resize(); onProgress(1, 'Ready'); return api;
}
