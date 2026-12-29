<script setup>
// 更新日志顶部的一行说明，以及还没同步进网页的新版本。
import { onMounted, ref } from 'vue';
import { PRODUCTS, brief, newer, rest } from '../../lib/sources.mjs';
import { live } from './live.js';

const props = defineProps({ id: String, latest: String, count: Number });
const fresh = ref([]), state = ref(''), all = ref(false);
onMounted(async () => {
  try {
    const list = (await live(props.id)).filter((x) => newer(x.v, props.latest));
    if (list.length) {
      const { default: MarkdownIt } = await import('markdown-it');
      const md = new MarkdownIt({ html: false, linkify: true });
      fresh.value = list.map((x) => ({ ...x, text: brief(x), html: md.render(rest(x)) + md.render(x.notes.replace(/^> \[!\w+\]$/gm, '> **注意**\n>')) }));
    }
  } catch { state.value = 'fail'; }
});
const toggle = () => {
  all.value = !all.value;
  document.querySelectorAll('.vp-doc :is(.rel, .older)').forEach((d) => { d.open = all.value; });
};
</script>

<template>
  <div class="log-top">
    <p>共 {{ count + fresh.length }} 个版本，取自 <a :href="`https://github.com/${PRODUCTS[id].repo}`" target="_blank" rel="noreferrer">GitHub 仓库</a>。<template v-if="state === 'fail'">暂时连不上 GitHub，这是最近一次同步的内容。</template></p>
    <button type="button" @click="toggle">{{ all ? '全部收起' : '全部展开' }}</button>
  </div>
  <details v-for="x in fresh" :key="x.v" class="rel">
    <summary>
      <h2 :id="'v' + x.v.replace(/\./g, '-')">{{ x.v }}</h2>
      <p><i>新</i>{{ x.text }}</p><time>{{ x.date }}</time>
    </summary>
    <div class="rel-body">
      <div v-html="x.html" />
      <p class="src"><a :href="x.url" target="_blank" rel="noreferrer">GitHub 原文</a></p>
    </div>
  </details>
</template>
