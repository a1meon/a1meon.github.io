// 在这台 Mac 上每小时自动同步一次。on 开启，off 关闭，不带参数查看状态。
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const id = 'com.a1meon.docs-sync';
const plist = `${homedir()}/Library/LaunchAgents/${id}.plist`;
const log = `${homedir()}/Library/Logs/${id}.log`;
const target = `gui/${process.getuid()}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const where = (c) => dirname(execFileSync('/usr/bin/which', [c], { encoding: 'utf8' }).trim());

const action = process.argv[2];
if (action === 'on') {
  const path = [...new Set([dirname(process.execPath), ...['git', 'gh', 'lark-cli', 'npx'].map(where), '/usr/bin', '/bin', '/usr/sbin', '/sbin'])].join(':');
  const cmd = `date; node scripts/sync.mjs || osascript -e 'display notification "打开日志查看原因" with title "文档同步失败"'`;
  mkdirSync(dirname(plist), { recursive: true });
  writeFileSync(plist, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${id}</string>
<key>ProgramArguments</key><array><string>/bin/sh</string><string>-c</string><string>${esc(cmd)}</string></array>
<key>WorkingDirectory</key><string>${esc(cwd)}</string>
<key>EnvironmentVariables</key><dict><key>PATH</key><string>${esc(path)}</string></dict>
<key>StartInterval</key><integer>3600</integer>
<key>RunAtLoad</key><true/>
<key>StandardOutPath</key><string>${esc(log)}</string>
<key>StandardErrorPath</key><string>${esc(log)}</string>
</dict></plist>
`);
  spawnSync('launchctl', ['bootout', `${target}/${id}`]);
  execFileSync('launchctl', ['bootstrap', target, plist], { stdio: 'inherit' });
  console.log(`已开启，每小时同步一次。日志：${log}`);
} else if (action === 'off') {
  spawnSync('launchctl', ['bootout', `${target}/${id}`]);
  rmSync(plist, { force: true });
  console.log('已关闭自动同步');
} else {
  const on = spawnSync('launchctl', ['print', `${target}/${id}`]).status === 0;
  console.log(on ? `自动同步已开启。日志：${log}` : '自动同步未开启');
}
