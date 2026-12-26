import {
  WebGLRenderer,
  PerspectiveCamera,
  Scene,
  Mesh,
  InstancedMesh,
  ShaderMaterial,
  DynamicDrawUsage,
  Matrix4,
  Quaternion,
  Vector3,
  PlaneGeometry,
  CanvasTexture,
} from './lib/three.js';
import { COUNT, shape, names, projectShapes } from './forms.js';
import { lamella, metal } from './metal.js?v=3';
import { connectJourney, journey } from './journey.js?v=3';

const { sin, cos, exp, PI } = Math;
const clamp = (t) => Math.min(1, Math.max(t, 0));
const ease = (t) => (1 - cos(PI * clamp(t))) / 2;
const axis = new Vector3(0, 0, 1);
const up = new Vector3(0, 1, 0);
const across = new Vector3(1, 0, 0);

// Put real type in the scene, so a fold can pass on either side of it.
function lettering() {
  const image = document.createElement('canvas');
  image.width = 4096;
  image.height = 1280;
  const ctx = image.getContext('2d');
  const text = 'A1MEON';
  ctx.font = '850 950px Archivo, sans-serif';
  // Fit the ink of each glyph separately. These boundaries also serve hit testing
  // and the staggered entrance in the fragment shader.
  const widths = [1.04, 0.61, 1.22, 0.88, 1.03, 1.05];
  const gap = 32;
  const unit = (image.width - gap * (text.length - 1)) / widths.reduce((a, b) => a + b);
  const stops = [0];
  let x = 0;
  for (let i = 0; i < text.length; i++) {
    const box = ctx.measureText(text[i]);
    const ink = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
    const height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
    ctx.save();
    ctx.translate(x + 1, 1);
    ctx.scale((widths[i] * unit - 2) / ink, (image.height - 2) / height);
    ctx.fillText(text[i], box.actualBoundingBoxLeft, box.actualBoundingBoxAscent);
    ctx.restore();
    x += widths[i] * unit + gap;
    stops.push(i === text.length - 1 ? 1 : (x - gap / 2) / image.width);
  }
  const mask = document.createElement('canvas');
  mask.width = 800;
  mask.height = 190;
  const reader = mask.getContext('2d');
  reader.drawImage(image, 0, 0, mask.width, mask.height);
  const pixels = reader.getImageData(0, 0, mask.width, mask.height).data;
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      type: { value: new CanvasTexture(image) },
      show: { value: 1 },
      enter: { value: 0 },
      cuts: { value: stops.slice(1, 6) },
      left: { value: -1 },
      right: { value: -1 },
      hover: { value: 0 },
    },
    vertexShader: `
      varying vec2 tex;
      void main(){
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 tex;
      uniform sampler2D type;
      uniform float show,hover,left,right,enter;
      uniform float cuts[5];
      void main(){
        float column=0.;
        for(int i=0;i<5;i++) column+=step(cuts[i],tex.x);
        float lift=1.-clamp((enter-column*.061)/.695,0.,1.);
        float y=tex.y+lift*lift*lift;
        float mask=texture2D(type,vec2(tex.x,y)).a * (1.-step(1.,y));
        float hit=step(left,tex.x)*step(tex.x,right)*hover;
        vec3 tint=mix(vec3(.985,.985,.975),vec3(.647,1.,.286),hit);
        gl_FragColor=vec4(tint,show*mask);
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(), material);
  function hit(x, y) {
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return -1;
    const i = Math.floor(y * mask.height) * mask.width + Math.floor(x * mask.width);
    if (pixels[4 * i + 3] < 60) return -1;
    return stops.findIndex((o) => x < o) - 1;
  }
  return { mesh, hit, stops };
}

export async function studio(canvas) {
  const ctx = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!ctx) throw new Error('WebGL2 unavailable');
  canvas.addEventListener('webglcontextlost', () => {
    document.documentElement.classList.add('no-webgl');
    document.documentElement.classList.remove('journey', 'focus');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    document.documentElement.classList.remove('no-webgl');
    window.dispatchEvent(new Event('resize'));
  });
  const renderer = new WebGLRenderer({ canvas, context: ctx, antialias: true, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 30);
  const blades = new InstancedMesh(lamella(), metal(), COUNT);
  blades.frustumCulled = false;
  blades.instanceMatrix.setUsage(DynamicDrawUsage);
  scene.add(blades);
  await document.fonts.load('850 120px Archivo');
  const letters = lettering();
  scene.add(letters.mesh);
  const frames = names.map((_, i) => shape(i));
  const live = shape(0),
    start = shape(0);
  let end = frames[0],
    phase = 1;
  let zoom = 1,
    spread = 0,
    velocity = 0,
    time = 0,
    last = 0;
  const view = {
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
    dx: 0,
    dy: 0,
    hold: 0,
    down: false,
    focus: false,
    pigment: 3,
    active: false,
    drift: 0,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  const mast = document.querySelector('#stage h1');
  let baseY = 0.6;
  let formY = 0,
    formTarget = 0;
  const word = letters.mesh;
  const letteringZ = 0.16;
  const planeScale = 1 - letteringZ / 9;
  const title = word.material.uniforms;
  let wordW = 1,
    wordH = 1,
    offset = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.position.z = 9;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const H = 2 * camera.position.z * Math.tan((camera.fov * PI) / 360);
    const W = H * camera.aspect;
    zoom = Math.min(H * (w <= 740 && h <= 730 ? 0.189 : 0.201), W * 0.259);
    wordW = mast.offsetWidth / w;
    wordH = mast.offsetHeight / h;
    offset = 0.5 - mast.offsetTop / h - wordH / 2;
    baseY = Math.min(0.586, 0.42 + ((mast.offsetTop + mast.offsetHeight) / h) * 0.392);
    word.scale.set(planeScale * wordW * W, planeScale * wordH * H, 1);
    const quality = Math.min(2, Math.max(1.5, devicePixelRatio), Math.sqrt(3550000 / (w * h)));
    renderer.setPixelRatio(quality);
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize);
  const uniforms = blades.material.uniforms;
  let px = 0,
    py = 0,
    focus = 0,
    rx = 0,
    ry = 0,
    hover = 0,
    hit = -1,
    drift = 0;
  const xyz = new Vector3(),
    size = new Vector3(),
    turn = new Quaternion(),
    spin = new Quaternion();
  const project = new Vector3(),
    transform = new Matrix4();
  const wake = new Float32Array(COUNT);
  const pulse = new Float32Array(COUNT);

  const studies = projectShapes();
  const qProject = new Quaternion(),
    sProject = new Vector3(),
    pProject = new Vector3();
  const mix = (a, b, t) => a + (b - a) * t;
  const pigments = [0, 2, 1, 1];
  let progress = 0,
    mode = 0,
    tiltX = 0,
    tiltY = 0,
    prevW = 0,
    prevH = 0,
    offX = 0,
    offY = 0;
  connectJourney();
  let inView = true;
  let renderedAt = -100;
  const entered = performance.now();
  const overlays = [...document.querySelectorAll('dialog')];
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
  }).observe(canvas);
  function render(now) {
    if (!inView || document.hidden || overlays.some((d) => d.open)) return;
    const interacting =
      title.enter.value < 1 ||
      view.down ||
      view.active ||
      phase < 1 ||
      Math.abs(journey.scroll - progress) > 0.001 ||
      Math.abs(journey.step - mode) > 0.005;
    // Limit idle GPU work on high-refresh panels.
    if (now - renderedAt < (interacting ? 12 : 28)) return;
    renderedAt = now;
    const { enabled, step, hover: over } = journey;
    if (enabled && journey.y < -journey.h * 0.65) {
      progress = 1;
      if (canvas.style.visibility !== 'hidden') canvas.style.visibility = 'hidden';
      return;
    }
    if (canvas.style.visibility === 'hidden') canvas.style.visibility = '';
    const dt = Math.min(Math.max(0, now - last) / 1000, 0.05);
    last = now;
    const smooth = 1 - exp(-7 * dt),
      quick = 1 - exp(-14 * dt);
    time += view.reduced ? 0 : dt;
    px += (view.x - px) * smooth;
    py += (view.y - py) * smooth;
    if (!view.down) {
      view.rx += view.dx * dt;
      view.ry += view.dy * dt;
      view.dx *= exp(-5 * dt);
      view.dy *= exp(-5 * dt);
    }
    rx += (view.rx - rx) * quick;
    ry += (view.ry - ry) * quick;
    const changing = phase < 1;
    phase = clamp(phase + dt / (view.reduced ? 0.18 : 1.13));
    velocity += (view.hold - spread) * 220 * dt;
    velocity *= exp(-15 * dt);
    spread += velocity * dt;
    focus += ((view.focus ? 1 : 0) - focus) * smooth;
    drift += (view.drift - drift) * smooth;
    hover += ((view.active && !view.down && !view.reduced ? 1 : 0) - hover) * quick;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    progress += (journey.scroll - progress) * (1 - exp(-dt * 19));
    if (!enabled || Math.abs(progress - journey.scroll) < 0.0004) progress = journey.scroll;
    const scroll = progress;
    const cross = ease((scroll - 0.31) / 0.55);
    const rest = 1 - cross,
      travel = sin(PI * cross);
    const flight = ease((scroll - 0.31) / 0.56);
    const push = ease(scroll / 0.32) * (1 - ease((scroll - 0.32) / 0.4));
    formY += (formTarget - formY) * smooth;
    const y0 = mix(baseY - formY, 0.5, focus + (1 - focus) * ease(scroll / 0.36));
    // Keep the sculpture in the gap between the two words until its frame arrives.
    const landing = mix(Math.min(journey.y, h * 0.56), journey.y, ease((scroll - 0.76) / 0.24));
    const centerY = mix(h * y0, landing, flight);
    const H = 2 * camera.position.z * Math.tan((camera.fov * PI) / 360);
    const ox = (w * 0.5 - journey.x) * flight,
      oy = h * 0.5 - centerY;
    if (ox !== offX || oy !== offY || w !== prevW || h !== prevH) {
      camera.setViewOffset(w, h, ox, oy, w, h);
      offX = ox;
      offY = oy;
      prevW = w;
      prevH = h;
    }
    const desired = over < 0 ? step : over;
    mode += (desired - mode) * (1 - exp(-dt * 15));
    if (Math.abs(desired - mode) < 0.003) mode = desired;
    tiltX += (journey.tiltX - tiltX) * smooth;
    tiltY += (journey.tiltY - tiltY) * smooth;
    const index = Math.min(2, Math.floor(mode));
    const morph = clamp((mode - index - 0.18) / 0.64);
    const k = ease(morph);
    const projectColor = mix(pigments[index], pigments[index + 1], k);
    const lift = enabled ? scrollY / h : 0;
    word.position.set(
      (ox / w) * H * camera.aspect * planeScale,
      (offset - oy / h + lift) * H * planeScale,
      letteringZ,
    );
    word.visible = lift < 0.51;
    title.enter.value =
      title.enter.value === 1 || view.reduced || scrollY > 0 ? 1 : clamp((now - entered) / 880);
    title.show.value = (1 - focus) * (1 - clamp(spread * 1.7)) * (1 - 0.63 * drift);
    const lime = view.pigment === 3;
    uniforms.lime.value += ((lime ? 1 - cross : 0) - uniforms.lime.value) * smooth;
    uniforms.pigment.value +=
      (mix(lime ? 1 : view.pigment, projectColor, cross) - uniforms.pigment.value) * smooth;
    uniforms.steel.value += (cross * (index === 2 ? 1 - k : 0) - uniforms.steel.value) * smooth;
    uniforms.loose.value = clamp(spread + cross * 0.78);
    uniforms.coat.value = cross * (index === 0 ? 1 : index === 1 ? 1 - k : 0);
    const sway = view.reduced ? 0 : 1;
    // A single camera follows the sculpture all the way into the project index.
    const targetSize = ((H * Math.min(journey.w, journey.h)) / h) * 0.252;
    const roll = sin(PI * k);
    const pitch = mix([0.5, 0.38, 0.05, 0.12][index], [0.38, 0.05, 0.12, 0][index], k);
    const yaw = mix([-0.72, -0.35, 0.18, 0.24][index], [-0.35, 0.18, 0.24, 0][index], k);
    const bank = mix([0, -0.24, -0.18, 0.18][index], [-0.24, -0.18, 0.18, 0][index], k);
    blades.rotation.set(
      rest * (rx + py * 0.21 * sway + 0.063 * sin(time * 0.53)) +
        cross * (pitch + tiltY * 0.54) +
        travel * 0.65,
      rest * (ry + px * 0.3 * sway + 0.13 * sin(0.44 * time)) +
        cross * (yaw + tiltX * 0.76 + 0.13 * sin(time * 0.59)) +
        travel * 1.32,
      rest * 0.051 * sin(0.39 * time) + cross * bank + travel * 0.3 + roll * 0.21,
      'XYZ',
    );
    const fit = mix([0.87, 0.99, 1, 1][index], [0.99, 1, 1, 1][index], k);
    blades.scale.setScalar(
      mix(zoom * (1 + focus * 0.12 + 1.13 * push - 0.28 * spread), targetSize * fit, cross) *
        (1 - 0.17 * travel - 0.09 * roll),
    );
    blades.position.y = rest * (0.053 + 0.038 * sin(time * 0.99)) + 0.054 * cross;
    blades.updateMatrix();
    let overMetal = false;
    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT,
        a = 2 * PI * u;
      const from = start[i],
        to = end[i],
        frame = live[i];
      if (changing) {
        // Stagger and bank the vanes. Snapshot the in-between poses on interruption.
        const t = ease((phase - 0.23 * u) / 0.77);
        const arch = phase < 1 ? sin(t * PI) : 0;
        frame.p.lerpVectors(from.p, to.p, t).multiplyScalar(1 + arch * 0.21);
        frame.p.z += arch * 0.38 * cos(a * 3);
        frame.s.lerpVectors(from.s, to.s, t);
        frame.q.slerpQuaternions(from.q, to.q, t);
        if (arch) {
          frame.q.multiply(spin.setFromAxisAngle(axis, arch * 1.4));
          frame.q.multiply(spin.setFromAxisAngle(up, arch * 0.74));
        }
      }
      xyz.copy(frame.p);
      size.copy(frame.s);
      turn.copy(frame.q);
      project.copy(xyz).applyMatrix4(blades.matrix).project(camera);
      const dx = (project.x * 0.5 - view.x) * camera.aspect,
        dy = project.y * 0.5 + view.y;
      const proximity = clamp(1 - (dx * dx + dy * dy) * 23);
      overMetal ||= proximity > 0.54;
      wake[i] += (proximity * proximity * hover - wake[i]) * quick;
      pulse[i] += (wake[i] - pulse[i]) * smooth;
      const bend = wake[i] * 0.45 + (wake[i] - pulse[i]) * 0.72;
      // Under pressure every third vane follows its own spiral outwards.
      const layer = (i % 3) - 1;
      const flow = 2 * a + time * 0.38 + px * 2;
      const opening = spread * (0.54 + 0.2 * cos(flow) + layer * 0.23);
      xyz.multiplyScalar(1 + opening + 0.082 * bend);
      xyz.z += spread * (layer * 0.53 + 0.45 * sin(flow)) + 0.09 * bend;
      turn.multiply(
        spin.setFromAxisAngle(
          axis,
          0.12 * sin(time * 0.79 - 3 * a) + spread * (1.35 * sin(flow) + layer * 0.3) + bend,
        ),
      );
      turn.multiply(spin.setFromAxisAngle(up, spread * (0.82 * layer + 0.46 * cos(flow)) + 0.24 * bend));
      turn.multiply(spin.setFromAxisAngle(across, spread * 0.45 * cos(3 * a + py * 3)));
      if (cross > 0) {
        const left = studies[index][i],
          right = studies[index + 1][i];
        const local = ease((morph - 0.27 * u) / 0.73);
        const move = ease((cross - 0.24 * u) / 0.76);
        const wave = sin(local * PI) + sin(move * PI);
        pProject.lerpVectors(left.p, right.p, local);
        qProject.slerpQuaternions(left.q, right.q, local);
        sProject.lerpVectors(left.s, right.s, local);
        xyz.lerp(pProject, move).multiplyScalar(1 + wave * 0.34);
        xyz.z += wave * 0.56 * sin(4 * a);
        turn.slerp(qProject, move).multiply(spin.setFromAxisAngle(axis, wave * (1.6 + sin(a))));
        size.lerp(sProject, move);
      }
      blades.setMatrixAt(i, transform.compose(xyz, turn, size));
    }
    hit =
      overMetal || view.focus || view.down
        ? -1
        : letters.hit(view.x / wordW + 0.5, (view.y + offset) / wordH + 0.5);
    const onLetter = hit !== -1 && view.active;
    if (onLetter) {
      title.left.value = letters.stops[hit];
      title.right.value = letters.stops[hit + 1];
    }
    title.hover.value += ((onLetter ? 1 : 0) - title.hover.value) * quick;
    canvas.classList.toggle('over-letter', onLetter);
    blades.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }
  render(0);
  renderer.setAnimationLoop(render);
  return {
    view,
    hitAt(x, y) {
      if (view.focus || window.scrollY > 30) return -1;
      return letters.hit(x / wordW + 0.5, (y + offset) / wordH + 0.5);
    },
    reset() {
      rx -= Math.round(rx / (2 * PI)) * 2 * PI;
      ry -= Math.round(ry / (2 * PI)) * 2 * PI;
      view.rx = view.ry = view.dx = view.dy = 0;
    },
    change(index) {
      live.forEach(({ p, q, s }, i) => {
        start[i].p.copy(p);
        start[i].q.copy(q);
        start[i].s.copy(s);
      });
      // Impulse extends further below its centre than the other forms.
      formTarget = index === 1 ? 0.038 : 0;
      end = frames[index];
      phase = 0;
      this.reset();
    },
  };
}
