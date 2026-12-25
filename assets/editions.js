// Four graphic studies for the project index. All measurements are relative
// to a square print, so the same artwork can be reframed in the reader.
const { PI, sin, cos } = Math;
function grad(g, x, y, x2, y2, colors) {
  const line = g.createLinearGradient(x, y, x2, y2);
  colors.forEach((c, i) => line.addColorStop(i / (colors.length - 1), c));
  return line;
}
function poly(g, points, fill) {
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
function voluma(g) {
  const plane = (x, y, z) => [0.87 * (x - y), 0.48 * (x + y) - z];
  const boxes = [
    [0, 0, 88, 42, 85],
    [0, 42, 88, 55, 162],
    [88, 0, 60, 97, 206],
    [148, 0, 62, 63, 116],
    [148, 63, 62, 34, 116],
    [0, 97, 42, 113, 67],
    [42, 97, 46, 63, 103],
    [42, 160, 46, 50, 116],
    [88, 97, 122, 40, 137],
    [88, 137, 46, 73, 65],
    [134, 137, 40, 73, 45],
    [174, 137, 36, 42, 64],
    [174, 179, 36, 31, 86],
  ];
  g.translate(0, 7);
  g.scale(1.7, 1.7);
  g.shadowColor = '#102bc8c9';
  g.shadowOffsetY = 55;
  g.shadowBlur = 80;
  poly(
    g,
    [
      [0, 0],
      [181, 101],
      [0, 202],
      [-181, 101],
    ],
    '#2233ef',
  );
  g.shadowColor = 'transparent';
  for (const [x, y, w, h, d] of boxes) {
    const a = plane(x, y, d),
      b = plane(x + w - 1, y, d),
      c = plane(x + w - 1, y + h - 1, d),
      e = plane(x, y + h - 1, d);
    const B = plane(x + w - 1, y, 0),
      C = plane(x + w - 1, y + h - 1, 0),
      E = plane(x, y + h - 1, 0);
    poly(g, [b, c, C, B], grad(g, ...b, ...B, ['#182bf5', '#0613b4', '#010450']));
    poly(g, [c, e, E, C], grad(g, ...c, ...C, ['#507aff', '#183df3', '#0b1fa3']));
    poly(g, [a, b, c, e], grad(g, ...a, ...c, ['#4366ff', '#a7d0ff']));
    g.strokeStyle = '#eef6ff';
    g.lineWidth = 0.65;
    g.stroke();
    poly(g, [a, b, c, e], grad(g, ...e, ...b, ['#001bb51a', '#ffffff52']));
  }
}
function qingtu(g) {
  g.rotate(-0.3);
  g.transform(1, 0.12, -0.08, 0.73, 0, 0);
  for (let j = 5; j >= 0; j--) {
    g.save();
    g.translate(-65 * j + 157, 57 * j - 134);
    g.rotate((j - 2.5) * 0.035);
    g.shadowBlur = 50;
    g.shadowOffsetX = -12;
    g.shadowOffsetY = 22;
    g.shadowColor = '#92441c47';
    g.fillStyle = grad(g, -240, -210, 210, 170, ['#f8f7f0', '#ffc998', '#fb5430']);
    g.fillRect(-220, -246, 440, 492);
    g.shadowColor = 'transparent';
    g.fillStyle = grad(g, -100, -212, 0, 250, ['#ffe1c3', '#ff682e', '#c50900']);
    g.fillRect(-203, -230, 406, 460);
    g.clip(new Path2D('M-203 -230h406v460h-406Z'));
    g.fillStyle = '#fff3d9';
    g.beginPath();
    g.arc(62, -80, 88, 0, 2 * PI);
    g.fill();
    for (let l = 0; l < 90; l++) {
      g.beginPath();
      const y = -155 + l * 6.1;
      for (let x = -224; x <= 232; x += 4) {
        g.lineTo(x, y + 65 * sin(x / 93 + l / 12) + 37 * sin(x / 67 - 0.2 * l));
      }
      g.lineTo(232, 330);
      g.lineTo(-224, 330);
      g.closePath();
      g.fillStyle = 'hsl(' + (16 + 7 * sin(l / 10)) + ' 97% ' + (51 + l / 10) + '%)';
      g.fill();
      g.strokeStyle = '#ffddae';
      g.lineWidth = 1.85;
      g.stroke();
    }
    g.restore();
  }
}
function prompt(g) {
  g.rotate(-0.28);
  g.font = '660 640px Mono,monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 19; i++) {
    const t = i / 18;
    g.save();
    g.translate(-118 + t * 236, 105 - 228 * t);
    g.scale(0.8, 0.94);
    g.lineWidth = 2.7;
    g.strokeStyle = '#dafa2f';
    g.fillStyle = '#191d13';
    g.fillText('{}', 0, 0);
    g.strokeText('{}', 0, 0);
    g.restore();
  }
}
function director(g) {
  g.rotate(-0.3);
  g.scale(1, 0.87);
  for (let i = 0; i < 38; i++) {
    g.save();
    g.rotate((i * PI) / 19);
    g.transform(1, 0.1, 0.22, 1, 0, 0);
    const col = grad(g, 70, -139, 320, 33, ['#17161c', '#4a4749', '#cbc8bc', '#232327', '#09080b']);
    poly(
      g,
      [
        [115, -75],
        [285, -193],
        [347, 19],
        [110, -2],
      ],
      col,
    );
    g.strokeStyle = '#e2dfd7';
    g.lineWidth = 0.9;
    g.stroke();
    g.restore();
  }
  const light = g.createRadialGradient(-28, -35, 4, 0, 0, 66);
  ['#fff7df', '#ff8e1d', '#fd4106', '#9f1600', '#fe884a'].forEach((c, i) =>
    light.addColorStop(i * 0.25, c),
  );
  g.fillStyle = light;
  g.beginPath();
  g.arc(0, 0, 66, 0, 2 * PI);
  g.fill();
}
export function cover(canvas, index) {
  canvas.width = 1200;
  canvas.height = 1200;
  const g = canvas.getContext('2d', { alpha: false });
  g.fillStyle = ['#ccd8fb', '#ffb791', '#daf538', '#212022'][index];
  g.fillRect(0, 0, 1200, 1200);
  g.translate(600, 600);
  g.scale(1.2, 1.2);
  g.save();
  [voluma, qingtu, prompt, director][index](g);
  g.restore();
  g.fillStyle = index === 3 ? '#ecebea' : '#141419';
  for (const x of [-455, 455]) {
    for (const y of [-455, 455]) {
      g.fillRect(x - 7, y, 15, 1.6);
      g.fillRect(x, y - 7, 1.6, 15);
    }
  }
}
