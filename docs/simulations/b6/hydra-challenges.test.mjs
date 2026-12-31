import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as hydra from '../b4/hydra.mjs'
import * as v21 from '../b4/v21/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as inbox from '../b4/inbox.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import {createFragments} from './fragments.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutTurn, restoreLoadoutBattle} from './effects.mjs'
import {createChallenges, restoreChallenges, settleChallenges, claimChallenge} from './challenges.mjs'
import {hydraChallenges} from './hydra-challenges.mjs'

const party = ['aegis', 'chronos', 'ember']
const ledger = createFragments('A')
const fresh = createChallenges(ledger)
const ids = ['hydra-team', 'hydra-error', 'hydra-defense']
const [team, error, defense] = ids
const json = x => JSON.parse(JSON.stringify(x))
const hit = amount => ({type: 'hit', amount})
const shield = (target, amount) => ({type: 'shield', target, amount})
const life = b => b.heroes.team.map(h => h.hp)
const start = b => ({turn: 1, life: life(b), before: b.heroes.maxBoss})
const claim = (owned, saved, id, patch) =>
  claimChallenge(owned, saved, {campaignId: 'A', id, confirmed: true, ...patch})
function prepare(ledger, battleId, selected = [], challenges, bossId = 'hydra') {
  const plan = {ledger, capacity: Math.max(1, selected.length), bossId, battleId, challenges}
  const choice = {campaignId: ledger.campaignId, selected}
  if (ledger.owned.includes(bossId)) {
    plan.encounter = {campaignId: ledger.campaignId, battleId, bossId, mode: 'challenge'}
    choice.battleId = battleId
  }
  const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  assert.equal(ready.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, loadout: ready.after}
}
const story = prepare(ledger, 'first')

// A full first clear using primary effects of tier I cards and fixed B7 deals.
// No bonus energy, upgrade, rescue, fragment or starting charge.
function firstClear(setup = story, model = hydra) {
  const hand = ['a', 'u', 'd', 'h', 'p']
  let b = beginLoadoutBattle(setup, party, {hand})
  b.opening = start(b)
  const steps = []
  const cast = (key, ...parts) => { b = resolveLoadoutCard(setup, b, key, parts) }
  const impact = (next, effects = {}) => {
    b = resolveLoadoutTurn(setup, b, model, b.opening, effects, {hand: next})
    steps.push(b)
    b = restoreLoadoutBattle(setup, json(b))
  }
  cast('a', hit(8))
  cast('u', hit(10))
  cast('d', hit(4))
  impact(['w', 'g', 'p', 'a', 'r'])
  cast('w')
  b.opening.weak = true
  cast('g', ...party.map(id => shield(id, 5)))
  cast('p', hit(3))
  impact(['a', 'u', 'v', 'd', 'h'], {perBlock: 4})
  cast('a', hit(8))
  cast('u', hit(10))
  cast('v', shield('aegis', 8))
  impact(hand)
  cast('a', hit(8))
  cast('u', hit(10))
  cast('d', hit(4))
  impact(['a', 'd', 'w', 'p', 'v'])
  cast('a', hit(8))
  return [...steps, b]
}

// Independent boundary fixtures feed B3 pre-impact HP, shields and fire.
// The actual B4 response and all B6 triggers still run once per turn.
function probe(setup, rounds, options = {}, model = hydra) {
  let b = beginLoadoutBattle(setup, party, options)
  b.opening = start(b)
  return rounds.map(({boss, guard = [0, 0, 0], fire = [], reflect = false, weak = false, perBlock = 0}) => {
    b = restoreLoadoutBattle(setup, json(b))
    if (boss !== undefined) b.heroes.boss = boss
    b.heroes.fire = fire
    b.heroes.round.reflect = reflect
    b.heroes.team.forEach((hero, i) => { hero.shield = guard[i] })
    b = resolveLoadoutTurn(setup, b, model, {...b.opening, weak}, {perBlock})
    return b
  })
}
const burn = {boss: 1, fire: [4]}
const perfect = {guard: [8, 8, 8]}
const broken = {boss: 62}
const finish = (steps, setup = story, progress = fresh) => settleChallenges(setup, progress, steps, true)

test('B6.2a · all three in one first win, direct final cast, v21 and story labels agree', () => {
  assert.deepEqual(hydraChallenges.map(g => g.id), ids)
  const steps = firstClear()
  const original = json([story, fresh, steps])
  assert.deepEqual(steps.map(b => b.heroes.boss), [58, 43, 25, 3, 0])
  assert.deepEqual(steps[1].result.blocked, [5, 5, 5])
  assert.equal(steps[1].result.echo, 12)
  assert.equal(steps[2].result.interrupted, true)
  assert.equal(steps.at(-1).result, undefined)
  const result = finish(steps)
  assert.deepEqual(result, {ledger: {campaignId: 'A', owned: ['hydra']}, fragment: 'hydra',
    challenges: {campaignId: 'A', completed: ids, claimed: []}, completed: ids, outcome: 'win', reason: 'first-win'})
  const replay = firstClear(story, v21)
  assert.notEqual(replay[1].result.strike.name, steps[1].result.strike.name)
  assert.deepEqual(finish(json(replay)), result)
  assert.deepEqual(finish(json(steps)), result)
  assert.deepEqual(json([story, fresh, steps]), original)
})

test('B6.2a · preview, partial history and double confirmation never grant progress twice', () => {
  const steps = firstClear()
  for (const result of [settleChallenges(story, fresh, steps, false), finish(steps.slice(0, 3))]) {
    assert.equal(result.fragment, null)
    assert.deepEqual(result.completed, [])
    assert.deepEqual(result.challenges, fresh)
    assert.deepEqual(result.ledger, ledger)
  }
  const won = finish(steps)
  const again = finish(steps, {...story, ledger: won.ledger}, json(won.challenges))
  assert.equal(again.reason, 'already-owned')
  assert.equal(again.fragment, null)
  assert.deepEqual(again.completed, [])
  assert.deepEqual(again.challenges, won.challenges)
})

test('B6.2a · 17 vs 18 HP, nonlethal burn counts, a lethal tick cancels the move', () => {
  for (const loss of [17, 18, 19]) {
    for (const dose of [0, 5]) {
      const steps = probe(story, [{}, {}, {boss: 80 - loss + dose, fire: dose ? [4] : []}, burn])
      assert.equal(steps[2].result.tick, dose)
      assert.equal(steps[2].heroes.ward, loss >= 18 ? 0 : 11)
      assert.deepEqual(finish(steps).completed, loss >= 18 ? [team, error] : [team])
    }
  }
  for (const rounds of [[{}, burn], [{}, {}, burn]]) {
    const steps = probe(story, rounds)
    assert.equal(steps.at(-1).result.strike, null)
    assert.deepEqual(finish(steps).completed, [team])
  }
})

test('B6.2a · a full single block, partial group blocks and fewer than three targets do not qualify', () => {
  for (const weak of [true, false]) {
    const n = weak ? 5 : 8
    for (let mask = 0; mask < 8; mask++) {
      const guard = party.map((_, i) => n - Number(!(mask & (1 << i))))
      const steps = probe(story, [{guard: [13, 0, 0]}, {guard, weak}, burn])
      assert.deepEqual(finish(steps).completed, mask === 7 ? [team, defense] : [team])
    }
  }
  const short = probe(story, [{}, perfect, burn], {hp: {aegis: 13, chronos: 12, ember: 11}})
  assert.equal(short[1].result.fullBlocks, 2)
  assert.deepEqual(finish(short).completed, [])
})

test('B6.2a · lethal echo and reflection retain all three blocks, no double damage', () => {
  for (const [boss, perBlock, reflect] of [[12, 4, false], [8, 0, true], [20, 4, true]]) {
    const steps = probe(story, [{}, {...perfect, boss, perBlock, reflect}])
    const result = steps[1].result
    assert.equal(result.echo + result.reflected, boss)
    assert.deepEqual(finish(steps).completed, [team, defense])
    assert.equal(result.after.boss, 0)
  }
})

test('B6.2a · earlier goals survive a later casualty on victory, but not a loss or draw', () => {
  const steps = probe(story, [{guard: [13, 0, 0]}, perfect, broken, {}, burn], {hp: {aegis: 2, chronos: 2, ember: 2}})
  assert.deepEqual(finish(steps).completed, [error, defense])
  for (const reflect of [true, false]) {
    const end = {boss: 1, guard: [2, 2, 2], reflect}
    const trace = probe(story, [{guard: [13, 0, 0]}, perfect, broken, {guard: [13, 0, 0]}, end],
      {hp: {aegis: 1, chronos: 1, ember: 1}})
    const result = finish(trace)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.deepEqual(result.ledger, ledger)
    assert.deepEqual(result.challenges, fresh)
  }
})

test('B6.2a · a return fills only missing goals, preserves claims and grants no repeat fragment or story reward', () => {
  const first = finish(probe(story, [burn]))
  assert.deepEqual(first.completed, [team])
  const paid = claim(first.ledger, first.challenges, team)
  const setup = prepare(first.ledger, 'return', [], paid.after)
  const steps = firstClear(setup)
  const untouched = json([setup, paid.after])
  const again = finish(json(steps), setup, json(paid.after))
  assert.deepEqual(again, {ledger: first.ledger, challenges: {campaignId: 'A', completed: ids, claimed: [team]},
    fragment: null, completed: [error, defense], outcome: 'win', reason: 'return'})
  assert.deepEqual(json([setup, paid.after]), untouched)
  assert.deepEqual(finish(steps, setup, again.challenges), {...again, completed: []})
  assert.deepEqual(finish(probe(setup, [burn]), setup, again.challenges).challenges, again.challenges)
  assert.throws(() => finish(steps, {...setup, ledger}, fresh), RangeError)
  assert.throws(() => finish(steps, {...setup, battleId: 'other'}, paid.after), RangeError)
  assert.throws(() => finish(steps, {...setup, encounter: undefined}, paid.after), RangeError)
})

test('B6.2a · previews, foreign claims, independent claims in any order, JSON and a new campaign', () => {
  const won = finish(firstClear())
  const {ledger: owned, challenges} = won
  assert.equal(claim(ledger, fresh, team).reason, 'incomplete')
  assert.equal(claim(owned, challenges, team, {confirmed: false}).reason, 'preview')
  assert.equal(claim(owned, challenges, team, {campaignId: 'B'}).reason, 'foreign-campaign')
  for (const a of ids) for (const b of ids.filter(key => key !== a)) {
    const order = [a, b, ids.find(key => key !== a && key !== b)]
    let saved = challenges
    for (const id of order) {
      const result = claim(owned, saved, id)
      assert.equal(result.granted, id)
      assert.equal(saved.claimed.includes(id), false)
      saved = restoreChallenges(owned, json(result.after))
      assert.deepEqual(claim(owned, saved, id), {after: saved, granted: null, reason: 'already-claimed'})
    }
    assert.deepEqual(saved.claimed, order)
    assert.throws(() => restoreChallenges(createFragments('B'), saved), RangeError)
  }
  assert.deepEqual(challenges.claimed, [])
  assert.deepEqual(createChallenges(createFragments('B')), {...fresh, campaignId: 'B'})
  assert.throws(() => claim(owned, challenges, 'hydra'), RangeError)
  assert.throws(() => claim(owned, challenges, team, {confirmed: 1}), RangeError)
})

test('B6.2a · reject invalid saves, missing steps, inconsistent evidence and cross-battle reports', () => {
  const steps = firstClear()
  const won = finish(steps)
  for (const patch of [{claimed: [team, team]}, {completed: [team, team]}, {completed: [null]},
    {completed: ['unknown']}, {claimed: [error], completed: [team]}, {claimed: [undefined]},
    {campaignId: 'B'}, {claimed: null}, {completed: new Array(1)}, {xp: 2}]) {
    assert.throws(() => restoreChallenges(won.ledger, {...won.challenges, ...patch}), RangeError)
  }
  assert.throws(() => restoreChallenges(ledger, won.challenges), RangeError)
  for (const change of [
    s => s.splice(1, 1), s => s.push(s.at(-1)), s => s.unshift(s[0]),
    s => { s[1].state.campaignId = 'B' }, s => { s[1].state.battleId = 'other' },
    s => { s[1].state.bossId = 'keeper' }, s => { s[1].heroes.team.reverse() },
    s => { s[1].heroes.maxBoss = 136 }, s => { s[0].heroes.boss = 81 },
    s => { s[1].result.fullBlocks = 2 }, s => { s[1].result.blocked[1] = 4 },
    s => { s[1].result.strike.forces[1] = 0 }, s => { s[2].result.interrupted = false },
    s => { s[1].result.loss[0] = 1 }, s => { s[1].heroes.team[1] = null },
    s => { s[1].result.outcome = 'win' }, s => { s[1].result.after.turn = 4 },
    s => { delete s[2].result }, s => { s[4].heroes.boss = 1 }
  ]) {
    const bad = json(steps)
    change(bad)
    assert.throws(() => finish(bad), RangeError)
  }
  assert.throws(() => finish([]), RangeError)
  assert.throws(() => settleChallenges(story, fresh, steps, 'true'), RangeError)
  assert.throws(() => finish(steps, {...story, bossId: 'keeper'}), RangeError)
})

const later = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard']}
function rewardSetup(claimed, selected = ['hydra'], bossId = 'hydra') {
  let saved = {campaignId: 'A', completed: [...ids], claimed: []}
  for (const id of claimed) saved = claim(later, saved, id).after
  return prepare(later, 'reward', selected, saved, bossId)
}

test('B6.2a · all eight claim subsets, distinct conditions, no stacking, residual ward absorbs the same hit', () => {
  for (let mask = 0; mask < 8; mask++) {
    const chosen = ids.filter((_, i) => mask & (1 << i))
    const setup = rewardSetup(chosen)
    for (const ward of [0, 1, 3, 4, 5]) {
      for (const pattern of ['single', 'group', 'partial']) {
        const single = pattern === 'single'
        const group = pattern === 'group'
        const rounds = single ? [{guard: [13, 0, 0]}] : [{}, group ? perfect : {guard: [8, 8, 7]}]
        const step = probe(setup, rounds, {ward}).at(-1)
        const power = chosen.includes(team) && single || chosen.includes(defense) && group ||
          chosen.includes(error) && ward > 0 ? 4 : 3
        assert.deepEqual(step.activations, [{id: 'hydra', turn: rounds.length, power,
          absorbed: Math.min(ward, power), damage: Math.max(0, power - ward)}])
        assert.equal(step.heroes.boss, 80 - Math.max(0, power - ward))
        assert.equal(step.heroes.ward, Math.max(0, ward - power))
        assert.deepEqual(restoreLoadoutBattle(setup, json(step)), step)
      }
    }
  }
})

test('B6.2a · no bonus without an eligible first block, a matching claim and the equipped fragment', () => {
  const noHydra = rewardSetup(ids, ['keeper'])
  const trace = probe(noHydra, [{guard: [13, 0, 0]}, perfect])
  assert.equal(trace[1].heroes.boss, 80)
  const boosted = rewardSetup(ids)
  assert.equal(probe(boosted, [{guard: [12, 0, 0]}])[0].activations.length, 0)
  const one = probe(boosted, [{guard: [13, 0, 0]}, perfect])
  assert.equal(one[0].heroes.boss, 76)
  assert.equal(one[1].heroes.boss, 76)
  assert.deepEqual(one[1].activations, [])
  const casualty = probe(boosted, [{guard: [13, 0, 0]}], {hp: {ember: 0}})
  assert.equal(casualty[0].activations[0].power, 3)
  const spent = probe(rewardSetup([error]), [{guard: [13, 0, 0], reflect: true}], {ward: 6})
  assert.equal(spent[0].result.reflected, 6)
  assert.equal(spent[0].activations[0].power, 3)
  const legacy = prepare(later, 'reward', ['hydra'])
  assert.deepEqual(probe(legacy, [perfect]), probe(rewardSetup([]), [perfect]))
})

test('B6.2a · boosted lethal counter after echo and reflection, no repeat award, end state restores', () => {
  const setup = rewardSetup(ids, ['hydra', 'keeper', 'inbox'])
  const steps = probe(setup, [{}, {...perfect, boss: 24, perBlock: 4, reflect: true}])
  const end = steps.at(-1)
  assert.equal(end.result.outcome, 'win')
  assert.deepEqual([end.result.echo, end.result.reflected, end.activations[0].damage], [12, 8, 4])
  assert.deepEqual(restoreLoadoutBattle(setup, json(end)), end)
  const settled = finish(steps, setup, setup.challenges)
  assert.equal(settled.fragment, null)
  assert.deepEqual(settled.completed, [])
  assert.deepEqual(settled.ledger, later)
  const base = rewardSetup([], ['hydra', 'keeper', 'inbox'])
  assert.equal(probe(base, [{}, {...perfect, boss: 24, perBlock: 4, reflect: true}])[1].heroes.boss, 1)
})

test('B6.2a · saved rewards cannot be injected or swapped on a Keeper return', () => {
  const setup = rewardSetup([team], ['hydra'], 'keeper')
  const [step] = probe(setup, [{guard: [15, 0, 0]}], {maxBoss: 136, boss: 136}, keeper)
  assert.equal(step.heroes.boss, 132)
  const other = rewardSetup([error], ['hydra'], 'keeper')
  assert.throws(() => restoreLoadoutBattle(other, step), RangeError)
  assert.throws(() => restoreLoadoutBattle({...setup, challenges: undefined}, step), RangeError)
  assert.throws(() => restoreLoadoutBattle(setup, {...step, state: {...step.state, hydraRewards: [team, error]}}), RangeError)
  assert.throws(() => beginLoadoutBattle({...setup, challenges: {...setup.challenges, campaignId: 'B'}}, party), RangeError)
})

test('B6.2a · later cycles can recover a missed goal and repeat it without extra credit', () => {
  const single = {guard: [13, 0, 0]}
  const steps = probe(story, [single, {}, {}, single, perfect, broken, single, perfect, {boss: 44}, burn])
  assert.deepEqual(steps.filter(s => s.result.strike?.fortify).map(s => s.result.interrupted), [false, true, true])
  assert.equal(steps[2].heroes.ward, 11)
  assert.deepEqual(finish(steps).completed, ids)
})

test('B6.2a · a claimed reward waits for Keeper, then works on the normal first trip to Inbox', () => {
  const won = finish(firstClear())
  const paid = claim(won.ledger, won.challenges, team).after
  const locked = {ledger: won.ledger, capacity: 1}
  assert.equal(equipLoadout(locked, initialLoadout(locked),
    {campaignId: 'A', selected: ['hydra']}, 'before-battle').reason, 'locked')
  const afterKeeper = {campaignId: 'A', owned: ['hydra', 'keeper']}
  const setup = prepare(afterKeeper, 'third', ['hydra'], paid, 'inbox')
  assert.equal(setup.encounter, undefined)
  const b = beginLoadoutBattle(setup, party, {boss: 144, maxBoss: 144})
  b.heroes.team[0].shield = 15
  const step = resolveLoadoutTurn(setup, b, inbox, {...start(b), openingHand: []})
  assert.equal(step.heroes.boss, 140)
  assert.equal(step.activations[0].power, 4)
})

test('B6.2a · the shield bonus checks residual ward before Dashboard recharges', () => {
  const setup = rewardSetup([error], ['hydra'], 'dashboard')
  for (const ward of [0, 1, 4]) {
    const b = beginLoadoutBattle(setup, party, {boss: 150, maxBoss: 150, ward})
    b.heroes.team[0].shield = 20
    const step = resolveLoadoutTurn(setup, b, dashboard, {...dashboard.start(life(b)), ward})
    assert.equal(step.activations[0].absorbed, ward)
    assert.equal(step.result.wardAtImpact, 0)
    assert.equal(step.heroes.ward, 4)
    assert.equal(step.activations[0].power, ward ? 4 : 3)
    assert.equal(step.heroes.boss, 150 - (ward ? 4 : 3) + ward)
  }
})
