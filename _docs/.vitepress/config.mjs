import { defineConfig } from 'vitepress';

const group = (id, text) => ({ text, items: [
  { text: '安装', link: `/${id}/` },
  { text: '使用指南', link: `/${id}/guide` },
  { text: '更新日志', link: `/${id}/changelog` },
] });
const sidebar = [group('seedance', 'Seedance 导演 Skill'), group('sparkprogram', 'SparkProgram MCP'), group('qingtu', '轻图'), group('voluma', 'Voluma')];

// GitHub Pages 会忽略下划线开头的文件，所以产物名不能以下划线开头。
const clean = (n) => (n || 'chunk').replace(/^[_\W]+/, 'c-');

export default defineConfig({
  lang: 'zh-CN',
  title: 'a1meon 文档',
  description: 'Seedance 导演 Skill、SparkProgram MCP、轻图和 Voluma 的使用教程与更新日志',
  base: '/docs/',
  outDir: '../docs',
  cleanUrls: false,
  lastUpdated: false,
  srcExclude: ['README.md'],
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/assets/mark.svg' }]],
  vite: { build: { rollupOptions: { output: { chunkFileNames: (c) => `assets/chunks/${clean(c.name)}.[hash].js` } } } },
  // 上一页、下一页只在同一个产品里跳转，浏览器标签带上产品名。
  transformPageData(page) {
    const g = sidebar.find((x) => page.relativePath.startsWith(x.items[0].link.slice(1)));
    if (!g) return;
    if (page.relativePath.endsWith('index.md')) page.frontmatter.prev = false;
    if (page.relativePath.endsWith('changelog.md')) page.frontmatter.next = false;
    else page.titleTemplate = `${g.text} - a1meon 文档`;
  },
  markdown: { container: { importantLabel: '注意', warningLabel: '注意', cautionLabel: '小心', noteLabel: '说明', tipLabel: '提示' } },
  themeConfig: {
    siteTitle: 'A1MEON 文档',
    edit: 'https://github.com/a1meon/a1meon.github.io/edit/main/_docs/',
    nav: [
      { text: 'Seedance', link: '/seedance/', activeMatch: '^/seedance/' },
      { text: 'SparkProgram', link: '/sparkprogram/', activeMatch: '^/sparkprogram/' },
      { text: '轻图', link: '/qingtu/', activeMatch: '^/qingtu/' },
      { text: 'Voluma', link: '/voluma/', activeMatch: '^/voluma/' },
      { text: '主页', link: 'https://a1meon.github.io/', target: '_self' },
    ],
    sidebar,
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
