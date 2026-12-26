// Follow native scroll. The visible preview frame also sets the WebGL viewport.
const $ = (s) => document.querySelector(s);
const stage = $('#stage'),
  work = $('#work'),
  art = $('#project-art'),
  bar = $('header');
const items = [...document.querySelectorAll('.project')];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n) => Math.min(1, Math.max(0, n));
const backgrounds = ['#cbd8ff', '#ffc1a1', '#d5fa56', '#323233'];
const portraits = [...document.querySelectorAll('.print')];
const lines = [...document.querySelectorAll('.story')];
const progress = $('.scale'),
  deck = $('.deck');
const lab = $('#lab'),
  about = $('#about'),
  signature = $('.signature');
export const journey = {
  enabled: false,
  scroll: 0,
  step: 0,
  hover: -1,
  x: 0,
  y: 0,
  w: 0,
  h: 0,
  selected: 0,
  tiltX: 0,
  tiltY: 0,
};
let lastScroll = -Infinity;

function show(i) {
  if (i === journey.selected && items[i].classList.contains('active')) return;
  journey.selected = i;
  items.forEach((el, j) => el.classList.toggle('active', i === j));
  art.style.backgroundColor = backgrounds[i];
  progress.firstElementChild.textContent = '0' + (i + 1);
  progress.style.setProperty('--progress', (i + 1) / items.length);
  art.classList.toggle('inverted', i === 3);
}

function sample() {
  if (!journey.enabled) return;
  const H = stage.clientHeight;
  const panel = art.getBoundingClientRect();
  const first = items[0].getBoundingClientRect();
  const mobile = innerWidth <= 740;
  const scroll = clamp(scrollY / (work.offsetTop - bar.offsetHeight));
  // Use a line just below the mobile preview so the selected title stays legible.
  const line = mobile
    ? bar.offsetHeight + panel.height + first.height * 0.84
    : Math.min(H * 0.38, bar.offsetHeight + first.height * 0.96);
  const step = Math.max(0, Math.min(items.length - 1, Math.floor((line - first.top) / first.height)));
  Object.assign(journey, {
    scroll,
    step,
    x: panel.left + panel.width * 0.5,
    y: panel.top + panel.height * 0.5,
    w: panel.width,
    h: panel.height,
  });
  deck.style.opacity = clamp(1 - scroll * 7);
  deck.style.visibility = scroll > 0.16 ? 'hidden' : '';
  show(step);
  const lift = clamp((H - lab.getBoundingClientRect().top) / Math.min(H * 0.62, 470));
  lab.style.setProperty('--lift', lift);
  portraits.forEach((card, i) => {
    const y = card.getBoundingClientRect().top;
    const k = clamp((H - y) / (H * 0.54) - (mobile ? 0 : i * 0.085));
    card.style.setProperty('--lift', k);
  });
  for (const row of lines) {
    const k = clamp((H - row.getBoundingClientRect().top) / (H * 0.22));
    row.style.setProperty('--reveal', k);
  }
  signature.style.setProperty('--end', clamp(1 - about.getBoundingClientRect().top / H));
}

function setup() {
  journey.enabled = !root.classList.contains('no-webgl') && !reduced.matches;
  root.classList.toggle('journey', journey.enabled);
  journey.hover = -1;
  if (!journey.enabled) {
    deck.style.opacity = '';
    deck.style.visibility = '';
    journey.scroll = journey.step = 0;
    return;
  }
  sample();
}

export function connectJourney() {
  setup();
  addEventListener('resize', setup);
  reduced.addEventListener('change', setup);
  new ResizeObserver(sample).observe(work);
  window.addEventListener(
    'scroll',
    () => {
      lastScroll = performance.now();
      journey.hover = -1;
      journey.tiltX = journey.tiltY = 0;
      sample();
    },
    { passive: true },
  );
  items.forEach((item, i) => {
    item.addEventListener('pointermove', (e) => {
      if (!journey.enabled || e.pointerType === 'touch' || performance.now() - lastScroll < 90) return;
      journey.hover = i;
      show(i);
    });
    item.addEventListener('focus', () => {
      if (!journey.enabled) return;
      journey.hover = i;
      show(i);
    });
  });
  $('.work-layout').addEventListener('pointerleave', () => {
    if (!journey.enabled) return;
    journey.hover = -1;
    show(journey.step);
  });
  art.addEventListener('pointermove', (e) => {
    if (!journey.enabled || e.pointerType === 'touch') return;
    const rect = art.getBoundingClientRect();
    journey.tiltX = (e.clientX - rect.left) / rect.width - 0.5;
    journey.tiltY = (e.clientY - rect.top) / rect.height - 0.5;
  });
  art.addEventListener('pointerleave', () => (journey.tiltX = journey.tiltY = 0));
  art.addEventListener('click', () => {
    if (journey.enabled) items[journey.selected].click();
  });
}
