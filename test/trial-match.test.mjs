import test from 'node:test'
import assert from 'node:assert/strict'
import '../public/trial-match.js'
const trialMatch = globalThis.TRIAL_MATCH

test('trial-match: gangliosidosis trial matches positively and excludes healthy volunteers/vaccines', () => {
  const pos = trialMatch.score({ title: 'Gene Therapy in GM1/GM2 Gangliosidosis Tay-Sachs', conditions: ['Gangliosidosis'], rawStudyType: 'INTERVENTIONAL', overallStatus: 'RECRUITING', hasChinaSite: true, healthyVolunteers: false }, { type: 'interventional', region: 'china' })
  assert.ok(pos.pct >= 80)
  const healthy = trialMatch.score({ title: 'Phase 1 Healthy Volunteers Study', conditions: ['Gangliosidosis'], rawStudyType: 'INTERVENTIONAL', healthyVolunteers: true }, { type: 'interventional' })
  assert.equal(healthy.pct, 0)
  assert.equal(healthy.tier, '硬性条件不满足')
})
