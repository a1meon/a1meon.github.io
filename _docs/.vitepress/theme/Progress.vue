<script setup>
// 侧栏边上的细带：读过的部分翻成绿色，扭转的位置就是阅读进度。
import { onMounted, onUnmounted, ref } from 'vue';
import { ribbon } from '../../../assets/ribbon.js';

const props = defineProps({ dark: Boolean });
const canvas = ref();
let band, before = -1;
const fill = (color) => {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  const g = c.getContext('2d');
  g.fillStyle = color;
  g.fillRect(0, 0, 8, 8);
  return c;
};
const read = () => {
  const room = document.documentElement.scrollHeight - innerHeight;
  const p = room > 40 ? 0.04 + 0.98 * (scrollY / room) : 1.1;
  if (Math.abs(p - before) < 0.002) return;
  before = p;
  band.pose(0, (v) => (v < p ? Math.PI : 0), { time: 160, lag: 0 });
};
onMounted(() => {
  if (!matchMedia('(min-width: 960px)').matches) return;
  try {
    band = ribbon(canvas.value, { picture: true, depth: 0.1, still: matchMedia('(prefers-reduced-motion: reduce)').matches, layout: (w, h) => ({ x: 2, y: 0, w: w - 4, h }) });
  } catch { return; }
  band.load(0, fill(props.dark ? '#2c2c2e' : '#deded7'));
  band.load(1, fill('#a5ff49'));
  read();
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', read);
});
onUnmounted(() => {
  removeEventListener('scroll', read);
  removeEventListener('resize', read);
  band?.dispose();
});
</script>

<template><canvas ref="canvas" class="band" aria-hidden="true"></canvas></template>
