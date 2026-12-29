// Each print is a pure function of time, framing and the visitor's gesture.
// Keeping a fixed seed gives the exported still the same points as the live view.
const { sin, cos, PI, exp, pow, abs } = Math;
const tau = 2 * PI;
function afterimage(g, w, h, t, x, y) {
  g.fillStyle = '#050617';
  g.fillRect(-w / 2, -h / 2, w, h);
  g.globalCompositeOperation = 'lighter';
  const d = Math.min(w, h);
  g.rotate(-0.55 + 0.75 * y);
  g.scale(d, d);
  g.lineWidth = 0.00135;
  const gradient = g.createLinearGradient(-0.43, -0.22, 0.39, 0.23);
  ['#502cff47', '#1953fa4e', '#81eaff72', '#345dff63', '#461ced42'].forEach((c, i) =>
    gradient.addColorStop(i / 4, c),
  );
  g.strokeStyle = gradient;
  for (let j = 0; j < 140; j++) {
    const u = j / 139 - 0.5;
    const k = t * 0.38 + u * 2.3;
    const s = 0.63 + x * 0.48 + 0.18 * sin(t * 0.7);
    g.beginPath();
    for (let i = 0; i <= 300; i++) {
      const a = (tau * i) / 300;
      const r = 0.36 + 0.086 * cos(3 * a + k) + 0.12 * u;
      const px = r * cos(a) + 0.09 * cos(2 * a - 2.4 * u + t * 0.37) + u * 0.19;
      const py = s * r * sin(a) + 0.155 * sin(2 * a + 0.8 * k) + u * 0.15 * cos(3 * a) + 0.1 * sin(k);
      g.lineTo(px, py);
    }
    g.stroke();
  }
}

function moire(g, w, h, t, x, y) {
  const d = Math.min(w, h);
  g.fillStyle = '#2b4bff';
  g.fillRect(-w / 2, -h / 2, w, h);
  g.scale(d, d);
  g.rotate(-0.47);
  const extent = (Math.hypot(w, h) / d) * 0.52;
  // Two slightly detuned fields of engraved curves. Interference is optical.
  g.strokeStyle = '#080a18';
  const a = 0.14 * sin(t * 0.46) + x * 0.71,
    b = 0.13 * cos(0.51 * t) + y * 0.71;
  for (let layer = 0; layer < 2; layer++) {
    const sign = layer ? 1 : -1;
    g.lineWidth = layer ? 0.0042 : 0.0049;
    for (let i = -Math.ceil(extent * 103); i <= extent * 103; i++) {
      const u = i * (0.0109 + layer * 0.00046);
      g.beginPath();
      for (let j = 0; j <= 186; j++) {
        const v = (j / 93 - 1) * extent;
        const delta = (u - a) * 0.8 + sign * 0.075;
        const yy = v - b + sign * 0.08;
        const wave = 0.192 * sin(6 * v + u * 3 + sign * 0.48 + t * 0.32) * exp(-4 * u * u);
        const bend = sign * 0.19 * exp(-14 * (delta * delta + yy * yy));
        g.lineTo(u + wave + bend, v + 0.061 * sin(6 * u - 3 * v + t * 0.7));
      }
      g.stroke();
    }
  }
}

let seed = 6271;
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const particles = Array.from({ length: 17700 }, () => [random(), random(), random() - 0.5, random()]);
function drift(g, w, h, t, x, y) {
  g.fillStyle = '#dde3ea';
  g.fillRect(-w / 2, -h / 2, w, h);
  const d = Math.min(w, h);
  g.scale(d, d);
  const phase = t * 0.33;
  const angle = phase * 0.44 + x * 2.4;
  const twist = 0.22 + y * 1.3;
  const ca = cos(angle),
    sa = sin(angle);
  g.rotate(-0.37);
  g.fillStyle = '#161916bf';
  for (let i = 0; i < particles.length; i++) {
    const [u, v, z, size] = particles[i];
    const a = tau * u;
    const b = tau * v;
    const ripple = sin(b * 3 + phase + a * 2);
    const scatter = pow(z * 2, 5) * 0.11;
    const r = 0.309 + 0.122 * cos(b) + 0.096 * ripple + scatter * 0.49;
    const X = r * cos(a),
      Y = r * sin(a);
    const Z = 0.105 * sin(b) + 0.164 * cos(a * 2 + phase) + scatter;
    const px = X * ca + Z * sa,
      py = Y * cos(twist) + (X * sa - Z * ca) * sin(twist);
    const radius = 0.00075 + 0.0038 * size * size * (1 + Z);
    g.fillRect(px, py, radius, radius);
  }
}
export const prints = [afterimage, moire, drift];

export function draw(target, index, state, outputWidth = 0) {
  const scale = outputWidth ? 1 : Math.min(2, devicePixelRatio);
  const w = outputWidth || Math.round(target.clientWidth * scale);
  const h = outputWidth ? Math.round(w * state.ratio) : Math.round(target.clientHeight * scale);
  if (!w || !h) return;
  if (target.width !== w || target.height !== h) {
    target.width = w;
    target.height = h;
  }
  const g = target.getContext('2d', { alpha: false });
  g.save();
  g.translate(w / 2, h / 2);
  prints[index](g, w, h, state.time, state.x, state.y);
  g.restore();
}
