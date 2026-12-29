// 四个产品的更新日志来源。Node 脚本和网页共用，保证两边解析结果一致。
export const PRODUCTS = {
  seedance: { name: 'Seedance 导演 Skill', repo: 'a1meon/seedance25-director', kind: 'changelog' },
  sparkprogram: { name: 'SparkProgram MCP', repo: 'a1meon/sparkprogram-mcp', kind: 'commits' },
  qingtu: { name: '轻图', repo: 'a1meon/qingtu', kind: 'releases' },
  voluma: { name: 'Voluma', repo: 'a1meon/Voluma', kind: 'releases' },
};

async function get(url, type = 'json') {
  const headers = {};
  if (typeof process !== 'undefined' && process.env?.GITHUB_TOKEN && url.startsWith('https://api.github.com/'))
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res[type]();
}

export function newer(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

// 仓库里的 CHANGELOG.md：每版一段引用，首行是「vX.Y（日期）：标题」。
export function parseChangelog(text, repo) {
  const out = [];
  for (const raw of text.split('\n')) {
    const line = raw.replace(/^>\s?/, '').trimEnd();
    const head = line.match(/^v(\d+(?:\.\d+)+)（([\d-]+)）：(.*)$/);
    if (head) out.push({ v: head[1], date: head[2], title: head[3].trim(), notes: '', url: `https://github.com/${repo}/blob/main/CHANGELOG.md` });
    else if (out.length && raw.startsWith('>') && line.trim()) out.at(-1).notes += line + '\n';
  }
  return out;
}

// 发行说明：去掉大标题和下载表格，下载入口由页面统一给。
export function parseReleases(list, name) {
  return list.filter((r) => !r.draft && !r.prerelease).map((r) => ({
    v: r.tag_name.replace(/^\D+/, ''),
    date: r.published_at.slice(0, 10),
    title: '',
    notes: (r.body || '').replace(/\r/g, '').split('\n')
      .filter((l) => !/^\s*\|/.test(l) && !/^SHA-256/.test(l) && !new RegExp(`^#\\s+${name}\\s`).test(l))
      .join('\n').replace(/^#{1,3}\s+(.+)$/gm, '**$1**').replace(/\n{3,}/g, '\n\n').trim(),
    url: r.html_url,
  }));
}

// 没有发行版的仓库：按提交里的版本号归组，同一版本的后续提交并进该版本。
export async function parseCommits(commits, repo, versionAt) {
  const groups = new Map();
  let current;
  for (const c of [...commits].reverse()) {
    const [subject, ...rest] = c.commit.message.split('\n');
    const m = subject.match(/^v?(\d+\.\d+\.\d+)\s+(.*)$/);
    const v = m ? m[1] : (await versionAt(c.sha)) || current;
    const body = rest.filter((l) => l.trim() && !/^Co-Authored-By:/i.test(l)).join('\n');
    if (!groups.has(v)) groups.set(v, { v, date: c.commit.author.date.slice(0, 10), title: m ? m[2] : subject, notes: body, url: c.html_url });
    else groups.get(v).notes += `\n\n**后续改进：${subject}**\n\n${body}`;
    current = v;
  }
  return [...groups.values()].reverse().map((g) => ({ ...g, notes: g.notes.trim() }));
}

export async function load(id) {
  const { repo, kind, name } = PRODUCTS[id];
  if (kind === 'changelog') return parseChangelog(await get(`https://raw.githubusercontent.com/${repo}/main/CHANGELOG.md`, 'text'), repo);
  if (kind === 'releases') return parseReleases(await get(`https://api.github.com/repos/${repo}/releases?per_page=100`), name);
  const commits = [];
  for (let page = 1; ; page++) {
    const part = await get(`https://api.github.com/repos/${repo}/commits?per_page=100&page=${page}`);
    commits.push(...part);
    if (part.length < 100) break;
  }
  return parseCommits(commits, repo, async (sha) => (await get(`https://raw.githubusercontent.com/${repo}/${sha}/package.json`)).version);
}
