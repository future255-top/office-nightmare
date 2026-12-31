import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as query from '../b4/query.mjs'
import {queryChallenges} from './query-challenges.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate, resolveLoadoutTurn,
  restoreLoadoutBattle} from './effects.mjs'
import {battle, party, hit, shield, json, prepare, earned, settle, checkCampaign} from './challenge-fixtures.mjs'

const ids = ['query-join', 'query-delete', 'query-commit']
const [join, deletion, commit] = ids
const story = prepare('query')
const hand = ['a', 'u', 'd', 'g', 'v']

function clear(setup) {
  const run = battle(setup, query, {hand})
  const {cast} = run
  let losses = []
  function play(key, ...parts) {
    const before = run.current.heroes.boss
    cast(key, ...parts)
    losses.push(before - run.current.heroes.boss)
  }
  function impact(next = hand) {
    const step = run.impact({actionLoss: losses}, {hand: next})
    // All three DELETE casts must preserve the following five cards.
    if (step.heroes.turn % 3 === 0) assert.deepEqual(query.opening(step.opening, next), {kept: next, removed: null})
    losses = []
  }
  function pair() {
    play('a', hit(8))
    play('u', hit(10))
  }
  function trio() {
    pair()
    play('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  trio()
  impact()
  play('v', shield('aegis', 8))
  pair()
  impact()
  trio()
  impact()
  play('g', ...party.map(id => shield(id, 5)))
  play('!0')
  impact()
  pair()
  play('v', shield('ember', 8))
  impact()
  trio()
  impact()
  trio()
  impact()
  play('v', shield('ember', 8))
  pair()
  impact(['a', 'u', 'd', 'g', 'v'])
  play('a', hit(8))
  return run.steps
}

const burn = {boss: 1, fire: [4]}
const safe = {guard: [30, 30, 30]}
const stop = {guard: [8, 0, 0]}
const combo = {actions: [8, 4]}
function probe(rounds, options = {}, setup = story) {
  const run = battle(setup, query, options)
  for (const {guard = [0, 0, 0], actions, boss, weakPower, reflect = false, fire = [], perBlock = 0} of rounds) {
    const {heroes, opening} = run.current
    // Account for an injected boundary HP value as a single synthetic action.
    const actionLoss = actions ?? (boss === undefined ? [] : [heroes.boss - boss])
    heroes.boss = boss ?? heroes.boss - actionLoss.reduce((sum, n) => sum + n, 0)
    heroes.fire = fire
    heroes.round.reflect = reflect
    heroes.team.forEach((h, i) => { h.shield = guard[i] })
    opening.weak = !!weakPower
    run.impact({actionLoss, weakPower, perBlock})
  }
  return run.steps
}
const goals = rounds => settle(story, probe(rounds)).completed

test('B6.2e · first clear in both phases, protect three hands and finish by direct action', () => {
  assert.deepEqual(queryChallenges.map(g => g.id), ids)
  const steps = clear(story)
  assert.deepEqual(steps.map(b => b.heroes.boss), [134, 115, 93, 85, 67, 45, 23, 4, 0])
  assert.deepEqual(steps[3].result.fullBlocks, 2)
  assert.deepEqual([1, 4, 7].map(i => steps[i].result.interrupted), [true, true, true])
  assert.deepEqual([2, 5].map(i => steps[i].result.healed), [0, 0])
  checkCampaign(story, clear, ids, probe([safe, burn]))
})

test('B6.2e · INNER JOIN requires both actual shares, including uneven splits and phase changes', () => {
  for (const before of [79, 78]) for (const reduction of [0, 3, 4]) {
    const pool = (before === 79 ? 22 : 26) - reduction
    for (let mask = 0; mask < 4; mask++) {
      const guard = [Math.ceil(pool / 2) - (mask & 1), Math.floor(pool / 2) - (mask >> 1), 0]
      const rounds = [{boss: before}, safe, {}, {guard, weakPower: reduction || undefined}, burn]
      // First JOIN is not guarded. DELETE's previous target has the largest HP.
      const steps = probe(rounds)
      const targets = steps[3].result.strike.target
      assert.equal(targets.length, 2)
      const ordered = [0, 0, 0]
      targets.forEach((i, j) => { ordered[i] = guard[j] })
      rounds[3].guard = ordered
      assert.deepEqual(goals(rounds), mask ? [deletion] : [join, deletion])
    }
  }
  const solo = probe([safe, burn], {hp: {chronos: 0, ember: 0}})
  assert.equal(solo[0].result.fullBlocks, 1)
  assert.deepEqual(settle(story, solo).completed, [])
  assert.deepEqual(goals([{...safe, boss: 8, reflect: true}]), [join])
})

test('B6.2e · DELETE needs eight on every execution, independently of HP lost and hand length', () => {
  for (const before of [79, 78]) for (const n of [7, 8, 9]) {
    const steps = probe([{...safe, boss: before}, {guard: [n, 0, 0]}, burn])
    const step = steps[1]
    assert.equal(step.result.loss[0], (before === 79 ? 16 : 19) - n)
    assert.equal(query.opening(step.opening, hand).removed, n < 8 ? 'v' : null)
    assert.equal(query.opening(step.opening, ['a']).removed, null)
    assert.deepEqual(settle(story, steps).completed, n < 8 ? [join] : [join, deletion])
  }
  assert.deepEqual(goals([safe, burn]), [join])
  assert.deepEqual(goals([safe, stop, combo, safe, {}, burn]), [join, commit])
  assert.deepEqual(goals([safe, {}, combo, safe, safe, combo, burn]), [join, commit])
})

test('B6.2e · COMMIT needs the same protected hand and two consecutive positive action losses', () => {
  for (const actions of [[12], [8, 0, 4], [8, 4], [0, 8, 4], [8, 4, 0]]) {
    const steps = probe([safe, stop, {actions}, burn])
    const success = actions.some((v, i) => v && actions[i + 1])
    assert.equal(steps[2].result.healed, success ? 0 : 10)
    assert.deepEqual(settle(story, steps).completed, success ? ids : [join, deletion])
  }
  assert.deepEqual(goals([safe, {}, combo, burn]), [join])
  assert.deepEqual(goals([safe, stop, {actions: [8], fire: [4], reflect: true, guard: [20, 20, 20]}, burn]),
    [join, deletion])
  assert.throws(() => probe([safe, stop, {actions: [8, 4], boss: 130}]), RangeError)
})

test('B6.2e · lethal ticks cancel moves, a lethal reflection prevents the pending rollback', () => {
  assert.deepEqual(goals([burn]), [])
  assert.deepEqual(goals([safe, stop, burn]), [join, deletion])
  const steps = probe([safe, {...safe, boss: 14}, {actions: [8, 4], reflect: true, guard: [20, 20, 20]}])
  assert.equal(steps[2].result.strike.interrupted, true)
  assert.equal(steps[2].result.interrupted, null)
  assert.deepEqual(settle(story, steps).completed, [join, deletion])
  assert.deepEqual(goals([safe, {...safe, boss: 1, reflect: true}]), [join, deletion])
})

test('B6.2e · an earned JOIN does not survive later defeat or simultaneous elimination', () => {
  for (const reflect of [true, false]) {
    const steps = probe([safe, safe, {...safe, actions: [4, 4]},
      {boss: 1, guard: [2, 2, 0], reflect}], {hp: {aegis: 1, chronos: 1, ember: 0}})
    const result = settle(story, steps)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.equal(result.fragment, null)
  }
})

test('B6.2e · reject contradictory JOIN, DELETE, ROLLBACK and save records', () => {
  for (const mutate of [
    s => { s[0].result.strike.target = [0] }, s => { s[0].result.strike.forces[0]++ },
    s => { s[1].result.strike.blockNeeded = 7 }, s => { s[1].result.after.pendingDelete = true },
    s => { s[1].result.strike.interrupted = false }, s => { s[2].result.healed = 1 },
    s => { s[2].result.strike.healCap = 14 }, s => { s[4].result.strike.phase = 2 },
    s => { s[2].state.campaignId = 'B' }, s => { s[3].heroes.maxBoss = 150 }
  ]) {
    const bad = clear(story)
    mutate(bad)
    assert.throws(() => settle(story, bad), RangeError)
  }
})

const plan = queryRule => ({...earned('query', ids), queryRule})
const cast = (setup, b, key, ...parts) => resolveLoadoutCard(setup, b, key, parts)
const start = (setup, extra) => beginLoadoutBattle(setup, party,
  {boss: 156, maxBoss: 156, hand: ['a', 'd', 'u', 'v', 'g'], ...extra})

test('B6.2e · JOIN requires a card by another hero that turn, then one damaging attack', () => {
  const setup = plan('join')
  const first = cast(setup, start(setup), 'a', hit(8))
  const second = cast(setup, first, 'u', hit(10))
  assert.deepEqual(second.activations, [])
  const third = cast(setup, second, 'd', hit(4))
  assert.deepEqual(third.activations, [{id: 'query', turn: 1, power: 3, damage: 3}])
  assert.equal(third.heroes.boss, 131)
  const guarded = cast(setup, start(setup), 'v', shield('aegis', 8))
  const strike = cast(setup, guarded, 'a', hit(8))
  assert.equal(strike.heroes.boss, 145)
  const restored = restoreLoadoutBattle(setup, json(strike))
  assert.deepEqual(cast(setup, restored, 'd', hit(7)).activations, [])
  const impact = resolveLoadoutTurn(setup, guarded, query,
    {turn: 1, before: 156, life: [48, 32, 28]}, {}, {hand: ['a']})
  assert.deepEqual(cast(setup, impact, 'a', hit(8)).activations, [])
})

test('B6.2e · DELETE counts actual energy and HP loss, never a support passive or a lethal hit', () => {
  const setup = plan('delete')
  for (const energy of [1, 2]) for (const ward of [0, 10]) {
    const b = cast(setup, start(setup, {energy, ward}), 'a', hit(8))
    assert.equal(b.activations.length, Number(energy === 1 && ward === 0))
  }
  const support = start(setup, {energy: 1, hand: ['r']})
  assert.deepEqual(cast(setup, support, 'r', {type: 'energy', amount: 2}).activations, [])
  const lethal = cast(setup, start(setup, {energy: 1, boss: 8}), 'a', hit(8))
  assert.deepEqual(lethal.activations, [])
  const almost = cast(setup, start(setup, {energy: 1, boss: 10}), 'a', hit(8))
  assert.equal(almost.activations[0].damage, 1)
  assert.equal(almost.heroes.boss, 0)
})

test('B6.2e · COMMIT option affects offensive ultimates only, cannot stack with standard ward bonus', () => {
  const setup = plan('commit')
  const ready = start(setup, {charge: 6, ward: 4})
  const normal = cast(setup, ready, 'a', hit(8))
  assert.deepEqual(normal.activations, [])
  assert.equal(normal.heroes.boss, 152)
  assert.deepEqual(resolveLoadoutUltimate(setup, ready, 'aegis').activations, [])
  const ulti = resolveLoadoutUltimate(setup, ready, 'chronos')
  assert.equal(ulti.heroes.boss, 143)
  assert.equal(ulti.activations.length, 1)
  assert.deepEqual(resolveLoadoutUltimate(setup, start(setup, {charge: 6, ward: 14}), 'chronos').activations, [])
  const base = plan(undefined)
  assert.equal(cast(base, start(base, {ward: 4}), 'a', hit(8)).heroes.boss, 149)
})

test('B6.2e · one attack with Chronos and Query bonuses is one ROLLBACK action', () => {
  const setup = {...earned('query', [deletion]), queryRule: 'delete'}
  const run = battle(setup, query)
  run.current.heroes.team.forEach(h => { h.shield = 20 })
  run.impact()
  run.current.heroes.team[0].shield = 8
  run.impact({}, {hand: ['a'], energy: 1})
  run.cast('a', hit(8))
  const loss = 156 - run.current.heroes.boss
  assert.equal(loss, 12)
  const rollback = run.impact({actionLoss: [loss]})
  assert.equal(rollback.result.interrupted, false)
  assert.equal(rollback.result.healed, 10)
  assert.equal(rollback.heroes.boss, 154)
  run.current.heroes.boss = 1
  run.current.heroes.fire = [4]
  run.impact()
  const result = settle(setup, run.steps)
  assert.deepEqual(result.completed, [join])
})

test('B6.2e · inaccessible options and changed rules rejected on setup and JSON restore', () => {
  for (const rule of ['join', 'delete', 'commit']) {
    const setup = plan(rule)
    const b = start(setup)
    assert.deepEqual(restoreLoadoutBattle(setup, json(b)), b)
    assert.throws(() => restoreLoadoutBattle(plan(undefined), b), RangeError)
    assert.throws(() => start({...earned('query', []), queryRule: rule}), RangeError)
    assert.throws(() => start({...earned('query', ids, []), queryRule: rule}), RangeError)
  }
  assert.throws(() => start(plan('all')), RangeError)
})
