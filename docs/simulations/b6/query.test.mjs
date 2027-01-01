import assert from 'node:assert/strict'
import {test} from 'node:test'
import {resolveCard, ultimate} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as query from '../b4/query.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import {awardFragment, createFragments, equipFragment} from './fragments.mjs'
import {
  beginFragmentBattle, resolveFragmentCard, resolveFragmentTurn, resolveFragmentUltimate
} from './effects.mjs'

const owned = ['hydra', 'keeper', 'inbox', 'dashboard', 'query'].reduce((state, bossId) =>
  awardFragment(state, {campaignId: 'A', bossId, outcome: 'win', confirmed: true}).after,
  createFragments('A'))
const ledger = equipFragment(owned, {campaignId: 'A', fragmentId: 'query'}, 'before-battle').after
const party = ['volt', 'chronos', 'nox']
const start = (options = {}, ids = party) => beginFragmentBattle(ledger, ids, options)
const hit = (amount, pierce = false) => ({type: 'hit', amount, pierce})
const cast = (battle, key, ...parts) => resolveFragmentCard(ledger, battle, key, parts)
const ult = (battle, id) => resolveFragmentUltimate(ledger, battle, id)
const restore = value => JSON.parse(JSON.stringify(value))
const life = battle => battle.heroes.team.map(h => h.hp)
const opening = battle => ({turn: battle.heroes.turn, before: battle.heroes.boss, life: life(battle)})

test('B6.1f · no ward, partial absorption, exact break and complete absorption', () => {
  for (const [ward, hp, left] of [[0, 72, 0], [3, 72, 0], [8, 77, 0], [11, 77, 3]]) {
    const ready = start({hand: ['a'], ward})
    const step = cast(ready, 'a', hit(8))
    assert.deepEqual([step.heroes.boss, step.heroes.ward], [hp, left])
    assert.deepEqual(step.activation, ward ? {id: 'query', turn: 1, power: 3, damage: 3} : null)
    assert.equal(step.heroes.lastAttack, 8)
  }
})

test('B6.1f · preview, immutable inputs, JSON restore, second attack and a new fight', () => {
  const ready = start({hand: ['a', 'Volt-0'], ward: 20})
  const before = structuredClone(ready)
  const preview = cast(ready, 'a', hit(8))
  assert.deepEqual(ready, before)
  assert.deepEqual(cast(ready, 'a', hit(8)), preview)
  const confirmed = cast(ready, 'Volt-0', hit(7))
  const second = cast(restore(confirmed), 'a', hit(8))
  assert.deepEqual([second.heroes.boss, second.heroes.ward, second.activation], [77, 5, null])
  assert.equal(second.fragment.triggeredAt, 1)
  assert.throws(() => cast(second, 'a', hit(8)), /Karta/)
  assert.equal(start().fragment.triggeredAt, null)
})

test('B6.1f · bypass leaves Query ready, mixed Nox hits trigger once, a zero hit never qualifies', () => {
  const ready = start({ward: 11, hand: ['Nox-0', 'Nox-1', 'a'], charge: 6})
  assert.equal(cast(ready, 'a', hit(0)).activation, null)
  const bypass = cast(ready, 'Nox-0', hit(5, true))
  assert.deepEqual([bypass.heroes.boss, bypass.heroes.ward, bypass.activation], [75, 11, null])
  const mixed = cast(bypass, 'Nox-1', hit(6), hit(6, true))
  assert.deepEqual([mixed.heroes.boss, mixed.heroes.ward, mixed.activation.damage], [66, 5, 3])
  const shadow = ult(ready, 'nox')
  assert.deepEqual([shadow.heroes.boss, shadow.heroes.ward, shadow.activation], [65, 11, null])
})

test('B6.1f · a passive consuming ward on a support card cannot spend Query', () => {
  const ready = start({ward: 10, hand: ['Volt-2', 'a']})
  // Synthetic second cast after an earlier zero-damage action.
  ready.heroes.round.played.volt = 1
  const guard = cast(ready, 'Volt-2', {type: 'shield', amount: 6, target: 'volt'})
  assert.deepEqual([guard.heroes.ward, guard.heroes.boss, guard.activation], [7, 80, null])
  assert.deepEqual(guard.heroes.round.triggered, ['volt'])
  const hitAfter = cast(guard, 'a', hit(8))
  assert.deepEqual([hitAfter.heroes.boss, hitAfter.activation.damage], [76, 3])
})

test('B6.1f · fire, blocked attacks, echo and reflection never spend Query', () => {
  const ready = start({ward: 17, fire: [4, 4], charge: 6}, ['aegis', 'chronos', 'ember'])
  ready.heroes.turn = ready.fragment.turn = 2
  const guard = ult(ready, 'aegis')
  const step = resolveFragmentTurn(ledger, guard, hydra, opening(ready), {perBlock: 4})
  const {tick, fullBlocks, echo, reflected} = step.result
  assert.deepEqual([tick, fullBlocks, echo, reflected], [5, 3, 12, 8])
  assert.deepEqual([step.heroes.boss, step.heroes.ward, step.fragment.triggeredAt], [72, 0, null])
  assert.equal(step.activation, null)
})

test('B6.1f · Hydra can raise the first ward on turn three and the player can use it on turn four', () => {
  const one = start({hand: ['a']})
  const attack = cast(one, 'a', hit(8))
  const two = resolveFragmentTurn(ledger, attack, hydra, opening(one))
  const three = resolveFragmentTurn(ledger, two, hydra, two.opening)
  const four = resolveFragmentTurn(ledger, three, hydra, three.opening, {}, {hand: ['Volt-0']})
  assert.deepEqual([four.heroes.boss, four.heroes.ward, four.fragment.triggeredAt], [72, 11, null])
  const result = cast(restore(four), 'Volt-0', hit(7))
  assert.deepEqual([result.heroes.boss, result.heroes.ward, result.activation.turn], [69, 4, 4])
  assert.equal(result.opening.before, 72)
})

test('B6.1f · Volt chain and second-card passive do not multiply Query or alter B3 bookkeeping', () => {
  const ready = start({ward: 14, hand: ['Volt-2', 'Volt-1']})
  const guard = cast(ready, 'Volt-2', {type: 'shield', amount: 6, target: 'volt'})
  const parts = [hit(4), hit(4), hit(4)]
  const ref = resolveCard(guard.heroes, 'Volt-1', parts)
  const chain = cast(guard, 'Volt-1', ...parts)
  assert.deepEqual(chain.heroes, {...ref, boss: 76})
  assert.deepEqual([chain.heroes.ward, chain.heroes.lastAttack, chain.activation.damage], [0, 4, 3])
})

test('B6.1f · a lethal bonus is clamped, a lethal primary hit has no follow-up', () => {
  for (const hp of [1, 2, 3]) {
    const ready = start({boss: hp, ward: 11, hand: ['a']})
    const win = cast(ready, 'a', hit(8))
    assert.deepEqual([win.heroes.boss, win.heroes.ward, win.activation.damage], [0, 3, hp])
    assert.throws(() => resolveFragmentTurn(ledger, win, hydra, opening(ready)), /skončil/)
  }
  const direct = cast(start({boss: 3, ward: 5, hand: ['a']}), 'a', hit(8))
  assert.deepEqual([direct.heroes.boss, direct.activation], [0, null])
})

test('B6.1f · Dashboard recharges its crystal ward without rearming the fragment', () => {
  const ready = start({boss: 150, maxBoss: 150, ward: 4, hand: ['a']})
  const initial = dashboard.start(life(ready))
  const first = cast(ready, 'a', hit(8))
  assert.deepEqual([first.heroes.boss, first.heroes.ward], [143, 0])
  const next = resolveFragmentTurn(ledger, first, dashboard, initial, {}, {hand: ['Volt-0']})
  assert.deepEqual([next.result.wardAtImpact, next.heroes.ward, next.opening.before], [0, 4, 143])
  const second = cast(restore(next), 'Volt-0', hit(7))
  assert.deepEqual([second.heroes.boss, second.heroes.ward, second.activation], [140, 0, null])
})

test('B6.1f · ROLLBACK sees one loss per action, including the fragment in the original loss', () => {
  // Synthetic ward to check the B7 action log at a ROLLBACK boundary.
  const ready = start({boss: 156, maxBoss: 156, ward: 4, hand: ['Volt-0', 'a']})
  ready.heroes.turn = ready.fragment.turn = 3
  const one = cast(ready, 'Volt-0', hit(7))
  const losses = [ready.heroes.boss - one.heroes.boss]
  assert.deepEqual(losses, [6])
  const alone = resolveFragmentTurn(ledger, one, query, opening(ready), {actionLoss: losses})
  assert.deepEqual([alone.result.interrupted, alone.result.healed, alone.heroes.boss], [false, 6, 156])
  const two = cast(one, 'a', hit(8))
  losses.push(one.heroes.boss - two.heroes.boss)
  const pair = resolveFragmentTurn(ledger, two, query, opening(ready), {actionLoss: losses})
  assert.deepEqual([pair.result.interrupted, pair.result.healed, pair.heroes.boss], [true, 0, 142])
})

test('B6.1f · owning Query alone, switching campaigns, invalid saves or failed casts cannot award damage', () => {
  const plain = beginFragmentBattle(owned, party, {hand: ['a'], ward: 10})
  const noBonus = resolveFragmentCard(owned, plain, 'a', [hit(8)])
  assert.deepEqual(noBonus.heroes, resolveCard(plain.heroes, 'a', [hit(8)]))
  assert.equal(noBonus.activation, null)
  const ready = start({hand: ['a'], ward: 10})
  const before = structuredClone(ready)
  for (const patch of [{campaignId: 'old'}, {id: 'dashboard'}, {triggeredAt: 0}, {triggeredAt: 2},
    {triggeredAt: 0.5}, {triggeredAt: undefined}]) {
    const invalid = {...ready, fragment: {...ready.fragment, ...patch}}
    assert.throws(() => cast(invalid, 'a', hit(8)), RangeError)
  }
  for (const patch of [{ward: -1}, {ward: 0.5}, {boss: NaN}]) {
    assert.throws(() => cast({...ready, heroes: {...ready.heroes, ...patch}}, 'a', hit(8)), RangeError)
  }
  assert.throws(() => ult(ready, 'volt'), /Ulti/)
  assert.throws(() => cast(ready, 'a', hit(-1)), /hodnota/)
  assert.deepEqual(ready, before)
})

test('B6.1f · all 192 HP values × 25 ward strengths, Volt breaks only on the first six', () => {
  let cases = 0
  for (let boss = 1; boss <= 192; boss++) for (let ward = 0; ward <= 24; ward++) {
    const ready = start({boss, maxBoss: 192, ward, charge: 6})
    const base = ultimate(ready.heroes, 'volt')
    const result = ult(ready, 'volt')
    const power = ward > 0 && ward <= 6 ? 24 : 18
    const left = Math.max(0, boss - Math.max(0, power - ward))
    const extra = ward > 0 ? Math.min(3, left) : 0
    assert.equal(base.boss, left)
    assert.equal(result.heroes.ward, Math.max(0, ward - power))
    assert.equal(result.activation?.damage ?? 0, extra)
    assert.deepEqual(result.heroes, {...base, boss: left - extra})
    cases++
  }
  assert.equal(cases, 4800)
})

test('B6.1f · direct hit matrix includes zero, bypass, ward equality and lethal boundaries', () => {
  let cases = 0
  for (const boss of [1, 2, 3, 4, 8, 80]) for (let ward = 0; ward <= 16; ward++) {
    const ready = start({boss, ward, hand: ['a']})
    for (let n = 0; n <= 20; n++) for (const pierce of [false, true]) {
      const step = cast(ready, 'a', hit(n, pierce))
      const absorbed = pierce ? 0 : Math.min(n, ward)
      const left = Math.max(0, boss - (n - absorbed))
      const extra = absorbed ? Math.min(left, 3) : 0
      assert.equal(step.heroes.boss, left - extra)
      assert.equal(step.heroes.ward, ward - absorbed)
      assert.equal(step.activation?.damage ?? 0, extra)
      assert.equal(step.fragment.triggeredAt, extra ? 1 : null)
      cases++
    }
  }
  assert.equal(cases, 4284)
})
