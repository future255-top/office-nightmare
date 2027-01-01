import assert from 'node:assert/strict'
import {test} from 'node:test'
import {begin, resolveBossTurn, resolveCard, ultimate} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as auditor from '../b4/auditor.mjs'
import {bossIds} from './fragments.mjs'
import {equipLoadout, fragmentLoadouts, initialLoadout} from './slots.mjs'
import {
  beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutTurn, resolveLoadoutUltimate, restoreLoadoutBattle
} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const ledger = {campaignId: 'A', owned: bossIds.slice(0, 4)}
const plan = {ledger, capacity: 3}
const trio = ['hydra', 'keeper', 'dashboard']
const variants = [[], ...fragmentLoadouts(plan).filter(ids => !ids.includes('inbox'))]
const json = x => JSON.parse(JSON.stringify(x))
const shield = (target, amount) => ({type: 'shield', target, amount})
const shields = b => b.heroes.team.map(h => h.shield)
const history = b => b.state.fragments.map(f => f.triggeredAt)
const announce = ({heroes}) => ({
  turn: heroes.turn, before: heroes.boss, life: heroes.team.map(h => h.hp)
})
const bonus = (target, turn = 1) => ({id: 'dashboard', turn, target, shield: 3})

function setup(selected, capacity = 3) {
  const experiment = {...plan, capacity}
  const request = {campaignId: 'A', selected}
  const choice = equipLoadout(experiment, initialLoadout(experiment), request, 'before-battle')
  assert.equal(choice.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...experiment, loadout: choice.after, battleId: 'attempt-1'}
}
const all = setup(trio)
const resume = battle => restoreLoadoutBattle(all, json(battle))

test('B6.1n · eight variants, one point short of a full block or exactly enough', () => {
  assert.equal(variants.length, 8)
  for (const ids of variants) for (const amount of [9, 10]) {
    const config = setup(ids)
    const start = beginLoadoutBattle(config, party, {hand: ['v']})
    const cast = resolveLoadoutCard(config, start, 'v', [shield('aegis', amount)])
    const step = resolveLoadoutTurn(config, cast, hydra, announce(start), {perBlock: 4})
    const boost = ids.includes('dashboard')
    const full = boost && amount === 10
    const counter = full && ids.includes('hydra')
    assert.equal(cast.heroes.energy, ids.includes('keeper') ? 4 : 3)
    assert.deepEqual(cast.activations, boost ? [bonus('aegis')] : [])
    assert.equal(step.result.fullBlocks, Number(full))
    assert.equal(step.result.loss[0], 13 - amount - (boost ? 3 : 0))
    assert.equal(step.heroes.boss, 80 - (full ? 4 : 0) - (counter ? 3 : 0))
    assert.deepEqual(shields(step), full ? [1, 0, 0] : [0, 0, 0])
    assert.deepEqual(history(step), ids.map(id => id === 'hydra' && !counter ? null : 1))
    assert.deepEqual(restoreLoadoutBattle(config, json(step)), json(step))
  }
})

test('B6.1n · tier II guard, optional shield bash and spending the last point with Chronos', () => {
  for (const ids of variants) {
    const config = setup(ids)
    const start = beginLoadoutBattle(config, party, {hand: ['v', 'd', 'u', 'a']})
    let b = resolveLoadoutCard(config, start, 'v', [shield('aegis', 10)])
    const bash = ids.includes('keeper')
    if (bash) b = resolveLoadoutCard(config, b, 'd', [{type: 'hit', amount: 7}])
    b = resolveLoadoutCard(config, b, 'u', [{type: 'hit', amount: 10}])
    b = resolveLoadoutCard(config, b, 'a', [{type: 'hit', amount: 8}])
    const step = resolveLoadoutTurn(config, b, hydra, announce(start))
    const block = ids.includes('dashboard')
    assert.equal(b.heroes.energy, 0)
    assert.equal(step.result.loss[0], block ? 0 : 3)
    assert.equal(step.heroes.boss, 61 - (bash ? 7 : 0) - (block && ids.includes('hydra') ? 3 : 0))
    assert.equal(step.heroes.energy, 4)
  }
})

test('B6.1n · previews, retargeting and repeated restores keep the three triggers independent', () => {
  const start = beginLoadoutBattle(all, party, {hand: ['v'], charge: 6})
  const original = structuredClone(start)
  const preview = resolveLoadoutCard(all, start, 'v', [shield('aegis', 10)])
  assert.deepEqual(shields(preview), [13, 0, 0])
  const cast = resolveLoadoutCard(all, resume(start), 'v', [shield('ember', 10)])
  assert.deepEqual(start, original)
  assert.deepEqual(shields(cast), [0, 0, 13])
  assert.deepEqual(history(cast), [null, 1, 1])
  const first = resolveLoadoutTurn(all, resume(cast), hydra, announce(start))
  assert.deepEqual([first.result.loss, first.activations], [[13, 0, 0], []])
  const guard = resolveLoadoutUltimate(all, resume(first), 'aegis')
  assert.deepEqual(shields(guard), [8, 8, 8])
  const advance = () => resolveLoadoutTurn(all, resume(guard), hydra, guard.opening, {perBlock: 4})
  const next = advance()
  assert.deepEqual(advance(), next)
  assert.deepEqual(history(guard), [null, 1, 1])
  assert.deepEqual(history(resume(next)), [2, 1, 1])
  assert.deepEqual([next.result.fullBlocks, next.result.echo, next.result.reflected,
    next.activations.length, next.heroes.boss], [3, 12, 8, 1, 57])
})

test('B6.1n · all ten first attacks across eight loadouts match independent B3/B4 impacts', async () => {
  let cases = 0
  for (const id of bossIds) {
    const model = await import('../b4/' + id + '.mjs')
    const boss = model[id].maxHp
    const options = {boss, maxBoss: boss, hand: ['v']}
    const plain = begin(party, options)
    const life = plain.team.map(h => h.hp)
    let opening = {...model.start?.(life), turn: 1, before: boss, boss, ward: 0, life}
    if (id === 'inbox') opening.openingHand = []
    if (id === 'hallucination') {
      opening = model.identify({...opening, openingHand: [], layout: 0}, []).after
    }
    const force = resolveBossTurn(plain, model, opening).result.loss[0]
    assert.ok(force > 4)
    for (const ids of variants) {
      const config = setup(ids)
      for (let gap = -1; gap <= 4; gap++) for (const ward of [0, 1, 3, 4]) {
        const parts = [shield('aegis', force - gap)]
        const ready = beginLoadoutBattle(config, party, {...options, ward})
        const cast = resolveLoadoutCard(config, ready, 'v', parts)
        const reference = begin(party, {...options, ward, energy: ids.includes('keeper') ? 5 : 4})
        const protectedTeam = resolveCard(reference, 'v', parts)
        if (ids.includes('dashboard')) protectedTeam.team[0].shield += 3
        assert.deepEqual(cast.heroes, protectedTeam)
        // Only one hero has a shield. A three-point B4 echo is therefore an
        // independent reference for the once-per-fight Hydra counter.
        const ref = resolveBossTurn(protectedTeam, model, opening, {perBlock: ids.includes('hydra') ? 3 : 0})
        const step = resolveLoadoutTurn(config, cast, model, opening)
        const label = [id, ids.join('+'), gap, ward].join('/')
        assert.equal(step.result.fullBlocks, Number(gap <= (ids.includes('dashboard') ? 3 : 0)), label)
        assert.deepEqual(step.result, {...ref.result, echo: 0}, label)
        assert.deepEqual(step.heroes, ref.heroes, label)
        assert.deepEqual(step.opening, ref.opening, label)
        assert.equal(step.activations.length, Number(ref.result.echo > 0), label)
        cases++
      }
    }
  }
  assert.equal(cases, 1920)
})

test('B6.1n · team order changes the first ultimate shield and the Keeper counter', () => {
  for (const ids of [party, ['chronos', 'aegis', 'ember']]) {
    const start = beginLoadoutBattle(all, ids, {boss: 136, maxBoss: 136, charge: 6})
    const first = resolveLoadoutTurn(all, start, keeper, announce(start), {redirect: ids.indexOf('chronos')})
    const guard = resolveLoadoutUltimate(all, resume(first), 'aegis')
    const reference = ultimate(first.heroes, 'aegis')
    reference.team[0].shield += 3
    assert.deepEqual(guard.heroes, reference)
    assert.deepEqual(guard.activations, [bonus(ids[0], 2)])
    const step = resolveLoadoutTurn(all, resume(guard), keeper, guard.opening, {perBlock: 4})
    const full = ids[0] === 'aegis'
    assert.equal(step.result.reflected, 4)
    assert.deepEqual(step.result.strike.target, [ids.indexOf('aegis')])
    assert.deepEqual([step.result.fullBlocks, step.result.echo, step.heroes.boss, history(step)],
      full ? [1, 4, 125, [2, 1, 2]] : [0, 0, 132, [null, 1, 2]])
  }
})

test('B6.1n · an impact and the following Aegis passive can activate in the same step', () => {
  // The initial shield predates the experiment. Only a fresh grant can consume Dashboard.
  const start = beginLoadoutBattle(all, party)
  start.heroes.team[0].shield = 13
  const before = structuredClone(start)
  let calls = 0
  const model = {resolve(...args) { calls++; return hydra.resolve(...args) }}
  const step = resolveLoadoutTurn(all, start, model, announce(start), {}, {hand: ['v']})
  assert.equal(calls, 1)
  assert.deepEqual(start, before)
  assert.deepEqual(step.activations, [
    {id: 'hydra', turn: 1, power: 3, absorbed: 0, damage: 3}, bonus('aegis', 2)
  ])
  assert.deepEqual([history(step), shields(step), step.opening.sh], [[1, 1, 2], [4, 0, 0], [4, 0, 0]])
  const saved = resume(step)
  const guard = resolveLoadoutCard(all, saved, 'v', [shield('aegis', 8)])
  assert.deepEqual([shields(guard), guard.activations, guard.opening.sh], [[12, 0, 0], [], [4, 0, 0]])
  const next = resolveLoadoutTurn(all, resume(guard), hydra, guard.opening)
  assert.deepEqual([next.result.fullBlocks, next.heroes.boss, next.activations], [1, 77, []])
  assert.deepEqual(shields(next), [1, 0, 0])
})

test('B6.1n · a terminal impact never spends Dashboard on a surviving shield', () => {
  for (const [boss, fire, perBlock, spent] of [[5, [4], 0, false], [4, [], 4, false], [3, [], 0, true]]) {
    const start = beginLoadoutBattle(all, party, {boss, fire})
    start.heroes.team[0].shield = 20
    const step = resolveLoadoutTurn(all, start, hydra, announce(start), {perBlock})
    assert.equal(step.result.outcome, 'win')
    assert.deepEqual([step.opening, step.heroes.turn, shields(step)[0]], [null, 1, fire.length ? 20 : 7])
    assert.deepEqual(history(resume(step)), [spent ? 1 : null, 1, null])
    assert.equal(step.activations.length, Number(spent))
  }
})

test('B6.1n · Auditor removes five before the full-block check, even on a boosted shield', () => {
  for (const amount of [9, 10]) {
    const start = beginLoadoutBattle(all, party, {boss: 168, maxBoss: 168, hand: ['v']})
    start.heroes.turn = start.state.turn = 2
    const guard = resolveLoadoutCard(all, start, 'v', [shield('aegis', amount)])
    const opening = {...auditor.start(announce(start).life), turn: 2}
    const step = resolveLoadoutTurn(all, resume(guard), auditor, opening, {perBlock: 4})
    assert.deepEqual(step.result.stripped, [5, 0, 0])
    assert.equal(step.result.blocked[0], amount - 2)
    assert.deepEqual([step.result.fullBlocks, step.heroes.boss, history(step)],
      amount === 10 ? [1, 161, [2, 1, 2]] : [0, 168, [null, 1, 2]])
  }
})

test('B6.1n · a targeted shield precedes Nexus, Oracle follows draw order and skips failed draws', () => {
  const first = beginLoadoutBattle(all, ['nexus', 'chronos', 'ember'], {hand: ['Nexus-0']})
  const ally = resolveLoadoutCard(all, first, 'Nexus-0', [shield('ember', 6)])
  assert.deepEqual([shields(ally), ally.activations], [[2, 0, 9], [bonus('ember')]])
  const ids = ['aegis', 'oracle', 'ember']
  const start = beginLoadoutBattle(all, ids, {hand: ['Oracle-2'], pile: ['v']})
  const team = ids.map(id => shield(id, 4)).reverse()
  const draw = {type: 'draw', amount: 1}
  const early = resolveLoadoutCard(all, start, 'Oracle-2', [draw, ...team])
  const late = resolveLoadoutCard(all, start, 'Oracle-2', [...team, draw])
  assert.deepEqual([shields(early), early.activations], [[4, 9, 4], [bonus('oracle')]])
  assert.deepEqual([shields(late), late.activations], [[7, 6, 4], [bonus('aegis')]])
  const empty = beginLoadoutBattle(all, ids, {hand: ['Oracle-0', 'v']})
  const missed = resolveLoadoutCard(all, empty, 'Oracle-0', [draw, shield('aegis', 0)])
  assert.deepEqual(history(resume(missed)), [null, 1, null])
  const guard = resolveLoadoutCard(all, missed, 'v', [shield('aegis', 10)])
  assert.deepEqual(guard.activations, [bonus('aegis')])
})

test('B6.1n · team shields favour the first living ally for all party orders and loadouts', () => {
  let cases = 0
  for (const a of party) for (const b of party) {
    if (a === b) continue
    const ids = [a, b, party.find(id => id !== a && id !== b)]
    for (let mask = 1; mask < 8; mask++) {
      const living = ids.filter((_, i) => mask & (1 << i))
      if (!living.includes('aegis')) continue
      const hp = Object.fromEntries(ids.filter(id => !living.includes(id)).map(id => [id, 0]))
      for (const selected of variants) {
        const config = setup(selected)
        const start = beginLoadoutBattle(config, ids, {hp, hand: ['g']})
        const parts = living.map(id => shield(id, 5)).reverse()
        const step = resolveLoadoutCard(config, start, 'g', parts)
        const ref = resolveCard(start.heroes, 'g', parts)
        if (selected.includes('dashboard')) ref.team.find(h => h.hp > 0).shield += 3
        assert.deepEqual(step.heroes, ref)
        assert.deepEqual(step.activations, selected.includes('dashboard') ? [bonus(living[0])] : [])
        cases++
      }
    }
  }
  assert.equal(cases, 192)
})

test('B6.1n · capacity and selection order do not alter the same legal guard', () => {
  for (const selected of variants) {
    const outcomes = []
    for (let capacity = Math.max(1, selected.length); capacity <= 3; capacity++) {
      for (const order of [selected, [...selected].reverse()]) {
        const config = setup(order, capacity)
        const start = beginLoadoutBattle(config, party, {hand: ['v']})
        const cast = resolveLoadoutCard(config, start, 'v', [shield('aegis', 10)])
        const step = resolveLoadoutTurn(config, cast, hydra, announce(start))
        outcomes.push([step.heroes, step.opening, step.result, step.activations, step.state.fragments])
      }
    }
    for (const outcome of outcomes) assert.deepEqual(outcome, outcomes[0])
  }
})

test('B6.1n · malformed saves and overflow fail without rearming Dashboard or changing a preview', () => {
  const start = beginLoadoutBattle(all, party, {hand: ['v', 'g']})
  const before = structuredClone(start)
  assert.throws(() => resolveLoadoutCard(all, start, 'v',
    [shield('aegis', Number.MAX_SAFE_INTEGER)]), /Invalid shield total/)
  assert.deepEqual(start, before)
  const cast = resolveLoadoutCard(all, start, 'v', [shield('aegis', 10)])
  for (const value of [undefined, null, 0, -1, 0.5, '1', 2]) {
    const corrupted = json(cast)
    corrupted.state.fragments[2].triggeredAt = value
    assert.throws(() => resume(corrupted), RangeError)
    assert.throws(() => resolveLoadoutTurn(all, corrupted, hydra, announce(start)), RangeError)
  }
  const saved = json(cast)
  delete saved.activations
  const next = resolveLoadoutCard(all, resume(saved), 'g', party.map(id => shield(id, 5)))
  assert.deepEqual([next.activations, shields(next)], [[], [18, 5, 5]])
  assert.deepEqual(history(cast), [null, 1, 1])
})
