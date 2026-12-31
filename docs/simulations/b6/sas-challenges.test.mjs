import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as sas from '../b4/sas.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import {sasChallenges} from './sas-challenges.mjs'
import {restoreLoadoutBattle} from './effects.mjs'
import {battle, party, hit, shield, json, life, prepare, earned, settle, checkCampaign} from './challenge-fixtures.mjs'

const story = prepare('sas')
const ids = ['sas-once', 'sas-filled', 'sas-total']
const [once, filled, total] = ids
const hand = ['a', 'u', 'd', 'g', 'v']

function remove(run, target, amount) {
  const b = run.current
  b.opening = sas.applyHit({...b.opening, boss: b.heroes.boss, life: life(b)}, {target, amount}).after
}

function clear(setup) {
  const run = battle(setup, sas, {hand})
  const {cast} = run
  const next = (cards = hand, effects = {}) => run.impact(effects, {hand: cards})
  const valid = target => cast('v', shield(target, 8))
  const weaken = () => { cast('w'); run.current.opening.weak = true }
  const cover = () => cast('g', ...party.map(id => shield(id, 5)))
  function attack(target) {
    cast('a', hit(8))
    cast('u', hit(10))
    if (target) valid(target)
    else cast('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  attack()
  next()
  attack('aegis')
  next()
  assert.equal(sas.cost(run.current.opening, {owner: 0, cost: 1}), 1)
  attack('aegis')
  next(['g', 'w', 'p', 'a', 'd'])
  weaken()
  cover()
  cast('p', hit(3))
  next(hand, {perBlock: 4})
  // B3 charges the card. Only the restored record takes its primary hit.
  cast('a')
  remove(run, 'batch1', 8)
  cast('u', hit(10))
  cast('d', hit(7))
  next(['g', 'w', 'v', 'a', 'd'])
  weaken()
  cover()
  valid('chronos')
  next(['v', 'p', 'a', 'g', 'd'])
  valid('chronos')
  cast('p', hit(3))
  cast('!0')
  next(hand, {perBlock: 4})
  attack('chronos')
  next()
  attack()
  next()
  cast('a', hit(8))
  return run.steps
}

const guard = [40, 40, 40]
const safe = {shields: guard}
const burn = {boss: 1, fire: [4]}
function probe(rounds, setup = story, options) {
  const run = battle(setup, sas, options)
  for (const {shields = [0, 0, 0], boss, fire = [], reflect = false, hits = [], redirect} of rounds) {
    const {heroes} = run.current
    for (const [target, amount] of hits) remove(run, target, amount)
    if (boss !== undefined) heroes.boss = boss
    heroes.team.forEach((h, i) => { h.shield = shields[i] })
    heroes.fire = fire
    heroes.round.reflect = reflect
    run.impact({redirect})
  }
  return run.steps
}
const goals = rounds => settle(story, probe(rounds)).completed

test('B6.2f · clear in two cycles, direct protection despite one tick, first win and revisit', () => {
  assert.deepEqual(sasChallenges.map(g => g.id), ids)
  const steps = clear(story)
  assert.deepEqual(steps.map(b => b.heroes.boss), [138, 120, 102, 87, 70, 70, 47, 29, 7, 0])
  assert.equal(steps[1].result.loss[0], 1)
  assert.equal(steps[1].result.interrupted, true)
  assert.equal(steps[3].result.warning.force, 22)
  assert.equal(steps[4].result.strike.force, 16)
  assert.equal(steps[5].result.interrupted, true)
  checkCampaign(story, clear, ids, probe([safe, burn]))
})

test('B6.2f · carrier needs direct cover in both phases, a clean hero or a death is not a rescue', () => {
  for (const before of [81, 80]) for (const delta of [-1, 0, 1, 3]) {
    const direct = before > 80 ? 6 : 8
    const steps = probe([{boss: before}, {shields: [direct + delta, 40, 40]}, burn])
    assert.equal(steps[1].result.loss[0], 3 - delta)
    assert.deepEqual(settle(story, steps).completed, delta < 0 ? [] : [filled])
  }
  assert.deepEqual(goals([safe, safe, burn]), [once])
  const fallen = probe([{}, burn], story, {hp: {aegis: 12, chronos: 11, ember: 10}})
  assert.equal(fallen[0].result.interrupted, true)
  assert.deepEqual(settle(story, fallen).completed, [])
  const lost = probe([{}, {shields: [6, 6, 6]}, burn], story, {hp: {aegis: 14, chronos: 12, ember: 10}})
  assert.deepEqual(settle(story, lost).completed, [])
})

test('B6.2f · two restored records must both be gone, excess minion damage is never transferred', () => {
  for (const last of [0, 5, 6, 8]) {
    const hits = [['batch1', 12]]
    if (last) hits.push(['batch2', last])
    const steps = probe([{}, {}, safe, safe, {...safe, hits}, burn])
    assert.deepEqual(steps[3].opening.minions, [6, 6])
    assert.equal(steps[4].result.strike.bonus, last >= 6 ? 0 : 6)
    assert.equal(steps[4].heroes.boss, 160)
    assert.deepEqual(settle(story, steps).completed, last >= 6 ? [total] : [])
  }
})

test('B6.2f · cancellation before the total, knockout of its target and lethal reflection', () => {
  const rounds = [safe, safe, safe, safe]
  const hits = [['batch1', 6]]
  assert.deepEqual(goals([...rounds, {...burn, hits}]), [once])
  assert.deepEqual(goals([...rounds, {...safe, hits, boss: 1, reflect: true}]), [once, total])
  const fallen = probe([...rounds, {hits}, burn], story, {hp: {aegis: 10, chronos: 9, ember: 8}})
  assert.deepEqual(settle(story, fallen).completed, [once])
})

test('B6.2f · preview, defeat and simultaneous elimination cannot grant earlier successes', () => {
  for (const reflect of [false, true]) {
    const steps = probe([safe, {boss: 1, shields: [2, 2, 2], reflect}],
      story, {hp: {aegis: 1, chronos: 1, ember: 1}})
    const result = settle(story, steps)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.equal(result.fragment, null)
  }
})

test('B6.2f · reject transferred marks, bad target, forged minions and inconsistent bonus', () => {
  for (const mutate of [
    s => { s[1].result.strike.dotTarget = 1 }, s => { s[0].result.strike.carrier = 2 },
    s => { s[1].result.interrupted = false }, s => { s[3].result.after.minions[0] = 0 },
    s => { s[4].result.strike.playerTargets.push('batch2') }, s => { s[4].result.strike.bonus = 6 },
    s => { s[5].state.campaignId = 'X' }
  ]) {
    const steps = clear(story)
    mutate(steps)
    assert.throws(() => settle(story, steps), RangeError)
  }
})

const plan = sasRule => ({...earned('sas', ids), sasRule})
test('B6.2f · one selected penalty per fight, no automatic credit for removing it after impact', () => {
  for (const [rule, expected, ticks, minions] of [
    [undefined, 'macro', 1, 1], ['repeat', 'macro', 0, 1],
    ['cost', 'overflow', 2, 1], ['link', 'merged', 2, 1]
  ]) {
    const setup = plan(rule)
    const steps = probe([{}, {}, safe, safe, burn], setup)
    assert.deepEqual(steps.flatMap(s => s.activations.map(e => e.effect)), [expected])
    assert.equal(steps.filter(s => s.result.strike?.dotTarget === 0).length, ticks)
    assert.equal(steps[3].opening.minions.filter(Boolean).length, minions)
    assert.deepEqual(restoreLoadoutBattle(setup, json(steps[3])), steps[3])
    assert.equal(steps[0].result.interrupted, false)
    assert.equal(steps[1].result.interrupted, false)
  }
})

test('B6.2f · price protection applies to Dashboard, locked and changed rules rejected', () => {
  const setup = {...earned('sas', [filled], ['sas'], 'dashboard'), sasRule: 'cost'}
  const run = battle(setup, dashboard)
  for (let i = 0; i < 3; i++) run.impact()
  assert.equal(run.current.heroes.energy, 4)
  assert.equal(run.current.activations[0].effect, 'energyPenalty')
  const [b] = probe([{}], plan('link'))
  assert.throws(() => restoreLoadoutBattle(plan('cost'), b), RangeError)
  assert.throws(() => battle({...earned('sas', [once]), sasRule: 'link'}, sas), RangeError)
  assert.throws(() => battle({...earned('sas', ids, []), sasRule: 'cost'}, sas), RangeError)
})
