<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import { data } from './latest.data.js';

const { page, theme } = useData();
const product = computed(() => data.find((x) => page.value.relativePath.startsWith(`${x.id}/`)));
const edit = computed(() => page.value.relativePath.endsWith('changelog.md') ? '' : theme.value.edit + page.value.relativePath);
</script>

<template>
  <div v-if="product && edit" class="page-top">
    <span>{{ product.name }} {{ product.latest }}</span>
    <a :href="edit" target="_blank" rel="noreferrer">修改这一页</a>
  </div>
</template>
