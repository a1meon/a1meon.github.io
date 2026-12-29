<script setup>
import { computed, onMounted, ref } from 'vue';
import { data } from './latest.data.js';
import { newer } from '../../lib/sources.mjs';
import { live } from './live.js';

const props = defineProps({ id: String });
const v = ref(data.find((x) => x.id === props.id).latest);
onMounted(async () => { try { const [top] = await live(props.id); if (newer(top.v, v.value)) v.value = top.v; } catch {} });
const rows = computed(() => {
  if (props.id === 'voluma') return [['Windows 10 / 11，64 位', 'Voluma.exe'], ['macOS 13 及以上，Apple 和 Intel 芯片通用', 'Voluma.dmg']];
  const n = `Qingtu-${v.value}`;
  return [['Mac，Apple 芯片', `${n}-mac-arm64.dmg`], ['Mac，Intel 芯片', `${n}-mac-x64.dmg`], ['Windows 64 位', `${n}-win-x64.exe`]];
});
const gh = (f) => `https://github.com/a1meon/${props.id === 'voluma' ? 'Voluma' : 'qingtu'}/releases/download/v${v.value}/${f}`;
const cnb = (f) => `https://cnb.cool/a1meon/qingtu/-/releases/download/v${v.value}/${f}`;
</script>

<template>
  <table class="dl">
    <thead><tr><th>最新版 {{ v }}</th><th>下载</th></tr></thead>
    <tbody><tr v-for="[os, f] in rows" :key="f"><td>{{ os }}</td><td><a v-if="id === 'qingtu'" :href="cnb(f)">国内下载</a> <a :href="gh(f)">GitHub</a></td></tr></tbody>
  </table>
</template>
