// 扭转缎带：每一列是一串由上到下首尾相连的横条，相邻横条之间有扭力。
// 横条的角度在 CPU 上积分，着色器按角度把字或图画成带透视的缎带。
const ROWS = 72;

const vertex = `#version 300 es
in vec2 p; out vec2 at;
void main(){ at=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

const fragment = `#version 300 es
precision highp float;
in vec2 at; out vec4 color;
uniform sampler2D turns, front, back;
uniform vec4 box;        // 缎带区域：左、下、宽、高（占画布的比例）
uniform vec2 size;       // 画布像素
uniform float cols, edges[9], depth, picture, show, frontRatio, backRatio;
uniform vec3 ink, tint;

float node(int c,int r){ return texelFetch(turns,ivec2(c,clamp(r,0,${ROWS - 1})),0).r; }
// 三次插值，让角度和它的斜率都连续。
vec2 turn(int c,float v){
  float y=(1.-v)*float(${ROWS})-.5, i=floor(y), f=y-i; int r=int(i);
  float a=node(c,r-1), b=node(c,r), d=node(c,r+1), e=node(c,r+2);
  float m=(d-a)*.5, n=(e-b)*.5, f2=f*f, f3=f2*f;
  float t=(2.*f3-3.*f2+1.)*b+(f3-2.*f2+f)*m+(3.*f2-2.*f3)*d+(f3-f2)*n;
  float s=(6.*f2-6.*f)*b+(3.*f2-4.*f+1.)*m+(6.*f-6.*f2)*d+(3.*f2-2.*f)*n;
  return vec2(t,-s*float(${ROWS}));
}
float strip(float x,float c,float w,float s){ return 1.-smoothstep(w,w+s,abs(x-c)); }

void main(){
  vec2 q=(at-box.xy)/box.zw;
  color=vec4(0.);
  if(q.y<0.||q.y>1.) return;
  float aspect=box.z*size.x/(box.w*size.y);
  int home=0;
  for(int i=0;i<int(cols);i++) if(q.x>=edges[i]) home=i;
  float best=-1e9;
  for(int k=-1;k<=1;k++){
    int c=home+k; if(c<0||c>=int(cols)) continue;
    float l=edges[c], r=edges[c+1], half_=(r-l)*.5, x=(q.x-l-half_)/half_;
    vec2 t=turn(c,q.y);
    float cs=cos(t.x), sn=sin(t.x), den=cs-x*sn*depth;
    if(den*cs<=0.) continue;
    float u=x/den, z=u*sn;
    if(abs(u)>1.||z<best) continue;
    bool rear=cs<0.; if(rear) u=-u;
    float dx=abs(cs)/(den*den)/(half_*box.z*size.x), dy=1./(box.w*size.y);
    float slope=u*sn/den*t.y*dy;
    vec2 uv; vec4 s;
    if(picture>.5){
      uv=vec2(u*.5+.5,q.y);
      vec2 gx=vec2(dx*.5,0.), gy=vec2(slope*.5,dy);
      s=rear?textureGrad(back,uv,gx,gy):textureGrad(front,uv,gx,gy);
      s.a=smoothstep(0.,1.5*dx,1.-abs(u));
    }else{
      uv=vec2(l+half_+u*half_,q.y);
      s=textureGrad(front,uv,vec2(dx*half_,0.),vec2(slope*half_,dy));
      s=vec4(rear?tint:ink,s.a);
    }
    if(s.a<.004) continue;
    // 扭转曲面的真实法线，u 离轴越远，上下倾得越多。
    float bend=t.y*half_*aspect;
    vec3 n=normalize(vec3(-sn,-(rear?-u:u)*bend,cs)); if(n.z<0.) n=-n;
    vec3 e=normalize(vec3(x*.35,(q.y-.5)*.5,1.));
    vec3 m=reflect(-e,n);
    float flat_=smoothstep(.0,.35,1.-n.z);
    float light=.10+.95*max(0.,dot(n,normalize(vec3(-.42,.5,.78))));
    light+=.55*strip(m.y+.35*m.x,.62,.05,.2)+.35*strip(m.x-.2*m.y,-.7,.04,.18);
    vec3 lit=s.rgb*light+vec3(.35)*strip(m.y+.35*m.x,.64,.01,.12)*flat_;
    vec3 rgb=mix(s.rgb,lit,flat_);
    color=vec4(rgb,1.)*s.a*show; best=z;
  }
}`;

function program(gl) {
  const p = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return p;
}

// edges：各列边界（0 到 1）。layout(w, h)：缎带在画布里的位置，像素，左上角为原点。
export function ribbon(canvas, { edges = [0, 1], picture = false, layout, ink = [0.97, 0.97, 0.957], tint = [0.647, 1, 0.286], depth = 0.24, still = false }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error('WebGL2 unavailable');
  const cols = edges.length - 1;
  const angle = new Float32Array(cols * ROWS), speed = new Float32Array(cols * ROWS);
  const moves = Array(cols).fill(null);
  const wide = gl.getExtension('EXT_texture_filter_anisotropic');
  let prog, U, sheet, tex = [], box = { x: 0, y: 0, w: 1, h: 1 }, last = 0, frame = 0, seen = true, awake = 2, dead = false;
  const sources = [null, null];

  function boot() {
    prog = program(gl);
    gl.useProgram(prog);
    U = (n) => gl.getUniformLocation(prog, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    sheet = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sheet);
    for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], gl.NEAREST);
    for (const k of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_WRAP_${k}`], gl.CLAMP_TO_EDGE);
    tex = [gl.createTexture(), gl.createTexture()];
    gl.uniform1i(U('turns'), 0);
    gl.uniform1i(U('front'), 1);
    gl.uniform1i(U('back'), 2);
    gl.uniform1f(U('cols'), cols);
    gl.uniform1fv(U('edges'), [...edges, ...Array(9 - edges.length).fill(1)]);
    gl.uniform1f(U('depth'), depth);
    gl.uniform1f(U('picture'), picture ? 1 : 0);
    gl.uniform1f(U('show'), 1);
    gl.uniform3fv(U('ink'), ink);
    gl.uniform3fv(U('tint'), tint);
    sources.forEach((s, i) => s && load(i, s));
  }
  function load(i, source) {
    sources[i] = source;
    gl.activeTexture(gl.TEXTURE1 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const k of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_WRAP_${k}`], gl.CLAMP_TO_EDGE);
    if (wide) gl.texParameterf(gl.TEXTURE_2D, wide.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    wake();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const k = Math.min(2, Math.max(1.5, devicePixelRatio), Math.sqrt(5e6 / (w * h)));
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    gl.viewport(0, 0, canvas.width, canvas.height);
    box = layout(w, h);
    gl.uniform4f(U('box'), box.x / w, 1 - (box.y + box.h) / h, box.w / w, box.h / h);
    gl.uniform2f(U('size'), canvas.width, canvas.height);
    wake();
  }
  // 相邻横条互相带动，静止位置是每半圈一个，所以扭转会沿着缎带传播，也能整条翻面。
  function step(dt, now) {
    let moving = 0;
    for (let c = 0; c < cols; c++) {
      const m = moves[c];
      if (m && now >= m.at && !m.from) m.from = angle.slice(c * ROWS, (c + 1) * ROWS);
      for (let r = 0; r < ROWS; r++) {
        const i = c * ROWS + r;
        const up = r ? angle[i - 1] : angle[i], down = r < ROWS - 1 ? angle[i + 1] : angle[i];
        let pull = 2600 * (up + down - 2 * angle[i]);
        if (m?.from) {
          const t = Math.min(1, Math.max(0, (now - m.at - r * m.lag) / m.time));
          const k = t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
          pull += 340 * (m.from[r] + (m.to[r] - m.from[r]) * k - angle[i]) - 28 * speed[i];
        } else pull -= 13 * Math.sin(2 * angle[i]) + 2.6 * speed[i];
        speed[i] += pull * dt;
        moving = Math.max(moving, Math.abs(speed[i]));
      }
      for (let i = c * ROWS; i < (c + 1) * ROWS; i++) angle[i] += speed[i] * dt;
      if (m && now > m.at + m.time + ROWS * m.lag + 300) moves[c] = null;
    }
    return moving;
  }
  function paint(now) {
    frame = 0;
    if (dead || !seen || document.hidden || gl.isContextLost()) return;
    let left = Math.min(0.05, (now - (last || now - 16)) / 1000), moving = 0;
    last = now;
    while (left > 0) { const dt = Math.min(0.004, left); moving = step(dt, now - left * 1000); left -= dt; }
    awake = moving > 0.06 || moves.some(Boolean) ? 2 : awake - 1;
    gl.activeTexture(gl.TEXTURE0);
    const rows = new Float32Array(cols * ROWS);
    for (let c = 0; c < cols; c++) for (let r = 0; r < ROWS; r++) rows[r * cols + c] = angle[c * ROWS + r];
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, cols, ROWS, 0, gl.RED, gl.FLOAT, rows);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (awake > 0) frame = requestAnimationFrame(paint); else last = 0;
  }
  function wake() { awake = 3; if (!frame && !dead) frame = requestAnimationFrame(paint); }

  function go(c, f, { wait = 0, time = 700, lag = 7 } = {}) {
    const to = Float32Array.from({ length: ROWS }, (_, r) => f((r + 0.5) / ROWS));
    if (still) angle.set(to, c * ROWS);
    else moves[c] = { at: performance.now() + wait, time, lag, to, from: null };
    wake();
  }

  boot();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; wake(); } });
  view.observe(canvas);
  const lost = (e) => e.preventDefault(), back = () => { boot(); resize(); };
  const shown = () => { last = 0; wake(); };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', back);
  document.addEventListener('visibilitychange', shown);
  resize();

  return {
    load, wake,
    // 在画布坐标 (x, y) 处拨动一下，force 为正向右。
    push(x, y, force, reach = 0.09) {
      if (still) return;
      const u = (x - box.x) / box.w, v = (y - box.y) / box.h;
      if (u < 0 || u > 1 || v < -0.05 || v > 1.05) return;
      const c = Math.max(0, edges.findLastIndex((e) => u >= e)), k = Math.min(c, cols - 1);
      for (let r = 0; r < ROWS; r++) { const d = ((r + 0.5) / ROWS - v) / reach; speed[k * ROWS + r] += force * Math.exp(-d * d); }
      wake();
    },
    // 从上到下翻半圈，by 为翻的半圈数。
    flip(c = 0, { by = 1, ...o } = {}) {
      const base = moves[c]?.to[0] ?? Math.round(angle[c * ROWS + (ROWS >> 1)] / Math.PI) * Math.PI;
      go(c, () => base + by * Math.PI, o);
    },
    // 理顺成正面朝外。twist 为 0 到 1 时，在那个高度留半圈扭转。
    settle(c, twist = null, o = {}) {
      const base = Math.round(angle[c * ROWS] / (2 * Math.PI)) * 2 * Math.PI;
      go(c, (v) => base + (twist !== null && v > twist ? Math.PI : 0), o);
    },
    // 按函数 f(v) 给出从上到下的目标角度。
    pose: go,
    set(c, f) { for (let r = 0; r < ROWS; r++) { angle[c * ROWS + r] = f(r / (ROWS - 1)); speed[c * ROWS + r] = 0; } wake(); },
    get box() { return box; },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      view.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', back);
      document.removeEventListener('visibilitychange', shown);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

// 图片缎带：新图装到背面，再翻过来。翻面途中再切换时，翻完接着翻到最后要的那张。
export function deck(canvas, urls, layout, still = false) {
  const strip = ribbon(canvas, { picture: true, layout, still, depth: 0.2 });
  const images = urls.map((src) => { const i = new Image(); i.src = src; return i; });
  let shown = -1, side = 0, busy = false, want = 0, dead = false;
  async function next() {
    if (busy || dead || want === shown) return;
    busy = true;
    const i = want;
    try { await images[i].decode(); } catch { busy = false; return; }
    if (dead) return;
    const first = shown < 0;
    if (!first) side = 1 - side;
    strip.load(side, images[i]);
    if (first) { strip.load(1, images[i]); canvas.classList.add('on'); }
    else strip.flip(0, { by: i > shown ? 1 : -1, time: 620, lag: 6 });
    shown = i;
    setTimeout(() => { busy = false; next(); }, first || still ? 0 : 820);
  }
  next();
  return { ...strip, show(i) { want = i; next(); }, dispose() { dead = true; strip.dispose(); } };
}

// 把一行大写字画成蒙版，各字母拉到同样高，返回画布和列边界。
export function letters(text, widths, gap = 32, width = 4096, height = 1280) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  const ctx = image.getContext('2d');
  ctx.font = '850 950px Archivo, sans-serif';
  const unit = (width - gap * (text.length - 1)) / widths.reduce((a, b) => a + b);
  const edges = [0];
  let x = 0;
  [...text].forEach((ch, i) => {
    const m = ctx.measureText(ch), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    ctx.save();
    ctx.translate(x + 1, 1);
    ctx.scale((widths[i] * unit - 2) / w, (height - 2) / h);
    ctx.fillText(ch, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    ctx.restore();
    x += widths[i] * unit + gap;
    edges.push(i === text.length - 1 ? 1 : (x - gap / 2) / width);
  });
  return { image, edges };
}
