<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useData, useRouter } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import PageTop from './PageTop.vue';
import Progress from './Progress.vue';

const { Layout } = DefaultTheme;
const { frontmatter, page, isDark } = useData();
const big = ref(null);
const box = ref();
const open = (e) => {
  const i = e.target.closest?.('.vp-doc img');
  if (!i) return;
  big.value = { src: i.src, alt: i.alt };
  requestAnimationFrame(() => box.value?.showModal());
};
// 换页时，首页选中的产品名和截图会移动、变形成教程页的标题和首图。
const router = useRouter();
const tag = () => {
  const mark = (el, name) => { if (el) el.style.viewTransitionName = name; };
  document.querySelectorAll('[style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; });
  const seen = (el) => { const r = el?.getBoundingClientRect(); return r && r.height > 0 && r.bottom > 0 && r.top < innerHeight ? el : null; };
  mark(seen(document.querySelector('.names .on h2 button, .vp-doc h1')), 'title');
  mark(seen(document.querySelector('.screen canvas.on, .screen img, .banner')), 'shot');
};
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const change = () => {
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
  tag();
  return new Promise((go) => {
    const move = document.startViewTransition(async () => {
      go();
      await wait(50);
      const img = document.querySelector('.banner');
      if (img && !img.complete) await Promise.race([img.decode().catch(() => {}), wait(350)]);
      tag();
    });
    move.ready.catch(() => {});
    move.updateCallbackDone.catch(() => {}).finally(go);
  });
};
onMounted(() => { document.addEventListener('click', open); router.onAfterPageLoad = change; });
onUnmounted(() => document.removeEventListener('click', open));
</script>

<template>
  <Layout>
    <template #nav-bar-title-before><svg class="mark" viewBox="0 0 54 36" aria-hidden="true"><path fill="currentColor" d="M0 35 19 1h9L9 35zm13 0L32 1h9L22 35zm13 0L45 1h9L35 35zm15 0 7-12.5L54 35Z" /></svg></template>
    <template #doc-before><PageTop /></template>
  </Layout>
  <Progress v-if="frontmatter.layout !== 'page'" :key="page.relativePath + isDark" :dark="isDark" />
  <dialog ref="box" class="zoom" aria-label="查看大图" @click="box.close()"><img v-if="big" :src="big.src" :alt="big.alt"></dialog>
</template>
