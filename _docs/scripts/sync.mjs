// 一条命令同步：拉取 GitHub 更新日志 → 重建网页 → 更新飞书 → 提交并推送网页。
// 加 --no-push 只在本地更新，加 --no-feishu 跳过飞书。
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const has = (f) => process.argv.includes(f);
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
const out = (cmd, ...args) => execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim();

if (!process.env.GITHUB_TOKEN) try { process.env.GITHUB_TOKEN = out('gh', 'auth', 'token'); } catch {}
if (!has('--no-push')) run('git', 'pull', '--ff-only', '-q');
run('node', 'scripts/pull.mjs');
run('npx', 'vitepress', 'build');
if (!has('--no-push')) {
  run('git', 'add', '-A', '--', '.', '../docs');
  if (out('git', 'status', '--porcelain', '--', '.', '../docs')) {
    run('git', 'commit', '-q', '-m', '同步使用教程与更新日志', '--', '.', '../docs');
  }
  // 上次推送失败时，这次会补推。
  if (out('git', 'rev-list', '--count', '@{u}..HEAD') !== '0') {
    run('git', 'push', '-q');
    console.log('网页已推送，约一两分钟后生效');
  } else console.log('网页没有变化');
}
if (!has('--no-feishu')) run('node', 'scripts/feishu.mjs');
