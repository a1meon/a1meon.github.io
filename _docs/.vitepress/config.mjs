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
  themeConfig: {
    nav: [
      { text: '教程', activeMatch: '^/(?!.*changelog)[a-z]+/', items: sidebar.map((g) => ({ text: g.text, link: g.items[1].link })) },
      { text: '更新日志', activeMatch: 'changelog', items: sidebar.map((g) => ({ text: g.text, link: g.items[2].link })) },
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
