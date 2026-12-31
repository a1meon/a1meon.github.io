// The documentation host implements just the in-memory tools used by the embedded
// player. No credentials, server endpoints, real file pickers or paid operations.
export function demoHost(frame, { lesson, start, preset, normal, notify, height, ready }) {
  const target = frame.contentWindow
  const name = '雨巷1-2-1'
  const takes = [1, 2, 3].map(version => ({
    version, taskId: String(version), paragraphId: 'SD-RAIN0' + version,
    source: 'session', segmentName: name, resolution: normal ? '720p' : '480p',
    model: normal ? 'Seedance 2.5' : 'Seedance 2.5 样片', isDraft: !normal,
    ...(version === 3
      ? { origin: { taskId: '2', shot: 2 }, slots: [2], ends: [4], numbers: [2], shotCount: 1 }
      : { slots: [1, 2, 3], ends: [4, 8, 12], shotCount: 3 })
  }))
  const take = id => takes.find(t => t.taskId === String(id))
  const mark = (v, shot, decision = 'keep', note = '') => {
    const { taskId, paragraphId, source, ends } = take(v)
    const n = shot === 'whole' ? 1 : shot
    return { taskId, paragraphId, source, shot, decision, note, start: ends[n - 2] || 0, end: ends[n - 1] }
  }
  let items = lesson === 'tray' ? [mark(1, 1), mark(3, 'whole'), mark(2, 3), mark(1, 2, 'maybe', '留雨声')] : []
  let film, revision = 1, stopped = false, timer
  const edits = new Map()
  const cuts = new Map(takes.map(t => {
    let times = [0, ...t.ends.slice(0, -1)]
    if (lesson === 'cuts' && t.version === 1) {
      times = { move: [0, 3.75, 8], add: [0, 4], remove: [0, 4, 6, 8] }[preset]
    }
    return [t.taskId, { taskId: t.taskId, shotStarts: times, manual: true, duration: t.ends.at(-1),
      estimates: [], plannedCount: t.shotCount, reduced: times.length < t.shotCount }]
  }))
  const payload = t => ({
    structuredContent: { ...t, id: t.taskId, display: 'inline', state: 'playable', done: true,
      shotStarts: [0, ...t.ends.slice(0, -1)] },
    _meta: { 'sparkprogram/video': new URL('rain-v' + t.version + '.mp4', frame.src).href }
  })
  const order = act => {
    const result = target.arrangeFilm(film, items, takes, act)
    film = { cells: result.cells, out: result.out }
    return result
  }
  const token = () => String(revision).padStart(64, '0')
  const packet = structuredContent => ({ structuredContent })
  function listing(id) {
    order()
    return { film, items, takes, board: [1, 2, 3], revision: token(), timelineKey: id.padStart(64, '0'),
      timeline: cuts.get(id), opinions: [], opinionRevision: token(), ...edits.get(id) }
  }
  function preview(selection) {
    const clips = target.filmMarks(order(), items, selection)
    const files = new Set()
    const lines = clips.map(entry => {
      const t = take(entry.taskId)
      files.add(t.segmentName + '-' + t.version + '-整段.mp4')
      const clip = target.clipLabel({ ...t, shot: t.origin ? 1 : entry.shot })
      return [clip, entry.start.toFixed(3) + '–' + entry.end.toFixed(3) + 's',
        entry.replaced ? '已换下' : entry.decision === 'keep' ? '采用' : '备选', entry.note].filter(Boolean).join(' · ')
    })
    notify({ title: '导出预览 · ' + files.size + ' 份原片', text: [take(1).segmentName + '/', ...[...files].sort(),
      '选片索引.csv', '选片索引.json', '', ...lines].join('\n') })
  }
  function tool(key, a) {
    const id = a.taskId, t = take(id)
    switch (key) {
      case 'spark_cut_list': return packet(listing(id))
      case 'spark_cut_play': return payload(t)
      case 'spark_cut_name':
        for (const v of takes) v.segmentName = a.segmentName
        return packet({ saved: true })
      case 'spark_cut_timeline': {
        const time = a.timeline
        cuts.set(time.taskId, time)
        const v = take(time.taskId)
        v.ends = [...time.shotStarts.slice(1), time.duration]
        if (lesson === 'cuts') {
          const values = time.shotStarts.slice(1)
          const done = v.version === 1 && values.length === 2 && values.every((s, i) => Math.abs(s - (i+1)*4) <= 1/24)
          notify({ title: done ? '切点正确' : '当前切点', text: values.map(s => s.toFixed(3) + ' 秒').join(' · ') || '整段' })
        }
        return packet({ saved: true })
      }
      case 'spark_cut_opinions':
        edits.set(id, { ...edits.get(id), opinions: a.opinions, reuse: a.reuse, opinionRevision: String(++revision).padStart(64, '0') })
        return packet({ opinionRevision: edits.get(id).opinionRevision })
      case 'spark_cut_edit':
      case 'spark_cut_film': {
        if (key === 'spark_cut_edit') items = a.items
        const { clips } = order(a.act)
        revision++
        if (lesson === 'mark' || lesson === 'tray') notify({ title: '当前成片',
          text: clips.map(v => 'V' + v.taskId + ' · ' + (take(v.taskId).origin ? '02' : v.shot === 'whole' ? '整段' : String(v.shot).padStart(2, '0'))).join('   →   ') || '未选择镜头' })
        return packet({ items, film, revision: token() })
      }
      case 'spark_cut_shot': return packet({ taskId: id, shot: a.shot,
        references: ['女孩','雨巷','红伞'].map((n,i) => ({ label: '图片'+(i+1), name: n+'.jpg', used: true, kind:'图片' })),
        settings: { range: { min: 4, max: 15 }, seconds: 4, originalSeconds: 4 } })
      case 'spark_cut_pick':
        return packet({ done: true, message: '已使用内置红伞图', file: { kind: '图片', name: '红伞.jpg', path: 'demo/umbrella.jpg', type: 'jpg' } })
      case 'spark_cut_variants': return packet({ ...t, tag: { primary: '雨巷' }, ratio: '16:9',
        duration: t.ends.at(-1), baseModel: 'Seedance 2.5', mediaCount: 3,
        models: [{ label: 'Seedance 2.5', resolution: ['480p','720p','1080p'] },
          { label: 'Seedance 2.0', resolution: ['480p','720p'] }], finals: normal ? [] : ['1080p','4k'] })
      case 'spark_cut_export':
        preview(a.selection)
        return packet({ done: true, message: '已在播放器下方预览清单，未写入文件' })
      case 'spark_cut_save':
        notify({ title: '保存预览', text: t.segmentName + '_V' + t.version + '.mp4 · 完整 ' + t.ends.at(-1) + ' 秒（示例不会下载）' })
        return packet({ done: true, message: '仅供演示' })
      default: return { isError: true }
    }
  }
  function send(data) {
    if (!stopped) target.postMessage({ jsonrpc: '2.0', ...data }, location.origin)
  }
  function receive(event) {
    if (event.source !== target || event.origin !== location.origin || event.data?.jsonrpc !== '2.0') return
    const { method, id, params } = event.data
    if (method === 'ui/initialize') send({ id, result: { protocolVersion: '2026-01-26', hostCapabilities: { serverTools: {} }, hostContext: { displayMode: 'inline' } } })
    if (method === 'ui/notifications/initialized') {
      send({ method: 'ui/notifications/tool-result', params: payload(take(start)) })
      const deadline = Date.now() + 15000
      function connected() {
        if (stopped || Date.now() >= deadline) return
        const doc = frame.contentDocument
        if (doc.querySelector('video')?.readyState >= 2) {
          if (doc.getElementById('numbers').children.length && !doc.getElementById('version').hidden) {
            ready(doc)
            return
          }
        }
        timer = setTimeout(connected, 50)
      }
      connected()
    }
    if (method === 'ui/notifications/size-changed' && params.height > 150) height(Math.min(1450, params.height))
    if (method === 'ui/message') {
      const text = params.content[0].text
      notify({ title: '示例对话 · 仅在本页预览', text, message: true })
      send({ id, result: { isError: false } })
    }
    if (method === 'tools/call') {
      try { send({ id, result: tool(params.name, params.arguments) }) }
      catch { send({ id, result: { isError: true } }); notify({ title: '这项操作暂时不可用', text: '重置示例后再试。' }) }
    }
  }
  window.addEventListener('message', receive)
  return () => { stopped = true; clearTimeout(timer); window.removeEventListener('message', receive) }
}
