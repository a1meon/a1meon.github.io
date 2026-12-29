import { readFileSync } from 'node:fs';
import MarkdownIt from 'markdown-it';
import { sections } from '../../lib/home.mjs';
import { PRODUCTS } from '../../lib/sources.mjs';

// 产品说明只写在 home.md 里，主页、文档首页和各产品的开头共用。
const md = new MarkdownIt();
const words = (s) => md.renderInline(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const ids = ['seedance', 'sparkprogram', 'qingtu', 'voluma'];
export default {
  watch: ['../../data/*.json', '../../home.md'],
  load: () => { const text = sections(); return ids.map((id) => {
    const d = JSON.parse(readFileSync(new URL(`../../data/${id}.json`, import.meta.url), 'utf8'));
    return { id, name: d.name, repo: PRODUCTS[id].repo, text: words(text[d.name]), latest: d.latest, versions: d.versions.slice(0, 3).map(({ v, date, title, notes }) => ({ v, date, title, notes })) };
  }); },
};
