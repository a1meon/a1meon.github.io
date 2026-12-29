<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import PageTop from './PageTop.vue';
import Hero from './Hero.vue';

const { Layout } = DefaultTheme;
const big = ref(null);
const box = ref();
const open = (e) => {
  const i = e.target.closest?.('.vp-doc img');
  if (!i) return;
  big.value = { src: i.src, alt: i.alt };
  requestAnimationFrame(() => box.value?.showModal());
};
// 换页时，首页的产品名和截图会移动、变形成教程页的标题和首图。
const router = useRouter();
const tag = () => {
  const mark = (el, name) => { if (el) el.style.viewTransitionName = name; };
  document.querySelectorAll('[style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; });
  const seen = (el) => { const r = el?.getBoundingClientRect(); return r && r.height > 0 && r.bottom > 0 && r.top < innerHeight ? el : null; };
  mark(seen(document.querySelector('.names .on h2 a, .hero .name, .vp-doc h1')), 'title');
  mark(seen(document.querySelector('.screen canvas.on, .screen img, .hero img')), 'shot');
};
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const change = () => {
  if (!document.startViewTransition || document.hidden || window !== window.top || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
  tag();
  return new Promise((go) => {
    const move = document.startViewTransition(async () => {
      go();
      await wait(50);
      const img = document.querySelector('.hero img');
      if (img && !img.complete) await Promise.race([img.decode().catch(() => {}), wait(350)]);
      tag();
    });
    move.ready.catch(() => {});
    move.finished.catch(() => {});
    move.updateCallbackDone.catch(() => {}).finally(go);
  });
};
// 链接指向更新日志里的某个版本时，先把它展开。
const reveal = () => {
  const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el || !el.closest('.rel')) return;
  for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  requestAnimationFrame(() => el.closest('.rel').scrollIntoView({ block: 'start' }));
};
onMounted(() => {
  document.addEventListener('click', open);
  addEventListener('hashchange', reveal);
  router.onAfterPageLoad = change;
  router.onAfterRouteChange = () => setTimeout(reveal, 60);
  reveal();
});
onUnmounted(() => { document.removeEventListener('click', open); removeEventListener('hashchange', reveal); });
</script>

<template>
  <Layout>
    <template #nav-bar-title-before><svg class="mark" viewBox="0 0 54 36" aria-hidden="true"><path fill="currentColor" d="M0 35 19 1h9L9 35zm13 0L32 1h9L22 35zm13 0L45 1h9L35 35zm15 0 7-12.5L54 35Z" /></svg></template>
    <template #doc-top><Hero /></template>
    <template #doc-before><PageTop /></template>
  </Layout>
  <dialog ref="box" class="zoom" aria-label="查看大图" @click="box.close()"><img v-if="big" :src="big.src" :alt="big.alt"></dialog>
</template>
