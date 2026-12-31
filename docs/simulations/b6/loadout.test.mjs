import assert from 'node:assert/strict'
import {test} from 'node:test'
import {begin, resolveBossTurn} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as hydra21 from '../b4/v21/hydra.mjs'
import * as keeper21 from '../b4/v21/keeper.mjs'
import {bossIds} from './fragments.mjs'
import {equipLoadout, initialLoadout} from './slots.mjs'
import {
  beginFragmentBattle, resolveFragmentTurn, beginLoadoutBattle, restoreLoadoutBattle,
  resolveLoadoutCard, resolveLoadoutUltimate, resolveLoadoutTurn
} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const ledger = {campaignId: 'A', owned: ['hydra', 'keeper']}
const variants = [[], ['hydra'], ['keeper'], ['keeper', 'hydra']]
const json = value => JSON.parse(JSON.stringify(value))
const announce = ({heroes}) => ({
  turn: heroes.turn, before: heroes.boss, life: heroes.team.map(h => h.hp)
})
const guard = [{type: 'shield', amount: 8, target: 'aegis'}]
const backup = party.map(target => ({type: 'shield', amount: 5, target}))
const history = battle => battle.state.fragments.map(f => f.triggeredAt)

function setup(selected, capacity = 2, bossId) {
  const battleId = 'attempt-1'
  const plan = {ledger, capacity, battleId}
  const request = {campaignId: 'A', selected}
  if (bossId) {
    plan.encounter = {campaignId: 'A', mode: 'challenge', bossId, battleId}
    request.battleId = battleId
  }
  const {after, reason} = equipLoadout(plan, initialLoadout(plan), request, 'before-battle')
  assert.equal(reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, loadout: after}
}
const pair = setup(variants[3])

test('B6.1m · two starting energy, four choices, one legal shield sequence per variant', () => {
  const outcomes = []
  for (const ids of variants) {
    const config = setup(ids)
    const start = beginLoadoutBattle(config, party, {energy: 2, hand: ['v', 'g']})
    const first = resolveLoadoutCard(config, start, 'v', guard)
    const saved = restoreLoadoutBattle(config, json(first))
    assert.deepEqual(saved, first)
    let ready = saved
    if (ids.includes('keeper')) ready = resolveLoadoutCard(config, saved, 'g', backup)
    else assert.throws(() => resolveLoadoutCard(config, saved, 'g', backup), /Kartu/)
    const step = resolveLoadoutTurn(config, ready, hydra, announce(start))
    outcomes.push([start.heroes.energy, ready.heroes.charge, step.result.fullBlocks,
      step.result.loss[0], step.heroes.boss, history(step)])
    assert.equal(step.heroes.energy, 4)
    assert.deepEqual(json(step), restoreLoadoutBattle(config, json(step)))
  }
  assert.deepEqual(outcomes, [
    [2, 1, 0, 5, 80, []], [2, 1, 0, 5, 80, [null]],
    [3, 3, 1, 0, 80, [1]], [3, 3, 1, 0, 77, [1, 1]]
  ])
})

test('B6.1m · Keeper can delay the Chronos passive, spending the fifth point restores it', () => {
  const options = {hand: ['v', 'g', 'd', 'a']}
  const outcomes = []
  for (const [config, spend] of [[setup(['hydra']), false], [pair, false], [pair, true]]) {
    const start = beginLoadoutBattle(config, party, options)
    const first = resolveLoadoutCard(config, start, 'v', guard)
    let step = resolveLoadoutCard(config, first, 'g', backup)
    if (spend) step = resolveLoadoutCard(config, step, 'd', [{type: 'hit', amount: 7}])
    step = resolveLoadoutCard(config, step, 'a', [{type: 'hit', amount: 8}])
    const impact = resolveLoadoutTurn(config, step, hydra, announce(start))
    outcomes.push([step.heroes.energy, step.heroes.charge, impact.heroes.boss])
  }
  assert.deepEqual(outcomes, [[0, 4, 68], [1, 4, 69], [0, 5, 61]])
})

test('B6.1m · previews, saves and a later volley never replay a spent trigger', () => {
  const options = {hand: ['v', 'g'], charge: 6}
  const start = beginLoadoutBattle(pair, party, options)
  assert.deepEqual(start.activations, [{id: 'keeper', turn: 1, energy: 1}])
  const loaded = restoreLoadoutBattle(pair, json(start))
  assert.equal(loaded.heroes.energy, 5)
  const card = resolveLoadoutCard(pair, loaded, 'v', guard)
  const ready = resolveLoadoutCard(pair, card, 'g', backup)
  const opening = announce(ready)
  const before = structuredClone([ready, opening, pair, options])
  const advance = () => resolveLoadoutTurn(pair, ready, hydra, opening, {}, {energy: 3})
  const preview = advance()
  assert.deepEqual([ready, opening, pair, options], before)
  const step = advance()
  assert.deepEqual(step, preview)
  assert.deepEqual(step.activations, [{id: 'hydra', turn: 1, power: 3, absorbed: 0, damage: 3}])
  assert.deepEqual([step.heroes.energy, step.opening.e], [3, 3])
  const second = restoreLoadoutBattle(pair, json(step))
  const protectedTeam = resolveLoadoutUltimate(pair, second, 'aegis')
  assert.deepEqual(protectedTeam.opening, second.opening)
  const next = resolveLoadoutTurn(pair, protectedTeam, hydra, protectedTeam.opening)
  assert.deepEqual([next.result.fullBlocks, next.result.reflected, next.heroes.boss,
    next.activations, history(next)], [3, 8, 69, [], [1, 1]])
  assert.deepEqual(history(beginLoadoutBattle({...pair, battleId: 'attempt-2'}, party)), [null, 1])
})

test('B6.1m · partial first hit, three later blocks, one boss resolution and one counter', () => {
  const start = beginLoadoutBattle(pair, party, {charge: 6, fire: [4, 4], hand: ['v']})
  const partial = resolveLoadoutCard(pair, start, 'v', guard)
  const one = resolveLoadoutTurn(pair, partial, hydra, announce(start))
  assert.equal(one.result.loss[0], 5)
  assert.deepEqual(history(one), [null, 1])
  const two = resolveLoadoutUltimate(pair, restoreLoadoutBattle(pair, json(one)), 'aegis')
  let calls = 0
  const model = {resolve(...args) { calls++; return hydra.resolve(...args) }}
  const step = resolveLoadoutTurn(pair, two, model, two.opening, {perBlock: 4})
  const {tick, fullBlocks, echo, reflected} = step.result
  assert.deepEqual([calls, tick, fullBlocks, echo, reflected, step.activations.length,
    step.heroes.boss, step.heroes.fire, history(step)], [1, 5, 3, 12, 8, 1, 47, [], [2, 1]])
})

test('B6.1m · one-slot migration matches legacy turns, explicit empty overrides old equipment', () => {
  for (const chosen of variants.slice(0, 3)) {
    const config = {...setup(chosen, 1), ledger: {...ledger, equipped: 'keeper'}}
    const old = chosen.length ? {...ledger, equipped: chosen[0]} : ledger
    const options = {energy: 0, fire: [4]}
    const legacy = beginFragmentBattle(old, party, options)
    const modern = beginLoadoutBattle(config, party, options)
    assert.deepEqual(modern.heroes, legacy.heroes)
    for (const b of [legacy, modern]) b.heroes.team[0].shield = 13
    const expected = resolveFragmentTurn(old, legacy, hydra, announce(legacy))
    const step = resolveLoadoutTurn(config, modern, hydra, announce(modern))
    for (const key of ['heroes', 'result', 'opening']) assert.deepEqual(step[key], expected[key])
    assert.deepEqual(step.activations, expected.activation ? [expected.activation] : [])
    assert.deepEqual(history(step), chosen.length ? [expected.fragment.triggeredAt] : [])
  }
})

test('B6.1m · all four variants match direct B3/B4 reference across ten bosses', async () => {
  let cases = 0
  for (const id of bossIds) {
    const model = await import('../b4/' + id + '.mjs')
    const {maxHp, phaseAt = 40} = model[id]
    for (const ids of variants) {
      const config = setup(ids)
      for (const boss of [1, 3, 4, phaseAt + 3, maxHp]) for (const ward of [0, 1, 3, 4]) {
        for (const shield of [0, 40]) {
          const options = {boss, maxBoss: maxHp, ward}
          const ready = beginLoadoutBattle(config, party, options)
          const plain = begin(party, {...options, energy: ids.includes('keeper') ? 5 : 4})
          assert.deepEqual(ready.heroes, plain)
          ready.heroes.team[0].shield = plain.team[0].shield = shield
          const life = plain.team.map(h => h.hp)
          let opening = {...model.start?.(life), turn: 1, before: maxHp, boss, ward, life}
          if (id === 'inbox') opening.openingHand = []
          if (id === 'hallucination') {
            opening = model.identify({...opening, openingHand: [], layout: 0}, []).after
          }
          // With zero or one blocked hit, B4's own echo gives the reference
          // impact at exactly the right time, even before a recharge or heal.
          const ref = resolveBossTurn(plain, model, opening, {perBlock: ids.includes('hydra') ? 3 : 0})
          assert.equal(ref.result.fullBlocks, Number(shield > 0))
          const actual = resolveLoadoutTurn(config, ready, model, opening)
          const label = [id, ids.join('+'), boss, ward, shield].join('/')
          assert.deepEqual(actual.heroes, ref.heroes, label)
          assert.deepEqual(actual.opening, ref.opening, label)
          assert.deepEqual(actual.result, {...ref.result, echo: 0}, label)
          assert.equal(actual.activations.length, Number(ref.result.echo > 0), label)
          assert.deepEqual(restoreLoadoutBattle(config, json(actual)), json(actual), label)
          cases++
        }
      }
    }
  }
  assert.equal(cases, 1600)
})

test('B6.1m · a challenge binds the boss and the attempt, also with v21 profiles', () => {
  for (const [bossId, model, legacy, wrong] of [
    ['hydra', hydra, hydra21, keeper], ['keeper', keeper, keeper21, hydra]
  ]) {
    const config = setup(['hydra', 'keeper'], 3, bossId)
    const start = beginLoadoutBattle(config, party)
    start.heroes.team[0].shield = 40
    const run = m => resolveLoadoutTurn(config, start, m, announce(start))
    const ordinary = run(model)
    const old = run(legacy)
    assert.deepEqual(old.heroes, ordinary.heroes)
    assert.deepEqual(history(old), [1, 1])
    assert.throws(() => run(wrong), /Wrong boss/)
    assert.throws(() => beginLoadoutBattle({...config, battleId: 'old'}, party), RangeError)
    const other = {...config, encounter: {...config.encounter, bossId: wrong.hydra ? 'hydra' : 'keeper'}}
    assert.throws(() => restoreLoadoutBattle(other, json(old)), RangeError)
    assert.throws(() => restoreLoadoutBattle(setup(variants[3], 3), json(old)), RangeError)
  }
})

test('B6.1m · terminal fire, echo, reflection and simultaneous defeat pre-empt the counter', () => {
  for (const [boss, fire, reflect, perBlock] of [[5, [4], false, 0], [4, [], false, 4], [6, [], true, 0]]) {
    const start = beginLoadoutBattle(pair, party, {boss, fire})
    start.heroes.team[0].shield = 13
    start.heroes.round.reflect = reflect
    const step = resolveLoadoutTurn(pair, start, hydra, announce(start), {perBlock})
    assert.deepEqual([step.result.outcome, step.activations, history(step)], ['win', [], [null, 1]])
  }
  const last = beginLoadoutBattle(pair, party,
    {hp: {aegis: 1, chronos: 0, ember: 0}, boss: 4, maxBoss: 136, charge: 6})
  last.heroes.turn = last.state.turn = 9
  const ready = resolveLoadoutUltimate(pair, last, 'aegis')
  const draw = resolveLoadoutTurn(pair, ready, keeper, announce(ready), {lastActor: 0})
  assert.deepEqual([draw.result.outcome, draw.activations, draw.opening], ['draw', [], null])
  assert.deepEqual(history(restoreLoadoutBattle(pair, json(draw))), [null, 1])
})

test('B6.1m · a block of 13 reflects six, then Hydra deals at most the remaining HP', () => {
  for (const boss of [6, 7, 8, 9, 10]) {
    const start = beginLoadoutBattle(pair, party, {boss})
    start.heroes.team[0].shield = 13
    start.heroes.round.reflect = true
    const step = resolveLoadoutTurn(pair, start, hydra, announce(start))
    assert.equal(step.result.reflected, 6)
    assert.equal(step.activations.length, Number(boss > 6))
    assert.equal(step.activations[0]?.damage ?? 0, Math.min(3, boss - 6))
    assert.equal(step.heroes.boss, Math.max(0, boss - 9))
    assert.deepEqual(restoreLoadoutBattle(pair, json(step)), step)
  }
})

test('B6.1m · reject changed selection, attempt, campaign, turn or damaged histories before use', () => {
  const start = beginLoadoutBattle(pair, party, {charge: 6, hand: ['v']})
  const opening = announce(start)
  const other = {...pair, ledger: {...ledger, campaignId: 'B'},
    loadout: {...pair.loadout, campaignId: 'B'}}
  for (const config of [other, {...pair, battleId: 'attempt-2'}, setup(['hydra']),
    setup(['keeper']), setup([]), setup(variants[3], 3)]) {
    assert.throws(() => restoreLoadoutBattle(config, json(start)), RangeError)
    assert.throws(() => resolveLoadoutCard(config, start, 'v', guard), RangeError)
    assert.throws(() => resolveLoadoutUltimate(config, start, 'aegis'), RangeError)
    assert.throws(() => resolveLoadoutTurn(config, start, hydra, opening), RangeError)
  }
  const [h, k] = start.state.fragments
  for (const fragments of [null, [h], [h, h], [k, h], [h, k, k], [null, k],
    [h, {...k, triggeredAt: null}], [h, {...k, triggeredAt: 2}],
    ...[undefined, 0, -1, 0.5, 1, 2, '1'].map(triggeredAt => [{...h, triggeredAt}, k])]) {
    const bad = json({...start, state: {...start.state, fragments}})
    assert.throws(() => restoreLoadoutBattle(pair, bad), RangeError)
    assert.throws(() => resolveLoadoutTurn(pair, bad, hydra, opening), RangeError)
  }
  for (const bad of [null, {...start, state: {...start.state, turn: 2}},
    {...start, heroes: {turn: 1, energy: 5}}, {...start, heroes: {...start.heroes, hand: ['v', 'v']}},
    {...start, heroes: {...start.heroes, energy: -1}}, {...start, opening: {...opening, turn: 2}}]) {
    assert.throws(() => restoreLoadoutBattle(pair, bad), RangeError)
  }
  start.heroes.team[0].shield = 13
  const saved = json(resolveLoadoutTurn(pair, start, hydra, opening))
  saved.state.fragments[0].triggeredAt = null
  assert.throws(() => restoreLoadoutBattle(pair, saved), RangeError)
})

test('B6.1m · reject unsupported combinations, overflow and injected B3 effects', () => {
  for (const id of bossIds.filter(id => !['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor'].includes(id))) {
    const config = {...pair, ledger: {...ledger, owned: bossIds},
      loadout: {...pair.loadout, selected: ['keeper', id]}}
    if (id === 'corporate') config.encounter = {
      campaignId: 'A', battleId: pair.battleId, bossId: 'hydra', mode: 'challenge'
    }
    assert.throws(() => beginLoadoutBattle(config, party), /Unsupported fragment/)
  }
  for (const battleId of [undefined, '', ' A', 1]) {
    assert.throws(() => beginLoadoutBattle({...pair, battleId}, party), RangeError)
  }
  assert.throws(() => beginLoadoutBattle(pair, party, {energy: Number.MAX_SAFE_INTEGER}), RangeError)
  const start = beginLoadoutBattle(pair, party)
  for (const injected of [{tick: 5}, {reflectCap: 8}]) {
    assert.throws(() => resolveLoadoutTurn(pair, start, hydra, announce(start), injected), /Dávku/)
  }
})

test('B6.1m · a resumed save owns its cards, triggers and announcement independently', () => {
  const start = beginLoadoutBattle(pair, party)
  const step = resolveLoadoutTurn(pair, start, hydra, announce(start), {}, {hand: ['v']})
  const saved = json(step)
  const resumed = restoreLoadoutBattle(pair, saved)
  resumed.heroes.hand.pop()
  resumed.state.fragments[0].triggeredAt = 1
  resumed.opening.life[0] = 0
  assert.deepEqual(saved, json(step))
  assert.deepEqual(history(saved), [null, 1])
  const next = resolveLoadoutCard(pair, saved, 'v', guard)
  assert.deepEqual(next.heroes.hand, [])
  assert.equal(next.heroes.energy, 3)
})

test('B6.1m · full absorption consumes Hydra and lethal damage cancels the next deal', () => {
  for (const ward of [0, 1, 2, 3, 4]) {
    const start = beginLoadoutBattle(pair, party, {boss: 2, ward, energy: 0, hp: {aegis: 40}})
    start.heroes.team[0].shield = 13
    start.heroes.round.heal = 'aegis'
    const step = resolveLoadoutTurn(pair, start, hydra, announce(start), {}, {hand: ['a']})
    const lethal = ward <= 1
    const absorbed = Math.min(ward, 3)
    assert.deepEqual(step.activations, [{id: 'hydra', turn: 1, power: 3, absorbed,
      damage: Math.min(2, 3 - absorbed)}])
    assert.deepEqual(history(step), [1, 1])
    assert.deepEqual(restoreLoadoutBattle(pair, json(step)), step)
    if (lethal) {
      assert.deepEqual([step.heroes.turn, step.heroes.energy, step.heroes.team[0].hp,
        step.heroes.hand, step.opening, step.result.outcome], [1, 1, 40, [], null, 'win'])
      assert.throws(() => resolveLoadoutTurn(pair, step, hydra, announce(start)), /skončil/)
    } else {
      assert.deepEqual([step.heroes.turn, step.heroes.team[0].hp, step.heroes.hand], [2, 41, ['a']])
    }
  }
})
