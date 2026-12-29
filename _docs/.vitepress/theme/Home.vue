<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useData, withBase } from 'vitepress';
import { data } from './latest.data.js';
import { data as notes } from './notes.data.js';
import Recent from './Recent.vue';
import { deck } from '../../../assets/ribbon.js';

const { frontmatter: f } = useData();
const go = (id, page = '') => withBase(`/${id}/${page}`);
const image = (id) => `/assets/work/${id}.webp`;
const on = ref(0), canvas = ref(), plain = ref(false);
let view, last;
// 点名字直接进入产品页。鼠标经过时，右边换成对应的图。
const show = (i) => { on.value = i; view?.show(i); };
onMounted(() => {
  if (!canvas.value.clientWidth) return; // 手机上每个产品自带图片
  try {
    view = deck(canvas.value, data.map((p) => image(p.id)), (w, h) => {
      const W = Math.min(w, h * 0.92 * 1.6);
      return { x: (w - W) / 2, y: (h - W / 1.6) / 2, w: W, h: W / 1.6 };
    }, matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch { plain.value = true; }
});
onUnmounted(() => view?.dispose());
// 鼠标在图上划过时，图片跟着轻轻扭一下。
const brush = (e) => {
  const t = performance.now();
  if (view && last && t - last.t < 120) view.push(e.offsetX, e.offsetY, Math.max(-3, Math.min(3, ((e.offsetX - last.x) / Math.max(8, t - last.t)) * 1.6)), 0.16);
  last = { x: e.offsetX, t };
};
const picks = ['导演', '分镜', '提示词', '软件开发'].map((t) => notes.find((x) => x.tag === t)).filter(Boolean);
</script>

<template>
  <main class="home">
    <h1 class="visually-hidden">{{ f.heading }}</h1>
    <section class="stage">
      <div class="names">
        <article v-for="(p, i) in data" :key="p.id" :class="{ on: on === i }" @pointerenter="show(i)" @focusin="show(i)">
          <a :href="go(p.id)" tabindex="-1" aria-hidden="true"><img :src="image(p.id)" alt="" width="1600" height="1000" loading="lazy"></a>
          <h2><a :href="go(p.id)">{{ p.name }}<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16h25M18 6l10 10-10 10" /></svg></a></h2>
          <p>{{ p.text }}</p>
          <nav :aria-label="p.name">
            <a :href="go(p.id, 'guide.html')">{{ p.id === 'seedance' ? '使用方法' : '使用指南' }}</a>
            <a v-if="p.id === 'seedance'" :href="go(p.id, 'prompt.html')">提示词指南</a>
            <a :href="go(p.id, 'changelog.html')">更新日志 {{ p.latest }}</a>
          </nav>
        </article>
      </div>
      <a class="screen" :href="go(data[on].id)" tabindex="-1" aria-hidden="true">
        <img v-if="plain" :src="image(data[on].id)" alt="">
        <canvas v-else ref="canvas" @pointermove="brush"></canvas>
      </a>
    </section>
    <section class="home-list">
      <h2>笔记<br><a :href="withBase('/notes/')">全部 {{ notes.length }} 篇</a></h2>
      <div class="lines">
        <a v-for="x in picks" :key="x.slug" :href="withBase(`/notes/${x.slug}.html`)"><b>{{ x.title }}</b><small>{{ x.tag }}</small></a>
      </div>
    </section>
    <Recent />
  </main>
</template>
