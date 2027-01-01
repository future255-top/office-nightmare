import assert from 'node:assert/strict'
import {test} from 'node:test'
import {begin, resolveBossTurn, resolveCard, ultimate} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import * as query from '../b4/query.mjs'
import * as auditor from '../b4/auditor.mjs'
import * as sas from '../b4/sas.mjs'
import {awardFragment, bossIds, createFragments, equipFragment} from './fragments.mjs'
import {beginFragmentBattle, resolveFragmentTurn} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const restore = value => JSON.parse(JSON.stringify(value))
const win = (state, bossId) => awardFragment(state, {
  campaignId: state.campaignId, bossId, confirmed: true, outcome: 'win'
}).after
const owned = win(win(createFragments('A'), 'hydra'), 'keeper')
const equip = (fragmentId, state = owned) =>
  equipFragment(state, {campaignId: state.campaignId, fragmentId}, 'before-battle').after
const H = equip('hydra')
const K = equip('keeper')
const life = heroes => heroes.team.map(h => h.hp)
const announce = ({heroes}) => ({turn: heroes.turn, before: heroes.boss, life: life(heroes)})

// Controlled impact snapshots, including later turns with no earlier full block.
function snapshot(turn, shields, options = {}) {
  const battle = beginFragmentBattle(H, party, options)
  battle.heroes.turn = battle.fragment.turn = turn
  shields.forEach((value, i) => { battle.heroes.team[i].shield = value })
  return battle
}

test('B6.1c · no automatic effect from ownership, empty slot matches a plain B3/B4 turn', () => {
  const options = {charge: 6, fire: [4]}
  const battle = beginFragmentBattle(owned, party, options)
  assert.deepEqual(battle.heroes, begin(party, options))
  assert.equal(battle.activation, null)
  battle.heroes.team[0].shield = 13
  const opening = announce(battle)
  const {fragment, activation, ...step} = resolveFragmentTurn(owned, battle, hydra, opening)
  assert.equal(activation, null)
  assert.equal(fragment.triggeredAt, null)
  assert.deepEqual(step, resolveBossTurn(battle.heroes, hydra, opening))
})

test('B6.1c · Keeper adds one spendable energy before the first card, never charge or a refill', () => {
  const options = {energy: 0, hand: ['a']}
  const ready = beginFragmentBattle(K, party, options)
  assert.deepEqual(ready.activation, {id: 'keeper', turn: 1, energy: 1})
  assert.deepEqual([ready.heroes.energy, ready.heroes.charge], [1, 0])
  const cast = resolveCard(ready.heroes, 'a', [{type: 'hit', amount: 8}])
  assert.deepEqual([cast.energy, cast.charge, cast.boss], [0, 1, 71])
  const saved = restore({...ready, heroes: cast})
  const step = resolveFragmentTurn(K, saved, hydra, announce(ready), {}, {energy: 3})
  assert.deepEqual([step.activation, step.heroes.energy, step.opening.e], [null, 3, 3])
  const later = resolveFragmentTurn(K, restore(step), hydra, step.opening)
  assert.deepEqual([later.heroes.energy, later.fragment.triggeredAt], [4, 1])
  assert.equal(beginFragmentBattle(K, party).heroes.energy, 5)
  assert.deepEqual(options, {energy: 0, hand: ['a']})
  assert.throws(() => beginFragmentBattle(K, party, {energy: Number.MAX_SAFE_INTEGER}), RangeError)
})

test('B6.1c · Keeper and Aurora each affect their own turn only', () => {
  const battle = beginFragmentBattle(K, ['aurora', 'chronos', 'ember'], {charge: 6})
  assert.equal(battle.heroes.energy, 5)
  battle.heroes = ultimate(battle.heroes, 'aurora')
  const second = resolveFragmentTurn(K, battle, hydra, announce(battle))
  const third = resolveFragmentTurn(K, second, hydra, second.opening)
  assert.deepEqual([battle.heroes.energy, second.heroes.energy, third.heroes.energy], [3, 5, 4])
})

test('B6.1c · first full block after a partial hit, then no second trigger after JSON', () => {
  const one = snapshot(1, [12, 0, 0])
  const two = resolveFragmentTurn(H, one, hydra, announce(one))
  assert.deepEqual([two.result.blocked[0], two.result.fullBlocks, two.activation], [12, 0, null])
  two.heroes.team[1].shield = 8
  const three = resolveFragmentTurn(H, two, hydra, two.opening)
  assert.deepEqual(three.activation, {id: 'hydra', turn: 2, power: 3, absorbed: 0, damage: 3})
  const four = resolveFragmentTurn(H, restore(three), hydra, three.opening)
  four.heroes.team.forEach(h => { h.shield = 13 })
  const five = resolveFragmentTurn(H, four, hydra, four.opening)
  assert.deepEqual([five.result.fullBlocks, five.activation, five.heroes.boss, five.heroes.ward],
    [1, null, 77, 11])
  assert.equal(five.fragment.triggeredAt, 2)
  assert.equal(beginFragmentBattle(H, party).fragment.triggeredAt, null)
})

test('B6.1c · three full blocks, one dose, three echoes, one capped reflection and one fragment', () => {
  const ready = snapshot(2, [], {charge: 6, fire: [4, 4]})
  ready.heroes = ultimate(ready.heroes, 'aegis')
  const opening = announce(ready)
  const effects = {perBlock: 4}
  const before = structuredClone([ready, opening, effects, H])
  let calls = 0
  const model = {resolve(...args) { calls++; return hydra.resolve(...args) }}
  const step = resolveFragmentTurn(H, ready, model, opening, effects)
  assert.equal(calls, 1)
  assert.deepEqual([ready, opening, effects, H], before)
  assert.deepEqual(resolveFragmentTurn(H, ready, hydra, opening, effects), step)
  const {tick, fullBlocks, echo, reflected, after} = step.result
  assert.deepEqual([tick, fullBlocks, echo, reflected, step.activation.damage], [5, 3, 12, 8, 3])
  assert.deepEqual([step.heroes.boss, after.boss, after.before, step.opening.before], [52, 52, 52, 52])
  assert.deepEqual(step.heroes.fire, [4])
  assert.deepEqual(step.heroes.team.map(h => h.shield), [1, 0, 0])
})

test('B6.1c · two full blocks still add exactly three points against the remaining ward', () => {
  const ready = snapshot(2, [8, 7, 9], {ward: 10})
  const step = resolveFragmentTurn(H, ready, hydra, announce(ready), {perBlock: 4})
  assert.deepEqual([step.result.fullBlocks, step.result.echo], [2, 8])
  assert.deepEqual([step.activation.absorbed, step.activation.damage, step.heroes.boss, step.heroes.ward],
    [2, 1, 79, 0])
  const protectedBoss = snapshot(1, [13], {ward: 5})
  const shield = resolveFragmentTurn(H, protectedBoss, hydra, announce(protectedBoss))
  assert.deepEqual([shield.activation.damage, shield.heroes.ward, shield.fragment.triggeredAt], [0, 2, 1])
})

test('B6.1c · fire, echo or reflection can finish first, and a simultaneous KO stays a draw', () => {
  const burning = snapshot(2, [8, 8, 8], {boss: 5, fire: [4, 4]})
  const fire = resolveFragmentTurn(H, burning, hydra, announce(burning))
  assert.deepEqual([fire.result.strike, fire.activation, fire.heroes.fire], [null, null, [4]])
  const echo = snapshot(1, [13], {boss: 4})
  assert.equal(resolveFragmentTurn(H, echo, hydra, announce(echo), {perBlock: 4}).activation, null)
  const guard = snapshot(2, [], {boss: 8, charge: 6})
  guard.heroes = ultimate(guard.heroes, 'aegis')
  assert.equal(resolveFragmentTurn(H, guard, hydra, announce(guard)).activation, null)
  const last = snapshot(9, [], {hp: {aegis: 1, chronos: 0, ember: 0}, boss: 4, maxBoss: 136, charge: 6})
  last.heroes = ultimate(last.heroes, 'aegis')
  const draw = resolveFragmentTurn(H, last, keeper, announce(last), {lastActor: 0})
  assert.deepEqual([draw.result.outcome, draw.activation, draw.opening], ['draw', null, null])
})

test('B6.1c · lethal counter is clamped, no new turn, delayed healing, energy or deal', () => {
  const ready = snapshot(2, [8, 0, 0], {boss: 2, energy: 0, hp: {aegis: 15}})
  ready.heroes.round.heal = 'aegis'
  const step = resolveFragmentTurn(H, ready, hydra, announce(ready), {}, {hand: ['a']})
  assert.deepEqual([step.activation.damage, step.result.outcome, step.heroes.boss, step.opening],
    [2, 'win', 0, null])
  assert.deepEqual([step.heroes.turn, step.result.after.turn, step.heroes.energy, step.heroes.hand],
    [2, 2, 0, []])
  assert.deepEqual([step.heroes.team[0].hp, step.heroes.team[0].shield], [15, 0])
})

test('B6.1c · Auditor strips protection before counting full blocks', () => {
  const ready = snapshot(2, [], {boss: 168, maxBoss: 168, charge: 6})
  ready.heroes = ultimate(ready.heroes, 'aegis')
  const opening = {...auditor.start(life(ready.heroes)), turn: 2}
  const step = resolveFragmentTurn(H, ready, auditor, opening, {perBlock: 4})
  assert.deepEqual(step.result.stripped, [5, 5, 5])
  assert.deepEqual(step.result.blocked, [3, 3, 3])
  assert.deepEqual([step.result.reflected, step.heroes.boss, step.activation], [4, 164, null])
})

test('B6.1c · Colossus counters use impact ward before recharge, death cancels repair and penalty', () => {
  for (const boss of [150, 2]) {
    const ready = snapshot(3, [20], {boss, maxBoss: 150, ward: 1})
    const opening = {...dashboard.start(life(ready.heroes)), turn: 3, crystals: {filter: 0, dax: 8}}
    const step = resolveFragmentTurn(H, ready, dashboard, opening)
    assert.deepEqual([step.activation.absorbed, step.activation.damage, step.result.wardAtImpact], [1, 2, 0])
    if (boss === 150) {
      assert.deepEqual([step.heroes.boss, step.heroes.ward, step.heroes.energy], [148, 4, 3])
      assert.deepEqual(step.result.restored, {target: 'filter', amount: 8})
    } else {
      assert.deepEqual([step.heroes.ward, step.result.restored, step.result.next.energyPenalty], [0, null, 0])
      assert.deepEqual(step.result.after.crystals, {filter: 0, dax: 0})
    }
  }
})

test('B6.1c · Query heals after surviving the counter, never revives from it', () => {
  for (const boss of [3, 4]) {
    const ready = snapshot(3, [15], {boss, maxBoss: 156})
    const opening = {...announce(ready), before: boss + 7}
    const step = resolveFragmentTurn(H, ready, query, opening, {actionLoss: [7]})
    assert.equal(step.result.strike.heal, 7)
    assert.deepEqual([step.heroes.boss, step.result.healed, step.result.outcome],
      boss === 3 ? [0, 0, 'win'] : [8, 7, 'active'])
  }
})

test('B6.1c · crossing the SAS phase boundary updates the next warning', () => {
  const ready = snapshot(4, [5, 5, 5], {boss: 83, maxBoss: 160})
  const opening = {...sas.start(life(ready.heroes)), turn: 4, before: 83}
  const step = resolveFragmentTurn(H, ready, sas, opening)
  assert.deepEqual([step.result.strike.phase, step.heroes.boss, step.result.warning.force], [1, 80, 25])
  assert.equal(sas.intent(step.opening).force, step.result.warning.force)
})

// For exactly ONE block the independent reference can express a flat 3 as
// perBlock: 3. Start both paths from the original input, never chain them.
test('B6.1c · B4 reference for ten bosses at lethal, phase and ward boundaries', async () => {
  let cases = 0
  for (const id of bossIds) {
    const model = await import('../b4/' + id + '.mjs')
    const {maxHp, phaseAt = 40} = model[id]
    for (const boss of [1, 3, 4, phaseAt + 3, maxHp]) {
      for (const ward of [0, 1, 3, 4]) {
        const ready = snapshot(1, [40], {boss, maxBoss: maxHp, ward})
        const hp = life(ready.heroes)
        let opening = {...model.start?.(hp), turn: 1, before: maxHp, boss, ward, life: hp}
        if (id === 'inbox') opening.openingHand = []
        if (id === 'hallucination') {
          opening = model.identify({...opening, openingHand: [], layout: 0}, []).after
        }
        const label = [id, boss, ward].join('/')
        const ref = resolveBossTurn(ready.heroes, model, opening, {perBlock: 3})
        assert.equal(ref.result.fullBlocks, 1, label)
        const step = resolveFragmentTurn(H, ready, model, opening)
        assert.equal(step.result.echo, 0, label)
        assert.equal(step.activation.power, 3, label)
        assert.deepEqual(step.heroes, ref.heroes, label)
        assert.deepEqual(step.opening, ref.opening, label)
        assert.deepEqual(step.result, {...ref.result, echo: 0}, label)
        cases++
      }
    }
  }
  assert.equal(cases, 200)
})

test('B6.1c · every sweep block pattern, with fire, echo, reflection, wards and low HP', () => {
  let cases = 0
  for (let mask = 0; mask < 8; mask++) {
    const shields = [0, 1, 2].map(i => mask & (1 << i) ? 8 : 7)
    const blocks = shields.filter(n => n === 8).length
    for (const boss of [1, 3, 5, 7, 16, 25, 80]) for (const ward of [0, 1, 3, 8, 21, 24]) {
      for (const fire of [false, true]) for (const reflect of [false, true]) for (const perBlock of [0, 4]) {
        const ready = snapshot(2, shields, {boss, ward, fire: fire ? [4] : []})
        ready.heroes.round.reflect = reflect
        const step = resolveFragmentTurn(H, ready, hydra, announce(ready), {perBlock})
        const burnt = fire ? Math.min(5, boss) : 0
        const hit = boss > burnt
        const counter = hit ? blocks * perBlock + (reflect ? 8 : 0) : 0
        const fires = hit && blocks > 0 && counter < ward + boss - burnt
        const total = counter + (fires ? 3 : 0)
        const expectedHp = Math.max(0, boss - burnt - Math.max(0, total - ward))
        assert.equal(Boolean(step.activation), fires)
        assert.equal(step.heroes.boss, expectedHp)
        assert.equal(step.heroes.ward, Math.max(0, ward - total))
        assert.equal(step.result.outcome, expectedHp ? 'active' : 'win')
        cases++
      }
    }
  }
  assert.equal(cases, 2688)
})

test('B6.1c · reject stale or corrupt trigger state, missing challenge context and injected B3 effects', () => {
  const ready = beginFragmentBattle(K, party)
  const opening = announce(ready)
  for (const patch of [{campaignId: 'old'}, {id: 'hydra'}, {turn: 2}, {triggeredAt: null}, {triggeredAt: 2}]) {
    const invalid = {...ready, fragment: {...ready.fragment, ...patch}}
    assert.throws(() => resolveFragmentTurn(K, invalid, hydra, opening), RangeError)
  }
  const invalid = snapshot(2, [8])
  invalid.fragment.triggeredAt = 2
  assert.throws(() => resolveFragmentTurn(H, invalid, hydra, announce(invalid)), RangeError)
  assert.throws(() => resolveFragmentTurn(H, ready, hydra, opening), RangeError)
  assert.throws(() => beginFragmentBattle(equip('corporate', win(owned, 'corporate')), party), /challenge return/)
  for (const effects of [{tick: 1}, {reflectCap: 8}]) {
    assert.throws(() => resolveFragmentTurn(K, ready, hydra, opening, effects), /Dávku/)
  }
})
