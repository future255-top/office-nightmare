import assert from 'node:assert/strict'
import {test} from 'node:test'
import {resolveCard, ultimate} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import * as query from '../b4/query.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginFragmentBattle, resolveFragmentCard, beginLoadoutBattle, restoreLoadoutBattle,
  exchangeLoadoutCard, resolveLoadoutCard, resolveLoadoutUltimate, resolveLoadoutTurn
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query']}
const party = ['aegis', 'volt', 'chronos']
const hit = (amount, pierce = false) => ({type: 'hit', amount, pierce})
const shield = (amount, target = 'aegis') => ({type: 'shield', amount, target})
const json = value => JSON.parse(JSON.stringify(value))
const announce = ({heroes}) => ({
  turn: heroes.turn, before: heroes.boss, life: heroes.team.map(h => h.hp)
})
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const resume = (config, b) => restoreLoadoutBattle(config, json(b))
const variants = capacity => [[], ...fragmentLoadouts({ledger, capacity})]
function trial(selected, capacity = 3) {
  const plan = {ledger, capacity}
  const choice = equipLoadout(plan, initialLoadout(plan), {campaignId: 'A', selected}, 'before-battle')
  assert.equal(choice.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, battleId: 'attempt-1', loadout: choice.after}
}
const guard = trial(['query', 'dashboard', 'hydra'])
const lightning = trial(['keeper', 'query', 'dashboard'])

test('B6.1p · direct, zero and piercing hits across all 26 selections and lethal thresholds', () => {
  let cases = 0
  for (const ids of variants(3)) {
    const config = trial(ids)
    for (const boss of [1, 2, 3, 4, 8, 80]) for (let ward = 0; ward <= 12; ward++) {
      const start = beginLoadoutBattle(config, party, {boss, ward, hand: ['a']})
      for (const part of [hit(0), hit(8), hit(8, true)]) {
        const step = resolveLoadoutCard(config, start, 'a', [part])
        const absorbed = part.pierce ? 0 : Math.min(part.amount, ward)
        const left = Math.max(0, boss - (part.amount - absorbed))
        const damage = absorbed && ids.includes('query') ? Math.min(left, 3) : 0
        assert.equal(step.heroes.ward, ward - absorbed)
        assert.equal(step.heroes.boss, left - damage)
        assert.deepEqual(step.activations, damage ? [{id: 'query', turn: 1, power: 3, damage}] : [])
        const expected = history(start)
        if (damage) expected.query = 1
        assert.deepEqual(history(step), expected)
        cases++
      }
    }
  }
  assert.equal(cases, 6084)
})

test('B6.1p · one-slot parity and the same attack at capacities one, two and three', () => {
  const legacy = {...ledger, equipped: 'query'}
  const options = {ward: 11, hand: ['a']}
  const plain = beginFragmentBattle(legacy, party, options)
  const reference = resolveFragmentCard(legacy, plain, 'a', [hit(8)])
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const withQuery = variants(capacity).filter(ids => ids.includes('query'))
    counts.push(withQuery.length)
    for (const ids of withQuery) {
      const config = trial([...ids].reverse(), capacity)
      const start = beginLoadoutBattle(config, party, options)
      const step = resolveLoadoutCard(config, start, 'a', [hit(8)])
      assert.deepEqual(step.activations, [reference.activation])
      assert.deepEqual(step.heroes, {...reference.heroes, energy: ids.includes('keeper') ? 4 : 3})
      assert.deepEqual(resume(config, step), step)
    }
  }
  assert.deepEqual(counts, [1, 5, 11])
})

test('B6.1p · Query bypasses remaining ward, Hydra then hits the actual remainder once', () => {
  for (const ward of [8, 9, 10, 11, 12]) {
    const start = beginLoadoutBattle(guard, party, {ward, hand: ['v', 'a']})
    const protectedTeam = resolveLoadoutCard(guard, start, 'v', [shield(10)])
    const saved = json(protectedTeam)
    const cast = () => resolveLoadoutCard(guard, resume(guard, protectedTeam), 'a', [hit(8)])
    const preview = cast()
    const confirmed = cast()
    assert.deepEqual(preview, confirmed)
    assert.deepEqual(protectedTeam, saved)
    assert.deepEqual([confirmed.heroes.boss, confirmed.heroes.ward], [77, ward - 8])
    assert.deepEqual(history(confirmed), {hydra: null, dashboard: 1, query: 1})
    let calls = 0
    const model = {resolve(...args) { calls++; return hydra.resolve(...args) }}
    const impact = resolveLoadoutTurn(guard, resume(guard, confirmed), model, announce(start))
    const absorbed = Math.min(ward - 8, 3)
    assert.equal(calls, 1)
    assert.deepEqual(impact.activations, [{id: 'hydra', turn: 1, power: 3, absorbed, damage: 3 - absorbed}])
    assert.deepEqual([impact.heroes.boss, impact.heroes.ward], [74 + absorbed, ward - 8 - absorbed])
    assert.deepEqual(history(resume(guard, impact)), {hydra: 1, dashboard: 1, query: 1})
  }
})

test('B6.1p · blocking, reflection, echo and burning cannot spend Query, even with Hydra', () => {
  const start = beginLoadoutBattle(guard, ['aegis', 'chronos', 'ember'],
    {charge: 6, ward: 24, fire: [4, 4]})
  start.heroes.turn = start.state.turn = 2
  const cast = resolveLoadoutUltimate(guard, start, 'aegis')
  const impact = resolveLoadoutTurn(guard, cast, hydra, announce(start), {perBlock: 4}, {hand: ['a']})
  const {tick, fullBlocks, echo, reflected} = impact.result
  assert.deepEqual([tick, fullBlocks, echo, reflected, impact.heroes.ward, impact.heroes.boss],
    [5, 3, 12, 8, 1, 75])
  assert.deepEqual(history(impact), {hydra: 2, dashboard: 2, query: null})
  const attack = resolveLoadoutCard(guard, resume(guard, impact), 'a', [hit(8)])
  assert.deepEqual([attack.heroes.boss, attack.heroes.ward, history(attack).query], [65, 0, 3])
})

test('B6.1p · Volt passive on a support card spends ward but not Query', () => {
  const start = beginLoadoutBattle(lightning, party, {ward: 10, hand: ['Volt-2', 'a']})
  start.heroes.round.played.volt = 1 // Synthetic first play without a direct hit.
  const cast = resolveLoadoutCard(lightning, start, 'Volt-2', [shield(6, 'volt')])
  assert.deepEqual([cast.heroes.ward, cast.heroes.boss, cast.heroes.team[1].shield], [7, 80, 9])
  assert.deepEqual(cast.heroes.round.triggered, ['volt'])
  assert.deepEqual(history(cast), {keeper: 1, dashboard: 1, query: null})
  const attack = resolveLoadoutCard(lightning, resume(lightning, cast), 'a', [hit(8)])
  assert.deepEqual([attack.heroes.boss, attack.heroes.ward, attack.heroes.energy], [76, 0, 3])
  assert.deepEqual(attack.activations, [{id: 'query', turn: 1, power: 3, damage: 3}])
})

test('B6.1p · three hits and the second-card passive trigger Query once per fight', () => {
  const start = beginLoadoutBattle(lightning, party, {ward: 24, hand: ['Volt-2', 'Volt-1', 'a']})
  const cast = resolveLoadoutCard(lightning, start, 'Volt-2', [shield(6, 'volt')])
  const parts = [hit(4), hit(4), hit(4)]
  const base = resolveCard(cast.heroes, 'Volt-1', parts)
  const chain = resolveLoadoutCard(lightning, cast, 'Volt-1', parts)
  assert.deepEqual(chain.heroes, {...base, boss: 77})
  assert.deepEqual([chain.heroes.ward, chain.heroes.charge, chain.activations.length], [9, 3, 1])
  const again = resolveLoadoutCard(lightning, resume(lightning, chain), 'a', [hit(8)])
  assert.deepEqual([again.heroes.boss, again.heroes.ward, again.activations], [77, 1, []])
})

test('B6.1p · Volt ultimate checks its first six before Query in every supported combination', () => {
  let cases = 0
  for (const ids of variants(3).filter(s => s.includes('query'))) {
    const config = trial(ids)
    for (const boss of [1, 3, 4, 12, 18, 19, 24, 80]) for (let ward = 0; ward <= 24; ward++) {
      const start = beginLoadoutBattle(config, party, {boss, ward, charge: 6})
      const reference = ultimate(start.heroes, 'volt')
      const result = resolveLoadoutUltimate(config, start, 'volt')
      const total = ward > 0 && ward <= 6 ? 24 : 18
      const left = Math.max(0, boss - Math.max(0, total - ward))
      const bonus = ward > 0 ? Math.min(3, left) : 0
      assert.equal(reference.boss, left)
      assert.deepEqual(result.heroes, {...reference, boss: left - bonus})
      assert.equal(result.activations.length, Number(bonus > 0))
      assert.equal(history(result).query, bonus ? 1 : null)
      cases++
    }
  }
  assert.equal(cases, 2200)
})

test('B6.1p · Inbox exchange keeps Query ready for the incoming card paid for by Keeper', () => {
  const config = trial(['keeper', 'inbox', 'query'])
  const start = beginLoadoutBattle(config, party, {ward: 11, energy: 0, hand: ['v'], pile: ['Volt-0']})
  const request = {campaignId: 'A', battleId: config.battleId, key: 'v', confirmed: true}
  const {step} = exchangeLoadoutCard(config, start, request)
  assert.deepEqual(history(step), {keeper: 1, inbox: 1, query: null})
  assert.deepEqual([step.heroes.energy, step.heroes.ward, step.heroes.boss], [1, 11, 80])
  const cast = resolveLoadoutCard(config, resume(config, step), 'Volt-0', [hit(7)])
  assert.deepEqual([cast.heroes.energy, cast.heroes.ward, cast.heroes.boss], [0, 4, 77])
  assert.deepEqual(history(cast), {keeper: 1, inbox: 1, query: 1})
})

test('B6.1p · bypass, then a mixed pair of Nox hits, once only', () => {
  const start = beginLoadoutBattle(guard, ['aegis', 'nox', 'chronos'],
    {ward: 11, charge: 6, hand: ['Nox-0', 'Nox-1']})
  const ult = resolveLoadoutUltimate(guard, start, 'nox')
  assert.deepEqual([ult.heroes.ward, ult.heroes.boss, history(ult).query], [11, 65, null])
  const bypass = resolveLoadoutCard(guard, start, 'Nox-0', [hit(5, true)])
  assert.deepEqual([bypass.heroes.ward, bypass.heroes.boss, history(bypass).query], [11, 75, null])
  const mixed = resolveLoadoutCard(guard, resume(guard, bypass), 'Nox-1', [hit(6), hit(6, true)])
  assert.deepEqual([mixed.heroes.ward, mixed.heroes.boss, mixed.activations.length], [5, 66, 1])
})

test('B6.1p · a composite action preserves both bonuses and costs one card', () => {
  // Synthetic ordered effects to check simultaneous triggers, not a live card change.
  const start = beginLoadoutBattle(guard, party, {hand: ['d'], ward: 6})
  for (const parts of [[hit(4), shield(2)], [shield(2), hit(4)]]) {
    const cast = resolveLoadoutCard(guard, start, 'd', parts)
    assert.deepEqual(cast.activations, [
      {id: 'dashboard', turn: 1, target: 'aegis', shield: 3},
      {id: 'query', turn: 1, power: 3, damage: 3}
    ])
    assert.deepEqual([cast.heroes.boss, cast.heroes.ward, cast.heroes.team[0].shield], [77, 2, 5])
    assert.deepEqual([cast.heroes.energy, cast.heroes.charge, cast.heroes.round.played], [3, 1, {aegis: 1}])
    assert.deepEqual(history(resume(guard, cast)), {hydra: null, dashboard: 1, query: 1})
  }
})

test('B6.1p · ROLLBACK counts card losses including zero, never a separate fragment action', () => {
  // Synthetic ward in the ROLLBACK turn. Hydra only retaliates after B4 checks the log.
  const start = beginLoadoutBattle(guard, party, {boss: 156, maxBoss: 156, ward: 4, hand: ['v', 'Volt-0', 'a']})
  start.heroes.turn = start.state.turn = 3
  const play = (b, key) => resolveLoadoutCard(guard, b, key,
    key === 'v' ? [shield(10)] : [hit(key === 'a' ? 8 : 7)])
  for (const [cards, losses, interrupted, healed, remaining] of [
    [['v', 'Volt-0'], [0, 6], false, 6, 153],
    [['v', 'Volt-0', 'a'], [0, 6, 8], true, 0, 139],
    [['Volt-0', 'v', 'a'], [6, 0, 8], false, 10, 149]
  ]) {
    let b = start
    const actionLoss = []
    for (const key of cards) {
      const next = play(b, key)
      actionLoss.push(b.heroes.boss - next.heroes.boss)
      b = resume(guard, next)
    }
    assert.deepEqual(actionLoss, losses)
    const step = resolveLoadoutTurn(guard, b, query, announce(start), {actionLoss})
    assert.deepEqual([step.result.interrupted, step.result.healed, step.heroes.boss],
      [interrupted, healed, remaining])
    assert.deepEqual(history(step), {hydra: 3, dashboard: 3, query: 3})
  }
})

test('B6.1p · let Hydra fortify, restore, then activate all three fragments on turn four', () => {
  const start = beginLoadoutBattle(guard, party)
  const first = resolveLoadoutTurn(guard, start, hydra, announce(start))
  const second = resolveLoadoutTurn(guard, first, hydra, first.opening)
  const third = resolveLoadoutTurn(guard, second, hydra, second.opening, {}, {hand: ['v', 'a']})
  assert.deepEqual([third.heroes.boss, third.heroes.ward, third.opening.turn], [80, 11, 4])
  assert.deepEqual(history(third), {hydra: null, dashboard: null, query: null})
  const attack = resolveLoadoutCard(guard, resume(guard, third), 'a', [hit(8)])
  assert.deepEqual([attack.heroes.boss, attack.heroes.ward, attack.opening.before], [77, 3, 80])
  const cast = resolveLoadoutCard(guard, resume(guard, attack), 'v', [shield(10)])
  const step = resolveLoadoutTurn(guard, cast, hydra, cast.opening)
  assert.deepEqual([step.result.fullBlocks, step.heroes.boss, step.heroes.ward], [1, 77, 0])
  assert.deepEqual(history(step), {hydra: 4, dashboard: 4, query: 4})
})

test('B6.1p · a crystal recharge after the first attack does not rearm Query', () => {
  const start = beginLoadoutBattle(lightning, party, {boss: 150, maxBoss: 150, ward: 4, hand: ['a']})
  const first = resolveLoadoutCard(lightning, start, 'a', [hit(8)])
  const opening = dashboard.start(announce(start).life)
  const next = resolveLoadoutTurn(lightning, first, dashboard, opening, {}, {hand: ['Volt-0']})
  assert.deepEqual([next.result.wardAtImpact, next.heroes.ward, next.opening.before], [0, 4, 143])
  const again = resolveLoadoutCard(lightning, resume(lightning, next), 'Volt-0', [hit(7)])
  assert.deepEqual([again.heroes.boss, again.heroes.ward, again.activations], [140, 0, []])
  assert.deepEqual(history(again), {keeper: 1, dashboard: null, query: 1})
})

test('B6.1p · lethal card or bonus ends the fight before any retaliation, including after restore', () => {
  for (const [boss, ward, damage] of [[1, 11, 1], [2, 11, 2], [3, 11, 3], [3, 5, 0]]) {
    const start = beginLoadoutBattle(guard, party, {boss, ward, hand: ['v', 'a']})
    const protectedTeam = resolveLoadoutCard(guard, start, 'v', [shield(10)])
    const cast = resolveLoadoutCard(guard, protectedTeam, 'a', [hit(8)])
    const terminal = resume(guard, cast)
    assert.equal(terminal.heroes.boss, 0)
    assert.equal(terminal.activations[0]?.damage ?? 0, damage)
    assert.deepEqual(history(terminal), {hydra: null, dashboard: 1, query: damage ? 1 : null})
    let calls = 0
    const model = {resolve(...args) { calls++; return hydra.resolve(...args) }}
    assert.throws(() => resolveLoadoutTurn(guard, terminal, model, announce(start)), /skončil/)
    assert.equal(calls, 0)
  }
})

test('B6.1p · corrupted triggers, stale attempts and failed casts cannot award a second bonus', () => {
  const start = beginLoadoutBattle(guard, party, {hand: ['a', 'Volt-0'], ward: 16})
  const before = structuredClone(start)
  assert.throws(() => resolveLoadoutCard(guard, start, 'd', [hit(4)]), /Karta nie je v ruke/)
  const cast = resolveLoadoutCard(guard, start, 'a', [hit(8)])
  assert.deepEqual(start, before)
  for (const value of [undefined, null, 0, -1, 0.5, '1', 2]) {
    const bad = json(cast)
    bad.state.fragments.find(f => f.id === 'query').triggeredAt = value
    assert.throws(() => resume(guard, bad), RangeError)
    assert.throws(() => resolveLoadoutCard(guard, bad, 'Volt-0', [hit(7)]), RangeError)
  }
  const retry = {...guard, battleId: 'attempt-2'}
  assert.throws(() => resume(retry, cast), RangeError)
  const fresh = beginLoadoutBattle(retry, party, {hand: ['a'], ward: 16})
  assert.equal(history(fresh).query, null)
  const saved = json(cast)
  delete saved.activations
  const next = resolveLoadoutCard(guard, resume(guard, saved), 'Volt-0', [hit(7)])
  assert.deepEqual([next.heroes.boss, next.heroes.ward, next.activations], [77, 1, []])
})
