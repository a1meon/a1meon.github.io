// 把教程和更新日志同步到同一篇飞书文档。首次运行新建私有文档，之后只改有变化的章节。
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { PRODUCTS } from '../lib/sources.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const SITE = 'https://a1meon.github.io/docs';
const STATE = root + 'feishu.local.json';
const dry = process.argv.includes('--dry-run');
const run = promisify(execFile);
const md5 = (s) => createHash('md5').update(s).digest('hex');
const text = (p) => readFile(root + p, 'utf8');
const json = async (p) => { try { return JSON.parse(await readFile(p, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };

async function lark(args, content) {
  const tmp = `.feishu-${process.pid}.md`;
  if (content != null) { await writeFile(root + tmp, content); args = [...args, '--doc-format', 'markdown', '--content', `@./${tmp}`]; }
  try {
    const { stdout } = await run('lark-cli', ['docs', ...args, '--as', 'user'], { cwd: root, maxBuffer: 64e6, timeout: 280000 });
    const r = JSON.parse(stdout.slice(stdout.indexOf('{')));
    if (!r.ok || r.data?.result === 'failed') throw new Error(JSON.stringify(r).slice(0, 600));
    for (const w of r.data?.warnings || []) console.log('  提示：', String(w.message || w).slice(0, 200));
    return r.data;
  } finally { if (content != null) await rm(root + tmp, { force: true }); }
}

const outsideCode = (s, f) => s.split(/(```[\s\S]*?```|`[^`\n]*`)/).map((x, i) => (i % 2 ? x : f(x))).join('');
const escape = (s) => {
  const code = [];
  return s.replace(/^> \[!(\w+)\]\n/gm, '').replace(/```[\s\S]*?```|`[^`\n]*`/g, (x) => `\u0001${code.push(x) - 1}\u0002`)
    .replace(/([$~<])/g, '\\$1').replace(/(?<=\w)_(?=\w)/g, '\\_').replace(/\[(?![^\]\n]*\]\()/g, '\\[')
    .replace(/\u0001(\d+)\u0002/g, (_, i) => code[i]);
};

// 飞书目录会列出所有标题，所以只有产品和页面用标题，小节和版本号用加粗文字。
const plain = (s) => s.split(/(```[\s\S]*?```)/).map((x, i) => (i % 2 ? x : x.replace(/^#{2,6} (.*)$/gm, (_, t) => `**${t.replace(/\*\*/g, '').trim()}**`))).join('');

// 站点 Markdown 转飞书 Markdown。
function page(src, id, latest) {
  const file = (f) => `https://github.com/${PRODUCTS[id].repo}/releases/download/v${latest}/${f}`;
  const rows = id === 'voluma' ? [['Windows 10 / 11，64 位', 'Voluma.exe'], ['macOS 13 及以上，Apple 和 Intel 芯片通用', 'Voluma.dmg']]
    : [['Mac，Apple 芯片', `Qingtu-${latest}-mac-arm64.dmg`], ['Mac，Intel 芯片', `Qingtu-${latest}-mac-x64.dmg`], ['Windows 64 位', `Qingtu-${latest}-win-x64.exe`]];
  const table = `| 最新版 ${latest} | 下载 |\n| --- | --- |\n` + rows.map(([os, f]) => `| ${os} | ${id === 'qingtu' ? `[国内下载](https://cnb.cool/a1meon/qingtu/-/releases/download/v${latest}/${f}) ` : ''}[GitHub](${file(f)}) |`).join('\n');
  return plain(outsideCode(src.replace(/^---[\s\S]*?\n---\n/, '').replace(/^# .*\n/m, ''), (x) => x
    .replace(/<Downloads[^>]*\/>/, table)
    .replace(/<p class="credit">([\s\S]*?)<\/p>/g, (_, t) => t.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '[$2]($1)'))
    .replace(/^::: (warning|danger) (.*)\n([\s\S]*?)\n:::$/gm, (_, k, t, body) => `<callout emoji="${k === 'danger' ? '❗' : '⚠️'}" background-color="light-${k === 'danger' ? 'red' : 'yellow'}">\n\n**${t}**\n\n${body}\n\n</callout>`)
    .replace(/!\[([^\]]*)\]\(\/img\/([^)]+)\)/g, '![$1](@./public/img/$2)')
    .replace(/\]\(\.\/(guide|prompt)(#[^)]*)?\)/g, (_, p, h = '') => `](${SITE}/${id}/${p}.html${h})`)
    .replace(/\]\(\/notes\/([\w-]*)\)/g, (_, n) => `](${SITE}/notes/${n ? n + '.html' : ''})`)
    .replace(/\]\(\/([a-z]+)\/\)/g, `](${SITE}/$1/)`))).trim();
}

// 每个单元是一个二级标题加正文：两页教程和一份更新日志。
const products = await Promise.all(Object.entries(PRODUCTS).map(async ([id, p]) => {
  const d = await json(`${root}data/${id}.json`);
  const pages = await Promise.all((id === 'seedance' ? ['index', 'guide', 'prompt'] : ['index', 'guide']).map(async (f) => {
    const src = await text(`${id}/${f}.md`);
    return { key: `${id}/${f}`, head: src.match(/^# (.*)$/m)[1], body: page(src, id, d.latest) };
  }));
  const note = (await json(`${root}history/${id}.json`))?.note;
  const versions = d.versions.map((x) => [
    `**${x.v}${x.label ? `（${x.label}）` : ''}**　${x.date}　[原始记录](${x.url})`,
    x.title && `**${escape(x.title.replace(/。$/, ''))}**`, plain(escape(x.notes)),
  ].filter(Boolean).join('\n\n').trim());
  const intro = `内容来自 [GitHub 仓库](https://github.com/${p.repo})。${note ? `\n\n${note}` : ''}`;
  return { id, name: p.name, units: [...pages, { key: `${id}/log`, head: '更新日志', body: [intro, ...versions].join('\n\n---\n\n') }] };
}));
const unit = (u) => `## ${u.head}\n\n${u.body}`;
const hashes = Object.fromEntries(products.flatMap((p) => p.units.map((u) => [u.key, md5(u.head + u.body)])));

const state = await json(STATE);
if (!state) {
  if (dry) { console.log('将新建飞书文档，单元数', Object.keys(hashes).length); process.exit(0); }
  const full = (p) => `# ${p.name}\n\n${p.units.map(unit).join('\n\n')}`;
  const made = await lark(['+create', '--title', '使用教程与更新日志'], `四个工具的安装方法、使用教程和全部版本记录。网页版：[a1meon 文档](${SITE}/)\n\n${full(products[0])}`);
  const doc = made.document.document_id || made.document.token || made.document.url;
  const saved = { doc, url: made.document.url, hashes: {} };
  await writeFile(STATE, JSON.stringify(saved, null, 1));
  console.log(`已新建：${saved.url}\n已写入 ${products[0].name}`);
  for (const p of products.slice(1)) { await lark(['+update', '--doc', doc, '--command', 'append'], full(p)); console.log(`已写入 ${p.name}`); }
  await writeFile(STATE, JSON.stringify({ ...saved, hashes }, null, 1));
  process.exit(0);
}

const changed = products.flatMap((p) => p.units.filter((u) => state.hashes[u.key] !== hashes[u.key]).map((u) => ({ ...u, p })));
if (!changed.length) { console.log('飞书文档已是最新'); process.exit(0); }
console.log('需要同步：', changed.map((u) => `${u.p.name} ${u.head}`).join('、'));
if (dry) process.exit(0);

const outline = async () => {
  const { document } = await lark(['+fetch', '--doc', state.doc, '--scope', 'outline', '--max-depth', '2', '--detail', 'with-ids']);
  let h1;
  return [...document.content.matchAll(/<h([12])\b[^>]*?\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)].map(([, l, id, t]) => {
    t = t.replace(/<[^>]+>/g, '').trim();
    if (l === '1') h1 = t;
    return { level: +l, id, t, h1 };
  });
};
const section = async (list, at) => { // 一个二级标题下面的所有内容块
  const { document } = await lark(['+fetch', '--doc', state.doc, '--scope', 'section', '--start-block-id', list[at].id, '--detail', 'with-ids']);
  return topIds(document.content).filter((x) => x !== list[at].id && x !== list[at + 1]?.id);
};
const insert = (id, text) => lark(['+update', '--doc', state.doc, '--command', 'block_insert_after', '--block-id', id], text);
for (const u of changed) {
  const list = await outline(), mine = (x) => x.level === 2 && x.h1 === u.p.name;
  let at = list.findIndex((x) => mine(x) && x.t === u.head);
  // 先插入新正文，再删旧正文，中途失败也不会丢内容。
  if (at >= 0) {
    const old = await section(list, at);
    await insert(list[at].id, u.body);
    if (old.length) await lark(['+update', '--doc', state.doc, '--command', 'block_delete', '--start-block-id', old[0], '--end-block-id', old.at(-1)]);
  } else if (u.key in state.hashes) { // 页面标题改了名：文档里对不上的那个标题就是它
    at = list.findIndex((x) => mine(x) && !u.p.units.some((y) => y.head === x.t));
    if (at < 0) throw new Error(`飞书文档里找不到「${u.p.name} ${u.head}」的标题，请确认标题没有被改过`);
    const old = await section(list, at);
    await insert(old.at(-1) || list[at].id, unit(u));
    await lark(['+update', '--doc', state.doc, '--command', 'block_delete', '--start-block-id', list[at].id, '--end-block-id', old.at(-1) || list[at].id]);
  } else { // 新页面：接在上一页后面
    const before = u.p.units[u.p.units.indexOf(u.p.units.find((y) => y.key === u.key)) - 1];
    at = list.findIndex((x) => mine(x) && x.t === before?.head);
    if (at < 0) throw new Error(`飞书文档里找不到「${u.p.name} ${before?.head}」，没法确定「${u.head}」放在哪`);
    await insert((await section(list, at)).at(-1) || list[at].id, unit(u));
  }
  state.hashes[u.key] = hashes[u.key];
  for (const k of Object.keys(state.hashes)) if (!(k in hashes)) delete state.hashes[k];
  await writeFile(STATE, JSON.stringify(state, null, 1));
  console.log(`已同步 ${u.p.name} ${u.head}`);
}

function topIds(xml) {
  const out = [];
  let depth = 0;
  for (const [tag, close, name, attrs, self] of xml.matchAll(/<(\/?)([a-z][\w-]*)((?:\s[^<>]*?)?)(\/?)>/g)) {
    if (/^(fragment|excerpt|document|title)$/.test(name)) continue;
    if (close) { depth--; continue; }
    if (depth === 0 || (depth === 1 && name === 'li')) { const id = attrs.match(/\bid="([^"]+)"/)?.[1]; if (id) out.push(id); }
    if (!self && !/^(br|hr|img|source|col)$/.test(name)) depth++;
  }
  return out;
}
