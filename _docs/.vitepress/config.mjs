import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';

const group = (id, text) => ({ text, items: [
  { text: '安装', link: `/${id}/` },
  { text: id === 'seedance' ? '使用方法' : '使用指南', link: `/${id}/guide` },
  ...(id === 'seedance' ? [{ text: '提示词指南', link: '/seedance/prompt' }] : []),
  { text: '更新日志', link: `/${id}/changelog` },
] });
const sidebar = [group('seedance', 'Seedance 导演 Skill'), group('sparkprogram', 'SparkProgram MCP'), group('qingtu', '轻图'), group('voluma', 'Voluma')];

// GitHub Pages 会忽略下划线开头的文件，所以产物名不能以下划线开头。
const clean = (n) => (n || 'chunk').replace(/^[_\W]+/, 'c-');

// 读出 JPEG 的宽高写进页面，图片滚到附近才下载，下载前先占好位置。
const size = (src) => {
  const b = readFileSync(new URL(`../public${src}`, import.meta.url));
  for (let i = 2; i < b.length - 9; i += 2 + b.readUInt16BE(i + 2)) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  return null;
};
const images = (md) => {
  const draw = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, i, ...rest) => {
    const src = tokens[i].attrGet('src'), at = /^\/img\/.*\.jpe?g$/.test(src) && size(src);
    if (at) { tokens[i].attrSet('width', at[0]); tokens[i].attrSet('height', at[1]); }
    return draw(tokens, i, ...rest);
  };
};

export default defineConfig({
  lang: 'zh-CN',
  title: 'a1meon 文档',
  description: 'Seedance 导演 Skill、SparkProgram MCP、轻图和 Voluma 的使用教程、更新日志和笔记',
  base: '/docs/',
  outDir: '../docs',
  cleanUrls: false,
  lastUpdated: false,
  srcExclude: ['README.md', 'home.md', '.removed/**'],
  ignoreDeadLinks: true, // 找不到的链接由编辑器在保存时提醒
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/assets/mark.svg' }]],
  markdown: { image: { lazyLoading: true }, config: images },
  vite: { server: { fs: { allow: ['..'] } }, optimizeDeps: { include: ['codemirror', '@codemirror/lang-markdown', '@codemirror/state', '@codemirror/view', '@codemirror/commands', '@codemirror/language', '@lezer/highlight'] }, build: { rollupOptions: { output: { chunkFileNames: (c) => `assets/chunks/${clean(c.name)}.[hash].js` } } } },
  // 上一页、下一页只在同一个产品里跳转，浏览器标签带上产品名。
  transformPageData(page) {
    if (/^notes\/(?!index)/.test(page.relativePath)) page.titleTemplate = '笔记 - a1meon 文档';
    const g = sidebar.find((x) => page.relativePath.startsWith(x.items[0].link.slice(1)));
    if (!g) return;
    if (page.relativePath.endsWith('index.md')) page.frontmatter.prev = false;
    if (page.relativePath.endsWith('changelog.md')) page.frontmatter.next = false;
    else page.titleTemplate = `${g.text} - a1meon 文档`;
  },
  themeConfig: {
    siteTitle: 'A1MEON 文档',
    nav: [
      { text: 'Seedance', link: '/seedance/', activeMatch: '^/seedance/' },
      { text: 'SparkProgram', link: '/sparkprogram/', activeMatch: '^/sparkprogram/' },
      { text: '轻图', link: '/qingtu/', activeMatch: '^/qingtu/' },
      { text: 'Voluma', link: '/voluma/', activeMatch: '^/voluma/' },
      { text: '笔记', link: '/notes/', activeMatch: '^/notes/' },
      { text: '主页', link: 'https://a1meon.github.io/', target: '_self', noIcon: true },
    ],
    sidebar: Object.fromEntries(sidebar.map((g) => [g.items[0].link, [g]])),
    socialLinks: [{ icon: 'github', link: 'https://github.com/a1meon' }],
    outline: { level: [2, 3], label: '本页内容' },
    docFooter: { prev: '上一页', next: '下一页' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    skipToContentLabel: '跳到正文',
    search: { provider: 'local', options: {
      miniSearch: { options: { tokenize: (t) => t.toLowerCase().match(/[一-鿿]|[a-z0-9.@_-]+/g) || [] }, searchOptions: { combineWith: 'AND', fuzzy: false, prefix: true } },
      translations: { button: { buttonText: '搜索', buttonAriaLabel: '搜索' }, modal: { noResultsText: '没有找到', resetButtonTitle: '清空', displayDetails: '显示详情', footer: { selectText: '打开', navigateText: '选择', closeText: '关闭' } } },
    } },
  },
});
