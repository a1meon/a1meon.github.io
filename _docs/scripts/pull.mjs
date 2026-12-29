// 从 GitHub 拉取四个产品的更新日志，写成网页和飞书共用的 Markdown。
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PRODUCTS, load, newer } from '../lib/sources.mjs';

// 代码以外的尖括号和双花括号按普通文字显示，避免被当成网页标签。
const plain = (s) => s.split(/(```[\s\S]*?```|`[^`\n]*`)/).map((x, i) => (i % 2 ? x : x.replace(/</g, '&lt;').replace(/\{\{/g, '&#123;&#123;'))).join('');

const root = new URL('../', import.meta.url);
const read = async (p) => { try { return JSON.parse(await readFile(new URL(p, root), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
await mkdir(new URL('data/', root), { recursive: true });

const results = await Promise.all(Object.entries(PRODUCTS).map(async ([id, p]) => {
  const live = await load(id);
  if (!live.length) throw new Error(`${p.name}：没有取到任何版本，已停止，原有内容未改动`);
  const history = (await read(`history/${id}.json`)) || { versions: [] };
  const known = new Set(live.map((x) => x.v));
  const all = [...live, ...history.versions.filter((x) => x.label || !known.has(x.v))];
  all.sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : newer(a.v, b.v) ? -1 : 1));
  const old = await read(`data/${id}.json`);
  if (old && old.versions.length > all.length) throw new Error(`${p.name}：版本数从 ${old.versions.length} 变成 ${all.length}，可能没取全，已停止`);
  return { id, p, history, latest: live[0].v, all, added: all.filter((x) => !old?.versions.some((o) => o.v === x.v && o.label === x.label)) };
}));

for (const { id, p, history, latest, all, added } of results) {
  await writeFile(new URL(`data/${id}.json`, root), JSON.stringify({ id, name: p.name, repo: p.repo, latest, versions: all }, null, 1) + '\n');
  const title = /[a-z]$/i.test(p.name) ? `${p.name} 更新日志` : `${p.name}更新日志`;
  const body = all.map((x) => {
    const label = x.label ? `（${x.label}）` : '';
    return `<section class="rel"><div class="rel-head">\n\n## ${x.v}${label} {#v${x.v.replace(/\./g, '-')}${x.label ? '-old' : ''}}\n\n<p class="when"><time>${x.date}</time> <a href="${x.url}" target="_blank" rel="noreferrer">原始记录</a></p>\n\n</div><div class="rel-body">\n\n${x.title ? `**${plain(x.title.replace(/。$/, ''))}**\n\n` : ''}${plain(x.notes).trim().replace(/^(> \[!\w+\])$/gm, '$1 注意')}\n\n</div></section>`;
  }).join('\n\n');
  await mkdir(new URL(`${id}/`, root), { recursive: true });
  await writeFile(new URL(`${id}/changelog.md`, root),
    `---\ntitle: ${title}\noutline: [2, 2]\neditLink: false\n---\n\n# ${title}\n\n<!-- 由 scripts/pull.mjs 生成，请勿手改。早期版本在 history/${id}.json。 -->\n\n当前最新版本：**${latest}**。内容来自 [GitHub 仓库](https://github.com/${p.repo})，新版本发布后会自动出现在这里。\n${history.note ? `\n${history.note}\n` : ''}\n<LiveLog id="${id}" latest="${latest}" />\n\n${body}\n`);
  console.log(`${p.name}：最新 ${latest}，共 ${all.length} 个版本${added.length && added.length < all.length ? `，新增 ${added.map((x) => x.v).join('、')}` : ''}`);
}
