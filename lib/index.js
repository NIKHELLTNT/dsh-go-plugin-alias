// 插件管家（local-alias）
//
// 一个面板里做三件事：
//   1. 看名字 —— 中文名集中显示（App 插件页那行名字由插件包决定，外部改不了）
//   2. 开关插件 —— 每个插件一个真开关，提交后走引擎 pluginManager 接口
//   3. 改名 / 去详情 —— 每行两个按钮
//
// 数据位置：$DSH_HOME/cache/local-alias/aliases.json，不联网、不改任何插件包文件。
import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import { join } from 'node:path'
import { homedir } from 'node:os'

export const name = 'dsh-go-plugin-alias'

const HOME = process.env.DSH_HOME || join(homedir(), '.dsh')
const DIR = join(HOME, 'cache', 'local-alias')
const STORE = join(DIR, 'aliases.json')

const KNOWN = [
  // —— 第三方插件 ——
  { pkg: 'dsh-go-token-usage', short: 'dsh-go-token-usage', name: 'Token 用量', hint: '状态条和用量面板' },
  { pkg: '@elvisw/dsh-magic-context', short: 'dsh-magic-context', name: '魔法上下文', hint: '上下文记忆与面板' },
  { pkg: 'dsh-go-api-balance', short: 'dsh-go-api-balance', name: 'API 余额', hint: '余额与额度面板' },
  { pkg: 'dsh-compact-manager', short: 'dsh-compact-manager', name: '压缩管理', hint: '压缩上下文面板' },
  { pkg: 'dsh-go-cost-banner', short: 'dsh-go-cost-banner', name: '费用提示', hint: '输入框上方费用' },
  { pkg: 'dsh-context', short: 'dsh-context', name: '上下文洞察', hint: '仅网页端仪表盘' },
  { pkg: '@liustack/modlens', short: 'modlens', name: '识图', hint: '读取图片内容' },
  { pkg: '@liustack/modsearch', short: 'modsearch', name: '联网搜索', hint: '读网页 / 搜 X' },
  { pkg: 'dsh-ops', short: 'dsh-ops', name: '系统工具', hint: '原生文件工具' },
  { pkg: 'dsh-plugin-save-token', short: 'save-token', name: 'Token 节省', hint: '工具输出瘦身' },
  { pkg: '@ccch1mneyyy/dsh-media', short: 'dsh-media', name: '媒体与生图', hint: '图片 / 视频生成' },
  { pkg: 'dsh-go-imagegen', short: 'dsh-go-imagegen', name: '画师', hint: '图片生成' },
  { pkg: 'dsh-go-workbuddy', short: 'dsh-go-workbuddy', name: '工作伙伴', hint: 'WorkBuddy 模型与积分' },
  { pkg: 'dsh-connect-workbuddy', short: 'dsh-connect-workbuddy', name: '工作伙伴连接', hint: 'WorkBuddy 上游连接' },
  { pkg: 'dsh-model-dial', short: 'dsh-model-dial', name: '模型调节', hint: '上下文窗口与思考强度' },
  { pkg: 'dsh-awesome-hud', short: 'dsh-awesome-hud', name: '悬浮面板', hint: '侧边 HUD 信息面板' },
  { pkg: 'dsh-context-window', short: 'dsh-context-window', name: '会话上下文窗口', hint: '按对话设置上下文大小' },
  { pkg: 'dsh-context-compressor', short: 'dsh-context-compressor', name: '上下文压缩器', hint: '自动压缩长对话' },
  { pkg: 'dsh-context-compression-improved', short: 'dsh-context-compression-improved', name: '上下文压缩增强', hint: '可配置的压缩策略' },
  { pkg: 'dsh-plugin-chat-mode', short: 'dsh-plugin-chat-mode', name: '轻量对话', hint: '零工具超省 token 模式' },
  { pkg: 'dsh-island-go', short: 'dsh-island-go', name: '灵动岛', hint: '用量与费用面板' },
  { pkg: 'dsh-bottom-cost', short: 'dsh-bottom-cost', name: '底部费用', hint: '本对话费用胶囊' },
  { pkg: 'dsh-ledger-compact', short: 'dsh-ledger-compact', name: '台账压缩', hint: '按序号回溯的压缩' },
  { pkg: 'local-alias', short: 'local-alias', name: '简单插件管理', hint: '这个面板本身' },
  // —— 官方内置 ——
  { pkg: '@deepseek-ai/dsh-base', short: 'dsh-base', name: '基础功能', hint: '引擎核心能力' },
  { pkg: '@deepseek-ai/dsh-web-app', short: 'dsh-web-app', name: '网页界面', hint: 'Harness 网页前端' },
  { pkg: '@deepseek-ai/dsh-experimental-cot-translation-bundle', short: 'cot-translation', name: '思考翻译', hint: '把思考过程译成中文' },
  { pkg: '@deepseek-ai/dsh-personalized-recommendations', short: 'personalized-recommendations', name: '个性化推荐', hint: '推荐卡片' },
  { pkg: '@deepseek-ai/dsh-experimental-agent-team-profile', short: 'agent-team', name: '智能体团队', hint: '多队友分工协作' },
  { pkg: '@deepseek-ai/dsh-experimental-inspector-profile', short: 'inspector', name: '开发者工具', hint: '会话日志与统计' },
  { pkg: '@deepseek-ai/dsh-experimental-voice-input-bundle', short: 'voice-input', name: '语音输入', hint: '本地转写录音' },
  { pkg: '@deepseek-ai/dsh-experimental-auto-review', short: 'auto-review', name: '自动授权审查', hint: '工具调用前审查' },
  { pkg: '@deepseek-ai/dsh-experimental-badge-skill-bundle', short: 'badge-skill', name: 'DSH 徽章', hint: '给产出加 powered by dsh' },
  { pkg: '@deepseek-ai/dsh-experimental-ralph-bundle', short: 'ralph', name: 'Ralph 循环', hint: '多轮自主达成目标' },
  { pkg: '@deepseek-ai/dsh-experimental-session-titles-bundle', short: 'session-titles', name: '会话标题跟随', hint: '按内容自动更新标题' },
  { pkg: '@deepseek-ai/dsh-experimental-terminal-bundle', short: 'terminal', name: '持久终端', hint: '后台常驻终端' },
  { pkg: '@deepseek-ai/dsh-experimental-liveshare', short: 'liveshare', name: '会话共享', hint: '把会话分享给同事' },
  { pkg: '@deepseek-ai/dsh-experimental-session-search', short: 'session-search', name: '会话搜索', hint: '搜索历史会话' },
  { pkg: '@deepseek-ai/dsh-experimental-tool-worktree', short: 'worktree', name: 'Git 工作树', hint: '新分支独立工作区' },
  { pkg: '@deepseek-ai/dsh-experimental-plugin-market-bundle', short: 'plugin-market', name: '插件市场', hint: '浏览安装插件' },
  { pkg: '@deepseek-ai/dsh-experimental-forge-bundle', short: 'forge', name: '变更请求', hint: 'GitHub PR 与工作树' },
]

// 绑定字段名：包名里的非字母数字换成下划线
function fieldOf(pkg) {
  return 'sw_' + pkg.replace(/[^A-Za-z0-9]/g, '_')
}

// profile 条目的 id 通常就是包名去掉作用域
function shortOf(pkg) {
  const bare = pkg.includes('/') ? pkg.split('/').pop() : pkg
  return bare.replace(/[^a-z0-9-]/gi, '-').toLowerCase()
}

async function load() {
  try {
    const obj = JSON.parse(await readFile(STORE, 'utf8'))
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {}
  } catch {
    return {}
  }
}

async function save(obj) {
  await mkdir(DIR, { recursive: true })
  await writeFile(STORE, JSON.stringify(obj, null, 2), 'utf8')
}

function buildRows(aliases, extra = []) {
  // KNOWN 提供中文名和用途；extra 是 profile 里实际安装的所有包名，
  // 两者合并，KNOWN 里没有的用包名兜底。
  // KNOWN 只是「翻译表」，用来给包名配中文名；
  // 真正有哪些插件以 profile 的已安装清单 extra 为准，没装的不要列出来。
  const known = new Map(KNOWN.map((k) => [k.pkg, k]))
  const pkgs = []
  for (const p of extra) {
    if (typeof p === 'string' && !pkgs.includes(p)) pkgs.push(p)
  }
  return pkgs.map((pkg) => {
    const item = known.get(pkg) ?? { pkg, name: pkg, hint: '' }
    const custom = String(aliases[pkg] ?? '').trim()
    return {
      pkg,
      short: shortOf(pkg),
      base: item.name,
      custom,
      shown: custom !== '' ? custom : item.name,
      hint: item.hint ?? '',
    }
  })
}

function pkgOf(event) {
  if (!event || typeof event !== 'object') return ''
  const cands = [
    event.value?.pkg,        // 真机表单：{ pkg, values }
    event.value?.args, event.args, event.action?.args,
    event.value?.value?.args, event.value, event.action, event,
  ]
  for (const c of cands) {
    if (c && typeof c === 'object' && typeof c.pkg === 'string' && c.pkg !== '') return c.pkg
  }
  for (const v of [event.value, event.args]) {
    if (typeof v === 'string' && v !== '') return v
  }
  return ''
}

// 从表单提交的值里取某个绑定字段（多种形态兼容）
// 收集提交上来的所有字段名
// 真机把字段名连前缀一起传过来（如 data.sw_xxx_name），统一剥掉 data. 再比较
function stripPrefix(key) {
  return String(key).replace(/^data\./, '')
}

function collectKeys(event) {
  const out = []
  for (const p of [event?.value?.values, event?.values, event?.data, event?.form, event?.value]) {
    if (p && typeof p === 'object' && !Array.isArray(p)) {
      for (const k of Object.keys(p)) {
        const k2 = stripPrefix(k)
        if (!out.includes(k2)) out.push(k2)
      }
    }
  }
  return out
}

// 字段名 ↔ 包名的双向映射（与 fieldOf 一致）
function fieldFromPkg(pkg) {
  return 'sw_' + pkg.replace(/[^A-Za-z0-9]/g, '_')
}

function pkgFromField(field) {
  // 反查：用 fieldOf 对每个插件算一遍，命中即返回
  for (const k of KNOWN) {
    if (fieldFromPkg(k.pkg) === field) return k.pkg
  }
  return ''
}

function valueOfForm(event, field) {
  const pools = [event?.value?.values, event?.values, event?.data, event?.form, event?.value, event]
  const variants = [field, 'data.' + field]
  for (const p of pools) {
    if (!p || typeof p !== 'object') continue
    for (const v of variants) {
      if (v in p) return p[v]
    }
    // 再兜底：遍历所有键，剥掉前缀后比对
    for (const k of Object.keys(p)) {
      if (stripPrefix(k) === field) return p[k]
    }
  }
  return undefined
}

// 读运行时插件的真实启用状态。
// 注意：listBundles 的 enabled 表示「是否被 profile 清单选中」，第三方插件常为 false，
// 不能用来判断运行状态；listPlugins 的 enabled 才是运行时真实状态。
// 从 profile 的 package.json 读「所有已安装插件」，不管当前开没开。
// 关掉的插件会从 listPlugins 里消失，只有这里还能看到。
// 自己记一份「曾经见过 / 关过的插件」，作为引擎清单之外的底册。
// 引擎关闭插件时会把它从 profile 的 bundles 里移走，导致面板再也找不到它；
// 有了底册，关掉的插件仍然列出，可以随时再启用。
const KNOWN_STORE = join(DIR, 'known.json')

async function loadKnown() {
  try {
    const arr = JSON.parse(await readFile(KNOWN_STORE, 'utf8'))
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

async function saveKnown(list) {
  try {
    await mkdir(DIR, { recursive: true })
    // 保序去重：新插件追加到末尾，已有插件顺序不动。
    // （早先这里 sort() 过，一关一开顺序就全乱了。）
    const seen = []
    for (const x of list) if (typeof x === 'string' && !seen.includes(x)) seen.push(x)
    await writeFile(KNOWN_STORE, JSON.stringify(seen, null, 2), 'utf8')
  } catch {
    /* 写失败不影响主流程 */
  }
}

// 插件顺序以底册为准，而不是引擎清单。
// 引擎关闭插件时会把它从 profile 的 bundles 里移走；如果按引擎清单排，
// 被关掉的插件会掉到列表末尾，一开一关位置就乱。底册顺序一旦定下就不再变。
async function installedBundles() {
  const known = await loadKnown()
  const engine = []
  try {
    const profileDir = join(HOME, 'profiles', 'web')
    const pkg = JSON.parse(await readFile(join(profileDir, 'package.json'), 'utf8'))
    const list = pkg?.dsh?.profile?.bundles
    if (Array.isArray(list)) for (const x of list) if (typeof x === 'string') engine.push(x)
  } catch {
    /* 读不到 profile 就只用底册 */
  }
  const out = []
  // ① 先按底册原顺序排（位置固定）
  for (const x of known) if (!isOfficial(x)) out.push(x)
  // ② 首次出现的新插件（引擎清单里有、底册还没有）追加到末尾
  for (const x of engine) if (!isOfficial(x) && !out.includes(x)) out.push(x)
  // ③ 剔除已经卸载的：包目录不在了就说明删掉了，不该再留在列表里。
  //    关掉的插件目录还在，所以仍然保留——这样「关了还能再开」和「删了就不显示」两不误。
  const alive = []
  for (const pkg of out) {
    if (await pkgInstalled(pkg)) alive.push(pkg)
  }
  // 只在内容真的变化时才写盘：定时轮询每 10 秒调一次本函数，
  // 每次都写会白白磨损存储、也可能和别的写入打架。
  if (JSON.stringify(alive) !== JSON.stringify(known)) await saveKnown(alive)
  // ④ 顺手清掉已卸载插件的别名，免得别名表越攒越多「幽灵」记录
  try {
    const aliases = await load()
    let dirty = false
    for (const key of Object.keys(aliases)) {
      if (!alive.includes(key)) {
        delete aliases[key]
        dirty = true
      }
    }
    if (dirty) await save(aliases)
  } catch {
    /* 清理失败不影响主流程 */
  }
  return alive
}

// 插件是否还「装」在 profile 里。
// 只看 node_modules 不够：App 卸载后会留下包目录残留，导致卸载了还显示。
// 真正的依据是 profile 的 package.json：
//   · dependencies 里有它  → 装着（可能被关掉，bundles 里才没有）
//   · dependencies 里没有  → 已经卸载，不管目录还在不在
async function pkgInstalled(pkg) {
  try {
    const prof = JSON.parse(await readFile(join(HOME, 'profiles', 'web', 'package.json'), 'utf8'))
    const deps = prof?.dependencies
    if (deps && typeof deps === 'object') return Object.prototype.hasOwnProperty.call(deps, pkg)
  } catch {
    /* 读不到 profile 才退回看目录 */
  }
  try {
    await access(join(HOME, 'profiles', 'web', 'node_modules', pkg, 'package.json'))
    return true
  } catch {
    return false
  }
}

async function readEnabled(manager) {
  const state = new Map()
  if (!manager) return state
  const take = (list, keys) => {
    for (const b of Array.isArray(list) ? list : []) {
      if (!b || typeof b !== 'object') continue
      const on = b.enabled !== false
      for (const k of keys) {
        const v = b[k]
        if (typeof v === 'string' && v !== '') state.set(v, on)
      }
    }
  }
  // 优先 listPlugins：运行时真实状态
  if (typeof manager.listPlugins === 'function') {
    try {
      take(await manager.listPlugins(), ['moduleName', 'entryId', 'name'])
    } catch {
      /* 落到 listBundles */
    }
  }
  if (state.size === 0 && typeof manager.listBundles === 'function') {
    try {
      take(await manager.listBundles(), ['name', 'bundle', 'target'])
    } catch {
      /* 读不到就空着 */
    }
  }
  return state
}

// 关掉就出事的插件：整包停用会把引擎里等它的服务卡住，
// 表现是「发不出对话」或「App 起不来」，只能重启引擎恢复。
// 这类插件不给「停用」按钮，只显示说明。
const GUARDED = {
  'billion-context':
    '关掉会把压缩闸门一起移除，导致对话发不出去，必须重启引擎才能恢复',
  'dsh-llm-deepseek': '关掉后模型不可用',
  'dsh-agent': '关掉后智能体无法工作',
}

// 返回不许关的原因；空字符串表示可以正常开关。
function guardReason(pkg, short) {
  for (const k of [pkg, short]) {
    if (k && GUARDED[k]) return GUARDED[k]
  }
  return ''
}

// 插件在运行时状态表里按包名 / 模块名 / 条目 id 出现，三种都查一遍
// 官方内置插件由引擎自带，本面板不显示也不控制
function isOfficial(pkg) {
  return String(pkg).startsWith('@deepseek-ai/')
}

function isOn(enabled, pkg, shortId) {
  for (const k of [pkg, shortId]) {
    if (k && enabled.has(k)) return enabled.get(k) !== false
  }
  // 查不到状态时：
  //   · DSH 官方内置插件（@deepseek-ai/*）本来就不出现在 profile 清单里，
  //     说它们「停用」是错的，按启用显示并标记为不可控；
  //   · 第三方插件查不到，多半是被关掉了，按停用显示，给「启用」按钮。
  if (String(pkg).startsWith('@deepseek-ai/')) return true
  return false
}


export function apply(ctx) {
  ctx.inject(['commands'], (ctx) => {
    ctx.commands.register({
      name: 'alias',
      description: '给插件起中文名 / 查看别名表',
      input: { hint: '<包名> <中文名> | <包名> 恢复默认 | list' },
      handler: async ({ rawInput }) => {
        const line = String(rawInput ?? '').trim()
        const all = buildRows(await load(), await installedBundles())
        if (line === '' || line === 'list') {
          const lines = all.map((r) => (r.custom !== '' ? r.shown + '（' + r.base + '）' : r.shown) + '  ←  ' + r.pkg)
          return { kind: 'success', text: '插件别名（' + all.length + ' 个）：\n' + lines.join('\n') }
        }
        const parts = line.split(/\s+/)
        const pkg = parts[0]
        const rest = parts.slice(1).join(' ').trim()
        if (!all.some((r) => r.pkg === pkg)) {
          return { kind: 'error', text: '不认识的插件：' + pkg + '。发送 /alias list 看全部包名。' }
        }
        const aliases = await load()
        // 只写包名、后面什么都不带 → 恢复默认名字
        if (rest === '' || rest === '-' || rest === 'reset') {
          const had = String(aliases[pkg] ?? '').trim()
          if (had === '') {
            const row = all.find((r) => r.pkg === pkg)
            return { kind: 'success', text: pkg + ' 没有改过名，就是默认名「' + (row?.base ?? pkg) + '」' }
          }
          delete aliases[pkg]
          await save(aliases)
          const row = all.find((r) => r.pkg === pkg)
          return { kind: 'success', text: '已恢复默认名：' + pkg + ' → ' + (row?.base ?? pkg) }
        }
        if ([...rest].length > 24) return { kind: 'error', text: '名字太长，最多 24 个字。' }
        aliases[pkg] = rest
        await save(aliases)
        return { kind: 'success', text: '已改名：' + pkg + ' → ' + rest }
      },
    })
  })

  ctx.inject(['dshGo'], (ctx) => {
    const cn = (locale) => !String(locale || '').startsWith('en')
    const manager = () => {
      try {
        return ctx.get('pluginManager')
      } catch {
        return undefined
      }
    }

    // 由面板的数据源赋值：下一次轮询立即强制推送（不因「内容没变」被跳过）
    let forceNext = () => {}

    // 主动通知界面重画。比等下一次轮询快得多：
    // dshGo.refresh(id) 会让 App 立刻重新拉一次 view()。
    function nudgeRefresh() {
      try {
        if (typeof ctx.dshGo.refresh === 'function') ctx.dshGo.refresh('aliases')
      } catch {
        /* 老 App 不支持 */
      }
      // 兜底：立刻强制推一次数据，界面就算不理会 refresh 也会收到新值
      try { forceNext() } catch { /* 面板没打开时忽略 */ }
    }

    ctx.dshGo.panel('aliases', {
      view: async (scope, caps) => {
        const zh = cn(caps.locale)
        const all = buildRows(await load(), await installedBundles())
        const enabled = await readEnabled(manager())
        const canToggle = true
        const stateKnown = enabled.size > 0
        const renamed = all.filter((r) => r.custom !== '').length
        const off = all.filter((r) => !isOn(enabled, r.pkg, r.short)).length

        // 顶部只留一行统计，不再用 callout 占一大块
        const children = [
          {
            type: 'row',
            children: [
              {
                type: 'text',
                text: zh
                  ? all.length + ' 个 · 启用 ' + (all.length - off) + ' · 改名 ' + renamed
                  : all.length + ' · ' + (all.length - off) + ' on · ' + renamed + ' renamed',
                tone: 'muted',
              },
              { type: 'actions', items: [{ label: zh ? '刷新' : 'Refresh', action: 'refreshNow', icon: 'refresh', style: 'plain' }] },
            ],
          },
        ]

        // C 版布局：每个插件一个折叠块，收起时只占一行。
        //   收起：● 已启用  网页界面    ⌄
        //   展开：包名 / 名字输入框 / 保存名字 / 启用停用
        // 状态直接写在 label 里。
        const openPkg = String(scope?.open ?? '')
        for (const r of all) {
          const on = isOn(enabled, r.pkg, r.short)
          const label = r.custom !== '' ? r.shown + '（' + r.base + '）' : r.shown
          const official = isOfficial(r.pkg)
          const guard = guardReason(r.pkg, r.short)
          // 官方内置插件标成「内置」，不显示启用/停用（它们的开关由引擎管）
          const stateMark = official
            ? (zh ? '◆ 内置' : '◆ built-in')
            : guard
              ? (zh ? '⚠ 受保护' : '⚠ guarded')
              : on
              ? (zh ? '● 已启用' : '● on')
              : (zh ? '○ 已停用' : '○ off')
          // 用 tinted 卡片 + 淡色背景表达状态：绿=启用，红=停用。
          // 协议禁止 border/边框颜色（都在 reservedStyleKeys 里），
          // 所以用整块背景色代替「一圈边框」，效果上同样是整块着色。
          children.push({
            type: 'stack',
            v: 2,
            style: {
              card: 'tinted',
              background: on ? 'green' : 'red',
              padding: 'S',
            },
            children: [{
            type: 'collapsible',
            label: stateMark + '  ' + label,
            expanded: openPkg === r.pkg,
            children: [
              { type: 'text', text: r.pkg, tone: 'muted' },
              {
                type: 'form',
                submit: { id: 'saveName', args: { pkg: r.pkg } },
                submitLabel: zh ? '保存名字' : 'Save name',
                children: [
                  {
                    type: 'textField',
                    label: zh ? '新名字（留空恢复默认）' : 'New name (empty = default)',
                    bind: 'data.' + fieldOf(r.pkg) + '_name',
                    placeholder: r.base,
                    maxLength: 24,
                  },
                ],
              },
              // 官方内置 / 危险插件不给开关按钮
              ...(official
                ? [{
                    type: 'text',
                    text: zh ? '官方内置，开关请在 App 插件页操作' : 'Built-in; toggle it in the app plugin page',
                    tone: 'muted',
                  }]
                : guard
                  ? [{
                      type: 'callout',
                      tone: 'warn',
                      text: (zh ? '不建议停用：' : 'Not safe to disable: ') + guard,
                    }]
                  : [
                    {
                      type: 'actions',
                      items: [
                        on
                          ? { label: zh ? '停用' : 'Disable', action: { id: 'disable', args: { pkg: r.pkg } }, style: 'plain' }
                          : { label: zh ? '启用' : 'Enable', action: { id: 'enable', args: { pkg: r.pkg } }, style: 'plain' },
                        // 插件协议打不开单个插件的详情弹层（open 只收页面名，带不上包名），
                        // 所以这里退一步：跳到 App 的插件页，在列表里点进详情看版本 / 卸载。
                        {
                          label: zh ? '插件页' : 'Plugins',
                          action: { id: 'openPlugins', args: { pkg: r.pkg } },
                          style: 'plain',
                        },
                      ],
                    },
                  ]),
            ],
            }],
          })
        }

        children.push({
          type: 'divider',
        })
        children.push({
          type: 'text',
          text: zh
            ? '名字填好点「保存名字」；留空则恢复默认。开关点了立刻生效。'
            : 'Type a name and tap Save; leave empty for default. Switches apply at once.',
          tone: 'muted',
        })

        return { v: 2, type: 'stack', title: zh ? '简单插件管理' : 'Plugin manager', children }
      },
      // 定时重读状态并推送：这样关掉 / 启用插件后，界面上的开关状态会自己跟上，
      // 不依赖 refresh 效果（真机上 refresh 常被丢弃，导致看起来没实时更新）。
      data: (scope, emit) => {
        let stopped = false
        let lastSig = ''
        const push = async (force) => {
          if (stopped) return
          try {
            const aliases = await load()
            const enabled = await readEnabled(manager())
            const out = { aliases }
            for (const r of buildRows(aliases, await installedBundles())) {
              out[fieldOf(r.pkg)] = isOn(enabled, r.pkg, r.short)
              out[fieldOf(r.pkg) + '_name'] = String(aliases[r.pkg] ?? '').trim()
            }
            // 内容没变就不推：避免每 10 秒无谓重绘。
            // 但强制推送（用户点了刷新 / 刚开关过插件）不受此限。
            const sig = JSON.stringify(out)
            if (force || sig !== lastSig) {
              lastSig = sig
              emit(out)
            }
          } catch {
            /* 读失败就跳过这一轮 */
          }
        }
        // 暴露给 refreshNow / applySwitch 调用：让下一次轮询立即强制推送
        forceNext = () => { void push(true) }
        push()
        const timer = setInterval(push, 10_000)
        return () => {
          stopped = true
          clearInterval(timer)
        }
      },
      actions: {
        rename: (_scope, event) => {
          const pkg = pkgOf(event)
          if (pkg === '') return { toast: '没有选中插件' }
          return { insert: '/alias ' + pkg + ' ', toast: '补上中文名再发送' }
        },
        detail: (_scope, event) => {
          const pkg = pkgOf(event)
          if (pkg === '') return { toast: '没有选中插件' }
          return { open: 'plugins', toast: '在列表里找 ' + pkg }
        },
        saveName: async (_scope, event) => {
          // 不依赖 submit 的 args：从提交上来的字段名反查是哪个插件，
          // 这样桥接传不传 args 都能工作。
          const formKeys = collectKeys(event)
          // 先按 submit 带的包名定位；拿不到包名再从字段名反查。
          // 关键：只认「当前这个插件自己的字段」，绝不拿别的字段凑数——
          // 表单里有很多 _name 字段，随便挑一个会读到空值，被当成「留空」而恢复默认。
          let pkg = pkgOf(event)
          let field = pkg ? fieldFromPkg(pkg) + '_name' : ''
          if (pkg === '' || !formKeys.includes(field)) {
            const hit = formKeys.find((k) => k.endsWith('_name') && pkgFromField(k.slice(0, -'_name'.length)) !== '')
            if (hit) {
              pkg = pkgFromField(hit.slice(0, -'_name'.length))
              field = hit
            }
          }
          if (pkg === '') return { toast: '没有选中插件' }
          if (!(await pkgInstalled(pkg))) return { toast: '插件未安装：' + pkg.slice(0, 20) }
          const raw = valueOfForm(event, field)
          // 读不到这个字段就明确报错，不要静默当成「留空」
          if (raw === undefined) {
            // 把收到的字段名写进日志，方便排查桥接实际传了什么
            try { ctx.logger?.info?.('[local-alias] saveName keys=' + JSON.stringify(formKeys) + ' pkg=' + pkg + ' field=' + field) } catch {}
            return { toast: '没读到内容（收到字段：' + (formKeys.join(',') || '无').slice(0, 20) + '）' }
          }
          const name = String(raw ?? '').trim()
          const aliases = await load()
          if (name === '') {
            delete aliases[pkg]
            await save(aliases)
            return { toast: '已恢复默认名', refresh: 'aliases' }
          }
          if ([...name].length > 24) return { toast: '名字太长，最多 24 个字' }
          aliases[pkg] = name
          await save(aliases)
          return { toast: '已改名：' + name.slice(0, 12), refresh: 'aliases' }
        },
        // 复制包名 + 跳到插件页：插件没法往插件页的搜索框里写字（协议不支持），
        // 但把包名放进剪贴板后，过去粘贴一下就能搜到。
        openPlugins: (_scope, event) => {
          const pkg = pkgOf(event)
          if (pkg === '') return { open: 'plugins' }
          return { copy: pkg, open: 'plugins', toast: '包名已复制，到插件页搜索框粘贴' }
        },
        enable: (_scope, event) => applySwitch(event, true),
        disable: (_scope, event) => applySwitch(event, false),
        // 手动刷新按钮：同时走两条路——
        //   ① 返回 refresh 效果（协议正式支持，App 会重新拉 view）
        //   ② dshGo.refresh(id)（未公开 API，但真机能用就更快）
        // 只靠 ② 的话，测试环境里 view 并不会重算，所以必须补上 ①。
        refreshNow: () => {
          nudgeRefresh()
          return { refresh: 'aliases', toast: '已刷新' }
        },
      },
    })

    // 真正去开 / 关一个插件。包名和条目 id 都试，哪个被引擎认就用哪个。
    async function applySwitch(event, want) {
      const pkg = pkgOf(event)
      if (pkg === '') return { toast: '没有选中插件' }
      // 先确认这个包真的装在 profile 里，否则 setBundleEnabled 可能静默成功、
      // 让用户以为关掉了，其实什么都没发生。
      if (!(await pkgInstalled(pkg))) return { toast: '插件未安装：' + pkg.slice(0, 20) }
      // 受保护的插件一律不许停用（界面已隐藏按钮，这里再拦一道，防止别处调用）
      if (!want) {
        const bare = pkg.includes('/') ? pkg.split('/').pop() : pkg
        const why = guardReason(pkg, bare)
        if (why !== '') return { toast: '不能停用：' + why.slice(0, 28) }
      }
      const m = manager()
      if (!m || typeof m.setBundleEnabled !== 'function') return { toast: '当前主机不支持开关插件' }
      // 先把包名记进底册：即使引擎关掉后把它从 bundles 移走，面板也还能列出来
      await saveKnown([...(await loadKnown()), pkg])
      const bare = pkg.includes('/') ? pkg.split('/').pop() : pkg
      const targets = [pkg, bare]
      let lastErr = ''
      for (const t of targets) {
        try {
          const r = await m.setBundleEnabled(t, want)
          if (!r?.error) {
            nudgeRefresh()
            return {
              refresh: 'aliases',
              toast: (want ? '已启用 ' : '已停用 ') + (r?.application === 'restart-required' ? '（重启引擎后生效）' : ''),
            }
          }
          lastErr = String(r.error.diagnostic || r.error.code || '')
        } catch (e) {
          lastErr = String(e?.message ?? e)
        }
      }
      return { toast: ('失败：' + lastErr).slice(0, 36) }
    }
  })
}
