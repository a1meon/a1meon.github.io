// 图形作品、笔记弹窗和复制邮箱。
import { draw } from './prints.js';
import { notes } from './catalog.js?v=4';

const $ = (s) => document.querySelector(s);
const reader = $('#reader'), exhibit = $('#exhibit');
const article = reader.querySelector('article');
const gallery = [...document.querySelectorAll('.print')];
const artwork = $('#exhibit canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const initial = [1.7, 4.7, 1.1];
let artworkId = 0, hovered = -1, playing = true, lastFrame = 0, lastPaint = 0;
const state = { time: 0, x: 0, y: 0, ratio: 1 };
const aim = { x: 0, y: 0 };

const copy = $('#copy');
let copyTimeout;
copy.onclick = async () => {
  const email = $('.contact a[href^="mailto:"]');
  clearTimeout(copyTimeout);
  try {
    await navigator.clipboard.writeText(email.href.slice(7));
    copy.textContent = '已复制';
  } catch {
    getSelection().selectAllChildren(email);
    copy.textContent = '已选中，请手动复制';
  }
  copyTimeout = setTimeout(() => (copy.textContent = '复制邮箱'), 2400);
};

function element(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}

function read(id) {
  const { title, lead, body } = notes[id];
  const heading = element('h2', title), intro = element('p', lead);
  heading.id = 'read-title';
  intro.className = 'lead';
  article.replaceChildren(heading, intro, ...body.flatMap(([t, p]) => [element('h3', t), element('p', p)]));
  if (!reader.open) reader.showModal();
  reader.scrollTop = 0;
}

function point(e) {
  if (exhibit.open && !playing && !e.buttons) return;
  const bounds = e.currentTarget.getBoundingClientRect();
  aim.x = (e.clientX - bounds.left) / bounds.width - 0.5;
  aim.y = (e.clientY - bounds.top) / bounds.height - 0.5;
  if (!playing || reduced.matches) {
    state.x = aim.x;
    state.y = aim.y;
    draw(e.currentTarget, exhibit.open ? artworkId : hovered, state);
  }
}
// 舞台把这三张画布贴到缎带上，重画后要通知它。
const tell = (i) => dispatchEvent(new CustomEvent('print', { detail: i }));
function preview(i) {
  draw(gallery[i].querySelector('canvas'), i, { time: initial[i], x: 0, y: 0 });
  tell(i);
}
function reset(i) {
  state.time = initial[i];
  state.x = state.y = aim.x = aim.y = 0;
  lastFrame = 0;
}
function animate(t) {
  if ((!exhibit.open && (hovered < 0 || reduced.matches)) || document.hidden || reader.open) {
    lastFrame = 0;
    return;
  }
  if (t - lastPaint < 30) return;
  lastPaint = t;
  const dt = lastFrame ? Math.min(0.05, (t - lastFrame) / 1000) : 0;
  lastFrame = t;
  const idx = exhibit.open ? artworkId : hovered;
  if (exhibit.open && !playing) return;
  state.time += dt;
  state.x += (aim.x - state.x) * 0.19;
  state.y += (aim.y - state.y) * 0.19;
  draw(exhibit.open ? artwork : gallery[idx].querySelector('canvas'), idx, state);
  if (!exhibit.open) tell(idx);
}
function tick(t) {
  if ((!exhibit.open && hovered === -1) || (exhibit.open && !playing)) {
    lastFrame = 0;
    raf = 0;
    return;
  }
  animate(t);
  raf = requestAnimationFrame(tick);
}
let raf = 0;
function start() {
  if (!raf) raf = requestAnimationFrame(tick);
}
gallery.forEach((button, i) => {
  const canvas = button.querySelector('canvas');
  new ResizeObserver(() => preview(i)).observe(canvas);
  canvas.onpointerenter = (e) => {
    if (e.pointerType === 'touch') return;
    hovered = i;
    reset(i);
    start();
  };
  canvas.onpointermove = (e) => {
    if (hovered === i) point(e);
  };
  canvas.onpointerleave = () => {
    hovered = -1;
    preview(i);
  };
  button.onclick = () => {
    location.hash = button.dataset.id;
  };
});
artwork.onpointermove = artwork.onpointerdown = point;
new ResizeObserver(() => {
  if (exhibit.open) draw(artwork, artworkId, state);
}).observe(artwork);
function setPlaying(on) {
  playing = on;
  if (on) start();
  $('#pause').textContent = on ? '暂停' : '继续';
}
$('#pause').onclick = () => setPlaying(!playing);
$('#export').onclick = () => {
  const offscreen = document.createElement('canvas');
  state.ratio = artwork.clientHeight / artwork.clientWidth;
  draw(offscreen, artworkId, state, Math.round(3000 / Math.max(state.ratio, 1)));
  offscreen.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'a1meon-' + gallery[artworkId].dataset.id + '.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }, 'image/png');
};
function openPrint(i) {
  artworkId = i;
  hovered = -1;
  reset(i);
  $('#display-title').textContent = gallery[i].querySelector('b').textContent;
  $('.exhibit-controls p').textContent = ['拖动改变形状和倾角', '拖动移动干涉中心', '拖动旋转'][i];
  setPlaying(!reduced.matches);
  if (!exhibit.open) exhibit.showModal();
  draw(artwork, i, state);
  start();
}

const noteIds = Object.keys(notes);
const baseTitle = document.title;
function route() {
  const id = location.hash.slice(1);
  const i = gallery.findIndex((item) => item.dataset.id === id);
  const reading = noteIds.includes(id);
  if (!reading && reader.open) reader.close();
  if (i === -1 && exhibit.open) exhibit.close();
  if (reading) read(id);
  if (i !== -1) openPrint(i);
  document.title = reading
    ? $('#read-title').textContent + ' - a1meon'
    : i !== -1
      ? $('#display-title').textContent + ' - a1meon'
      : baseTitle;
}
for (const dialog of [reader, exhibit]) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    const id = location.hash.slice(1);
    const isCurrent =
      dialog === reader
        ? noteIds.includes(id)
        : gallery.some((item) => item.dataset.id === id);
    if (isCurrent) {
      const back = noteIds.includes(id) ? '#notes' : '#lab';
      history.replaceState(null, '', back);
      if (scrollY < innerHeight * 0.3) $(back).scrollIntoView({ behavior: 'instant' });
      document.title = baseTitle;
    }
  });
}
addEventListener('hashchange', route);
route();

// 顶栏标出当前所在的部分。
const links = [...document.querySelectorAll('header nav a[href^="#"]')];
const mark = () => {
  const now = links.findLast((a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.4);
  links.forEach((a) => a.classList.toggle('current', a === now));
};
addEventListener('scroll', mark, { passive: true });
mark();
