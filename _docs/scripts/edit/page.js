// 注入到被编辑的页面里：点文字弹出编辑框，点图片换图。
(() => {
  const host = document.createElement('div'), sh = host.attachShadow({ mode: 'open' });
  document.documentElement.append(host);
  const css = document.createElement('style');
  css.textContent = '[data-e],[data-img]{cursor:pointer!important}[data-e]:hover:not(:has([data-e]:hover)),[data-img]:hover,.editing{outline:2px solid #ff4d2e!important;outline-offset:4px;border-radius:3px}';
  document.head.append(css);
  sh.innerHTML = `<style>
  .box{position:absolute;z-index:99;width:min(620px,calc(100vw - 32px));background:#fff;color:#0c0d10;border:1px solid #cfd4da;border-radius:12px;box-shadow:0 16px 48px #0003;padding:14px;font:15px/1.6 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
  textarea{display:block;width:100%;box-sizing:border-box;min-height:52px;max-height:46vh;resize:vertical;font:16px/1.7 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;border:1px solid #cfd4da;border-radius:8px;padding:9px 12px;color:inherit;background:#fff}
  .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}.row i{flex:1}
  button{font:inherit;border:1px solid #cfd4da;background:#fff;color:inherit;border-radius:8px;padding:5px 13px;cursor:pointer}button:hover{border-color:#0c0d10}.go{background:#ff4d2e;border-color:#ff4d2e;font-weight:600}
  p{margin:8px 0 0;font-size:13px;color:#5c626b}p.bad{color:#c9300f}button:focus-visible,textarea:focus-visible{outline:3px solid #ff4d2e;outline-offset:1px}</style>`;
  let box, el;
  const shut = () => { box?.remove(); box = null; el?.classList.remove('editing'); el = null; };
  const call = async (a, q) => { try { return await (await fetch(`/api/${a}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-edit': TOKEN }, body: JSON.stringify(q) })).json(); } catch { return { ok: false, message: '编辑器已关闭，请重新打开' }; } };
  const make = (t, p = {}, kids = []) => { const n = Object.assign(document.createElement(t), p); n.append(...kids); return n; };
  // 选图：主页的图裁成 16:10，教程图保持比例。
  const pick = (wide) => new Promise((ok) => {
    const f = make('input', { type: 'file', accept: 'image/*' });
    f.onchange = async () => {
      try {
        const i = await createImageBitmap(f.files[0]), c = document.createElement('canvas');
        const k = wide ? Math.max(1600 / i.width, 1000 / i.height) : Math.min(1, 1800 / i.width);
        c.width = wide ? 1600 : Math.round(i.width * k); c.height = wide ? 1000 : Math.round(i.height * k);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
        g.drawImage(i, (c.width - i.width * k) / 2, (c.height - i.height * k) / 2, i.width * k, i.height * k);
        ok(c.toDataURL(wide ? 'image/webp' : 'image/jpeg', wide ? 0.82 : 0.86));
      } catch { parent.say?.('这张图片打不开，换一张 PNG 或 JPG 试试'); }
    };
    f.click();
  });
  function open(target, kids, focus) {
    shut(); el = target; el.classList.add('editing');
    box = make('div', { className: 'box' }, kids); sh.append(box);
    const r = el.getBoundingClientRect(), h = box.offsetHeight, w = box.offsetWidth;
    const y = r.bottom + 10 + h < innerHeight || r.top < h + 20 ? r.bottom + 10 : r.top - h - 10;
    box.style.left = `${Math.max(16, Math.min(r.left, innerWidth - w - 16))}px`;
    box.style.top = `${scrollY + Math.max(12, Math.min(y, innerHeight - h - 12))}px`;
    focus?.focus();
  }
  const area = (value) => {
    const t = make('textarea', { value });
    const fit = () => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; };
    t.oninput = fit; requestAnimationFrame(fit);
    return t;
  };
  const done = (r, text, note) => { if (r.ok) { shut(); parent.saved(r, text); } else if (/重新载入/.test(r.message)) { parent.saved(r); } else { note.className = 'bad'; note.textContent = r.message; } };
  const keys = (t, go) => { t.onkeydown = (e) => { if (e.isComposing) return; if (e.key === 'Escape') shut(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) go(); }; };
  function text(target, u) {
    const t = area(u.text), rich = u.kind === 'md' || u.kind === 'html';
    const note = make('p', { textContent: `${rich ? '**加粗**，[文字](地址) 是链接。' : ''}⌘ + 回车保存，Esc 取消` });
    const save = async () => done(await call('save', { ...u, text: t.value }), '已保存，还没发布', note);
    const row = make('div', { className: 'row' }, [make('button', { className: 'go', textContent: '保存', onclick: save }), make('button', { textContent: '取消', onclick: shut }), make('i')]);
    if (u.lines) row.append(make('button', { textContent: '下面加一段', onclick: () => add(target, u) }), make('button', { textContent: '删除', onclick: async () => done(await call('remove', u), '已删除，点「撤销」可以找回', note) }));
    keys(t, save); open(target, [t, row, note], t);
  }
  function add(target, u) {
    const t = area(''), note = make('p', { textContent: u.type === 'tr' ? '表格加一行：每一格写一行' : u.type === 'li' ? '加在这一条下面' : '加在这一段下面。以 ## 开头就是小标题' });
    const save = async () => done(await call('insert', { ...u, text: t.value }), '已加上，还没发布', note);
    const row = make('div', { className: 'row' }, [make('button', { className: 'go', textContent: '加上', onclick: save }), make('button', { textContent: '取消', onclick: shut }), make('i')]);
    if (u.type === 'p') row.append(make('button', { textContent: '加图片', onclick: async () => done(await call('insert', { ...u, text: t.value, image: await pick(false) }), '图片已加上，还没发布', note) }));
    keys(t, save); open(target, [t, row, note], t);
  }
  function image(target) {
    const path = target.dataset.img, u = UNITS[target.dataset.lines], wide = path.startsWith('assets/');
    const note = make('p', { textContent: wide ? '会裁成 16:10。主页、文档首页和产品页共用这张图' : '按原比例放，最宽 1800 像素' });
    const b = make('button', { className: 'go', textContent: '换一张图片', onclick: async () => done(await call('image', { path, image: await pick(wide) }), '图片已换，还没发布', note) });
    const row = make('div', { className: 'row', style: 'margin-top:0' }, [b, make('button', { textContent: '取消', onclick: shut }), make('i')]);
    if (u) row.append(make('button', { textContent: '下面加一段', onclick: () => add(target, u) }), make('button', { textContent: '删除', onclick: async () => done(await call('remove', u), '已删除，点「撤销」可以找回', note) }));
    open(target, [row, note], b);
  }
  for (const n of ['click', 'pointerdown', 'pointerup', 'mousedown']) addEventListener(n, (e) => {
    if (e.composedPath().includes(host)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (n !== 'click') return;
    const t = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest('[data-img],[data-e]')).find(Boolean);
    if (!t) { shut(); if (e.target.closest?.('a,button,h1,h2,h3,p,li,time,span,b')) parent.say?.('这一处是自动生成的，要改的话告诉 Claude'); return; }
    if (t.dataset.img) image(t); else text(t, UNITS[t.dataset.e]);
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
})();
