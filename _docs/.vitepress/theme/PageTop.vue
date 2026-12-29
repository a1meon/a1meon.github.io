<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import { data } from './latest.data.js';

const { page } = useData();
const product = computed(() => data.find((x) => page.value.relativePath.startsWith(`${x.id}/`)));
const show = computed(() => !page.value.relativePath.endsWith('changelog.md'));
</script>

<template>
  <div v-if="product && show" class="page-top">
    <span>{{ product.name }} {{ product.latest }}</span>
  </div>
</template>
