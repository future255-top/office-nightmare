import assert from 'node:assert/strict'
import {test} from 'node:test'
import {resolveBossTurn} from '../b3-abilities.mjs'
import * as sas from '../b4/sas.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import * as hallucination from '../b4/hallucination.mjs'
import * as meeting from '../b4/meeting.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as auditor from '../b4/auditor.mjs'
import * as corporate from '../b4/corporate.mjs'
import * as query from '../b4/query.mjs'
import * as inbox from '../b4/inbox.mjs'
import {beginFragmentBattle, resolveFragmentCard, resolveFragmentTurn} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const owned = {campaignId: 'run', owned: ['hydra', 'keeper', 'sas']}
const selected = {...owned, equipped: 'sas'}
const restore = value => JSON.parse(JSON.stringify(value))
const life = battle => battle.heroes.team.map(h => h.hp)

// Later turns model an untouched fragment unless the previous step is supplied.
function ready(model = sas, turn = 1, options = {}, ledger = selected) {
  const initial = model.start?.([48, 32, 28]) ?? {boss: options.boss, ward: 0}
  const battle = beginFragmentBattle(ledger, party, {
    boss: initial.boss, maxBoss: initial.boss, ward: initial.ward, ...options
  })
  battle.heroes.turn = battle.fragment.turn = turn
  const boss = battle.heroes.boss
  battle.opening = {...initial, turn, life: life(battle), boss, before: boss}
  return battle
}

const end = (battle, model = sas, effects = {}, next = {}, ledger = selected) =>
  resolveFragmentTurn(ledger, battle, model, battle.opening, effects, next)

test('B6.1g · one tick before expiry, no merge, one minion and a fresh warning target', () => {
  for (const ledger of [selected, owned]) {
    const active = ledger === selected
    const step = b => end(b, sas, {}, {}, ledger)
    const one = step(ready(sas, 1, {}, ledger))
    assert.deepEqual(one.activation, active ?
      {id: 'sas', turn: 1, effect: 'macro', slot: 0, duration: 2, remaining: 1} : null)
    assert.equal(one.opening.macro, 0)
    assert.deepEqual(life(one), [35, 32, 28])
    const two = step(restore(one))
    assert.deepEqual(two.result.loss, [9, 6, 6])
    assert.equal(two.opening.macro, active ? null : 0)
    assert.equal(two.opening.overflow, 0)
    assert.equal(sas.cost(two.opening, {owner: 0, cost: 1}), 2)
    const three = step(restore(two))
    assert.equal(three.result.strike.canMerge, !active)
    assert.equal(three.result.loss[0], active ? 12 : 15)
    assert.equal(three.opening.merged, active ? null : 0)
    const four = step(three)
    assert.deepEqual(four.opening.minions, active ? [6, 0] : [6, 6])
    assert.equal(four.result.warning.force, active ? 22 : 28)
    assert.equal(four.result.warning.target, active ? 1 : 0)
    const five = step(four)
    assert.equal(five.result.strike.force, four.result.warning.force)
    assert.equal(five.result.strike.primary, four.result.warning.target)
    if (active) {
      assert.equal(life(five)[1], 0)
      const protectedTeam = restore(four)
      protectedTeam.heroes.team[1].shield = 2
      assert.equal(life(step(protectedTeam))[1], 1)
    }
    for (const later of [two, three, four, five]) {
      assert.equal(later.activation, null)
      assert.equal(later.fragment.triggeredAt, active ? 1 : null)
    }
  }
})

test('B6.1g · full block saves the fragment for the surcharge, even on slot zero', () => {
  const initial = ready()
  initial.heroes.team[0].shield = 13
  const one = end(initial)
  assert.deepEqual([one.result.fullBlocks, one.opening.macro, one.fragment.triggeredAt], [1, null, null])
  const two = end(one)
  assert.deepEqual(two.activation,
    {id: 'sas', turn: 2, effect: 'overflow', slot: 0, duration: 1, remaining: 0})
  assert.equal(two.result.interrupted, false)
  assert.equal(two.result.after.overflow, null)
  assert.equal(sas.cost(two.opening, {owner: 0, cost: 1}), 1)
  assert.equal(end(two).result.strike.canMerge, false)
})

test('B6.1g · a carried effect is not reapplied when a new one lands', () => {
  const b = ready(sas, 2)
  b.opening.macro = 2
  const two = end(b)
  assert.equal(two.activation.effect, 'overflow')
  assert.equal(two.activation.slot, 2)
  assert.deepEqual([two.opening.macro, two.opening.overflow], [2, null])
  assert.equal(end(two).result.loss[2], 3)
  b.heroes.team[2].shield = 6
  const blocked = end(b)
  assert.equal(blocked.result.loss[2], 3)
  assert.equal(blocked.activation, null)
})

test('B6.1g · late synthetic start can cancel a newly merged mark, not a minion or fatal strike', () => {
  const b = ready(sas, 3)
  b.opening.macro = b.opening.overflow = 1
  const three = end(b)
  assert.deepEqual(three.activation,
    {id: 'sas', turn: 3, effect: 'merged', slot: 1, duration: 1, remaining: 0})
  assert.equal(three.opening.merged, null)
  const four = end(three)
  assert.deepEqual(four.opening.minions, [6, 0])
  const plain = end(ready(sas, 4))
  assert.equal(plain.activation, null)
  assert.equal(end(plain).activation, null)
})

test('B6.1g · manual cleanse never refunds the trigger, replay is independent', () => {
  const one = end(ready(), sas, {redirect: 2}, {hand: ['a']})
  assert.equal(one.activation.slot, 2)
  const cast = resolveFragmentCard(selected, restore(one), 'a', [{type: 'hit', amount: 8}])
  assert.equal(cast.fragment.triggeredAt, 1)
  cast.opening = sas.cleanse(cast.opening, 2, 'macro')
  const two = end(cast)
  assert.deepEqual(two.result.loss, [6, 6, 6])
  assert.equal(two.opening.overflow, 0)
  assert.equal(two.activation, null)
  assert.equal(end(ready()).activation.turn, 1)
})

test('B6.1g · no second shortening on the next five-turn cycle', () => {
  let b = ready()
  for (let turn = 1; turn <= 7; turn++) {
    if (turn >= 2 && turn <= 5) b.heroes.team.forEach(h => { h.shield = 50 })
    b = end(restore(b))
    assert.equal(b.fragment.triggeredAt, 1)
    if (turn > 1) assert.equal(b.activation, null)
  }
  assert.equal(b.opening.macro, 0)
  assert.equal(b.opening.overflow, 0)
  assert.equal(end(b).result.strike.canMerge, true)
})

test('B6.1g · a fallen carrier or a terminal exchange never spends the fragment', () => {
  const carrier = ready(sas, 1, {hp: {chronos: 13}})
  const death = end(carrier, sas, {redirect: 1})
  assert.equal(death.result.after.life[1], 0)
  assert.equal(death.activation, null)
  assert.equal(end(death).activation.effect, 'overflow')
  const loss = ready(sas, 1, {hp: {aegis: 13, chronos: 0, ember: 0}})
  const win = ready(sas, 1, {boss: 4, fire: [4]})
  const echo = ready(sas, 2, {boss: 3, hp: {aegis: 1, chronos: 8, ember: 0}})
  echo.heroes.team[0].shield = 8
  for (const [step, outcome] of [[end(loss), 'loss'], [end(win), 'win'], [end(echo, sas, {perBlock: 3}), 'win']]) {
    assert.equal(step.result.outcome, outcome)
    assert.deepEqual([step.activation, step.opening, step.fragment.triggeredAt], [null, null, null])
  }
})

test('B6.1g · Dashboard removes the next penalty before B3 refreshes energy', () => {
  for (const hp of [61, 60]) {
    const b = ready(dashboard, 3, {boss: hp})
    const step = end(b, dashboard, {}, {energy: 2})
    assert.equal(step.activation.effect, hp === 61 ? 'energyPenalty' : 'blockFirstCombo')
    assert.equal(step.activation.remaining, 0)
    assert.deepEqual(step.result.next, {energyPenalty: 0, blockFirstCombo: false})
    assert.equal(step.result.strike.energyPenalty, hp === 61 ? 1 : 0)
    assert.equal(step.result.strike.blockFirstCombo, hp === 60)
    assert.deepEqual([step.heroes.energy, step.opening.e], [2, 2])
    assert.equal(step.opening.ward, 4)
    const later = ready(dashboard, 6, {boss: hp})
    later.fragment.triggeredAt = step.fragment.triggeredAt
    const repeat = end(later, dashboard, {}, {energy: 2})
    assert.equal(repeat.activation, null)
    assert.equal(repeat.heroes.energy, hp === 61 ? 1 : 2)
    assert.equal(repeat.result.next.blockFirstCombo, hp === 60)
    b.heroes.ward = 0
    b.opening.crystals = {filter: 0, dax: 0}
    assert.equal(end(b, dashboard).activation, null)
  }
})

test('B6.1g · synthetic simultaneous penalties shorten only the earlier energy penalty', () => {
  const both = {...dashboard, resolve(input, modifiers) {
    const result = dashboard.resolve(input, modifiers)
    result.next.blockFirstCombo = true
    return result
  }}
  const b = end(ready(dashboard, 3), both)
  assert.equal(b.activation.effect, 'energyPenalty')
  assert.deepEqual(b.result.next, {energyPenalty: 0, blockFirstCombo: true})
  assert.equal(b.heroes.energy, 4)
})

test('B6.1g · Hallucination waives the first fee only, preserving mirror and learned resistance', () => {
  const b = ready(hallucination)
  b.opening = hallucination.identify({...b.opening,
    openingHand: [{key: 'a', owner: 1}], layout: 0}, []).after
  const attack = {owner: 1, key: 'a', cost: 1, amount: 8}
  b.opening = hallucination.play(b.opening, attack).after
  b.heroes.boss = b.opening.boss
  const first = end(b, hallucination)
  assert.equal(first.activation, null)
  assert.equal(first.result.strike.missed, 1)
  assert.equal(hallucination.play(first.opening, attack).resisted, 4)
  const second = end(first, hallucination)
  assert.deepEqual(second.activation, {id: 'sas', turn: 2, effect: 'surcharge', duration: 1, remaining: 0})
  const saved = restore(second)
  assert.equal(hallucination.intent(saved.opening).extra, 0)
  assert.equal(hallucination.play(saved.opening, attack).price, 1)
  assert.equal(end(saved, hallucination).opening.paid, false)
  const next = ready(hallucination, 5)
  next.fragment.triggeredAt = saved.fragment.triggeredAt
  const sixth = end(next, hallucination)
  assert.equal(sixth.activation, null)
  assert.equal(hallucination.play(sixth.opening, attack).price, 2)
})

test('B6.1g · other bosses keep their damage, targeting, deal, agenda and records', () => {
  for (const [model, turn, fields, modifiers] of [
    [hydra, 1], [keeper, 1], [inbox, 1, {openingHand: []}], [query, 2],
    [meeting, 1], [auditor, 2, {recent: ['a', 'b']}], [corporate, 1, {}, {lastActor: 2}]
  ]) {
    const b = ready(model, turn, model.start ? {} : {boss: 80})
    Object.assign(b.opening, fields)
    const {activation, fragment, ...step} = end(b, model, modifiers)
    assert.deepEqual(step, resolveBossTurn(b.heroes, model, b.opening, modifiers))
    assert.equal(activation, null)
    assert.equal(fragment.triggeredAt, null)
  }
})

test('B6.1g · immutable preview, independent confirmation and validation of trigger history', () => {
  const b = ready()
  const old = restore(b)
  const preview = end(b)
  assert.deepEqual(b, old)
  assert.deepEqual(end(restore(old)), preview)
  preview.opening.life[0] = 0
  assert.deepEqual(b, old)
  const saved = restore(end(b))
  for (const patch of [{turn: 1}, {campaignId: 'old'}, {id: 'keeper'}, {triggeredAt: 0},
    {triggeredAt: 1.5}, {triggeredAt: 2}, {triggeredAt: 3}]) {
    assert.throws(() => end({...saved, fragment: {...saved.fragment, ...patch}}), RangeError)
  }
  assert.throws(() => end(saved, sas, {}, {}, owned), RangeError)
  assert.throws(() => end({...saved, opening: {...saved.opening, macro: 3}}), RangeError)
})

test('B6.1g · both phases, all slots, shield and survival boundaries for the first two attacks', () => {
  let count = 0
  for (const boss of [81, 80]) {
    for (const turn of [1, 2]) {
      const direct = turn === 1 ? (boss === 81 ? 13 : 16) : (boss === 81 ? 6 : 8)
      const power = direct + (turn === 2 ? 3 : 0)
      for (const [slot, id] of party.entries()) {
        for (let hp = 1; hp <= 18; hp++) {
          for (let shield = 0; shield <= 17; shield++) {
            const b = ready(sas, turn, {boss, hp: {[id]: hp}})
            if (turn === 2) b.opening.macro = slot
            b.heroes.team[slot].shield = shield
            const step = end(b, sas, {redirect: slot})
            const left = Math.max(0, hp - Math.max(0, power - shield))
            const applies = shield < direct && left > 0
            assert.equal(step.heroes.team[slot].hp, left)
            assert.equal(step.activation?.slot ?? null, applies ? slot : null)
            assert.equal(step.fragment.triggeredAt, applies ? turn : null)
            assert.equal(step.opening.overflow, null)
            assert.equal(step.opening.macro, (turn === 1 ? applies : left > 0) ? slot : null)
            count++
          }
        }
      }
    }
  }
  assert.equal(count, 3888)
})
