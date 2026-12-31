<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { withBase } from 'vitepress'
import { demoHost } from './rain-host.js'
const { lesson } = defineProps({ lesson: { type:String, required:true } })
const goals = {
  player:'雨巷1-2-1', generate:'给三张参考图绑定正确的内容', cuts:'把分界调到 4 秒和 8 秒',
  revise:'给第 02 镜写一条修改意见', versions:'找到只重拍 02 的版本',
  mark:'采用 V1 的 01、V3 的 02 和 V2 的 03', tray:'排好三镜，预览后试着导出',
  spend:'调整提醒间隔', upgrade:'比较重生成和样片转正片'
}
const url = file => withBase('/spark-demo/' + file)
const frames = [['rain0','水洼'],['rain3','撑伞'],['rain2','离场']]
const open = ref(lesson === 'player'), inline = ['generate','spend'].includes(lesson)
const panel = ref(), frame = ref(), result = ref(), show = ref(false), loaded = ref(false)
const size = ref(0), seed = ref(0), preset = ref('move'), normal = ref(false)
const launch = ref({version: lesson === 'revise' ? 2 : 1})
const assigned = ref(['红伞','雨巷','女孩']), tag = ref('雨巷'), source = ref(''), submitted = ref(false)
const refs = [['rain3','女孩'],['alley','雨巷'],['canopy','红伞']]
const interval = ref(200), cost = ref(186), reminded = ref(false)
let stop, observer, timeout
const failed = ref(false)
const active = computed(() => open.value && (!inline || submitted.value))
const choice = computed(() => refs.every((r,i)=>assigned.value[i]===r[1]))
function pause() {
  frame.value?.contentDocument?.querySelectorAll('video').forEach(v=>v.pause())
}
function dispose() {
  pause()
  stop?.()
  clearTimeout(timeout)
}
function ready(doc) {
  clearTimeout(timeout)
  const film = doc.querySelector('video')
  const get = id => doc.getElementById(id)
  film.pause()
  if (launch.value.shot || ['versions','revise'].includes(lesson)) {
    const index = launch.value.shot || 2
    const b = get('numbers').children[launch.value.version === 3 ? 0 : index-1]
    if (b && !b.disabled) { b.click(); film.pause() }
  }
  if (lesson==='tray') get('library').click()
  if (lesson==='cuts') {
    film.currentTime = {move:3.75,add:8,remove:6}[preset.value]
    get('split').click()
    if (preset.value === 'add') get('cutNew').click()
  }
  doc.addEventListener('play', event => {
    if (event.target === doc.querySelector('video')) window.dispatchEvent(new CustomEvent('rain-play',{detail:lesson}))
  },true)
  loaded.value = true
  if (lesson !== 'player' || launch.value.shot) {
    nextTick(() => {
      const box = panel.value?.querySelector('.rain-stage')
      const bounds = box?.getBoundingClientRect()
      if (bounds && bounds.bottom > 0 && bounds.top < innerHeight &&
          (bounds.top < 75 || bounds.bottom > innerHeight - 12)) {
        box.scrollIntoView({block:'center',behavior:'instant'})
      }
    })
  }
}
async function mount(el) {
  if (el === frame.value) return
  dispose()
  frame.value = el
  if (!el) return
  await nextTick()
  if (frame.value !== el || !el.isConnected) return
  stop = demoHost(el, { lesson, start: launch.value.version, normal: normal.value, preset:preset.value,
    height: v=>size.value=v, ready, notify: feedback })
  timeout = setTimeout(()=>{ if(!loaded.value) failed.value = true },15000)
  el.src = url('player.html')
}
function start(opts = {}) {
  dispose()
  result.value = null
  begin('','',1)
  loaded.value = failed.value = false
  open.value = show.value = true
  launch.value = {version:lesson === 'revise' ? 2 : 1,...opts}
  seed.value++
}
function reset() {
  if (inline) {
    dispose()
    result.value = null
    submitted.value = loaded.value = false
    if(lesson==='generate') begin(sample(1),'new',1)
    cost.value = 186
    interval.value = 200
    reminded.value = false
    assigned.value = ['红伞','雨巷','女孩']
    tag.value = '雨巷'
  } else { source.value=''; start() }
}
function close() {
  begin('','',1)
  dispose()
  open.value = show.value = false
  result.value = null
}
function preview(event) {
  if (lesson !== 'player') return
  start({version: [1,3,2][event.detail-1], shot:event.detail})
  nextTick(()=>panel.value?.scrollIntoView({block:'center',behavior:'instant'}))
}
function playElsewhere(event) { if (event.detail !== lesson) pause() }
function lookup() {
  const n = /^(?:SD-)?RAIN0([123])$|^V([123])$/i.exec(source.value.trim())
  if (n) start({version:Number(n[1]||n[2]),shot:2})
  else result.value = { title:'没有匹配的版本',text:'试试 SD-RAIN03 或 V2' }
}
function charge() {
  const prior = cost.value
  cost.value += 20
  reminded.value = !!interval.value && Math.floor(cost.value/interval.value)>Math.floor(prior/interval.value)
}
const initial = ref(''), draft = ref(''), checked = ref(''), error = ref(''), sent = ref('')
const intent = ref(''), targetVersion = ref(1), focusShot = ref(0)
const original = computed(()=>intent.value==='final')
function sample(version) {
  const action = version===1?'女孩在长巷中撑开红伞，伞面从眼前掠过。':'女孩在长巷中抬手撑伞，伞沿停在眉毛上方。'
  const setting = '人物参考 @图片1，场景参考 @图片2，道具参考 @图片3。雨声持续，保持暖色灯光。'
  return setting + '\n' + (version===3?'镜头 02（4 秒）女孩停半秒再撑开红伞，伞沿保持在眼睛上方。':
    '镜头 01（0–4 秒）低机位拍水洼，雨滴打散灯光的倒影。\n镜头 02（4–8 秒）'+action+'\n镜头 03（8–12 秒）女孩举伞离开，镜头留在雨巷。')
}
function begin(text, kind, version) {
  focusShot.value = 0
  initial.value = draft.value = text
  intent.value = kind
  targetVersion.value = version
  checked.value = error.value = sent.value = ''
}
if(lesson==='generate') begin(sample(1),'new',1)
function feedback(v) {
  result.value = v
  begin('','',1)
  if (!v.message) return
  const version = Number(frame.value?.contentDocument?.getElementById('vLabel')?.textContent?.match(/\d+/)?.[0]) || launch.value.version
  if (/常规模式|这条样片生成一条/.test(v.text)) {
    begin(sample(version),v.text.includes('这条样片生成一条')?'final':'repeat',version)
    return
  }
  const note = v.text.match(/修改要求：([\s\S]*?)\n(?=我指定的|时长：|其余素材|素材由你|最终提示词)/)?.[1]
  const shot = Number(v.text.match(/来源：[^\n]*?镜头\s*0?(\d+)/)?.[1])
  if (note && shot>=1 && shot<=3) {
    const lines=sample(version).split('\n')
    const body=lines[version===3?1:shot].replace(/^镜头.*?）/,'')
    const action=shot===2?'女孩在巷中撑开红伞。':body
    begin(lines[0]+'\n镜头 1（4 秒）'+action+note,'retake',shot===2?3:version)
    focusShot.value = shot
    return
  }
  const notes=v.text.split('\n').filter(line=>/^(整段|整片|镜头).+?  |^(整段|整片)  /.test(line))
  begin([sample(version),...notes].join('\n'),'repeat',version)
}
function edit() { checked.value = error.value = '' }
function review() {
  error.value = ''
  if (intent.value==='new' && (!tag.value || !choice.value)) {
    error.value = !tag.value?'先选择项目标签。':'图片 1 是女孩，图片 2 是雨巷，图片 3 是红伞。请核对绑定。'
    return
  }
  if (!draft.value.trim()) { error.value='请填写提示词。'; return }
  const mentions = [...draft.value.normalize('NFKC').matchAll(/@(图片|视频|音频)\s*\d+|@\{[^}]*\}/g)].map(m=>m[0])
  const extra = mentions.find(m=>!['@图片1','@图片2','@图片3'].includes(m))
  if (extra) { error.value='找不到 '+extra+'，本练习只提供 @图片1、@图片2 和 @图片3。'; return }
  const missing = refs.findIndex((r,i)=>!mentions.includes('@图片'+(i+1)))
  if (missing!==-1) { error.value='练习需要三张图，请补上 @图片'+(missing+1)+'（'+refs[missing][1]+'）。'; return }
  checked.value = draft.value
}
function confirmDemo() {
  if (!intent.value || !checked.value || checked.value!==draft.value) return
  const version=targetVersion.value, text=checked.value
  if (lesson==='generate') submitted.value=true
  start({version,shot:focusShot.value})
  sent.value=text
  targetVersion.value=version
}
function customShot(n) {
  if (lesson === 'cover') window.dispatchEvent(new CustomEvent('rain-jump', { detail:n }))
}
onMounted(()=>{
  if (lesson==='cover') return
  observer = new IntersectionObserver(([entry])=>{
    if (entry.isIntersecting) show.value = true
    else pause()
  },{ threshold:0 })
  observer.observe(panel.value)
  window.addEventListener('rain-jump',preview)
  window.addEventListener('rain-play',playElsewhere)
})
onBeforeUnmount(()=>{
  observer?.disconnect()
  dispose()
  window.removeEventListener('rain-jump',preview)
  window.removeEventListener('rain-play',playElsewhere)
})
</script>

<template>
  <nav v-if="lesson==='cover'" class="rain-strip" aria-label="跳到播放器体验镜头">
    <button type="button" v-for="([pic,name],i) in frames" :key="pic" :aria-label="'体验播放器 · 镜头 0'+(i+1)+' '+name" @click.prevent="customShot(i+1)">
      <img :src="url(pic+'.jpg')" width="864" height="486" :alt="name">
      <span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2L14 8L4 14Z" fill="currentColor"/></svg>0{{i+1}}　{{name}}</span>
    </button>
  </nav>
  <section v-else ref="panel" :class="['rain-lab',{expanded:open || inline}]" :aria-label="goals[lesson]">
    <header>
      <div><span class="live-dot"></span><strong>{{goals[lesson]}}</strong></div>
      <button v-if="!open && !inline" class="run" type="button" :aria-expanded="open" @click="start()">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2L14 8L4 14Z" fill="currentColor"/></svg>动手试试
      </button>
      <div v-else>
        <button type="button" class="plain" aria-label="重置示例" @click="reset">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v5h5M3.7 7a7 7 0 1 1 .1 6"/></svg>重置
        </button>
        <button v-if="!inline && lesson!=='player'" type="button" class="plain" @click="close">收起</button>
      </div>
    </header>
    <template v-if="lesson==='generate' && !submitted">
      <div class="refrow">
        <label v-for="([img,label],i) in refs" :key="label">
          <img :src="url(img+'.jpg')" loading="lazy" :alt="label" width="864" height="486">
          <span>@图片{{i+1}}</span>
          <select v-model="assigned[i]" :aria-label="'绑定图片 '+ (i+1)" @change="edit">
            <option v-for="r in refs" :key="r[1]">{{r[1]}}</option>
          </select>
        </label>
      </div>
      <div class="setup">
        <select v-model="tag" @change="edit" aria-label="项目标签"><option value="">选择标签</option><option>雨巷</option></select>
        <span>2.5 样片 · 全能参考 · 480p · 16:9 · 12 秒</span>
      </div>
    </template>
    <template v-if="lesson==='spend'">
      <div class="setup">
        <b class="amount">¥{{cost}}<small>累计估算</small></b>
        <select v-model="interval" aria-label="提醒间隔" @change="reminded=false">
          <option :value="200">每 200 元提醒</option><option :value="500">每 500 元提醒</option><option :value="0">关闭提醒</option>
        </select>
        <button type="button" class="run" @click="charge">模拟增加 20 元</button>
      </div>
      <div v-if="cost>186" role="status" class="feedback">{{reminded?'累计费用达到 '+Math.floor(cost/interval)*interval+' 元，提醒一次。':interval?'尚未达到下一次提醒金额。':'已关闭提醒。'}}</div>
    </template>
    <template v-if="active">
      <div v-if="lesson==='cuts'" class="choices">
        <button v-for="(label,k) in {move:'移错位置',add:'漏了一刀',remove:'多切一刀'}" :key="k" :aria-pressed="preset===k" @click="preset=k;start()">{{label}}</button>
      </div>
      <div v-if="lesson==='upgrade'" class="choices">
        <button :aria-pressed="!normal" @click="normal=false;start()">样片</button>
        <button :aria-pressed="normal" @click="normal=true;start()">普通视频</button>
      </div>
      <form v-if="lesson==='versions'" class="setup" @submit.prevent="lookup">
        <input v-model="source" placeholder="搜索段落 ID，如 SD-RAIN03" aria-label="搜索段落 ID"><button class="run">查找</button>
      </form>
      <div class="rain-stage" :style="size?{height:size+'px'}:{}">
        <iframe v-if="show" :key="seed" :ref="mount" :title="'雨巷演示播放器 · '+goals[lesson]" allow="fullscreen; autoplay"></iframe>
        <div v-if="!loaded" class="wait">
          <img :src="url('rain0.jpg')" alt="雨巷中的水面倒影" width="864" height="486">
          <button v-if="failed" type="button" class="run" @click="start()">重新加载</button>
          <span v-else>正在准备示例…</span>
        </div>
      </div>
    </template>
    <div v-if="result" class="feedback" role="status">
      <strong>{{result.title}}</strong><div>{{result.text}}</div>
    </div>
    <div v-if="intent" class="promptbox">
      <div class="ptop">
        <strong>{{original?'原样片提示词':checked?'核对最终稿':intent==='retake'?'单镜修改稿 · 0'+focusShot:'本次提示词'}}</strong>
        <button v-if="!original && !checked" type="button" class="plain" @click="draft=initial;edit()">还原原稿</button>
      </div>
      <textarea v-if="!checked && !original" v-model="draft" :rows="targetVersion===3?4:7" aria-label="本次提示词" spellcheck="false" @input="edit"></textarea>
      <div v-else class="reviewed">{{checked || draft}}</div>
      <div v-if="original" class="hint">转正片会直接引用这条样片。想改提示词，请选「用此版提示词重生成」。</div>
      <div v-if="error" role="alert">再核对一下 · {{error}}</div>
      <div v-if="checked" class="hint">雨巷 · {{focusShot || targetVersion===3?4:12}} 秒 · @图片1 女孩 · @图片2 雨巷 · @图片3 红伞</div>
      <div class="pactions">
        <small>只演示提交过程，修改不会改变预置动画。</small>
        <button v-if="checked && !original" class="plain" type="button" @click="edit">返回编辑</button>
        <button v-if="!checked" class="run" type="button" @click="review">核对提示词</button>
        <button v-else class="run" type="button" @click="confirmDemo">确认模拟生成</button>
      </div>
    </div>
    <details v-if="sent" class="receipt"><summary>查看已确认的提示词 · 预置 V{{targetVersion}}</summary><div class="reviewed">{{sent}}</div></details>
    <footer v-if="open||inline">{{lesson==='spend'?'示例金额，不读取账号用量。':'《雨巷》原创动画示例 · 仅在本页体验，不会上传、扣费或写入文件。'}}</footer>
  </section>
</template>
<style scoped>
.rain-strip {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:24px 0 0;border-radius:12px;overflow:hidden}
.rain-strip button {position:relative;display:block;isolation:isolate;overflow:hidden;color:#fff!important;aspect-ratio:1.55;outline-offset:-4px}
.rain-strip button:after {content:"";position:absolute;inset:0;background:linear-gradient(0deg,#081324a6,transparent 55%);pointer-events:none}
.rain-strip span{position:absolute;left:14px;bottom:10px;font-size:13px;display:flex;align-items:center;gap:5px;font-weight:500;z-index:1;font-variant-numeric:tabular-nums}
.rain-strip button img,.rain-lab img{margin:0;width:100%;height:100%;object-fit:cover;border-radius:0;cursor:inherit;pointer-events:none}
.rain-strip img{transition:transform .35s}
.rain-strip button:hover img{transform:scale(1.05)}
.rain-strip svg,.rain-lab svg{width:15px;height:15px;flex:none}
.rain-lab{font-size:14px;line-height:1.55;margin:18px 0 23px;color:var(--vp-c-text-1);border-top:1px solid var(--hair);border-bottom:1px solid var(--hair);scroll-margin:95px;min-width:0}
.rain-lab header,.rain-lab header>div,.setup,.choices,.rain-lab button{display:flex;align-items:center;gap:8px}
.rain-lab header{justify-content:space-between;gap:8px;min-height:60px;padding:10px 0}
.rain-lab header>div:last-child,.rain-lab button{flex:none}
.rain-lab strong{font-weight:600}
.live-dot{display:block;width:7px;height:7px;flex:none;background:var(--vp-c-brand-1);border-radius:50%}
.rain-lab button{padding:7px 12px;font-size:13px;line-height:1.4;font-weight:550;border-radius:8px;gap:5px;transition:background .16s,color .16s;color:inherit}
.rain-lab button.run{color:white;background:var(--accent);white-space:nowrap}
.rain-lab button.run:hover{background:#1431cf}
.rain-lab button:disabled{opacity:.55;cursor:wait}
.rain-lab .plain{color:var(--mute);padding:6px 4px}
.rain-lab .plain:hover{color:var(--vp-c-brand-1)}
.rain-lab :is(a,button,input,select):focus-visible,.rain-strip button:focus-visible{outline:2px solid var(--vp-c-brand-1)}
.rain-lab footer{color:var(--mute);font-size:12px;padding:12px 0}
.rain-lab select,.rain-lab input{font:inherit;min-width:0;color:inherit;background:var(--soft);border-radius:8px;padding:6px 9px;border:1px solid transparent}
.rain-lab select{appearance:auto;cursor:pointer}
.refrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.refrow label{display:grid;min-width:0;grid-template-columns:auto 1fr;align-items:center;gap:7px;font-size:13px;color:var(--mute)}
.refrow label select{color:var(--vp-c-text-1);justify-self:end;min-width:68px}
.refrow label img{grid-column:1/-1;aspect-ratio:16/9;border-radius:8px}
.setup{gap:10px;flex-wrap:wrap;margin:4px 0 12px}
.refrow+.setup{margin:18px 0 0}
.setup span{font-size:13px;color:var(--mute)}
.setup input{flex:1}
.setup .run{margin-left:auto}
.amount{font:650 30px/1.2 var(--vp-font-family-base);margin-right:auto;font-variant-numeric:tabular-nums}
.amount small{font:400 12px var(--vp-font-family-base);padding-left:9px;color:var(--mute)}
.choices{gap:2px;border-radius:9px;background:var(--soft);padding:3px;width:max-content;max-width:100%;margin:0 0 14px}
.choices button{color:var(--mute)}
.choices button[aria-pressed=true]{background:var(--vp-c-bg);color:var(--vp-c-text-1);box-shadow:0 1px 4px #13234517}
.rain-stage{position:relative;width:100%;aspect-ratio:16/9;box-sizing:content-box;min-height:260px}
.rain-stage iframe,.wait{position:absolute;width:100%;height:100%;inset:0;border:none;display:block}
.wait{background:var(--vp-c-bg);border-radius:10px;overflow:hidden}
.wait img{position:absolute;inset:0}
.wait :is(span,button){position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:white;background:#101623b5;border-radius:10px;padding:8px 14px;white-space:nowrap}
.feedback{border-radius:10px;background:var(--soft);padding:12px 15px;margin:10px 0 0;white-space:pre-wrap;word-break:break-word;max-height:235px;overflow:auto;font-size:14px}
.feedback strong{display:block;margin-bottom:4px;color:var(--vp-c-brand-1)}
.feedback button{margin-top:10px}
.promptbox{margin-top:16px;border-top:1px solid var(--hair);padding-top:10px}
.ptop,.pactions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:34px}
.ptop{justify-content:space-between}
.promptbox textarea,.reviewed{box-sizing:border-box;width:100%;color:inherit;line-height:1.75;font-size:14px;font-family:inherit;padding:12px 14px;background:var(--soft);border-radius:9px;border:1px solid transparent;margin:4px 0 8px;white-space:pre-wrap;overflow-wrap:anywhere;display:block;resize:vertical}
.promptbox textarea:focus{border-color:var(--accent);outline:0}
.promptbox [role=alert]{color:var(--vp-c-danger-1);margin-bottom:8px}
.pactions small,.hint{color:var(--mute);font-size:12px;margin-right:auto}
.hint{margin:3px 0 8px}
.receipt{margin-top:9px;color:var(--mute)}
.receipt summary{font-size:13px;cursor:pointer}
@media(max-width:580px){
 .rain-strip{gap:2px;border-radius:8px}
 .rain-strip span{font-size:11px;bottom:4px;left:5px;gap:1px}
 .rain-strip button{aspect-ratio:1.12}
 .rain-strip svg{width:12px}
 .refrow label{grid-template-columns:1fr;gap:4px}
 .refrow label select{width:100%}
 .rain-lab header{font-size:13px}
 .rain-lab header>div{gap:4px}
 .rain-lab button{padding:7px 9px}
 .amount{flex-basis:100%}
 .setup span{order:3;flex-basis:100%}
}
@media(prefers-reduced-motion:reduce){.rain-strip img,.rain-lab button{transition:none}}
</style>
<style>
.vp-doc:has(.rain-lab) details:not(.custom-block){padding:14px 16px;border-radius:9px;background:var(--soft);font-size:15px;line-height:1.75;margin:18px 0}
.vp-doc:has(.rain-lab) details summary{cursor:pointer;font-weight:550;list-style:none;padding-right:23px;position:relative}
.vp-doc:has(.rain-lab) summary::-webkit-details-marker{display:none}
.vp-doc:has(.rain-lab) summary:after{content:"";position:absolute;top:.48em;right:4px;width:8px;height:8px;border:solid var(--mute);border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}
.vp-doc:has(.rain-lab) details[open] summary:after{top:.75em;transform:rotate(225deg)}
.vp-doc:has(.rain-lab) details p:last-child{margin-bottom:3px}
.vp-doc:has(.rain-lab) td code{overflow-wrap:anywhere}
@media (max-width:670px){
 .vp-doc:has(.rain-lab) h1{font-size:clamp(24px,6.8vw,32px);word-break:keep-all}
 .vp-doc:has(.rain-lab) h2{font-size:24px;margin-top:42px}
 .vp-doc:has(.rain-lab) table{display:block;max-width:100%;overflow:auto;font-size:14px}
 .vp-doc:has(.rain-lab) :is(th,td){min-width:6em;padding-right:12px}
 .vp-doc:has(.rain-lab) tr>td:last-child{min-width:9em}
}
</style>
