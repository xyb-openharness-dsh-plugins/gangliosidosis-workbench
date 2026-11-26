import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 真实持久化 CRUD：新建档案、写入治疗事件与指标、删除真实档案保护演示档案', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.ok(seeded.profiles >= 2)
    const created = createSubject(db, { name: '测试随访档案', ageYears: 4, meta: '神经节苷脂贮积症工作台 (GM1/GM2)' })
    assert.ok(created.profileKey.startsWith('local-'))
    assert.equal(created.isDemo, false)
    const labRes = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'ENZYME_ACTIVITY_PCT', date: '2026-11-26', value: 1, unit: '%对照', carePhase: '随访期', org: '专科门诊' } })
    assert.equal(labRes.ok, true)
    const trRes = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'nall', title: 'N-乙酰-L-亮氨酸（Aqneursa）口服', startDate: '2026-11-26', regimenText: '改善共济失调与构音吞咽功能，监测胃肠耐受', statusText: '进行中' } })
    assert.equal(trRes.ok, true)
    const hospRes = saveHospital(db, { profileKey: created.profileKey, name: '示例专科中心', dept: '多学科门诊', contact: '3楼' })
    assert.equal(hospRes.ok, true)
    const boot = readBootstrap(db)
    const subj = boot.profiles.find((p) => p.id === created.profileKey)
    assert.ok(subj && subj.labs.length === 1 && subj.treatments.length === 1 && subj.hospitals.length === 1)
    assert.equal(deleteSubject(db, 'demo-gm2-juvenile').deleted, null)
    assert.equal(deleteSubject(db, created.profileKey).deleted, created.profileKey)
  } finally { closeStore(db) }
})
