import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as sas from '../b4/sas.mjs'
import {bossIds} from './fragments.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginLoadoutBattle, restoreLoadoutBattle, resolveLoadoutCard, exchangeLoadoutCard,
  repeatLoadoutDraw, resolveLoadoutTurn, resolveLoadoutMeetingTurn, resolveLoadoutCorrectionTurn
} from './effects.mjs'
import {measureSlots, summarizeSlots} from './slot-audit.mjs'

const party = ['aegis', 'chronos', 'oracle']
const attempt = {campaignId: 'audit', battleId: 'trace'}
const plan = {
  ledger: {campaignId: 'audit', owned: [...bossIds]},
  encounter: {...attempt, mode: 'challenge', bossId: 'sas'}
}
const shield = (target, amount) => ({type: 'shield', target, amount})
const hit = amount => ({type: 'hit', amount})
const order = ['keeper', 'inbox', 'dashboard', 'hallucination', 'query', 'auditor',
  'corporate', 'sas', 'meeting', 'hydra']

// Inject a ward solely in this fixture to exercise every equipped fragment.
// The numerical benchmark below uses only the bosses' own starting states.
function trace(selected, capacity, resume) {
  const p = {...plan, capacity}
  const choice = equipLoadout(p, initialLoadout(p), {...attempt, selected}, 'before-battle')
  assert.equal(choice.reason, selected.length ? 'equipped' : 'already-equipped')
  const setup = {...p, battleId: attempt.battleId, loadout: choice.after}
  const has = id => selected.includes(id)
  const snapshots = []
  const events = []
  let b
  function save(step) {
    assert.ok(step)
    b = resume ? restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(step))) : step
    assert.deepEqual(b, step)
    assert.equal(b.state.capacity, capacity)
    const {capacity: limit, ...state} = b.state
    snapshots.push({...b, state})
    events.push(...b.activations.map(e => e.id))
  }
  const start = beginLoadoutBattle(setup, party, {boss: 160, maxBoss: 160, ward: 4,
    hand: ['Oracle-2', 'a', 'd', 'v', 'r'], pile: ['g', 'u', 'Oracle-1', 'Oracle-0']})
  start.opening = {...sas.start(start.heroes.team.map(h => h.hp)), ward: 4}
  save(start)
  const request = {...attempt, turn: 1, confirmed: true}
  if (has('inbox')) save(exchangeLoadoutCard(setup, b, {...request, key: 'r'}).step)
  save(resolveLoadoutCard(setup, b, 'Oracle-2',
    [...party.map(id => shield(id, 4)), {type: 'draw', amount: 1}]))
  if (has('hallucination')) save(repeatLoadoutDraw(setup, b, {...request, sequence: 1}).step)
  const deck = has('inbox') ? ['g', 'u', 'Oracle-1', 'Oracle-0', 'r'] : ['r', 'g', 'u', 'Oracle-1', 'Oracle-0']
  const dealt = 2 + Number(has('hallucination'))
  assert.deepEqual(b.heroes.hand, ['a', 'd', 'v', ...deck.slice(0, dealt)])
  assert.deepEqual(b.heroes.pile, deck.slice(dealt))
  assert.equal(b.heroes.round.discount, null)
  save(resolveLoadoutCard(setup, b, 'a', [hit(8)]))
  save(resolveLoadoutCard(setup, b, 'd', [hit(7)]))
  const bonus = 2 * has('auditor')
  const guard = 4 + 3 * has('dashboard') + bonus
  const boss = 149 - 3 * has('query')
  assert.deepEqual(b.heroes.team.map(h => h.shield), [guard, 4 + bonus, 6 + bonus])
  assert.equal(b.heroes.energy, Number(has('keeper')))
  assert.equal(b.heroes.boss, boss)
  assert.equal(b.heroes.ward, 0)
  const next = {hand: ['g', 'v', 'a', 'r', 'u'], pile: ['d', 'Oracle-0', 'Oracle-1', 'Oracle-2']}
  if (has('meeting')) request.key = 'v'
  if (has('corporate')) {
    save(resolveLoadoutCorrectionTurn(setup, b, sas, b.opening,
      {...request, from: 'chronos', to: 'aegis', amount: 3}, {}, next).step)
  } else if (has('meeting')) save(resolveLoadoutMeetingTurn(setup, b, sas, b.opening, request, {}, next).step)
  else save(resolveLoadoutTurn(setup, b, sas, b.opening, {}, next))
  const loss = 13 - guard - 3 * has('corporate')
  const losses = () => b.heroes.team.map(h => h.max - h.hp)
  assert.deepEqual(losses(), [loss, 0, 0])
  assert.equal(b.result.fullBlocks, 0)
  assert.equal(b.opening.macro, 0)
  assert.deepEqual(b.heroes.hand, has('meeting') ? ['v', 'g', 'a', 'r', 'u'] : next.hand)
  save(resolveLoadoutCard(setup, b, 'v', [shield('chronos', 8)]))
  save(resolveLoadoutTurn(setup, b, sas, b.opening))
  assert.equal(b.heroes.turn, 3)
  assert.deepEqual(losses(), [loss + 9, 0, 6])
  assert.equal(b.result.fullBlocks, 1)
  assert.equal(b.heroes.boss, boss - 3 * has('hydra'))
  assert.deepEqual(b.heroes.team.map(h => h.shield), [1, 0, 0])
  assert.equal(b.opening.macro, has('sas') ? null : 0)
  assert.equal(b.opening.overflow, 0)
  assert.deepEqual(events, order.filter(has))
  for (const f of b.state.fragments) assert.equal(f.triggeredAt, f.id === 'hydra' ? 2 : 1)
  return snapshots
}

function* selections(limit, chosen = []) {
  yield chosen
  if (chosen.length < limit) {
    for (const id of bossIds) if (!chosen.includes(id)) yield* selections(limit, [...chosen, id])
  }
}

test('B6.1v · all click orders, empty slots and JSON restores match uninterrupted play at each step', () => {
  const reference = new Map()
  const counts = []
  for (const limit of [1, 2, 3]) {
    let count = 0
    for (const choice of selections(limit)) {
      const canonical = bossIds.filter(id => choice.includes(id))
      const key = canonical.join(',')
      if (!reference.has(key)) reference.set(key, trace(canonical, Math.max(1, choice.length), false))
      assert.deepEqual(trace(choice, limit, true), reference.get(key), key)
      count++
    }
    counts.push(count)
  }
  assert.deepEqual(counts, [11, 101, 821])
  assert.equal(reference.size, 176)
})

const cache = new Map()
function measure(returns) {
  if (!cache.has(returns)) cache.set(returns, measureSlots(returns))
  return cache.get(returns)
}

test('B6.1v · only previous wins on progression, all ten on returns, no duplicates or missing groups', () => {
  assert.throws(() => measureSlots('false'), RangeError)
  for (const returns of [false, true]) {
    const {orders, probes, rows} = measure(returns)
    assert.equal(orders, 6)
    assert.equal(rows.length, returns ? 40 : 32)
    assert.equal(probes, returns ? 42240 : 9168)
    const groups = new Set()
    let count = 0
    for (const {id, ally, tier, results} of rows) {
      assert.ok(bossIds.includes(id) && ['oracle', 'ember'].includes(ally) && ['I', 'II'].includes(tier))
      groups.add([id, ally, tier].join('/'))
      const n = returns ? 10 : bossIds.indexOf(id)
      assert.ok(n >= 2)
      const allowed = bossIds.slice(0, n)
      const combinations = 1 + n + n * (n - 1) / 2 + n * (n - 1) * (n - 2) / 6
      assert.equal(results.length, combinations)
      const seen = new Set()
      for (const {selected, loss, damage, blocks, activations} of results) {
        assert.ok(selected.length <= 3)
        assert.deepEqual(selected, allowed.filter(key => selected.includes(key)))
        assert.deepEqual(Object.keys(activations), selected)
        assert.ok(Object.values(activations).every(v => Number.isInteger(v) && v >= 0 && v <= orders))
        assert.ok([loss, damage, blocks].every(v => Number.isSafeInteger(v) && v >= 0))
        seen.add(selected.join(','))
      }
      assert.equal(seen.size, combinations)
      count += orders * combinations
    }
    assert.equal(groups.size, rows.length)
    assert.equal(probes, count)
  }
})

test('B6.1v · distinguish eligibility from actual use and account for each team separately', () => {
  const story = summarizeSlots(measure(false))
  const replay = summarizeSlots(measure(true))
  assert.deepEqual(story.usage.corporate, {equipped: 0, triggered: 0})
  assert.deepEqual(story.usage.query, {equipped: 2760, triggered: 0})
  assert.deepEqual(replay.usage.query, {equipped: 11040, triggered: 1104})
  assert.deepEqual(replay.usage.corporate, {equipped: 11040, triggered: 10164})
  for (const key of bossIds) {
    assert.equal(replay.usage[key].equipped, 11040)
    assert.ok(replay.usage[key].triggered > 0)
  }
  for (const returns of [false, true]) {
    const data = measure(returns)
    for (const ally of ['ember', 'oracle']) {
      const rows = data.rows.filter(row => row.ally === ally)
      const partial = summarizeSlots({...data, rows})
      assert.equal(partial.probes, data.probes / 2)
      const draw = partial.usage.hallucination
      assert.equal(draw.triggered, ally === 'oracle' ? draw.equipped : 0)
    }
  }
})

test('B6.1v · switching to return mode alone never changes a shared loadout', () => {
  const returns = measure(true).rows
  let shared = 0
  for (const row of measure(false).rows) {
    const same = returns.find(r => row.id === r.id && row.ally === r.ally && row.tier === r.tier)
    const lookup = new Map(same.results.map(result => [result.selected.join(','), result]))
    for (const result of row.results) {
      assert.deepEqual(result, lookup.get(result.selected.join(',')))
      shared++
    }
  }
  assert.equal(shared, 1528)
})

test('B6.1v · recompute both priorities over all six orders together and prefer fewer slots on ties', () => {
  for (const returns of [false, true]) {
    for (const row of measure(returns).rows) for (const limit of [0, 1, 2, 3]) {
      const allowed = row.results.filter(r => r.selected.length <= limit)
      const low = Math.min(...allowed.map(r => r.loss))
      const high = Math.max(...allowed.map(r => r.damage))
      for (const [best, candidates] of [
        [row.defense[limit], allowed.filter(r => r.loss === low)],
        [row.offense[limit], allowed.filter(r => r.damage === high)]
      ]) {
        assert.ok(candidates.includes(best))
        assert.equal(best.damage, Math.max(...candidates.map(r => r.damage)))
        assert.equal(best.loss, Math.min(...candidates.map(r => r.loss)))
        const ties = candidates.filter(r => r.damage === best.damage && r.loss === best.loss)
        assert.equal(best.selected.length, Math.min(...ties.map(r => r.selected.length)))
      }
    }
  }
})

test('B6.1v · paired progression, attack and defense trade off even with three slots', () => {
  const data = measure(false)
  const s = summarizeSlots(data)
  assert.equal(s.samples, 192)
  assert.deepEqual(s.both, [32, 4, 6, 6])
  assert.deepEqual(s.defense.map(b => [b.loss, b.damage, b.primary]),
    [[2292, 5636, 0], [1796, 5584, 28], [1540, 5648, 22], [1498, 6432, 7]])
  assert.deepEqual(s.offense.map(b => [b.loss, b.damage, b.primary]),
    [[2292, 5636, 0], [2292, 6800, 32], [2220, 7244, 26], [1836, 7256, 2]])
  const row = data.rows.find(r => r.id === 'auditor' && r.ally === 'ember' && r.tier === 'I')
  assert.deepEqual(row.defense.slice(2).map(b => [b.selected, b.loss, b.damage]),
    [[['inbox', 'dashboard'], 32, 168], [['inbox', 'dashboard', 'meeting'], 32, 264]])
})

test('B6.1v · paired returns, both parties benefit from a third defensive slot', () => {
  const data = measure(true)
  const s = summarizeSlots(data)
  assert.equal(s.samples, 240)
  assert.deepEqual(s.both, [40, 0, 0, 0])
  assert.deepEqual(s.defense.map(b => [b.loss, b.damage, b.primary]),
    [[2678, 7088, 0], [1700, 6636, 40], [950, 6468, 40], [498, 6524, 35]])
  assert.deepEqual(s.offense.map(b => [b.loss, b.damage, b.primary]),
    [[2678, 7088, 0], [2690, 9088, 40], [2598, 9712, 36], [1780, 9820, 8]])
  for (const ally of ['oracle', 'ember']) {
    const rows = data.rows.filter(row => row.ally === ally)
    const totals = summarizeSlots({...data, rows})
    assert.deepEqual(totals.defense.slice(2).map(b => b.loss), ally === 'oracle' ? [472, 254] : [478, 244])
  }
})
