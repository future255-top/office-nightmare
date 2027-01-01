import assert from 'node:assert/strict'
import {test} from 'node:test'
import {resolveBossTurn} from '../b3-abilities.mjs'
import * as corporate from '../b4/corporate.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as hydra21 from '../b4/v21/hydra.mjs'
import * as keeper21 from '../b4/v21/keeper.mjs'
import {awardFragment, bossIds, createFragments, equipFragment} from './fragments.mjs'
import {
  beginFragmentBattle, resolveCorrectionTurn, resolveFragmentCard, resolveFragmentTurn, resolveFragmentUltimate
} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const restore = b => JSON.parse(JSON.stringify(b))
const life = b => b.heroes.team.map(h => h.hp)
const shields = b => b.heroes.team.map(h => h.shield)
const award = (state, bossId, outcome = 'win', confirmed = true) =>
  awardFragment(state, {campaignId: 'A', bossId, outcome, confirmed})
const equip = state => equipFragment(state, {campaignId: 'A', fragmentId: 'corporate'}, 'before-battle')
const before = bossIds.slice(0, -1).reduce((s, id) => award(s, id).after, createFragments('A'))
const complete = award(before, 'corporate').after
const ledger = equip(complete).after
const encounter = (bossId, battleId = 'retry-1') => ({mode: 'challenge', campaignId: 'A', bossId, battleId})
const request = {
  campaignId: 'A', battleId: 'retry-1', turn: 1, from: 'aegis', to: 'ember', amount: 4, confirmed: true
}
const ready = (options = {}, id = 'corporate', battleId) =>
  beginFragmentBattle(ledger, party, {boss: 192, maxBoss: 192, ...options}, encounter(id, battleId))
function protect(b, amounts) {
  amounts.forEach((n, i) => { b.heroes.team[i].shield = n })
  return b
}
function correct(b, patch, effects = {lastActor: 2}) {
  const opening = b.opening ?? corporate.start(life(b))
  return resolveCorrectionTurn(ledger, b, corporate, opening, {...request, ...patch}, effects)
}

test('B6.1k · only a confirmed finale win unlocks the choice, no copy on replay', () => {
  for (const [outcome, confirmed] of [['active', true], ['draw', true], ['loss', true], ['win', false]]) {
    const result = award(before, 'corporate', outcome, confirmed)
    assert.deepEqual(result.after, before)
    assert.equal(equip(result.after).reason, 'not-owned')
  }
  assert.deepEqual(complete.owned, bossIds)
  assert.equal(equip(complete).reason, 'equipped')
  const plain = beginFragmentBattle(complete, party)
  assert.deepEqual(resolveCorrectionTurn(complete, plain, hydra, {}, request),
    {reason: 'not-equipped', step: null})
  const again = award(restore(ledger), 'corporate')
  assert.deepEqual(again, {reason: 'already-owned', granted: null, after: ledger})
})

test('B6.1k · caller must supply a challenge against an already defeated boss', () => {
  const enter = context => beginFragmentBattle(ledger, party, {}, context)
  const valid = encounter('hydra')
  assert.throws(() => enter(), RangeError)
  for (const patch of [{mode: 'campaign'}, {mode: 'active'}, {bossId: 'unknown'},
    {campaignId: 'old'}, {battleId: ''}, {battleId: ' retry-1'}]) {
    assert.throws(() => enter({...valid, ...patch}), /challenge return/)
  }
  const partial = {...ledger, owned: ['keeper', 'corporate']}
  assert.throws(() => beginFragmentBattle(partial, party, {}, valid), /challenge return/)
  assert.throws(() => resolveFragmentTurn(ledger, enter(valid), corporate, corporate.start([48, 32, 28])),
    /Wrong boss/)
})

test('B6.1k · preview preserves the original state and confirmation changes only shield allocation', () => {
  const b = protect(ready(), [5, 0, 14])
  const old = restore(b)
  const preview = correct(b, {confirmed: false})
  assert.deepEqual(preview, {reason: 'preview', shields: [1, 0, 18], step: null})
  assert.deepEqual(b, old)
  const original = resolveFragmentTurn(ledger, b, corporate, corporate.start(life(b)), {lastActor: 2})
  assert.deepEqual(original.result.loss, [0, 0, 4])
  assert.equal(original.activation, null)
  const result = correct(b)
  assert.deepEqual(result, correct(restore(b)))
  const {step} = result
  assert.deepEqual(result.shields, preview.shields)
  assert.deepEqual(step.activation, {id: 'corporate', turn: 1, from: 'aegis', to: 'ember', amount: 4})
  assert.deepEqual(step.result.loss, [0, 0, 0])
  assert.deepEqual([step.result.fullBlocks, step.opening.record], [1, 2])
  assert.deepEqual(shields(step), [1, 0, 0])
  assert.deepEqual([step.heroes.turn, step.fragment.triggeredAt], [2, 1])
  assert.deepEqual(b, old)
  assert.deepEqual(correct(restore(step)), {reason: 'stale-turn', step: null})
  assert.deepEqual(correct(restore(step), {turn: 2}), {reason: 'already-used', step: null})
  const second = resolveFragmentTurn(ledger, restore(step), corporate, step.opening)
  assert.deepEqual(second.result.strike.target, [2])
  assert.equal(second.fragment.triggeredAt, 1)
})

test('B6.1k · second door still requires a choice, balancing three shields buys three full blocks', () => {
  const b = ready({boss: 97, hand: ['a']})
  const first = {...corporate.start(life(b)), boss: 97, before: 97}
  const hit = resolveFragmentCard(ledger, b, 'a', [{type: 'hit', amount: 8}])
  const door = resolveFragmentTurn(ledger, hit, corporate, first, {lastActor: 1})
  assert.equal(door.result.scene, 'Druhé dvere')
  assert.equal(door.opening.finalTurn, 2)
  protect(door, [14, 6, 10])
  const choice = {turn: 2, to: 'chronos'}
  assert.throws(() => correct(door, choice, {}), /hold the door/)
  assert.equal(door.fragment.triggeredAt, null)
  const baseline = resolveFragmentTurn(ledger, door, corporate, door.opening, {cover: 'team', perBlock: 4})
  assert.deepEqual([baseline.result.fullBlocks, baseline.result.echo], [2, 8])
  assert.deepEqual(baseline.result.loss, [0, 4, 0])
  const {step} = correct(door, choice, {cover: 'team', perBlock: 4})
  assert.equal(step.result.strike.name, 'Chyba modelu')
  assert.deepEqual([step.result.fullBlocks, step.result.echo], [3, 12])
  assert.deepEqual(step.result.loss, [0, 0, 0])
  assert.equal(step.heroes.boss, 77)
  const guard = correct(door, {turn: 2, from: 'ember', to: 'aegis'}, {cover: 0}).step
  assert.deepEqual(guard.result.strike.target, [0])
  assert.equal(guard.result.strike.force, 24)
  assert.deepEqual(guard.result.loss, [6, 0, 0])
})

test('B6.1k · conserve shields even when protecting one hero exposes another', () => {
  const b = protect(ready({energy: 0}), [8, 4, 8])
  b.heroes.turn = b.fragment.turn = 2
  b.opening = {...corporate.start(life(b)), turn: 2, record: 0}
  const {shields: held, step} = correct(b, {turn: 2, to: 'chronos'})
  assert.deepEqual(held, [4, 8, 8])
  assert.deepEqual(step.result.loss, [4, 0, 0])
  assert.equal(step.opening.kpi, 2)
  assert.deepEqual(shields(b), [8, 4, 8])
})

test('B6.1k · stale choice, dead heroes, insufficient shield, invalid history and limits', () => {
  const b = protect(ready(), [4, 0, 0])
  for (const [patch, reason] of [[{battleId: 'retry-2'}, 'stale-battle'], [{turn: 3}, 'stale-turn'],
    [{campaignId: 'B'}, 'foreign-campaign'], [{to: 'aegis'}, 'invalid-target'],
    [{to: 'unknown'}, 'invalid-target'], [{from: 'chronos'}, 'insufficient-shield']]) {
    assert.deepEqual(correct(b, patch), {reason, step: null})
  }
  for (const id of ['aegis', 'ember']) {
    const out = protect(ready({hp: {[id]: 0}}), [5, 0, 0])
    assert.deepEqual(correct(out), {reason: 'invalid-target', step: null})
  }
  for (const patch of [{amount: -1}, {amount: 0}, {amount: 5}, {amount: 1.5}, {confirmed: 1},
    {turn: 0}, {from: ''}, {battleId: ' '}]) assert.throws(() => correct(b, patch), RangeError)
  for (const patch of [{turn: 2}, {triggeredAt: 1}, {mode: 'campaign'}, {bossId: 'unknown'}]) {
    assert.throws(() => correct({...b, fragment: {...b.fragment, ...patch}}), RangeError)
  }
  const changed = protect(restore(b), [3, 0, 0])
  assert.equal(correct(b, {confirmed: false}).reason, 'preview')
  assert.deepEqual(correct(changed), {reason: 'insufficient-shield', step: null})
  assert.equal(correct(changed, {amount: 3}).reason, 'corrected')
  assert.throws(() => correct(protect(ready(), [4, 0, Number.MAX_SAFE_INTEGER])), RangeError)
})

test('B6.1k · all ten returns match a single ordinary B3/B4 response after redistribution', async () => {
  let cases = 0
  for (const id of bossIds) {
    const model = await import('../b4/' + id + '.mjs')
    const maxBoss = model[id].maxHp
    const initial = model.start?.([48, 32, 28]) ?? {}
    const ward = initial.ward ?? 0
    const b = protect(ready({boss: maxBoss, maxBoss, ward, fire: [2]}, id), [16, 11, 6])
    let opening = {...initial, life: life(b), turn: 1, before: maxBoss, boss: maxBoss, ward}
    if (id === 'inbox') opening.openingHand = []
    if (id === 'hallucination') {
      opening = model.identify({...opening, openingHand: [], layout: 0}, []).after
    }
    const old = restore({b, opening, ledger})
    for (const from of party) for (const to of party) {
      if (from === to) continue
      for (let amount = 1; amount <= 4; amount++) {
        const effects = {perBlock: 4}
        const ref = restore(b.heroes)
        ref.team[party.indexOf(from)].shield -= amount
        ref.team[party.indexOf(to)].shield += amount
        const expected = resolveBossTurn(ref, model, opening, effects)
        const result = resolveCorrectionTurn(ledger, b, model, opening, {...request, from, to, amount}, effects)
        const {activation, fragment, ...actual} = result.step
        assert.deepEqual(actual, expected)
        assert.equal(result.shields.reduce((a, n) => a + n, 0), 33)
        assert.deepEqual(activation, {id: 'corporate', turn: 1, from, to, amount})
        assert.equal(fragment.triggeredAt, 1)
        cases++
      }
    }
    assert.deepEqual({b, opening, ledger}, old)
  }
  assert.equal(cases, 240)
})

test('B6.1k · v21 sweep and signature respect the original last actor and all three blocks', () => {
  for (const [id, model, turn, amounts, title] of [
    ['hydra', hydra21, 2, [12, 8, 4], 'Trojitý výdych'],
    ['keeper', keeper21, 3, [12, 8, 12], 'Posledný podpis']
  ]) {
    const b = protect(ready({boss: 80}, id), amounts)
    b.heroes.turn = b.fragment.turn = turn
    const opening = {turn, life: life(b), before: 80}
    const {step} = resolveCorrectionTurn(ledger, b, model, opening, {...request, turn}, {lastActor: 2})
    assert.equal(step.result.strike.name, title)
    if (id === 'keeper') assert.equal(step.result.strike.signer, 2)
    assert.equal(step.result.fullBlocks, 3)
    assert.deepEqual(step.result.loss, [0, 0, 0])
  }
})

test('B6.1k · a transfer is not a new cast, a second Nexus trigger or another ultimate', () => {
  const b = beginFragmentBattle(ledger, ['ember', 'nexus', 'aegis'],
    {charge: 6, hand: ['Nexus-0'], boss: 192, maxBoss: 192}, encounter('corporate'))
  const cast = resolveFragmentCard(ledger, b, 'Nexus-0', [{type: 'shield', amount: 6, target: 'ember'}])
  const ult = resolveFragmentUltimate(ledger, cast, 'aegis')
  assert.deepEqual(shields(ult), [14, 10, 8])
  const {step} = correct(ult, {from: 'nexus'}, {lastActor: 2, redirect: 0, perBlock: 4})
  assert.deepEqual([step.result.strike.record, step.opening.record], [2, 2])
  assert.deepEqual(step.result.strike.target, [0])
  assert.deepEqual([step.result.fullBlocks, step.result.reflected, step.result.echo], [1, 8, 4])
  assert.equal(step.heroes.boss, 180)
  assert.equal(step.heroes.usedBy, 'aegis')
  assert.equal(step.heroes.charge, 0)
})

test('B6.1k · a repeated win, loss or reflected draw finishes the return without granting anything', () => {
  for (const [hp, boss, outcome] of [[8, 8, 'win'], [7, 9, 'loss'], [7, 8, 'draw']]) {
    const b = ready({boss, maxBoss: 136, charge: 6, hp: {aegis: hp, chronos: 0, ember: 1}}, 'keeper')
    b.heroes.turn = b.fragment.turn = 3
    const guard = resolveFragmentUltimate(ledger, b, 'aegis')
    const opening = {turn: 3, before: boss, life: life(guard)}
    const choice = {...request, from: 'ember', to: 'aegis', turn: 3}
    const end = resolveCorrectionTurn(ledger, guard, keeper21, opening, choice, {lastActor: 0}).step
    assert.deepEqual(end.result.blocked, [12, 0, 4])
    assert.equal(end.result.outcome, outcome)
    assert.equal(end.result.reflected, 8)
    assert.equal(end.opening, null)
    assert.deepEqual(resolveCorrectionTurn(ledger, restore(end), keeper21, opening, choice),
      {reason: 'finished', step: null})
    const result = award(ledger, 'keeper', end.result.outcome)
    assert.equal(result.granted, null)
    assert.deepEqual(result.after, ledger)
  }
})

test('B6.1k · a lethal tick at the door grants the final fragment only after the actual win', () => {
  const b = beginFragmentBattle(before, party, {boss: 4, maxBoss: 192, fire: [3]})
  b.heroes.turn = b.fragment.turn = 5
  const opening = {...corporate.start(life(b)), before: 4, boss: 4, turn: 5, finalTurn: 5}
  const step = resolveFragmentTurn(before, b, corporate, opening)
  assert.equal(step.result.strike, null)
  assert.equal(step.result.tick, 4)
  assert.equal(step.result.outcome, 'win')
  assert.equal(step.activation, null)
  assert.deepEqual(award(before, 'corporate', step.result.outcome, false).after, before)
  const first = award(before, 'corporate', step.result.outcome)
  assert.deepEqual(first, {after: complete, granted: 'corporate', reason: 'first-win'})
  assert.equal(first.after.equipped, undefined)
  assert.equal(award(restore(first.after), 'corporate', step.result.outcome).granted, null)
})

test('B6.1k · new attempt refreshes one transfer, old requests and reward events do not cross attempts', () => {
  const b = protect(ready({}, 'corporate', 'retry-2'), [4, 0, 14])
  assert.deepEqual(correct(b), {reason: 'stale-battle', step: null})
  const next = correct(b, {battleId: 'retry-2'})
  assert.equal(next.reason, 'corrected')
  assert.deepEqual(award(ledger, 'corporate'), {after: ledger, granted: null, reason: 'already-owned'})
  const newCampaign = createFragments('B')
  assert.deepEqual(award(newCampaign, 'corporate'),
    {after: newCampaign, granted: null, reason: 'foreign-campaign'})
  assert.deepEqual(newCampaign.owned, [])
})

test('B6.1k · exhaustive shield boundaries for the Hydra sweep, all directed pairs', () => {
  const b = ready({boss: 80, maxBoss: 80}, 'hydra')
  b.heroes.turn = b.fragment.turn = 2
  const opening = {turn: 2, life: life(b), before: 80}
  let cases = 0, rejected = 0
  for (const [i, from] of party.entries()) for (const [j, to] of party.entries()) {
    if (i === j) continue
    for (let source = 0; source <= 16; source++) for (let target = 0; target <= 16; target++) {
      const held = [8, 8, 8]
      held[i] = source
      held[j] = target
      protect(b, held)
      for (let amount = 1; amount <= 4; amount++) {
        const choice = {...request, turn: 2, from, to, amount}
        const result = resolveCorrectionTurn(ledger, b, hydra, opening, choice, {perBlock: 4})
        cases++
        if (source < amount) {
          assert.deepEqual(result, {reason: 'insufficient-shield', step: null})
          rejected++
          continue
        }
        const blocks = 1 + Number(source - amount >= 8) + Number(target + amount >= 8)
        const {step} = result
        assert.equal(result.shields.reduce((a, n) => a + n, 0), source + target + 8)
        assert.equal(step.result.loss[i], Math.max(0, 8 - source + amount))
        assert.equal(step.result.loss[j], Math.max(0, 8 - target - amount))
        assert.equal(step.result.fullBlocks, blocks)
        assert.equal(step.heroes.boss, 80 - blocks * 4)
      }
      assert.deepEqual(shields(b), held)
    }
  }
  assert.deepEqual([cases, rejected], [6936, 1020])
})
