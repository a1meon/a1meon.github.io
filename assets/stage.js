// 贯穿整页的六条缎带。滚动时依次变成：字标、四张软件截图、三幅图形、
// 一束半扭的带子、「关于」的绿色背景，最后回到字标。
// 带子转过的半圈数就是面的编号，每一面画什么由着色器里的 skin 决定。
const COLS = 6, ROWS = 72, PI = Math.PI;
const WORD = 0, SHOT = 2, PRINT = 6, LIME = 7, SIGN = 8;

const vertex = `#version 300 es
in vec2 p; uniform vec4 rect; uniform vec2 view; out vec2 q;
void main(){
  q=vec2(p.x*1.4,p.y*.5+.5);
  vec2 at=vec2(rect.x+rect.z*(q.x*.5+.5),rect.y+rect.w*(1.-q.y));
  gl_Position=vec4(at.x/view.x*2.-1.,1.-at.y/view.y*2.,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 q; out vec4 color;
uniform sampler2D turns, word; uniform sampler2DArray shots, prints;
uniform int col; uniform float edges[7]; uniform vec4 rect;
const vec3 PAPER=vec3(.969,.969,.957), INK=vec3(.039,.039,.043), LIMEC=vec3(.647,1.,.286);
float node(int r){ return texelFetch(turns,ivec2(col,clamp(r,0,${ROWS - 1})),0).r; }
vec2 turn(float v){
  float y=(1.-v)*float(${ROWS})-.5, i=floor(y), f=y-i; int r=int(i);
  float a=node(r-1), b=node(r), d=node(r+1), e=node(r+2), m=(d-a)*.5, n=(e-b)*.5, f2=f*f, f3=f2*f;
  return vec2((2.*f3-3.*f2+1.)*b+(f3-2.*f2+f)*m+(3.*f2-2.*f3)*d+(f3-f2)*n,
    -((6.*f2-6.*f)*b+(3.*f2-4.*f+1.)*m+(6.*f-6.*f2)*d+(3.*f2-2.*f)*n)*float(${ROWS}));
}
float strip(float x,float c,float w,float s){ return 1.-smoothstep(w,w+s,abs(x-c)); }
void main(){
  vec2 t=turn(q.y); float cs=cos(t.x), sn=sin(t.x), den=cs-q.x*sn*.22;
  if(den*cs<=0.) discard;
  float u=q.x/den, dx=abs(cs)/(den*den)/rect.z;
  // 平放时相邻两条要严丝合缝，边界上多留半个像素。
  if(abs(u)>1.+dx*step(.9999,abs(cs))) discard;
  u=clamp(u,-1.,1.);
  bool rear=cs<0.; int k=int(floor(t.x/${PI}+.5));
  float side=rear?-u:u, half_=rect.z*.5, dy=1./rect.w;
  float slope=u*sn/den*t.y*dy*.5;
  float flat_=smoothstep(0.,.35,1.-abs(cs)), a=mix(1.,smoothstep(0.,3.*dx,1.-abs(u)),smoothstep(0.,.02,flat_));
  float s=side*.5+.5; vec3 c;
  if(k<${SHOT}||k>=${SIGN}){
    float w=edges[col+1]-edges[col];
    a*=textureGrad(word,vec2(edges[col]+s*w,q.y),vec2(dx*w,0.),vec2(slope*w,dy)).a;
    c=k<${SHOT}?(rear?LIMEC:PAPER):(rear?PAPER:INK);
  }else if(k<${PRINT}) c=textureGrad(shots,vec3((float(col)+s)/6.,q.y,float(k-${SHOT})),vec2(dx/6.,0.),vec2(slope/6.,dy)).rgb;
  else if(k==${PRINT}) c=textureGrad(prints,vec3((float(col%2)+s)/2.,q.y,float(col/2)),vec2(dx/2.,0.),vec2(slope/2.,dy)).rgb;
  else c=LIMEC;
  if(a<.004) discard;
  vec3 n=normalize(vec3(-sn,-side*t.y*half_/rect.w,cs)); if(n.z<0.) n=-n;
  vec3 e=normalize(vec3(q.x*.35,(q.y-.5)*.5,1.)), m=reflect(-e,n);
  flat_=smoothstep(0.,.35,1.-n.z);
  float light=.10+.95*max(0.,dot(n,normalize(vec3(-.42,.5,.78))));
  light+=.55*strip(m.y+.35*m.x,.62,.05,.2)+.35*strip(m.x-.2*m.y,-.7,.04,.18);
  c=mix(c,c*light+vec3(.35)*strip(m.y+.35*m.x,.64,.01,.12)*flat_,flat_);
  color=vec4(c,1.)*a;
}`;

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;

// states：[{ turn, rects(), from, to }]，from 到 to 是停留的滚动范围。turn 可以是数字，也可以是 (c, v) => 半圈数。
export function stage(canvas, { image, edges, states, onmove }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error('WebGL2 unavailable');
  const angle = new Float32Array(COLS * ROWS), speed = new Float32Array(COLS * ROWS), sheetData = new Float32Array(COLS * ROWS);
  const moves = Array(COLS).fill(null), shots = [], prints = [];
  const small = innerWidth < 820, SW = small ? 960 : 1600, SH = small ? 600 : 1000, PS = 768;
  let U, sheet, layers = [], W = 1, H = 1, frame = 0, last = 0, pos = scrollY, rest = 3, home = true, busy = 0, rects = [];

  function make(unit, target, w, h, n) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, t);
    if (n) gl.texStorage3D(target, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h, n);
    for (const k of ['S', 'T']) gl.texParameteri(target, gl[`TEXTURE_WRAP_${k}`], gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, unit ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, unit ? gl.LINEAR : gl.NEAREST);
    const wide = gl.getExtension('EXT_texture_filter_anisotropic');
    if (unit && wide) gl.texParameterf(target, wide.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }
  const pad = document.createElement('canvas');
  function put(unit, i, source, w, h) {
    if (source.width !== w || source.height !== h) {
      pad.width = w; pad.height = h;
      const g = pad.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(source, 0, 0, w, h);
      source = pad;
    }
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    wake();
  }
  function boot() {
    const prog = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    U = Object.fromEntries(['rect', 'view', 'col', 'edges', 'turns', 'word', 'shots', 'prints'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    sheet = make(0, gl.TEXTURE_2D);
    make(1, gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    make(2, gl.TEXTURE_2D_ARRAY, SW, SH, 4);
    make(3, gl.TEXTURE_2D_ARRAY, PS, PS, 3);
    ['turns', 'word', 'shots', 'prints'].forEach((n, i) => gl.uniform1i(U[n], i));
    gl.uniform1fv(U.edges, edges);
    shots.forEach((s, i) => s && put(2, i, s, SW, SH));
    prints.forEach((s, i) => s && put(3, i, s, PS, PS));
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const k = Math.min(2, Math.max(1.5, devicePixelRatio), Math.sqrt(5e6 / (W * H)));
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }
  // 当前在哪两个状态之间，走了多少。
  function where(y) {
    let i = states.findLastIndex((s) => y >= s.from());
    i = Math.max(0, i);
    const a = states[i], b = states[i + 1];
    return b ? [i, clamp((y - a.to()) / Math.max(1, b.from() - a.to()))] : [i, 0];
  }
  const turnOf = (s, c, v) => (typeof s.turn === 'number' ? s.turn : s.turn(c, v));

  function step(dt, now, i, t) {
    let moving = 0;
    const a = states[i], b = states[i + 1] || a;
    for (let c = 0; c < COLS; c++) {
      const m = home ? moves[c] : null;
      if (m && now >= m.at && !m.from) m.from = angle.slice(c * ROWS, (c + 1) * ROWS);
      for (let r = 0; r < ROWS; r++) {
        const j = c * ROWS + r, v = (r + 0.5) / ROWS;
        const up = r ? angle[j - 1] : angle[j], down = r < ROWS - 1 ? angle[j + 1] : angle[j];
        let pull = (home ? 2600 : 1500) * (up + down - 2 * angle[j]);
        if (!home) {
          const k = ease(clamp(t * 1.9 - 0.9 * (0.09 * c + 0.55 * v)));
          pull += 420 * (mix(turnOf(a, c, v), turnOf(b, c, v), k) * PI - angle[j]) - 34 * speed[j];
        } else if (m?.from) {
          const k = ease(clamp((now - m.at - r * m.lag) / m.time));
          pull += 340 * (mix(m.from[r], m.to[r], k) - angle[j]) - 28 * speed[j];
        } else pull -= 13 * Math.sin(2 * angle[j]) + 2.6 * speed[j];
        speed[j] += pull * dt;
        moving = Math.max(moving, Math.abs(speed[j]));
      }
      for (let j = c * ROWS; j < (c + 1) * ROWS; j++) angle[j] += speed[j] * dt;
      if (m && now > m.at + m.time + ROWS * m.lag + 300) moves[c] = null;
    }
    return moving;
  }
  function paint(now) {
    frame = 0;
    if (document.hidden || gl.isContextLost()) return;
    const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
    last = now;
    pos += (scrollY - pos) * (1 - Math.exp(-14 * dt));
    if (Math.abs(scrollY - pos) < 0.4) pos = scrollY;
    const [i, t] = where(pos), atHome = i === 0 && t < 0.004;
    if (home && !atHome) {
      // 离开首屏前把多转的整圈去掉，两面颜色不变，之后才能接着往下转。
      for (let c = 0; c < COLS; c++) {
        const extra = Math.floor((angle[c * ROWS + (ROWS >> 1)] / PI + 0.25) / 2) * 2 * PI;
        for (let r = 0; r < ROWS; r++) angle[c * ROWS + r] -= extra;
        moves[c] = null;
      }
    }
    if (!home && atHome) for (let c = 0; c < COLS; c++) api.settle(c);
    home = atHome;
    let left = dt, moving = 0;
    while (left > 0) { const d = Math.min(0.004, left); moving = step(d, now - left * 1000, i, t); left -= d; }

    const top = canvas.getBoundingClientRect(), A = states[i].rects(), B = states[i + 1] && t > 0 ? states[i + 1].rects() : null;
    let shifted = 0;
    rects = A.map((x, c) => {
      const k = B ? ease(clamp(t * 1.3 - 0.06 * c)) : 0;
      const r = [0, 1, 2, 3].map((n) => (B ? mix(x[n], B[c][n], k) : x[n]));
      r[0] -= top.left; r[1] -= top.top;
      shifted = Math.max(shifted, ...r.map((n, z) => Math.abs(n - (rects[c]?.[z] ?? 1e9))));
      return r;
    });
    onmove?.(i, t);

    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) sheetData[r * COLS + c] = angle[c * ROWS + r];
    gl.activeTexture(gl.TEXTURE0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, COLS, ROWS, 0, gl.RED, gl.FLOAT, sheetData);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.view, W, H);
    for (let c = 0; c < COLS; c++) {
      const [x, y, w, h] = rects[c];
      if (w < 1 || h < 1 || y > H || y + h < 0) continue;
      gl.uniform1i(U.col, c);
      gl.uniform4f(U.rect, x, y, w, h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // 首屏的半圈扭转会极慢地滑动，停手 1.5 秒后就当作静止，不再重绘。
    if (moves.some(Boolean) || pos !== scrollY || shifted > 0.05) busy = now;
    rest = now === busy || (moving > 0.06 && !(home && now - busy > 1500 && moving < 0.6)) ? 3 : rest - 1;
    if (rest <= 0) speed.fill(0);
    if (rest > 0) frame = requestAnimationFrame(paint); else last = 0;
  }
  function wake() { rest = 3; if (!frame) frame = requestAnimationFrame(paint); }
  function go(c, f, { wait = 0, time = 900, lag = 7 } = {}) {
    moves[c] = { at: performance.now() + wait, time, lag, to: Float32Array.from({ length: ROWS }, (_, r) => f((r + 0.5) / ROWS)), from: null };
    wake();
  }

  const api = {
    wake,
    shot(i, img) { shots[i] = img; put(2, i, img, SW, SH); },
    print(i, img) { prints[i] = img; put(3, i, img, PS, PS); },
    // 首屏的静止姿势：M 和 O 留半圈扭转。
    settle(c, o) {
      const base = Math.round(angle[c * ROWS] / (2 * PI)) * 2 * PI, twist = { 2: 0.54, 4: 0.46 }[c];
      go(c, (v) => base + (twist && v > twist ? PI : 0), o);
    },
    flip(c) { const base = moves[c]?.to[0] ?? Math.round(angle[c * ROWS + (ROWS >> 1)] / PI) * PI; go(c, () => base + PI, { time: 700 }); },
    hit(x, y) { return rects.findIndex((r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]); },
    push(x, y, force, reach = 0.09) {
      const c = api.hit(x, y);
      if (c < 0) return;
      const v = (y - rects[c][1]) / rects[c][3];
      for (let r = 0; r < ROWS; r++) { const d = ((r + 0.5) / ROWS - v) / reach; speed[c * ROWS + r] += force * Math.exp(-d * d); }
      busy = performance.now();
      wake();
    },
    kick(force) { for (let c = 0; c < COLS; c++) for (let r = 40; r < ROWS; r++) speed[c * ROWS + r] += (c % 2 ? -1 : 1) * force * ((r - 40) / 32); wake(); },
    get home() { return home; },
  };
  boot();
  angle.fill(-PI);
  if (scrollY < 10) for (let c = 0; c < COLS; c++) go(c, (v) => (({ 2: 0.54, 4: 0.46 })[c] < v ? PI : 0), { wait: 250 + c * 110, time: 1000, lag: 8 });
  new ResizeObserver(resize).observe(canvas);
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { boot(); resize(); });
  resize();
  return api;
}
