<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import DefaultTheme from 'vitepress/theme';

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
  <Layout />
  <dialog ref="box" class="zoom" aria-label="查看大图" @click="box.close()"><img v-if="big" :src="big.src" :alt="big.alt"></dialog>
</template>
