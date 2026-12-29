<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useData, withBase } from 'vitepress';
import { data } from './latest.data.js';
import Recent from './Recent.vue';
import { deck } from '../../../assets/ribbon.js';

const { frontmatter: f } = useData();
const latest = (id) => data.find((x) => x.id === id).latest;
const go = (id, page = '') => withBase(`/${id}/${page}`);
const on = ref(0), canvas = ref(), plain = ref(false);
const track = ref();
let view, last;
const show = (i) => { if (i === on.value) return; on.value = i; view?.show(i); };
// 电脑上首屏会停住：往下滚依次翻到四个产品，翻完再继续往下。
const span = () => { const r = track.value.getBoundingClientRect(); return [r.top + scrollY, r.height - innerHeight]; };
const follow = () => {
  const [top, room] = span();
  if (room > 40) show(Math.max(0, Math.min(f.value.products.length - 1, Math.floor(((scrollY - top + 1) / room) * f.value.products.length))));
};
const pick = (i) => {
  const [top, room] = span();
  if (room > 40) scrollTo({ top: top + (room * (i + 0.5)) / f.value.products.length, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  else show(i);
};
onMounted(() => {
  try {
    view = deck(canvas.value, f.value.products.map((p) => p.image), (w, h) => {
      const W = Math.min(w * 0.88, h * 0.84 * 1.6);
      return { x: (w - W) / 2, y: (h - W / 1.6) / 2, w: W, h: W / 1.6 };
    }, matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch { plain.value = true; }
  follow();
  addEventListener('scroll', follow, { passive: true });
});
onUnmounted(() => { removeEventListener('scroll', follow); view?.dispose(); });
// 鼠标在图上划过时，图片跟着轻轻扭一下。
const brush = (e) => {
  const t = performance.now();
  if (view && last && t - last.t < 120) view.push(e.offsetX, e.offsetY, Math.max(-3, Math.min(3, ((e.offsetX - last.x) / Math.max(8, t - last.t)) * 1.6)), 0.16);
  last = { x: e.offsetX, t };
};
</script>

<template>
  <main class="home">
    <div ref="track" class="track"><section class="stage">
      <div>
        <h1>{{ f.heading }}</h1>
        <div class="names">
          <article v-for="(p, i) in f.products" :key="p.id" :class="{ on: on === i }">
            <h2><button :aria-expanded="on === i" @click="pick(i)">{{ p.name }}</button></h2>
            <div class="more" :inert="on !== i"><div>
              <p>{{ p.text }}</p>
              <nav :aria-label="p.name">
                <a :href="go(p.id)">安装</a>
                <a :href="go(p.id, 'guide.html')">使用指南</a>
                <a :href="go(p.id, 'changelog.html')">更新日志 {{ latest(p.id) }}</a>
              </nav>
            </div></div>
          </article>
        </div>
      </div>
      <div class="screen">
        <img v-if="plain" :src="f.products[on].image" alt="">
        <canvas v-else ref="canvas" aria-hidden="true" @pointermove="brush"></canvas>
      </div>
    </section></div>
    <Recent />
  </main>
</template>
