// Markdown 编辑器：左边选文章，中间写，右边是真实页面的实时预览。改动自动存到本机，点「发布」才会上线。
// 只在本机打开：npm run edit
import { execFile } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createDocs } from 'vitepress';
import { TAGS, build, fill, notes, sections } from '../lib/home.mjs';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const PORT = +(process.env.PORT || 5240), token = randomBytes(16).toString('hex');
const PRODUCTS = [
  ['seedance', 'Seedance 导演 Skill', [['index', '安装'], ['guide', '使用方法'], ['prompt', '提示词指南']]],
  ['sparkprogram', 'SparkProgram MCP', [['index', '安装'], ['guide', '使用指南']]],
  ['qingtu', '轻图', [['index', '安装'], ['guide', '使用指南']]],
  ['voluma', 'Voluma', [['index', '安装'], ['guide', '使用指南']]],
];
const FIXED = [
  { group: '主页', text: '主页文字', file: '_docs/home.md', url: '/' },
  ...PRODUCTS.flatMap(([id, group, pages]) => pages.map(([f, text]) => ({ group, text, file: `_docs/${id}/${f}.md`, url: `/docs/${id}/${f}.html` }))),
];
const NOTE = /^_docs\/notes\/(?!index\.md$)[a-z0-9][a-z0-9-]*\.md$/;
const allowed = (f) => FIXED.some((p) => p.file === f) || NOTE.test(f);
const list = () => [FIXED[0], ...notes().map((n) => ({ group: '笔记', text: n.title, tag: n.tag, file: `_docs/notes/${n.slug}.md`, url: `/docs/notes/${n.slug}.html` })), ...FIXED.slice(1)];

const read = (f) => readFileSync(`${root}/${f}`, 'utf8');
const version = (s) => createHash('md5').update(s).digest('hex');
const fail = (m) => { throw Object.assign(new Error(m), { user: true }); };
const known = (f) => { if (!allowed(f)) fail('这个文件不能在这里改'); if (!existsSync(`${root}/${f}`)) fail('这一页已经不在了'); return read(f); };
const sh = (cmd, args) => new Promise((ok, no) => { execFile(cmd, args, { cwd: root, maxBuffer: 1e8 }, (e, out, err) => (e ? no(Object.assign(e, { log: out + err })) : ok(out + err))); });
const MINE = ['index.html', 'assets', '_docs'];
const changed = async () => (await sh('git', ['-c', 'core.quotepath=off', 'status', '--porcelain', '-uall', '--', ...MINE])).split('\n').filter(Boolean).map((l) => l.slice(3).replace(/^.* -> /, ''));

// 指向站内却找不到的链接，保存时提醒。
function deadLinks(file, text) {
  const dir = file.slice('_docs/'.length).split('/').slice(0, -1).join('/');
  return [...text.replace(/```[\s\S]*?```/g, '').matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((u) => {
    if (/^(https?:|mailto:|#|\/$|\/docs\/)/.test(u)) return false;
    const p = join('/', u.startsWith('/') ? '' : dir, u.replace(/[#?].*$/, '')).replace(/\.html$/, '').replace(/\/$/, '/index');
    return !existsSync(`${root}/_docs${p.replace(/\.md$/, '')}.md`);
  });
}
function write(file, text) {
  if (file === '_docs/home.md') {
    const lost = Object.keys(sections()).filter((k) => !(sections(text)[k] || '').trim());
    if (lost.length) fail(`「${lost.join('、')}」的标题或内容不见了，补上后才能保存`);
  }
  writeFileSync(`${root}/${file}`, text);
  build(); // 主页上的文字和笔记列表跟着更新
}

let busy = false;
const ACTIONS = {
  list() { return { list: list(), tags: TAGS }; },
  open(q) { const text = known(q.file); return { text, v: version(text) }; },
  save(q) {
    const old = known(q.file), text = `${String(q.text).replace(/\r/g, '').trimEnd()}\n`;
    if (version(old) !== q.v) fail('这一页在别处改过了。先复制你刚写的内容，再点左边的标题重新打开');
    if (text !== old) write(q.file, text);
    return { v: version(text), dead: deadLinks(q.file, text) };
  },
  create(q) {
    const title = String(q.title || '').replace(/\s+/g, ' ').trim();
    if (!title) fail('先写标题');
    const d = new Date(), date = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    let slug = date, n = 2;
    while (existsSync(`${root}/_docs/notes/${slug}.md`)) slug = `${date}-${n++}`;
    const file = `_docs/notes/${slug}.md`;
    writeFileSync(`${root}/${file}`, `---\ntag: ${TAGS.includes(q.tag) ? q.tag : TAGS[0]}\ndate: ${date}\ndescription: \n---\n\n# ${title}\n\n`);
    build();
    return { file, list: list() };
  },
  remove(q) {
    known(q.file);
    if (!NOTE.test(q.file)) fail('只有笔记可以删除');
    mkdirSync(`${root}/_docs/.removed`, { recursive: true });
    renameSync(`${root}/${q.file}`, `${root}/_docs/.removed/${Date.now()}-${q.file.split('/').pop()}`);
    build();
    return { list: list() };
  },
  async restore(q) {
    known(q.file);
    const text = await sh('git', ['show', `HEAD:${q.file}`]).catch(() => fail('这一页还没有发布过，没有可以恢复的版本'));
    write(q.file, text);
    return { text, v: version(text) };
  },
  image(q) {
    const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(q.data || '');
    if (!m) fail('这张图片读不出来，换成 JPG 或 PNG 试试');
    const name = `up-${Date.now().toString(36)}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
    mkdirSync(`${root}/_docs/public/img`, { recursive: true });
    writeFileSync(`${root}/_docs/public/img/${name}`, Buffer.from(m[2], 'base64'));
    return { src: `/img/${name}` };
  },
  status() {},
  async publish() {
    if (busy) fail('正在发布，请稍等');
    busy = true;
    let log = '';
    const trial = mkdtempSync(join(tmpdir(), 'a1meon-docs-'));
    try {
      // 先试着生成一遍。写法有问题时不动线上内容。
      try { await sh('npx', ['--prefix', '_docs', 'vitepress', 'build', '_docs', '--outDir', trial]); } catch (e) {
        const bad = (e.log || '').match(/_docs\/((?:notes|seedance|sparkprogram|qingtu|voluma)\/[\w-]+\.md)/)?.[1];
        console.error(e.log);
        fail(`${bad ? `「${list().find((p) => p.file.endsWith(bad))?.text || bad}」里` : '有一页'}的写法有问题，没有发布。常见原因是尖括号 < > 没有放进代码框`);
      }
      if (process.env.EDIT_TEST) return { message: '测试环境，没有真的发布' };
      build();
      await sh('git', ['add', '-A', '--', ...MINE]);
      if ((await changed()).length) log += await sh('git', ['commit', '-q', '-m', '修改页面内容', '--', ...MINE]);
      log += await sh('git', ['pull', '--rebase', '--autostash', '-q']);
      log += await sh('node', ['_docs/scripts/sync.mjs']);
      return { message: '已发布。网页一两分钟后更新，飞书也同步好了' };
    } catch (e) {
      if (e.user) throw e;
      log += e.log || e.message; console.error(log);
      if (/网页已推送/.test(log)) return { message: '网页已发布，飞书没有更新成功。把这句话告诉 Claude 就行' };
      return fail('没有发布成功，改动都还在。把这句话告诉 Claude 就行');
    } finally { busy = false; rmSync(trial, { recursive: true, force: true }); }
  },
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
// 预览用的页面服务。新增、删除文章或改了配置时，它会要求重启。
let docs, restarting = null;
const preview = async () => { docs = await createDocs(`${root}/_docs`, { middlewareMode: true, hmr: { server } }, restart); };
function restart() {
  restarting ||= (async () => { await docs?.close(); await preview(); })().finally(() => { restarting = null; });
  return restarting;
}
const server = createServer(async (req, res) => {
  const send = (code, type, body) => { res.writeHead(code, { 'content-type': /text|json|svg/.test(type) ? `${type}; charset=utf-8` : type, 'cache-control': 'no-store' }); res.end(body); };
  try {
    // 只接受本机页面的请求，别的网站不能借它读写文件。
    const host = req.headers.host;
    if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(host)) return send(403, 'text/plain', '');
    const url = decodeURIComponent(new URL(req.url, `http://${host}`).pathname);
    if (req.method === 'POST') {
      const act = url.slice('/api/'.length);
      if (req.headers.origin !== `http://${host}` || req.headers['x-edit'] !== token || !Object.hasOwn(ACTIONS, act)) return send(403, 'text/plain', '');
      const parts = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 4e7) return send(413, 'text/plain', ''); parts.push(c); }
      const reply = async (r) => send(200, 'application/json', JSON.stringify({ ...r, changed: await changed() }));
      try { return await reply({ ok: true, ...(await ACTIONS[act](JSON.parse(Buffer.concat(parts).toString() || '{}'))) }); } catch (e) { if (!e.user) console.error(e); return await reply({ ok: false, message: e.user ? e.message : '出错了，没有保存' }); }
    }
    if (url === '/edit') return send(200, 'text/html', readFileSync(new URL('./edit/shell.html', import.meta.url), 'utf8').replace('/*DATA*/', `window.TOKEN=${JSON.stringify(token)};`));
    if (url === '/' || url === '/index.html') return send(200, 'text/html', fill(read('index.html')));
    if (restarting && url.startsWith('/docs/')) await restarting.catch(() => {});
    if (url.startsWith('/docs/')) return docs.middlewares(req, res, () => send(404, 'text/plain', '没有这个页面'));
    const path = resolve(root, `.${url}`);
    if (!path.startsWith(`${root}${sep}assets${sep}`) || !TYPES[extname(path)] || !existsSync(path)) return send(404, 'text/plain', '没有这个页面');
    return send(200, TYPES[extname(path)], readFileSync(path));
  } catch (e) { console.error(e); return res.headersSent ? res.end() : send(500, 'text/plain', '出错了'); }
});
const show = () => { if (process.argv.includes('--open')) execFile('open', [`http://localhost:${PORT}/edit`]); };
server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log('编辑器已经在运行');
  show();
  process.exit();
});
server.listen(PORT, '127.0.0.1', async () => {
  await preview();
  console.log(`编辑器已打开：http://localhost:${PORT}/edit\n用完关掉这个窗口就行。`);
  show();
});
