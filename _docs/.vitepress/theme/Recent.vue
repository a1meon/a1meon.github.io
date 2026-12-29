<script setup>
import { onMounted, ref } from 'vue';
import { withBase } from 'vitepress';
import { data } from './latest.data.js';
import { live } from './live.js';

const line = (x) => (x.title || x.notes.split('\n').map((l) => l.replace(/^[-*\s>]+|\*\*/g, '').trim()).find((l) => l.length > 8 && !/^下载 /.test(l)) || '').replace(/[`]/g, '').replace(/。$/, '');
const pack = (p, list) => list.slice(0, 3).map((x) => ({ id: p.id, name: p.name, v: x.v, date: x.date, text: line(x) }));
const top = (all) => all.flat().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 8);
const parts = data.map((p) => pack(p, p.versions));
const items = ref(top(parts));
onMounted(() => data.forEach(async (p, i) => { try { parts[i] = pack(p, await live(p.id)); items.value = top(parts); } catch {} }));
</script>

<template>
  <section class="recent" id="recent">
    <h2>最近更新</h2>
    <a v-for="x in items" :key="x.id + x.v" :href="withBase(`/${x.id}/changelog.html#v${x.v.replace(/\./g, '-')}`)">
      <time>{{ x.date }}</time><b>{{ x.name }} {{ x.v }}</b><span>{{ x.text }}</span>
    </a>
  </section>
</template>
