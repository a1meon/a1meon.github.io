import { load } from '../../lib/sources.mjs';

// 打开页面时直接读 GitHub，十分钟内不重复请求。读取失败时页面仍显示已发布的内容。
const pending = {};
export function live(id) {
  const key = `log-${id}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(key));
    if (hit && Date.now() - hit.at < 600000) return Promise.resolve(hit.list);
  } catch {}
  return (pending[id] ??= load(id).then((list) => {
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list })); } catch {}
    return list;
  }).finally(() => delete pending[id]));
}
