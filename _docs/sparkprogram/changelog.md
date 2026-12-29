---
title: SparkProgram MCP 更新日志
outline: [2, 2]
editLink: false
---

# SparkProgram MCP 更新日志

<!-- 由 scripts/pull.mjs 生成，请勿手改。早期版本在 history/sparkprogram.json。 -->

当前最新版本：**0.17.1**。内容来自 [GitHub 仓库](https://github.com/a1meon/sparkprogram-mcp)，新版本发布后会自动出现在这里。

这个仓库没有单独的发行页，日志按提交记录里的版本号整理。

<LiveLog id="sparkprogram" latest="0.17.1" />

<section class="rel"><div class="rel-head">

## 0.17.1 {#v0-17-1}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/7f088542fee04c236805f58dca31f36a037ef763" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**多段生成互不覆盖，同集共用会话，回传后自动看片**

- 每段各自保留草稿和确认凭据，准备下一段不再让上一段作废，回执列出尚未提交和尚未回传的段
- 同一项目同一集自动沿用同一会话，分不清时先询问，用户明确要求时才另建
- 新增 spark_watch，成片回传后在线取帧看片并说出问题，需要本地文件时自动存临时目录
- 用户提出意见后只按意见改，不重复看片，不再询问

</div></section>

<section class="rel"><div class="rel-head">

## 0.17.0 {#v0-17-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/23aa20f6e0616ff86855e256a5ac8485755371de" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**精简工具说明与返回内容，支持任务恢复，优化播放器动效**

- 缩短公共说明、工具描述和 Schema，返回默认只给当前步骤需要的字段
- 新增 spark_resume 和本机回执，重启或上下文压缩后可以恢复任务
- 查询断网时退避重试，提交请求仍然只发送一次
- 标签、会话、模型和画布列表使用短时缓存，提交前始终读取实时数据
- 播放器进度逐帧更新，统一面板、版本切换和选片排序的动效
- 新增离线基准、18 项测试和优化报告

**后续改进：优化播放器导出、全屏、时间轴和改名，禁止左右滑动**

- 导出进度和“打开文件夹”放进选片夹按钮行，新增播放器专用的 spark_cut_reveal，只能打开本次导出的文件夹
- 点全屏后立即显示等待画面，同时核对任务，不再与同一卡片的其他请求互相等待
- 时间轴始终显示整片，选中镜头时跳转并高亮，拖到范围外恢复整片
- 片段名称在原位置修改，切点改用前后箭头选择
- 修改意见使用铅笔图标，选片备注改为便签图标
- 修复选片夹收起后页面可以左右滑动，镜头编号自动换行

**后续改进：更新安装与回滚说明**



**后续改进：打开文件夹的测试按当前系统检查启动程序**

</div></section>

<section class="rel"><div class="rel-head">

## 0.16.2 {#v0-16-2}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/7afc1905ccadfeafe0f794be05e6f19bda8b1afa" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**固定修改意见输入框高度，重新排布播放栏，用图标逐帧调整切点**



</div></section>

<section class="rel"><div class="rel-head">

## 0.16.1 {#v0-16-1}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/0bf7fd207358fd06c3517992e00c3c9ddc8768df" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**修复跳过未生成修改稿时的版本号，优化播放进度与模型信息**



</div></section>

<section class="rel"><div class="rel-head">

## 0.16.0 {#v0-16-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/6df901f66541a83ac92d2639adc113b97cfe94a8" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**强制通过专属播放器回传和重播，仅在明确授权后单独下载**



</div></section>

<section class="rel"><div class="rel-head">

## 0.15.0 {#v0-15-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/3fa01fe9e5b49288c1d1d800eff28ab63ae1e96d" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**在整片进度条上校准切点，恢复受阻的识别流程，精简批注和导出控件**



</div></section>

<section class="rel"><div class="rel-head">

## 0.14.0 {#v0-14-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/264ea4044c480fa202b836968417b6ec9b4fa964" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**支持逐帧精调切点、整片与单镜意见回传、原生全屏和选片夹动效**

**后续改进：Update README.md**

</div></section>

<section class="rel"><div class="rel-head">

## 0.13.0 {#v0-13-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/ddface4af80bc6a83df8bb4ff66d71593a02bc51" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**修正全屏与选片夹布局，独立版本菜单，按段保存完整原片和选片索引**



</div></section>

<section class="rel"><div class="rel-head">

## 0.12.0 {#v0-12-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/ec226fdd8d778c9c92c5731935f4080cc56fbe47" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**紧凑播放器控件、独立段落选片夹、片段命名与跨段拼接**



</div></section>

<section class="rel"><div class="rel-head">

## 0.11.0 {#v0-11-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/ed62854d3e81d33b460bca5482dfdf307d4e3afc" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**选片夹原位切换视频，记住切点，支持整片与历史版本选用**



</div></section>

<section class="rel"><div class="rel-head">

## 0.10.0 {#v0-10-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/394467e007d2979941adb9493c710410a88cd37d" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**原卡回传、项目标签复用、逐镜头对比与选片拼接导出**



</div></section>

<section class="rel"><div class="rel-head">

## 0.9.0 {#v0-9-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/f4a0a5edca8b4deb386c81d919524fc8a692263f" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**采用导演建议时长，默认全能参考，按段落 ID 查视频并精简预览状态栏**



</div></section>

<section class="rel"><div class="rel-head">

## 0.8.0 {#v0-8-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/071e99b06d60e823ac76fae10ae151a80fcb30d5" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**仅通过 SparkAI 接口工作，移除浏览器自动化和外部播放页**

**后续改进：补充纯接口升级说明、标签选择和工具请求对照表**

</div></section>

<section class="rel"><div class="rel-head">

## 0.7.0 {#v0-7-0}

<p class="when"><time>2026-12-29</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/ed06d4e2773eb52f713527665e0d2958a439afed" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**缩短启动与提交等待，合并查询并并行上传素材**



</div></section>

<section class="rel"><div class="rel-head">

## 0.6.0 {#v0-6-0}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/1589a4f6904f3f33588c6c88d325ae3f9163641c" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**在对话内直连播放生成视频，缩短回传等待并保留按需下载**

**后续改进：先隔离 Chrome 测试目录再加载播放器，避免提前读取默认配置**

</div></section>

<section class="rel"><div class="rel-head">

## 0.5.2 {#v0-5-2}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/dd42a09fc4e827f18d590a8ac6d5e860ef7b7bc2" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**修复 macOS 登录窗口无法点击和输入的问题，增加键鼠事件回归测试**



</div></section>

<section class="rel"><div class="rel-head">

## 0.5.1 {#v0-5-1}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/8d0db92d291e859030ffa762501fc080e93705fc" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**直接加载 Windows 桌面组件，修复独立登录窗口启动超时**



</div></section>

<section class="rel"><div class="rel-head">

## 0.5.0 {#v0-5-0}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/9da9f062551d5c860dcae78a02841a03a1c1ffc1" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**注册后自动打开 macOS 和 Windows 原生登录窗口，验证成功后自动关闭**

**后续改进：单独检查 Windows 登录窗口启动及安装进程退出后的自动关闭**



**后续改进：隔离测试 Windows 加载图形组件与初始化通信的行为**

</div></section>

<section class="rel"><div class="rel-head">

## 0.4.0 {#v0-4-0}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/ecbc36ccf5439e41f4351b56cef2d33b1738a50f" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**默认直连 SparkAI 接口，保留 Chrome 兼容模式并补充请求文档**



</div></section>

<section class="rel"><div class="rel-head">

## 0.3.0 {#v0-3-0}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/562891cc8e5da2460e29c251dbf6e598e2698da6" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**支持视频自动下载回传、参数点选、按需更新和画布连接诊断**



</div></section>

<section class="rel"><div class="rel-head">

## 0.2.0 {#v0-2-0}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/d9e3dc5cbf9fb66a36291c8e066732f93b572a55" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**适配 Windows 与 macOS，自动识别系统、注册 MCP 并加入双平台验证**



</div></section>

<section class="rel"><div class="rel-head">

## 0.1.0 {#v0-1-0}

<p class="when"><time>2026-12-28</time> <a href="https://github.com/a1meon/sparkprogram-mcp/commit/e41778608085dffaae3a0fa354f2bce6387c21ff" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**发布 SparkProgram MCP，支持生成、作品和画布操作及项目标签校验**



</div></section>
