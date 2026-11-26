/* 35 号 · 小苷宝 GanglioPal临床试验粗筛纯函数（仅展示层计算） */
;(function (global) {
  'use strict'
  var RELEVANT = /gangliosidosis|\bgm1\b|\bgm2\b|tay[-\s]?sachs|sandhoff|\bglb1\b|\bhexa\b|\bhexb\b|\bgm2a\b/i
  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'

    var relOk = Boolean(facts && facts.isGanglioSpecific) || RELEVANT.test(haystack)
    out.push({ state: relOk ? '✓' : '✕', label: '与本台疾病相关（神经节苷脂贮积症工作台 (GM1/GM2)）', hard: true, got: '题目「' + title.slice(0, 48) + '」', req: '登记题目或适应症字段包含本病种相关词条' })

    var healthyPop = Boolean(facts && facts.healthyVolunteers) || /healthy\s+(volunteer|participant|female|male|adult|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack)
    var prophVaccine = /vaccin|疫苗/i.test(haystack) && /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack) && !/therapeutic|treatment of/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({ state: '✕', label: '受试人群为本病患者（非健康人群/预防性疫苗试验）', hard: true, got: '接受健康志愿者或属于预防性疫苗研究', req: '本台严格排除健康人群与预防性疫苗试验' })
    }

    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      out.push({ state: !(isInterv || isObs) ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'), label: '研究类型与偏好一致', hard: false, got: rawType || '未填', req: wantInterv ? '干预性研究' : '观察性研究' })
    } else if (rawType) {
      out.push({ state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?', label: '已登记明确研究类型', hard: false, got: rawType, req: '具备研究类型字段' })
    }

    if (prefRegion === 'china') {
      out.push({ state: hasChina ? '✓' : '✕', label: '含中国/港澳台研究中心', hard: false, got: hasChina ? '含中国/港澳台中心' : '未见中国中心', req: '优先查看含中国中心研究' })
    }
    out.push({ state: '?', label: '当前招募与入排资格（待核官方登记页）', hard: false, got: '快照状态：' + (status || '未填') + '（未核实）', req: '人工核对方案原文' })
    return out
  }
  function summarize(list) {
    var hardBad = list.some(function (x) { return x.hard && x.state === '✕' })
    var matched = list.filter(function (x) { return x.state === '✓' }).length
    var checked = list.filter(function (x) { return x.state === '✓' || x.state === '✕' }).length
    var unknown = list.filter(function (x) { return x.state === '?' }).length
    var pct = null
    if (hardBad) pct = 0
    else if (!(checked < 2)) pct = Math.round((matched / checked) * 100)
    var tier = hardBad ? '硬性条件不满足' : pct == null ? '需补充信息' : (pct >= 80 && unknown === 0 ? '字段都对得上' : pct >= 50 ? '部分对得上' : '需补充信息')
    return { items: list, matched: matched, checked: checked, unknown: unknown, pct: pct, tier: tier, note: '不是入组资格，登记状态未核实 · 快照 2026-11-26' }
  }
  function score(facts, prefs) { return summarize(items(facts, prefs)) }
  global.TRIAL_MATCH = { items: items, summarize: summarize, score: score }
  if (typeof module !== 'undefined' && module.exports) module.exports = global.TRIAL_MATCH
})(typeof window !== 'undefined' ? window : globalThis)
