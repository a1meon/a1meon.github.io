import { readFileSync } from 'node:fs';
import { PRODUCTS } from '../../lib/sources.mjs';

// 产品说明只写在首页 index.md 里，这里读出来给各产品的开头用。
const plain = (s) => (s.startsWith('"') ? JSON.parse(s) : s);
const intro = (id) => plain(readFileSync(new URL('../../index.md', import.meta.url), 'utf8').match(new RegExp(`- id: ${id}\\n(?:    (?!text).*\\n)*    text: (.*)`))[1]);
const ids = ['seedance', 'sparkprogram', 'qingtu', 'voluma'];
export default {
  watch: ['../../data/*.json', '../../index.md'],
  load: () => ids.map((id) => {
    const d = JSON.parse(readFileSync(new URL(`../../data/${id}.json`, import.meta.url), 'utf8'));
    return { id, name: d.name, repo: PRODUCTS[id].repo, text: intro(id), latest: d.latest, versions: d.versions.slice(0, 3).map(({ v, date, title, notes }) => ({ v, date, title, notes })) };
  }),
};
