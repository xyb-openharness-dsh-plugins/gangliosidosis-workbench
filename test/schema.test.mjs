import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('Schema 迁移建立 25 张 GM1/GM2 规范表', () => {
  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    assert.equal(tables.length, 25)
    for (const req of ['subjects', 'ganglio_enzyme_genetics', 'neuro_fundus_mri_assessments', 'treatment_courses', 'swallow_airway_logs', 'seizure_myoclonus_logs', 'srt_nall_safety_logs', 'nutrition_peg_logs', 'trials_matches']) {
      assert.ok(tables.includes(req), `缺少表 ${req}`)
    }
  } finally {
    closeStore(db)
  }
})
