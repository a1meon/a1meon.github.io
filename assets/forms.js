import { Vector3, Matrix4, Quaternion, Euler } from './lib/three.js';

const { sin, cos, PI } = Math;
const TAU = 2 * PI;
export const COUNT = 112;
export const names = ['Aperture', 'Impulse', 'Meridian', 'Echo', 'Orbit', 'Node'];

// A path, a profile and a twist angle describe each family of cross sections.
const forms = [
  {
    path: (t) =>
      new Vector3(
        1.02 * cos(t) + 0.14 * sin(t * 2),
        1.03 * sin(t) + 0.14 * cos(t * 2),
        0.49 * sin(2 * t - 0.6),
      ),
    profile: (t) => [
      0.65 + 0.09 * sin(3 * t + 0.1),
      0.24 + 0.05 * sin(t * 2),
      0.017,
      t * 1.5 + 0.26 * sin(3 * t) + 0.16,
    ],
    pose: [-0.26, 0.205, -0.44],
  },
  {
    path: (t) => new Vector3(0.32 * cos(t), 1.18 * (t / PI - 1), 0.32 * sin(t)),
    profile: (t) => [0.78 - 0.12 * cos(2 * t), 0.26, 0.011, 1.5 * t - 0.55],
    pose: [0.03, 0.15, -0.34],
  },
  {
    path: (t) => new Vector3(1.16 * cos(t), 0.79 * sin(t * 2), 0.77 * sin(t)),
    profile: (t) => [0.57, 0.23, 0.019, t + 1.2],
    pose: [-0.12, 0.45, 0.48],
  },
  {
    path: (t) => new Vector3(0.79 * cos(t), 0.79 * sin(t), 0.74 * cos(3 * t)),
    profile: (t) => [0.59, 0.21, 0.021, 1.5 * t],
    pose: [-0.26, 0.54, 0.36],
  },
  {
    path: (t) => new Vector3(cos(t), sin(t), 0.12 * sin(2 * t)),
    profile: (t) => [0.61, 0.48, 0.018, 2 * t - 0.3],
    pose: [-0.78, 0.2, -0.52],
  },
  {
    path: (t) =>
      new Vector3(0.48 * (sin(t) + 2 * sin(2 * t)), 0.48 * (cos(t) - 2 * cos(2 * t)), 0.58 * sin(3 * t)),
    profile: (t) => [0.35, 0.21, 0.021, t * 1.5],
    pose: [-0.4, 0.08, 0.16],
  },
];

export function shape(index) {
  const { path, profile, pose } = forms[index];
  const matrix = new Matrix4();
  const orient = new Matrix4().makeRotationFromEuler({
    x: pose[0],
    y: pose[1],
    z: pose[2],
    order: 'XYZ',
  });
  return Array.from({ length: COUNT }, (_, i) => {
    const t = (TAU * (i + 0.5)) / COUNT;
    const p = path(t);
    const z = path(t + 0.001)
      .sub(path(t - 0.001))
      .normalize();
    const ref = index === 1 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
    const x = new Vector3().crossVectors(z, ref).normalize();
    const y = new Vector3().crossVectors(z, x).normalize();
    const [w, h, d, twist] = profile(t);
    matrix.makeBasis(x, y, z).premultiply(orient);
    const q = new Quaternion().setFromRotationMatrix(matrix);
    q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), twist));
    return { p: p.applyMatrix4(orient), q, s: new Vector3(w, h, d) };
  });
}

// The same 112 instances become four small models of the tools in the index.
export function projectShapes() {
  const pose = (x, y, z, w, h, d, rx, ry, rz) => ({
    p: new Vector3(x, y, z),
    s: new Vector3(w, h, d),
    q: new Quaternion().setFromEuler(new Euler(rx, ry, rz, 'YXZ')),
  });
  const blocks = [];
  const heights = [8, 9, 11, 7, 7, 10, 13, 4, 6, 11, 5, 4, 4, 5, 5, 3];
  heights.forEach((n, i) => {
    for (let j = 0; j < n; j++) {
      blocks.push(
        pose(
          ((i % 4) - 1.5) * 0.675,
          j * 0.177 - 1,
          (Math.floor(i / 4) - 1.5) * 0.675,
          0.322,
          0.322,
          0.051,
          -PI / 2,
          0,
          0,
        ),
      );
    }
  });
  const pages = [],
    braces = [],
    iris = [];
  for (let i = 0; i < COUNT; i++) {
    const u = i / COUNT,
      t = u * TAU;
    const side = i < COUNT / 2 ? -1 : 1;
    const v = (i % (COUNT / 2)) / (COUNT / 2 - 1);
    const sheet = Math.floor(u * 7) - 3;
    pages.push(
      pose(
        0.28 * sin(t - 0.4),
        1.49 * (u - 0.5) + sheet * 0.079,
        0.12 * cos(t),
        1.16,
        0.84,
        0.006,
        -PI / 2,
        0.96 * sin(u * 4 - 2),
        0.1 * sin(2 * t),
      ),
    );
    const x =
      0.78 -
      0.4 * Math.exp(-19 * v) -
      0.4 * Math.exp(-19 * (1 - v)) +
      0.39 * Math.exp(-23 * Math.abs(v - 0.5));
    braces.push(
      pose(
        side * x,
        2.65 * (v - 0.5),
        0.31 * sin(PI * v),
        0.16,
        0.38,
        0.014,
        -PI / 2,
        side * (v - 0.5) * 1.16,
        0.16 * cos(t * 2),
      ),
    );
    const a = t + 0.24 * sin(2 * t);
    iris.push(pose(1.01 * cos(t), 1.01 * sin(t), 0.24 * sin(2 * t), 0.76, 0.44, 0.014, 0, 0, a - 0.5));
    const tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.85 + 0.26 * cos(2 * t));
    iris[i].q.multiply(tilt);
  }
  return [blocks, pages, braces, iris];
}
