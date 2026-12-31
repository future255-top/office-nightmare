import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as keeper from '../b4/keeper.mjs'
import * as v21 from '../b4/v21/keeper.mjs'
import * as hydra from '../b4/hydra.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate, resolveLoadoutTurn,
  resolveLoadoutMeetingTurn, restoreLoadoutBattle} from './effects.mjs'
import {createChallenges, restoreChallenges, settleChallenges, claimChallenge, keeperTurns} from './challenges.mjs'
import {keeperChallenges} from './keeper-challenges.mjs'

const party = ['aegis', 'chronos', 'ember']
const ledger = {campaignId: 'A', owned: ['hydra']}
const journal = createChallenges(ledger)
const ids = ['keeper-deadline', 'keeper-overtime', 'keeper-signature']
const [deadline, overtime, signature] = ids
const json = x => JSON.parse(JSON.stringify(x))
const life = b => b.heroes.team.map(h => h.hp)
const start = b => ({turn: 1, life: life(b), before: b.heroes.maxBoss})
const hit = amount => ({type: 'hit', amount})
const shield = (target, amount) => ({type: 'shield', target, amount})
function prepare(ledger, battleId, challenges, selected = [], keeperTurn, bossId = 'keeper') {
  const plan = {ledger, battleId, bossId, capacity: Math.max(1, selected.length), challenges, keeperTurn}
  const choice = {campaignId: ledger.campaignId, selected}
  if (ledger.owned.includes(bossId)) {
    plan.encounter = {campaignId: ledger.campaignId, battleId, bossId, mode: 'challenge'}
    choice.battleId = battleId
  }
  const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  assert.equal(ready.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, loadout: ready.after}
}
const story = prepare(ledger, 'first-keeper', journal)
const finish = (steps, setup = story, saved = setup.challenges) => settleChallenges(setup, saved, steps, true)
const claim = (owned, saved, id, patch) =>
  claimChallenge(owned, saved, {campaignId: 'A', id, confirmed: true, ...patch})
const opening = {maxBoss: 136, boss: 136}

// Controlled tier I deals, no bonus energy or fragments. End overtime
// with one energy. Aegis plays last on turn 3 and takes the signature.
function firstClear(setup = story, model = keeper) {
  const attack = ['a', 'u', 'd', 'h', 'p']
  const paired = ['a', 'u', 'w', 'r', 'v']
  let b = beginLoadoutBattle(setup, party, {...opening, hand: attack})
  b.opening = start(b)
  const steps = []
  const cast = (key, ...parts) => { b = resolveLoadoutCard(setup, b, key, parts) }
  const impact = (hand, effects = {}) => {
    b = resolveLoadoutTurn(setup, b, model, b.opening, effects, {hand})
    steps.push(b)
    b = restoreLoadoutBattle(setup, json(b))
  }
  function pair() {
    cast('a', hit(8))
    cast('u', hit(10))
  }
  function trio() {
    pair()
    cast('d', hit(b.heroes.team[0].shield ? 7 : 4))
  }
  trio()
  impact(paired)
  pair()
  impact(['v', 'p', 'd', 'w', 'a'])
  cast('v', shield('aegis', 8))
  cast('p', hit(3))
  b = resolveLoadoutUltimate(setup, b, 'aegis')
  impact(attack, {lastActor: 0, perBlock: 4})
  trio()
  impact(paired)
  pair()
  impact(attack)
  trio()
  impact(['a', 'r', 'u', 'w', 'p'], {lastActor: 0})
  cast('a', hit(8))
  return [...steps, b]
}

// Boundary fixtures supply resources immediately before B3/B4 impact.
// The boss resolves exactly once. All steps pass through a JSON restore.
function probe(rounds, setup = story, options = {}) {
  let b = beginLoadoutBattle(setup, party, {...opening, ...options})
  b.opening = start(b)
  return rounds.map(({boss, guard = [0, 0, 0], energy, fire = [], reflect = false, weak = false,
    effects = {}, next = {}}) => {
    b = restoreLoadoutBattle(setup, json(b))
    if (boss !== undefined) b.heroes.boss = boss
    if (energy !== undefined) b.heroes.energy = energy
    b.heroes.fire = fire
    b.heroes.round.reflect = reflect
    b.heroes.team.forEach((hero, i) => { hero.shield = guard[i] })
    b = resolveLoadoutTurn(setup, b, keeper, {...b.opening, weak}, effects, next)
    return b
  })
}
const safe = {guard: [24, 24, 24]}
const burn = {boss: 1, fire: [4]}

test('B6.2b · all three in one first win on turn seven, identical under the two B4 names', () => {
  assert.deepEqual(keeperChallenges.map(g => g.id), ids)
  const steps = firstClear()
  const original = json([story, steps])
  assert.deepEqual(steps.map(b => b.heroes.boss), [114, 96, 73, 48, 30, 8, 0])
  assert.deepEqual(steps[2].result.blocked, [16, 8, 8])
  assert.deepEqual([steps[2].result.echo, steps[2].result.reflected], [12, 8])
  assert.deepEqual(steps.slice(0, 6).map(b => b.result.strike.phase), [1, 1, 1, 1, 2, 2])
  assert.equal(steps[6].result, undefined)
  const result = finish(steps)
  assert.deepEqual(result, {ledger: {campaignId: 'A', owned: ['hydra', 'keeper']}, fragment: 'keeper',
    challenges: {campaignId: 'A', completed: ids, claimed: []}, completed: ids, outcome: 'win', reason: 'first-win'})
  const replay = firstClear(story, v21)
  assert.notEqual(replay[2].result.strike.name, steps[2].result.strike.name)
  assert.deepEqual(finish(json(replay)), result)
  assert.deepEqual(finish(json(steps)), result)
  assert.deepEqual(json([story, steps]), original)
})

test('B6.2b · seventh turn inclusive, eighth late, won by burn or retaliation', () => {
  for (const n of [6, 7, 8]) for (const end of [burn, {...safe, boss: 1, reflect: true}]) {
    const steps = probe([...Array(n - 1).fill(safe), end])
    assert.equal(steps.at(-1).heroes.turn, n)
    assert.deepEqual(finish(steps).completed, n <= 7 ? ids : [overtime, signature])
  }
})

test('B6.2b · one actual group overtime disqualifies even when fully blocked or lethal to Keeper', () => {
  for (const first of [0, 1]) for (const second of [0, 1]) {
    const steps = probe([safe, {...safe, energy: first}, safe, safe, {...safe, energy: second}, burn])
    assert.deepEqual(finish(steps).completed, first && second ? ids : [deadline, signature])
  }
  const lethal = probe([safe, {...safe, energy: 0, boss: 1, reflect: true}])
  assert.equal(lethal[1].result.fullBlocks, 3)
  assert.deepEqual(finish(lethal).completed, [deadline])
  const cancelled = probe([safe, {...burn, energy: 0}])
  assert.equal(cancelled[1].result.strike, null)
  assert.deepEqual(finish(cancelled).completed, [deadline, overtime])
})

test('B6.2b · use the overtime flag, not target count or next hand energy', () => {
  for (const energy of [0, 1]) {
    const steps = probe([safe, {...safe, energy, next: {energy: 1 - energy}}, burn],
      story, {hp: {chronos: 0, ember: 0}})
    assert.deepEqual(steps[1].result.strike.target, [0])
    assert.equal(steps[1].heroes.energy, 1 - energy)
    assert.deepEqual(finish(steps).completed, energy ? [deadline, overtime] : [deadline])
  }
})

test('B6.2b · 54 signature thresholds across both phases, all owners, weakening and exact cover', () => {
  let checked = 0
  for (const before of [69, 68]) for (const lastActor of [0, 1, 2]) {
    for (const reduction of [0, 3, 4]) for (const margin of [-1, 0, 1]) {
      const expected = (before === 69 ? 16 : 19) - reduction
      const guard = [20, 20, 20]
      guard[lastActor] = expected + margin
      const effects = {lastActor, weakPower: reduction || 3}
      const steps = probe([safe, {...safe, boss: before}, {weak: !!reduction, effects, guard, boss: 60}, burn])
      const {strike, fullBlocks} = steps[2].result
      assert.equal(strike.forces[lastActor], expected)
      assert.equal(fullBlocks, margin < 0 ? 2 : 3)
      assert.deepEqual(finish(steps).completed, margin < 0 ? [deadline, overtime] : ids)
      checked++
    }
  }
  assert.equal(checked, 54)
})

test('B6.2b · the actual signer matters, a later complete signature can recover an earlier miss', () => {
  const block = {guard: [16, 0, 0]}
  const steps = probe([safe, safe, block, burn])
  assert.equal(steps[2].result.strike.signer, 0)
  assert.equal(steps[2].result.fullBlocks, 1)
  assert.deepEqual(finish(steps).completed, ids)
  const miss = {...block, effects: {lastActor: 2}}
  assert.deepEqual(finish(probe([safe, safe, miss, burn])).completed, [deadline, overtime])
  const recovery = probe([safe, safe, miss, safe, safe, {...block, effects: {lastActor: 0}}, burn])
  assert.deepEqual(finish(recovery).completed, ids)
})

test('B6.2b · a cancelled signature does not count, a performed signature counts before lethal reactions', () => {
  assert.deepEqual(finish(probe([safe, safe, burn])).completed, [deadline, overtime])
  for (const [boss, perBlock, reflect] of [[12, 4, false], [8, 0, true], [20, 4, true]]) {
    const steps = probe([safe, safe, {...safe, boss, effects: {lastActor: 1, perBlock}, reflect}])
    const result = steps.at(-1).result
    assert.equal(result.echo + result.reflected, boss)
    assert.deepEqual(finish(steps).completed, ids)
  }
})

test('B6.2b · no partial credit on preview, active attempt, later loss or simultaneous knockout', () => {
  const steps = firstClear()
  const results = [settleChallenges(story, journal, steps, false), finish(steps.slice(0, 3))]
  for (const reflect of [false, true]) {
    const defeat = probe([safe, safe, safe, safe, {boss: 1, energy: 0, reflect, guard: [2, 2, 2]}],
      story, {hp: {aegis: 1, chronos: 1, ember: 1}})
    results.push(finish(defeat))
  }
  assert.deepEqual(results.map(r => r.reason), ['preview', 'active', 'loss', 'draw'])
  for (const result of results) {
    assert.equal(result.fragment, null)
    assert.deepEqual(result.completed, [])
    assert.deepEqual(result.ledger, ledger)
    assert.deepEqual(result.challenges, journal)
  }
})

test('B6.2b · restore and return for two missing goals without touching Hydra or ordinary rewards', () => {
  const saved = {campaignId: 'A', completed: ['hydra-team'], claimed: ['hydra-team']}
  const firstSteps = probe([safe, {...safe, energy: 0}, burn])
  const first = finish(firstSteps, story, saved)
  assert.deepEqual(first.completed, [deadline])
  const twice = finish(firstSteps, {...story, ledger: first.ledger}, json(first.challenges))
  assert.equal(twice.reason, 'already-owned')
  assert.deepEqual(twice.completed, [])
  const paid = claim(first.ledger, first.challenges, deadline).after
  const setup = prepare(first.ledger, 'revisit', paid)
  const replay = firstClear(setup)
  const result = finish(replay, setup)
  assert.deepEqual(result, {ledger: first.ledger, fragment: null, reason: 'return', outcome: 'win',
    completed: [overtime, signature], challenges: {campaignId: 'A',
      completed: ['hydra-team', ...ids], claimed: ['hydra-team', deadline]}})
  assert.deepEqual(finish(json(replay), setup, json(result.challenges)), {...result, completed: []})
  assert.throws(() => finish(replay, {...setup, battleId: 'stale'}), RangeError)
  assert.throws(() => finish(replay, {...setup, ledger}, journal), RangeError)
})

test('B6.2b · inconsistent phase, wrong caster, modified evidence and mixed histories rejected', () => {
  const steps = firstClear()
  for (const mutate of [
    s => { s[1].result.strike.spread = true }, s => { s[0].result.strike.spread = true },
    s => { s[2].result.strike.signer = 2 }, s => { s[2].result.strike.signer = null },
    s => { s[2].result.strike.forces[0]-- }, s => { s[2].result.blocked[0]-- },
    s => { s[2].result.strike.target = [0, 1, 1] }, s => { s[2].result.fullBlocks-- },
    s => { s[3].result.strike.phase = 2 }, s => { s[4].result.strike.phase = 1 },
    s => { s[2].result.tick = 100 }, s => { s[2].result.strike = null },
    s => { s[1].state.battleId = 'other' }, s => { s[1].state.campaignId = 'B' },
    s => { s[1].heroes.maxBoss = 80 }, s => { s.splice(1, 1) }, s => s.push(s.at(-1))
  ]) {
    const copy = json(steps)
    mutate(copy)
    assert.throws(() => finish(copy), RangeError)
  }
  assert.throws(() => finish(steps, {...story, bossId: 'hydra'}), RangeError)
})

const owned = {campaignId: 'A', owned: ['hydra', 'keeper', 'meeting']}
function claimed(goals) {
  let saved = {campaignId: 'A', completed: [...ids], claimed: []}
  for (const id of goals) saved = claim(owned, saved, id).after
  return saved
}
function schedule(turn, selected = ['keeper'], goals = ids) {
  return prepare(owned, 'scheduled', claimed(goals), selected, turn)
}

test('B6.2b · all eight claim subsets unlock only their dates, no foreign, preview or duplicate payment', () => {
  assert.deepEqual(keeperTurns(ledger, journal), [])
  assert.equal(claim(owned, journal, signature).reason, 'incomplete')
  for (let mask = 0; mask < 8; mask++) {
    const subset = ids.filter((id, i) => mask & (1 << i))
    const saved = restoreChallenges(owned, json(claimed(subset)))
    const turns = [1, ...[7, 2, 3].filter((n, i) => mask & (1 << i)).sort((a, b) => a - b)]
    assert.deepEqual(keeperTurns(owned, saved), turns)
    for (const [i, id] of ids.entries()) {
      const turn = [7, 2, 3][i]
      const ready = schedule(turn, ['keeper'], subset)
      assert.equal(claim(owned, saved, id, {confirmed: false}).reason, 'preview')
      assert.equal(claim(owned, saved, id, {campaignId: 'B'}).reason, 'foreign-campaign')
      if (subset.includes(id)) {
        assert.equal(claim(owned, saved, id).reason, 'already-claimed')
        assert.equal(beginLoadoutBattle(ready, party).heroes.energy, 4)
      } else {
        assert.throws(() => beginLoadoutBattle(ready, party), RangeError)
      }
    }
  }
  assert.throws(() => restoreChallenges(ledger, claimed(ids)), RangeError)
  assert.throws(() => restoreChallenges(owned, {...claimed(ids), claimed: [signature, signature]}), RangeError)
})

test('B6.2b · move, never copy, the single energy point across all four dates and eight turns', () => {
  for (const due of [1, 2, 3, 7]) for (const energy of [0, 3, 4]) {
    const setup = schedule(due)
    const b = beginLoadoutBattle(setup, party, {...opening, energy})
    const rounds = Array.from({length: 7}, () => ({...safe, next: {energy}}))
    const trace = [b, ...probe(rounds, setup, {energy})]
    assert.deepEqual(trace.flatMap(step => step.activations), [{id: 'keeper', turn: due, energy: 1}])
    for (const [i, step] of trace.entries()) {
      assert.equal(step.heroes.energy, energy + Number(i + 1 === due))
      if (step.opening) assert.equal(step.opening.e, step.heroes.energy)
      assert.equal(step.state.fragments[0].triggeredAt, i + 1 < due ? null : due)
      assert.deepEqual(restoreLoadoutBattle(setup, json(step)), step)
    }
  }
  assert.deepEqual(probe([safe, safe], schedule(1)), probe([safe, safe], schedule(undefined)))
})

test('B6.2b · expiry on early win, loss and draw, no payout on a terminal impact', () => {
  for (const end of [burn, {boss: 1, guard: [2, 2, 2], reflect: true, energy: 0}, {energy: 0}]) {
    const setup = schedule(3)
    const trace = probe([safe, end], setup, {hp: {aegis: 1, chronos: 1, ember: 1}})
    const step = trace.at(-1)
    assert.equal(step.opening, null)
    assert.equal(step.state.fragments[0].triggeredAt, null)
    assert.deepEqual(step.activations, [])
    assert.deepEqual(restoreLoadoutBattle(setup, json(step)), step)
  }
  const last = probe([...Array(5).fill(safe), {...safe, boss: 8, reflect: true}], schedule(7)).at(-1)
  assert.equal(last.result.outcome, 'win')
  assert.equal(last.state.fragments[0].triggeredAt, null)
})

test('B6.2b · a point saved for turn two avoids spread after the same four energy spend', () => {
  for (const due of [1, 2]) {
    const setup = schedule(due)
    const [ready] = probe([{...safe, next: {hand: ['u', 'g']}}], setup)
    const attack = resolveLoadoutCard(setup, ready, 'u', [hit(10)])
    const backup = resolveLoadoutCard(setup, attack, 'g', party.map(id => shield(id, 5)))
    const impact = resolveLoadoutTurn(setup, backup, keeper, backup.opening)
    assert.equal(backup.heroes.energy, due === 1 ? 0 : 1)
    assert.equal(impact.result.strike.spread, due === 1)
    assert.deepEqual(impact.result.strike.forces, due === 1 ? [5, 5, 5] : [0, 9, 0])
    assert.deepEqual(impact.result.loss, due === 1 ? [0, 0, 0] : [0, 4, 0])
    assert.equal(impact.heroes.energy, 4)
  }
})

test('B6.2b · reward applies in a three-slot loadout after a counter and a carried card', () => {
  const setup = schedule(2, ['meeting', 'keeper', 'hydra'])
  const b = beginLoadoutBattle(setup, party, {...opening, hand: ['a']})
  b.heroes.team[0].shield = 15
  const request = {campaignId: 'A', battleId: setup.battleId, turn: 1, key: 'a', confirmed: true}
  const move = resolveLoadoutMeetingTurn(setup, b, keeper, start(b), request, {}, {energy: 3, hand: ['v']})
  assert.equal(move.reason, 'carried')
  assert.deepEqual(move.step.activations.map(e => [e.id, e.turn]), [['hydra', 1], ['meeting', 1], ['keeper', 2]])
  assert.deepEqual(move.step.heroes.hand, ['a', 'v'])
  assert.deepEqual([move.step.heroes.energy, move.step.opening.e, move.step.heroes.boss], [4, 4, 133])
  const restored = restoreLoadoutBattle(setup, json(move.step))
  assert.equal(resolveLoadoutCard(setup, restored, 'a', [hit(8)]).heroes.energy, 3)
})

test('B6.2b · locked dates, missing fragment, forged trigger or mid-battle reschedule rejected', () => {
  for (const due of [0, -1, null, 2.5, '2', 4, 8, true]) {
    assert.throws(() => beginLoadoutBattle(schedule(due), party), RangeError)
  }
  assert.throws(() => beginLoadoutBattle(schedule(2, ['hydra']), party), RangeError)
  const setup = schedule(2)
  const ready = beginLoadoutBattle(setup, party, opening)
  const [paid] = probe([safe], setup)
  for (const step of [ready, paid]) {
    assert.throws(() => restoreLoadoutBattle(schedule(3), step), RangeError)
    assert.throws(() => restoreLoadoutBattle(schedule(1), step), RangeError)
    assert.throws(() => restoreLoadoutBattle(schedule(2, ['keeper'], [signature]), step), RangeError)
    const changed = json(step)
    changed.state.fragments[0].triggeredAt = step === ready ? 1 : null
    assert.throws(() => restoreLoadoutBattle(setup, changed), RangeError)
  }
  assert.throws(() => probe([{...safe, next: {energy: Number.MAX_SAFE_INTEGER}}], setup), RangeError)
})

test('B6.2b · a claimed date works on another boss without changing the existing Hydra reward', () => {
  const saved = {campaignId: 'A', completed: ['hydra-team', overtime], claimed: [overtime, 'hydra-team']}
  const setup = prepare(owned, 'revisit-hydra', saved, ['hydra', 'keeper'], 2, 'hydra')
  const b = beginLoadoutBattle(setup, party)
  b.heroes.team[0].shield = 13
  const step = resolveLoadoutTurn(setup, b, hydra, start(b))
  assert.deepEqual([b.heroes.energy, step.heroes.energy, step.heroes.boss], [4, 5, 76])
  assert.deepEqual(step.activations.map(e => e.id), ['hydra', 'keeper'])
  assert.deepEqual(restoreLoadoutBattle(setup, json(step)), step)
})
