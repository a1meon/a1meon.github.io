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
      .filter((l) => !/^\s*\|/.test(l) && !/^SHA-256/.test(l) && !/^\*\*下载 .*\*\*$/.test(l) && !new RegExp(`^#\\s+${name}\\s`).test(l))
      .join('\n').replace(/^#{1,3}\s+(.+)$/gm, '**$1**').replace(/\n{3,}/g, '\n\n').trim(),
    url: r.html_url,
  }));
}

// 提交说明不适合直接给读者看的版本，在这里写更新日志的文字。
const WORDING = {
  'a1meon/sparkprogram-mcp': {
    '0.17.2': {
      title: '连播提前载入后面的片段，换片段时不再停顿',
      notes: [
        '- 播放当前片段时，提前载入后面两个片段并停在第一帧，到切点直接换上',
        '- 同一条视频里前后相连的镜头会一直播下去，不再停一下',
        '- 下一段还在加载时停止连播，会留在当前视频，不再突然跳过去',
      ].join('\n'),
    },
    '0.18.2': {
      title: '先确认参数再上传，已采用的镜头不再重新生成，新对话也能找回之前的片段',
      notes: [
        '- 上传素材和生成前，先在对话里列清参数和素材，确认一次后才上传、提交',
        '- 新的一段没有说明时，默认全能参考、16:9 和 Skill 建议的秒数，模型、分辨率等会先询问',
        '- 修改时可以勾选已采用的镜头不再生成，会影响站位、动作或情绪衔接时先补好并提醒',
        '- 提示词的镜头从 1 连续编号，确认清单标明原镜头号',
        '- 新对话里可以按片段名找回并播放之前的片段，播放器新增「其他片段」入口',
        '- 修复重新打开旧对话后，卡片停在「任务已提交」、看不了视频的问题',
        '- 「连播」改为「预览成片」，按分镜顺序播放，切点逐帧校准',
        '- 「修改意见」改为「修改」，备注就地弹出，去掉「不用」按钮',
      ].join('\n'),
    },
    '0.18.5': {
      title: '成片顺序独立保存，支持只修改一个镜头，下载图标只保存当前视频',
      notes: [
        '- 成片顺序单独保存，后续版本只生成部分镜头时，已采用的镜头不再丢失或乱序',
        '- 不同版本的镜头可以拖动混排，采用的整片可按切点拆成单个镜头排序，预览和导出都按这个顺序',
        '- 任意历史版本的单个镜头可以单独修改并生成，智能体先看实际画面和成片里的前后镜头，沿用原版素材和参数',
        '- 单镜面板可以替换、移除、添加素材，选择衔接参考帧，调整秒数',
        '- 新镜头默认只是候选，可以和旧版对比、连着前后镜头看，采用后顶替原位置，旧版随时能换回',
        '- 播放栏下载图标改为只保存当前视频，批量导出仍在选片夹',
        '- 修复 0.18.4 版本号显示成 0.18.3，以及更新后一直提示需要重启的问题',
      ].join('\n'),
    },
  },
};

// 没有发行版的仓库：按提交里的版本号归组，同一版本的后续提交并进该版本。
// 版本号往回改，说明前一个号没有发布，它的内容归到新号，不单独列出。
export async function parseCommits(commits, repo, versionAt) {
  const groups = new Map();
  let current;
  for (const c of [...commits].reverse()) {
    const [subject, ...rest] = c.commit.message.split('\n');
    const m = subject.match(/^v?(\d+\.\d+\.\d+)(?:\s+|：\s*)(.*)$/);
    const v = m ? m[1] : (await versionAt(c.sha)) || current;
    const body = rest.filter((l) => l.trim() && !/^Co-Authored-By:/i.test(l)).join('\n');
    if (current && !groups.has(v) && newer(current, v)) {
      const { title, notes } = groups.get(current);
      groups.delete(current);
      groups.set(v, { v, date: c.commit.author.date.slice(0, 10), title, notes, url: c.html_url });
    } else if (!groups.has(v)) groups.set(v, { v, date: c.commit.author.date.slice(0, 10), title: m ? m[2] : subject, notes: body, url: c.html_url });
    else if (!/^update readme/i.test(subject)) groups.get(v).notes += `\n\n**后续改进：${subject}**\n\n${body}`;
    current = v;
  }
  return [...groups.values()].reverse().map((g) => ({ ...g, notes: g.notes.trim(), ...WORDING[repo]?.[g.v] }));
}

// 列表里显示的一句话：标题取第一个分句，没有标题就从说明里找。
export function brief(x) {
  let t = x.title.replace(/（[^（）]*(?:\.md|\.py|\.html|第 ?\d|--|\d\.\d)[^（）]*）/g, '');
  if (!t) {
    const lines = x.notes.split('\n').map((l) => l.trim());
    const from = lines.findIndex((l) => /^\*\*新增\*\*$/.test(l));
    const heads = from < 0 ? [] : lines.slice(from + 1, lines.findIndex((l, i) => i > from && /^\*\*/.test(l)) >>> 0).map((l) => l.match(/^[-*] ([^：:]{2,12})[：:]/)?.[1]).filter(Boolean);
    t = heads.length ? heads.join('、') : (lines.map((l) => l.replace(/^[-*>\s]+|\*\*/g, '').trim()).find((l) => l.length > 8 && !/^下载 /.test(l)) || '');
    t = t.replace(/^轻图 [\d.]+ /, '');
  }
  t = t.split(/[；。]/)[0];
  const [a] = t.split('——');
  t = (a.length >= 4 ? a : t).replace(/`/g, '').trim();
  // 太长就只留前几个分句。
  if (t.length > 30) t = t.split(/(?<=，)/).reduce((s, p) => (s && (s + p).length > 30 ? s : s + p), '').replace(/，$/, '');
  return t;
}

// 标题里没有放进那句话的部分，展开后显示。
export function rest(x) {
  const full = x.title.replace(/。$/, ''), text = brief(x);
  return full === text ? '' : full.startsWith(text) ? full.slice(text.length).replace(/^[；。，：—\s]+/, '') : full;
}

export async function load(id) {
  const list = await fetchAll(id);
  // 轻图把「摸鱼玩具」改叫「解压工具」，旧的发行说明也按新名字显示。
  return id === 'qingtu' ? list.map((x) => ({ ...x, notes: x.notes.replace(/摸鱼玩具/g, '解压工具') })) : list;
}

async function fetchAll(id) {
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
