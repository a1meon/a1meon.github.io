// 主页的舞台：把 DOM 里的占位元素交给六条缎带，再按滚动位置切换背景色和文字。
import { letters } from './ribbon.js?v=5';
import { stage } from './stage.js?v=5';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgb = { night: [12, 13, 16], paper: [255, 255, 255], accent: [255, 77, 46] };

async function start() {
  await document.fonts.load('850 120px Archivo');
  const { image, edges } = letters('A1MEON', [1.04, 0.61, 1.22, 0.88, 1.03, 1.05]);
  root.classList.add('twist');
  const box = (s) => { const r = $(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  const cut = ([x, y, w, h], marks) => marks.slice(0, -1).map((m, i) => [x + w * m, y, w * (marks[i + 1] - m), h]);
  const six = [0, 1, 2, 3, 4, 5, 6].map((i) => i / 6);
  const topOf = (el) => el.getBoundingClientRect().top + scrollY;
  const items = $$('#work article'), prints = $$('.print canvas');

  // 每段停留的滚动范围，窗口或内容变化时重算。
  let marks = [], phone = false;
  const measure = () => {
    const H = innerHeight, bar = $('header').offsetHeight;
    phone = innerWidth <= 820;
    const mid = items.map((a) => topOf(a) + (phone ? 0 : (a.offsetHeight - H) / 2));
    const before = H * (phone ? 0.3 : 0.24), after = phone ? 16 : H * 0.2;
    const lab = topOf($('#lab')) - bar, notes = topOf($('#notes')) - bar, about = topOf($('#about')) - bar;
    marks = [[0, 0], ...mid.map((y, i) => [y - (i || phone ? before : before * 0.4), y + after]), [lab, Math.max(lab, topOf($('#lab')) + $('#lab').offsetHeight - H)],
      [notes, Math.max(notes, topOf($('#notes')) + $('#notes').offsetHeight - H)], [about, about + H * 0.22], [root.scrollHeight - H - 2, 1e9]];
  };
  measure();
  const shot = { bg: 'paper', rects: () => cut(box('.frame'), six) };
  const states = [
    { turn: 0, bg: 'night', rects: () => cut(box('#hero h1'), edges) },
    { ...shot, turn: 2 }, { ...shot, turn: 3 }, { ...shot, turn: 4 }, { ...shot, turn: 5 },
    { turn: 6, bg: 'night', rects: () => prints.flatMap((p) => { const r = p.getBoundingClientRect(); return cut([r.left, r.top, r.width, r.height], [0, 0.5, 1]); }) },
    { turn: (c, v) => (v > 0.24 + 0.1 * c ? 7 : 6), bg: 'paper', rects: () => cut(box('.knot'), six).map(([x, y, w, h]) => [x + w * 0.06, y, w * 0.88, h]) },
    { turn: 7, bg: 'paper', rects: () => cut([0, 0, innerWidth, innerHeight], six) },
    { turn: 8, bg: 'accent', rects: () => cut(box('.sign'), edges) },
  ].map((s, i) => ({ ...s, from: () => marks[i][0], to: () => marks[i][1] }));

  const parts = [$('#hero'), ...items, $('#lab'), $('#notes'), $('#about')];
  let shown = '', active = -1;
  const film = stage($('#stage'), {
    image, edges, states,
    onmove(i, t) {
      const from = rgb[i === 7 ? 'accent' : states[i].bg], to = rgb[states[i + 1]?.bg || 'accent'];
      const k = Math.min(1, Math.max(0, (t - 0.4) / 0.14)), s = k * k * (3 - 2 * k);
      const color = `rgb(${from.map((x, n) => Math.round(x + (to[n] - x) * s))})`;
      if (color !== shown) {
        shown = color;
        root.style.setProperty('--bg', color);
        root.style.setProperty('--fg', from[0] + (to[0] - from[0]) * s > 128 ? '#0c0d10' : '#ffffff');
      }
      const now = Math.min(parts.length - 1, t < (phone ? 0.03 : 0.16) ? i : t > (phone ? 0.55 : 0.78) ? i + 1 : -1);
      if (now !== active) { active = now; parts.forEach((p, n) => p.classList.toggle('now', n === now)); }
    },
  });
  root.classList.add('ready');

  items.forEach(async (a, i) => { const img = new Image(); img.src = a.dataset.image; await img.decode(); film.shot(i, img); });
  const send = (i) => prints[i].width > 1 && film.print(i, prints[i]);
  prints.forEach((_, i) => send(i));
  addEventListener('print', (e) => send(e.detail));
  const again = () => { measure(); film.wake(); };
  new ResizeObserver(again).observe(document.body);
  addEventListener('resize', again);

  // 鼠标划过带子会拨动它，首屏还能点一下翻面，停手后自己理顺。
  let last = null, idle = 0;
  const calm = () => { clearTimeout(idle); idle = setTimeout(() => film.home && [0, 1, 2, 3, 4, 5].forEach((c) => film.settle(c, { wait: c * 110 })), 5000); };
  addEventListener('pointermove', (e) => {
    const x = e.clientX, y = e.clientY, now = performance.now();
    if (last && now - last.t < 120 && !document.querySelector('dialog[open]')) {
      const dx = x - last.x, n = Math.min(12, Math.ceil(Math.hypot(dx, y - last.y) / 24)), most = film.home ? 26 : 12;
      const force = Math.max(-most, Math.min(most, (dx / Math.max(8, now - last.t)) * 13)) / n;
      for (let i = 1; i <= n; i++) film.push(last.x + (dx * i) / n, last.y + ((y - last.y) * i) / n, force);
      if (film.home) calm();
    }
    last = { x, y, t: now };
  }, { passive: true });
  $('#hero').addEventListener('click', (e) => {
    const c = film.home && !e.target.closest('a') ? film.hit(e.clientX, e.clientY) : -1;
    if (c >= 0) { film.flip(c); calm(); }
  });
}

if (!reduced) start().catch((e) => { console.warn(e); root.classList.remove('twist', 'ready'); });
