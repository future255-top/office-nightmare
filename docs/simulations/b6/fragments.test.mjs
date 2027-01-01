import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context, outcome} from '../../../v2/live/combat.mjs'
import {beforeKeeperDraw, hydraSteps, keeperSteps, testHydra, testKeeper} from '../../../v2/live/replay.mjs'
import {awardFragment, bossIds, createFragments, equipFragment, fragmentSlot} from './fragments.mjs'

const order = ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting',
  'auditor', 'hallucination', 'corporate']
const win = (bossId, campaignId = 'A') => ({campaignId, bossId, outcome: 'win', confirmed: true})
const restore = x => JSON.parse(JSON.stringify(x))
const first = () => awardFragment(createFragments('A'), win('hydra')).after

function noGrant(state, event, reason) {
  const before = structuredClone(state)
  const result = awardFragment(state, event)
  assert.deepEqual(result, {after: before, reason, granted: null})
  assert.deepEqual(state, before)
  assert.notEqual(result.after.owned, state.owned)
}

function replay(run, steps) {
  assert.equal(run.seed, 47)
  const ctx = context(run)
  return steps.reduce((s, op) => action(ctx, s, op).after, run.s)
}

test('B6.1a · stable IDs match all ten B4 model exports in audit order', async () => {
  assert.deepEqual(bossIds, order)
  for (const id of order) {
    const model = await import('../b4/' + id + '.mjs')
    assert.ok(model[id].maxHp > 0)
    assert.throws(() => awardFragment(createFragments('A'), win(model[id].name)), RangeError)
  }
})

test('B6.1a · first confirmed Hydra win changes only the fragment ledger', () => {
  const state = createFragments('A')
  assert.deepEqual(state, {campaignId: 'A', owned: []})
  const event = {...win('hydra'), hp: [14, 21, 17], keys: 1, rescues: 1, xp: 8, points: 2}
  assert.deepEqual(awardFragment(state, event), {
    after: {campaignId: 'A', owned: ['hydra']}, granted: 'hydra', reason: 'first-win'
  })
  assert.deepEqual(state.owned, [])
})

test('B6.1a · double confirmation and a new deal, team or display label keep the original win', () => {
  const event = {...win('hydra'), seed: 47, team: ['aegis', 'chronos', 'ember'], name: 'Excel Hydra'}
  const {after} = awardFragment(createFragments('A'), event)
  noGrant(after, event, 'already-owned')
  noGrant(after, {...event, seed: 23, team: ['nox', 'volt', 'hex'], name: 'Hydra'}, 'already-owned')
})

test('B6.1a · preview, active battle, loss and draw grant nothing even with zero boss HP', () => {
  const state = first()
  for (const result of ['active', 'loss', 'draw', 'win']) {
    const event = {...win('keeper'), outcome: result, bossHp: 0}
    noGrant(state, {...event, confirmed: false}, 'preview')
    if (result !== 'win') noGrant(state, event, result)
  }
  assert.deepEqual(awardFragment(state, win('keeper')).after.owned, ['hydra', 'keeper'])
})

test('B6.1a · deal 47, simultaneous Keeper knockout preserves Hydra, winning path grants Keeper', () => {
  const hydra = replay(testHydra(), hydraSteps)
  const draw = replay(testKeeper(0), [...beforeKeeperDraw, 'end'])
  const keeper = replay(testKeeper(), keeperSteps)
  assert.deepEqual([draw.boss, draw.life], [0, [0, 0, 0]])
  assert.deepEqual([hydra, draw, keeper].map(outcome), ['win', 'draw', 'win'])
  const {after} = awardFragment(createFragments('A'), {...win('hydra'), outcome: outcome(hydra)})
  noGrant(after, {...win('keeper'), outcome: outcome(draw)}, 'draw')
  const retry = awardFragment(after, {...win('keeper'), outcome: outcome(keeper)})
  assert.deepEqual(retry, {
    after: {campaignId: 'A', owned: ['hydra', 'keeper']}, granted: 'keeper', reason: 'first-win'
  })
})

test('B6.1a · ten first wins survive JSON and a complete return in reverse order', () => {
  let state = createFragments('A')
  for (const id of order) {
    const result = awardFragment(state, win(id))
    assert.equal(result.granted, id)
    state = restore(result.after)
    noGrant(state, restore(win(id)), 'already-owned')
  }
  for (const id of [...order].reverse()) {
    const result = awardFragment(state, win(id))
    assert.equal(result.granted, null)
    state = result.after
  }
  assert.deepEqual(state, {campaignId: 'A', owned: order})
})

test('B6.1a · a late event cannot award a missing fragment in a new campaign', () => {
  const old = first()
  const fresh = createFragments('B')
  noGrant(fresh, win('hydra', 'A'), 'foreign-campaign')
  const next = awardFragment(fresh, win('hydra', 'B'))
  assert.equal(next.granted, 'hydra')
  noGrant(restore(next.after), win('keeper', 'A'), 'foreign-campaign')
  assert.deepEqual(old, {campaignId: 'A', owned: ['hydra']})
  assert.deepEqual(fresh.owned, [])
})

test('B6.1a · frozen inputs, deterministic calculation, independent results', () => {
  const state = Object.freeze({campaignId: 'A', owned: Object.freeze(['hydra'])})
  const event = Object.freeze({...win('keeper'), team: Object.freeze(['chronos', 'aegis', 'ember'])})
  const one = awardFragment(state, event)
  const two = awardFragment(state, event)
  assert.deepEqual(one, two)
  one.after.owned.length = 0
  assert.deepEqual(two.after.owned, ['hydra', 'keeper'])
  assert.deepEqual(state.owned, ['hydra'])
  noGrant(state, win('hydra'), 'already-owned')
})

test('B6.1a · malformed events and ambiguous campaign IDs fail before any grant', () => {
  const state = first()
  for (const key of Object.keys(win('keeper'))) {
    const incomplete = win('keeper')
    delete incomplete[key]
    assert.throws(() => awardFragment(state, incomplete), RangeError)
  }
  for (const campaignId of ['', ' ', ' A', 'A ', undefined, null, 47, ['A']]) {
    assert.throws(() => createFragments(campaignId), RangeError)
    assert.throws(() => awardFragment(state, {...win('keeper'), campaignId}), RangeError)
  }
  for (const event of [null, [], {}, Object.create(win('keeper')), {bossHp: 0},
    ...['', 'KEEPER', 'keeper ', 'unknown', '__proto__', null, 1, ['keeper']].map(id => win(id)),
    ...[1, 'true', null, undefined].map(confirmed => ({...win('keeper'), confirmed})),
    ...[true, 'victory', 'WIN', undefined, null].map(outcome => ({...win('keeper'), outcome}))]) {
    assert.throws(() => awardFragment(state, event), RangeError)
  }
  assert.deepEqual(state, first())
})

test('B6.1a · damaged or incompatible history is never reset, deduplicated or extended', () => {
  const valid = first()
  for (const state of [null, [], {}, {campaignId: 'A'}, {...valid, campaignId: ''},
    {...valid, unknownHistory: ['keeper']}, ...[null, 'hydra', {}, ['hydra', 'hydra'],
      ['hydra', 'ghost'], ['hydra', null], ['hydra', , 'sas'], [...order, 'hydra']]
      .map(owned => ({...valid, owned}))]) {
    const snapshot = structuredClone(state)
    assert.throws(() => awardFragment(state, win('keeper')), RangeError)
    assert.deepEqual(state, snapshot)
  }
})

test('B6.1a · all 1,024 ownership sets × ten wins, then repeat after restore', () => {
  let grants = 0
  let repeats = 0
  for (let mask = 0; mask < 2 ** order.length; mask++) {
    const owned = order.filter((_, i) => mask & (1 << i)).reverse()
    const state = {campaignId: 'A', owned: Object.freeze(owned)}
    for (const [i, id] of order.entries()) {
      const event = win(id)
      const result = awardFragment(state, event)
      const known = Boolean(mask & (1 << i))
      assert.equal(result.granted, known ? null : id)
      assert.equal(result.reason, known ? 'already-owned' : 'first-win')
      assert.deepEqual(result.after.owned, known ? owned : [...owned, id])
      if (known) repeats++
      else grants++
      noGrant(restore(result.after), event, 'already-owned')
    }
  }
  assert.deepEqual([grants, repeats], [5120, 5120])
})

const choice = (fragmentId, campaignId = 'A') => ({campaignId, fragmentId})
const equip = (state, id) => equipFragment(state, choice(id), 'before-battle')
const unlocked = () => awardFragment(first(), win('keeper')).after

test('B6.1b · only a confirmed Keeper victory opens the slot, with no automatic choice', () => {
  const locked = {unlocked: false, options: [], equipped: null}
  const hydra = first()
  assert.deepEqual(fragmentSlot(createFragments('A')), locked)
  assert.deepEqual(equip(hydra, 'hydra'), {after: hydra, reason: 'locked'})
  const draw = replay(testKeeper(0), [...beforeKeeperDraw, 'end'])
  const victory = replay(testKeeper(), keeperSteps)
  for (const patch of [{confirmed: false}, {campaignId: 'old'}, {outcome: 'active'},
    {outcome: 'loss'}, {outcome: outcome(draw)}]) {
    const result = awardFragment(hydra, {...win('keeper'), ...patch})
    assert.deepEqual(fragmentSlot(result.after), locked)
  }
  const result = awardFragment(hydra, {...win('keeper'), outcome: outcome(victory)})
  assert.deepEqual(fragmentSlot(result.after), {
    unlocked: true, options: ['hydra', 'keeper'], equipped: null
  })
})

test('B6.1b · old JSON restores, repeated selection is idempotent and replacement consumes nothing', () => {
  const old = JSON.parse('{"campaignId":"A","owned":["hydra","keeper"]}')
  const hydra = equip(old, 'hydra')
  assert.deepEqual(hydra, {reason: 'equipped', after: {...old, equipped: 'hydra'}})
  const loaded = restore(hydra.after)
  assert.deepEqual(equip(loaded, 'hydra'), {after: loaded, reason: 'already-equipped'})
  assert.deepEqual(equip(loaded, 'inbox'), {after: loaded, reason: 'not-owned'})
  const keeper = equip(loaded, 'keeper')
  assert.deepEqual(keeper, {reason: 'equipped', after: {...old, equipped: 'keeper'}})
  assert.deepEqual(equip(restore(keeper.after), 'hydra'), hydra)
})

test('B6.1b · a stale choice cannot override the current battle phase or change another campaign', () => {
  const ready = equip(unlocked(), 'hydra').after
  const request = {...choice('keeper'), phase: 'before-battle'}
  for (const phase of ['active', 'finished']) {
    const result = equipFragment(restore(ready), request, phase)
    assert.deepEqual(result, {after: ready, reason: 'not-before-battle'})
  }
  const fresh = {...unlocked(), campaignId: 'B'}
  assert.deepEqual(equipFragment(fresh, request, 'before-battle'),
    {after: fresh, reason: 'foreign-campaign'})
  assert.equal(equipFragment(ready, request, 'before-battle').after.equipped, 'keeper')
})

test('B6.1b · return to Hydra, repeated wins and new rewards preserve the chosen fragment', () => {
  const ready = equip(unlocked(), 'keeper').after
  noGrant(ready, win('hydra'), 'already-owned')
  noGrant(ready, win('keeper'), 'already-owned')
  noGrant(ready, {...win('hydra'), outcome: 'draw'}, 'draw')
  noGrant(ready, {...win('inbox'), confirmed: false}, 'preview')
  const next = awardFragment(ready, win('inbox'))
  assert.deepEqual(fragmentSlot(restore(next.after)), {
    unlocked: true, options: ['hydra', 'keeper', 'inbox'], equipped: 'keeper'
  })
  assert.equal(equip(next.after, 'inbox').after.equipped, 'inbox')
})

test('B6.1b · invalid and multiple choices, missing or invalid phases fail closed', () => {
  const ready = equip(unlocked(), 'hydra').after
  for (const request of [null, {}, win('keeper'), {fragmentId: 'keeper'}, choice('keeper', ''),
    choice('unknown'), choice('Excel Hydra'), choice(null), choice(['hydra', 'hydra']),
    choice(['hydra', 'keeper']), choice({id: 'keeper'})]) {
    assert.throws(() => equipFragment(ready, request, 'before-battle'), RangeError)
  }
  for (const phase of [undefined, null, true, 'win', ['before-battle']]) {
    assert.throws(() => equipFragment(ready, choice('keeper'), phase), RangeError)
  }
  assert.deepEqual(ready, {...unlocked(), equipped: 'hydra'})
})

test('B6.1b · invalid saves cannot be silently fixed by another victory or selection', () => {
  for (const state of [{...first(), equipped: 'hydra'}, {...unlocked(), owned: ['keeper', 'keeper']},
    {...unlocked(), equipped: 'hydra', extra: 'keeper'},
    ...['sas', 'ghost', null, undefined, ['keeper', 'keeper'], ['hydra', 'keeper']]
      .map(equipped => ({...unlocked(), equipped}))]) {
    const before = structuredClone(state)
    assert.throws(() => fragmentSlot(state), RangeError)
    assert.throws(() => equip(state, 'keeper'), RangeError)
    assert.throws(() => awardFragment(state, win('sas')), RangeError)
    assert.deepEqual(state, before)
  }
})

test('B6.1b · option lists and independent calculations cannot mutate frozen input', () => {
  const state = Object.freeze({campaignId: 'A', owned: Object.freeze(['hydra', 'keeper'])})
  const request = Object.freeze(choice('hydra'))
  const firstChoice = equipFragment(state, request, 'before-battle')
  const secondChoice = equipFragment(state, request, 'before-battle')
  assert.deepEqual(firstChoice, secondChoice)
  fragmentSlot(state).options.pop()
  firstChoice.after.owned.pop()
  equip(secondChoice.after, 'hydra').after.owned.pop()
  assert.deepEqual(secondChoice.after, {...unlocked(), equipped: 'hydra'})
  assert.deepEqual(state, unlocked())
})

test('B6.1b · all ownership sets, all ten initial choices and every legal pair after JSON', () => {
  const counts = {locked: 0, 'not-owned': 0, equipped: 0}
  let repeated = 0
  let changed = 0
  for (let mask = 0; mask < 2 ** order.length; mask++) {
    const owned = order.filter((_, i) => mask & (1 << i)).reverse()
    const state = {campaignId: 'A', owned}
    const open = Boolean(mask & 2) // Keeper is the second bit in audit order.
    assert.deepEqual(fragmentSlot(state), {unlocked: open, options: open ? owned : [], equipped: null})
    for (const [i, id] of order.entries()) {
      const result = equip(state, id)
      const reason = !open ? 'locked' : (mask & (1 << i)) ? 'equipped' : 'not-owned'
      assert.equal(result.reason, reason)
      counts[reason]++
      if (reason !== 'equipped') {
        assert.deepEqual(result.after, state)
        continue
      }
      const loaded = restore(result.after)
      assert.deepEqual(loaded, {...state, equipped: id})
      for (const next of owned) {
        const change = equip(loaded, next)
        assert.equal(change.reason, next === id ? 'already-equipped' : 'equipped')
        assert.deepEqual(change.after, {...state, equipped: next})
        if (next === id) repeated++
        else changed++
      }
    }
  }
  assert.deepEqual(counts, {locked: 5120, 'not-owned': 2304, equipped: 2816})
  assert.deepEqual([repeated, changed], [2816, 13824])
})
