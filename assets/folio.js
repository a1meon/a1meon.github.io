import { cover } from './editions.js';
import { draw } from './prints.js';
import { notes, projects } from './catalog.js?v=3';

const $ = (s) => document.querySelector(s);
const items = [...document.querySelectorAll('.project')];
const reader = $('#reader'),
  exhibit = $('#exhibit');
const article = reader.querySelector('article');
const gallery = [...document.querySelectorAll('.print')];
const artwork = $('#exhibit canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const initial = [1.7, 4.7, 1.1];
let selected = 0,
  artworkId = 0,
  hovered = -1,
  playing = true,
  lastFrame = 0,
  lastPaint = 0;
const state = { time: 0, x: 0, y: 0, ratio: 1 };
const aim = { x: 0, y: 0 };

function projectCover(index) {
  selected = index;
  if (document.documentElement.classList.contains('journey')) return;
  items.forEach((item, i) => item.classList.toggle('active', i === index));
  const sample = $('#project-art canvas');
  cover(sample, index);
  if (!reduced.matches)
    sample.animate(
      [
        { opacity: 0.45, transform: 'scale(1.065)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460, easing: 'cubic-bezier(.22,.74,.22,1)' },
    );
}
items.forEach((item, i) => {
  item.addEventListener('pointerenter', () => {
    if (selected !== i) projectCover(i);
  });
  item.addEventListener('focus', () => {
    if (selected !== i) projectCover(i);
  });
  item.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    location.hash = item.dataset.id;
  });
});
$('#project-art').onclick = () => {
  if (!document.documentElement.classList.contains('journey')) items[selected].click();
};
projectCover(0);

// Turn the opening contact sheet into shortcuts, using each work's own renderer.
let fromReel = false;
const reel = $('.reel');
const coverSource = document.createElement('canvas');
[...items, ...gallery].forEach((item, i) => {
  const { id } = item.dataset;
  const thumb = document.createElement('a');
  thumb.href = '#' + id;
  thumb.setAttribute('aria-label', projects[id]?.title || item.querySelector('b').textContent);
  thumb.addEventListener('click', (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) fromReel = true;
  });
  const tile = document.createElement('canvas');
  tile.setAttribute('aria-hidden', 'true');
  if (projects[id]) {
    cover(coverSource, i);
    tile.width = tile.height = 256;
    tile.getContext('2d').drawImage(coverSource, 0, 0, 256, 256);
  } else {
    const n = i - items.length;
    draw(tile, n, { time: initial[n], x: 0, y: 0, ratio: 1.25 }, 228);
  }
  thumb.append(tile);
  reel.append(thumb);
});
coverSource.width = 0;

const email = $('.contact a[href^="mailto:"]');
let copyTimeout;
$('#copy').onclick = async () => {
  const status = $('#copy span');
  clearTimeout(copyTimeout);
  try {
    await navigator.clipboard.writeText(email.href.slice(7));
    status.textContent = '邮箱已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = '已选中邮箱，请手动复制';
  }
  copyTimeout = setTimeout(() => {
    status.textContent = '';
  }, 2400);
};

function element(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}
function link(title, href) {
  const a = element('a', title);
  a.setAttribute('href', href);
  a.className = 'external';
  const icon = $('.external .icon').cloneNode(true);
  a.append(icon);
  if (href.startsWith('https://')) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  return a;
}

function read(id) {
  const project = projects[id],
    entry = project || notes[id];
  const index = items.findIndex((item) => item.dataset.id === id);
  const heading = element('h2', entry.title);
  heading.id = 'read-title';
  const lead = element('p', entry.lead);
  lead.className = 'lead';
  article.classList.toggle('note', !project);
  article.replaceChildren(heading, lead);
  $('.reader-bar span').textContent = entry.label;
  if (project) {
    projectCover(index);
    const print = document.createElement('canvas');
    cover(print, index);
    print.setAttribute('aria-hidden', 'true');
    article.append(print);
  }
  for (const [title, body] of entry.body) article.append(element('h3', title), element('p', body));
  const links = document.createElement('div');
  links.className = 'action-row';
  if (project) {
    if (project.release)
      links.append(
        link('版本与下载', 'https://github.com/a1meon/' + project.release + '/releases/latest'),
      );
    links.append(link('GitHub 仓库', items[index].href));
  } else links.append(link(...entry.link));
  article.append(links);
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
function preview(i) {
  draw(gallery[i].querySelector('canvas'), i, { time: initial[i], x: 0, y: 0 });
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
  $('.exhibit-controls p').textContent = [
    '拖动调整光带的形态与倾角',
    '拖动改变干涉中心的位置',
    '拖动旋转粒子云',
  ][i];
  setPlaying(!reduced.matches);
  if (!exhibit.open) exhibit.showModal();
  draw(artwork, i, state);
  start();
}

const projectIds = Object.keys(projects),
  noteIds = Object.keys(notes);
const baseTitle = document.title;
function route() {
  const id = location.hash.slice(1);
  const i = gallery.findIndex((item) => item.dataset.id === id);
  const reading = projectIds.includes(id) || noteIds.includes(id);
  if (!reading && reader.open) reader.close();
  if (i === -1 && exhibit.open) exhibit.close();
  if (reading) read(id);
  if (i !== -1) openPrint(i);
  document.title = reading
    ? $('#read-title').textContent + ' — a1meon'
    : i !== -1
      ? $('#display-title').textContent + ' — a1meon'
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
        ? projectIds.includes(id) || noteIds.includes(id)
        : gallery.some((item) => item.dataset.id === id);
    const origin = fromReel;
    fromReel = false;
    if (isCurrent) {
      const back = projectIds.includes(id) ? '#work' : noteIds.includes(id) ? '#notes' : '#lab';
      history.replaceState(null, '', origin ? '#top' : back);
      if (!origin && scrollY < innerHeight * 0.3) $(back).scrollIntoView({ behavior: 'instant' });
      document.title = baseTitle;
    }
  });
}
addEventListener('hashchange', route);
route();
