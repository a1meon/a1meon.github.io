<script setup>
import { onMounted, ref } from 'vue';
import { newer } from '../../lib/sources.mjs';
import { live } from './live.js';

const props = defineProps({ id: String, latest: String });
const fresh = ref([]);
const state = ref('');
onMounted(async () => {
  try {
    const list = (await live(props.id)).filter((x) => newer(x.v, props.latest));
    if (list.length) {
      const { default: MarkdownIt } = await import('markdown-it');
      const md = new MarkdownIt({ html: false, linkify: true });
      fresh.value = list.map((x) => ({ ...x, html: md.render(x.notes.replace(/^> \[!\w+\]$/gm, '> **注意**\n>')) }));
    }
    state.value = 'ok';
  } catch { state.value = 'fail'; }
});
</script>

<template>
  <p v-if="state === 'ok' && !fresh.length" class="sync">已与 GitHub 核对，没有更新的版本。</p>
  <p v-else-if="state === 'fail'" class="sync">暂时连不上 GitHub，以下是最近一次同步的内容。</p>
  <section v-for="x in fresh" :key="x.v" class="rel">
    <div class="rel-head">
      <h2 :id="'v' + x.v.replace(/\./g, '-')">{{ x.v }} <span class="new">新</span></h2>
      <p class="when"><time>{{ x.date }}</time> <a :href="x.url" target="_blank" rel="noreferrer">原始记录</a></p>
    </div>
    <div class="rel-body">
      <p v-if="x.title"><strong>{{ x.title.replace(/。$/, '') }}</strong></p>
      <div v-html="x.html" />
    </div>
  </section>
</template>
