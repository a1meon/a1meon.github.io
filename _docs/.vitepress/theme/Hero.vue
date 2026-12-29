<script setup>
// 每个产品第一页的开头：名字、一句说明和完整的界面图。
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { data } from './latest.data.js';

const { page } = useData();
const p = computed(() => data.find((x) => page.value.relativePath === `${x.id}/index.md`));
</script>

<template>
  <div v-if="p" class="hero">
    <div>
      <p class="name">{{ p.name }}</p>
      <p>{{ p.text }}</p>
      <nav>
        <a :href="withBase(`/${p.id}/guide.html`)">{{ p.id === 'seedance' ? '使用方法' : '使用指南' }}</a>
        <a v-if="p.id === 'seedance'" :href="withBase('/seedance/prompt.html')">提示词指南</a>
        <a :href="withBase(`/${p.id}/changelog.html`)">更新日志 {{ p.latest }}</a>
        <a :href="`https://github.com/${p.repo}`" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
    </div>
    <img :src="`/assets/work/${p.id}.webp`" alt="" width="1600" height="1000">
  </div>
</template>
