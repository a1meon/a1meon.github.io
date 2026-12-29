# 文档站源文件

网页发布在 https://a1meon.github.io/docs/ ，由 `_docs` 构建到 `docs`。请不要手改 `docs`。

| 内容 | 位置 |
| --- | --- |
| 教程 | `<产品>/index.md`、`<产品>/guide.md`、`seedance/prompt.md` |
| 笔记 | `notes/*.md`，开头写分类、日期和简介 |
| 更新日志 | 自动取自各仓库，见 `lib/sources.mjs` |
| 早期版本 | `history/<产品>.json` |
| 图片 | `public/img` |
| 主页和各产品的介绍文字 | `home.md`，由 `lib/home.mjs` 写进仓库的 `index.html` |
| 首页配图 | 仓库的 `assets/work`，和主页共用 |
| 颜色、字体和版式 | `.vitepress/theme/style.css` 开头 |
| 扭转效果 | 仓库的 `assets/ribbon.js`，和主页共用 |

改文字和图片最快的办法：双击 `编辑网站.command`（或运行 `npm run edit`），左边选文章，中间写 Markdown，右边看效果，改完点「发布」。编辑器只在本机运行，别人打不开。

```bash
npm ci
npm run dev    # 本地预览
npm run sync   # 拉取更新日志，重建网页，推送，并同步飞书
```

## 自动同步

```bash
npm run auto on    # 在这台 Mac 上每小时同步一次
npm run auto off   # 关闭
```

更新日志只写在各产品的 GitHub 仓库，教程只改这里的 Markdown，网页和飞书都会跟着更新。

网页打开时会直接读取 GitHub，新版本不用重新构建也会显示。运行 `npm run sync` 后会写进网页和飞书文档。

`feishu.local.json` 记录飞书文档的位置，只存在本机，不提交。

电影画面取自 Blender 基金会的短片 [Tears of Steel](https://mango.blender.org/)，CC BY 3.0 授权。
