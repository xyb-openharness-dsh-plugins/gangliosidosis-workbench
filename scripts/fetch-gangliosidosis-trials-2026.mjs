#!/usr/bin/env node
/**
 * fetch-gangliosidosis-trials-2026.mjs
 *
 * 从 ClinicalTrials.gov API v2 拉取真实神经节苷脂贮积症（GM1 / GM2 Gangliosidosis:
 * GLB1 / Tay-Sachs HEXA / Sandhoff HEXB / GM2A Activator Deficiency）临床试验快照，
 * 硬性过滤排除：
 *   1. 纯健康受试者研究（healthyVolunteers === true）
 *   2. 预防性疫苗研究
 *   3. 外源性单唾液酸四己糖神经节苷脂（GM1 注射液）用于肿瘤放疗脑转移、脑卒中、脊髓损伤、帕金森等非遗传性贮积病试验
 *
 * 生成产物：
 *   - research/gangliosidosis/trials.jsonl
 *   - research/gangliosidosis/trials.sqlite
 *   - research/gangliosidosis/manifest.json
 *   - research/gangliosidosis/SUMMARY.md
 *   - research/trials-snapshot.json
 *   - data/trials.json
 *
 * 用法：node scripts/fetch-gangliosidosis-trials-2026.mjs
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'research', 'gangliosidosis')
const SNAPSHOT_JSON = join(ROOT, 'research', 'trials-snapshot.json')
const DATA_DIR = join(ROOT, 'data')
const DATA_TRIALS_JSON = join(DATA_DIR, 'trials.json')

const SNAPSHOT_DATE = '2026-11-26'
const RETRIEVED_AT = new Date().toISOString()

const QUERIES = [
  { id: 'ctgov-gm-all', query: 'Gangliosidosis', pageSize: 60, maxPages: 2 },
  { id: 'ctgov-gm1', query: 'GM1 Gangliosidosis', pageSize: 60, maxPages: 1 },
  { id: 'ctgov-gm2', query: 'GM2 Gangliosidosis', pageSize: 60, maxPages: 1 },
  { id: 'ctgov-taysachs', query: 'Tay-Sachs Disease', pageSize: 60, maxPages: 1 },
  { id: 'ctgov-sandhoff', query: 'Sandhoff Disease', pageSize: 60, maxPages: 1 },
]

// 必须命中遗传性神经节苷脂贮积症 / Tay-Sachs / Sandhoff / GLB1 / HEXA / HEXB / GM2A 语义
const RELEVANT_GANGLIO_RE =
  /gangliosidos[ie]s|tay-?sachs|sandhoff|\bglb1\b|\bhexa\b|\bhexb\b|\bgm2a\b|beta-?galactosidase|hexosaminidase|gm1\s+gangliosid|gm2\s+gangliosid|ab\s+variant\s+gangliosid|nizubaglustat|\baz-?3102\b|venglustat|miglustat|ib1001|acetyl-?l-?leucine|levacetylleucine|pbgm01|tsha-?101|lys-?gm101|axo-?aav-?gm2/i

// 排除预防性疫苗与纯健康志愿者研究
const PROPHYLACTIC_VACCINE_RE =
  /\b(prophylactic|preventive)\s+vaccine\b|\bhealthy\s+volunteers?\s+only\b|\bnormal\s+healthy\s+subjects\b|\binfluenza\s+vaccine\b|\bsars-cov-2\s+vaccine\b|\bganglioside\s+vaccine\b/i

// 排除外源性 GM1 神经节苷脂药物用于乳腺癌脑转移放疗（如 NCT04395339）、脑梗死、脊髓损伤、外周化疗神经病变等非溶酶体遗传病试验
const EXOGENOUS_GM1_DRUG_NON_LSD_RE =
  /\bwhole\s+brain\s+radiotherapy\b|\bwbrt\b|\bbreast\s+cancer\b|\bchemotherapy-induced\s+peripheral\s+neuropathy\b|\bcipn\b|\bacute\s+ischemic\s+stroke\b|\bspinal\s+cord\s+injury\b|\bmelanoma\s+vaccine\b/i

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex')
}

async function fetchQuery({ id, query, pageSize, maxPages = 1 }) {
  const allStudies = []
  let nextPageToken = null
  let totalCount = 0
  let page = 0

  while (page < maxPages) {
    const url = new URL('https://clinicaltrials.gov/api/v2/studies')
    url.searchParams.set('query.cond', query)
    url.searchParams.set('pageSize', String(pageSize))
    url.searchParams.set('countTotal', 'true')
    if (nextPageToken) url.searchParams.set('pageToken', nextPageToken)

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json', 'User-Agent': 'GanglioPal-Workbench/0.1.1' },
    })
    if (!res.ok) {
      throw new Error(`ClinicalTrials.gov API v2 HTTP ${res.status} for "${query}"`)
    }
    const data = await res.json()
    if (page === 0) {
      totalCount = Number(data.totalCount ?? (data.studies?.length || 0))
    }
    const batch = Array.isArray(data.studies) ? data.studies : []
    allStudies.push(...batch)
    nextPageToken = data.nextPageToken || null
    page += 1
    if (!nextPageToken || batch.length === 0) break
  }

  return { id, query, totalCount, studies: allStudies }
}

function detectSubtypes(text) {
  const tags = []
  if (/\bgm1\b|glb1|beta-?galactosidase|pbgm01|lys-?gm101/i.test(text)) tags.push('GM1')
  if (/tay-?sachs|\bhexa\b/i.test(text)) tags.push('GM2-Tay-Sachs')
  if (/sandhoff|\bhexb\b/i.test(text)) tags.push('GM2-Sandhoff')
  if (/ab\s+variant|\bgm2a\b|gm2\s+activator/i.test(text)) tags.push('GM2-AB')
  if (/\bgm2\b/i.test(text) && !tags.some((t) => t.startsWith('GM2-'))) tags.push('GM2')
  if (/infantile|type\s*1\b|type\s*i\b|early[- ]onset/i.test(text)) tags.push('Infantile/Early-Onset')
  if (/juvenile|late[- ]infantile|type\s*2\b|type\s*ii\b/i.test(text)) tags.push('Late-Infantile/Juvenile')
  if (/late[- ]onset|adult|chronic|type\s*3\b|type\s*iii\b|\blots\b/i.test(text)) tags.push('Late-Onset/Adult')
  if (!tags.length) tags.push('GM1/GM2')
  return tags
}

function detectBiomarkers(text) {
  const tags = []
  if (/\bglb1\b|beta-?galactosidase/i.test(text)) tags.push('GLB1 / β-Gal')
  if (/\bhexa\b|hexosaminidase\s*a/i.test(text)) tags.push('HEXA / Hex A')
  if (/\bhexb\b|hexosaminidase\s*b/i.test(text)) tags.push('HEXB / Hex A+B')
  if (/\bgm2a\b|activator/i.test(text)) tags.push('GM2A')
  if (/aav|gene\s+therapy|gene\s+transfer|pbgm01|tsha-?101|lys-?gm101|axo-?aav/i.test(text)) tags.push('AAV Gene Therapy')
  if (/miglustat|venglustat|nizubaglustat|az-?3102|substrate\s+reduction/i.test(text)) tags.push('SRT')
  if (/acetyl-?l-?leucine|levacetylleucine|ib1001|aqneursa/i.test(text)) tags.push('N-Acetyl-L-Leucine')
  return tags
}

function normalizeStudy(study, matchedQueries) {
  const p = study.protocolSection || {}
  const idMod = p.identificationModule || {}
  const statusMod = p.statusModule || {}
  const designMod = p.designModule || {}
  const sponsorMod = p.sponsorCollaboratorsModule || {}
  const condMod = p.conditionsModule || {}
  const armsMod = p.armsInterventionsModule || {}
  const eligMod = p.eligibilityModule || {}
  const locMod = p.contactsLocationsModule || {}
  const descMod = p.descriptionModule || {}

  const nctId = idMod.nctId
  if (!nctId) return null

  const title = idMod.briefTitle || idMod.officialTitle || nctId
  const officialTitle = idMod.officialTitle || null
  const conditions = Array.isArray(condMod.conditions) ? condMod.conditions : []
  const interventions = (armsMod.interventions || []).map((iv) => ({
    type: iv.type || null,
    name: iv.name || null,
    description: iv.description || null,
  }))

  const searchBlob = [
    title,
    officialTitle || '',
    conditions.join(' '),
    interventions.map((i) => i.name || '').join(' '),
    descMod.briefSummary || '',
  ].join(' ')

  // 1. 剔除健康受试者研究
  if (eligMod.healthyVolunteers === true) return null
  // 2. 剔除预防性疫苗与神经节苷脂肿瘤疫苗
  if (PROPHYLACTIC_VACCINE_RE.test(searchBlob)) return null
  // 3. 剔除外源性 GM1 注射液非遗传病研究（如乳腺癌放疗脑转移）
  if (EXOGENOUS_GM1_DRUG_NON_LSD_RE.test(searchBlob)) return null
  // 4. 必须与遗传性神经节苷脂贮积症直接相关
  if (!RELEVANT_GANGLIO_RE.test(searchBlob)) return null

  const studyType = designMod.studyType || 'UNKNOWN'
  const leadSponsor = sponsorMod.leadSponsor?.name || null
  const collaborators = (sponsorMod.collaborators || []).map((c) => c.name).filter(Boolean)
  const sponsors = [leadSponsor, ...collaborators].filter(Boolean)

  const secondaryIds = (idMod.secondaryIdInfos || []).map((s) => s.id).filter(Boolean)
  const registryNumbers = [nctId, ...secondaryIds]

  const dates = {
    startDate: statusMod.startDateStruct?.date || null,
    primaryCompletionDate: statusMod.primaryCompletionDateStruct?.date || null,
    completionDate: statusMod.completionDateStruct?.date || null,
    lastUpdatePostDate: statusMod.lastUpdatePostDateStruct?.date || null,
  }

  const overallStatus = statusMod.overallStatus || 'UNKNOWN'
  const phases = Array.isArray(designMod.phases) ? designMod.phases : []
  const locations = (locMod.locations || []).slice(0, 25).map((loc) => ({
    facility: loc.facility || null,
    city: loc.city || null,
    country: loc.country || null,
    status: loc.status || null,
  }))
  const countries = [...new Set((locMod.locations || []).map((l) => l.country).filter(Boolean))]
  const hasChinaSite = countries.some((c) => /china|hong kong|taiwan/i.test(c))

  const statusNote = [
    '登记状态未核实，以官方登记页及主诊医生评估为准',
    overallStatus,
    phases.length ? phases.join('/') : null,
    `快照 ${SNAPSHOT_DATE}`,
  ].filter(Boolean).join(' · ')

  return {
    // check-trial-snapshot.mjs 核心 12 字段（逐列严格一致）
    recordId: nctId,
    mergedSources: ['clinicaltrials.gov'],
    sourceId: 'clinicaltrials.gov',
    title,
    studyType,
    sponsor: sponsors,
    registryNumbers,
    dates,
    sourceUrl: `https://clinicaltrials.gov/study/${nctId}`,
    retrievedAt: RETRIEVED_AT,
    statusNote,
    snapshotDate: SNAPSHOT_DATE,
    // 扩展检索与匹配字段（供前端与匹配引擎三要素展示）
    nctId,
    briefTitle: idMod.briefTitle || title,
    officialTitle,
    overallStatus,
    phases,
    conditions,
    interventions,
    countries,
    hasChinaSite,
    healthyVolunteers: false,
    locations,
    briefSummary: descMod.briefSummary || null,
    eligibility: {
      criteria: eligMod.eligibilityCriteria || null,
      sex: eligMod.sex || 'ALL',
      minimumAge: eligMod.minimumAge || null,
      maximumAge: eligMod.maximumAge || null,
      healthyVolunteers: false,
    },
    subtypeTags: detectSubtypes(searchBlob),
    biomarkerTags: detectBiomarkers(searchBlob),
    matchedQueries,
  }
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true })
  mkdirSync(DATA_DIR, { recursive: true })

  const studyMap = new Map()
  const queryMatches = new Map()
  const sourceStatuses = []

  for (const q of QUERIES) {
    console.log(`Fetching "${q.query}" ...`)
    const res = await fetchQuery(q)
    console.log(`  -> returned ${res.studies.length} / totalCount=${res.totalCount}`)
    sourceStatuses.push({
      query: q.query,
      source_id: q.id,
      state: 'ok',
      total_count: res.totalCount,
      fetched_count: res.studies.length,
    })
    for (const st of res.studies) {
      const nctId = st?.protocolSection?.identificationModule?.nctId
      if (!nctId) continue
      if (!studyMap.has(nctId)) studyMap.set(nctId, st)
      if (!queryMatches.has(nctId)) queryMatches.set(nctId, [])
      const arr = queryMatches.get(nctId)
      if (!arr.includes(q.query)) arr.push(q.query)
    }
  }

  let records = []
  for (const [nctId, st] of studyMap.entries()) {
    const norm = normalizeStudy(st, queryMatches.get(nctId) || [])
    if (norm) records.push(norm)
  }

  records.sort((a, b) => a.recordId.localeCompare(b.recordId))

  const jsonlPath = join(OUT_DIR, 'trials.jsonl')
  const sqlitePath = join(OUT_DIR, 'trials.sqlite')
  const manifestPath = join(OUT_DIR, 'manifest.json')
  const summaryPath = join(OUT_DIR, 'SUMMARY.md')

  // 1. 写 trials.jsonl
  writeFileSync(jsonlPath, records.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8')

  // 2. 写 trials.sqlite（同时包含 check-trial-snapshot.mjs 12 列与 raw_json 列，双端 100% 兼容）
  rmSync(sqlitePath, { force: true })
  const db = new DatabaseSync(sqlitePath)
  db.exec(`
    CREATE TABLE trials (
      record_id TEXT PRIMARY KEY,
      merged_sources TEXT,
      source_id TEXT,
      title TEXT,
      study_type TEXT,
      sponsors TEXT,
      registry_numbers TEXT,
      dates TEXT,
      source_url TEXT,
      retrieved_at TEXT,
      status_note TEXT,
      snapshot_date TEXT,
      overall_status TEXT,
      phases TEXT,
      conditions TEXT,
      interventions TEXT,
      countries TEXT,
      eligibility TEXT,
      raw_json TEXT
    );
    CREATE TABLE source_statuses (
      query TEXT,
      source_id TEXT,
      state TEXT,
      total_count INTEGER,
      fetched_count INTEGER,
      PRIMARY KEY (query, source_id)
    );
  `)

  const insertTrial = db.prepare(`
    INSERT INTO trials (
      record_id, merged_sources, source_id, title, study_type, sponsors,
      registry_numbers, dates, source_url, retrieved_at, status_note, snapshot_date,
      overall_status, phases, conditions, interventions, countries, eligibility, raw_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  db.exec('BEGIN')
  for (const r of records) {
    insertTrial.run(
      r.recordId,
      JSON.stringify(r.mergedSources),
      r.sourceId,
      r.title,
      r.studyType,
      JSON.stringify(r.sponsor),
      JSON.stringify(r.registryNumbers),
      JSON.stringify(r.dates),
      r.sourceUrl,
      r.retrievedAt,
      r.statusNote,
      r.snapshotDate,
      r.overallStatus,
      JSON.stringify(r.phases),
      JSON.stringify(r.conditions),
      JSON.stringify(r.interventions),
      JSON.stringify(r.countries),
      JSON.stringify(r.eligibility),
      JSON.stringify(r),
    )
  }
  const insertStatus = db.prepare(
    'INSERT INTO source_statuses (query, source_id, state, total_count, fetched_count) VALUES (?, ?, ?, ?, ?)'
  )
  for (const s of sourceStatuses) {
    insertStatus.run(s.query, s.source_id, s.state, s.total_count, s.fetched_count)
  }
  db.exec('COMMIT')
  db.close()

  // 3. 写 manifest.json（键名严格为文件名 trials.jsonl 与 trials.sqlite）
  const jsonlSha = sha256File(jsonlPath)
  const sqliteSha = sha256File(sqlitePath)
  let chinaCount = 0
  const byStatus = {}
  const byType = {}
  const byPhase = {}
  for (const r of records) {
    byStatus[r.overallStatus] = (byStatus[r.overallStatus] || 0) + 1
    byType[r.studyType] = (byType[r.studyType] || 0) + 1
    if (!r.phases.length) byPhase['N/A'] = (byPhase['N/A'] || 0) + 1
    for (const ph of r.phases) byPhase[ph] = (byPhase[ph] || 0) + 1
    if (r.hasChinaSite) chinaCount += 1
  }

  const manifest = {
    slug: 'gangliosidosis',
    disease: 'GM1 and GM2 Gangliosidosis (GLB1 / Tay-Sachs HEXA / Sandhoff HEXB / GM2A)',
    diseaseZh: '神经节苷脂贮积症（GM1 / GM2：Tay-Sachs 病、Sandhoff 病、AB 变异型）',
    source: 'ClinicalTrials.gov API v2',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt: RETRIEVED_AT,
    recordCount: records.length,
    dbCount: records.length,
    chinaSiteCount: chinaCount,
    sourceStatusRows: sourceStatuses.length,
    queries: sourceStatuses,
    files: {
      'trials.jsonl': { sha256: jsonlSha },
      'trials.sqlite': { sha256: sqliteSha },
    },
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8')

  // 4. 写 SUMMARY.md
  const summaryLines = [
    '# 小苷宝 GanglioPal · 神经节苷脂贮积症（GM1/GM2）临床试验快照摘要（ClinicalTrials.gov API v2）',
    '',
    `- **快照日期**：${SNAPSHOT_DATE}`,
    `- **拉取时间（UTC）**：${RETRIEVED_AT}`,
    `- **去重并剔除健康受试者/预防性疫苗/非遗传病外源性GM1试验后总条数**：**${records.length} 条**`,
    `- **含中国/港澳台研究中心试验**：**${chinaCount} 条**`,
    `- **健康受试者与预防性疫苗过滤**：入库阶段已 100% 剔除（0 条残留），匹配引擎亦保留硬性排除守卫（\`pct: 0, tier: '硬性条件不满足'\`）`,
    `- **数据来源**：ClinicalTrials.gov API v2 (\`https://clinicaltrials.gov/api/v2/studies\`)`,
    `- **诚实声明**：0 患者访谈 / 0 临床审核。本快照仅作登记字段对照与信息整理，**所有登记状态一律标为「未核实」，不是入组资格，请以官方登记页及主诊医生评估为准**。`,
    '',
    '## 检索式与原始命中统计',
    '',
    '| source_id | 检索条件 (`query.cond`) | API totalCount | 本次拉取 | 状态 |',
    '|---|---|---:|---:|---|',
    ...sourceStatuses.map((s) => `| \`${s.source_id}\` | ${s.query} | ${s.total_count} | ${s.fetched_count} | ${s.state} |`),
    '',
    '## 按招募状态分布',
    '',
    '| 状态 | 条数 |',
    '|---|---:|',
    ...Object.entries(byStatus).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '## 按研究类型分布',
    '',
    '| 类型 | 条数 |',
    '|---|---:|',
    ...Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '## 按临床分期分布',
    '',
    '| 分期 | 条数 |',
    '|---|---:|',
    ...Object.entries(byPhase).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '## 产物与 SHA-256 清单',
    '',
    `- \`data/trials.json\``,
    `- \`research/trials-snapshot.json\``,
    `- \`research/gangliosidosis/trials.jsonl\` (sha256: \`${jsonlSha}\`)`,
    `- \`research/gangliosidosis/trials.sqlite\` (sha256: \`${sqliteSha}\`)`,
    `- \`research/gangliosidosis/manifest.json\``,
  ]
  writeFileSync(summaryPath, summaryLines.join('\n') + '\n', 'utf8')

  // 5. 写 research/trials-snapshot.json 与 data/trials.json
  const snapshotJson = {
    slug: 'gangliosidosis',
    disease: 'GM1 and GM2 Gangliosidosis (GLB1 / Tay-Sachs HEXA / Sandhoff HEXB / GM2A)',
    diseaseZh: '神经节苷脂贮积症（GM1 / GM2：Tay-Sachs 病、Sandhoff 病、AB 变异型）',
    source: 'ClinicalTrials.gov API v2',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt: RETRIEVED_AT,
    totalCount: records.length,
    chinaSiteCount: chinaCount,
    queries: sourceStatuses,
    trials: records,
  }
  const serialized = JSON.stringify(snapshotJson, null, 2) + '\n'
  writeFileSync(SNAPSHOT_JSON, serialized, 'utf8')
  writeFileSync(DATA_TRIALS_JSON, serialized, 'utf8')

  console.log(`\nDONE: ${records.length} unique GM1/GM2 Gangliosidosis trials (China sites: ${chinaCount}) written to research/gangliosidosis/, research/trials-snapshot.json, and data/trials.json`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
