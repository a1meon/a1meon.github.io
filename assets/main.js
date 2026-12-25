import { studio } from './studio.js';
import { names } from './forms.js';
import { setSound, touchSound } from './foley.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const canvas = $('#art');
const menu = $('#menu');
const label = $('#name');
const materials = [...document.querySelectorAll('#palette button')];
let current = 0,
  soundOn = false;
const feedback = (type, v) => {
  if (soundOn) touchSound(type, v);
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let work = null;
let view = { focus: false, pigment: 0, hold: 0, reduced: reduced.matches };
function choose(index) {
  current = (index + names.length) % names.length;

  work?.change(current);
  label.textContent = names[current];
  $('#number').textContent = String(current + 1).padStart(2, '0');
  if (!view.reduced) {
    label.animate(
      [
        { opacity: 0.14, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 400, easing: 'ease-out' },
    );
  }
  feedback('turn');
}

function setFocusMode(enabled) {
  if (enabled) window.scrollTo({ top: 0, behavior: 'instant' });
  view.focus = enabled;
  document.querySelectorAll('main>.block,footer').forEach((el) => (el.inert = enabled));
  root.classList.toggle('focus', enabled);
  const button = $('#focus');
  button.setAttribute('aria-pressed', enabled);
  button.title = enabled ? '退出沉浸模式' : '沉浸模式';
  button.setAttribute('aria-label', button.title);
  button.querySelector('use').setAttribute('href', enabled ? '#collapse' : '#expand');
  feedback('tap');
}

function pressure(active) {
  if (Boolean(view.hold) === active) return;
  view.hold = active ? 1 : 0;
  root.classList.toggle('holding', active);
  feedback(active ? 'open' : 'shut');
}

$('#home').onclick = () => {
  pressure(false);
  if (current !== 0) choose(0);
  else work?.reset();
};
$('#next').onclick = () => choose(current + 1);
$('#prev').onclick = () => choose(current - 1);
$('#focus').onclick = () => setFocusMode(!view.focus);
function menuState(open) {
  menu.setAttribute('aria-expanded', open);
  root.classList.toggle('menu-open', open);
}
menu.onclick = () => menuState(!root.classList.contains('menu-open'));
document.addEventListener('click', (e) => {
  if (!e.target.closest('#menu')) menuState(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menuState(false);
});
function header() {
  root.classList.toggle('scrolled', scrollY > 30);
  const section = ['work', 'lab', 'notes', 'about'].findLast(
    (id) => document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.4,
  );
  document
    .querySelectorAll('#links a')
    .forEach((a) => a.classList.toggle('current', a.hash === '#' + section));
}
header();
window.addEventListener('scroll', header, { passive: true });

$('#sound').onclick = () => {
  if (!soundOn && !setSound(true)) return;
  soundOn = !soundOn;
  $('#sound').setAttribute('aria-pressed', soundOn);
  $('#sound-state').textContent = soundOn ? 'On' : 'Off';
  feedback('tap');
};
materials.forEach(
  (button, i) =>
    (button.onclick = () => {
      view.pigment = i;
      materials.forEach((b) => b.setAttribute('aria-pressed', b === button));
      feedback('tap');
    }),
);

function bindInput() {
  let gesture = null;
  function position(e) {
    view.x = e.clientX / canvas.clientWidth - 0.5;
    view.y = e.clientY / canvas.clientHeight - 0.5;
    view.active = e.pointerType !== 'touch';
  }
  function release(cancelled) {
    if (!gesture) return;
    const g = gesture;
    gesture = null;
    clearTimeout(g.timer);
    view.down = false;
    root.classList.remove('dragging');
    view.drift = 0;
    const long = !!view.hold;
    pressure(false);
    if (!g.moved && !long && !cancelled && g.hit >= 0) choose(g.hit);
    if (cancelled || performance.now() - g.last > 95 || view.reduced) {
      view.dx = view.dy = 0;
    }
  }
  canvas.onpointerdown = (e) => {
    if (gesture || !e.isPrimary || e.button !== 0) return;
    position(e);
    canvas.setPointerCapture(e.pointerId);
    view.dx = view.dy = 0;
    view.down = true;
    gesture = {
      id: e.pointerId,
      ox: e.clientX,
      oy: e.clientY,
      x: e.clientX,
      y: e.clientY,
      hit: work.hitAt(view.x, view.y),
      last: performance.now(),
      moved: false,
      timer: setTimeout(() => pressure(true), 420),
    };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    position(e);
    const g = gesture;
    if (!g || g.id !== e.pointerId) return;
    if (!g.moved) {
      if (Math.hypot(e.clientX - g.ox, e.clientY - g.oy) < 6) return;
      g.moved = true;
      clearTimeout(g.timer);
      view.drift = 1;
      root.classList.add('dragging');
    }
    const now = performance.now(),
      dt = Math.max(9, now - g.last) / 1000;
    const factor = 4.5 / Math.max(420, Math.min(canvas.clientWidth, canvas.clientHeight));
    const x = (e.clientY - g.y) * factor,
      y = (e.clientX - g.x) * factor;
    const limit = (v) => Math.max(-5, Math.min(5, v));
    view.rx += x;
    view.ry += y;
    view.dx = view.dx * 0.54 + limit(x / dt) * 0.46;
    view.dy = view.dy * 0.54 + limit(y / dt) * 0.46;
    g.last = now;
    g.x = e.clientX;
    g.y = e.clientY;
    feedback('move', Math.hypot(view.dx, view.dy));
  };
  canvas.onpointerleave = () => {
    if (gesture) return;
    view.x = view.y = 0;
    view.active = false;
  };
  canvas.onpointerup = (e) => {
    if (e.pointerId === gesture?.id) release(false);
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    if (e.pointerId === gesture?.id) release(true);
  };
  canvas.ondblclick = () => {
    work.reset();
    feedback('tap');
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  window.addEventListener('blur', () => {
    release(true);
    pressure(false);
  });
  let distance = 0,
    lastWheel = -1000,
    changed = -1000;
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || gesture || document.querySelector('dialog[open]')) return;
      if (!view.focus && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const now = performance.now();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (now - lastWheel > 170 || delta * distance < 0) distance = 0;
      lastWheel = now;
      distance += e.deltaMode === 0 ? delta : delta * 23;
      if (Math.abs(distance) >= 45 && now - changed > 750) {
        choose(current + Math.sign(distance));
        changed = now;
        distance = 0;
      }
    },
    { passive: true },
  );
  window.addEventListener('keydown', (e) => {
    if (
      document.querySelector('dialog[open]') ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      gesture ||
      window.scrollY > canvas.clientHeight * 0.4
    )
      return;
    if (e.key === ' ' && !e.target.closest('button,a')) {
      e.preventDefault();
      pressure(true);
    }
    if (e.repeat) return;
    if (e.key === 'ArrowRight') choose(current + 1);
    if (e.key === 'ArrowLeft') choose(current - 1);
    if (/^[1-6]$/.test(e.key)) choose(Number(e.key) - 1);
    if (e.key === 'Escape') {
      pressure(false);
      if (view.focus) setFocusMode(false);
      else work.reset();
    }
    if (e.key.toLowerCase() === 'f') setFocusMode(!view.focus);
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') pressure(false);
  });
  reduced.addEventListener('change', (e) => (view.reduced = e.matches));
}

try {
  work = await studio(canvas);
  view = work.view;
  bindInput();
  root.classList.add('ready');
} catch (error) {
  root.classList.remove('journey');
  root.classList.add('no-webgl');
  console.warn('3D scene unavailable.', error);
}
