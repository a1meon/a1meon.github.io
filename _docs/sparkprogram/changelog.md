---
title: SparkProgram MCP 更新日志
outline: false
editLink: false
---

# SparkProgram MCP 更新日志

<!-- 由 scripts/pull.mjs 生成，请勿手改。早期版本在 history/sparkprogram.json。 -->

<LiveLog id="sparkprogram" latest="0.19.2" :count="35" />

<div class="rel flat">

## 0.19.2 {#v0-19-2}

<p>按原始视频参考核价，追溯样片转正片并自动复核旧费用</p><time>2026-12-30</time>

</div>

<details class="rel"><summary>

## 0.19.1 {#v0-19-1}

<p>费用查询先核验登录</p><time>2026-12-30</time>

</summary><div class="rel-body">

修复 Mac 弹窗、画布历史计费与已采用单镜的修改意见

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/32f3383ef1fc326ec9a616edfd1796a6108b4fd3" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.19.0 {#v0-19-0}

<p>更新后在原连接自动重载</p><time>2026-12-30</time>

</summary><div class="rel-body">

费用自动匹配火山引擎 Seedance 价格

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/00b9079a65b1ecc9f4be30f366c3c60bcb0660e5" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.18.8 {#v0-18-8}

<p>分离历史选片和分镜编号，跟踪多轮拆合来源并恢复早期版本镜号</p><time>2026-12-30</time>

</div>

<div class="rel flat">

## 0.18.7 {#v0-18-7}

<p>同段重拍沿用原分镜号，部分重拍后整段重出不再追加编号</p><time>2026-12-30</time>

</div>

<details class="rel"><summary>

## 0.18.6 {#v0-18-6}

<p>单镜重拍由智能体选素材，整段采用逐镜列出</p><time>2026-12-30</time>

</summary><div class="rel-body">

- 单独重拍一个镜头时，素材和衔接参考图由智能体判断，也可以自己指定
- 提示词只写这一个镜头，明显带了其他镜头的内容时拒绝提交
- 对比旧版或连看前后镜时，可以一键回到原来的镜头
- 镜头编号只占一行，放不下时用箭头翻看
- 直接采用整段后，「修改」里逐个列出其中的镜头
- 素材全部沿用时，确认框不再写上传素材
- 「整片」改为「整段」

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/2d2355334e6f2f9c2fd39f3f129dbc1c0f71cb9e" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.18.5 {#v0-18-5}

<p>成片顺序独立保存，支持只修改一个镜头，下载图标只保存当前视频</p><time>2026-12-30</time>

</summary><div class="rel-body">

- 成片顺序单独保存，后续版本只生成部分镜头时，已采用的镜头不再丢失或乱序
- 不同版本的镜头可以拖动混排，采用的整片可按切点拆成单个镜头排序，预览和导出都按这个顺序
- 任意历史版本的单个镜头可以单独修改并生成，智能体先看实际画面和成片里的前后镜头，沿用原版素材和参数
- 单镜面板可以替换、移除、添加素材，选择衔接参考帧，调整秒数
- 新镜头默认只是候选，可以和旧版对比、连着前后镜头看，采用后顶替原位置，旧版随时能换回
- 播放栏下载图标改为只保存当前视频，批量导出仍在选片夹
- 修复 0.18.4 版本号显示成 0.18.3，以及更新后一直提示需要重启的问题

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/49ad831a3b6ddb84687772b5628a0e2fa2e5be14" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.18.4 {#v0-18-4}

<p>记住不再生成的镜头，修改意见同时写明两个镜头号</p><time>2026-12-30</time>

</summary><div class="rel-body">

- 选过一次“不再生成”后，同一段后面的修改默认沿用，每个镜头直接写明沿用或重新生成，可一键全部切换
- 只重出部分镜头后，提交的意见同时写明整段分镜的编号和对应版本提示词里的编号
- 电脑繁忙时自动识别的切点不再偏晚，预览成片不再闪出下一镜

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/7d2233a508c2588a69b5693747be5e63ac2481bb" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.18.3 {#v0-18-3}

<p>生成确认改为弹出选择框</p><time>2026-12-30</time>

</summary><div class="rel-body">

显示 token 消耗和费用；修复登录框和画布回传

- 生成前弹出选择框列出参数，一直等到用户选择，没选不上传、不扣费
- 回传后显示 token 消耗和按火山引擎定价估算的费用，累计每满 200 元提醒一次
- 修复首次使用时登录窗口不显示却提示去登录的问题
- 修复画布视频和播放地址较晚返回时没有回传的问题
- 检查 Codex 客户端是否为最新版，过旧时询问是否升级
- 自动测试覆盖全部工具的完整流程、真实浏览器里的播放器和安装注册

**后续改进：加快 Windows 登录窗口打开速度，不再扫描全部 PowerShell 模块**



**后续改进：播放器测试收尾时先关闭浏览器再删除临时文件夹，避免在 Windows 上卡住**

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/ce29bd37214ea8ac34141269725e43e5f1fbb8a9" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.18.2 {#v0-18-2}

<p>先确认参数再上传，已采用的镜头不再重新生成</p><time>2026-12-30</time>

</summary><div class="rel-body">

新对话也能找回之前的片段

- 上传素材和生成前，先在对话里列清参数和素材，确认一次后才上传、提交
- 新的一段没有说明时，默认全能参考、16:9 和 Skill 建议的秒数，模型、分辨率等会先询问
- 修改时可以勾选已采用的镜头不再生成，会影响站位、动作或情绪衔接时先补好并提醒
- 提示词的镜头从 1 连续编号，确认清单标明原镜头号
- 新对话里可以按片段名找回并播放之前的片段，播放器新增「其他片段」入口
- 修复重新打开旧对话后，卡片停在「任务已提交」、看不了视频的问题
- 「连播」改为「预览成片」，按分镜顺序播放，切点逐帧校准
- 「修改意见」改为「修改」，备注就地弹出，去掉「不用」按钮

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/bfa5cdbede1900d5e33ee2a6b8d7efe1ef1086dd" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="older"><summary>更早的 25 个版本</summary>

<details class="rel"><summary>

## 0.18.1 {#v0-18-1}

<p>选片导出目录沿用版本菜单的项目名、集数、场次和段号</p><time>2026-12-29</time>

</summary><div class="rel-body">

重名自动编号

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/46f2c0841a9f6a13740d51ae6741be6c06848c04" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.18.0 {#v0-18-0}

<p>回传后在后台向智能体交付整片连续画面和同步音轨</p><time>2026-12-29</time>

</summary><div class="rel-body">

按版本复用缓存

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/326f0922f484f80b666bf3a86346a99675d5abcb" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.17.2 {#v0-17-2}

<p>连播提前载入后面的片段，换片段时不再停顿</p><time>2026-12-29</time>

</summary><div class="rel-body">

- 播放当前片段时，提前载入后面两个片段并停在第一帧，到切点直接换上
- 同一条视频里前后相连的镜头会一直播下去，不再停一下
- 下一段还在加载时停止连播，会留在当前视频，不再突然跳过去

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/5e184fd05d28941fceb3f54221a4b641868b32bc" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.17.1 {#v0-17-1}

<p>多段生成互不覆盖，同集共用会话，回传后自动看片</p><time>2026-12-29</time>

</summary><div class="rel-body">

- 每段各自保留草稿和确认凭据，准备下一段不再让上一段作废，回执列出尚未提交和尚未回传的段
- 同一项目同一集自动沿用同一会话，分不清时先询问，用户明确要求时才另建
- 新增 spark_watch，成片回传后在线取帧看片并说出问题，需要本地文件时自动存临时目录
- 用户提出意见后只按意见改，不重复看片，不再询问

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/7f088542fee04c236805f58dca31f36a037ef763" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.17.0 {#v0-17-0}

<p>精简工具说明与返回内容，支持任务恢复，优化播放器动效</p><time>2026-12-29</time>

</summary><div class="rel-body">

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

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/23aa20f6e0616ff86855e256a5ac8485755371de" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.16.2 {#v0-16-2}

<p>固定修改意见输入框高度，重新排布播放栏，用图标逐帧调整切点</p><time>2026-12-29</time>

</div>

<div class="rel flat">

## 0.16.1 {#v0-16-1}

<p>修复跳过未生成修改稿时的版本号，优化播放进度与模型信息</p><time>2026-12-29</time>

</div>

<div class="rel flat">

## 0.16.0 {#v0-16-0}

<p>强制通过专属播放器回传和重播，仅在明确授权后单独下载</p><time>2026-12-29</time>

</div>

<details class="rel"><summary>

## 0.15.0 {#v0-15-0}

<p>在整片进度条上校准切点，恢复受阻的识别流程</p><time>2026-12-29</time>

</summary><div class="rel-body">

精简批注和导出控件

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/3fa01fe9e5b49288c1d1d800eff28ab63ae1e96d" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.14.0 {#v0-14-0}

<p>支持逐帧精调切点、整片与单镜意见回传、原生全屏和选片夹动效</p><time>2026-12-29</time>

</div>

<details class="rel"><summary>

## 0.13.0 {#v0-13-0}

<p>修正全屏与选片夹布局，独立版本菜单</p><time>2026-12-29</time>

</summary><div class="rel-body">

按段保存完整原片和选片索引

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/ddface4af80bc6a83df8bb4ff66d71593a02bc51" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.12.0 {#v0-12-0}

<p>紧凑播放器控件、独立段落选片夹、片段命名与跨段拼接</p><time>2026-12-29</time>

</div>

<div class="rel flat">

## 0.11.0 {#v0-11-0}

<p>选片夹原位切换视频，记住切点，支持整片与历史版本选用</p><time>2026-12-29</time>

</div>

<div class="rel flat">

## 0.10.0 {#v0-10-0}

<p>原卡回传、项目标签复用、逐镜头对比与选片拼接导出</p><time>2026-12-29</time>

</div>

<details class="rel"><summary>

## 0.9.0 {#v0-9-0}

<p>采用导演建议时长，默认全能参考</p><time>2026-12-29</time>

</summary><div class="rel-body">

按段落 ID 查视频并精简预览状态栏

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/f4a0a5edca8b4deb386c81d919524fc8a692263f" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.8.0 {#v0-8-0}

<p>仅通过 SparkAI 接口工作</p><time>2026-12-29</time>

</summary><div class="rel-body">

移除浏览器自动化和外部播放页

**后续改进：补充纯接口升级说明、标签选择和工具请求对照表**

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/071e99b06d60e823ac76fae10ae151a80fcb30d5" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.7.0 {#v0-7-0}

<p>缩短启动与提交等待，合并查询并并行上传素材</p><time>2026-12-29</time>

</div>

<details class="rel"><summary>

## 0.6.0 {#v0-6-0}

<p>在对话内直连播放生成视频，缩短回传等待并保留按需下载</p><time>2026-12-28</time>

</summary><div class="rel-body">

**后续改进：先隔离 Chrome 测试目录再加载播放器，避免提前读取默认配置**

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/1589a4f6904f3f33588c6c88d325ae3f9163641c" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.2 {#v0-5-2}

<p>修复 macOS 登录窗口无法点击和输入的问题</p><time>2026-12-28</time>

</summary><div class="rel-body">

增加键鼠事件回归测试

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/dd42a09fc4e827f18d590a8ac6d5e860ef7b7bc2" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.5.1 {#v0-5-1}

<p>直接加载 Windows 桌面组件，修复独立登录窗口启动超时</p><time>2026-12-28</time>

</div>

<details class="rel"><summary>

## 0.5.0 {#v0-5-0}

<p>注册后自动打开 macOS 和 Windows 原生登录窗口</p><time>2026-12-28</time>

</summary><div class="rel-body">

验证成功后自动关闭

**后续改进：单独检查 Windows 登录窗口启动及安装进程退出后的自动关闭**



**后续改进：隔离测试 Windows 加载图形组件与初始化通信的行为**

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/9da9f062551d5c860dcae78a02841a03a1c1ffc1" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.0 {#v0-4-0}

<p>默认直连 SparkAI 接口</p><time>2026-12-28</time>

</summary><div class="rel-body">

保留 Chrome 兼容模式并补充请求文档

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/ecbc36ccf5439e41f4351b56cef2d33b1738a50f" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<div class="rel flat">

## 0.3.0 {#v0-3-0}

<p>支持视频自动下载回传、参数点选、按需更新和画布连接诊断</p><time>2026-12-28</time>

</div>

<details class="rel"><summary>

## 0.2.0 {#v0-2-0}

<p>适配 Windows 与 macOS</p><time>2026-12-28</time>

</summary><div class="rel-body">

自动识别系统、注册 MCP 并加入双平台验证

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/d9e3dc5cbf9fb66a36291c8e066732f93b572a55" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.1.0 {#v0-1-0}

<p>发布 SparkProgram MCP</p><time>2026-12-28</time>

</summary><div class="rel-body">

支持生成、作品和画布操作及项目标签校验

<p class="src"><a href="https://github.com/a1meon/sparkprogram-mcp/commit/e41778608085dffaae3a0fa354f2bce6387c21ff" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

</details>

<p class="sync">这个仓库没有单独的发行页，日志按提交记录里的版本号整理。</p>
