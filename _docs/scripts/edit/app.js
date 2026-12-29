// 编辑器界面。改动停下 0.6 秒后自动保存。
import { EditorView, basicSetup } from 'codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { Compartment, EditorSelection, EditorState } from '@codemirror/state';
import { keymap, placeholder } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

const $ = (s) => document.querySelector(s);
const state = $('#state'), frame = $('iframe'), meta = $('#meta'), [tag, date, desc] = meta.children;
let pages = [], page = null, v = '', head = null, dirty = false, timer = 0, saving = null, changed = [], loading = false;

async function api(act, body = {}) {
  let r;
  try { r = await (await fetch(`/api/${act}`, { method: 'POST', headers: { 'x-edit': window.TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(body) })).json(); } catch { throw new Error('编辑器已经关掉了，请重新双击「编辑网站」。先别关这个页面，把刚写的内容复制出来'); }
  changed = r.changed || changed;
  if (!r.ok) throw new Error(r.message);
  return r;
}
const say = (text, bad = false) => { state.textContent = text; state.className = bad ? 'bad' : ''; };
const count = () => changed.filter((f) => f !== 'index.html').length;
const rest = () => { say(count() ? `已保存，有 ${count()} 处还没发布` : '和线上一样'); $('#publish').disabled = !count() && !changed.length; menu(); };
const guard = (f) => async (...a) => { try { return await f(...a); } catch (e) { say(e.message, true); return undefined; } };

// —— 弹窗 ——
const box = $('dialog'), form = $('dialog form');
function ask({ title, text = '', fields = '', yes }) {
  form.innerHTML = `<h3></h3>${text ? '<p></p>' : ''}${fields}<menu><button value="" type="button">取消</button><button class="go" value="yes"></button></menu>`;
  form.querySelector('h3').textContent = title;
  if (text) form.querySelector('p').textContent = text;
  form.querySelector('.go').textContent = yes;
  form.querySelector('menu button').onclick = () => box.close('');
  box.returnValue = '';
  box.showModal();
  return new Promise((ok) => { box.onclose = () => ok(box.returnValue === 'yes' ? Object.fromEntries(new FormData(form)) : null); });
}

// —— 笔记开头的分类、日期、简介，放在输入框里改 ——
const split = (text) => { const m = text.match(/^---\n([\s\S]*?)\n---\n*/); return m ? [m[1], text.slice(m[0].length)] : [null, text]; };
const get = (k) => { const x = (head.match(new RegExp(`^${k}: *(.*)$`, 'm'))?.[1] || '').trim(); try { return x.startsWith('"') ? JSON.parse(x) : x; } catch { return x; } };
const put = (k, x) => { const line = `${k}: ${/^[\w\u3400-\u9fff「《][^:#"]*$/.test(x) || !x ? x : JSON.stringify(x)}`, re = new RegExp(`^${k}:.*$`, 'm'); head = re.test(head) ? head.replace(re, () => line) : `${head}\n${line}`; };
const full = () => (head === null ? '' : `---\n${head}\n---\n\n`) + view.state.doc.toString();

// —— 编辑区 ——
const look = HighlightStyle.define([
  { tag: t.heading1, fontSize: '1.5em', fontWeight: '750' }, { tag: t.heading2, fontSize: '1.25em', fontWeight: '700' }, { tag: t.heading3, fontWeight: '700' },
  { tag: t.strong, fontWeight: '700' }, { tag: t.emphasis, fontStyle: 'italic' }, { tag: [t.link, t.url], color: '#1a3cff' }, { tag: t.monospace, color: '#3b414b' },
  { tag: [t.processingInstruction, t.contentSeparator], color: '#8a919c' }, { tag: t.quote, color: '#5c626b' },
]);
const theme = EditorView.theme({
  '&': { fontSize: '16px' }, '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'Geist, "PingFang SC", "Microsoft YaHei", sans-serif', lineHeight: '1.85', padding: '6px 22px 40vh' },
  '.cm-content': { maxWidth: '44em', caretColor: '#1a3cff' }, '.cm-line': { padding: '0' },
  '.cm-gutters': { display: 'none' }, '.cm-activeLine': { background: 'none' }, '.cm-cursor': { borderLeftWidth: '2px', borderLeftColor: '#1a3cff' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { background: '#cdd6ff !important' },
});
const editable = new Compartment();
const insert = (text, back = 0) => { view.dispatch(view.state.replaceSelection(text)); const at = view.state.selection.main.head - back; view.dispatch({ selection: { anchor: at } }); view.focus(); };
const wrap = (a, b, hint) => { view.dispatch(view.state.changeByRange((r) => { const s = view.state.sliceDoc(r.from, r.to) || hint; return { changes: { from: r.from, to: r.to, insert: a + s + b }, range: EditorSelection.range(r.from + a.length, r.from + a.length + s.length) }; })); view.focus(); };
const lines = (mark) => { // 给选中的每一行加上或去掉开头的记号
  const { from, to } = view.state.selection.main, a = view.state.doc.lineAt(from).number, b = view.state.doc.lineAt(to).number, changes = [];
  for (let n = a; n <= b; n++) {
    const l = view.state.doc.line(n), old = l.text.match(/^(#{1,6} |[-*] |\d+\. |> )/)?.[0] || '', now = mark === '1. ' ? `${n - a + 1}. ` : mark;
    changes.push({ from: l.from, to: l.from + old.length, insert: old === now ? '' : now });
  }
  view.dispatch({ changes }); view.focus();
};
const block = (text, back) => { // 插在当前段落后面，前后各空一行；光标在代码框里时插到框外
  const doc = view.state.doc;
  let l = doc.lineAt(view.state.selection.main.head), fence = false;
  for (let n = 1; n <= l.number; n++) if (/^```/.test(doc.line(n).text)) fence = !fence;
  if (fence) while (l.number < doc.lines) { l = doc.line(l.number + 1); if (/^```/.test(l.text)) break; }
  view.dispatch({ selection: { anchor: l.to } });
  const above = doc.sliceString(0, l.to);
  insert('\n'.repeat(!above.trim() ? 0 : 2 - Math.min(2, above.match(/\n*$/)[0].length)) + text, back);
};

const upload = guard(async (file) => {
  if (!file) return;
  say('正在放入图片');
  const img = await createImageBitmap(file).catch(() => { throw new Error('这张图片读不出来，换成 JPG 或 PNG 试试'); });
  const k = Math.min(1, 1800 / img.width), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  const { src } = await api('image', { data: c.toDataURL('image/jpeg', 0.88) });
  block(`![图片说明](${src})\n`, 0);
});
const pasted = (list) => [...(list || [])].find((f) => f.type.startsWith('image/'));
const base = [
    basicSetup, markdown(), syntaxHighlighting(look), theme, EditorView.lineWrapping, placeholder('在这里写'), editable.of(EditorState.readOnly.of(true)),
    keymap.of([indentWithTab, { key: 'Mod-b', run: () => (wrap('**', '**', '文字'), true) }, { key: 'Mod-s', run: () => (save(), true) }]),
    EditorView.updateListener.of((u) => { if (u.docChanged && !loading) touch(); if (u.selectionSet || u.docChanged) follow(); }),
    EditorView.domEventHandlers({
      paste: (e) => { const f = pasted(e.clipboardData.files); if (!f) return false; e.preventDefault(); upload(f); return true; },
      drop: (e) => { const f = pasted(e.dataTransfer.files); if (!f) return false; e.preventDefault(); view.dispatch({ selection: { anchor: view.posAtCoords(e) ?? view.state.doc.length } }); upload(f); return true; },
    }),
];
const view = new EditorView({ parent: $('#editor'), extensions: base });

// —— 保存 ——
function touch() { dirty = true; say('正在输入'); clearTimeout(timer); timer = setTimeout(save, 600); }
async function save() {
  clearTimeout(timer);
  if (saving) await saving;
  if (!dirty || !page) return true;
  dirty = false;
  const at = page;
  saving = (async () => {
    try {
      const r = await api('save', { file: at.file, text: full(), v });
      v = r.v;
      if (at.group === '笔记') { const name = view.state.doc.toString().match(/^# (.*)$/m)?.[1]; if (name) at.text = name; at.tag = tag.value; }
      if (at.url === '/') frame.contentWindow.location.reload();
      rest();
      if (r.dead.length) say(`已保存。这个链接找不到页面：${r.dead[0]}`, true);
      return true;
    } catch (e) { dirty = true; say(e.message, true); return false; }
  })();
  const ok = await saving;
  saving = null;
  return ok;
}
[tag, date, desc].forEach((el, i) => { el.oninput = () => { put(['tag', 'date', 'description'][i], el.value.trim()); touch(); }; });
addEventListener('beforeunload', (e) => { if (dirty) { save(); e.preventDefault(); } });

// 预览跟着光标所在的小节滚动。
let wait = 0;
function follow() {
  clearTimeout(wait);
  wait = setTimeout(() => {
    try {
      const text = view.state.doc.sliceString(0, view.state.doc.lineAt(view.state.selection.main.head).to).replace(/```[\s\S]*?(```|$)/g, '');
      const all = [...text.matchAll(/^#{1,3} (.*)$/gm)], last = all.at(-1);
      if (!last) return;
      const doc = frame.contentDocument, plain = (s) => s.replace(/[*`\u200b]|\[([^\]]*)\]\([^)]*\)/g, '$1').trim();
      const el = page.url === '/' ? doc.querySelector(`[data-md="${CSS.escape(last[1].trim())}"]`)?.closest('section, article, footer') : [...doc.querySelectorAll('.vp-doc :is(h1, h2, h3)')].find((h) => plain(h.textContent) === plain(last[1]));
      if (!el || el === follow.last) return;
      follow.last = el;
      if (el.tagName === 'H1') frame.contentWindow.scrollTo({ top: 0 }); else el.scrollIntoView({ block: page.url === '/' ? 'center' : 'start' });
    } catch {}
  }, 250);
}

// —— 左边的列表 ——
function menu() {
  const side = $('aside'), groups = [...new Set(['主页', '笔记', ...pages.map((p) => p.group)])];
  side.replaceChildren(...groups.flatMap((g) => {
    const h = document.createElement('h2');
    h.textContent = g;
    if (g === '笔记') { const b = document.createElement('button'); b.textContent = '新建'; b.onclick = add; h.append(b); }
    return [h, ...pages.filter((p) => p.group === g).map((p) => {
      const a = document.createElement('a');
      a.textContent = p.text; a.tabIndex = 0; a.role = 'button';
      a.className = p.file === page?.file ? 'on' : '';
      if (changed.includes(p.file)) { const i = document.createElement('i'); i.title = '还没发布'; a.append(i); }
      a.onclick = () => go(p); a.onkeydown = (e) => { if (e.key === 'Enter') go(p); };
      return a;
    })];
  }));
  const p = document.createElement('p');
  p.textContent = '更新日志自动取自各产品的 GitHub 仓库，不在这里写。';
  side.append(p);
}
const load = (r) => {
  loading = true;
  const [h, text] = page.group === '笔记' ? split(r.text) : [null, r.text];
  head = h; v = r.v; dirty = false;
  meta.hidden = h === null;
  if (h !== null) { tag.value = get('tag'); date.value = get('date'); desc.value = get('description'); }
  view.setState(EditorState.create({ doc: text, extensions: base }));
  view.dispatch({ effects: editable.reconfigure(EditorState.readOnly.of(false)) });
  loading = false;
};
const go = guard(async (p) => {
  if (!(await save())) return;
  const r = await api('open', { file: p.file });
  page = p; follow.last = null;
  load(r);
  frame.src = p.url;
  $('#del').hidden = p.group !== '笔记';
  history.replaceState(null, '', `#${p.file}`);
  rest(); view.focus();
});
const add = guard(async () => {
  if (!(await save())) return;
  const q = await ask({ title: '新建笔记', fields: `<label>标题<input name="title" required autocomplete="off"></label><label>分类<select name="tag">${[...tag.options].map((o) => `<option>${o.value}</option>`).join('')}</select></label>`, yes: '新建' });
  if (!q) return;
  const r = await api('create', q);
  pages = r.list;
  await go(pages.find((p) => p.file === r.file));
  view.dispatch({ selection: { anchor: view.state.doc.length } });
});
const del = guard(async () => {
  if (!await ask({ title: '删除这篇笔记？', text: `「${page.text}」发布后会从网页上消失。`, yes: '删除' })) return;
  dirty = false; clearTimeout(timer);
  const r = await api('remove', { file: page.file });
  pages = r.list; page = null;
  await go(pages.find((p) => p.group === '笔记') || pages[0]);
});
const back = guard(async () => {
  if (!await ask({ title: '恢复成线上的版本？', text: '这一页还没发布的改动会丢掉。', yes: '恢复' })) return;
  clearTimeout(timer); dirty = false;
  load(await api('restore', { file: page.file }));
  if (page.url === '/') frame.contentWindow.location.reload();
  rest();
});

// —— 按钮 ——
const BAR = [
  ['大标题', () => lines('## ')], ['小标题', () => lines('### ')], ['加粗', () => wrap('**', '**', '文字')], ['链接', () => wrap('[', '](https://)', '文字')],
  ['列表', () => lines('- ')], ['编号', () => lines('1. ')], ['引用', () => lines('> ')],
  ['表格', () => block('| 标题 | 标题 |\n| --- | --- |\n| 内容 | 内容 |\n', 0)], ['提示词框', () => block('```text\n\n```\n', 5)], ['图片', () => $('#file').click()],
];
for (const [name, run] of BAR) { const b = document.createElement('button'); b.textContent = name; b.onmousedown = (e) => e.preventDefault(); b.onclick = run; $('#bar').append(b); }
$('#bar').insertAdjacentHTML('beforeend', '<button class="r" id="back">恢复线上版本</button><button id="del" style="color:#5c626b" hidden>删除笔记</button>');
$('#back').onclick = back; $('#del').onclick = del;
$('#file').onchange = (e) => { upload(e.target.files[0]); e.target.value = ''; };
$('#toggle').onclick = (e) => { e.target.textContent = document.body.classList.toggle('wide') ? '显示预览' : '隐藏预览'; };
$('#publish').onclick = guard(async () => {
  if (!(await save())) return;
  $('#publish').disabled = true;
  say('正在发布，大约需要一分钟');
  try { const r = await api('publish'); rest(); say(r.message); } catch (e) { $('#publish').disabled = false; throw e; }
});

const start = guard(async () => {
  const r = await api('list');
  pages = r.list;
  tag.innerHTML = r.tags.map((x) => `<option>${x}</option>`).join('');
  await go(pages.find((p) => p.file === decodeURIComponent(location.hash.slice(1))) || pages[0]);
});
start();
