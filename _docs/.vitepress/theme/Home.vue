<script setup>
import { useData, withBase } from 'vitepress';
import { data } from './latest.data.js';
import Recent from './Recent.vue';

const { frontmatter: f } = useData();
const latest = (id) => data.find((x) => x.id === id).latest;
const go = (id, page = '') => withBase(`/${id}/${page}`);
</script>

<template>
  <main class="home">
    <header class="home-head">
      <div>
        <h1>{{ f.heading }}</h1>
        <img :src="withBase('/img/home-form.jpg')" alt="" width="1180" height="980">
      </div>
    </header>
    <section class="home-grid" aria-label="产品">
      <article v-for="p in f.products" :key="p.id">
        <a class="home-art" :href="go(p.id, 'guide.html')" :aria-label="`${p.name}使用指南`"><img :src="withBase(p.image)" alt=""></a>
        <h2>{{ p.name }}</h2>
        <p>{{ p.text }}</p>
        <nav :aria-label="p.name">
          <a :href="go(p.id)">安装</a>
          <a :href="go(p.id, 'guide.html')">使用指南</a>
          <a :href="go(p.id, 'changelog.html')">更新日志 {{ latest(p.id) }}</a>
        </nav>
      </article>
    </section>
    <Recent />
  </main>
</template>
