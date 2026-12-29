<script setup>
import { withBase } from 'vitepress';
import { data } from './notes.data.js';

const tags = [...new Set(['导演', '分镜', '提示词', '软件开发', ...data.map((x) => x.tag)])].map((tag) => ({ tag, list: data.filter((x) => x.tag === tag) })).filter((g) => g.list.length);
</script>

<template>
  <div class="notes-list">
    <section v-for="g in tags" :key="g.tag">
      <h2 :id="g.tag || '其他'">{{ g.tag || '其他' }}</h2>
      <div class="lines">
        <a v-for="x in g.list" :key="x.slug" :href="withBase(`/notes/${x.slug}.html`)"><b>{{ x.title }}</b><span>{{ x.text }}</span></a>
      </div>
    </section>
  </div>
</template>
