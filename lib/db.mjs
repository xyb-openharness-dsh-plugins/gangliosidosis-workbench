/**
 * 小苷宝 GanglioPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与 A/B/C 演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'brbns_genetics', 'gi_endoscopy_assessments', 'treatment_courses',
  'gi_bleed_logs', 'lic_coag_logs', 'sirolimus_tdm_logs', 'iron_transfusion_logs',
  'feelings_logs', 'visit_prep_items', 'trials_matches', 'viewpoints', 'reports',
  'hospitals', 'documents', 'meds', 'profile_facts', 'section_titles', 'metric_group_titles',
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category || m.group || '核心指标', m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, age_group, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
    const insGen = db.prepare(`INSERT INTO brbns_genetics
      (profile_key, specimen_date, sample_source, tek_variant_text, vaf_pct,
       sequencing_method_text, cutaneous_distribution_json, gi_segments_json, extra_gi_organs_json,
       transfusion_iron_json, lic_baseline_json, genetics_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insEndo = db.prepare(`INSERT INTO gi_endoscopy_assessments
      (profile_key, assessed_on, modality, gi_segments_json, lesion_count, largest_lesion_mm,
       active_bleed_flag, endoscopy_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTreat = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count,
       cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insBleed = db.prepare(`INSERT INTO gi_bleed_logs
      (profile_key, logged_on, bleed_score, fobt_result, stool_color_note, intussusception_flag,
       transfusion_units, emergency_flag, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insLic = db.prepare(`INSERT INTO lic_coag_logs
      (profile_key, logged_on, d_dimer_feu, fibrinogen_gl, hemoglobin_gl, anticoag_regimen_text,
       phlebolith_flare_flag, peri_proc_flag, bleeding_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insSiro = db.prepare(`INSERT INTO sirolimus_tdm_logs
      (profile_key, assessed_on, trough_ng_ml, triglycerides_mmol, dose_regimen_text,
       stomatitis_note, infection_vax_note, pcp_prophylaxis_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insIron = db.prepare(`INSERT INTO iron_transfusion_logs
      (profile_key, logged_on, support_kind, regimen_or_units, pre_hb_gl, post_hb_gl,
       ferritin_ng_ml, fit_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
    const insPrep = db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, content, source_ref, selected_for_export, added_on, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
    const insFeel = db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
    const insReport = db.prepare('INSERT INTO reports (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,?,1,?)')
    const insDoc = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, is_private, created_on) VALUES (?,?,?,?,?,?,?)')
    const insHosp = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count, evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)

    const today = seed.TODAY || '2026-11-25'
    for (const p of seed.profiles || []) {
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.ageGroup ?? 'pediatric', p.meta ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(p.dashKeys || []), today, 1,
      )
      for (const g of p.genetics || []) {
        insGen.run(
          p.id, g.specimenDate ?? null, g.sampleSource || 'lesion_tissue_ngs',
          g.tekVariantText ?? null, g.vafPct ?? null, g.sequencingMethodText ?? null,
          JSON.stringify(g.cutaneousDistribution || {}), JSON.stringify(g.giSegments || []),
          JSON.stringify(g.extraGiOrgans || []), JSON.stringify(g.transfusionIron || {}),
          JSON.stringify(g.licBaseline || {}), g.geneticsOrg ?? null, g.reportRef ?? null, today,
        )
      }
      for (const e of p.giEndoscopyAssessments || []) {
        insEndo.run(
          p.id, e.assessedOn, e.modality || 'capsule_vce',
          JSON.stringify(e.giSegments || []), e.lesionCount ?? null, e.largestLesionMm ?? null,
          e.activeBleedFlag ? 1 : 0, e.endoscopyNoteVerbatim ?? null, e.scanOrg ?? null, e.note ?? null, today,
        )
      }
      for (const tr of p.treatments || []) {
        insTreat.run(
          p.id, tr.courseKind || 'sirolimus', tr.title, tr.regimenText ?? null,
          tr.startDate, tr.endDate ?? null, tr.sessionCount ?? null, tr.cycleCount ?? null,
          tr.cumulativeNote ?? null, tr.statusText ?? '进行中', tr.org ?? null, tr.note ?? null, today,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null, l.org ?? null,
          l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const b of p.giBleedLogs || []) {
        insBleed.run(
          p.id, b.loggedOn, b.bleedScore ?? null, b.fobtResult ?? null, b.stoolColorNote ?? null,
          b.intussusceptionFlag ? 1 : 0, b.transfusionUnits ?? null, b.emergencyFlag ? 1 : 0,
          b.note ?? null, b.private ? 1 : 0,
        )
      }
      for (const c of p.licCoagLogs || []) {
        insLic.run(
          p.id, c.loggedOn, c.dDimerFeu ?? null, c.fibrinogenGl ?? null, c.hemoglobinGl ?? null,
          c.anticoagRegimenText ?? null, c.phlebolithFlareFlag ? 1 : 0, c.periProcFlag ? 1 : 0,
          c.bleedingNote ?? null, c.org ?? null, c.note ?? null, c.private ? 1 : 0,
        )
      }
      for (const sr of p.sirolimusTdmLogs || []) {
        insSiro.run(
          p.id, sr.assessedOn, sr.troughNgMl ?? null, sr.triglyceridesMmol ?? null,
          sr.doseRegimenText ?? null, sr.stomatitisNote ?? null, sr.infectionVaxNote ?? null,
          sr.pcpProphylaxisNote ?? null, sr.org ?? null, sr.note ?? null, sr.private ? 1 : 0,
        )
      }
      for (const ir of p.ironTransfusionLogs || []) {
        insIron.run(
          p.id, ir.loggedOn, ir.supportKind || 'oral_iron', ir.regimenOrUnits ?? null,
          ir.preHbGl ?? null, ir.postHbGl ?? null, ir.ferritinNgMl ?? null, ir.fitNote ?? null,
          ir.org ?? null, ir.note ?? null, ir.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const q of p.visitPrep || []) {
        insPrep.run(p.id, q.kind || 'question', q.content, q.sourceRef ?? null, q.selected === false ? 0 : 1, q.addedOn ?? today, q.private ? 1 : 0)
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.date || today, f.topic ?? null, f.body, f.author ?? '本人', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.key ?? null, r.title, r.kind ?? null, r.date ?? null, r.sourceState ?? '原件已登记', r.finding ?? null, r.private ? 1 : 0, today)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.type ?? '医疗文档', d.date ?? null, d.state ?? '已登记', d.private ? 1 : 0, today)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, today)
      }
      for (const st of p.savedTrials || []) {
        insTrial.run(
          p.id, st.nctId, st.recordId || `CTGOV:${st.nctId}`, st.snapshotDate || today,
          st.tierLabel || '需补充信息', st.matchedCount ?? 0, st.checkedCount ?? 0, st.unknownCount ?? 0,
          JSON.stringify(st.evidence || []), st.statusNote || '登记状态，未核实',
          st.isSaved ? 1 : 0, st.userTrackState ?? '准备问', st.savedOn ?? today, st.note ?? null,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((m) => ({
    key: m.key,
    title: m.title,
    category: m.category,
    unit: m.unit,
    decimals: m.decimals,
    chartMode: m.chart_mode,
    changeMode: m.change_mode,
    color: m.color,
    ctcaeTerm: m.ctcae_term,
    note: m.note,
  }))
}

export function readSubject(db, pr) {
  const key = pr.profile_key
  const genetics = db.prepare('SELECT * FROM brbns_genetics WHERE profile_key = ? AND superseded_by IS NULL ORDER BY specimen_date DESC, rowid').all(key).map((g) => ({
    id: g.id,
    specimenDate: g.specimen_date,
    sampleSource: g.sample_source,
    tekVariantText: g.tek_variant_text,
    vafPct: g.vaf_pct,
    sequencingMethodText: g.sequencing_method_text,
    cutaneousDistribution: JSON.parse(g.cutaneous_distribution_json || '{}'),
    giSegments: JSON.parse(g.gi_segments_json || '[]'),
    extraGiOrgans: JSON.parse(g.extra_gi_organs_json || '[]'),
    transfusionIron: JSON.parse(g.transfusion_iron_json || '{}'),
    licBaseline: JSON.parse(g.lic_baseline_json || '{}'),
    geneticsOrg: g.genetics_org,
    reportRef: g.report_ref,
  }))
  const giEndoscopyAssessments = db.prepare('SELECT * FROM gi_endoscopy_assessments WHERE profile_key = ? AND superseded_by IS NULL ORDER BY assessed_on, rowid').all(key).map((e) => ({
    id: e.id,
    assessedOn: e.assessed_on,
    modality: e.modality,
    giSegments: JSON.parse(e.gi_segments_json || '[]'),
    lesionCount: e.lesion_count,
    largestLesionMm: e.largest_lesion_mm,
    activeBleedFlag: !!e.active_bleed_flag,
    endoscopyNoteVerbatim: e.endoscopy_note_verbatim,
    scanOrg: e.scan_org,
    note: e.note,
  }))
  const treatments = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? AND superseded_by IS NULL ORDER BY start_date, rowid').all(key).map((t) => ({
    id: t.id,
    courseKind: t.course_kind,
    title: t.title,
    regimenText: t.regimen_text,
    startDate: t.start_date,
    endDate: t.end_date,
    sessionCount: t.session_count,
    cycleCount: t.cycle_count,
    cumulativeNote: t.cumulative_note,
    statusText: t.status_text,
    org: t.org,
    note: t.note,
  }))
  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? AND superseded_by IS NULL ORDER BY measured_on, rowid').all(key).map((l) => ({
    id: l.id,
    metricKey: l.metric_key,
    date: l.measured_on,
    carePhase: l.care_phase,
    value: l.value,
    valueText: l.value_text,
    unit: l.unit,
    refLow: l.ref_low,
    refHigh: l.ref_high,
    method: l.method,
    org: l.org,
    reportId: l.report_id,
    private: !!l.is_private,
    note: l.note,
  }))
  const giBleedLogs = db.prepare('SELECT * FROM gi_bleed_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY logged_on, rowid').all(key).map((b) => ({
    id: b.id,
    loggedOn: b.logged_on,
    bleedScore: b.bleed_score,
    fobtResult: b.fobt_result,
    stoolColorNote: b.stool_color_note,
    intussusceptionFlag: !!b.intussusception_flag,
    transfusionUnits: b.transfusion_units,
    emergencyFlag: !!b.emergency_flag,
    note: b.note,
    private: !!b.is_private,
  }))
  const licCoagLogs = db.prepare('SELECT * FROM lic_coag_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY logged_on, rowid').all(key).map((c) => ({
    id: c.id,
    loggedOn: c.logged_on,
    dDimerFeu: c.d_dimer_feu,
    fibrinogenGl: c.fibrinogen_gl,
    hemoglobinGl: c.hemoglobin_gl,
    anticoagRegimenText: c.anticoag_regimen_text,
    phlebolithFlareFlag: !!c.phlebolith_flare_flag,
    periProcFlag: !!c.peri_proc_flag,
    bleedingNote: c.bleeding_note,
    org: c.org,
    note: c.note,
    private: !!c.is_private,
  }))
  const sirolimusTdmLogs = db.prepare('SELECT * FROM sirolimus_tdm_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY assessed_on, rowid').all(key).map((sr) => ({
    id: sr.id,
    assessedOn: sr.assessed_on,
    troughNgMl: sr.trough_ng_ml,
    triglyceridesMmol: sr.triglycerides_mmol,
    doseRegimenText: sr.dose_regimen_text,
    stomatitisNote: sr.stomatitis_note,
    infectionVaxNote: sr.infection_vax_note,
    pcpProphylaxisNote: sr.pcp_prophylaxis_note,
    org: sr.org,
    note: sr.note,
    private: !!sr.is_private,
  }))
  const ironTransfusionLogs = db.prepare('SELECT * FROM iron_transfusion_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY logged_on, rowid').all(key).map((ir) => ({
    id: ir.id,
    loggedOn: ir.logged_on,
    supportKind: ir.support_kind,
    regimenOrUnits: ir.regimen_or_units,
    preHbGl: ir.pre_hb_gl,
    postHbGl: ir.post_hb_gl,
    ferritinNgMl: ir.ferritin_ng_ml,
    fitNote: ir.fit_note,
    org: ir.org,
    note: ir.note,
    private: !!ir.is_private,
  }))
  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((m) => ({
    id: m.id,
    name: m.name,
    schedule: m.schedule_text,
    since: m.since_on,
    note: m.note,
    private: !!m.is_private,
  }))
  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((q) => ({
    id: q.id,
    kind: q.item_kind,
    content: q.content,
    sourceRef: q.source_ref,
    selected: !!q.selected_for_export,
    addedOn: q.added_on,
    answeredOn: q.answered_on,
    private: !!q.is_private,
  }))
  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY noted_on DESC, rowid').all(key).map((f) => ({
    id: f.id,
    kind: f.kind,
    date: f.noted_on,
    topic: f.topic,
    body: f.body,
    author: f.author,
    private: !!f.is_private,
  }))
  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? AND superseded_by IS NULL ORDER BY reported_on DESC, rowid').all(key).map((r) => ({
    id: r.id,
    key: r.report_key,
    title: r.title,
    kind: r.kind,
    date: r.reported_on,
    sourceState: r.source_state,
    finding: r.key_finding,
    private: !!r.is_private,
  }))
  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY rowid').all(key).map((d) => ({
    id: d.id,
    name: d.name,
    type: d.doc_type,
    date: d.doc_date,
    state: d.state,
    private: !!d.is_private,
  }))
  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((h) => ({
    id: h.id,
    name: h.name,
    dept: h.dept,
    contact: h.contact,
  }))
  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(key).map((st) => ({
    nctId: st.nct_id,
    recordId: st.record_id,
    snapshotDate: st.snapshot_date,
    tierLabel: st.tier_label,
    matchedCount: st.matched_count,
    checkedCount: st.checked_count,
    unknownCount: st.unknown_count,
    evidence: JSON.parse(st.evidence_json || '[]'),
    statusNote: st.status_note,
    isSaved: !!st.is_saved,
    userTrackState: st.user_track_state,
    savedOn: st.saved_on,
    note: st.note,
  }))

  let dashKeys = []
  try { dashKeys = JSON.parse(pr.dash_keys || '[]') } catch { dashKeys = [] }
  if (!dashKeys.length) {
    dashKeys = ['HEMOGLOBIN', 'FERRITIN', 'D_DIMER', 'FIBRINOGEN', 'SIROLIMUS_TROUGH', 'TRIGLYCERIDES', 'GI_LESION_COUNT', 'GI_BLEED_SCORE']
  }

  return {
    id: key,
    name: pr.name,
    ageYears: pr.age_years,
    ageGroup: pr.age_group || 'pediatric',
    meta: pr.meta,
    headline: pr.headline,
    anchorDate: pr.anchor_date,
    anchorLabel: pr.anchor_label,
    actionPlan: pr.action_plan,
    dashKeys,
    isDemo: !!pr.is_demo,
    genetics,
    giEndoscopyAssessments,
    treatments,
    labs,
    giBleedLogs,
    licCoagLogs,
    sirolimusTdmLogs,
    ironTransfusionLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
}

export function readBootstrap(db) {
  const seed = loadDemoSeed()
  const rows = db.prepare('SELECT * FROM subjects ORDER BY rowid').all()
  const today = new Date()
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return {
    TODAY: todayText,
    METRIC_GROUPS: seed.METRIC_GROUPS,
    METRIC_DEFS: readMetricDefs(db),
    TRIAL_SNAPSHOT_META: seed.TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: seed.TRIAL_SAMPLES,
    profiles: rows.map((pr) => readSubject(db, pr)),
  }
}

export function bootstrapForExit(db, exit = 'full') {
  const full = readBootstrap(db)
  if (exit === 'dashboard' || exit === 'export' || exit === 'ai') {
    return stripPrivateFromBootstrap(full)
  }
  return full
}

export function readDerivedStatus(db, profileKey, today = '2026-11-25') {
  const pr = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!pr) return null
  const subj = readSubject(db, pr)
  const dayGap = (a, b) => (a && b ? Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / 86400000) : null)
  const publicLabs = filterPublicRecords(subj.labs)
  const latestOf = (k) => publicLabs.filter((l) => l.metricKey === k).sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  return {
    profileKey,
    anchorDays: dayGap(subj.anchorDate, today),
    anchorLabel: subj.anchorLabel || null,
    latestHemoglobin: latestOf('HEMOGLOBIN')?.value ?? null,
    latestFerritin: latestOf('FERRITIN')?.value ?? null,
    latestDDimer: latestOf('D_DIMER')?.value ?? null,
    latestFibrinogen: latestOf('FIBRINOGEN')?.value ?? null,
    latestSirolimusTrough: latestOf('SIROLIMUS_TROUGH')?.value ?? null,
    latestTriglycerides: latestOf('TRIGLYCERIDES')?.value ?? null,
    latestGiLesionCount: latestOf('GI_LESION_COUNT')?.value ?? null,
    latestGiBleedScore: latestOf('GI_BLEED_SCORE')?.value ?? null,
    privateCount: countPrivateRecords(subj),
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, age_group, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
    .map((r) => ({
      profileKey: r.profile_key,
      name: r.name,
      ageYears: r.age_years ?? null,
      ageGroup: r.age_group ?? 'pediatric',
      meta: r.meta ?? null,
      isDemo: !!r.is_demo,
      createdOn: r.created_on ?? null,
    }))
}

export function createSubject(db, { name, meta, ageYears, ageGroup } = {}) {
  const clean = String(name || '').trim()
  if (!clean) throw new Error('请填写档案名（可以是昵称）')
  if (clean.length > 40) throw new Error('档案名太长（≤40 字）')
  const key = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)
  const today = new Date().toISOString().slice(0, 10)
  const grp = ageGroup || (ageYears != null && Number(ageYears) >= 18 ? 'adult' : 'pediatric')
  db.prepare('INSERT INTO subjects (profile_key, name, age_years, age_group, meta, headline, created_on, is_demo) VALUES (?,?,?,?,?,?,?,0)')
    .run(key, clean, ageYears != null ? Number(ageYears) : null, grp, String(meta || '').trim() || null, '个人 BRBNS 随访档案', today)
  return { profileKey: key, name: clean, isDemo: false, records: listSubjects(db) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '')
  const sub = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!sub || sub.is_demo) {
    return { deleted: null, reason: '不存在或演示档案不可删除', records: listSubjects(db) }
  }
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ? AND is_demo = 0').run(key)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  return { deleted: key, records: listSubjects(db) }
}

export function saveHospital(db, { profileKey, name, dept, contact, ver } = {}) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const n = String(name || '').trim()
  if (!n) throw new Error('医院名称为必填')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,?,?)')
    .run(key, n, String(dept || ''), String(contact || ''), Math.max(1, Number(ver) || 1), today)
  return { ok: true, id: Number(info.lastInsertRowid), records: listSubjects(db) }
}

export function addRecord(db, { kind, profileKey, payload = {}, private: isPrivate } = {}) {
  const cleanKey = String(profileKey || '').trim()
  if (!cleanKey) throw new Error('缺少 profileKey')
  const sub = db.prepare('SELECT profile_key FROM subjects WHERE profile_key = ?').get(cleanKey)
  if (!sub) throw new Error('档案不存在：' + cleanKey)
  const P = payload || {}
  const priv = isPrivate ? 1 : 0
  const today = new Date().toISOString().slice(0, 10)
  let info

  if (kind === 'lab') {
    if (!P.date || P.value == null) throw new Error('评估/化验日期与数值为必填项')
    let mKey = P.metricKey
    if (!mKey && P.metric) {
      const mdef = db.prepare('SELECT key FROM metric_defs WHERE key = ? OR title = ?').get(String(P.metric), String(P.metric))
      if (!mdef) throw new Error('未知指标：' + P.metric)
      mKey = mdef.key
    }
    if (!mKey) throw new Error('缺少 metricKey 或 metric')
    info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, unit, ref_low, ref_high, method, org, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, mKey, P.date, P.carePhase ?? null, Number(P.value), P.unit ?? null, P.refLow ?? null, P.refHigh ?? null, P.method ?? null, P.org ?? null, priv, P.note ?? null)
  } else if (kind === 'gi_bleed') {
    if (!P.loggedOn) throw new Error('消化道出血与便潜血日志日期为必填项')
    info = db.prepare(`INSERT INTO gi_bleed_logs
      (profile_key, logged_on, bleed_score, fobt_result, stool_color_note, intussusception_flag, transfusion_units, emergency_flag, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.bleedScore ?? null, P.fobtResult ?? null, P.stoolColorNote ?? null, P.intussusceptionFlag ? 1 : 0, P.transfusionUnits ?? null, P.emergencyFlag ? 1 : 0, P.note ?? null, priv)
  } else if (kind === 'lic_coag') {
    if (!P.loggedOn) throw new Error('LIC 凝血与抗凝日志日期为必填项')
    info = db.prepare(`INSERT INTO lic_coag_logs
      (profile_key, logged_on, d_dimer_feu, fibrinogen_gl, hemoglobin_gl, anticoag_regimen_text, phlebolith_flare_flag, peri_proc_flag, bleeding_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.dDimerFeu ?? null, P.fibrinogenGl ?? null, P.hemoglobinGl ?? null, P.anticoagRegimenText ?? null, P.phlebolithFlareFlag ? 1 : 0, P.periProcFlag ? 1 : 0, P.bleedingNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'sirolimus_tdm') {
    if (!P.assessedOn) throw new Error('西罗莫司 TDM 随访日期为必填项')
    info = db.prepare(`INSERT INTO sirolimus_tdm_logs
      (profile_key, assessed_on, trough_ng_ml, triglycerides_mmol, dose_regimen_text, stomatitis_note, infection_vax_note, pcp_prophylaxis_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.assessedOn, P.troughNgMl ?? null, P.triglyceridesMmol ?? null, P.doseRegimenText ?? null, P.stomatitisNote ?? null, P.infectionVaxNote ?? null, P.pcpProphylaxisNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'iron_transfusion') {
    if (!P.loggedOn) throw new Error('补铁与输血支持日期为必填项')
    info = db.prepare(`INSERT INTO iron_transfusion_logs
      (profile_key, logged_on, support_kind, regimen_or_units, pre_hb_gl, post_hb_gl, ferritin_ng_ml, fit_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.supportKind || 'oral_iron', P.regimenOrUnits ?? null, P.preHbGl ?? null, P.postHbGl ?? null, P.ferritinNgMl ?? null, P.fitNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'gi_endoscopy') {
    if (!P.assessedOn || !P.modality) throw new Error('内镜评估日期与检查方式为必填项')
    info = db.prepare(`INSERT INTO gi_endoscopy_assessments
      (profile_key, assessed_on, modality, gi_segments_json, lesion_count, largest_lesion_mm, active_bleed_flag, endoscopy_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(cleanKey, P.assessedOn, P.modality, JSON.stringify(P.giSegments || []), P.lesionCount ?? null, P.largestLesionMm ?? null, P.activeBleedFlag ? 1 : 0, P.endoscopyNoteVerbatim ?? null, P.scanOrg ?? null, P.note ?? null, priv, today)
  } else if (kind === 'meds') {
    if (!P.name) throw new Error('药名为必填项')
    info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(cleanKey, P.name, P.scheduleText ?? null, P.sinceOn ?? null, P.note ?? null, priv)
  } else if (kind === 'visit_prep' || kind === 'q') {
    if (!P.content && !P.question) throw new Error('问题内容为必填项')
    info = db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, content, source_ref, selected_for_export, added_on, is_private, ver) VALUES (?,?,?,?,1,?,?,1)')
      .run(cleanKey, P.itemKind || 'question', P.content || P.question, P.sourceRef ?? null, P.addedOn ?? today, priv)
  } else if (kind === 'report') {
    if (!P.title) throw new Error('报告标题为必填项')
    info = db.prepare('INSERT INTO reports (profile_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.title, P.kind ?? '医疗报告', P.reportedOn ?? today, P.sourceState ?? '原件已登记', P.keyFinding ?? null, priv, today)
  } else if (kind === 'feelings' || kind === 'feel' || kind === 'family') {
    if (!P.body) throw new Error('感受内容为必填项')
    const feelPriv = isPrivate === false ? 0 : 1
    info = db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
      .run(cleanKey, P.kind || (kind === 'family' ? 'family' : 'feel'), P.notedOn ?? today, P.topic ?? null, P.body, P.author ?? '本人', feelPriv)
  } else if (kind === 'treatment' || kind === 'treat') {
    if (!P.startDate || !P.title) throw new Error('治疗日期与名称为必填项')
    info = db.prepare('INSERT INTO treatment_courses (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count, cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.courseKind || 'sirolimus', P.title, P.regimenText ?? null, P.startDate, P.endDate ?? null, P.sessionCount ?? null, P.cycleCount ?? null, P.cumulativeNote ?? null, P.statusText ?? '进行中', P.org ?? null, P.note ?? null, priv, today)
  } else {
    throw new Error('不支持的记录类型：' + kind)
  }
  return { ok: true, id: Number(info.lastInsertRowid), kind }
}

export { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords }
