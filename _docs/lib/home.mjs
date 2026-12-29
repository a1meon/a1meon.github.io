// 主页文字写在 home.md，笔记列表取自 notes/，由这里填进 index.html。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import MarkdownIt from 'markdown-it';

const md = new MarkdownIt();
const at = (p) => new URL(`../${p}`, import.meta.url);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function sections(text = readFileSync(at('home.md'), 'utf8')) {
  const out = {};
  for (const part of text.replace(/<!--[\s\S]*?-->/g, '').split(/^# /m).slice(1)) {
    const [head, ...rest] = part.split('\n');
    out[head.trim()] = rest.join('\n').trim();
  }
  return out;
}

export const TAGS = ['导演', '分镜', '提示词', '软件开发'];
export function notes() {
  return readdirSync(at('notes/')).filter((f) => f.endsWith('.md') && f !== 'index.md').map((f) => {
    const src = readFileSync(at(`notes/${f}`), 'utf8'), head = src.match(/^---\n([\s\S]*?)\n---/)?.[1] || '';
    const get = (k) => { const x = (head.match(new RegExp(`^${k}: *(.*)$`, 'm'))?.[1] || '').trim(); return x.startsWith('"') ? JSON.parse(x) : x; };
    return { slug: f.slice(0, -3), title: src.match(/^# (.*)$/m)?.[1] || f, tag: get('tag'), date: get('date'), text: get('description') };
  }).sort((a, b) => (a.date === b.date ? TAGS.indexOf(a.tag) - TAGS.indexOf(b.tag) || (a.slug < b.slug ? -1 : 1) : a.date < b.date ? 1 : -1));
}

// 每一类先各取一篇，再补满。
const pick = (list, n) => {
  const first = TAGS.map((t) => list.find((x) => x.tag === t)).filter(Boolean);
  return [...first, ...list.filter((x) => !first.includes(x))].slice(0, n);
};

export function fill(html) {
  const text = sections();
  html = html.replace(/(<(p|div)[^>]*? data-md="([^"]+)"[^>]*>)[\s\S]*?(<\/\2>)/g, (all, open, tag, key, close) => {
    if (!text[key]) throw new Error(`home.md 里没有「${key}」的内容`);
    return open + (tag === 'p' ? md.renderInline(text[key].replace(/\n+/g, ' ')) : md.render(text[key]).trim()) + close;
  });
  const list = pick(notes(), 5).map((x) => `\n          <a href="/docs/notes/${x.slug}.html"><b>${esc(x.title)}</b><span>${esc(x.tag)}</span></a>`).join('');
  return html.replace(/<!-- notes -->[\s\S]*?<!-- \/notes -->/, () => `<!-- notes -->${list}\n          <!-- /notes -->`);
}

export function build() {
  const file = at('../index.html'), old = readFileSync(file, 'utf8'), now = fill(old);
  if (now !== old) writeFileSync(file, now);
  return now !== old;
}
if (process.argv[1]?.endsWith('lib/home.mjs')) console.log(build() ? '主页文字已更新' : '主页文字没有变化');
