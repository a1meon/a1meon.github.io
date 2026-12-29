<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import DefaultTheme from 'vitepress/theme';
import PageTop from './PageTop.vue';

const { Layout } = DefaultTheme;
const big = ref(null);
const box = ref();
const open = (e) => {
  const i = e.target.closest?.('.vp-doc img');
  if (!i) return;
  big.value = { src: i.src, alt: i.alt };
  requestAnimationFrame(() => box.value?.showModal());
};
onMounted(() => document.addEventListener('click', open));
onUnmounted(() => document.removeEventListener('click', open));
</script>

<template>
  <Layout>
    <template #nav-bar-title-before><svg class="mark" viewBox="0 0 54 36" aria-hidden="true"><path fill="currentColor" d="M0 35 19 1h9L9 35zm13 0L32 1h9L22 35zm13 0L45 1h9L35 35zm15 0 7-12.5L54 35Z" /></svg></template>
    <template #doc-before><PageTop /></template>
  </Layout>
  <dialog ref="box" class="zoom" aria-label="查看大图" @click="box.close()"><img v-if="big" :src="big.src" :alt="big.alt"></dialog>
</template>
