// Run from _docs with a local MCP checkout, e.g.
// node scripts/demo-player.mjs ../../sparkprogram-mcp
// The committed document is self-contained. Ordinary VitePress builds do not need the MCP.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const project = process.argv[2]
if (!project) throw Error('请指定 SparkProgram MCP 源码目录')
const { playerDocument } = await import(pathToFileURL(resolve(project, 'src/player.mjs')))
const { version } = JSON.parse(readFileSync(resolve(project, 'package.json')))
let html = playerDocument()
function change(old, replacement) {
  const next = html.replace(old, () => replacement)
  if (next === html) throw Error('播放器接口有变化，请检查 ' + old)
  html = next
}
// Only this copy can read the three bundled files. No SparkAI URLs, tokens, or network tools.
change('media-src https://xh-sparkprogram.oss-cn-hangzhou.aliyuncs.com;', "media-src 'self'; frame-src 'none'; connect-src 'none';")
change(/url\.origin !== 'https:\/\/xh-sparkprogram\.oss-cn-hangzhou\.aliyuncs\.com'[\s\S]*?Date\.now\(\)\)/,
  "!['rain-v1.mp4','rain-v2.mp4','rain-v3.mp4'].some(file => url.href === new URL(file, location.href).href)")
change('playsinline autoplay muted loop', 'playsinline preload="auto" muted loop')
change("...message }, '*'", "...message }, location.origin")
change('({ source, data }) => {\n        if (source !== window.parent', '({ source, origin, data }) => {\n        if (origin !== location.origin || source !== window.parent')
// Native desktop fullscreen is replaced by the browser's own full-screen API.
change(/  full\.onclick = async \(\) => \{[\s\S]+?\n  \};/, `  full.onclick = async () => {
    try {
      if (document.fullscreenElement) return await document.exitFullscreen()
      if (document.body.requestFullscreen) await document.body.requestFullscreen()
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen()
      else throw Error()
    } catch { report('当前浏览器未允许全屏。') }
  }
  document.addEventListener('fullscreenchange', () => {
    screen({ displayMode: document.fullscreenElement ? 'fullscreen' : 'inline' })
    full.title = document.fullscreenElement ? '退出全屏' : '全屏播放'
  })`)
change('</head>', `<style>body:fullscreen{background:#000;width:100%;height:100%;display:flex;flex-direction:column;justify-content:center}body:fullscreen>video{flex:1;min-height:0;object-fit:contain}body:fullscreen #deck{flex:none}body{margin:0}</style>
    <!-- SparkProgram MCP ` + version + ` / documentation demo only -->
  </head>`)
if (html.includes('aliyuncs.com')) throw Error('示例中不应包含线上媒体地址')
writeFileSync(new URL('../public/spark-demo/player.html', import.meta.url),html)
