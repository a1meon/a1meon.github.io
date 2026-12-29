---
title: 轻图更新日志
outline: false
editLink: false
---

# 轻图更新日志

<!-- 由 scripts/pull.mjs 生成，请勿手改。早期版本在 history/qingtu.json。 -->

<LiveLog id="qingtu" latest="0.5.8" :count="25" />

<details class="rel"><summary>

## 0.5.8 {#v0-5-8}

<p>在空白画布上先选「宫格」或「竖排」，再拖入多张图片</p><time>2026-12-21</time>

</summary><div class="rel-body">

- 在空白画布上先选「宫格」或「竖排」，再拖入多张图片，图片会按所选布局排列。追加图片后，切回之前用过的布局也能看到正确的排列。
- 修复自动画布边缘偶尔出现一列透明像素的问题。手动指定的画布尺寸和原图自带的透明区域仍会保留。
- 修复宫格删到只剩一张图片时的行数错误。重新打开旧项目时，轻图也会纠正能确认是导入错误造成的横排，保留手动调整过的位置。

从 0.5.7 更新时，轻图会优先使用与本机旧包匹配的增量补丁。没有匹配的旧包时，会自动下载完整更新包。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.8" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.7 {#v0-5-7}

<p>在画布上右键点击图片，选择「保存此图」，即可单独保存这张图片</p><time>2026-12-05</time>

</summary><div class="rel-body">

- 在画布上右键点击图片，选择「保存此图」，即可单独保存这张图片。分割后的图片也能单独保存，裁剪、旋转和调色效果都会保留。
- 修复横排布局中删除分割图片后画布没有收紧，以及删图后切换布局可能出现空白的问题。
- 下载更新时统一显示「正在下载更新」。有匹配的增量补丁时，轻图仍会优先下载补丁。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.7" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.6 {#v0-5-6}

<p>左侧栏新增「桌面工具」，位置在「解压工具」上方</p><time>2026-12-01</time>

</summary><div class="rel-body">

- 左侧栏新增「桌面工具」，位置在「解压工具」上方。第一款工具是「苹果便签」，可以悬浮在桌面上：点苹果展开或收起待办，勾选时苹果会蹦一下；点左上角的斑点，小虫会把待办一口一口吃掉；收起后，如果还有没完成的待办，苹果上会出现「!」提醒。
- 便签使用开源圆润手写字体「站酷快乐体」，已随应用打包。待办数量不设上限，超出时在纸带内滚动；勾选后显示删除线；点击文字即可编辑；拖动右侧的手柄可以调整顺序。
- 解压工具选中后不再显示蓝色外框。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.6" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.5 {#v0-5-5}

<p>修复分割图片后删除部分图块留下空洞的问题</p><time>2026-11-29</time>

</summary><div class="rel-body">

- 修复分割图片后删除部分图块留下空洞的问题。在横排、竖排和网格布局中，剩余图块会重新排列。自由布局保留手动摆放的位置。
- 左侧「解压工具」面板改为两列，提供六款轻图原创玩具。可以捏压缩方块、点气泡纸、按相机快门，也可以喂吃图怪、转调色陀螺或打噪点。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.5" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.4 {#v0-5-4}

<p>更新了工作台外观，并改进参考规格、调色和人像工具</p><time>2026-11-28</time>

</summary><div class="rel-body">

轻图 0.5.4 更新了工作台外观，并改进参考规格、调色和人像工具。

- 左侧栏可在跟随系统、浅色和深色之间切换。桌面默认窗口调整为 1176 × 744，右侧设置栏稍窄，导出历史支持列表和缩略图视图。
- 图像编辑和压缩调整都可检查 Seedance 参考规格，并在导出时按所选方式修正尺寸、比例和文件大小。
- 色彩克隆可在处理前设置强度，并分开匹配阴影、中间调和高光的色彩。人像工具改进了瘦脸、磨皮、小头和手动推脸。
- 桌面「解压工具」只在可见图形上响应点击和拖动，透明区域的鼠标操作可直接传给下方窗口。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.4" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.3 {#v0-5-3}

<p>新增图片水平镜像，并优化了色彩克隆、人像工具和桌面解压工具</p><time>2026-11-27</time>

</summary><div class="rel-body">

轻图 0.5.3 新增图片水平镜像，并优化了色彩克隆、人像工具和桌面解压工具。

- 在图片操作菜单中切换水平镜像。方向随项目保存，并应用到预览和导出。
- 调整色彩克隆的选图窗口。可在同一窗口选择参考图并批量勾选处理图。图像编辑和压缩的底部缩略图都支持滚轮横向浏览。
- 改进侧脸和人体识别。拉长腿保留鞋底形状，小头覆盖发顶到下颌。人像工具仍处于测试阶段。
- 改进桌面玩具的点击和拖动手势。原地点击即可互动，移动鼠标可拖动玩具。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.3" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.2 {#v0-5-2}

<p>扩展了图像编辑的调色功能</p><time>2026-11-25</time>

</summary><div class="rel-body">

轻图 0.5.2 扩展了图像编辑的调色功能，新增测试中的人像工具和桌面「解压工具」。

- 调色新增 HSL、曲线、色轮和效果。HSL 可从画布精确取色，色彩克隆与基础调色可以分别重置。
- 优化调色预览、项目恢复和切图体验。对比模式可拖动分割线查看前后效果，柔光沿处理后一侧的外缘流动。
- 人像工具目前处于测试阶段，提供美颜、美体和手动推脸。
- 调整窄窗口工具栏、底部缩略图队列和导出勾选。未处理的图像默认显示原图。
- 「解压工具」可试玩弹跳按钮和灯泡开关，也可将所选玩具置顶悬浮在桌面。点击互动，拖动移位，右键退出。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.2" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.1 {#v0-5-1}

<p>修复了在图像编辑中点击图片时，图片会缩小或跳动的问题</p><time>2026-11-22</time>

</summary><div class="rel-body">

轻图 0.5.1 修复了在图像编辑中点击图片时，图片会缩小或跳动的问题。选中、取消选中或打开裁剪、分割、旋转菜单时，图片的位置和缩放比例保持稳定。

- 使用 0.4.9 时，点击应用内版本号即可直接更新到 0.5.1。
- 使用 0.5.0 时，轻图优先下载与你的安装包匹配的增量补丁。若本机缺少对应旧包，例如首次通过 Mac DMG 安装，轻图会自动下载完整更新。
- 下载就绪后点击「重启并更新」，项目与导出设置会保留。

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.1" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.0 {#v0-5-0}

<p>支持 Windows x64、Apple Silicon Mac 和 Intel Mac</p><time>2026-11-22</time>

</summary><div class="rel-body">

轻图 0.5.0 支持 Windows x64、Apple Silicon Mac 和 Intel Mac。

- 左侧「图像编辑」和「压缩调整」启用新图标。四视优化说明按步骤列出三张和四张参考图的默认选择，以及 2.4:1 的裁剪规则。
- 重复打开 Windows 快捷方式会唤起已有窗口。图像编辑缩短了标题栏与预览的间距，修改画布尺寸会恢复至 100% 适配视图，小窗口也能一行查看体积变化。
- Windows 直接下载并运行 `Qingtu-0.5.0-win-x64.exe`。Mac 下载与芯片对应的 `mac-arm64.dmg` 或 `mac-x64.dmg`，打开后将轻图拖入「应用程序」。
- 正在使用 Electron 0.4.8、0.4.9 的用户，在轻图内点击版本号检查更新，确认下载后点击「重启并更新」即可直接升级。0.4.x 中已接入同一 Gitee 更新通道的版本也可从该入口升级。需要手动安装时，退出轻图并使用下表中的完整安装包。
- 0.5.0 的桌面更新器优先访问腾讯云 CNB，连接或附件校验失败时切换到 GitHub。同平台的本地旧包与补丁匹配时，只下载增量补丁。首次安装、清理过旧包或跨越补丁基线时，会自动下载完整包。
- 两个平台都验证更新清单和安装包的完整性。更新在用户确认后下载，等待点击「重启并更新」才安装。

此修订沿用 0.5.0 版本号。已经试装早期 0.5.0 的用户可下载对应安装包覆盖安装。[本次修订源码](https://github.com/a1meon/qingtu/tree/desktop-0.5.0-r2)

<p class="src"><a href="https://github.com/a1meon/qingtu/releases/tag/v0.5.0" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.9 {#v0-4-9}

<p>恢复轻量版之前的编辑功能</p><time>2026-10-23</time>

</summary><div class="rel-body">

- 支持拖动四角旋转图片，按住 Shift 吸附到 45°，也可以用底部角度滑块，精确到 0.1°。
- 保留重命名、多选导出等已有功能。
- 继续使用 Electron，不再采用轻量版方案。

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/releases/tag/v0.4.9" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="older"><summary>更早的 15 个版本</summary>

<details class="rel"><summary>

## 0.5.5 {#v0-5-5-old}

<p><i>轻量版，已撤回</i>改进更新检查</p><time>2026-10-20</time>

</summary><div class="rel-body">

- 更新检查不再依赖 Gitee 接口。
- Mac 使用系统原生的窗口按钮。
- 发布时注明了已知的内存占用问题。

*这批轻量版已在 2026-10-21 撤回，恢复为 Electron 版 0.4.8。*

<p class="src"><a href="https://github.com/a1meon/qingtu/commit/b374f26" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.4 {#v0-5-4-old}

<p><i>轻量版，已撤回</i>窗口外观修正</p><time>2026-10-19</time>

</summary><div class="rel-body">

- Windows 去掉重复的标题栏，恢复边缘缩放和圆角。
- Mac 恢复透明圆角窗口。

*这批轻量版已在 2026-10-21 撤回，恢复为 Electron 版 0.4.8。*

<p class="src"><a href="https://github.com/a1meon/qingtu/commit/02a7596" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.3 {#v0-5-3-old}

<p><i>轻量版，已撤回</i>修复更新按钮点击无反应</p><time>2026-10-19</time>

</summary><div class="rel-body">

- 更新弹窗里的按钮不再被误当成拖动窗口。
- 恢复正常的窗口布局和缩放。

*这批轻量版已在 2026-10-21 撤回，恢复为 Electron 版 0.4.8。*

<p class="src"><a href="https://github.com/a1meon/qingtu/commit/64b9c91" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.2 {#v0-5-2-old}

<p><i>轻量版，已撤回</i>修复 Windows 无法启动</p><time>2026-10-19</time>

</summary><div class="rel-body">

- 修复 Windows 首次加载时缺少启动参数，导致界面打不开的问题。

*这批轻量版已在 2026-10-21 撤回，恢复为 Electron 版 0.4.8。*

<p class="src"><a href="https://github.com/a1meon/qingtu/commit/7571810" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.1 {#v0-5-1-old}

<p><i>轻量版，已撤回</i>支持从 0.4.x 直接升级</p><time>2026-10-19</time>

</summary><div class="rel-body">

- Windows 0.4.3–0.4.8 可以在应用内直接升级。
- Mac 0.4.4–0.4.8 先更新到过渡版，再升级到轻量版。

*这批轻量版已在 2026-10-21 撤回，恢复为 Electron 版 0.4.8。*

<p class="src"><a href="https://github.com/a1meon/qingtu/commit/6896711" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.5.0 {#v0-5-0-old}

<p><i>轻量版，已撤回</i>改用系统自带的网页组件，大幅缩小安装包</p><time>2026-10-19</time>

</summary><div class="rel-body">

- 不再内置 Electron，Windows 安装包约 9 MB，Mac 约 11 MB。
- 支持图片重命名、旋转等编辑操作。
- 最低系统要求提高到 macOS 13.3，Windows 需要 WebView2。

*这批轻量版已在 2026-10-21 撤回，恢复为 Electron 版 0.4.8。*

<p class="src"><a href="https://github.com/a1meon/qingtu/commit/62a8aeb" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.8 {#v0-4-8}

<p>拼接设为默认模块，画布可重命名</p><time>2026-10-16</time>

</summary><div class="rel-body">

- 图像拼接设为首个菜单和默认模块，压缩调整位于第二个菜单。
- 放大图片后点击空白区域取消选择，画布显示大小、位置保持不变；画布外仅显示选中图片的内容。
- 支持双击底部画布名称，或右键画布卡片选择“重命名”。Enter 或失焦保存，Esc 取消；关闭窗口前未确认的名称也会保存。
- 修改后的名称同步到标题、卡片、导出选项和实际文件名，保留名称中的点号，不添加额外后缀。
- 空画布不显示导出复选框，有内容的卡片复选框位于右侧并移除外框；新建拼接画布大小上限默认 30 MB。
- 修复 Mac 关闭窗口可能被缩略图或优化预览加载等待阻塞的问题，真实保存失败仍会提示并保留窗口。

*2026-10-21 轻量版撤回后，曾重新发布这一版。*

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/releases/tag/v0.4.8" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.7 {#v0-4-7}

<p>拖图自动建画布，多图分别裁剪</p><time>2026-10-15</time>

</summary><div class="rel-body">

- 无画布时直接拖入原图，自动新建一个画布并导入；已有画布时继续追加。
- 一键优化图片按钮改为 1、2、3、4 等数字，支持同时多选，每张分别设置顶部比例和左右裁剪像素。参数独立保存并随图片换序，默认第 3 张、顶部 15%。
- 底部图像卡片支持勾选单张、多张及全选导出，导出范围与当前编辑画布独立。
- 空工作区保留中央新建画布按钮，兼容已有项目与自动保存，原图副本不变。

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/tree/v0.4.7" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.6 {#v0-4-6}

<p>新增图像拼接工作台</p><time>2026-10-15</time>

</summary><div class="rel-body">

- 新增图像拼接工作台，支持横排、宫格、竖排、自由布局，多画布自动保存与批量导出。
- 支持拖动换序、缩放吸附、四边与四角裁剪、画布分割；越界图片可通过“显示全部”找回。
- 一键优化裁剪支持顶部比例和左右像素设置；调整图片后可再次优化，重置恢复导入尺寸与顺序。
- 全彩高保真 PNG 与严格十进制体积上限；紧预算时等比调整分辨率并显示实际尺寸。

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/tree/v0.4.6" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.5 {#v0-4-5}

<p>新图标，输出大小严格不超限</p><time>2026-10-13</time>

</summary><div class="rel-body">

- 全新蓝色应用图标，适配 Mac 与 Windows。
- 输出严格不超过设置大小，优先保留画质并尽量接近上限；不添加体积填充。1 MB = 1,000,000 字节。
- 多邻国风格输入框、蓝色光标；图像拼接入口提示「开发中」。

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/tree/v0.4.5" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.4 {#v0-4-4}

<p>Mac 接入自动更新</p><time>2026-10-13</time>

</summary><div class="rel-body">

- Mac 版接入 Sparkle，支持应用内下载、校验和重启更新。
- 更早的 Mac 版本需要先手动安装一次本版。

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/tree/v0.4.4" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.3 {#v0-4-3}

<p>Windows 首个支持自动更新的正式版</p><time>2026-10-13</time>

</summary><div class="rel-body">

- 启动后自动检查新版本，确认后下载，完成后可重启更新。
- 断网启动保持安静，点击版本号可以手动检查。
- 旧版 0.4.2 需要先手动安装一次本版。

<p class="src"><a href="https://gitee.com/a1meon_admin/halframe-releases/tree/v0.4.3" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.2 {#v0-4-2}

<p>新增桌面自动更新</p><time>2026-10-13</time>

</summary><div class="rel-body">

- 启动时静默检查新版本，询问后才下载，下载完成后由你选择重启安装。
- 点击左上角的版本号可以手动检查。断网启动不会弹出提示。

<p class="src"><a href="https://github.com/a1meon/qingtu/blob/main/qingtu/docs/release-0.4.2.md" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.1 {#v0-4-1}

<p>图片处理提速</p><time>2026-10-13</time>

</summary><div class="rel-body">

- 大尺寸 PNG 不再重复编码。一张 5504 × 3072 的 PNG，首次处理从 17.5 秒降到 9.4 秒。
- 只改大小上限时可复用已有结果，几乎立即完成。

<p class="src"><a href="https://github.com/a1meon/qingtu/blob/main/qingtu/docs/release-0.4.1.md" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

<details class="rel"><summary>

## 0.4.0 {#v0-4-0}

<p>全新蓝色界面</p><time>2026-10-13</time>

</summary><div class="rel-body">

- 左侧图标导航，中央拖入区，底部图片队列，右侧导出设置可以收起。
- 默认导出 PNG，大小上限 10 MB。导入后显示原图尺寸和 100% 缩放。
- 支持按钮按压、菜单和导入动效，系统开启「减少动态效果」时自动停用。
- 提供 Mac（Apple Silicon、Intel）和 Windows 版本。

<p class="src"><a href="https://github.com/a1meon/qingtu/blob/main/qingtu/docs/release-0.4.0.md" target="_blank" rel="noreferrer">GitHub 原文</a></p>

</div></details>

</details>

<p class="sync">0.4.x 发布在 [Gitee 发行仓库](https://gitee.com/a1meon_admin/halframe-releases)，内容取自当时的发行说明和仓库文档。0.4.3 以前没有公开发行页，日期为源码导入日期。</p>
