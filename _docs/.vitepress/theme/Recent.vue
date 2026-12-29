<script setup>
import { onMounted, ref } from 'vue';
import { withBase } from 'vitepress';
import { data } from './latest.data.js';
import { brief } from '../../lib/sources.mjs';
import { live } from './live.js';

const pack = (p, list) => list.slice(0, 2).map((x) => ({ id: p.id, name: p.name, v: x.v, date: x.date, text: brief(x) }));
const top = (all) => all.flat().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 6);
const parts = data.map((p) => pack(p, p.versions));
const items = ref(top(parts));
onMounted(() => data.forEach(async (p, i) => { try { parts[i] = pack(p, await live(p.id)); items.value = top(parts); } catch {} }));
</script>

<template>
  <section class="home-list" id="recent">
    <h2>最近更新</h2>
    <div class="lines">
      <a v-for="x in items" :key="x.id + x.v" :href="withBase(`/${x.id}/changelog.html#v${x.v.replace(/\./g, '-')}`)">
        <b>{{ x.name }} {{ x.v }}</b><time>{{ x.date }}</time><span>{{ x.text }}</span>
      </a>
    </div>
  </section>
</template>
