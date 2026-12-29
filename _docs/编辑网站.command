#!/bin/zsh -l
# 双击打开网站编辑器，用完关掉窗口。
cd "$(dirname "$0")" && node scripts/edit.mjs --open
