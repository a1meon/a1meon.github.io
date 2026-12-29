<script setup>
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { data } from './latest.data.js';

const { page, frontmatter } = useData();
const product = computed(() => (page.value.relativePath.endsWith('changelog.md') ? null : data.find((x) => page.value.relativePath.startsWith(`${x.id}/`))));
const note = computed(() => /^notes\/(?!index)/.test(page.value.relativePath));
</script>

<template>
  <div v-if="product" class="page-top"><span>{{ product.name }} {{ product.latest }}</span></div>
  <div v-else-if="note" class="page-top"><a :href="withBase('/notes/')">笔记</a><span>{{ frontmatter.tag }}</span></div>
</template>
