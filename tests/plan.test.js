import test from 'node:test'
import assert from 'node:assert/strict'
import {
  initial,
  adjust,
  parseGoal,
  day,
  deadline,
  allocator,
  modePlan,
  active,
} from '../src/plan.js'
import { resource } from '../src/library.js'

test('prompt, dates, explicit deadline beats relative date', () => {
  const p = parseGoal(
    'I have an AP Statistics exam in two weeks covering probability, sampling distributions and confidence intervals. Make at least 30% of my recommended content related to these topics until December 30th.',
    initial,
  )
  assert.deepEqual(
    p.topics.map((t) => t.name),
    ['AP Statistics'],
  )
  assert.equal(p.intensity, 30)
  assert.ok(p.until.endsWith('-12-30'))
  assert.equal(deadline('in two weeks', new Date(2026, 11, 20)), '2027-01-03')
  assert.equal(deadline('until Jan 2', new Date(2026, 11, 20)), '2027-01-02')
  assert.equal(deadline('until Feb 31', new Date(2026, 11, 20)), '')
  assert.equal(active({ ...p, enabled: true, until: day() }), true)
  assert.equal(active({ ...p, enabled: true, until: '2020-01-01' }), false)
})
test('keeps interests and avoids explicit exclusions', () => {
  const p = parseGoal(
    'I want to become more knowledgeable about macroeconomics, investment banking, artificial intelligence and entrepreneurship. Reduce mindless entertainment but keep tennis and Formula 1.',
    initial,
  )
  assert.deepEqual(
    p.topics.map((t) => t.kind),
    ['finance', 'ai', 'startup', 'sports'],
  )
})
test('supports custom searches and explicit allocations', () => {
  const p = parseGoal('40% economics, 35% AI and 25% French', initial)
  assert.deepEqual(
    p.topics.map((t) => t.weight),
    [40, 35, 25],
  )
  assert.equal(resource(p.topics[2], 0).url, 'https://www.youtube.com/results?search_query=French')
})
test('sliders and modes preserve 100 percent', () => {
  let topics = initial.topics
  for (let i = 0; i <= 1000; i++) {
    topics = adjust(topics, i % 6, i % 101)
    assert.equal(topics[i % 6].weight, i % 101)
    assert.equal(
      topics.reduce((n, t) => n + t.weight, 0),
      100,
    )
  }
  for (const m of ['Study', 'Productivity', 'Balanced', 'Relaxation', 'Discovery'])
    assert.equal(
      modePlan(initial, m).topics.reduce((n, t) => n + t.weight, 0),
      100,
    )
})
test('slot pacing stays within half a slot and shares converge', () => {
  for (const intensity of [0, 1, 15, 30, 50, 99, 100]) {
    const next = allocator({ ...initial, intensity })
    const counts = {}
    let num = 0
    for (let i = 1; i <= 2000; i++) {
      const r = next()
      if (r) {
        num++
        counts[r.topic.kind] = (counts[r.topic.kind] || 0) + 1
      }
      assert.ok(Math.abs(num - (i * intensity) / 100) <= 0.500001)
    }
    initial.topics.forEach((t) => assert.equal(counts[t.kind] || 0, (num * t.weight) / 100))
  }
})
test('accepts zero placement and keeps custom subjects without timing text', () => {
  const p = parseGoal('I want to learn French for two weeks. Set 0% of my feed.', initial)
  assert.equal(p.intensity, 0)
  assert.equal(p.topics[0].name, 'French')
  assert.equal(p.topics.length, 1)
})
test('AI rankings accept only matching bundled catalog IDs', () => {
  const ai = [
    {
      name: 'Artificial intelligence',
      weight: 10,
      picks: [99, 0, 7, 6],
      query: 'attention mechanisms',
    },
  ]
  const p = parseGoal('Understand AI', initial, ai)
  assert.deepEqual(p.topics[0].rank, ['eMlx5fFNoYc', 'aircAruvnKk'])
  assert.equal(resource(p.topics[0], 0).url, 'https://www.youtube.com/watch?v=eMlx5fFNoYc')
})
