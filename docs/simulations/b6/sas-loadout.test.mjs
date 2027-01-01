import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as sas from '../b4/sas.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import * as hallucination from '../b4/hallucination.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginFragmentBattle, resolveFragmentTurn, beginLoadoutBattle, restoreLoadoutBattle,
  exchangeLoadoutCard, resolveLoadoutCard, resolveLoadoutTurn
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas']}
const party = ['aegis', 'chronos', 'ember']
const trio = ['hydra', 'dashboard', 'sas']
const json = value => JSON.parse(JSON.stringify(value))
const life = b => b.heroes.team.map(h => h.hp)
const shields = b => b.heroes.team.map(h => h.shield)
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const events = b => b.activations.map(e => e.id)
const resume = (config, b) => restoreLoadoutBattle(config, json(b))
const variants = capacity => [[], ...fragmentLoadouts({ledger, capacity})]
const protect = (amount, target = 'aegis') => [{type: 'shield', amount, target}]

function trial(selected, capacity = 3, bossId = 'sas') {
  const attempt = {campaignId: 'A', battleId: 'return-1'}
  const plan = {ledger, capacity}
  if (bossId) plan.encounter = {...attempt, mode: 'challenge', bossId}
  const request = {campaignId: 'A', battleId: plan.encounter?.battleId, selected}
  const choice = equipLoadout(plan, initialLoadout(plan), request, 'before-battle')
  assert.equal(choice.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, battleId: attempt.battleId, loadout: choice.after}
}

// Later starting turns are controlled snapshots with no earlier penalties.
function start(config, model = sas, options = {}, turn = 1) {
  const initial = model.start([48, 32, 28])
  const b = beginLoadoutBattle(config, party, {
    boss: initial.boss, maxBoss: initial.boss, ward: initial.ward, ...options
  })
  b.state.turn = b.heroes.turn = turn
  b.opening = {...initial, turn, life: life(b), boss: b.heroes.boss, before: b.heroes.boss, ward: b.heroes.ward}
  return b
}
const end = (config, b, model = sas, effects = {}, next = {}) =>
  resolveLoadoutTurn(config, b, model, b.opening, effects, next)

test('B6.1q · all selections at three capacities, a full block saves SAS for the next penalty', () => {
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const options = variants(capacity)
    counts.push([options.length, options.filter(ids => ids.includes('sas')).length])
    for (const ids of options) {
      const config = trial([...ids].reverse(), capacity)
      const ready = start(config, sas, {hand: ['v']})
      const guard = resolveLoadoutCard(config, ready, 'v', protect(10))
      const one = end(config, guard)
      const block = ids.includes('dashboard')
      const counter = block && ids.includes('hydra')
      const shorten = ids.includes('sas')
      assert.equal(guard.heroes.energy, ids.includes('keeper') ? 4 : 3)
      assert.equal(one.heroes.boss, counter ? 157 : 160)
      assert.equal(one.opening.macro, block ? null : 0)
      assert.equal(one.heroes.team[0].hp, block ? 48 : 45)
      assert.equal(history(one).sas, shorten ? (block ? null : 1) : undefined)
      const two = end(config, resume(config, one))
      assert.equal(two.heroes.team[0].hp, block ? 43 : 36)
      assert.equal(two.opening.macro, block || shorten ? null : 0)
      assert.equal(two.opening.overflow, block && shorten ? null : 0)
      assert.equal(sas.cost(two.opening, {owner: 0, cost: 1}), block && shorten ? 1 : 2)
      assert.equal(history(two).sas, shorten ? (block ? 2 : 1) : undefined)
      const three = end(config, resume(config, two))
      assert.equal(three.result.strike.canMerge, !block && !shorten)
    }
  }
  assert.deepEqual(counts, [[7, 1], [22, 6], [42, 16]])
})

test('B6.1q · one response, Hydra on impact, SAS on surcharge, Dashboard on the next shield', () => {
  const config = trial(trio)
  const b = start(config, sas, {}, 2)
  b.heroes.team[1].shield = 6 // Existing protection, not a new grant.
  const original = structuredClone(b)
  let calls = 0
  const model = {...sas, resolve(...args) { calls++; return sas.resolve(...args) }}
  const preview = end(config, b, model)
  assert.equal(calls, 1)
  assert.deepEqual(b, original)
  const step = end(config, resume(config, b), model)
  assert.equal(calls, 2)
  assert.deepEqual(step, preview)
  assert.deepEqual(step.activations, [
    {id: 'hydra', turn: 2, power: 3, absorbed: 0, damage: 3},
    {id: 'sas', turn: 2, effect: 'overflow', slot: 0, duration: 1, remaining: 0},
    {id: 'dashboard', turn: 3, target: 'aegis', shield: 3}
  ])
  assert.deepEqual([life(step), step.heroes.boss, step.opening.overflow], [[42, 32, 22], 157, null])
  assert.deepEqual(shields(step), [4, 0, 0])
  assert.deepEqual(step.opening.sh, shields(step))
  assert.deepEqual(history(resume(config, step)), {hydra: 2, dashboard: 3, sas: 2})
})

test('B6.1q · both phases, all carriers and the block boundary across 42 selections', () => {
  let cases = 0
  for (const ids of variants(3)) {
    const config = trial(ids)
    for (const boss of [81, 80]) for (let carrier = 0; carrier < 3; carrier++) {
      const force = boss === 81 ? 6 : 8
      const other = (carrier + 1) % 3
      for (const gap of [-1, 0, 1]) for (const ward of [0, 2, 3, 4]) {
        const hp = {aegis: 20, chronos: 20, ember: 20, [party[carrier]]: 25}
        const b = start(config, sas, {boss, hp, ward}, 2)
        b.heroes.team[other].shield = force
        b.heroes.team[carrier].shield = force - gap
        const step = end(config, b)
        const blocked = gap <= 0
        const counter = ids.includes('hydra') ? 3 : 0
        const waived = !blocked && ids.includes('sas')
        assert.equal(step.result.fullBlocks, blocked ? 2 : 1)
        assert.equal(step.heroes.boss, boss - Math.max(0, counter - ward))
        assert.equal(step.heroes.ward, Math.max(0, ward - counter))
        assert.equal(step.opening.overflow, blocked || waived ? null : carrier)
        assert.equal(step.heroes.team[carrier].hp, 25 - Math.max(0, gap))
        assert.equal(step.opening.sh[0], ids.includes('dashboard') ? 4 : 1)
        assert.deepEqual(events(step), [
          ...(counter ? ['hydra'] : []), ...(waived ? ['sas'] : []),
          ...(ids.includes('dashboard') ? ['dashboard'] : [])
        ])
        cases++
      }
    }
  }
  assert.equal(cases, 3024)
})

test('B6.1q · lethal counter cancels the pending surcharge, fresh shield, energy and deal', () => {
  for (const selected of [trio, ['sas', 'hydra', 'dashboard'], ['dashboard', 'sas', 'hydra']]) {
    const config = trial(selected)
    for (let boss = 1; boss <= 4; boss++) for (const ward of [0, 1, 2, 3]) {
      const b = start(config, sas, {boss, ward, energy: 0}, 2)
      b.heroes.team[1].shield = 8
      const step = end(config, b, sas, {}, {energy: 3, hand: ['a']})
      const lethal = boss + ward <= 3
      assert.equal(step.result.outcome, lethal ? 'win' : 'active')
      assert.deepEqual(events(step), lethal ? ['hydra'] : ['hydra', 'sas', 'dashboard'])
      assert.equal(step.heroes.turn, lethal ? 2 : 3)
      assert.equal(step.heroes.energy, lethal ? 0 : 3)
      assert.deepEqual(step.heroes.hand, lethal ? [] : ['a'])
      assert.equal(step.opening === null, lethal)
      assert.equal(step.result.after.overflow, null)
      assert.deepEqual(history(resume(config, step)), {
        hydra: 2, dashboard: lethal ? null : 3, sas: lethal ? null : 2
      })
    }
  }
})

test('B6.1q · the single slot and the legacy ledger agree through a full five-turn cycle', () => {
  const config = trial(['sas'], 1)
  let modern = start(config)
  const old = {...ledger, equipped: 'sas'}
  let legacy = beginFragmentBattle(old, party, {boss: 160, maxBoss: 160})
  const initial = sas.start(life(legacy))
  for (let turn = 1; turn <= 5; turn++) {
    legacy = resolveFragmentTurn(old, json(legacy), sas, legacy.opening ?? initial)
    modern = end(config, resume(config, modern))
    for (const key of ['heroes', 'result', 'opening']) assert.deepEqual(modern[key], legacy[key])
    assert.deepEqual(modern.activations, legacy.activation ? [legacy.activation] : [])
    assert.equal(history(modern).sas, legacy.fragment.triggeredAt)
  }
})

test('B6.1q · Inbox and Query preserve one Macro tick and do not cancel the later surcharge', () => {
  const config = trial(['sas', 'query', 'inbox'])
  const ready = start(config, sas, {ward: 11, hand: ['v'], pile: ['a']})
  const {step} = exchangeLoadoutCard(config, ready, {
    campaignId: 'A', battleId: config.battleId, key: 'v', confirmed: true
  })
  const cast = resolveLoadoutCard(config, resume(config, step), 'a', [{type: 'hit', amount: 8}])
  assert.deepEqual([cast.heroes.boss, cast.heroes.ward, history(cast).sas], [157, 3, null])
  const first = end(config, resume(config, cast))
  assert.deepEqual(first.activations,
    [{id: 'sas', turn: 1, effect: 'macro', slot: 0, duration: 2, remaining: 1}])
  const second = end(config, resume(config, first))
  assert.deepEqual(second.result.loss, [9, 6, 6])
  assert.deepEqual([second.opening.macro, second.opening.overflow], [null, 0])
  assert.equal(sas.cost(second.opening, {owner: 0, cost: 1}), 2)
  const third = end(config, resume(config, second))
  assert.equal(third.result.strike.canMerge, false)
  assert.deepEqual(history(third), {inbox: 1, query: 1, sas: 1})
})

test('B6.1q · the shield can stop the direct hit while the last Macro tick still lands', () => {
  const config = trial(['sas', 'keeper', 'hydra'])
  const ready = start(config)
  const first = end(config, ready, sas, {}, {hand: ['v']})
  assert.deepEqual([ready.heroes.energy, first.heroes.energy], [5, 4])
  const guard = resolveLoadoutCard(config, resume(config, first), 'v', protect(8))
  const second = end(config, guard)
  assert.deepEqual([second.result.loss[0], second.result.fullBlocks], [1, 0])
  assert.equal(second.result.interrupted, true)
  assert.deepEqual([second.opening.macro, second.opening.overflow], [null, null])
  assert.deepEqual(history(second), {keeper: 1, hydra: null, sas: 1})
})

test('B6.1q · a fallen carrier saves SAS, and a later cleanse cannot refund a used charge', () => {
  const config = trial(['keeper', 'sas'])
  const death = end(config, start(config, sas, {hp: {chronos: 13}}), sas, {redirect: 1})
  assert.deepEqual([life(death)[1], death.opening.macro, history(death).sas], [0, null, null])
  const next = end(config, resume(config, death))
  assert.equal(next.activations[0].effect, 'overflow')
  const used = end(config, start(config))
  const clean = resume(config, used)
  clean.opening = sas.cleanse(clean.opening, 0, 'macro')
  const second = end(config, clean)
  assert.deepEqual([second.result.loss[0], second.opening.overflow, second.activations], [6, 0, []])
  assert.equal(history(second).sas, 1)
})

test('B6.1q · a new cycle does not recharge SAS or replay Hydra and Dashboard', () => {
  const config = trial(trio)
  let b = start(config)
  for (let turn = 1; turn <= 7; turn++) {
    if (turn >= 2 && turn <= 5) b.heroes.team.forEach(h => { h.shield = 50 })
    b = end(config, resume(config, b))
    if (turn > 2) assert.deepEqual(b.activations, [])
  }
  assert.deepEqual([b.opening.macro, b.opening.overflow], [0, 0])
  assert.deepEqual(history(b), {hydra: 2, dashboard: 3, sas: 1})
  assert.equal(end(config, b).result.strike.canMerge, true)
})

test('B6.1q · Dashboard penalties are decided by the announced phase, before energy refresh', () => {
  for (const ids of variants(3)) for (const boss of [61, 60]) {
    const config = trial(ids, 3, 'dashboard')
    const b = start(config, dashboard, {boss, ward: 0}, 3)
    b.heroes.team[0].shield = 17
    const step = end(config, b, dashboard, {}, {energy: 2})
    const waived = ids.includes('sas')
    const counter = ids.includes('hydra')
    const penalty = !waived && boss === 61 ? 1 : 0
    assert.equal(step.heroes.boss, boss - (counter ? 3 : 0))
    assert.equal(step.heroes.ward, 4)
    assert.deepEqual(step.result.next, {energyPenalty: penalty, blockFirstCombo: !waived && boss === 60})
    assert.deepEqual([step.heroes.energy, step.opening.e], [2 - penalty, 2 - penalty])
    const event = step.activations.find(e => e.id === 'sas')
    assert.equal(event?.effect, waived ? (boss === 61 ? 'energyPenalty' : 'blockFirstCombo') : undefined)
    assert.deepEqual(resume(config, step), json(step))
  }
})

test('B6.1q · Hallucination fee, phase change and lethal counter share the same impact', () => {
  for (const ids of variants(3)) for (const boss of [91, 3]) {
    const config = trial(ids, 3, null)
    const b = start(config, hallucination, {boss}, 2)
    b.heroes.team[1].shield = 10
    const step = end(config, b, hallucination)
    const counter = ids.includes('hydra')
    if (counter && boss === 3) {
      assert.deepEqual([step.opening, events(step), step.result.after.paid], [null, ['hydra'], false])
      continue
    }
    const waived = ids.includes('sas')
    assert.equal(step.result.upgrade, counter ? hallucination.hallucination.upgrade : null)
    const saved = resume(config, step)
    const quoted = hallucination.play(saved.opening, {owner: 1, key: 'a', cost: 1, amount: 8})
    assert.equal(quoted.price, waived ? 1 : 2)
    assert.equal(saved.opening.paid, waived)
    assert.equal(history(saved).sas, waived ? 2 : undefined)
  }
})

test('B6.1q · fire, echo, reflection or team defeat can finish before any fragment triggers', () => {
  const config = trial(trio)
  for (const [boss, fire, perBlock, reflect] of [[5, [4], 0, false], [4, [], 4, false], [4, [], 0, true]]) {
    const b = start(config, sas, {boss, fire}, 2)
    b.heroes.team[1].shield = 8
    b.heroes.round.reflect = reflect
    const step = end(config, b, sas, {perBlock})
    assert.deepEqual([step.result.outcome, step.opening, step.activations], ['win', null, []])
    assert.deepEqual(history(resume(config, step)), {hydra: null, dashboard: null, sas: null})
  }
  const final = end(config, start(config, sas, {hp: {aegis: 13, chronos: 0, ember: 0}}))
  assert.deepEqual([final.result.outcome, final.opening, final.activations], ['loss', null, []])
})

test('B6.1q · restore rejects a stale attempt, invalid trigger turn or contradicted activation', () => {
  const config = trial(trio)
  const used = end(config, start(config))
  const saved = json(used)
  for (const value of [undefined, null, 0, -1, 0.5, '1', 2, 3]) {
    const bad = json(saved)
    bad.state.fragments.find(f => f.id === 'sas').triggeredAt = value
    assert.throws(() => resume(config, bad), RangeError)
    assert.throws(() => end(config, bad), RangeError)
  }
  const retry = {...config, battleId: 'return-2', encounter: {...config.encounter, battleId: 'return-2'}}
  assert.throws(() => resume(retry, used), RangeError)
  assert.throws(() => resume(trial(['sas']), used), RangeError)
  assert.throws(() => end(config, saved, dashboard), /Wrong boss/)
  assert.equal(history(start(retry)).sas, null)
  assert.deepEqual(used, saved)
  delete saved.activations
  const next = end(config, resume(config, saved))
  assert.deepEqual([next.opening.macro, next.opening.overflow, next.activations], [null, 0, []])
})
