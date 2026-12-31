import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context, outcome} from '../../../v2/live/combat.mjs'
import {beforeKeeperDraw, hydraSteps, keeperSteps, testHydra, testKeeper} from '../../../v2/live/replay.mjs'
import {awardFragment, bossIds, createFragments} from './fragments.mjs'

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
