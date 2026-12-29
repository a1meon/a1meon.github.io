// 页面编辑器：在真实页面上点哪段改哪段，改动直接写回源文件，点「发布」才会上线。
// 只在本机打开：npm run edit
import { execFile } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';

const root = resolve(process.env.EDIT_ROOT || fileURLToPath(new URL('../../', import.meta.url)));
const PORT = +(process.env.PORT || 5240), token = randomBytes(16).toString('hex');
const names = { seedance: 'Seedance 导演 Skill', sparkprogram: 'SparkProgram MCP', qingtu: '轻图', voluma: 'Voluma' };
const PAGES = [
  { group: '主页', text: '主页', url: '/' },
  { group: '主页', text: '笔记和网页简介', url: '/fields' },
  { group: '文档', text: '文档首页', url: '/docs/index.html', file: '_docs/index.md' },
  ...Object.entries(names).flatMap(([id, n]) => [['index', '安装'], ['guide', '使用指南']].map(([f, t]) => ({ group: n, text: t, url: `/docs/${id}/${f}.html`, file: `_docs/${id}/${f}.md` }))),
];
const FILES = new Set(['index.html', 'assets/catalog.js', ...PAGES.map((p) => p.file).filter(Boolean)]);
const read = (f) => readFileSync(`${root}/${f}`, 'utf8');
const version = (s) => createHash('md5').update(s).digest('hex');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

// 源文件里的写法 ↔ 编辑框里的文字。链接写成 [文字](地址)，加粗写成 **文字**。
const KIND = {
  md: { show: (s) => s, save: (s) => s.trim() },
  row: { show: (s) => s.replace(/\\\|/g, '|'), save: (s) => s.replace(/\s*\n\s*/g, ' ').trim().replace(/\\?\|/g, '\\|') },
  line: { show: (s) => s, save: (s) => s.replace(/\s*\n\s*/g, ' ').trim() },
  code: { show: (s) => s, save: (s) => s.replace(/\s+$/, '') },
  js: { show: (s) => s.replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c)), save: (s) => s.trim().replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n') },
  attr: { show: unesc, save: (s) => esc(s.replace(/\s*\n\s*/g, ' ').trim()) },
  yaml: {
    show: (s) => (/^"/.test(s) ? JSON.parse(s) : s),
    save: (s) => { const t = s.replace(/\s*\n\s*/g, ' ').trim(); return /^[\w\u3400-\u9fff「《]/.test(t) && !/: |:$| #/.test(t) && !/^(true|false|null|yes|no|[\d.]+)$/i.test(t) ? t : JSON.stringify(t); },
  },
  html: {
    show: (s) => unesc(s.replace(/\s+/g, ' ').replace(/<br\s*\/?>/g, '\n').replace(/<(b|strong)>(.*?)<\/\1>/g, '**$2**').replace(/<a [^>]*?href="([^"]*)"[^>]*>(.*?)<\/a\s*>/g, '[$2]($1)')).trim(),
    save: (s, old) => {
      const links = [...old.matchAll(/<a ([^>]*?)href="([^"]*)"([^>]*)>(.*?)<\/a\s*>/gs)];
      return esc(s.trim()).replace(/&quot;/g, '"').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
        if (/^\s*(javascript|data):/i.test(u)) return t;
        const k = links.find((l) => l[2] === u) || links.find((l) => l[4] === t);
        return `<a ${k ? k[1] : ''}href="${u.replace(/"/g, '&quot;')}"${k ? k[3] : ''}>${t}</a>`;
      }).replace(/\n/g, '<br />');
    },
  },
};

// 一次渲染里所有能改的地方，页面上用 data-e="编号" 对应。
class Units {
  constructor() { this.list = []; this.seen = {}; }
  add(file, src, start, end, kind, more = {}) {
    this.seen[file] ||= version(src);
    this.list.push({ file, v: this.seen[file], start, end, kind, text: KIND[kind].show(src.slice(start, end)), ...more });
    return this.list.length - 1;
  }
}

// 给 HTML 里的文字加编号。base 是这段 HTML 在文件里的位置。
function markHtml(src, from, to, file, units) {
  const text = new Set(['h1', 'h2', 'h3', 'p', 'b', 'span', 'a', 'button', 'li']), inline = /^(a|b|br|strong|em|code)$/, skip = new Set(['script', 'style', 'svg', 'dialog', 'canvas']);
  const tag = /<(\/?)([a-z][a-z0-9]*)\b([^>]*?)(\/?)>/gi;
  const close = (name, at) => { // 找到配对的结束标签
    const re = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, 'gi'); re.lastIndex = at;
    for (let d = 1, m; (m = re.exec(src));) { if (m[2]) continue; d += m[1] ? -1 : 1; if (!d) return [m.index, re.lastIndex]; }
    return null;
  };
  let out = '', pos = from;
  const words = (a, b) => { const s = src.slice(a, b), t = s.trim(); if (!t) return s; const i = a + s.indexOf(t); return `${src.slice(a, i)}<span data-e="${units.add(file, src, i, i + t.length, 'html')}">${t}</span>${src.slice(i + t.length, b)}`; };
  tag.lastIndex = from;
  for (let m; (m = tag.exec(src)) && m.index < to;) {
    out += words(pos, m.index); pos = m.index;
    const [all, end, name, attrs, self] = m, n = name.toLowerCase(), after = m.index + all.length;
    if (!end && !self && (skip.has(n) || text.has(n))) {
      const c = close(n, after);
      if (c && skip.has(n)) { out += src.slice(pos, c[1]); pos = tag.lastIndex = c[1]; continue; }
      const inner = c && src.slice(after, c[0]);
      if (c && inner.replace(/<[^>]*>/g, '').trim() && [...inner.matchAll(/<\/?([a-z0-9]+)/gi)].every((x) => inline.test(x[1]))) {
        out += `<${name}${attrs} data-e="${units.add(file, src, after, c[0], 'html')}">${src.slice(after, c[1])}`;
        pos = tag.lastIndex = c[1]; continue;
      }
    }
    if (n === 'img') { const at = attrs.match(/src="\/?(assets\/work\/[\w-]+\.webp)"/); if (at) { out += `<img data-img="${at[1]}"${attrs}>`; pos = after; continue; } }
    out += all; pos = after;
  }
  return out + words(pos, to);
}

// Markdown 渲染成页面，每一段都记住自己在源文件里的行。
function markMd(file, units) {
  const src = read(file), rows = src.split('\n'), at = [0];
  rows.forEach((l) => at.push(at.at(-1) + l.length + 1));
  const md = new MarkdownIt({ html: true });
  md.block.ruler.before('fence', 'box', (st, a, b, silent) => {
    const line = (i) => st.src.slice(st.bMarks[i] + st.tShift[i], st.eMarks[i]);
    const m = line(a).match(/^:::\s*(\w+)\s*(.*)$/);
    if (!m) return false;
    if (silent) return true;
    let e = a + 1;
    while (e < b && line(e).trim() !== ':::') e++;
    const o = st.push('box_open', 'div', 1); o.attrSet('class', `${m[1]} custom-block`); o.map = [a, e]; o.meta = m[2];
    const max = st.lineMax; st.lineMax = e; st.md.block.tokenize(st, a + 1, e); st.lineMax = max;
    st.push('box_close', 'div', -1); st.line = e + 1;
    return true;
  }, { alt: ['paragraph', 'list'] });
  const list = md.parse(src, {}), items = [];
  let tr = null, cell = 0;
  const lines = ([a, b]) => { while (b > a + 1 && !rows[b - 1].trim()) b--; return [a, b]; };
  list.forEach((t, i) => {
    if (t.type === 'list_item_open') items.push(t);
    if (t.type === 'list_item_close') items.pop();
    if (t.type === 'tr_open') { tr = t; cell = 0; }
    if (t.type === 'fence') {
      const [a, b] = t.map;
      t.meta = units.add(file, src, at[a + 1], Math.max(at[a + 1], at[b - 1] - 1), 'code', { lines: [a, b], type: 'p' });
    }
    if (t.type === 'box_open' && t.meta) { const s = at[t.map[0]] + rows[t.map[0]].lastIndexOf(t.meta); t.unit = units.add(file, src, s, s + t.meta.length, 'line'); }
    if (t.type === 'html_block') {
      const [a, b] = lines(t.map);
      t.content = /^\s*<[A-Z]/.test(rows[a]) ? '<div class="custom-block info"><p>下载表格按最新版本自动生成。</p></div>' : markHtml(src, at[a], at[b] - 1, file, units);
    }
    if (t.type !== 'inline' || !t.content.trim()) return;
    const open = list[i - 1];
    if (/^t[hd]_open$/.test(open.type)) {
      const n = tr.map?.[0], k = cell++;
      if (n === undefined) return;
      let s = at[n] + rows[n].search(/\S/) + 1;
      const parts = rows[n].trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/);
      for (let j = 0; j < k; j++) s += parts[j].length + 1;
      s += parts[k].search(/\S|$/);
      open.attrSet('data-e', units.add(file, src, s, s + parts[k].trim().length, 'row', open.type === 'td_open' ? { lines: [n, n + 1], type: 'tr', cols: parts.length } : {}));
      return;
    }
    if (!t.map) return;
    const pic = t.content.match(/^!\[([^\]]*)\]\(\/img\/([\w-]+\.jpe?g)\)$/);
    const li = open.type === 'paragraph_open' && list[i - 2] === items.at(-1) ? items.at(-1) : null;
    const [a, b] = t.map, s = src.indexOf(t.content, at[a]);
    if (pic) { t.children[0].attrSet('data-img', `_docs/public/img/${pic[2]}`); t.children[0].attrSet('data-lines', units.add(file, src, at[a], at[b] - 1, 'md', { lines: [a, b], type: 'p' })); return; }
    if (s < 0 || s >= at[b]) return;
    (open.hidden && li ? li : open).attrSet('data-e', units.add(file, src, s, s + t.content.length, open.type === 'heading_open' ? 'line' : 'md', li ? { lines: lines(li.map), type: 'li', mark: rows[li.map[0]].match(/^\s*(?:[-*+]|\d+\.)\s+/)?.[0] || '- ' } : { lines: [a, b], type: 'p' }));
  });
  md.renderer.rules.box_open = (ts, i) => `<div class="${ts[i].attrGet('class')}">${ts[i].meta ? `<p class="custom-block-title" data-e="${ts[i].unit}">${esc(ts[i].meta)}</p>` : ''}`;
  md.renderer.rules.fence = (ts, i) => `<div class="language-${esc(ts[i].info || 'text')}" data-e="${ts[i].meta}"><pre><code>${esc(ts[i].content)}</code></pre></div>`;
  const image = md.renderer.rules.image;
  md.renderer.rules.image = (ts, i, ...r) => { const s = ts[i].attrGet('src'); if (s?.startsWith('/img/')) ts[i].attrSet('src', `/docs${s}`); return image(ts, i, ...r); };
  return md.renderer.render(list, md.options, {}).replace(/href="\.\//g, 'href="');
}

const built = (f) => read(f).replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<link[^>]*modulepreload[^>]*>/g, '');
const intro = (units, id, key) => { // 首页 index.md 开头里的一项
  const src = read('_docs/index.md'), from = id ? src.indexOf(`- id: ${id}\n`) : 0, m = new RegExp(`^\\s*${key}: (.*)$`, 'm').exec(src.slice(from));
  const s = from + m.index + m[0].length - m[1].length, n = units.add('_docs/index.md', src, s, s + m[1].length, 'yaml');
  return [n, esc(units.list[n].text)];
};
function render(url) {
  const units = new Units();
  if (url === '/') {
    const src = read('index.html'), b = src.indexOf('<body'), e = src.indexOf('</body>');
    // 编辑时用静态排版，每段文字都能点到。
    const still = '<script>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/reduced-motion/.test(q)?{matches:true,addEventListener(){},removeEventListener(){}}:m(q)}</script>';
    return [src.slice(0, b).replace('<head>', `<head>${still}`) + markHtml(src, b, e, 'index.html', units) + src.slice(e), units];
  }
  if (url === '/fields') {
    const home = read('index.html'), js = read('assets/catalog.js');
    const at = (re) => { const m = re.exec(home), s = m.index + m[0].indexOf(m[1]); return units.add('index.html', home, s, s + m[1].length, 'attr'); };
    const row = (n, i) => `<div class="f"><small>${n}</small><p data-e="${i}">${esc(units.list[i].text)}</p></div>`;
    let html = `<h1>网页简介</h1>${row('浏览器标签上的标题', at(/<title>([^<]*)<\/title>/))}${row('搜索结果里的简介', at(/name="description"\s+content="([^"]*)"/))}${row('分享到聊天里的简介', at(/property="og:description"\s+content="([^"]*)"/))}<h1>笔记</h1>`;
    for (const m of js.matchAll(/'((?:\\.|[^'\\\n])*)'/g)) {
      if (!/[\u3400-\u9fff]/.test(m[1])) continue;
      const before = js.slice(Math.max(0, m.index - 12), m.index), k = /title: $/.test(before) ? '标题' : /lead: $/.test(before) ? '开头' : /\[$/.test(before) ? '小标题' : '正文';
      html += (k === '标题' ? '<hr>' : '') + row(k, units.add('assets/catalog.js', js, m.index + 1, m.index + 1 + m[1].length, 'js'));
    }
    return [`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/site.css"><style>:root,body{background:#fff}main{max-width:760px;margin:0 auto;padding:48px 24px 120px}h1{font-size:34px;margin:48px 0 8px}.f{padding:12px 0}.f small{display:block;font-size:13px;color:#5c626b}hr{border:0;border-top:1px solid #e4e7eb;margin:32px 0 16px}</style></head><body><main>${html}</main></body></html>`, units];
  }
  const page = PAGES.find((p) => p.url === url);
  if (!page?.file) return null;
  let html = built(url.slice(1));
  if (page.file === '_docs/index.md') {
    const [n, t] = intro(units, '', 'heading');
    html = html.replace(/(<h1)([^>]*>)[^<]*/, (_, a, b) => `${a} data-e="${n}"${b}${t}`);
    const ids = Object.keys(names); let i = 0;
    html = html.replace(/<article[\s\S]*?<\/article>/g, (a) => {
      const id = ids[i++], [x, xt] = intro(units, id, 'name'), [y, yt] = intro(units, id, 'text');
      return a.replace(/ inert(="")?/, '').replace(/(<button)([^>]*>)[^<]*/, (_, p, q) => `${p} data-e="${x}"${q}${xt}`).replace(/(<p)([^>]*>)[^<]*/, (_, p, q) => `${p} data-e="${y}"${q}${yt}`);
    }).replace(/<canvas[^>]*><\/canvas>/, '<img src="/assets/work/seedance.webp" data-img="assets/work/seedance.webp" style="padding:6%" alt="">');
    return [html.replace('</head>', '<style>.track{height:auto!important}.stage{position:static!important;height:auto!important;padding-block:48px!important}.screen{height:460px!important}.more{grid-template-rows:1fr!important;opacity:1!important}.stage h2 button{color:inherit!important}</style></head>'), units];
  }
  html = html.replace(/<main[\s\S]*?<\/main>/, () => `<main class="main"><div class="vp-doc">${markMd(page.file, units)}</div></main>`);
  const id = page.file.split('/')[1];
  html = html.replace(/(<div class="hero"[\s\S]*?<p class="name"[^>]*>[^<]*<\/p>\s*<p)([^>]*>)[^<]*/, (_, a, b) => { const [n, t] = intro(units, id, 'text'); return `${a} data-e="${n}"${b}${t}`; })
    .replace(/<img ([^>]*src="\/(assets\/work\/[\w-]+\.webp)")/, '<img data-img="$2" $1');
  return [html, units];
}

// —— 写文件 ——
const undo = [];
const store = (f, data) => { undo.push({ f, old: existsSync(`${root}/${f}`) ? readFileSync(`${root}/${f}`) : null }); if (undo.length > 200) undo.shift(); writeFileSync(`${root}/${f}`, data); };
const fail = (m) => { throw Object.assign(new Error(m), { user: true }); };
const current = (q) => { if (!FILES.has(q.file)) fail('这个文件不能在这里改'); const s = read(q.file); if (version(s) !== q.v) fail('这一页刚被改过，已重新载入，请再改一次'); return s; };
const picture = (f) => /^(assets\/work\/[\w-]+\.webp|_docs\/public\/img\/[\w-]+\.jpe?g)$/.test(f);
const decode = (d) => { const m = /^data:image\/(webp|jpeg);base64,(.+)$/.exec(d || ''); if (!m) fail('图片读取失败'); return Buffer.from(m[2], 'base64'); };
const cut = (s, [a, b], put = []) => { const l = s.split('\n'); l.splice(a, b - a, ...put); return l; };
const sh = (cmd, args) => new Promise((ok, no) => execFile(cmd, args, { cwd: root, maxBuffer: 1e8 }, (e, out, err) => (e ? no(Object.assign(e, { log: out + err })) : ok(out + err))));
const MINE = ['index.html', 'assets', '_docs'];
const pending = async () => (await sh('git', ['status', '--porcelain', '--', ...MINE])).split('\n').filter(Boolean).length;
let busy = false;
const ACTIONS = {
  save(q) {
    const s = current(q), old = s.slice(q.start, q.end), now = KIND[q.kind].save(String(q.text), old);
    if (!now) fail('内容是空的。想去掉这一段，请点「删除」');
    if (now !== old) store(q.file, s.slice(0, q.start) + now + s.slice(q.end));
  },
  remove(q) {
    const s = current(q), l = cut(s, q.lines);
    if (q.type === 'p' && !l[q.lines[0]]?.trim() && !l[q.lines[0] - 1]?.trim()) l.splice(q.lines[0], 1);
    store(q.file, l.join('\n'));
  },
  insert(q) {
    const s = current(q), text = String(q.text).trim(), at = q.lines[1];
    let put;
    if (q.image) {
      const f = `${q.file.split('/')[1]}-${Date.now().toString(36)}.jpg`, data = decode(q.image);
      mkdirSync(`${root}/_docs/public/img`, { recursive: true }); store(`_docs/public/img/${f}`, data);
      put = ['', `![${text.replace(/[[\]\n]/g, '') || '截图'}](/img/${f})`];
      if (q.type !== 'p') fail('图片请加在普通段落下面');
    } else if (!text) fail('还没有写内容');
    else if (q.type === 'li') put = [q.mark + text.replace(/\s*\n\s*/g, ' ')];
    else if (q.type === 'tr') { const c = text.split('\n').map((x) => KIND.row.save(x)); put = [`| ${Array.from({ length: q.cols }, (_, i) => c[i] || ' ').join(' | ')} |`]; }
    else put = ['', ...text.split('\n')];
    store(q.file, cut(s, [at, at], put).join('\n'));
  },
  image(q) { if (!picture(q.path) || !existsSync(`${root}/${q.path}`)) fail('这张图不能在这里换'); store(q.path, decode(q.image)); },
  full(q) { current(q); if (!/\.md$/.test(q.file)) fail('这一页没有全文编辑'); store(q.file, String(q.text).replace(/\s*$/, '\n')); },
  source(q) { if (!FILES.has(q.file) || !/\.md$/.test(q.file)) fail('这一页没有全文编辑'); const text = read(q.file); return { text, v: version(text) }; },
  undo() { const u = undo.pop(); if (!u) fail('没有可以撤销的改动'); if (u.old) writeFileSync(`${root}/${u.f}`, u.old); else unlinkSync(`${root}/${u.f}`); },
  status() {},
  async publish() {
    if (process.env.EDIT_ROOT) fail('测试环境不能发布');
    if (busy) fail('正在发布，请稍等');
    busy = true;
    let log = '';
    try {
      await sh('git', ['add', '-A', '--', ...MINE]);
      if (await pending()) log += await sh('git', ['commit', '-q', '-m', '修改页面内容', '--', ...MINE]);
      log += await sh('git', ['pull', '--rebase', '--autostash', '-q']);
      log += await sh('node', ['_docs/scripts/sync.mjs']);
      undo.length = 0;
      return { message: '已发布，网页一两分钟后更新，飞书也同步好了' };
    } catch (e) {
      log += e.log || e.message; console.error(log);
      if (/网页已推送/.test(log)) { undo.length = 0; return { message: '网页已发布，飞书没有更新成功。把这句话告诉 Claude 就行' }; }
      return fail('没有发布成功，改动都还在。把这句话告诉 Claude 就行');
    } finally { busy = false; }
  },
};

const ui = (f) => readFileSync(new URL(`./edit/${f}`, import.meta.url), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
createServer(async (req, res) => {
  const send = (code, type, body) => { res.writeHead(code, { 'content-type': /text|json|javascript/.test(type) ? `${type}; charset=utf-8` : type, 'cache-control': 'no-store' }); res.end(body); };
  try {
    // 只接受本机页面的请求，别的网站不能借它改文件。
    const host = req.headers.host;
    if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(host)) return send(403, 'text/plain', '');
    const url = decodeURIComponent(new URL(req.url, `http://${host}`).pathname);
    if (req.method === 'POST') {
      if (req.headers.origin !== `http://${host}` || req.headers['x-edit'] !== token || !Object.hasOwn(ACTIONS, url.slice(5))) return send(403, 'text/plain', '');
      const parts = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 4e7) return send(413, 'text/plain', ''); parts.push(c); }
      try { const r = await ACTIONS[url.slice(5)](JSON.parse(Buffer.concat(parts).toString() || '{}')); return send(200, 'application/json', JSON.stringify({ ok: true, pending: await pending(), undo: undo.length, ...r })); }
      catch (e) { if (!e.user) console.error(e); return send(200, 'application/json', JSON.stringify({ ok: false, message: e.user ? e.message : '出错了，改动没有保存', pending: await pending(), undo: undo.length })); }
    }
    if (url === '/edit') return send(200, 'text/html', ui('shell.html').replace('/*DATA*/', () => `const TOKEN=${JSON.stringify(token)},PAGES=${JSON.stringify(PAGES)};`));
    const page = render(url === '/index.html' ? '/' : url);
    if (page) return send(200, 'text/html', page[0].replace('</body>', () => `<script>const TOKEN=${JSON.stringify(token)},UNITS=${JSON.stringify(page[1].list).replace(/</g, '\\u003c')};${ui('page.js')}</script></body>`));
    // 刚换的教程图片还没构建，先从源目录取。
    const path = resolve(root, `.${url.startsWith('/docs/img/') ? url.replace('/docs/img/', '/_docs/public/img/') : url}`);
    if (!path.startsWith(root + sep) || /[/\\]\./.test(path.slice(root.length)) || !TYPES[extname(path)] || !existsSync(path)) return send(404, 'text/plain', '没有这个页面');
    return send(200, TYPES[extname(path)], readFileSync(path));
  } catch (e) { console.error(e); return send(500, 'text/plain', '出错了'); }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`编辑器已打开：http://localhost:${PORT}/edit\n用完关掉这个窗口就行。`);
  if (process.argv.includes('--open')) execFile('open', [`http://localhost:${PORT}/edit`]);
}).on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log('编辑器已经在运行');
  if (process.argv.includes('--open')) execFile('open', [`http://localhost:${PORT}/edit`]);
});
