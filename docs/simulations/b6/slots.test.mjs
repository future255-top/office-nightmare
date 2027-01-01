import assert from 'node:assert/strict'
import {test} from 'node:test'
import {awardFragment, bossIds, equipFragment, fragmentSlot} from './fragments.mjs'
import {equipLoadout, fragmentLoadouts, initialLoadout, restoreLoadout} from './slots.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard']}
const plan = {ledger, capacity: 2}
const encounter = {campaignId: 'A', mode: 'challenge', bossId: 'hydra', battleId: 'retry-1'}
const finale = {ledger: {campaignId: 'A', owned: bossIds}, capacity: 3, encounter}
const pair = {campaignId: 'A', capacity: 2, selected: ['hydra', 'keeper']}
const json = value => JSON.parse(JSON.stringify(value))
const choose = (scenario, saved, selected, extra = {}, phase = 'before-battle') =>
  equipLoadout(scenario, saved, {campaignId: 'A', battleId: scenario.encounter?.battleId,
    selected, ...extra}, phase)

test('B6.1l · Keeper unlocks selection, not a mandatory second or third fragment', () => {
  const first = {campaignId: 'A', owned: ['hydra']}
  const event = {campaignId: 'A', bossId: 'keeper', outcome: 'win', confirmed: true}
  for (const capacity of [1, 2, 3]) {
    const locked = {ledger: first, capacity}
    const empty = initialLoadout(locked)
    assert.deepEqual(fragmentLoadouts(locked), [])
    assert.deepEqual(choose(locked, empty, ['hydra']), {after: empty, reason: 'locked'})
    const open = {ledger: awardFragment(first, event).after, capacity}
    assert.deepEqual(restoreLoadout(open, json(empty)), empty)
    assert.equal(fragmentLoadouts(open).length, capacity === 1 ? 2 : 3)
    assert.deepEqual(choose(open, empty, ['keeper']).after.selected, ['keeper'])
  }
})

test('B6.1l · legacy equip, re-equip and import preserve one slot and acquisition order', () => {
  for (const id of bossIds) {
    const source = {...finale.ledger, owned: [...bossIds].reverse()}
    const request = {campaignId: 'A', fragmentId: id}
    const original = equipFragment(source, request, 'before-battle').after
    for (const capacity of [1, 2, 3]) {
      const scenario = {...finale, ledger: json(original), capacity}
      const saved = initialLoadout(scenario)
      assert.deepEqual(saved, {campaignId: 'A', capacity, selected: [id]})
      assert.equal(choose(scenario, saved, [id]).reason, 'already-equipped')
      assert.deepEqual(scenario.ledger, original)
      assert.throws(() => fragmentSlot(saved), RangeError)
      assert.throws(() => fragmentSlot({...original, equipped: [id]}), RangeError)
    }
  }
})

test('B6.1l · replace the whole selection, ignore permutations and keep explicit empty saves', () => {
  const scenario = {...plan, ledger: {...ledger, equipped: 'keeper'}}
  const first = choose(scenario, initialLoadout(scenario), ['keeper', 'hydra'])
  assert.deepEqual(first, {after: pair, reason: 'equipped'})
  assert.deepEqual(choose(scenario, json(pair), ['keeper', 'hydra']),
    {after: pair, reason: 'already-equipped'})
  const next = choose(scenario, pair, ['dashboard', 'inbox']).after
  assert.deepEqual(next.selected, ['inbox', 'dashboard'])
  const cleared = choose(scenario, next, [])
  assert.equal(cleared.reason, 'cleared')
  assert.deepEqual(restoreLoadout(scenario, json(cleared.after)).selected, [])
  assert.equal(scenario.ledger.equipped, 'keeper')
})

test('B6.1l · duplicate, missing, excess or foreign choices cannot partially replace a pair', () => {
  for (const [ids, extra, reason] of [
    [['inbox', 'inbox'], {}, 'duplicate'],
    [['inbox', 'query'], {}, 'unavailable'],
    [['hydra', 'keeper', 'inbox'], {capacity: 3}, 'over-capacity'],
    [['inbox'], {campaignId: 'B'}, 'foreign-campaign'],
    [['inbox'], {battleId: 'retry-1'}, 'wrong-battle']
  ]) {
    assert.deepEqual(choose(plan, pair, ids, extra), {after: pair, reason})
  }
  for (const phase of ['active', 'finished']) {
    for (const ids of [[], ['inbox']]) {
      assert.deepEqual(choose(plan, json(pair), ids, {}, phase),
        {after: pair, reason: 'not-before-battle'})
    }
  }
})

test('B6.1l · a return can reuse a saved trio but a previous attempt cannot change it', () => {
  for (const bossId of bossIds) {
    const scenario = {...finale, encounter: {...encounter, bossId}}
    const ids = ['corporate', 'keeper', 'hydra']
    const first = choose(scenario, initialLoadout(scenario), ids).after
    assert.deepEqual(first.selected, ['hydra', 'keeper', 'corporate'])
    const next = {...scenario, encounter: {...scenario.encounter, battleId: 'retry-2'}}
    const saved = restoreLoadout(next, json(first))
    for (const battleId of [undefined, 'retry-1']) {
      assert.deepEqual(choose(next, saved, ['inbox'], {battleId}),
        {after: first, reason: 'wrong-battle'})
    }
    assert.deepEqual(choose(next, saved, ['inbox']).after.selected, ['inbox'])
    assert.deepEqual(awardFragment(next.ledger,
      {campaignId: 'A', bossId, confirmed: true, outcome: 'win'}).after, finale.ledger)
  }
})

test('B6.1l · Corporate needs both the trophy and a valid challenge return', () => {
  const regular = {ledger: finale.ledger, capacity: 3}
  const early = {...plan, encounter}
  for (const scenario of [regular, early]) {
    const saved = initialLoadout(scenario)
    assert.equal(choose(scenario, saved, ['hydra', 'corporate']).reason, 'unavailable')
    assert.throws(() => restoreLoadout(scenario, {...saved, selected: ['corporate']}), RangeError)
  }
  assert.throws(() => initialLoadout({...regular,
    ledger: {...regular.ledger, equipped: 'corporate'}}), RangeError)
  for (const invalid of [{mode: 'story'}, {bossId: 'query'}, {campaignId: 'B'}, {battleId: ' '}]) {
    assert.throws(() => fragmentLoadouts({...early, encounter: {...encounter, ...invalid}}), RangeError)
  }
})

test('B6.1l · damaged saves, incompatible capacity and invalid requests fail closed', () => {
  for (const capacity of [0, -1, 1.5, '2', 4, null, undefined]) {
    assert.throws(() => initialLoadout({...plan, capacity}), RangeError)
  }
  const bad = [null, undefined, [], {}, {...pair, campaignId: 'B'}, {...pair, capacity: 3},
    {...pair, equipped: 'keeper'}, ...[null, 'hydra', ['hydra', 'hydra'], ['query'], ['unknown'],
      ['hydra', 'keeper', 'inbox'], Array(1)].map(selected => ({...pair, selected}))]
  for (const saved of bad) {
    assert.throws(() => restoreLoadout(plan, saved), RangeError)
    assert.throws(() => choose(plan, saved, ['hydra']), RangeError)
  }
  for (const ids of [undefined, 'inbox', ['unknown'], [null], Array(1)]) {
    assert.throws(() => choose(plan, pair, ids), RangeError)
  }
  assert.throws(() => choose(plan, pair, [], {}, 'preview'), RangeError)
  assert.throws(() => restoreLoadout({...plan, ledger: {...ledger, owned: ['keeper']}}, pair), RangeError)
})

test('B6.1l · frozen inputs, enumeration and repeated results are independent', () => {
  const source = Object.freeze({...ledger, owned: Object.freeze([...ledger.owned])})
  const scenario = Object.freeze({...plan, ledger: source})
  const saved = Object.freeze({...pair, selected: Object.freeze([...pair.selected])})
  const request = Object.freeze({campaignId: 'A', selected: Object.freeze(['inbox', 'keeper'])})
  const run = () => equipLoadout(scenario, saved, request, 'before-battle')
  const result = run()
  assert.deepEqual(run(), result)
  result.after.selected.pop()
  choose(scenario, saved, ['query']).after.selected.pop()
  fragmentLoadouts(scenario)[0].pop()
  assert.deepEqual(run().after.selected, ['keeper', 'inbox'])
  assert.deepEqual(saved, pair)
  assert.deepEqual(fragmentLoadouts(scenario), fragmentLoadouts(plan))
})

test('B6.1l · full and partial loadouts at three campaign checkpoints', () => {
  for (const [count, full, nonempty] of [
    [2, [2, 1, 0], [2, 3, 3]],
    [9, [9, 36, 84], [9, 45, 129]],
    [10, [10, 45, 120], [10, 55, 175]]
  ]) {
    for (const capacity of [1, 2, 3]) {
      const scenario = {ledger: {campaignId: 'A', owned: bossIds.slice(0, count)}, capacity}
      if (count === 10) scenario.encounter = encounter
      const sets = fragmentLoadouts(scenario)
      assert.equal(sets.filter(set => set.length === capacity).length, full[capacity - 1])
      assert.equal(sets.length, nonempty[capacity - 1])
    }
  }
})

test('B6.1l · all 720 click orders map to exactly 120 trios with no duplicate confirmations', () => {
  const counts = new Map()
  for (const a of bossIds) for (const b of bossIds) for (const c of bossIds) {
    if (a === b || b === c || a === c) continue
    const first = choose(finale, initialLoadout(finale), [a, b, c])
    assert.equal(first.reason, 'equipped')
    const key = first.after.selected.join()
    counts.set(key, (counts.get(key) ?? 0) + 1)
    assert.deepEqual(choose(finale, json(first.after), [c, a, b]),
      {after: first.after, reason: 'already-equipped'})
  }
  assert.equal(counts.size, 120)
  assert.ok([...counts.values()].every(count => count === 6))
})

test('B6.1l · independent bit masks for 1,024 ledgers, all capacities and every legal selection', () => {
  const ids = mask => bossIds.filter((_, i) => mask & (1 << i))
  const masks = Array.from({length: 1024}, (_, mask) => mask)
  const totals = []
  for (const capacity of [1, 2, 3]) {
    const candidates = masks.filter(m => m && ids(m).length <= capacity)
    for (const returning of [false, true]) {
      let total = 0
      for (const mask of masks) {
        if (returning && !mask) continue // No defeated boss to revisit.
        const owned = ids(mask).reverse()
        const scenario = {ledger: {campaignId: 'A', owned}, capacity}
        if (returning) scenario.encounter = {...encounter, bossId: owned[0]}
        // Keeper is bit 1. Corporate is bit 9 and requires a return.
        const allowed = mask & 2 ? mask & (returning ? 1023 : 511) : 0
        const expected = candidates.filter(m => (m & allowed) === m).map(ids)
        const actual = fragmentLoadouts(scenario)
        assert.deepEqual(actual.map(a => a.join()).sort(), expected.map(a => a.join()).sort())
        const empty = initialLoadout(scenario)
        for (const selected of expected) {
          const result = choose(scenario, empty, [...selected].reverse())
          assert.equal(result.reason, 'equipped')
          assert.deepEqual(restoreLoadout(scenario, json(result.after)),
            {campaignId: 'A', capacity, selected})
          total++
        }
      }
      totals.push(total)
    }
  }
  assert.deepEqual(totals, [2560, 2816, 8192, 9728, 15360, 19712])
})
