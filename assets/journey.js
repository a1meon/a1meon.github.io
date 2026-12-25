// All offsets are measured from the document's real scroll position.
// Sticky layout does the pinning, so trackpads, touch, anchors and Back agree.
const $ = (s) => document.querySelector(s);
const stage = $('#stage'),
  work = $('#work'),
  art = $('#project-art');
const items = [...document.querySelectorAll('.project')];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n) => Math.min(1, Math.max(0, n));
const backgrounds = ['#cbd8ff', '#ffc1a1', '#daee5a', '#343335'];
const portraits = [...document.querySelectorAll('.print')];
const lines = [...document.querySelectorAll('.story')];
const progress = $('.scale');
const deck = $('.deck');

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
  if (i === journey.selected) return;
  journey.selected = i;
  items.forEach((el, j) => el.classList.toggle('active', i === j));
  art.style.backgroundColor = backgrounds[i];
  progress.firstElementChild.textContent = '0' + (i + 1);
  art.classList.toggle('inverted', i === 3);
}

function sample() {
  if (!journey.enabled) return;
  const H = stage.clientHeight;
  const bounds = work.getBoundingClientRect();
  const panel = art.getBoundingClientRect();
  const scroll = clamp(1 - bounds.top / H);
  const step = clamp(-bounds.top / Math.max(1, bounds.height - H)) * 3;
  const mobile = innerWidth <= 740;
  // Bring the two columns on stage before the first screen has entirely left.
  // Measure from layout positions, not the animated transform.
  const leadIn = (1 - scroll) * H * (mobile ? 0.55 : 0.82);
  const targetY =
    art.offsetTop + panel.height * 0.5 + bounds.top + (step / 3) * (bounds.height - H) - leadIn;
  Object.assign(journey, {
    scroll,
    step,
    x: panel.left + panel.width * 0.5,
    y: Math.min(H * (mobile ? 0.46 : 0.554), targetY),
    w: panel.width,
    h: panel.height,
  });
  const shown = clamp((scroll - 0.25) / 0.59);
  const easing = shown * shown * (3 - 2 * shown);
  deck.style.opacity = clamp(1 - scroll * 6);
  deck.style.visibility = scroll > 0.22 ? 'hidden' : '';
  work.style.setProperty('--enter', easing);
  work.style.setProperty('--lead-in', -leadIn + 'px');
  work.style.pointerEvents = scroll < 0.56 ? 'none' : '';
  root.style.setProperty('--nav-shade', clamp((scroll - 0.08) * 2.9));
  progress.style.setProperty('--progress', (1 + step) * 0.25);
  show(Math.round(step));
  if (!reduced.matches) {
    const lead = $('#lab').getBoundingClientRect().top;
    const lift = clamp((H - lead) / Math.min(H * 0.62, 470));
    $('#lab').style.setProperty('--lift', lift);
    portraits.forEach((card, i) => {
      const y = card.getBoundingClientRect().top;
      const k = clamp((H - y) / (H * 0.54) - (mobile ? 0 : i * 0.095));
      card.style.setProperty('--lift', k);
    });
    for (const line of lines) {
      const k = clamp((H - line.getBoundingClientRect().top) / (H * 0.22));
      line.style.setProperty('--reveal', k);
    }
    const reveal = clamp(1 - $('#about').getBoundingClientRect().top / H);
    $('.signature').style.setProperty('--end', reveal);
  }
}
function setup() {
  journey.enabled =
    !root.classList.contains('no-webgl') &&
    !reduced.matches &&
    (innerWidth <= 740 ? innerHeight >= 640 : innerHeight >= 540);
  root.classList.toggle('journey', journey.enabled);
  if (!journey.enabled) {
    deck.style.opacity = '';
    deck.style.visibility = '';
    work.style.pointerEvents = '';
    journey.scroll = 0;
    journey.step = 0;
  }
  sample();
}
export function connectJourney() {
  setup();
  addEventListener('resize', setup);
  reduced.addEventListener('change', setup);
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
      if (!journey.enabled || e.pointerType === 'touch' || performance.now() - lastScroll < 120) return;
      journey.hover = i;
      show(i);
    });
  });
  $('.projects').addEventListener('pointerleave', () => {
    if (!journey.enabled) return;
    journey.hover = -1;
    show(Math.round(journey.step));
  });
  art.addEventListener('pointermove', (e) => {
    if (!journey.enabled || e.pointerType === 'touch') return;
    const rect = art.getBoundingClientRect();
    journey.tiltX = (e.clientX - rect.left) / rect.width - 0.5;
    journey.tiltY = (e.clientY - rect.top) / rect.height - 0.5;
  });
  art.addEventListener('pointerleave', () => {
    journey.tiltX = journey.tiltY = 0;
  });
  art.addEventListener('click', () => {
    if (journey.enabled) items[journey.selected].click();
  });
}
