# 安装与登录

SparkProgram MCP 让 Codex、Claude Code 和 Claude Desktop 直接使用 [SparkAI](https://ai.sparkprogram.cn/)：上传素材、生成视频、播放选片、编辑画布。支持 Windows 和 macOS。

::: warning 非官方项目
它使用的接口没有公开的兼容性承诺。第一次登录后，建议先只查看项目和历史记录，再开始生成。
:::

![在对话里播放和选片](/img/mcp-player.jpg)

<p class="credit">真实播放器界面。画面取自 Blender 基金会的短片《<a href="https://mango.blender.org/">Tears of Steel</a>》，CC BY 3.0 授权，仅作演示，不是生成结果。</p>

## 准备

- Git
- Node.js 22.12 或更高版本
- 能登录 SparkAI 的账号

## 一句话安装

把这句话发给能在本机执行命令的智能体：

```text
请按 https://github.com/a1meon/sparkprogram-mcp 的说明，为当前智能体安装 SparkProgram MCP，并保留原有配置。
```

## 手动安装

macOS：

```bash
git clone https://github.com/a1meon/sparkprogram-mcp.git
cd sparkprogram-mcp
npm ci --ignore-scripts
```

Windows 用 PowerShell，把最后一行换成 `npm.cmd ci --ignore-scripts`。然后按客户端选一条命令注册：

| 客户端 | 命令 |
| --- | --- |
| Codex | `node scripts/setup.mjs codex` |
| Claude Code | `node scripts/setup.mjs claude-code` |
| Claude Desktop | `node scripts/setup.mjs claude-desktop` |
| 其他客户端 | `node scripts/setup.mjs config`，只输出配置，需要自己合并 |

安装目录要保留，不要放在临时文件夹里。

## 登录

注册成功后会自动弹出登录窗口。在窗口里亲自输入账号和密码，验证成功后窗口自动关闭。

::: danger 不要把密码发到对话里
程序不保存密码。登录后的会话文件存在本机，里面的令牌没有另外加密，不要复制到网盘、仓库或聊天里。
:::

登录过期或要换账号时，说「帮我打开 SparkProgram MCP 的登录窗口」。

## 确认装好了

重启客户端或新开对话，发送：

```text
用 sparkprogram 直连 SparkAI，列出我可以选的一级项目标签和当前可用模型。先不要创建会话、上传或生成。
```

能看到标签和模型，就可以看[使用指南](./guide)了。
