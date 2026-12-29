---
title: Voluma 更新日志
outline: [2, 2]
editLink: false
---

# Voluma 更新日志

<!-- 由 scripts/pull.mjs 生成，请勿手改。早期版本在 history/voluma.json。 -->

当前最新版本：**2.4.0**。内容来自 [GitHub 仓库](https://github.com/a1meon/Voluma)，新版本发布后会自动出现在这里。

2.0.1 之前的版本没有公开发布，仓库里没有记录。

<LiveLog id="voluma" latest="2.4.0" />

<section class="rel"><div class="rel-head">

## 2.4.0 {#v2-4-0}

<p class="when"><time>2026-12-25</time> <a href="https://github.com/a1meon/Voluma/releases/tag/v2.4.0" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**下载 Voluma 2.4.0**

**macOS 首次发布**

- 在“空间分析”中选取文件夹或磁盘，用树图查找占用最大的项目。按 `⌘F` 搜索，按 `⌘R` 同步变化并保留当前视图。
- 在“删除建议”列查看处理方式。旧缓存需经检查和确认才会移至废纸篓，程序不会自动清空废纸篓。
- 在“内存管理”中查看应用排行和系统内存压力。可按需开启新应用、低空间和大量写入提醒。

> [!IMPORTANT] 注意
> 这个版本的 Mac 应用仅使用本地签名，未通过 Apple 公证，首次打开时 macOS 可能会阻止运行。[Apple 关于安全打开 App 的说明](https://support.apple.com/zh-cn/102445)

将 DMG 和校验文件放在同一文件夹，在该文件夹中运行 `shasum -a 256 -c Voluma.dmg.sha256` 检查文件完整性。校验通过时会显示 `Voluma.dmg: OK`。

Mac 版使用 [`80f9dcf` 的源码](https://github.com/a1meon/Voluma/tree/80f9dcf06a990bba17861106c15effc150323e17/macOS) 构建。[下载对应源码 ZIP](https://github.com/a1meon/Voluma/archive/80f9dcf06a990bba17861106c15effc150323e17.zip)。GitHub 页面底部自动生成的 **Source code** 对应原 Windows 版标签。

**Windows 更新**

**安装自动换盘**

在 **设置 → 应用安装** 打开 **自动安装到其他磁盘**，按提示授予管理员权限。此功能默认关闭。开启后，可以直接运行安装包，不用拖入 Voluma。

- Voluma 运行时会监控系统盘 Program Files 和 Program Files (x86) 下的新建顶层目录。安装程序仍显示原路径，文件通过目录链接写到目标盘。
- 如果文件已经开始写入，Voluma 会等待目录大小稳定、文件解除占用后再尝试迁移。同名目录会另取名称，保留原有内容。
- 可在 **应用安装** 页按应用还原。关闭开关会取消待迁移项，已换盘的应用保持原位置。

目标盘需要是其他固定 NTFS 磁盘，剩余空间应超过 10 GB。此功能按新建目录判断，手动创建的自定义目录也可能触发。商店应用、已有目录、部分系统和驱动组件，以及安装在其他路径的应用不在覆盖范围内。

**界面和更新**

- 启动后首先打开 **空间分析**，**垃圾清理** 排在 **内存优化** 正上方。
- 首次使用请直接下载 **Voluma.exe**。程序未签名，Windows 可能提示未知发布者。
- 使用 2.2.0 或 2.3.0 的用户可在设置中检查更新，程序会自动选择对应的差异补丁，无需手动下载补丁。

</div></section>

<section class="rel"><div class="rel-head">

## 2.3.0 {#v2-3-0}

<p class="when"><time>2026-12-25</time> <a href="https://github.com/a1meon/Voluma/releases/tag/v2.3.0" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**新增**
- 垃圾清理：扫描临时文件、更新安装包、崩溃转储、应用缓存和回收站，勾选并确认后删除
- 内存优化：一键收回后台应用的闲置内存，不结束应用；查看各应用占用，可强制退出

**说明**
- 临时文件只处理 7 天以上未使用的；使用中的应用缓存会跳过
- 回收站和显卡着色器缓存默认不勾选
- 从 2.2.0 升级为增量更新

**使用**
下载 `Voluma.exe`，放到固定的文件夹后直接运行。需要 64 位 Windows 10 1903 或更高版本。
`.patch` 文件供应用内更新使用，无需手动下载。

**已知限制**
- 仅在 Windows 11 上测试过，仅有中文界面
- 程序未签名，Windows 可能提示“未知发布者”

</div></section>

<section class="rel"><div class="rel-head">

## 2.2.0 {#v2-2-0}

<p class="when"><time>2026-12-25</time> <a href="https://github.com/a1meon/Voluma/releases/tag/v2.2.0" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**新增**
- 增量更新：从 2.2.0 起，应用内更新只下载与当前版本的差异部分

**变化**
- 更新内容在内存中合成，不保存安装包；旧程序在更新后自动删除
- 更新前显示下载大小

**使用**
下载 `Voluma.exe`，放到固定的文件夹后直接运行。需要 64 位 Windows 10 1903 或更高版本。
2.1.0 可在“设置 → 更新”中升级，本次仍为完整下载。

**已知限制**
- 仅在 Windows 11 上测试过，仅有中文界面
- 程序未签名，Windows 可能提示“未知发布者”

</div></section>

<section class="rel"><div class="rel-head">

## 2.1.0 {#v2-1-0}

<p class="when"><time>2026-12-25</time> <a href="https://github.com/a1meon/Voluma/releases/tag/v2.1.0" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**新增**
- 在线更新：在“设置 → 更新”中检查并安装新版本，也可每天自动检查；安装前需手动确认

**变化**
- 直接提供 `Voluma.exe`，无需解压

**使用**
下载 `Voluma.exe`，放到固定的文件夹后直接运行。需要 64 位 Windows 10 1903 或更高版本。
从 2.0.1 升级：退出 Voluma，用新文件替换旧的 `Voluma.exe`。之后的版本可在应用内更新。

**已知限制**
- 仅在 Windows 11 上测试过，仅有中文界面
- 程序未签名，Windows 可能提示“未知发布者”

</div></section>

<section class="rel"><div class="rel-head">

## 2.0.1 {#v2-0-1}

<p class="when"><time>2026-12-25</time> <a href="https://github.com/a1meon/Voluma/commit/bcd40d9" target="_blank" rel="noreferrer">原始记录</a></p>

</div><div class="rel-body">

**首个公开版本**

- 空间分析：矩形树图加可排序表格，按应用、系统、游戏、开发与 AI、用户文件归类。
- 极速索引：直接读取 NTFS 主文件表，支持全盘文件名搜索。
- 缓存迁移：把应用缓存移到其他磁盘，可一键迁移和还原。
- 写入防护：重定向开发工具缓存，应用向系统盘新增内容时提醒。
- 支持强制退出占用目录的应用，关闭窗口后常驻托盘。

</div></section>
