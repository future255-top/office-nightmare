import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as dashboard from '../b4/dashboard.mjs'
import {dashboardChallenges} from './dashboard-challenges.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, restoreLoadoutBattle, resolveLoadoutUltimate} from './effects.mjs'
import {battle, party, hit, shield, json, life, prepare, earned, settle, checkCampaign} from './challenge-fixtures.mjs'

const story = prepare('dashboard')
const ids = ['dashboard-filter', 'dashboard-risk', 'dashboard-offline']
const [filter, risk, offline] = ids
const hand = ['a', 'u', 'd', 'g', 'v']

// B3 prices the cast, B4 handles the crystal target. No overflow to the boss.
function crystal(b, target, amount = 8) {
  const {opening, heroes} = b
  b.opening = dashboard.applyHit({...opening, life: life(b), boss: heroes.boss, ward: heroes.ward},
    {target, amount}).after
  heroes.ward = b.opening.ward
}
function clear(setup) {
  const run = battle(setup, dashboard, {hand})
  const {cast, impact} = run
  function attack(target) {
    if (target) {
      cast('a')
      crystal(run.current, target)
    } else cast('a', hit(8))
    cast('u', hit(10))
    if (run.current.heroes.boss) cast('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  attack('filter')
  impact({}, {hand: ['w', 'p', 'v', 'g', 'a']})
  cast('w')
  run.current.opening.weak = true
  cast('p', hit(3))
  cast('!0')
  impact({perBlock: 4}, {hand})
  attack('dax')
  impact({}, {hand})
  for (let turn = 4; turn <= 7; turn++) {
    attack()
    impact({}, {hand: turn === 7 ? ['a', 'u', 'r', 'w', 'p'] : hand})
  }
  attack()
  return run.steps
}

const burn = {boss: 1, fire: [4]}
function probe(rounds, options) {
  const run = battle(story, dashboard, options)
  for (const {hits = [], boss, guard = [30, 30, 30], reflect = false, fire = []} of rounds) {
    const {heroes} = run.current
    for (const [target, amount] of hits) crystal(run.current, target, amount)
    if (boss !== undefined) heroes.boss = boss
    heroes.fire = fire
    heroes.round.reflect = reflect
    heroes.team.forEach((h, i) => { h.shield = guard[i] })
    run.impact()
  }
  return run.steps
}
const cut = {hits: [['filter']]}
const sever = {hits: [['dax']]}
const goals = rounds => settle(story, probe(rounds)).completed

test('B6.2d · tier I clear, risk deliberately amplified before breaking the link, one claim per goal', () => {
  assert.deepEqual(dashboardChallenges.map(g => g.id), ids)
  const steps = clear(story)
  assert.deepEqual(steps.map(b => b.heroes.boss), [138, 117, 100, 78, 56, 34, 12, 0])
  assert.deepEqual(steps[1].result.strike.playerTargets, ['boss', 'dax'])
  assert.deepEqual(steps[1].result.blocked, [7, 7, 7])
  assert.equal(steps[2].result.interrupted, true)
  checkCampaign(story, clear, ids, probe([cut, burn]))
})

test('B6.2d · filter must actually break on its own turn, repair can create another opportunity', () => {
  for (const amount of [7, 8, 9]) {
    assert.deepEqual(goals([{hits: [['filter', amount]]}, burn]), amount < 8 ? [] : [filter])
  }
  const steps = probe([{}, cut, {}, cut, burn])
  assert.deepEqual(steps[2].result.restored, {target: 'filter', amount: 8})
  assert.deepEqual(settle(story, steps).completed, [filter, risk])
  assert.deepEqual(goals([{}, cut, {}, burn]), [risk])
})

test('B6.2d · a weaker wave after DAX breaks, two blocks or a cancelled attack give no risk credit', () => {
  for (const before of [61, 60]) for (let mask = 0; mask < 8; mask++) {
    const force = before === 61 ? 10 : 13
    const guard = party.map((_, i) => force - Number(!(mask & (1 << i))))
    assert.deepEqual(goals([{boss: before}, {guard}, burn]), mask === 7 ? [risk] : [])
  }
  assert.deepEqual(goals([{}, sever, burn]), [])
  assert.deepEqual(goals([{}, burn]), [])
  assert.deepEqual(goals([{}, {boss: 1, reflect: true}]), [risk])
})

test('B6.2d · only a real interrupted refresh counts, offline phase and lethal cleanup excluded', () => {
  for (const before of [61, 60]) {
    const steps = probe([cut, {...sever, boss: before}, {boss: 50}, burn])
    assert.deepEqual(settle(story, steps).completed, before === 61 ? [filter, offline] : [filter])
  }
  assert.deepEqual(goals([cut, sever, burn]), [filter])
  assert.deepEqual(goals([cut, sever, {boss: 1, reflect: true}]), [filter])
  assert.deepEqual(goals([{boss: 1, reflect: true}]), [])
  const repaired = probe([cut, {}, {}, burn])
  assert.equal(repaired[2].result.interrupted, false)
  assert.equal(repaired[2].heroes.energy, 3)
})

test('B6.2d · earlier successes give no credit on a loss or draw', () => {
  for (const reflect of [true, false]) {
    const steps = probe([cut, {}, sever, {}, {guard: [2, 2, 2], boss: 1, reflect}],
      {hp: {aegis: 1, chronos: 1, ember: 1}})
    const result = settle(story, steps)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.equal(result.fragment, null)
  }
})

test('B6.2d · reject forged interruption, invalid repair, resurrected crystal and conflicting targets', () => {
  for (const mutate of [
    s => { s[2].result.interrupted = false }, s => { s[2].result.strike.refresh = false },
    s => { s[0].result.after.crystals.filter = 8 }, s => { s[1].result.strike.playerTargets.push('filter') },
    s => { s[0].result.restored = {target: 'filter', amount: 8} }, s => { s[1].result.fullBlocks = 2 }
  ]) {
    const steps = clear(story)
    mutate(steps)
    assert.throws(() => settle(story, steps), RangeError)
  }
})

const plan = dashboardRule => ({...earned('dashboard', ids), dashboardRule})
function cover(setup, hp) {
  const b = beginLoadoutBattle(setup, party, {hand: ['g', 'v'], hp})
  return resolveLoadoutCard(setup, b, 'g', party.filter(id => hp[id] > 0).map(id => shield(id, 5)))
}
const shields = b => b.heroes.team.map(h => h.shield)
test('B6.2d · team rules share the same three points, stable ties, no fallen recipients or replay', () => {
  for (const rule of [undefined, 'highest', 'lowest', 'split']) {
    const setup = plan(rule)
    for (const hp of [[10, 25, 16], [25, 25, 25], [20, 0, 10], [10, 0, 0]]) {
      const current = cover(setup, Object.fromEntries(party.map((id, i) => [id, hp[i]])))
      const alive = hp.map((n, i) => i).filter(i => hp[i])
      const expected = hp.map(n => n ? 5 : 0)
      const values = alive.map(i => hp[i])
      const target = rule === 'highest' ? hp.indexOf(Math.max(...values)) :
        rule === 'lowest' ? hp.indexOf(Math.min(...values)) : alive[0]
      for (let i = 0; i < 3; i++) expected[rule === 'split' ? alive[i % alive.length] : target]++
      assert.deepEqual(shields(current), expected)
      assert.equal(current.activations.length, 1)
      const loaded = restoreLoadoutBattle(setup, json(current))
      const next = resolveLoadoutCard(setup, loaded, 'v', [shield('aegis', 8)])
      assert.deepEqual(next.activations, [])
    }
  }
})

test('B6.2d · single shield stays on its target, ultimate splits evenly, changed setup rejected', () => {
  const setup = plan('split')
  const b = beginLoadoutBattle(setup, party, {hand: ['v'], charge: 6})
  assert.deepEqual(shields(resolveLoadoutCard(setup, b, 'v', [shield('ember', 8)])), [0, 0, 11])
  const ulti = resolveLoadoutUltimate(setup, b, 'aegis')
  assert.deepEqual(shields(ulti), [9, 9, 9])
  assert.deepEqual(ulti.activations[0].shares.map(s => s.amount), [1, 1, 1])
  assert.throws(() => restoreLoadoutBattle(plan('lowest'), ulti), RangeError)
  for (const locked of [earned('dashboard', [filter]), earned('dashboard', ids, [])]) {
    assert.throws(() => beginLoadoutBattle({...locked, dashboardRule: 'split'}, party), RangeError)
  }
})
