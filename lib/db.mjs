/**
 * 小苷宝 GanglioPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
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
  'lab_results', 'ganglio_enzyme_genetics', 'neuro_fundus_mri_assessments', 'treatment_courses',
  'swallow_airway_logs', 'seizure_myoclonus_logs', 'srt_nall_safety_logs', 'nutrition_peg_logs',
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
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.discrete ? 'discrete' : 'curve', m.changeMode || 'pct',
        m.color || '#0284c7', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubj = db.prepare(`INSERT INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insGenetics = db.prepare(`INSERT INTO ganglio_enzyme_genetics
      (profile_key, ganglio_type, clinical_onset_form, causal_gene, allele_1_variant, allele_2_variant, zygosity_note, enzyme_name, enzyme_substrate, enzyme_value_text, residual_pct, tested_on, lab_org, doctor_verbatim, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insNeuro = db.prepare(`INSERT INTO neuro_fundus_mri_assessments
      (profile_key, assessed_on, modality, cherry_red_spot, mri_cerebellar_thalamic, skeletal_cardiac_note, vfss_swallow_note, bulbar_airway_status, doctor_verbatim, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTreat = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, route, start_date, end_date, session_count, cycle_count, safety_check_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insSwallow = db.prepare(`INSERT INTO swallow_airway_logs
      (profile_key, logged_on, iddsi_level, feeding_route, meal_duration_min, resting_spo2, feeding_spo2, cough_choke_flag, suction_count, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1)`)
    const insSeizure = db.prepare(`INSERT INTO seizure_myoclonus_logs
      (profile_key, occurred_on, seizure_type, acoustic_trigger_flag, duration_sec, monthly_count_est, rescue_med_used, sodium_blocker_guard, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,0,1)`)
    const insSrtSafety = db.prepare(`INSERT INTO srt_nall_safety_logs
      (profile_key, logged_on, regimen_name, stool_freq_per_day, low_disaccharide_diet, tremor_neuropathy_note, dl_leucine_excluded_check, lots_psych_card_check, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,0,1)`)
    const insNutrition = db.prepare(`INSERT INTO nutrition_peg_logs
      (profile_key, logged_on, weight_kg, height_cm, weight_z_score, kcal_per_day, peg_tube_status, stoma_skin_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,0,1)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)`)
    const insRep = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, is_private, created_on) VALUES (?,?,?,?,?,?,?)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,?,0,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)`)
    const insVp = db.prepare(`INSERT INTO viewpoints
      (profile_key, scope, body, author, is_private, ver) VALUES (?,?,?,?,0,1)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver) VALUES (?,?,?,?,0,1)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count, evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    const insSecTitle = db.prepare(`INSERT OR REPLACE INTO section_titles
      (profile_key, key, title, ord) VALUES (?,?,?,?)`)
    const insGrpTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)

    const today = seed.TODAY || new Date().toISOString().slice(0, 10)

    for (const p of (seed.profiles || [])) {
      insSubj.run(
        p.id, p.name, p.ageYears ?? null, p.meta ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        p.dashKeys ? JSON.stringify(p.dashKeys) : null, today,
      )
      Object.entries(p.sectionTitles || {}).forEach(([k, v], i) => insSecTitle.run(p.id, k, String(v), i))
      Object.entries(p.metricGroupTitles || {}).forEach(([k, v], i) => insGrpTitle.run(p.id, k, String(v), i))

      for (const g of (p.ganglioGenetics || [])) {
        insGenetics.run(
          p.id, g.ganglioType || 'GM1', g.clinicalOnsetForm || '少年型(IIb型)', g.causalGene || 'GLB1',
          g.allele1Variant ?? null, g.allele2Variant ?? null, g.zygosityNote ?? null,
          g.enzymeName ?? null, g.enzymeSubstrate ?? null, g.enzymeValueText ?? null,
          g.residualPct ?? null, g.testedOn ?? null, g.labOrg ?? null, g.doctorVerbatim ?? null, today,
        )
      }
      for (const n of (p.neuroAssessments || [])) {
        insNeuro.run(
          p.id, n.assessedOn || today, n.modality || '头颅MRI+MRS', n.cherryRedSpot ?? null,
          n.mriCerebellarThalamic ?? null, n.skeletalCardiacNote ?? null, n.vfssSwallowNote ?? null,
          n.bulbarAirwayStatus ?? null, n.doctorVerbatim ?? null, n.org ?? null, n.note ?? null, today,
        )
      }
      for (const t of (p.treatments || [])) {
        insTreat.run(
          p.id, t.courseKind || 'nall', t.title, t.regimenText ?? null, t.route ?? null,
          t.startDate || today, t.endDate ?? null, t.sessionCount ?? null, t.cycleCount ?? null,
          t.safetyCheckNote ?? null, t.statusText ?? '进行中', t.org ?? null, t.note ?? null, today,
        )
      }
      for (const s of (p.swallowLogs || [])) {
        insSwallow.run(
          p.id, s.loggedOn || today, s.iddsiLevel ?? null, s.feedingRoute ?? null,
          s.mealDurationMin ?? null, s.restingSpo2 ?? null, s.feedingSpo2 ?? null,
          s.coughChokeFlag ? 1 : 0, s.suctionCount ?? 0, s.note ?? null,
        )
      }
      for (const sz of (p.seizureLogs || [])) {
        insSeizure.run(
          p.id, sz.occurredOn || today, sz.seizureType || '听觉惊吓肌阵挛',
          sz.acousticTriggerFlag ? 1 : 0, sz.durationSec ?? null, sz.monthlyCountEst ?? null,
          sz.rescueMedUsed ?? null, sz.sodiumBlockerGuard === false ? 0 : 1, sz.note ?? null,
        )
      }
      for (const sr of (p.srtNallLogs || [])) {
        insSrtSafety.run(
          p.id, sr.loggedOn || today, sr.regimenName || 'N-乙酰-L-亮氨酸',
          sr.stoolFreqPerDay ?? null, sr.lowDisaccharideDiet === false ? 0 : 1,
          sr.tremorNeuropathyNote ?? null, sr.dlLeucineExcludedCheck === false ? 0 : 1,
          sr.lotsPsychCardCheck === false ? 0 : 1, sr.note ?? null,
        )
      }
      for (const nu of (p.nutritionLogs || [])) {
        insNutrition.run(
          p.id, nu.loggedOn || today, nu.weightKg ?? null, nu.heightCm ?? null,
          nu.weightZScore ?? null, nu.kcalPerDay ?? null, nu.pegTubeStatus ?? null,
          nu.stomaSkinNote ?? null, nu.note ?? null,
        )
      }
      for (const l of (p.labs || [])) {
        insLab.run(
          p.id, l.metric, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null, l.org ?? null,
          l.isPrivate ? 1 : 0, l.note ?? null,
        )
      }
      for (const m of (p.meds || [])) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.sinceOn ?? null, m.note ?? null, m.isPrivate ? 1 : 0)
      }
      for (const h of (p.hospitals || [])) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, today)
      }
      for (const r of (p.reports || [])) {
        insRep.run(
          p.id, r.id ?? null, r.title, r.kind ?? null, r.date ?? null,
          r.sourceState ?? null, r.keyFinding ?? null, r.isPrivate ? 1 : 0, today,
        )
      }
      for (const d of (p.docs || [])) {
        insDoc.run(p.id, d.name, d.type ?? null, d.date ?? null, d.state ?? null, d.isPrivate ? 1 : 0, today)
      }
      for (const q of (p.questions || [])) {
        insVisit.run(
          p.id, q.itemKind || 'question', q.text, q.sourceRef ?? null,
          q.addedOn ?? today, q.answeredOn ?? null,
        )
      }
      for (const f of (p.feelings || [])) {
        insFeel.run(
          p.id, f.kind || 'feel', f.date || today, f.topic ?? null,
          f.body, f.author ?? '家长', f.isPrivate === false ? 0 : 1,
        )
      }
      for (const v of (p.viewpoints || [])) {
        insVp.run(p.id, v.scope ?? null, v.body, v.author ?? null)
      }
      if (p.facts && typeof p.facts === 'object') {
        for (const [fk, fv] of Object.entries(p.facts)) {
          insFact.run(p.id, fk, String(fv ?? ''), today)
        }
      }
      for (const tr of (p.savedTrials || [])) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || tr.nctId, tr.snapshotDate || '2026-11-26',
          tr.tierLabel || '需补充信息', tr.matchedCount ?? 0, tr.checkedCount ?? 0, tr.unknownCount ?? 0,
          tr.evidence ? JSON.stringify(tr.evidence) : null, tr.statusNote || '登记状态，未核实',
          tr.isSaved ? 1 : 0, tr.userTrackState ?? '准备问', tr.savedOn ?? today, tr.note ?? null,
        )
      }
    }

    db.prepare(`INSERT OR REPLACE INTO app_setting (key, value, updated_at) VALUES ('today', ?, datetime('now'))`).run(today)
    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function hydrateProfile(db, row) {
  const key = row.profile_key
  const sectionTitles = {}
  for (const r of db.prepare('SELECT key, title FROM section_titles WHERE profile_key = ? ORDER BY ord').all(key)) {
    sectionTitles[r.key] = r.title
  }
  const metricGroupTitles = {}
  for (const r of db.prepare('SELECT category, title FROM metric_group_titles WHERE profile_key = ? ORDER BY ord').all(key)) {
    metricGroupTitles[r.category] = r.title
  }

  const ganglioGenetics = db.prepare('SELECT * FROM ganglio_enzyme_genetics WHERE profile_key = ? AND superseded_by IS NULL ORDER BY tested_on DESC, rowid').all(key).map((g) => ({
    id: g.id,
    ganglioType: g.ganglio_type,
    clinicalOnsetForm: g.clinical_onset_form,
    causalGene: g.causal_gene,
    allele1Variant: g.allele_1_variant,
    allele2Variant: g.allele_2_variant,
    zygosityNote: g.zygosity_note,
    enzymeName: g.enzyme_name,
    enzymeSubstrate: g.enzyme_substrate,
    enzymeValueText: g.enzyme_value_text,
    residualPct: g.residual_pct,
    testedOn: g.tested_on,
    labOrg: g.lab_org,
    doctorVerbatim: g.doctor_verbatim,
    isPrivate: !!g.is_private,
  }))

  const neuroAssessments = db.prepare('SELECT * FROM neuro_fundus_mri_assessments WHERE profile_key = ? AND superseded_by IS NULL ORDER BY assessed_on DESC, rowid').all(key).map((n) => ({
    id: n.id,
    assessedOn: n.assessed_on,
    modality: n.modality,
    cherryRedSpot: n.cherry_red_spot,
    mriCerebellarThalamic: n.mri_cerebellar_thalamic,
    skeletalCardiacNote: n.skeletal_cardiac_note,
    vfssSwallowNote: n.vfss_swallow_note,
    bulbarAirwayStatus: n.bulbar_airway_status,
    doctorVerbatim: n.doctor_verbatim,
    org: n.org,
    note: n.note,
    isPrivate: !!n.is_private,
  }))

  const treatments = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? AND superseded_by IS NULL ORDER BY start_date DESC, rowid').all(key).map((t) => ({
    id: t.id,
    courseKind: t.course_kind,
    title: t.title,
    regimenText: t.regimen_text,
    route: t.route,
    startDate: t.start_date,
    endDate: t.end_date,
    sessionCount: t.session_count,
    cycleCount: t.cycle_count,
    safetyCheckNote: t.safety_check_note,
    statusText: t.status_text,
    org: t.org,
    note: t.note,
    isPrivate: !!t.is_private,
  }))

  const swallowLogs = db.prepare('SELECT * FROM swallow_airway_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY logged_on DESC, rowid').all(key).map((s) => ({
    id: s.id,
    loggedOn: s.logged_on,
    iddsiLevel: s.iddsi_level,
    feedingRoute: s.feeding_route,
    mealDurationMin: s.meal_duration_min,
    restingSpo2: s.resting_spo2,
    feedingSpo2: s.feeding_spo2,
    coughChokeFlag: !!s.cough_choke_flag,
    suctionCount: s.suction_count,
    note: s.note,
    isPrivate: !!s.is_private,
  }))

  const seizureLogs = db.prepare('SELECT * FROM seizure_myoclonus_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY occurred_on DESC, rowid').all(key).map((sz) => ({
    id: sz.id,
    occurredOn: sz.occurred_on,
    seizureType: sz.seizure_type,
    acousticTriggerFlag: !!sz.acoustic_trigger_flag,
    durationSec: sz.duration_sec,
    monthlyCountEst: sz.monthly_count_est,
    rescueMedUsed: sz.rescue_med_used,
    sodiumBlockerGuard: !!sz.sodium_blocker_guard,
    note: sz.note,
    isPrivate: !!sz.is_private,
  }))

  const srtNallLogs = db.prepare('SELECT * FROM srt_nall_safety_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY logged_on DESC, rowid').all(key).map((sr) => ({
    id: sr.id,
    loggedOn: sr.logged_on,
    regimenName: sr.regimen_name,
    stoolFreqPerDay: sr.stool_freq_per_day,
    lowDisaccharideDiet: !!sr.low_disaccharide_diet,
    tremorNeuropathyNote: sr.tremor_neuropathy_note,
    dlLeucineExcludedCheck: !!sr.dl_leucine_excluded_check,
    lotsPsychCardCheck: !!sr.lots_psych_card_check,
    note: sr.note,
    isPrivate: !!sr.is_private,
  }))

  const nutritionLogs = db.prepare('SELECT * FROM nutrition_peg_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY logged_on DESC, rowid').all(key).map((nu) => ({
    id: nu.id,
    loggedOn: nu.logged_on,
    weightKg: nu.weight_kg,
    heightCm: nu.height_cm,
    weightZScore: nu.weight_z_score,
    kcalPerDay: nu.kcal_per_day,
    pegTubeStatus: nu.peg_tube_status,
    stomaSkinNote: nu.stoma_skin_note,
    note: nu.note,
    isPrivate: !!nu.is_private,
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? AND superseded_by IS NULL ORDER BY measured_on, rowid').all(key).map((l) => ({
    id: l.id,
    metric: l.metric_key,
    date: l.measured_on,
    carePhase: l.care_phase,
    value: l.value,
    valueText: l.value_text,
    unit: l.unit,
    refLow: l.ref_low,
    refHigh: l.ref_high,
    method: l.method,
    org: l.org,
    note: l.note,
    isPrivate: !!l.is_private,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((m) => ({
    id: m.id, name: m.name, schedule: m.schedule_text, sinceOn: m.since_on, note: m.note, isPrivate: !!m.is_private,
  }))
  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((h) => ({
    id: h.id, name: h.name, dept: h.dept, contact: h.contact,
  }))
  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? AND superseded_by IS NULL ORDER BY reported_on DESC, rowid').all(key).map((r) => ({
    id: r.report_key || ('rep-' + r.id), title: r.title, kind: r.kind, date: r.reported_on, sourceState: r.source_state, keyFinding: r.key_finding, isPrivate: !!r.is_private,
  }))
  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY rowid').all(key).map((d) => ({
    id: d.id, name: d.name, type: d.doc_type, date: d.doc_date, state: d.state, isPrivate: !!d.is_private,
  }))
  const questions = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((q) => ({
    id: q.id, itemKind: q.item_kind, text: q.content, sourceRef: q.source_ref, selectedForExport: !!q.selected_for_export, addedOn: q.added_on, answeredOn: q.answered_on, isPrivate: !!q.is_private,
  }))
  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY noted_on DESC, rowid').all(key).map((f) => ({
    id: f.id, kind: f.kind, date: f.noted_on, topic: f.topic, body: f.body, author: f.author, isPrivate: !!f.is_private,
  }))
  const viewpoints = db.prepare('SELECT * FROM viewpoints WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((v) => ({
    id: v.id, scope: v.scope, body: v.body, author: v.author, isPrivate: !!v.is_private,
  }))

  const facts = {}
  for (const f of db.prepare('SELECT fact_key, fact_value FROM profile_facts WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key)) {
    facts[f.fact_key] = f.fact_value
  }
  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(key).map((t) => ({
    nctId: t.nct_id,
    recordId: t.record_id,
    snapshotDate: t.snapshot_date,
    tierLabel: t.tier_label,
    matchedCount: t.matched_count,
    checkedCount: t.checked_count,
    unknownCount: t.unknown_count,
    evidence: t.evidence_json ? JSON.parse(t.evidence_json) : [],
    statusNote: t.status_note,
    isSaved: !!t.is_saved,
    userTrackState: t.user_track_state,
    savedOn: t.saved_on,
    note: t.note,
  }))

  return {
    id: key,
    name: row.name,
    ageYears: row.age_years ?? null,
    meta: row.meta,
    headline: row.headline,
    anchorDate: row.anchor_date,
    anchorLabel: row.anchor_label,
    actionPlan: row.action_plan,
    dashKeys: row.dash_keys ? JSON.parse(row.dash_keys) : null,
    isDemo: !!row.is_demo,
    sectionTitles,
    metricGroupTitles,
    ganglioGenetics,
    neuroAssessments,
    treatments,
    swallowLogs,
    seizureLogs,
    srtNallLogs,
    nutritionLogs,
    labs,
    meds,
    hospitals,
    reports,
    docs,
    questions,
    feelings,
    viewpoints,
    facts,
    savedTrials,
  }
}

export function readBootstrap(db) {
  const todayRow = db.prepare("SELECT value FROM app_setting WHERE key = 'today'").get()
  const TODAY = todayRow?.value || new Date().toISOString().slice(0, 10)
  const METRIC_DEFS = db.prepare('SELECT * FROM metric_defs ORDER BY ord').all().map((m) => ({
    key: m.key,
    title: m.title,
    category: m.category,
    unit: m.unit,
    decimals: m.decimals,
    discrete: m.chart_mode === 'discrete',
    isDiscrete: m.chart_mode === 'discrete',
    changeMode: m.change_mode,
    color: m.color,
    ctcaeTerm: m.ctcae_term,
    note: m.note,
  }))

  const METRIC_GROUPS = [
    { key: 'enzyme_substrate', title: '一、酶学缺陷与底物贮积', metrics: METRIC_DEFS.filter((m) => m.category === 'enzyme_substrate') },
    { key: 'neuro_axon', title: '二、轴突损伤与体液标志', metrics: METRIC_DEFS.filter((m) => m.category === 'neuro_axon') },
    { key: 'motor_swallow', title: '三、运动共济与吞咽气道', metrics: METRIC_DEFS.filter((m) => m.category === 'motor_swallow') },
    { key: 'seizure_nutrition', title: '四、惊吓癫痫与营养生长', metrics: METRIC_DEFS.filter((m) => m.category === 'seizure_nutrition') },
  ]

  const rows = db.prepare('SELECT * FROM subjects ORDER BY is_demo DESC, rowid').all()
  const profiles = rows.map((r) => hydrateProfile(db, r))
  return { TODAY, METRIC_DEFS, METRIC_GROUPS, profiles }
}

export function bootstrapForExit(db, exit = 'export') {
  return stripPrivateFromBootstrap(readBootstrap(db), exit)
}

function dayGap(a, b) {
  if (!a || !b) return null
  const t1 = Date.parse(a), t2 = Date.parse(b)
  if (!Number.isFinite(t1) || !Number.isFinite(t2)) return null
  return Math.round((t2 - t1) / 86400000)
}

export function readDerivedStatus(db, profileKey, todayArg) {
  const boot = readBootstrap(db)
  const today = todayArg || boot.TODAY
  const subj = boot.profiles.find((p) => p.id === profileKey)
  if (!subj) return null
  const pubLabs = filterPublicRecords(subj.labs)
  const latestOf = (metric) => {
    const arr = pubLabs.filter((l) => l.metric === metric && l.date).sort((x, y) => x.date.localeCompare(y.date))
    return arr[arr.length - 1] || null
  }
  return {
    profileKey,
    anchorDays: dayGap(subj.anchorDate, today),
    anchorLabel: subj.anchorLabel || null,
    latestEnzymeActivityPct: latestOf('ENZYME_ACTIVITY_PCT')?.value ?? null,
    latestLysoGm: latestOf('LYSO_GM_BIOMARKER')?.value ?? null,
    latestSerumNfl: latestOf('SERUM_NFL')?.value ?? null,
    latestAst: latestOf('AST_CSF_MARK')?.value ?? null,
    latestSaraScore: latestOf('SARA_MOTOR_SCORE')?.value ?? null,
    latestSwallowSpo2: latestOf('SWALLOW_SPO2')?.value ?? null,
    latestMonthlySeizures: latestOf('MONTHLY_SEIZURES')?.value ?? null,
    latestWeightZScore: latestOf('WEIGHT_Z_SCORE')?.value ?? null,
    privateCount: countPrivateRecords(subj),
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
    .map((r) => ({
      profileKey: r.profile_key,
      name: r.name,
      ageYears: r.age_years ?? null,
      meta: r.meta ?? null,
      isDemo: !!r.is_demo,
      createdOn: r.created_on ?? null,
    }))
}

export function createSubject(db, { name, meta, ageYears } = {}) {
  const clean = String(name || '').trim()
  if (!clean) throw new Error('请填写档案名（可以是昵称）')
  if (clean.length > 40) throw new Error('档案名太长（≤40 字）')
  const key = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)
  const today = new Date().toISOString().slice(0, 10)
  db.prepare('INSERT INTO subjects (profile_key, name, age_years, meta, headline, created_on, is_demo) VALUES (?,?,?,?,?,?,0)')
    .run(key, clean, ageYears != null ? Number(ageYears) : null, String(meta || '').trim() || null, '个人 GM1/GM2 随访档案', today)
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
  } else if (kind === 'swallow_airway') {
    if (!P.loggedOn) throw new Error('吞咽与气道安全日志日期为必填项')
    info = db.prepare(`INSERT INTO swallow_airway_logs
      (profile_key, logged_on, iddsi_level, feeding_route, meal_duration_min, resting_spo2, feeding_spo2, cough_choke_flag, suction_count, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.iddsiLevel ?? null, P.feedingRoute ?? null, P.mealDurationMin ?? null, P.restingSpo2 ?? null, P.feedingSpo2 ?? null, P.coughChokeFlag ? 1 : 0, P.suctionCount ?? 0, P.note ?? null, priv)
  } else if (kind === 'seizure_myoclonus') {
    if (!P.occurredOn) throw new Error('惊吓肌阵挛与癫痫发作日期为必填项')
    info = db.prepare(`INSERT INTO seizure_myoclonus_logs
      (profile_key, occurred_on, seizure_type, acoustic_trigger_flag, duration_sec, monthly_count_est, rescue_med_used, sodium_blocker_guard, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.occurredOn, P.seizureType || '听觉惊吓肌阵挛', P.acousticTriggerFlag ? 1 : 0, P.durationSec ?? null, P.monthlyCountEst ?? null, P.rescueMedUsed ?? null, P.sodiumBlockerGuard === false ? 0 : 1, P.note ?? null, priv)
  } else if (kind === 'srt_nall_safety') {
    if (!P.loggedOn) throw new Error('药物耐受与安全核对日期为必填项')
    info = db.prepare(`INSERT INTO srt_nall_safety_logs
      (profile_key, logged_on, regimen_name, stool_freq_per_day, low_disaccharide_diet, tremor_neuropathy_note, dl_leucine_excluded_check, lots_psych_card_check, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.regimenName || 'N-乙酰-L-亮氨酸', P.stoolFreqPerDay ?? null, P.lowDisaccharideDiet === false ? 0 : 1, P.tremorNeuropathyNote ?? null, P.dlLeucineExcludedCheck === false ? 0 : 1, P.lotsPsychCardCheck === false ? 0 : 1, P.note ?? null, priv)
  } else if (kind === 'nutrition_peg') {
    if (!P.loggedOn) throw new Error('营养与胃造瘘日志日期为必填项')
    info = db.prepare(`INSERT INTO nutrition_peg_logs
      (profile_key, logged_on, weight_kg, height_cm, weight_z_score, kcal_per_day, peg_tube_status, stoma_skin_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.weightKg ?? null, P.heightCm ?? null, P.weightZScore ?? null, P.kcalPerDay ?? null, P.pegTubeStatus ?? null, P.stomaSkinNote ?? null, P.note ?? null, priv)
  } else if (kind === 'neuro_fundus_mri') {
    if (!P.assessedOn || !P.modality) throw new Error('神经影像/眼底/吞咽造影日期与检查项目为必填项')
    info = db.prepare(`INSERT INTO neuro_fundus_mri_assessments
      (profile_key, assessed_on, modality, cherry_red_spot, mri_cerebellar_thalamic, skeletal_cardiac_note, vfss_swallow_note, bulbar_airway_status, doctor_verbatim, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(cleanKey, P.assessedOn, P.modality, P.cherryRedSpot ?? null, P.mriCerebellarThalamic ?? null, P.skeletalCardiacNote ?? null, P.vfssSwallowNote ?? null, P.bulbarAirwayStatus ?? null, P.doctorVerbatim ?? null, P.org ?? null, P.note ?? null, priv, today)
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
      .run(cleanKey, P.kind || (kind === 'family' ? 'family' : 'feel'), P.notedOn ?? today, P.topic ?? null, P.body, P.author ?? '家长', feelPriv)
  } else if (kind === 'treatment' || kind === 'treat') {
    if (!P.startDate || !P.title) throw new Error('治疗日期与名称为必填项')
    info = db.prepare('INSERT INTO treatment_courses (profile_key, course_kind, title, regimen_text, route, start_date, end_date, session_count, cycle_count, safety_check_note, status_text, org, note, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.courseKind || 'nall', P.title, P.regimenText ?? null, P.route ?? null, P.startDate, P.endDate ?? null, P.sessionCount ?? null, P.cycleCount ?? null, P.safetyCheckNote ?? null, P.statusText ?? '进行中', P.org ?? null, P.note ?? null, priv, today)
  } else {
    throw new Error('不支持的记录类型：' + kind)
  }
  return { ok: true, id: Number(info.lastInsertRowid), kind }
}

export { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords }
