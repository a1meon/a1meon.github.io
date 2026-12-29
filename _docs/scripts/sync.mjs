// 一条命令同步：拉取 GitHub 更新日志 → 重建网页 → 更新飞书 → 提交并推送网页。
// 加 --no-push 只在本地更新，加 --no-feishu 跳过飞书。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const has = (f) => process.argv.includes(f);
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
const out = (cmd, ...args) => execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim();

if (!process.env.GITHUB_TOKEN) try { process.env.GITHUB_TOKEN = out('gh', 'auth', 'token'); } catch {}
if (!has('--no-push')) run('git', 'pull', '--ff-only', '-q');
run('node', 'scripts/pull.mjs');
run('node', 'lib/home.mjs');
// 源文件没变就不重新构建，避免产生没有意义的提交。
const hash = createHash('sha256');
for (const f of out('git', 'ls-files', '-co', '--exclude-standard', '.').split('\n').sort()) if (existsSync(cwd + f)) hash.update(f).update(readFileSync(cwd + f));
hash.update(readFileSync(cwd + '../assets/ribbon.js')); // 首页效果和主页共用
const mark = cwd + '../docs/source.txt', now = hash.digest('hex');
if (!existsSync(mark) || readFileSync(mark, 'utf8') !== now) {
  run('npx', 'vitepress', 'build');
  writeFileSync(mark, now);
}
if (!has('--no-push')) {
  run('git', 'add', '-A', '--', '.', '../docs', '../index.html');
  if (out('git', 'status', '--porcelain', '--', '.', '../docs', '../index.html')) {
    run('git', 'commit', '-q', '-m', '同步使用教程与更新日志', '--', '.', '../docs', '../index.html');
  }
  // 上次推送失败时，这次会补推。
  if (out('git', 'rev-list', '--count', '@{u}..HEAD') !== '0') {
    run('git', 'push', '-q');
    console.log('网页已推送，约一两分钟后生效');
  } else console.log('网页没有变化');
}
if (!has('--no-feishu')) run('node', 'scripts/feishu.mjs');
