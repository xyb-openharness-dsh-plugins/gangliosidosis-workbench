/* 小苷宝 GanglioPal · 神经节苷脂贮积症（GM1/GM2 · 罕见病 #30 / 国家目录 #168）交互工作台
 * 一图秀采用全期独立归一化平滑曲线、顶部独立治疗泳道与 194px 3D 翻转指标卡；
 * SARA 运动共济失调评分（SARA_MOTOR_SCORE，0–40 分）在一图秀仅画离散圆点不连线；
 * 私密记录（is_private=1）通过 filterPublicRecords 在看板摘要、导出、AI 上下文三出口代码级隔离。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }

  var PAGES = [
    ['dashboard', '看板', ['overview', 'alerts']],
    ['metrics', '核心指标', ['cards', 'table', 'manage']],
    ['timeline', '病情一图秀', ['chart', 'tracks']],
    ['treatment', '酶学基因与治疗', ['genetics', 'neuro_mri', 'regimen_plan']],
    ['care', '气道吞咽与专护', ['swallow_airway', 'seizure_myoclonus', 'srt_nall_safety', 'nutrition_peg']],
    ['trials', '临床研究', ['match', 'search', 'saved']],
    ['records', '资料与报告', ['docs', 'mineru', 'candidates']],
    ['visits', '复诊与私密', ['prep', 'feelings', 'hospitals']],
    ['settings', '本机设置', ['workspace', 'mineru', 'snapshot']]
  ]

  var SUB_LABELS = {
    overview: '总览与状态卡',
    alerts: '近期变动与急诊安全预警',
    cards: '4 组 8 项翻转卡',
    table: '完整酶学、标志物、SARA 与气道明细表',
    manage: '录入与指标管理',
    chart: '多指标一图秀',
    tracks: 'SARA 运动评分与发作轨',
    genetics: 'GLB1 / HEXA / HEXB / GM2A 酶学与基因原话',
    neuro_mri: '眼底樱桃红斑、头颅 MRI 与吞咽造影 (VFSS)',
    regimen_plan: 'N-乙酰-L-亮氨酸 / SRT / 抗惊厥与气道营养历程',
    swallow_airway: '吞咽防误吸与进食指脉氧 SpO₂ 守护',
    seizure_myoclonus: '听觉惊吓肌阵挛与癫痫发作日记',
    srt_nall_safety: 'SRT 饮食耐受、N-乙酰-L-亮氨酸与 LOTS 用药核对',
    nutrition_peg: '体重 Z 评分与经皮胃造瘘术 (PEG) 护理',
    match: '三要素与粗筛匹配',
    search: '全库快照检索',
    saved: '已收藏试验',
    docs: '资料库与报告原文',
    mineru: 'MinerU 文档解析',
    candidates: '待核对候选队列',
    prep: '复诊问题与导出',
    feelings: '私密记录区',
    hospitals: '就诊医院与团队',
    workspace: '本机安全资料目录',
    snapshot: '临床试验快照状态'
  }

  /* 全量叶子路由清单（供 scripts/check-probe-coverage.mjs 校验） */
  var ROUTES = [
    'dashboard/overview',
    'dashboard/alerts',
    'metrics/cards',
    'metrics/table',
    'metrics/manage',
    'timeline/chart',
    'timeline/tracks',
    'treatment/genetics',
    'treatment/neuro_mri',
    'treatment/regimen_plan',
    'care/swallow_airway',
    'care/seizure_myoclonus',
    'care/srt_nall_safety',
    'care/nutrition_peg',
    'trials/match',
    'trials/search',
    'trials/saved',
    'records/docs',
    'records/mineru',
    'records/candidates',
    'visits/prep',
    'visits/feelings',
    'visits/hospitals',
    'settings/workspace',
    'settings/mineru',
    'settings/snapshot'
  ]

  var DEFAULT_GROUPS = [
    { key: 'enzyme_substrate', title: '一、酶学缺陷与底物贮积' },
    { key: 'neuro_axon', title: '二、轴突损伤与体液标志' },
    { key: 'motor_swallow', title: '三、运动共济与吞咽气道' },
    { key: 'seizure_nutrition', title: '四、惊吓癫痫与营养生长' }
  ]

  var $ = function (s, root) { return (root || document).querySelector(s) }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec === 0 ? String(Math.round(n)) : n.toFixed(dec == null ? 1 : dec)
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00')
    var b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function isDiscreteMetric(def) {
    return Boolean(def && (def.discrete || def.isDiscrete || def.chartMode === 'discrete' || def.chartMode === 'discrete_node'))
  }

  /* 三出口私密隔离唯一过滤函数（看板摘要 / 复诊导出 / AI 上下文共用） */
  function filterPublicRecords(rows) {
    return (rows || []).filter(function (row) {
      return !row.private && !row.is_private && !row.isPrivate
    })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [
      prof.feelings, prof.labs, prof.swallowLogs, prof.seizureLogs,
      prof.srtNallLogs, prof.nutritionLogs, prof.questions, prof.visitPrep, prof.reports, prof.docs
    ]
    var n = 0
    buckets.forEach(function (list) {
      (list || []).forEach(function (item) {
        if (item && (item.private || item.is_private || item.isPrivate)) n++
      })
    })
    return n
  }

  var HOME_EXACT_RE = /^(\/Users\/[^/]+|\/home\/[^/]+|\/root|[A-Za-z]:\\Users\\[^\\]+)$/i
  var FORBIDDEN_DIR_RE = /((Desktop|桌面)$|(Downloads?|下载(夹)?)$|^(\/tmp|\/private\/tmp|\/var\/folders\/|\/private\/var\/folders\/))/i
  function isForbiddenDir(dir) {
    var clean = String(dir || '').trim()
    if (!clean) return true
    return HOME_EXACT_RE.test(clean) || FORBIDDEN_DIR_RE.test(clean)
  }

  var state = {
    profileId: '',
    page: 'dashboard',
    sub: {},
    theme: 'healing-paper',
    largeFont: false,
    range: 'all',
    zoom: 100,
    sel: ['LYSO_GM_BIOMARKER', 'SERUM_NFL', 'SWALLOW_SPO2', 'SARA_MOTOR_SCORE'],
    showEpisodes: true,
    flipped: {},
    pinnedPoint: null,
    trialKw: '',
    trialType: 'all',
    trialRegion: 'all',
    trialSubtype: 'all',
    trialRecords: null,
    trialSnapshotTotal: null,
    dataRoot: '',
    mineruConfigured: false,
    mineruMasked: '',
    mineruJobs: [],
    mineruCandidates: [
      { id: 'cand-1', target: 'lab', metricKey: 'LYSO_GM_BIOMARKER', date: '2026-11-23', value: 13.8, unit: 'ng/mL', source: '血浆鞘糖脂质谱复查单.pdf', note: '待人工核对后写入本机库' },
      { id: 'cand-2', target: 'lab', metricKey: 'SERUM_NFL', date: '2026-11-23', value: 64.2, unit: 'pg/mL', source: '神经丝轻链定量报告.pdf', note: '待核对 Simoa 同院同法' }
    ]
  }

  function data() { return global.DEMO_DATA || { TODAY: '2026-11-26', METRIC_GROUPS: DEFAULT_GROUPS, METRIC_DEFS: [], TRIAL_SAMPLES: [], profiles: [] } }
  function profiles() { return data().profiles || [] }
  function curProfile() {
    var list = profiles()
    return list.find(function (p) { return p.id === state.profileId }) || list[0] || null
  }
  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricByKey(k) { return metricDefs().find(function (m) { return m.key === k }) || null }
  function curSub(pageId) {
    var p = PAGES.find(function (x) { return x[0] === pageId }) || PAGES[0]
    var subs = p[2]
    var s = state.sub[p[0]]
    return subs.indexOf(s) >= 0 ? s : subs[0]
  }

  function apiUrl(path) {
    var base = global.GANGLIO_API_BASE || ''
    return base + path
  }

  function toast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function sendDraftToAgent(text) {
    var payload = { type: 'gangliosidosis:agent-draft', text: String(text || '').trim() }
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*')
      }
    } catch (_) {}
    var inp = $('#agent-input')
    if (inp) {
      inp.value = payload.text
      var pane = $('#agent-pane')
      if (pane && pane.classList.contains('collapsed')) pane.classList.remove('collapsed')
      inp.focus()
    }
    toast('已填入 AI 对话草稿框（只填不自动发送，已剔除私密记录）')
  }

  function labsFor(prof, key, rangeKey) {
    var list = filterPublicRecords(prof && prof.labs).filter(function (l) {
      return (l.metricKey === key || l.metric === key) && l.date
    }).sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date))
    })
    if (!rangeKey || rangeKey === 'all' || !list.length) return list
    var end = Date.parse((data().TODAY || '2026-11-26') + 'T00:00:00')
    var days = rangeKey === '3m' ? 92 : rangeKey === '6m' ? 185 : 366
    return list.filter(function (l) {
      var t = Date.parse(l.date + 'T00:00:00')
      return isFinite(t) && (end - t) / 86400000 <= days
    })
  }

  function smoothPath(pts) {
    if (!pts || !pts.length) return ''
    if (pts.length === 1) return ''
    if (pts.length === 2) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1) + ' L ' + pts[1].x.toFixed(1) + ' ' + pts[1].y.toFixed(1)
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i]
      var p1 = pts[i]
      var p2 = pts[i + 1]
      var p3 = pts[i + 2] || p2
      var cp1x = p1.x + (p2.x - p0.x) / 6
      var cp1y = p1.y + (p2.y - p0.y) / 6
      var cp2x = p2.x - (p3.x - p1.x) / 6
      var cp2y = p2.y - (p3.y - p1.y) / 6
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1)
    }
    return d
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    var meta = $('#profile-meta')
    if (!sel) return
    var list = profiles()
    var p = curProfile()
    if (!state.profileId && p) state.profileId = p.id
    sel.innerHTML = list.map(function (item) {
      var mark = item.isDemo === false ? '（真实）' : ''
      return '<option value="' + esc(item.id) + '"' + (item.id === state.profileId ? ' selected' : '') + '>' + esc(item.name) + mark + '</option>'
    }).join('')
    if (meta && p) {
      meta.textContent = (p.meta || '神经节苷脂贮积症随访档案') + (p.ageYears != null ? ' · ' + p.ageYears + '岁' : '')
    }
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = PAGES.map(function (p, idx) {
      var active = p[0] === state.page
      return '<button type="button" class="nav-item' + (active ? ' active' : '') + '" data-page="' + esc(p[0]) + '" aria-current="' + (active ? 'page' : 'false') + '">' +
        '<span class="nav-num">' + (idx + 1) + '</span>' +
        '<span>' + esc(p[1]) + '</span>' +
      '</button>'
    }).join('')
  }

  function renderTopAndSubtabs() {
    var p = PAGES.find(function (x) { return x[0] === state.page }) || PAGES[0]
    var sub = curSub(p[0])
    var t = $('#page-title')
    var s = $('#page-sub')
    if (t) t.textContent = p[1]
    if (s) s.textContent = SUB_LABELS[sub] || sub
    var bar = $('#subtabs')
    if (bar) {
      bar.innerHTML = p[2].map(function (sid) {
        var active = sid === sub
        return '<button type="button" role="tab" aria-selected="' + active + '" class="subtab' + (active ? ' active' : '') + '" data-sub="' + esc(sid) + '">' + esc(SUB_LABELS[sid] || sid) + '</button>'
      }).join('')
    }
  }

  function shortTitleOf(def) {
    var map = {
      ENZYME_ACTIVITY_PCT: '残余酶活性',
      LYSO_GM_BIOMARKER: 'Lyso-GM 标志物',
      SERUM_NFL: '血清 NfL',
      AST_CSF_MARK: '血清 AST',
      SARA_MOTOR_SCORE: 'SARA 评分',
      SWALLOW_SPO2: '进食指脉氧',
      MONTHLY_SEIZURES: '月发作次数',
      WEIGHT_Z_SCORE: '体重 Z 评分'
    }
    return map[def.key] || def.title
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = latest.value - prev.value
      if (def.changeMode === 'pct' && prev.value !== 0) {
        var pct = (diff / Math.abs(prev.value)) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var badge = ''
    if (latest && def.key === 'ENZYME_ACTIVITY_PCT') {
      badge = latest.value < 1.0 ? '<span class="tag warn">&lt; 1% 极低活性</span>' : (latest.value >= 50 ? '<span class="tag ok">参考窗内</span>' : '<span class="tag">残余活性基线</span>')
    } else if (latest && def.key === 'LYSO_GM_BIOMARKER') {
      badge = latest.value > 15.0 ? '<span class="tag warn">&gt; 15 高负荷</span>' : (latest.value < 2.0 ? '<span class="tag ok">参考窗内</span>' : '<span class="tag">底物负荷追踪</span>')
    } else if (latest && def.key === 'SERUM_NFL') {
      badge = latest.value > 50.0 ? '<span class="tag warn">&gt; 50 轴突损伤活跃</span>' : (latest.value < 10.0 ? '<span class="tag ok">参考窗内</span>' : '<span class="tag">轻中度升高</span>')
    } else if (latest && def.key === 'AST_CSF_MARK') {
      badge = latest.value > 120 ? '<span class="tag warn">&gt; 120 排查肝损伤</span>' : (latest.value <= 40 ? '<span class="tag ok">参考窗内</span>' : '<span class="tag">孤立 AST 偏高</span>')
    } else if (latest && def.key === 'SWALLOW_SPO2') {
      badge = latest.value <= 90.0 ? '<span class="tag warn">≤ 90% 急诊警戒</span>' : (latest.value < 94.0 ? '<span class="tag warn">&lt; 94% 警惕误吸</span>' : '<span class="tag ok">95–100% 稳态</span>')
    } else if (latest && def.key === 'MONTHLY_SEIZURES') {
      badge = latest.value > 10 ? '<span class="tag warn">&gt; 10 次高频发作</span>' : (latest.value <= 2 ? '<span class="tag ok">0–2 次平稳</span>' : '<span class="tag">待复盘诱因</span>')
    } else if (latest && def.key === 'WEIGHT_Z_SCORE') {
      badge = latest.value < -2.0 ? '<span class="tag warn">&lt; -2.0 显著营养风险</span>' : (latest.value >= -1.0 ? '<span class="tag ok">营养均衡窗</span>' : '<span class="tag">轻度营养风险</span>')
    } else if (isDiscreteMetric(def)) {
      badge = latest && latest.value > 20 ? '<span class="tag warn">&gt; 20 重度受限</span>' : '<span class="tag">离散评分节点</span>'
    } else if (latest) {
      badge = '<span class="tag">已记录</span>'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscreteMetric(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        var x = 8 + (i / (rows.length - 1)) * 164
        var y = 34 - ((Number(r.value) - minV) / span) * 26
        return { x: x, y: y }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 12 + (i / (rows.length - 1)) * 156
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var historyHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badge + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.note || '') + (def.ctcaeTerm ? ' · CTCAE: ' + esc(def.ctcaeTerm) : '') + '</p>' +
          '<ul class="fc-hist">' + historyHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-26'
    var anchorDays = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var publicLabs = filterPublicRecords(prof.labs)
    var enz = labsFor(prof, 'ENZYME_ACTIVITY_PCT', 'all').pop()
    var lyso = labsFor(prof, 'LYSO_GM_BIOMARKER', 'all').pop()
    var nfl = labsFor(prof, 'SERUM_NFL', 'all').pop()
    var ast = labsFor(prof, 'AST_CSF_MARK', 'all').pop()
    var spo2 = labsFor(prof, 'SWALLOW_SPO2', 'all').pop()
    var gen = (prof.ganglioGenetics && prof.ganglioGenetics[0]) || {}

    if (sub === 'alerts') {
      var preps = filterPublicRecords(prof.questions || prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>近期变动与急诊安全预警</h2><p>仅汇总非私密客观记录，解读与方案调整归遗传代谢、小儿神经与吞咽康复多学科主诊医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>酶学与双等位基因原话</span><strong>' + esc(gen.causalGene || '待补充') + ' · ' + esc(gen.residualPct != null ? gen.residualPct + '%' : '—') + '</strong><small>' + esc((gen.allele1Variant || '') + (gen.allele2Variant ? ' / ' + gen.allele2Variant : '') || '病历原文照录 · 系统不推算') + '</small></div>' +
          '<div class="stat-box"><span>轴突损伤与 AST 联动</span><strong>' + (nfl ? fmtNum(nfl.value, 1) + ' pg/mL' : '—') + '</strong><small>血清 AST：' + (ast ? fmtNum(ast.value, 0) + ' U/L' : '—') + '（区分孤立非肝源升高 vs 肝损伤）</small></div>' +
          '<div class="stat-box"><span>气道指脉氧与底物负荷</span><strong>' + (spo2 ? fmtNum(spo2.value, 1) + ' %' : '—') + '</strong><small>Lyso-GM：' + (lyso ? fmtNum(lyso.value, 1) + ' ng/mL' : '—') + '（进食 SpO₂ &lt;94% 警惕隐匿性误吸）</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问门诊清单（' + preps.length + ' 条）</h3>' +
        '<ul class="list">' + (preps.map(function (v) {
          return '<li><div><strong>' + esc(v.text || v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var cards = ['ENZYME_ACTIVITY_PCT', 'LYSO_GM_BIOMARKER', 'SWALLOW_SPO2', 'SARA_MOTOR_SCORE'].map(function (k) {
      var def = metricByKey(k)
      return def ? metricCardHtml(prof, def) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<span class="pill-tag">GM1/GM2 · 国家目录 #168' + (gen.causalGene ? ' · ' + esc(gen.causalGene) : '') + '</span>' +
          '<h2>' + esc(prof.name) + ' · ' + esc(prof.meta || '神经节苷脂贮积症随访档案') + '</h2>' +
          '<p class="hero-lead">' + esc(prof.headline || '已建立本机随访档案，可录入残余酶活性、Lyso-GM 底物、血清 NfL、AST、SARA 评分、进食指脉氧、月发作次数与体重 Z 评分。') + '</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录化验/量表</button>' +
          '<button type="button" class="btn-ghost" data-open="report">查看酶学/基因报告</button>' +
          '<button type="button" class="btn-ghost" data-open="labs">监测明细</button>' +
          '<button type="button" class="btn-ghost" data-open="chart">全屏一图秀</button>' +
          '<button type="button" class="btn-ghost" data-action="go-page" data-to="timeline">查看一图秀</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="stat-box"><span>距离' + esc(prof.anchorLabel || '建档锚点') + '</span><strong>' + (anchorDays != null ? anchorDays + ' 天' : '—') + '</strong><small>' + esc(prof.anchorDate || '未设锚点') + '</small></div>' +
        '<div class="stat-box"><span>公开监测条数</span><strong>' + publicLabs.length + ' 条</strong><small>私密记录已隔离（' + privCount + ' 条）</small></div>' +
        '<div class="stat-box"><span>残余酶活性 / Lyso-GM</span><strong>' + (enz ? fmtNum(enz.value, 1) + ' % · ' : '— · ') + (lyso ? fmtNum(lyso.value, 1) + ' ng/mL' : '—') + '</strong><small>进食 SpO₂ ' + (spo2 ? fmtNum(spo2.value, 1) + ' %' : '—') + '</small></div>' +
        '<div class="stat-box"><span>已收藏试验</span><strong>' + (prof.savedTrials || []).length + ' 项</strong><small>登记状态未核实</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="card"><div class="card-head"><div><h2>核心 4 项快速状态卡（点击可 3D 翻转）</h2><p>完整 4 组 8 项请在「核心指标」查看</p></div>' +
    '<button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 8 项 →</button></div>' +
    '<div class="cards-grid">' + cards + '</div></section>'
  }

  function renderMetrics(prof, sub) {
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''))
      })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>完整酶学、标志物、SARA 与气道监测明细表</h2><p>仅显示公开记录；不同 carePhase / method / org 不跨组合并</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 录入新监测</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>分轨阶段</th><th>方法/机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var mk = r.metricKey || r.metric
          var def = metricByKey(mk)
          return '<tr><td>' + esc(r.date || '—') + '</td><td>' + esc(def ? shortTitleOf(def) : mk) + '</td><td><b>' + fmtNum(r.value, def ? def.decimals : 1) + '</b> ' + esc(r.unit || (def ? def.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + ' ' + (r.org || '')) + '</td><td>' + esc(r.note || '') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无监测记录</td></tr>') +
        '</tbody></table></div></section>'
    }

    if (sub === 'manage') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>录入与指标管理</h2><p>新增酶学/Lyso-GM/sNfL/AST/SARA 评分、进食指脉氧、月发作次数或体重 Z 评分记录</p></div></div>' +
        '<div class="grid-3">' +
          '<button type="button" class="action-tile" data-action="add-lab"><strong>＋ 录入化验 / 量表指标</strong><span>残余酶活性、Lyso-GM、sNfL、AST、SARA、SpO₂、发作次数、体重 Z 评分</span></button>' +
          '<button type="button" class="action-tile" data-action="add-swallow"><strong>＋ 记录吞咽与进食脉氧</strong><span>IDDSI 稠度、半坐位体位、餐前/进食 SpO₂ 与呛咳吸痰记录</span></button>' +
          '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录治疗事件</strong><span>N-乙酰-L-亮氨酸、麦格司他 SRT、AAV 研究、抗惊厥、IDDSI/PEG</span></button>' +
        '</div>' +
      '</section>'
    }

    var groupDescs = {
      enzyme_substrate: '溶酶体酶学基线（β-Gal / Hex A）与血浆 Lyso-GM1/Lyso-GM2 底物负荷（LC-MS/MS 健康参考 <2.0 ng/mL）',
      neuro_axon: '血清神经丝轻链（sNfL <10 pg/mL）与 AST 酶学联动（ALT 正常时孤立 AST 升高常见于本病，需与肝损伤鉴别）',
      motor_swallow: 'SARA 运动共济失调评分（0–40 分离散节点，一图秀不连线）与进食指脉氧 SpO₂（<94% 警惕隐匿性误吸）',
      seizure_nutrition: '月度惊吓肌阵挛/癫痫发作频次（单次 >5 分钟急救）与体重/BMI 年龄 Z 评分（<-2.0 SD 评估营养/PEG 支持）'
    }

    var groups = (data().METRIC_GROUPS && data().METRIC_GROUPS.length) ? data().METRIC_GROUPS : DEFAULT_GROUPS
    return groups.map(function (g) {
      var defs = metricDefs().filter(function (m) { return m.category === g.key })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>' + esc(g.desc || groupDescs[g.key] || '') + '</p></div></div>' +
        '<div class="cards-grid">' + defs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')
  }

  function swimColor(kind) {
    if (kind === 'nall') return '#1e5a8a'
    if (kind === 'srt_miglustat' || kind === 'srt_investigational') return '#2e74ab'
    if (kind === 'aav_gene_therapy') return '#6d5aa6'
    if (kind === 'anti_seizure') return '#b36b12'
    if (kind === 'airway_peg') return '#2d7d6b'
    if (kind === 'rehab') return '#4f6b82'
    return '#30475e'
  }

  function renderOneChart(prof) {
    var defs = metricDefs()
    var picked = state.sel.filter(function (k) { return metricByKey(k) })
    var series = picked.map(function (k) {
      var def = metricByKey(k)
      var rows = labsFor(prof, k, state.range)
      return { def: def, rows: rows }
    })

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-26']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 310
    var padL = 46, padR = 76, padT = 64, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 2) * 20
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="11" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(8, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def
      var rows = s.rows
      if (!rows.length) return ''
      var vals = rows.map(function (r) { return Number(r.value) })
      var discrete = isDiscreteMetric(def)
      var minV = discrete ? 0 : Math.min.apply(null, vals)
      var maxV = discrete ? Math.max(40, Math.max.apply(null, vals)) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return {
          x: xOf(r.date),
          y: padT + (1 - norm) * plotH,
          row: r
        }
      })
      var pathEl = ''
      if (!discrete && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = discrete ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: lastPt.x + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 4, lastPt.y)),
          color: def.color,
          text: fmtNum(lastPt.row.value, def.decimals) + ' ' + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) {
        endCandidates[ei].y = endCandidates[ei - 1].y + 16
      }
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) {
          endCandidates[ej].y = endCandidates[ej + 1].y - 16
        }
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')
    var curvesHtml = curvesBody + endLabelsHtml

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var discrete = isDiscreteMetric(d)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + (discrete ? '（离散点）' : '') + '</b><em>' + fmtNum(Math.min.apply(null, vs), d.decimals) + ' ~ ' + fmtNum(Math.max.apply(null, vs), d.decimals) + ' ' + esc(d.unit) + ' · 最新 ' + fmtNum(last.value, d.decimals) + '</em></span>'
    }).join('') + '</div>'

    var chipsHtml = '<div class="metric-chips">' + defs.map(function (d) {
      var on = state.sel.indexOf(d.key) >= 0
      return '<button type="button" class="chip' + (on ? ' active' : '') + '" data-toggle-metric="' + esc(d.key) + '"><i style="background:' + esc(d.color) + '"></i>' + esc(shortTitleOf(d)) + '</button>'
    }).join('') + '</div>'

    var pinBox = ''
    if (state.pinnedPoint) {
      var pp = state.pinnedPoint
      pinBox = '<div class="pin-box"><strong>已固定点位：' + esc(pp.title) + '</strong> · ' + esc(pp.date) + ' · <b>' + esc(pp.value) + ' ' + esc(pp.unit) + '</b>（' + esc(pp.org || '本人/门诊') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原始报告</button></div>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标全期一图秀（各自独立归一化 · 顶部治疗泳道）</h2><p>点击图上圆点可固定详情；SARA 运动共济评分仅画离散圆点不连线；不同机构/方法仅作时间对齐观察</p></div>' +
      '<div class="toolbar">' +
        '<select id="range-select" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 月</option>' +
        '</select>' +
        '<label class="chk"><input type="checkbox" id="chk-episodes"' + (state.showEpisodes ? ' checked' : '') + '> 显示治疗泳道</label>' +
      '</div></div>' +
      chipsHtml +
      '<div class="chart-wrap"><svg class="one-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="GM1/GM2 神经节苷脂贮积症多指标一图秀">' +
        gridHtml + swimHtml + curvesHtml + axisHtml +
      '</svg></div>' +
      legendHtml + pinBox +
    '</section>'
  }

  function renderTimeline(prof, sub) {
    if (sub === 'tracks') {
      var saraRows = labsFor(prof, 'SARA_MOTOR_SCORE', 'all')
      var seizureRows = filterPublicRecords(prof.seizureLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>SARA 运动共济失调评分（0–40 分离散轨）与惊吓肌阵挛记录</h2><p>SARA 评分严格作为离散等级节点展示，不做平滑插值；发作日记辅助排查声响惊吓诱因</p></div></div>' +
        '<ul class="list">' + (saraRows.map(function (r) {
          return '<li><div><strong>' + esc(r.date) + ' · SARA 评分 ' + fmtNum(r.value, 1) + ' / 40 分</strong><small>' + esc(r.org || '') + ' · ' + esc(r.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 SARA 评分记录</li>') + '</ul>' +
        '<h3 class="sub-h3">惊吓肌阵挛与癫痫事件轨迹</h3>' +
        '<ul class="list">' + (seizureRows.map(function (sz) {
          return '<li><div><strong>' + esc(sz.occurredOn) + ' · ' + esc(sz.seizureType) + (sz.acousticTriggerFlag ? ' · 声响惊吓诱发' : '') + '</strong><small>持续 ' + esc(sz.durationSec != null ? sz.durationSec + ' 秒' : '—') + ' · 急救：' + esc(sz.rescueMedUsed || '未用') + ' · ' + esc(sz.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无发作轨迹</li>') + '</ul>' +
      '</section>'
    }
    return renderOneChart(prof)
  }

  function renderTreatment(prof, sub) {
    var gen = (prof.ganglioGenetics && prof.ganglioGenetics[0]) || {}
    var addBtn = '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button>'

    if (sub === 'genetics') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>GLB1 / HEXA / HEXB / GM2A 溶酶体酶活性与基因分型原话</h2><p>工作台仅照录白细胞/成纤维细胞酶活性测定、双等位基因突变及防漏诊底物（MUGS）原话</p></div>' + addBtn + '</div>' +
        '<div class="kv-grid">' +
          '<div><span>神经节苷脂谱系</span><strong>' + esc(gen.ganglioType || '待补充') + ' · ' + esc(gen.clinicalOnsetForm || '') + '</strong></div>' +
          '<div><span>致病基因与染色体定位</span><strong>' + esc(gen.causalGene || '待补充') + '</strong></div>' +
          '<div><span>双等位基因突变（HGVS）</span><strong>' + esc((gen.allele1Variant || '待补充') + (gen.allele2Variant ? ' / ' + gen.allele2Variant : '')) + '</strong></div>' +
          '<div><span>家系顺反式验证</span><strong>' + esc(gen.zygosityNote || '待补充') + '</strong></div>' +
          '<div><span>测定酶与底物</span><strong>' + esc(gen.enzymeName || '待补充') + '（' + esc(gen.enzymeSubstrate || '常规底物') + '）</strong></div>' +
          '<div><span>实测值与残余活性</span><strong>' + esc(gen.enzymeValueText || '—') + (gen.residualPct != null ? '（' + gen.residualPct + '%）' : '') + '</strong></div>' +
        '</div>' +
        '<div class="quote-box"><strong>遗传代谢/神经科医生原话：</strong>' + esc(gen.doctorVerbatim || '暂无医生原话记录') + '</div>' +
        '<div class="card-foot-actions">' + addBtn + '</div>' +
      '</section>'
    }

    if (sub === 'neuro_mri') {
      var list = prof.neuroAssessments || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>眼底樱桃红斑、头颅 MRI/MRS 与视频吞咽造影 (VFSS) 评估记录</h2><p>原话照录眼科黄斑、丘脑/小脑萎缩影像、脊柱骨骼与吞咽气道通路基线</p></div>' + addBtn + '</div>' +
        '<ul class="list">' + (list.map(function (na) {
          return '<li><div><strong>' + esc(na.assessedOn) + ' · ' + esc(na.modality) + ' · 气道通路：' + esc(na.bulbarAirwayStatus || '待补充') + '</strong>' +
            '<small>眼底：' + esc(na.cherryRedSpot || '—') + ' · MRI：' + esc(na.mriCerebellarThalamic || '—') + ' · VFSS/骨骼：' + esc(na.vfssSwallowNote || na.skeletalCardiacNote || '—') + '</small>' +
            '<small>医生原话：' + esc(na.doctorVerbatim || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无神经眼科与影像评估记录</li>') + '</ul>' +
        '<div class="card-foot-actions">' + addBtn + '</div>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>N-乙酰-L-亮氨酸、底物减少疗法 (SRT)、抗惊厥与气道营养干预历程</h2><p>记录细胞代谢调节、麦格司他/Nizubaglustat、AAV 基因研究、抗惊厥与 IDDSI/PEG 干预，自动同步一图秀泳道</p></div>' + addBtn + '</div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || t.courseKind) + '</span>' +
          '<small>' + esc(t.startDate) + (t.endDate ? ' ～ ' + esc(t.endDate) : ' 至今') + ' · ' + esc(t.regimenText || '') + (t.safetyCheckNote ? ' · 安全核对：' + esc(t.safetyCheckNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无治疗事件，点击右上角或底部按钮新增</li>') + '</ul>' +
      '<div class="quote-box"><strong>医生行动计划（原话照录）：</strong>' + esc(prof.actionPlan || '尚未录入医生行动计划原文') + '</div>' +
      '<div class="card-foot-actions">' + addBtn + '</div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'seizure_myoclonus') {
      var szs = filterPublicRecords(prof.seizureLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>听觉惊吓肌阵挛与癫痫发作日记</h2><p>排查声响/触碰惊吓诱因；警惕卡马西平/奥卡西平/苯妥英加重肌阵挛；单次发作 &gt;5 分钟按医嘱急救并呼叫 120</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-seizure">＋ 记录发作/惊吓事件</button></div>' +
        '<ul class="list">' + (szs.map(function (sz) {
          return '<li><div><strong>' + esc(sz.occurredOn) + ' · ' + esc(sz.seizureType) + (sz.acousticTriggerFlag ? ' · 声响诱发' : '') + (sz.monthlyCountEst != null ? ' · 当月约 ' + sz.monthlyCountEst + ' 次' : '') + '</strong>' +
            '<small>持续：' + esc(sz.durationSec != null ? sz.durationSec + ' 秒' : '—') + ' · 急救用药：' + esc(sz.rescueMedUsed || '未用') + ' · ' + esc(sz.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无惊吓肌阵挛与癫痫日志</li>') + '</ul></section>'
    }
    if (sub === 'srt_nall_safety') {
      var srs = filterPublicRecords(prof.srtNallLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>SRT 胃肠耐受、N-乙酰-L-亮氨酸与 LOTS 精神科安全核对</h2><p>麦格司他需核对低双糖饮食防渗透性腹泻；N-乙酰-L-亮氨酸严禁同服外消旋 DL-亮氨酸（眩晕停）；LOTS 慎用氟哌啶醇及 TCAs</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-srt-safety">＋ 记录耐受与安全核对</button></div>' +
        '<ul class="list">' + (srs.map(function (sr) {
          return '<li><div><strong>' + esc(sr.loggedOn) + ' · ' + esc(sr.regimenName) + (sr.stoolFreqPerDay != null ? ' · 大便 ' + sr.stoolFreqPerDay + ' 次/日' : '') + '</strong>' +
            '<small>低双糖饮食：' + (sr.lowDisaccharideDiet ? '已执行' : '未涉及/待核') + ' · 排斥 DL-亮氨酸：' + (sr.dlLeucineExcludedCheck ? '已核对' : '待核对') + ' · ' + esc(sr.tremorNeuropathyNote || sr.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 SRT / N-乙酰-L-亮氨酸安全核对日志</li>') + '</ul></section>'
    }
    if (sub === 'nutrition_peg') {
      var nus = filterPublicRecords(prof.nutritionLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>体重 Z 评分与经皮胃造瘘术 (PEG) 护理记录</h2><p>追踪 WEIGHT_Z_SCORE（&lt;-2.0 SD 需多学科评估高能量配方或 PEG 置管保护）；PEG 每次喂养前后温水冲管保持皮肤干燥</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-nutrition">＋ 记录体重/PEG 护理</button></div>' +
        '<ul class="list">' + (nus.map(function (nu) {
          return '<li><div><strong>' + esc(nu.loggedOn) + ' · 体重 ' + esc(nu.weightKg != null ? nu.weightKg + ' kg' : '—') + ' · Z 评分 ' + esc(nu.weightZScore != null ? nu.weightZScore + ' SD' : '—') + '</strong>' +
            '<small>通路：' + esc(nu.pegTubeStatus || '—') + ' · 能量：' + esc(nu.kcalPerDay != null ? nu.kcalPerDay + ' kcal/d' : '—') + ' · ' + esc(nu.stomaSkinNote || nu.note || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无营养与 PEG 护理日志</li>') + '</ul></section>'
    }
    var sws = filterPublicRecords(prof.swallowLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>吞咽安全、IDDSI 增稠与隐匿性误吸指脉氧 SpO₂ 守护</h2><p>进食 SpO₂ &lt;94% 或较餐前下降 ≥3% 警惕隐匿性误吸；≤90% 立即停喂、侧卧吸痰并急诊就医！严禁平卧灌喂稀水</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-swallow">＋ 记录进食脉氧/呛咳</button></div>' +
      '<ul class="list">' + (sws.map(function (s) {
        return '<li><div><strong>' + esc(s.loggedOn) + ' · ' + esc(s.iddsiLevel || '常规进食') + ' · 进食 SpO₂ ' + esc(s.feedingSpo2 != null ? s.feedingSpo2 + '%' : '—') + (s.coughChokeFlag ? ' · ⚠ 呛咳/湿浊音' : '') + '</strong>' +
          '<small>体位/通路：' + esc(s.feedingRoute || '—') + ' · 耗时 ' + esc(s.mealDurationMin != null ? s.mealDurationMin + ' 分钟' : '—') + ' · 吸痰 ' + esc(s.suctionCount || 0) + ' 次 · ' + esc(s.note || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无吞咽与气道安全日志</li>') + '</ul></section>'
  }

  function renderTrials(prof, sub) {
    var meta = data().TRIAL_SNAPSHOT_META || { snapshotDate: '2026-11-26', totalCount: 42 }
    var allRecords = state.trialRecords || data().TRIAL_SAMPLES || []
    var total = state.trialSnapshotTotal || meta.totalCount || allRecords.length
    var savedIds = (prof.savedTrials || []).map(function (t) { return t.nctId })
    var savedSet = new Set(savedIds)

    var kw = String(state.trialKw || '').trim().toLowerCase()
    var prefs = { type: state.trialType, region: state.trialRegion, subtype: state.trialSubtype }

    var matcher = global.TRIAL_MATCH
    var list = allRecords.filter(function (r) {
      if (sub === 'saved' && !savedSet.has(r.nctId)) return false
      if (kw && JSON.stringify(r).toLowerCase().indexOf(kw) < 0) return false
      if (state.trialSubtype && state.trialSubtype !== 'all') {
        var hay = JSON.stringify(r).toLowerCase()
        if (state.trialSubtype === 'gm1_glb1' && hay.indexOf('gm1') < 0 && hay.indexOf('glb1') < 0) return false
        if (state.trialSubtype === 'gm2_hexa_hexb' && hay.indexOf('gm2') < 0 && hay.indexOf('tay') < 0 && hay.indexOf('sandhoff') < 0) return false
        if (state.trialSubtype === 'srt_nall' && hay.indexOf('miglustat') < 0 && hay.indexOf('nizubaglustat') < 0 && hay.indexOf('venglustat') < 0 && hay.indexOf('leucine') < 0 && hay.indexOf('ib1001') < 0) return false
        if (state.trialSubtype === 'aav_gene' && hay.indexOf('aav') < 0 && hay.indexOf('gene') < 0) return false
      }
      return true
    }).map(function (r) {
      var sc = matcher ? matcher.score(r, prefs) : { items: [], pct: null, matched: 0, checked: 0, unknown: 1, tier: '需补充信息' }
      return { r: r, items: sc.items || [], sc: sc }
    }).filter(function (entry) {
      if (sub === 'match' && entry.sc.pct === 0 && entry.sc.tier === '硬性条件不满足') return false
      return true
    }).slice(0, 30)

    var toolbar = '<div class="toolbar">' +
      '<input type="search" id="trial-kw" value="' + esc(state.trialKw) + '" placeholder="检索 NCT 号 / GM1 / GM2 / Tay-Sachs / Sandhoff / Nizubaglustat / IB1001 / AAV">' +
      '<select id="trial-type" aria-label="研究类型">' +
        '<option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部研究类型</option>' +
        '<option value="interventional"' + (state.trialType === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
        '<option value="observational"' + (state.trialType === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
      '</select>' +
      '<select id="trial-region" aria-label="地区偏好">' +
        '<option value="all"' + (state.trialRegion === 'all' ? ' selected' : '') + '>全球研究中心</option>' +
        '<option value="china"' + (state.trialRegion === 'china' ? ' selected' : '') + '>优先中国/港澳台中心</option>' +
      '</select>' +
      '<select id="trial-subtype" aria-label="临床情景">' +
        '<option value="all"' + (state.trialSubtype === 'all' ? ' selected' : '') + '>按档案情景（全部 GM1/GM2 研究）</option>' +
        '<option value="gm1_glb1"' + (state.trialSubtype === 'gm1_glb1' ? ' selected' : '') + '>GM1 神经节苷脂贮积症 (GLB1)</option>' +
        '<option value="gm2_hexa_hexb"' + (state.trialSubtype === 'gm2_hexa_hexb' ? ' selected' : '') + '>GM2 Tay-Sachs / Sandhoff</option>' +
        '<option value="srt_nall"' + (state.trialSubtype === 'srt_nall' ? ' selected' : '') + '>N-乙酰-L-亮氨酸 / 底物减少剂 (AZ-3102 / Miglustat)</option>' +
        '<option value="aav_gene"' + (state.trialSubtype === 'aav_gene' ? ' selected' : '') + '>AAV 中枢/静脉基因替代治疗</option>' +
      '</select>' +
    '</div>'

    var cards = list.map(function (entry) {
      var r = entry.r
      var sc = entry.sc
      var isSaved = savedSet.has(r.nctId)
      var scoreCls = sc.pct == null ? 'yellow' : (sc.pct >= 75 ? '' : (sc.pct === 0 ? 'rose' : 'yellow'))
      var pctText = sc.pct == null ? '—' : (sc.pct + '%')
      var stars = sc.pct == null ? '需补充' : (sc.pct >= 75 ? '★★★' : (sc.pct >= 40 ? '★★☆' : '☆☆☆'))
      var evHtml = entry.items.map(function (it) {
        return '<li><span class="ev-st">' + esc(it.state) + '</span><div><strong>' + esc(it.label) + '</strong><small>' + esc(it.got) + '</small></div></li>'
      }).join('')
      var purposeTxt = r.purposeSummary || r.purpose || ('评估 ' + ((r.interventions && r.interventions.length) ? r.interventions.join(' / ') : '研究干预方案') + ' 在 GM1/GM2 神经节苷脂贮积症中的安全性与神经功能结局（以官方登记页为准）')
      var routeTxt = r.routeSummary || r.route || (r.rawStudyType === 'OBSERVATIONAL' ? '非干预性自然史随访观察与生物标志物评估' : '见官方登记页给药方式说明（口服小分子 / 静脉或脑池/鞘内 AAV 等）')
      var regTxt = r.regimenSummary || r.regimenAndKeyCriteria || ('干预/药物：' + ((r.interventions && r.interventions.length) ? r.interventions.join('、') : '见原登记页') + '；具体入排标准见下方三态证据链')

      return '<article class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head">' +
            '<span class="pill-tag">' + esc(r.nctId) + '</span>' +
            '<span class="tag">' + esc(r.overallStatus || r.status || '未知') + ' · 未核实</span>' +
            (r.hasChinaSite ? '<span class="tag ok">含中国中心</span>' : '') +
            '<button type="button" class="btn-mini" data-toggle-trial="' + esc(r.nctId) + '">' + (isSaved ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '</div>' +
          '<h3>' + esc(r.title || r.fullTitle) + '</h3>' +
          '<div class="trial-three-elements">' +
            '<div><strong>① 研究目的</strong><p>' + esc(purposeTxt) + '</p></div>' +
            '<div><strong>② 给药方式</strong><p>' + esc(routeTxt) + '</p></div>' +
            '<div><strong>③ 用药方案与关键入排</strong><p>' + esc(regTxt) + '</p></div>' +
          '</div>' +
          '<ul class="ev-list">' + evHtml + '</ul>' +
        '</div>' +
        '<div class="tc-score ' + scoreCls + '">' +
          '<small>登记字段符合度</small>' +
          '<b>' + esc(pctText) + '</b>' +
          '<small>' + esc(stars + ' · ' + sc.tier) + '</small>' +
          '<small>' + esc(sc.matched + ' / ' + sc.checked + ' 项对得上') + '</small>' +
          '<small>待确认 ' + esc(sc.unknown) + ' 项</small>' +
          '<small>不是入组资格 · 未核实</small>' +
        '</div>' +
      '</article>'
    }).join('') || '<p class="muted">当前筛选条件下暂无匹配记录（快照共 ' + total + ' 条）。</p>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>GM1/GM2 神经节苷脂贮积症临床试验快照检索与对账（支持关键词筛选）</h2><p>快照 ' + esc(meta.snapshotDate) + ' · 库内共 ' + esc(total) + ' 条（展示当前列表 ' + list.length + ' 条）· 登记状态未核实，不是入组资格，严格排除健康人群/预防性疫苗试验</p></div></div>' +
      toolbar +
      '<div class="trial-list">' + cards + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 文档解析闭环</h2><p>上传 GLB1/HEXA/HEXB/GM2A 基因与酶学报告、血浆 Lyso-GM/sNfL 质谱报告、头颅 MRI 或吞咽造影报告 PDF，抽取后进入待核对候选队列，人工确认才落库</p></div></div>' +
        '<p class="muted">当前 Token 状态：' + (state.mineruConfigured ? '已配置（' + esc(state.mineruMasked) + '）' : '未配置（可在「本机设置 → MinerU 文档解析」保存）') + '</p>' +
        '<div class="toolbar">' +
          '<input type="file" id="mineru-file" accept=".pdf,.png,.jpg,.jpeg">' +
          '<button type="button" class="btn-primary" data-action="mineru-demo">模拟解析示例报告</button>' +
        '</div>' +
      '</section>'
    }
    if (sub === 'candidates') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>待核对候选队列（' + state.mineruCandidates.length + ' 条）</h2><p>事实四层分离：未点击「核对采用」前不进入正式监测表</p></div></div>' +
        '<ul class="list">' + (state.mineruCandidates.map(function (c) {
          return '<li><div><strong>' + esc(c.date) + ' · ' + esc(c.metricKey) + ' = ' + esc(c.value) + ' ' + esc(c.unit) + '</strong><small>来源：' + esc(c.source) + ' · ' + esc(c.note) + '</small></div>' +
            '<button type="button" class="btn-primary" data-adopt-cand="' + esc(c.id) + '">核对采用</button></li>'
        }).join('') || '<li class="muted">候选队列已全部核对完毕</li>') + '</ul></section>'
    }
    var reps = filterPublicRecords(prof.reports)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>资料库与报告原文</h2><p>点击可查看全页报告原文（私密报告已隔离）</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-report">＋ 登记报告</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag">' + esc(r.sourceState || r.kind) + '</span>' +
          '<small>' + esc(r.date || r.reportedOn || '') + ' · ' + esc(r.finding || r.keyFinding || '') + '</small></div>' +
          '<button type="button" class="btn-ghost" data-view-report="' + esc(r.id || r.key) + '">查看原文</button></li>'
      }).join('') || '<li class="muted">暂无公开报告</li>') + '</ul></section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card priv-card">' +
        '<div class="card-head"><div><h2>私密记录区（三出口严格隔离）</h2><p>此区记录默认 is_private=1，绝不进入看板摘要、复诊导出或 AI 对话草稿</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.date || f.notedOn) + ' · ' + esc(f.topic || '私密随笔') + '</strong> <span class="tag priv">仅本机可见</span>' +
            '<p>' + esc(f.body) + '</p></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul></section>'
    }
    if (sub === 'hospitals') {
      var hosps = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与多学科团队</h2><p>记录遗传代谢科、小儿/成人神经内科、吞咽康复科与临床营养随访信息</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 添加医院</button></div>' +
        '<ul class="list">' + (hosps.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + ' · ' + esc(h.contact || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院登记</li>') + '</ul></section>'
    }
    var preps = filterPublicRecords(prof.questions || prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>复诊问题清单与脱敏导出</h2><p>已自动排除全部私密记录（filterPublicRecords）</p></div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-primary" data-action="add-prep">＋ 添加问题</button>' +
        '<button type="button" class="btn-ghost" data-action="draft-visit">送到 AI 整理</button>' +
      '</div></div>' +
      '<ul class="list">' + (preps.map(function (v) {
        return '<li><div><strong>' + esc(v.text || v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无待问问题</li>') + '</ul></section>'
  }

  function renderSettings(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 接口配置</h2><p>Token 仅保存在本机 0600 密钥文件，不上传第三方</p></div></div>' +
        '<div class="toolbar">' +
          '<input id="mineru-token-input" type="password" placeholder="粘贴 MinerU API Token">' +
          '<button type="button" class="btn-primary" data-action="save-mineru">保存 Token</button>' +
        '</div>' +
      '</section>'
    }
    if (sub === 'snapshot') {
      var meta = data().TRIAL_SNAPSHOT_META || {}
      return '<section class="card">' +
        '<div class="card-head"><div><h2>临床试验快照状态</h2><p>离线快照来源与条数说明</p></div></div>' +
        '<div class="kv-grid">' +
          '<div><span>快照日期</span><strong>' + esc(meta.snapshotDate || '2026-11-26') + '</strong></div>' +
          '<div><span>去重入库条数</span><strong>' + esc(state.trialSnapshotTotal || meta.totalCount || 42) + ' 条</strong></div>' +
          '<div><span>研究类型</span><strong>干预性 24 条 · 观察性 18 条</strong></div>' +
          '<div><span>数据源</span><strong>' + esc(meta.source || 'ClinicalTrials.gov API v2') + '</strong></div>' +
        '</div>' +
      '</section>'
    }
    return '<section class="card">' +
      '<div class="card-head"><div><h2>本机安全资料目录</h2><p>严禁选择用户主目录、桌面、下载文件夹或系统临时目录</p></div></div>' +
      '<div class="toolbar">' +
        '<input id="data-root-input" type="text" value="' + esc(state.dataRoot || '') + '" placeholder="/Users/你的名字/Documents/ganglio-data">' +
        '<button type="button" class="btn-primary" data-action="save-root">保存目录</button>' +
      '</div>' +
    '</section>'
  }

  function render() {
    var prof = curProfile()
    renderProfileSelect()
    renderNav()
    renderTopAndSubtabs()
    var main = $('#main')
    if (!main || !prof) return
    var sub = curSub(state.page)
    var html = ''
    if (state.page === 'dashboard') html = renderDashboard(prof, sub)
    else if (state.page === 'metrics') html = renderMetrics(prof, sub)
    else if (state.page === 'timeline') html = renderTimeline(prof, sub)
    else if (state.page === 'treatment') html = renderTreatment(prof, sub)
    else if (state.page === 'care') html = renderCare(prof, sub)
    else if (state.page === 'trials') html = renderTrials(prof, sub)
    else if (state.page === 'records') html = renderRecords(prof, sub)
    else if (state.page === 'visits') html = renderVisits(prof, sub)
    else if (state.page === 'settings') html = renderSettings(prof, sub)
    main.innerHTML = html
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog')
    var t = $('#dialog-title')
    var b = $('#dialog-body')
    if (!dlg || !t || !b) return
    t.textContent = title
    b.innerHTML = bodyHtml
    dlg._onSubmit = onSubmit
    if (typeof dlg.showModal === 'function') dlg.showModal()
    else dlg.setAttribute('open', 'open')
  }

  function closeDialog() {
    var dlg = $('#dialog')
    if (!dlg) return
    if (typeof dlg.close === 'function' && dlg.open) dlg.close()
    else dlg.removeAttribute('open')
  }

  function persistRecord(kind, payload, priv) {
    if (location.protocol === 'file:' || !global.GANGLIO_LIVE_API) return Promise.resolve({ ok: true, local: true })
    return fetch(apiUrl('/api/records'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: kind, profileKey: curProfile().id, payload: payload, private: Boolean(priv) })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status)
      return r.json()
    })
  }

  function openTreatmentDialog() {
    var today = data().TODAY || '2026-11-26'
    openDialog('记录新治疗事件（GM1/GM2 专科）',
      '<label>治疗类别<select name="courseKind">' +
        '<option value="nall">小分子细胞代谢调节（N-乙酰-L-亮氨酸 / Aqneursa）</option>' +
        '<option value="srt_miglustat">底物减少疗法 SRT（麦格司他 Miglustat + 低双糖饮食）</option>' +
        '<option value="srt_investigational">新一代脑渗透 SRT 研究（Nizubaglustat AZ-3102 / Venglustat）</option>' +
        '<option value="aav_gene_therapy">AAV 基因替代研究（AAV9-GLB1 / PBGM01 / TSHA-101）</option>' +
        '<option value="anti_seizure">抗惊厥与肌张力管理（左乙拉西坦 / 氯巴占 / 巴氯芬）</option>' +
        '<option value="airway_peg">气道排痰与营养支持（IDDSI 增稠 / 经皮胃造瘘术 PEG）</option>' +
      '</select></label>' +
      '<label>简短标题（用于一图秀泳道）<input name="title" required placeholder="如 N-乙酰-L-亮氨酸 / 麦格司他 SRT / 左乙拉西坦+氯巴占"></label>' +
      '<label>开始日期<input name="startDate" type="date" value="' + esc(today) + '" required></label>' +
      '<label>结束日期（进行中留空）<input name="endDate" type="date"></label>' +
      '<label>完整方案原话<textarea name="regimenText" rows="2" placeholder="如 N-乙酰-L-亮氨酸 1g BID 或 麦格司他 200mg TID 联合低乳糖饮食"></textarea></label>' +
      '<label>安全核对备注<input name="safetyCheckNote" placeholder="如 禁同服外消旋DL-亮氨酸 / 避免卡马西平加重肌阵挛"></label>',
      function (fd) {
        var payload = {
          courseKind: fd.get('courseKind'),
          title: fd.get('title'),
          startDate: fd.get('startDate'),
          endDate: fd.get('endDate') || null,
          regimenText: fd.get('regimenText'),
          safetyCheckNote: fd.get('safetyCheckNote'),
          statusText: fd.get('endDate') ? '已完成' : '进行中'
        }
        curProfile().treatments.push(payload)
        persistRecord('treatment', payload, false).then(function () {
          closeDialog(); render(); toast('已记录新治疗事件并同步一图秀泳道')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      }
    )
  }

  function openLabDialog() {
    var today = data().TODAY || '2026-11-26'
    var opts = metricDefs().map(function (m) {
      return '<option value="' + esc(m.key) + '">' + esc(m.title) + '（' + esc(m.unit) + '）</option>'
    }).join('')
    openDialog('录入核心监测指标',
      '<label>指标<select name="metricKey">' + opts + '</select></label>' +
      '<label>日期<input name="date" type="date" value="' + esc(today) + '" required></label>' +
      '<label>数值<input name="value" type="number" step="0.01" required></label>' +
      '<label>分轨阶段<input name="carePhase" value="代谢调节随访期"></label>' +
      '<label>检测方法/机构<input name="org" placeholder="如 遗传代谢中心 / 居家指脉氧"></label>',
      function (fd) {
        var def = metricByKey(fd.get('metricKey'))
        var payload = {
          metricKey: fd.get('metricKey'),
          metric: fd.get('metricKey'),
          date: fd.get('date'),
          value: Number(fd.get('value')),
          unit: def ? def.unit : '',
          carePhase: fd.get('carePhase'),
          org: fd.get('org') || '本人自录'
        }
        curProfile().labs.push(payload)
        persistRecord('lab', payload, false).then(function () {
          closeDialog(); render(); toast('已录入指标')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      }
    )
  }

  function openCreateSubjectDialog() {
    openDialog('新建患者随访档案',
      '<label>档案名称或昵称<input name="name" required placeholder="如 小安（少年型 GM1 随访）"></label>' +
      '<label>年龄（岁）<input name="ageYears" type="number" min="0" max="120" placeholder="如 6"></label>' +
      '<label>临床分型与基因备注<input name="meta" placeholder="如 少年型 GM1 Type IIb · GLB1 复合杂合 · 随访中"></label>',
      function (fd) {
        var name = String(fd.get('name') || '').trim()
        var ageYears = fd.get('ageYears') ? Number(fd.get('ageYears')) : null
        var meta = String(fd.get('meta') || '').trim() || 'GM1/GM2 神经节苷脂贮积症随访档案'
        if (!name) return
        var emptyProf = function (id) {
          return {
            id: id, name: name, ageYears: ageYears, meta: meta, isDemo: false,
            headline: '个人本机 GM1/GM2 神经节苷脂贮积症随访档案',
            ganglioGenetics: [], neuroAssessments: [], treatments: [], labs: [],
            swallowLogs: [], seizureLogs: [], srtNallLogs: [], nutritionLogs: [],
            meds: [], questions: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
        }
        if (location.protocol !== 'file:' && global.GANGLIO_LIVE_API) {
          fetch(apiUrl('/api/subjects'), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: name, ageYears: ageYears, meta: meta })
          }).then(function (r) { return r.json() }).then(function (res) {
            var newProf = emptyProf(res.profileKey || ('local-' + Date.now()))
            data().profiles.push(newProf)
            state.profileId = newProf.id
            closeDialog(); render(); toast('已新建档案：' + name)
          }).catch(function (e) { toast('创建失败：' + e.message) })
        } else {
          var newId = 'local-' + Date.now()
          data().profiles.push(emptyProf(newId))
          state.profileId = newId
          closeDialog(); render(); toast('已新建档案（演示态）：' + name)
        }
      }
    )
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('.nav-item')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-page')
        render()
        return
      }
      var subBtn = ev.target.closest('.subtab')
      if (subBtn) {
        state.sub[state.page] = subBtn.getAttribute('data-sub')
        render()
        return
      }
      var flipCard = ev.target.closest('.flip-card')
      if (flipCard) {
        var fk = flipCard.getAttribute('data-flip')
        state.flipped[fk] = !state.flipped[fk]
        flipCard.classList.toggle('flipped', Boolean(state.flipped[fk]))
        return
      }
      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric')
        var idx = Number(dot.getAttribute('data-pin-idx'))
        var def = metricByKey(mk)
        var row = labsFor(curProfile(), mk, state.range)[idx]
        if (def && row) {
          state.pinnedPoint = { title: shortTitleOf(def), date: row.date, value: row.value, unit: def.unit, org: row.org }
          render()
        }
        return
      }
      var chip = ev.target.closest('[data-toggle-metric]')
      if (chip) {
        var key = chip.getAttribute('data-toggle-metric')
        var pos = state.sel.indexOf(key)
        if (pos >= 0 && state.sel.length > 1) state.sel.splice(pos, 1)
        else if (pos < 0) state.sel.push(key)
        render()
        return
      }
      var toggleTrial = ev.target.closest('[data-toggle-trial]')
      if (toggleTrial) {
        var nct = toggleTrial.getAttribute('data-toggle-trial')
        var prof = curProfile()
        var idxT = (prof.savedTrials || []).findIndex(function (t) { return t.nctId === nct })
        if (idxT >= 0) { prof.savedTrials.splice(idxT, 1); toast('已取消收藏 ' + nct) }
        else { prof.savedTrials.push({ nctId: nct, isSaved: true }); toast('已收藏 ' + nct) }
        render()
        return
      }
      var adoptBtn = ev.target.closest('[data-adopt-cand]')
      if (adoptBtn) {
        var cid = adoptBtn.getAttribute('data-adopt-cand')
        var idxC = state.mineruCandidates.findIndex(function (c) { return c.id === cid })
        if (idxC >= 0) {
          var cand = state.mineruCandidates.splice(idxC, 1)[0]
          curProfile().labs.push({ metricKey: cand.metricKey, metric: cand.metricKey, date: cand.date, value: cand.value, unit: cand.unit, org: cand.source, carePhase: '解析核对入库' })
          render()
          toast('已核对采用并写入监测表')
        }
        return
      }
      var openPv = ev.target.closest('[data-open]')
      if (openPv && pv) {
        pv.open(openPv.getAttribute('data-open'))
        return
      }
      var viewRep = ev.target.closest('[data-view-report]')
      if (viewRep && pv) {
        var rid = viewRep.getAttribute('data-view-report')
        state._pvReport = (curProfile().reports || []).find(function (r) { return String(r.id || r.key) === rid }) || null
        pv.open('report')
        return
      }
      var actEl = ev.target.closest('[data-action]')
      if (!actEl) return
      var act = actEl.getAttribute('data-action')
      var today = data().TODAY || '2026-11-26'
      if (act === 'go-page') {
        state.page = actEl.getAttribute('data-to') || 'dashboard'
        render()
      } else if (act === 'create-subject') {
        openCreateSubjectDialog()
      } else if (act === 'add-treatment') {
        openTreatmentDialog()
      } else if (act === 'add-lab') {
        openLabDialog()
      } else if (act === 'add-swallow') {
        openDialog('记录进食脉氧与吞咽防误吸守护',
          '<label>日期<input name="loggedOn" type="date" value="' + esc(today) + '" required></label>' +
          '<label>IDDSI 增稠等级<select name="iddsiLevel"><option>IDDSI 3级(中稠)</option><option>IDDSI 2级(轻稠)</option><option>IDDSI 4级(泥糊)</option><option>经皮胃造瘘术(PEG)管饲</option><option>普食/普通饮水</option></select></label>' +
          '<label>进食体位/通路<input name="feedingRoute" value="经口半坐位(45°)" required></label>' +
          '<label>餐前静息 SpO₂（%）<input name="restingSpo2" type="number" step="0.1" value="98"></label>' +
          '<label>进食中/后最低 SpO₂（%）<input name="feedingSpo2" type="number" step="0.1" value="97" required></label>' +
          '<label>单餐耗时（分钟）<input name="mealDurationMin" type="number" value="25"></label>' +
          '<label>备注（呛咳/湿浊音/吸痰次数）<input name="note" placeholder="如 无呛咳，餐后保持半坐位 30 分钟"></label>',
          function (fd) {
            var p = {
              loggedOn: fd.get('loggedOn'),
              iddsiLevel: fd.get('iddsiLevel'),
              feedingRoute: fd.get('feedingRoute'),
              restingSpo2: Number(fd.get('restingSpo2')),
              feedingSpo2: Number(fd.get('feedingSpo2')),
              mealDurationMin: Number(fd.get('mealDurationMin')),
              coughChokeFlag: Number(fd.get('feedingSpo2')) < 94,
              suctionCount: 0,
              note: fd.get('note')
            }
            curProfile().swallowLogs.unshift(p)
            curProfile().labs.push({ metricKey: 'SWALLOW_SPO2', metric: 'SWALLOW_SPO2', date: p.loggedOn, value: p.feedingSpo2, unit: '%', org: '居家指脉氧' })
            persistRecord('swallow_airway', p, false).then(function () { closeDialog(); render(); toast('已记录吞咽与指脉氧数据') })
          }
        )
      } else if (act === 'add-seizure') {
        openDialog('记录听觉惊吓肌阵挛与癫痫发作',
          '<label>日期<input name="occurredOn" type="date" value="' + esc(today) + '" required></label>' +
          '<label>发作类型<select name="seizureType"><option>听觉惊吓肌阵挛</option><option>局灶运动性发作</option><option>全面性强直阵挛</option><option>失张力发作</option></select></label>' +
          '<label>单次持续时间（秒）<input name="durationSec" type="number" value="15"></label>' +
          '<label>当月累计估计次数<input name="monthlyCountEst" type="number" value="2" required></label>' +
          '<label>急救用药与诱因备注<input name="note" placeholder="如 关门声诱发，未用急救药自行缓解"></label>',
          function (fd) {
            var p = {
              occurredOn: fd.get('occurredOn'),
              seizureType: fd.get('seizureType'),
              acousticTriggerFlag: fd.get('seizureType') === '听觉惊吓肌阵挛',
              durationSec: Number(fd.get('durationSec')),
              monthlyCountEst: Number(fd.get('monthlyCountEst')),
              rescueMedUsed: '按医嘱记录',
              sodiumBlockerGuard: true,
              note: fd.get('note')
            }
            curProfile().seizureLogs.unshift(p)
            curProfile().labs.push({ metricKey: 'MONTHLY_SEIZURES', metric: 'MONTHLY_SEIZURES', date: p.occurredOn, value: p.monthlyCountEst, unit: '次/月', org: '发作日记' })
            persistRecord('seizure_myoclonus', p, false).then(function () { closeDialog(); render(); toast('已记录发作日记') })
          }
        )
      } else if (act === 'add-srt-safety') {
        openDialog('记录 SRT 耐受与 N-乙酰-L-亮氨酸安全核对',
          '<label>日期<input name="loggedOn" type="date" value="' + esc(today) + '" required></label>' +
          '<label>当前方案名称<input name="regimenName" value="N-乙酰-L-亮氨酸 / 麦格司他" required></label>' +
          '<label>每日大便次数<input name="stoolFreqPerDay" type="number" value="1"></label>' +
          '<label>震颤/胃肠耐受及排斥核对备注<input name="tremorNeuropathyNote" placeholder="如 已核对未同服外消旋DL-亮氨酸；低双糖饮食平稳"></label>',
          function (fd) {
            var p = {
              loggedOn: fd.get('loggedOn'),
              regimenName: fd.get('regimenName'),
              stoolFreqPerDay: Number(fd.get('stoolFreqPerDay')),
              lowDisaccharideDiet: true,
              dlLeucineExcludedCheck: true,
              lotsPsychCardCheck: true,
              tremorNeuropathyNote: fd.get('tremorNeuropathyNote')
            }
            curProfile().srtNallLogs.unshift(p)
            persistRecord('srt_nall_safety', p, false).then(function () { closeDialog(); render(); toast('已记录安全核对日志') })
          }
        )
      } else if (act === 'add-nutrition') {
        openDialog('记录体重 Z 评分与 PEG 营养护理',
          '<label>日期<input name="loggedOn" type="date" value="' + esc(today) + '" required></label>' +
          '<label>体重（kg）<input name="weightKg" type="number" step="0.1" required></label>' +
          '<label>体重年龄 Z 评分（SD）<input name="weightZScore" type="number" step="0.1" value="-1.0" required></label>' +
          '<label>营养通路状态<input name="pegTubeStatus" value="经口增稠+高能量配方"></label>' +
          '<label>造瘘口皮肤/护理备注<input name="stomaSkinNote" placeholder="如 造瘘口周围皮肤干燥洁净，温水冲管通畅"></label>',
          function (fd) {
            var p = {
              loggedOn: fd.get('loggedOn'),
              weightKg: Number(fd.get('weightKg')),
              weightZScore: Number(fd.get('weightZScore')),
              pegTubeStatus: fd.get('pegTubeStatus'),
              stomaSkinNote: fd.get('stomaSkinNote')
            }
            curProfile().nutritionLogs.unshift(p)
            curProfile().labs.push({ metricKey: 'WEIGHT_Z_SCORE', metric: 'WEIGHT_Z_SCORE', date: p.loggedOn, value: p.weightZScore, unit: 'SD', org: '营养门诊' })
            persistRecord('nutrition_peg', p, false).then(function () { closeDialog(); render(); toast('已记录营养与 PEG 护理日志') })
          }
        )
      } else if (act === 'add-prep') {
        openDialog('添加复诊问题',
          '<label>问题内容<textarea name="content" rows="3" required placeholder="输入下次门诊想问医生的问题"></textarea></label>' +
          '<label>关联指标或来源<input name="sourceRef" placeholder="如 进食指脉氧 / 孤立性 AST 升高 / SARA 评分"></label>',
          function (fd) {
            var p = { itemKind: 'question', text: fd.get('content'), content: fd.get('content'), sourceRef: fd.get('sourceRef'), addedOn: today }
            ;(curProfile().questions = curProfile().questions || []).push(p)
            persistRecord('visit_prep', p, false).then(function () { closeDialog(); render(); toast('已加入复诊清单') })
          }
        )
      } else if (act === 'add-feeling') {
        openDialog('写私密记录（默认 is_private=1）',
          '<label>主题<input name="topic" placeholder="如 吞咽呛咳担忧 / 照护精力"></label>' +
          '<label>内容（仅本机可见，绝不进入导出与 AI）<textarea name="body" rows="4" required></textarea></label>',
          function (fd) {
            var p = { kind: 'feel', notedOn: today, date: today, topic: fd.get('topic'), body: fd.get('body'), isPrivate: true, is_private: 1 }
            curProfile().feelings.unshift(p)
            persistRecord('feelings', p, true).then(function () { closeDialog(); render(); toast('已保存私密记录') })
          }
        )
      } else if (act === 'add-hospital') {
        openDialog('添加就诊医院',
          '<label>医院名称<input name="name" required placeholder="如 儿童医学中心 / 神经遗传中心"></label>' +
          '<label>科室<input name="dept" placeholder="如 遗传代谢科 / 小儿神经内科 / 吞咽康复科"></label>' +
          '<label>门诊与联系备注<input name="contact" placeholder="如 住院部 6 楼多学科诊室"></label>',
          function (fd) {
            var p = { name: fd.get('name'), dept: fd.get('dept'), contact: fd.get('contact') }
            curProfile().hospitals.push(p)
            if (location.protocol !== 'file:' && global.GANGLIO_LIVE_API) {
              fetch(apiUrl('/api/hospitals'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ profileKey: curProfile().id }, p)) })
                .then(function () { closeDialog(); render(); toast('已添加医院') })
            } else {
              closeDialog(); render(); toast('已添加医院')
            }
          }
        )
      } else if (act === 'add-report') {
        openDialog('登记原始检查报告',
          '<label>报告标题<input name="title" required placeholder="如 GLB1/HEXA 测序报告或 VFSS 吞咽造影报告"></label>' +
          '<label>报告日期<input name="reportedOn" type="date" value="' + esc(today) + '"></label>' +
          '<label>关键原话摘录<textarea name="keyFinding" rows="3" placeholder="原文照录检查结论"></textarea></label>',
          function (fd) {
            var p = { id: 'rep-' + Date.now(), title: fd.get('title'), date: fd.get('reportedOn'), reportedOn: fd.get('reportedOn'), sourceState: '原件已登记', keyFinding: fd.get('keyFinding'), finding: fd.get('keyFinding') }
            curProfile().reports.unshift(p)
            persistRecord('report', p, false).then(function () { closeDialog(); render(); toast('已登记报告') })
          }
        )
      } else if (act === 'draft-visit') {
        var prof = curProfile()
        var pubLabs = filterPublicRecords(prof.labs).slice(-6)
        var pubPreps = filterPublicRecords(prof.questions || prof.visitPrep)
        var lines = [
          '【小苷宝 GanglioPal · GM1/GM2 复诊沟通草稿（已排除私密记录）】',
          '档案：' + prof.name + '（' + (prof.meta || '') + '）',
          '近期公开监测：' + pubLabs.map(function (l) { return (l.metricKey || l.metric) + ' ' + l.value + (l.unit || '') + '(' + l.date + ')' }).join('；'),
          '待问医生问题：' + pubPreps.map(function (q, i) { return (i + 1) + '. ' + (q.text || q.content) }).join(' ')
        ]
        sendDraftToAgent(lines.join('\n'))
      } else if (act === 'mineru-demo') {
        state.mineruCandidates.push({
          id: 'cand-' + Date.now(), target: 'lab', metricKey: 'AST_CSF_MARK', date: today, value: 76, unit: 'U/L',
          source: '示例肝功与神经酶谱复查单.pdf', note: '待人工确认（ALT 正常时注意区分孤立性 AST 升高）'
        })
        state.page = 'records'
        state.sub.records = 'candidates'
        render()
        toast('已抽取 1 条候选记录，请前往待核对队列确认')
      } else if (act === 'save-mineru') {
        var tok = ($('#mineru-token-input') && $('#mineru-token-input').value || '').trim()
        if (!tok) { toast('请输入 Token'); return }
        if (location.protocol !== 'file:' && global.GANGLIO_LIVE_API) {
          fetch(apiUrl('/api/mineru/token'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: tok }) })
            .then(function (r) { return r.json() })
            .then(function (res) {
              state.mineruConfigured = true
              state.mineruMasked = res.masked || ('****' + tok.slice(-4))
              render(); toast('MinerU Token 已加密保存到本机 0600 文件')
            }).catch(function () { toast('保存 Token 失败') })
        } else {
          state.mineruConfigured = true
          state.mineruMasked = '****' + tok.slice(-4)
          render(); toast('已保存（演示态）')
        }
      } else if (act === 'save-root') {
        var dir = ($('#data-root-input') && $('#data-root-input').value || '').trim()
        if (isForbiddenDir(dir)) {
          toast('禁止选择主目录、桌面、下载夹或 tmp，请使用专用子目录')
          return
        }
        state.dataRoot = dir
        if (location.protocol !== 'file:' && global.GANGLIO_LIVE_API) {
          fetch(apiUrl('/api/root'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ dir: dir }) })
            .then(function (r) { return r.json() })
            .then(function (res) {
              if (res.ok === false) toast(res.reason || '目录不可用')
              else toast('安全资料目录已更新：' + dir)
            })
        } else {
          toast('目录校验通过（演示态）：' + dir)
        }
      }
    })

    document.addEventListener('change', function (ev) {
      if (ev.target.id === 'profile-select') {
        state.profileId = ev.target.value
        state.pinnedPoint = null
        render()
      } else if (ev.target.id === 'range-select') {
        state.range = ev.target.value
        render()
      } else if (ev.target.id === 'chk-episodes') {
        state.showEpisodes = ev.target.checked
        render()
      } else if (ev.target.id === 'trial-type') {
        state.trialType = ev.target.value
        render()
      } else if (ev.target.id === 'trial-region') {
        state.trialRegion = ev.target.value
        render()
      } else if (ev.target.id === 'trial-subtype') {
        state.trialSubtype = ev.target.value
        render()
      }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') {
        state.trialKw = ev.target.value
        render()
      }
    })

    var dlgForm = $('#dialog-form')
    if (dlgForm) {
      dlgForm.addEventListener('submit', function (ev) {
        ev.preventDefault()
        var dlg = $('#dialog')
        if (dlg && typeof dlg._onSubmit === 'function') {
          dlg._onSubmit(new FormData(dlgForm))
        }
      })
    }
    var btnCancel = $('#dialog-cancel')
    var btnClose = $('#dialog-close')
    if (btnCancel) btnCancel.addEventListener('click', closeDialog)
    if (btnClose) btnClose.addEventListener('click', closeDialog)

    var btnTheme = $('#btn-theme')
    if (btnTheme) {
      var themes = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']
      btnTheme.addEventListener('click', function () {
        var idx = (themes.indexOf(state.theme) + 1) % themes.length
        state.theme = themes[idx]
        document.documentElement.setAttribute('data-theme', state.theme)
        toast('已切换主题：' + state.theme)
      })
    }
    var btnFont = $('#btn-font')
    if (btnFont) {
      btnFont.addEventListener('click', function () {
        state.largeFont = !state.largeFont
        document.documentElement.style.setProperty('--font', state.largeFont ? '17px' : '15px')
        toast(state.largeFont ? '已开启大字模式' : '已恢复标准字号')
      })
    }
    var btnMenu = $('#btn-menu')
    if (btnMenu) {
      btnMenu.addEventListener('click', function () {
        var sb = $('#sidebar')
        if (sb) sb.classList.toggle('open')
      })
    }
    var btnPrimer = $('#btn-primer')
    if (btnPrimer) btnPrimer.addEventListener('click', function () {
      if (global.DiseasePrimer && typeof global.DiseasePrimer.open === 'function') global.DiseasePrimer.open()
    })
    var agToggle = $('#agent-toggle')
    var agClose = $('#btn-agent-close')
    if (agToggle) agToggle.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.toggle('collapsed')
    })
    if (agClose) agClose.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.add('collapsed')
    })
  }

  var pv = null
  function initPageView() {
    if (typeof global.createPageView !== 'function') return
    pv = global.createPageView({ crumbRoot: '看板' })
    pv.define({
      key: 'report',
      title: '报告详情',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || 'GM1/GM2 神经节苷脂贮积症 酶学与基因报告') + '</h2>' +
          '<p class="muted">报告日期：' + esc(rep.date || rep.reportedOn || '—') + ' · 来源状态：' + esc(rep.sourceState || '原件已登记') + '</p>' +
          '<div class="quote-box"><strong>关键摘录：</strong>' + esc(rep.finding || rep.keyFinding || '暂无摘录') + '</div>' +
          '<p style="margin-top:12px"><button type="button" class="pv-btn" data-pv-raw="1">查看报告原文 →</button></p></div>'
        var rawBtn = el.querySelector('[data-pv-raw]')
        if (rawBtn) rawBtn.addEventListener('click', function () { pv.open('report_raw') })
      }
    })
    pv.define({
      key: 'report_raw',
      title: '报告原文',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || '报告原文') + '</h2>' +
          '<pre style="white-space:pre-wrap;line-height:1.7">' + esc(rep.fullText || rep.finding || rep.keyFinding || '暂无原文') + '</pre></div>'
      }
    })
    pv.define({
      key: 'chart',
      title: '多指标病情一图秀',
      render: function (el) {
        el.innerHTML = renderOneChart(curProfile())
      }
    })
    pv.define({
      key: 'labs',
      title: '化验记录',
      render: function (el) {
        el.innerHTML = renderMetrics(curProfile(), 'table')
      }
    })
    pv.openFromHash()
  }

  function boot() {
    var list = profiles()
    if (list.length) state.profileId = list[0].id
    initPageView()
    bindEvents()
    render()
  }

  global.GANGLIO_APP = {
    APP_INFO: APP_INFO,
    PAGES: PAGES,
    ROUTES: ROUTES,
    state: state,
    render: render,
    filterPublicRecords: filterPublicRecords,
    countPrivateRecords: countPrivateRecords
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})(typeof window !== 'undefined' ? window : globalThis)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.GANGLIO_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.GANGLIO_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.GANGLIO_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[gangliopal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.GANGLIO_APP) {
      window.GANGLIO_APP.state.trialRecords = t.records
      if (t.total) window.GANGLIO_APP.state.trialSnapshotTotal = t.total
      if (window.GANGLIO_APP.state.page === 'trials') window.GANGLIO_APP.render()
    }
  }).catch(function () {})
})()
