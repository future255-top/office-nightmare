import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cards} from '../b2-cards.mjs'
import {resolveBossTurn, resolveCard, ultimate} from '../b3-abilities.mjs'
import * as auditor from '../b4/auditor.mjs'
import * as hydra from '../b4/hydra.mjs'
import {awardFragment, createFragments, equipFragment} from './fragments.mjs'
import {
  beginFragmentBattle, resolveFragmentCard, resolveFragmentUltimate, resolveFragmentTurn
} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const owned = ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor']
  .reduce((state, bossId) => awardFragment(state,
    {campaignId: 'A', bossId, outcome: 'win', confirmed: true}).after, createFragments('A'))
const ledger = equipFragment(owned, {campaignId: 'A', fragmentId: 'auditor'}, 'before-battle').after
const start = (options = {}, ids = party) =>
  beginFragmentBattle(ledger, ids, {hand: ['v', 'd', 'a', 'r', 'w'], ...options})
const cast = (b, key, ...parts) => resolveFragmentCard(ledger, b, key, parts)
const ult = (b, id) => resolveFragmentUltimate(ledger, b, id)
const hit = amount => ({type: 'hit', amount})
const shield = (target, amount) => ({type: 'shield', target, amount})
const shields = b => b.heroes.team.map(h => h.shield)
const restore = value => JSON.parse(JSON.stringify(value))
const keys = b => b.fragment.actions.map(a => a.key)
const end = (b, next, effects) => resolveFragmentTurn(ledger, b, auditor, b.opening, effects, next)
function beginAudit(options = {}) {
  const b = start({boss: 168, maxBoss: 168, ...options})
  b.opening = {...auditor.start(b.heroes.team.map(h => h.hp)), boss: b.heroes.boss, before: b.heroes.boss}
  return b
}

test('B6.1i · third key adds two to existing shields once, even at zero energy', () => {
  const b = start()
  const one = cast(b, 'v', shield('aegis', 8))
  const two = cast(one, 'd', hit(4))
  const three = cast(two, 'a', hit(8))
  assert.deepEqual([b.activation, one.activation, two.activation], [null, null, null])
  assert.deepEqual(three.activation, {id: 'auditor', turn: 1, shield: 2, targets: party})
  assert.deepEqual(shields(three), [10, 2, 2])
  const four = cast(three, 'r')
  assert.equal(four.activation, null)
  assert.deepEqual(shields(four), [10, 2, 2])
  assert.deepEqual(keys(four), ['v', 'd', 'a', 'r'])
  const exact = cast(cast(cast(start({energy: 3}), 'v'), 'd'), 'a', hit(8))
  assert.deepEqual([exact.heroes.energy, exact.heroes.charge, exact.heroes.boss], [0, 3, 71])
  assert.deepEqual(shields(exact), [2, 2, 2])
  assert.deepEqual(keys(exact), ['v', 'd', 'a'])
})

test('B6.1i · one caster suffices, fallen allies receive no protection', () => {
  const b = start({hand: ['a', 'r', 'u'], hp: {aegis: 0, ember: 0}})
  const three = cast(cast(cast(b, 'a'), 'r'), 'u', hit(6), hit(4))
  assert.deepEqual(three.activation.targets, ['chronos'])
  assert.deepEqual(shields(three), [0, 2, 0])
  assert.deepEqual(three.fragment.actions.map(a => a.owner), [1, 1, 1])
  assert.equal(three.heroes.boss, 69)
})

test('B6.1i · a recast after a synthetic redraw counts for findings, not diversity', () => {
  const a = cast(beginAudit(), 'a', hit(8))
  // B7 owns the discard pile. Reintroduce the same active key with a different value.
  const redrawn = restore(a)
  redrawn.heroes.hand.push('a')
  const repeated = cast(redrawn, 'a', hit(10))
  const two = cast(repeated, 'v')
  assert.equal(two.activation, null)
  assert.deepEqual(keys(two), ['a', 'a', 'v'])
  const three = cast(two, 'w')
  assert.deepEqual(shields(three), [2, 2, 2])
  const result = end(three).result
  assert.deepEqual([result.strike.repeats, result.strike.distinct, result.after.findings], [1, 3, 1])
  assert.deepEqual(result.after.recent, ['v', 'w'])
})

test('B6.1i · only the fragment count resets between turns, B4 retains its two-key history', () => {
  const first = cast(cast(beginAudit(), 'a'), 'r')
  const next = {hand: ['a', 'r', 'w', 'v']}
  const second = end(first, next)
  assert.deepEqual(second.fragment.actions, [])
  assert.deepEqual(second.opening.recent, ['a', 'r'])
  const one = cast(second, 'a')
  assert.equal(one.activation, null)
  const three = cast(cast(one, 'r'), 'w')
  assert.equal(three.activation.turn, 2)
  const third = end(restore(three), next)
  assert.deepEqual([third.result.strike.repeats, third.result.strike.distinct], [2, 3])
  assert.equal(third.result.interrupted, true)
  assert.equal(third.fragment.triggeredAt, 2)
  const again = cast(cast(cast(third, 'a'), 'r'), 'w')
  assert.equal(again.activation, null)
  assert.deepEqual(shields(again), [0, 0, 0])
  assert.equal(end(again).result.strike.distinct, 3)
})

test('B6.1i · Aegis ultimate protects three slots, echo and reflection are applied once', () => {
  const second = end(beginAudit({charge: 6}), {hand: ['a', 'r']})
  const b = ult(cast(cast(second, 'a'), 'r'), 'aegis')
  assert.deepEqual(b.fragment.actions, [{owner: 1, key: 'a'}, {owner: 1, key: 'r'}, {owner: 0, key: '!0'}])
  assert.deepEqual(shields(b), [10, 10, 10])
  const next = end(b, {}, {perBlock: 2})
  assert.deepEqual(next, end(b, {}, {perBlock: 2, actions: restore(b.fragment.actions)}))
  const {result} = next
  assert.deepEqual(result.stripped, [0, 0, 0])
  assert.deepEqual([result.strike.distinct, result.fullBlocks, result.echo, result.reflected], [3, 3, 6, 8])
  assert.equal(next.heroes.boss, 154)
  assert.deepEqual(shields(next), [1, 0, 0])
  assert.equal(next.activation, null)
  assert.throws(() => end(b, {}, {actions: []}), /Conflicting/)
  assert.throws(() => end(b, {}, {actions: [...b.fragment.actions].reverse()}), /Conflicting/)
})

test('B6.1i · only two keys leave the shields exposed to removal before the attack', () => {
  const second = end(beginAudit(), {hand: ['v', 'a']})
  const two = cast(cast(second, 'v', shield('aegis', 8)), 'a')
  const next = end(two)
  assert.deepEqual(next.result.stripped, [5, 0, 0])
  assert.deepEqual(next.result.loss, [5, 8, 8])
  assert.deepEqual([next.result.fullBlocks, next.fragment.triggeredAt], [0, null])
})

test('B6.1i · at 84 HP two extra shield points turn three partial blocks into full ones', () => {
  const second = end(beginAudit({boss: 84, charge: 6}), {hand: ['a', 'p']})
  const pair = cast(cast(second, 'a', hit(8)), 'p', hit(3))
  const three = ult(pair, 'aegis')
  const plain = resolveBossTurn(ultimate(pair.heroes, 'aegis'), auditor, second.opening,
    {actions: three.fragment.actions, perBlock: 4})
  const bonus = end(three, {}, {perBlock: 4})
  for (const step of [plain, bonus]) {
    assert.equal(step.result.strike.force, 10)
    assert.equal(step.result.strike.distinct, 3)
    assert.equal(step.result.reflected, 8)
  }
  assert.deepEqual(plain.result.loss, [2, 2, 2])
  assert.deepEqual(bonus.result.loss, [0, 0, 0])
  assert.deepEqual([plain.result.fullBlocks, plain.result.echo, plain.heroes.boss], [0, 0, 65])
  assert.deepEqual([bonus.result.fullBlocks, bonus.result.echo, bonus.heroes.boss], [3, 12, 53])
})

test('B6.1i · Volt multi-hit and passive, draw, fire and additional hits count only their casts', () => {
  const b = start({hand: ['Volt-0', 'Volt-2'], pile: ['Oracle-0'], fire: [3], charge: 6, ward: 6},
    ['volt', 'oracle', 'ember'])
  const one = ult(b, 'volt')
  assert.deepEqual(one.heroes, ultimate(b.heroes, 'volt'))
  assert.deepEqual(keys(one), ['!volt'])
  const two = cast(one, 'Volt-0', hit(1), hit(1), {type: 'draw', amount: 1}, {type: 'burn', amount: 1})
  assert.deepEqual([two.activation, two.heroes.boss], [null, 56])
  assert.deepEqual(shields(two), [0, 2, 0])
  const three = cast(two, 'Volt-2')
  assert.deepEqual(keys(three), ['!volt', 'Volt-0', 'Volt-2'])
  assert.deepEqual(shields(three), [2, 4, 2])
  assert.equal(three.heroes.boss, 53)
  assert.deepEqual(three.heroes.round.triggered, ['oracle', 'ember', 'volt'])
})

test('B6.1i · immutable preview, an invalid cast, JSON restoration and a fresh fight', () => {
  const b = cast(cast(start({energy: 3}), 'a'), 'd')
  const old = restore(b)
  const preview = cast(b, 'v')
  assert.deepEqual(b, old)
  assert.throws(() => cast(b, 'a'), /Karta/)
  assert.throws(() => cast(b, 'v', shield('nox', 1)), /cieľ/)
  assert.throws(() => ult(b, 'aegis'), /Ulti/)
  assert.deepEqual(b, old)
  assert.deepEqual(cast(restore(b), 'v'), preview)
  preview.fragment.actions[0].key = 'r'
  assert.deepEqual(b, old)
  const saved = restore(cast(b, 'v'))
  const next = resolveFragmentTurn(ledger, saved, hydra, {turn: 1, life: [48, 32, 28], before: 80})
  assert.deepEqual([next.result.loss[0], next.fragment.triggeredAt], [11, 1])
  assert.deepEqual(start().fragment.actions, [])
  assert.equal(start().fragment.triggeredAt, null)
})

test('B6.1i · no posthumous shields after direct, passive or ultimate lethal damage', () => {
  for (const [boss, energy, charge] of [[8, 4, 0], [9, 3, 0], [14, 4, 6]]) {
    const b = cast(cast(start({boss, energy, charge}), 'v'), 'd')
    const kill = charge ? ult(b, 'chronos') : cast(b, 'a', hit(8))
    assert.equal(kill.heroes.boss, 0)
    assert.equal(kill.fragment.actions.length, 3)
    assert.deepEqual([kill.activation, kill.fragment.triggeredAt], [null, null])
    assert.deepEqual(shields(kill), [0, 0, 0])
  }
})

test('B6.1i · owning without equipping leaves the B3/B4 action path untouched', () => {
  const b = beginFragmentBattle(owned, party, {hand: ['v', 'd', 'a']})
  const opening = {...auditor.start([48, 32, 28]), boss: 80, before: 80}
  let step = b
  for (const k of b.heroes.hand) step = resolveFragmentCard(owned, step, k, [])
  assert.deepEqual(shields(step), [0, 0, 0])
  assert.equal(Object.hasOwn(step.fragment, 'actions'), false)
  const effects = {actions: [{owner: 0, key: 'v'}, {owner: 0, key: 'd'}, {owner: 1, key: 'a'}]}
  const {fragment, activation, ...plain} = resolveFragmentTurn(owned, step, auditor, opening, effects)
  assert.equal(activation, null)
  assert.deepEqual(plain, resolveBossTurn(step.heroes, auditor, opening, effects))
})

test('B6.1i · bad action history or unsafe shield totals cannot award a bonus', () => {
  const b = cast(cast(start(), 'a'), 'd')
  const [a, d] = b.fragment.actions
  for (const patch of [{turn: 2}, {campaignId: 'old'}, {triggeredAt: 1}, {triggeredAt: 2},
    {actions: undefined}, {actions: [a]}, {actions: [d, d]}, {actions: [a, null]},
    {actions: [a, {owner: 0, key: 'd '}]}, {actions: [a, {owner: 0, key: '!0'}]},
    {actions: [a, {owner: 1, key: 'd'}]}, {actions: [a, {owner: -1, key: 'd'}]}]) {
    assert.throws(() => cast({...b, fragment: {...b.fragment, ...patch}}, 'v'), RangeError)
  }
  const used = cast(b, 'v')
  used.fragment.triggeredAt = null
  assert.throws(() => cast(used, 'w'), /history/)
  const first = ult(start({charge: 6}), 'aegis')
  first.fragment.actions.push({...first.fragment.actions[0]})
  assert.throws(() => cast(first, 'v'), /ability/)
  b.heroes.team[1].shield = Number.MAX_SAFE_INTEGER - 1
  assert.throws(() => cast(b, 'v'), /shield total/)
  assert.deepEqual(shields(b), [0, Number.MAX_SAFE_INTEGER - 1, 0])
})

// Controlled primary effects isolate the fragment from card values. Draw
// repeated keys from a simulated discard only after the previous cast.
const ids = [...new Set(cards.map(c => c.heroId))]
function* parties() {
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      for (let k = j + 1; k < ids.length; k++) yield [ids[i], ids[j], ids[k]]
    }
  }
}
const cheap = id => cards.find(c => c.heroId === id && c.cost === 1).key

test('B6.1i · all 120 parties and all 27 three-cast sequences with one key per hero', () => {
  let count = 0, awards = 0
  for (const ids of parties()) {
    const choices = ids.map(cheap)
    for (const x of choices) for (const y of choices) for (const z of choices) {
      const unique = new Set([x, y, z])
      let step = start({hand: [...unique]}, ids)
      for (const key of [x, y, z]) {
        if (!step.heroes.hand.includes(key)) step.heroes.hand.push(key)
        step = cast(step, key)
      }
      const expected = unique.size === 3
      assert.equal(!!step.activation, expected)
      assert.deepEqual(shields(step), expected ? [2, 2, 2] : [0, 0, 0])
      const plan = auditor.intent(auditor.start([32, 32, 32]), {actions: step.fragment.actions})
      assert.equal(plan.distinct, unique.size)
      awards += Number(expected)
      count++
    }
  }
  assert.deepEqual([count, awards], [3240, 720])
})

test('B6.1i · all ultimates at each action position, base B3 state plus exactly one bonus', () => {
  let count = 0
  for (const ids of parties()) {
    for (const id of ids) for (const index of [0, 1, 2]) {
      const hand = ids.filter(h => h !== id).map(cheap)
      const order = [...hand]
      order.splice(index, 0, null)
      let step = start({hand, charge: 6, pile: [cheap(id)]}, ids)
      let base = step.heroes
      for (const key of order) {
        base = key === null ? ultimate(base, id) : resolveCard(base, key, [])
        step = key === null ? ult(step, id) : cast(step, key)
      }
      for (const h of base.team) h.shield += 2
      assert.deepEqual(step.heroes, base)
      assert.equal(step.fragment.actions.length, 3)
      assert.deepEqual(step.fragment.actions[index], {
        owner: ids.indexOf(id),
        key: ({aegis: '!0', chronos: '!1', ember: '!2', elixir: '!3'})[id] ?? '!' + id
      })
      assert.deepEqual(step.activation.targets, ids)
      count++
    }
  }
  assert.equal(count, 1080)
})
