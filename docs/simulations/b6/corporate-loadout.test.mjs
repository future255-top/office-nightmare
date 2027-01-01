import assert from 'node:assert/strict'
import {test} from 'node:test'
import {resolveBossTurn} from '../b3-abilities.mjs'
import * as corporate from '../b4/corporate.mjs'
import * as hydra from '../b4/v21/hydra.mjs'
import * as keeper from '../b4/v21/keeper.mjs'
import * as auditor from '../b4/auditor.mjs'
import * as sas from '../b4/sas.mjs'
import {awardFragment, bossIds} from './fragments.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginLoadoutBattle, restoreLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate,
  resolveLoadoutTurn, resolveLoadoutMeetingTurn, resolveLoadoutCorrectionTurn,
  exchangeLoadoutCard, repeatLoadoutDraw
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: [...bossIds]}
const attempt = {campaignId: 'A', battleId: 'return-10'}
const party = ['aegis', 'chronos', 'ember']
const choice = {...attempt, turn: 1, from: 'aegis', to: 'ember', amount: 4, confirmed: true}
const deal = {hand: ['a', 'w', 'v'], pile: ['g', 'p', 'r']}
const json = value => JSON.parse(JSON.stringify(value))
const resume = (config, b) => restoreLoadoutBattle(config, json(b))
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const events = b => b.activations.map(e => e.id)
const life = b => b.heroes.team.map(h => h.hp)
const shields = b => b.heroes.team.map(h => h.shield)
const cast = (config, b, key, ...parts) => resolveLoadoutCard(config, b, key, parts)
const shield = (target, amount) => ({type: 'shield', target, amount})
const hit = amount => ({type: 'hit', amount})
const plan = (capacity, bossId = 'corporate') => ({
  ledger, capacity, encounter: {...attempt, mode: 'challenge', bossId}
})
const variants = capacity => [[], ...fragmentLoadouts(plan(capacity))]
const trial = (selected, bossId, capacity = 3) => {
  const p = plan(capacity, bossId)
  const ready = equipLoadout(p, initialLoadout(p), {...attempt, selected}, 'before-battle')
  assert.equal(ready.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...p, battleId: attempt.battleId, loadout: ready.after}
}

function protect(b, amounts) {
  amounts.forEach((n, i) => { b.heroes.team[i].shield = n })
  return b
}
function start(config, amounts = [5, 0, 14], options) {
  const b = beginLoadoutBattle(config, party, {boss: 192, maxBoss: 192, ...deal, ...options})
  b.opening = {...corporate.start(life(b)), before: b.heroes.boss, boss: b.heroes.boss}
  return protect(b, amounts)
}
function againstHydra(config, amounts, options) {
  const b = beginLoadoutBattle(config, party, {...deal, ...options})
  b.opening = {turn: 1, before: b.heroes.boss, life: life(b)}
  return protect(b, amounts)
}
const correct = (config, b, patch, effects = {lastActor: 2}, next = {}, model = corporate) =>
  resolveLoadoutCorrectionTurn(config, b, model, b.opening, {...choice, ...patch}, effects, next)
const shared = trial(['meeting', 'corporate', 'hydra'])

test('B6.1u · all capacities, every selection, no free slot or transfer outside a return', () => {
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const sets = variants(capacity)
    const story = [[], ...fragmentLoadouts({ledger, capacity})]
    counts.push([story.length, sets.length, sets.filter(ids => ids.includes('corporate')).length])
    assert.equal(story.some(ids => ids.includes('corporate')), false)
    for (const ids of sets) {
      const config = trial([...ids].reverse(), 'corporate', capacity)
      const b = start(config)
      const result = correct(config, b)
      if (!ids.includes('corporate')) {
        assert.deepEqual(result, {reason: 'not-equipped', step: null})
        continue
      }
      const {step, reason, carry} = result
      assert.equal(reason, 'corrected')
      assert.equal(carry, null)
      assert.deepEqual(result.shields, [1, 0, 18])
      assert.deepEqual(step.result.loss, [0, 0, 0])
      assert.equal(step.opening.record, 2)
      assert.equal(step.heroes.boss, ids.includes('hydra') ? 189 : 192)
      assert.equal(shields(step)[0], ids.includes('dashboard') ? 4 : 1)
      assert.equal(history(step).corporate, 1)
      assert.deepEqual(resume(config, step), step)
    }
  }
  assert.deepEqual(counts, [[10, 11, 1], [46, 56, 10], [130, 176, 46]])
})

test('B6.1u · validate finale ownership, defeated target, campaign, return mode and capacity on restore', () => {
  const config = trial(['corporate', 'keeper'], 'hydra', 2)
  const b = againstHydra(config, [4, 0, 9])
  for (const patch of [
    {encounter: undefined}, {encounter: {...config.encounter, mode: 'campaign'}},
    {encounter: {...config.encounter, campaignId: 'B'}}, {battleId: 'other'}, {capacity: 1},
    {ledger: {campaignId: 'A', owned: ['keeper', 'hydra']}},
    {ledger: {campaignId: 'A', owned: ['keeper', 'corporate']}}
  ]) {
    assert.throws(() => beginLoadoutBattle({...config, ...patch}, party), RangeError)
    assert.throws(() => resume({...config, ...patch}, b), RangeError)
  }
  const different = {...config, encounter: {...config.encounter, bossId: 'keeper'}}
  assert.throws(() => resume(different, b), /Mismatched/)
  assert.throws(() => correct(config, b), /Wrong boss/)
})

test('B6.1u · 11,040 transfers match one turn started with the redistributed shields', async () => {
  let checked = 0, joint = 0, direct = 0
  const sets = variants(3).filter(ids => ids.includes('corporate'))
  for (const bossId of bossIds) {
    const model = await import('../b4/' + bossId + '.mjs')
    const boss = model[bossId].maxHp
    const initial = model.start?.([48, 32, 28]) ?? {}
    const ward = initial.ward ?? 0
    for (const ids of sets) {
      const config = trial(ids, bossId)
      const b = beginLoadoutBattle(config, party, {boss, maxBoss: boss, ward, fire: [2], ...deal})
      protect(b, [16, 11, 6])
      let opening = {...initial, life: life(b), turn: 1, before: boss, boss, ward}
      const hand = deal.hand.map((key, i) => ({key, owner: [1, 2, 0][i]}))
      if (bossId === 'inbox') opening.openingHand = hand.map(({key, owner}) => ({id: key, owner}))
      if (bossId === 'hallucination') opening = model.identify({...opening, openingHand: hand, layout: 0}, []).after
      b.opening = opening
      const old = structuredClone({b, config})
      for (const from of party) for (const to of party) {
        if (from === to) continue
        for (let amount = 1; amount <= 4; amount++) {
          const request = {...choice, from, to, amount}
          const effects = {perBlock: 4}
          const ref = structuredClone(b)
          ref.heroes.team[party.indexOf(from)].shield -= amount
          ref.heroes.team[party.indexOf(to)].shield += amount
          const expected = resolveLoadoutTurn(config, ref, model, opening, effects, deal)
          if (ids.length === 1) {
            const plain = resolveBossTurn(ref.heroes, model, opening, effects, deal)
            for (const key of ['heroes', 'result', 'opening']) assert.deepEqual(expected[key], plain[key])
            direct++
          }
          if (ids.includes('meeting')) {
            request.key = 'v'
            expected.heroes.hand = ['v', 'a', 'w']
            expected.state.fragments.find(f => f.id === 'meeting').triggeredAt = 1
            const shield = expected.activations.findIndex(e => e.turn === 2)
            expected.activations.splice(shield < 0 ? expected.activations.length : shield, 0,
              {id: 'meeting', turn: 1, key: 'v'})
            joint++
          }
          expected.state.fragments.find(f => f.id === 'corporate').triggeredAt = 1
          expected.activations.unshift({id: 'corporate', turn: 1, from, to, amount})
          const result = resolveLoadoutCorrectionTurn(config, b, model, opening, request, effects, deal)
          assert.deepEqual(result.shields, shields(ref))
          assert.equal(result.shields.reduce((a, n) => a + n, 0), 33)
          assert.equal(result.carry, request.key ? 'carried' : null)
          assert.deepEqual(result.step, expected)
          checked++
        }
      }
      assert.deepEqual({b, config}, old)
    }
  }
  assert.deepEqual([checked, joint, direct], [11040, 2160, 240])
})

test('B6.1u · joint preview and failed choices reveal no deal and never attack or spend either fragment', () => {
  const b = start(shared)
  const original = json({b, shared, choice})
  const model = {...corporate, resolve() { assert.fail('Unexpected attack') }}
  const hidden = {get hand() { assert.fail('Unexpected future deal') }}
  const attemptBoth = (current, patch) => correct(shared, current, {key: 'v', ...patch}, {}, hidden, model)
  assert.deepEqual(attemptBoth(b, {confirmed: false}), {reason: 'preview', shields: [1, 0, 18], step: null})
  for (const [patch, reason] of [
    [{campaignId: 'old'}, 'foreign-campaign'], [{battleId: 'old'}, 'stale-battle'], [{turn: 2}, 'stale-turn'],
    [{to: 'aegis'}, 'invalid-target'], [{from: 'chronos'}, 'insufficient-shield'],
    [{key: 'r'}, 'not-in-hand'], [{key: 'p', confirmed: false}, 'not-in-hand']
  ]) assert.deepEqual(attemptBoth(b, patch), {reason, step: null})
  const castCard = cast(shared, b, 'v')
  assert.deepEqual(attemptBoth(castCard), {reason: 'not-in-hand', step: null})
  const less = protect(json(b), [3, 0, 14])
  assert.deepEqual(attemptBoth(less), {reason: 'insufficient-shield', step: null})
  for (const patch of [{key: undefined}, {key: ''}, {amount: 0}, {amount: 5}, {amount: 1.5},
    {turn: 0}, {from: ' aegis'}, {confirmed: 1}, {battleId: ''}]) {
    assert.throws(() => attemptBoth(b, patch), RangeError)
  }
  assert.throws(() => attemptBoth(protect(json(b), [5, 0, Number.MAX_SAFE_INTEGER])), /shield total/)
  assert.throws(() => correct(shared, b, {key: 'v'}, {}, {hand: Array(6).fill('a')}, model), /opening deal/)
  const alone = trial(['corporate'])
  assert.deepEqual(correct(alone, start(alone), {key: 'v'}, {}, hidden, model), {reason: 'not-equipped', step: null})
  assert.deepEqual({b, shared, choice}, original)
})

test('B6.1u · one response preserves the signer, full block, Hydra counter and Meeting order', () => {
  const b = start(shared)
  const original = json({b, deal})
  let calls = 0
  const model = {...corporate, resolve(...args) { calls++; return corporate.resolve(...args) }}
  const result = correct(shared, b, {key: 'v'}, {lastActor: 2}, deal, model)
  assert.equal(calls, 1)
  assert.deepEqual(result, correct(shared, resume(shared, b), {key: 'v'}, {lastActor: 2}, deal))
  const {step, reason, carry} = result
  assert.deepEqual([reason, carry], ['corrected', 'carried'])
  assert.deepEqual(step.activations, [
    {id: 'corporate', turn: 1, from: 'aegis', to: 'ember', amount: 4},
    {id: 'hydra', turn: 1, power: 3, absorbed: 0, damage: 3},
    {id: 'meeting', turn: 1, key: 'v'}
  ])
  assert.deepEqual(step.result.strike.target, [2])
  assert.deepEqual([step.result.fullBlocks, step.heroes.boss, step.opening.record], [1, 189, 2])
  assert.deepEqual(step.heroes.hand, ['v', 'a', 'w'])
  const saved = resume(shared, step)
  assert.deepEqual(correct(shared, saved, {key: 'v'}), {reason: 'stale-turn', step: null})
  assert.deepEqual(correct(shared, saved, {turn: 2}), {reason: 'already-used', step: null})
  const next = resolveLoadoutTurn(shared, saved, corporate, saved.opening)
  assert.deepEqual(next.result.strike.target, [2])
  assert.deepEqual(next.activations, [])
  assert.deepEqual({b, deal}, original)
})

test('B6.1u · either choice may be held back, an already spent carry cannot silently force a transfer', () => {
  const b = start(shared, [0, 0, 0])
  const skip = resolveLoadoutTurn(shared, b, corporate, b.opening, {lastActor: 2}, deal)
  assert.deepEqual(history(skip), {hydra: null, meeting: null, corporate: null})
  const onlyCard = resolveLoadoutMeetingTurn(shared, b, corporate, b.opening,
    {...attempt, turn: 1, key: 'a', confirmed: true}, {lastActor: 2}, deal).step
  const guard = cast(shared, onlyCard, 'v', shield('aegis', 8))
  assert.deepEqual(correct(shared, guard, {turn: 2, key: 'w'}), {reason: 'already-used', step: null})
  assert.equal(history(guard).corporate, null)
  // Ember has 10 HP after the first hit. A shield of 4 leaves exactly 10 damage.
  assert.throws(() => correct(shared, guard, {turn: 2}, {}, deal), /Neplatné rozdanie/)
  const survivors = {hand: ['a', 'v'], pile: ['r', 'g']}
  const shieldOnly = correct(shared, guard, {turn: 2}, {}, survivors).step
  assert.deepEqual(history(shieldOnly), {hydra: null, meeting: 1, corporate: 2})
  assert.equal(life(shieldOnly)[2], 0)
  assert.deepEqual(shieldOnly.heroes.hand, survivors.hand)
  const onlyShield = correct(shared, start(shared), {}, {lastActor: 2}, deal).step
  const later = resolveLoadoutMeetingTurn(shared, onlyShield, corporate, onlyShield.opening,
    {...attempt, turn: 2, key: 'w', confirmed: true}, {}, deal).step
  assert.deepEqual(history(later), {hydra: 1, meeting: 2, corporate: 1})
})

test('B6.1u · donor can fall, only a surviving owner spends Meeting', () => {
  const config = trial(['meeting', 'corporate'], 'hydra')
  const b = againstHydra(config, [4, 0, 0], {hp: {aegis: 13}})
  const survivors = {hand: ['w', 'a', 'p'], pile: ['r', 'h', 'u']}
  for (const key of ['v', 'a']) {
    const {carry, step} = correct(config, b, {key}, {redirect: 0}, survivors, hydra)
    assert.equal(carry, key === 'v' ? 'owner-fell' : 'carried')
    assert.deepEqual(step.result.loss, [13, 0, 0])
    assert.deepEqual(history(step), {meeting: key === 'v' ? null : 1, corporate: 1})
    assert.equal(step.heroes.hand[0], key === 'v' ? 'w' : 'a')
    assert.deepEqual(resume(config, step), step)
    if (key === 'v') {
      const later = resolveLoadoutMeetingTurn(config, step, hydra, step.opening,
        {...attempt, turn: 2, key: 'a', confirmed: true}, {}, survivors)
      assert.equal(later.reason, 'carried')
    }
  }
  const dead = againstHydra(config, [4, 0, 0], {hp: {ember: 0}, hand: ['a', 'v'], pile: []})
  assert.deepEqual(correct(config, dead, {key: 'a'}, {}, deal, hydra), {reason: 'invalid-target', step: null})
})

test('B6.1u · the transfer still requires a door choice and can turn two full blocks into three', () => {
  const b = start(shared, [0, 0, 0], {boss: 97})
  const first = cast(shared, b, 'a', hit(8))
  const door = resolveLoadoutTurn(shared, first, corporate, b.opening, {lastActor: 1}, deal)
  assert.deepEqual([door.result.scene, door.opening.finalTurn], ['Druhé dvere', 2])
  protect(door, [14, 6, 10])
  const old = json(door)
  const patch = {turn: 2, to: 'chronos', key: 'v'}
  assert.throws(() => correct(shared, door, patch, {}, deal), /hold the door/)
  assert.deepEqual(door, old)
  const effects = {cover: 'team', perBlock: 4}
  const baseline = resolveLoadoutTurn(shared, door, corporate, door.opening, effects, deal)
  assert.deepEqual([baseline.result.fullBlocks, baseline.result.echo, baseline.heroes.boss], [2, 8, 78])
  assert.deepEqual(baseline.result.loss, [0, 4, 0])
  const {step, shields} = correct(shared, door, patch, effects, deal)
  assert.deepEqual(shields, [10, 10, 10])
  assert.deepEqual([step.result.fullBlocks, step.result.echo, step.heroes.boss], [3, 12, 74])
  assert.equal(step.result.strike.name, 'Chyba modelu')
  assert.deepEqual(step.result.loss, [0, 0, 0])
  assert.deepEqual(history(resume(shared, step)), {hydra: 2, meeting: 2, corporate: 2})
  const guard = correct(shared, door, {...patch, from: 'ember', to: 'aegis'}, {cover: 0}, deal)
  assert.deepEqual(guard.step.result.strike.target, [0])
  assert.deepEqual(guard.step.result.loss, [6, 0, 0])
})

test('B6.1u · a block created by correction can trigger the finale exactly once', () => {
  const b = start(shared, [5, 0, 14], {boss: 99})
  const ordinary = resolveLoadoutTurn(shared, b, corporate, b.opening, {lastActor: 2})
  assert.deepEqual([ordinary.heroes.boss, ordinary.result.scene, ordinary.opening.record], [99, null, 2])
  const door = correct(shared, b).step
  assert.deepEqual([door.heroes.boss, door.result.scene, door.opening.finalTurn, door.opening.record],
    [96, 'Druhé dvere', 2, null])
  const saved = resume(shared, door)
  const next = resolveLoadoutMeetingTurn(shared, saved, corporate, saved.opening,
    {...attempt, turn: 2, key: 'a', confirmed: true}, {cover: 'team'}, deal)
  assert.deepEqual(next, {reason: 'not-in-hand', step: null})
  const final = resolveLoadoutTurn(shared, saved, corporate, saved.opening, {cover: 'team'})
  assert.equal(final.result.strike.name, 'Chyba modelu')
  assert.equal(final.result.scene, null)
  assert.deepEqual(final.activations, [])
})

test('B6.1u · transfer uses existing Dashboard and Auditor shields without a fourth action', () => {
  const config = trial(['dashboard', 'corporate', 'auditor'], 'auditor')
  const b = beginLoadoutBattle(config, party, {boss: 168, maxBoss: 168, ...deal})
  b.opening = auditor.start(life(b))
  const one = cast(config, b, 'v', shield('aegis', 10))
  const two = cast(config, one, 'a', hit(8))
  const three = cast(config, two, 'w', hit(6))
  assert.deepEqual(shields(three), [15, 2, 2])
  assert.deepEqual(history(three), {dashboard: 1, auditor: 1, corporate: null})
  const actions = [{owner: 0, key: 'v'}, {owner: 1, key: 'a'}, {owner: 2, key: 'w'}]
  const move = current => correct(config, current, {from: 'ember', to: 'aegis', amount: 1}, {actions}, {}, auditor)
  const {step, shields: redistributed} = move(resume(config, three))
  assert.deepEqual(redistributed, [16, 2, 1])
  assert.deepEqual(events(step), ['corporate'])
  assert.deepEqual([step.result.strike.distinct, step.result.strike.repeats, step.result.fullBlocks], [3, 0, 1])
  assert.deepEqual(step.opening.recent, ['a', 'w'])
  assert.deepEqual(shields(step), [1, 0, 0])
  assert.deepEqual(history(step), {dashboard: 1, auditor: 1, corporate: 1})
  assert.deepEqual(move(three).step, step)
})

test('B6.1u · redistribution itself is not a Dashboard grant, a fresh shield after a block is', () => {
  const config = trial(['corporate', 'dashboard', 'meeting'], 'hydra')
  const b = againstHydra(config, [9, 0, 4])
  const move = amount => correct(config, b, {from: 'ember', to: 'aegis', key: 'a', amount}, {}, deal, hydra)
  const short = move(3)
  assert.deepEqual(short.shields, [12, 0, 1])
  assert.equal(short.step.result.loss[0], 1)
  assert.deepEqual(history(short.step), {dashboard: null, meeting: 1, corporate: 1})
  const full = move(4)
  assert.deepEqual(full.shields, [13, 0, 0])
  assert.deepEqual(events(full.step), ['corporate', 'meeting', 'dashboard'])
  assert.deepEqual(history(full.step), {dashboard: 2, meeting: 1, corporate: 1})
  assert.deepEqual(full.step.opening.sh, [4, 0, 0])
})

test('B6.1u · the new block determines whether Hydra or SAS reacts to the same hit', () => {
  const config = trial(['corporate', 'sas', 'hydra'], 'sas')
  const b = beginLoadoutBattle(config, party, {boss: 160, maxBoss: 160})
  b.opening = sas.start(life(b))
  protect(b, [9, 0, 4])
  const move = amount => correct(config, b, {from: 'ember', to: 'aegis', amount}, {}, {}, sas).step
  const partial = move(3)
  assert.deepEqual(events(partial), ['corporate', 'sas'])
  assert.deepEqual([partial.result.loss[0], partial.opening.macro, partial.heroes.boss], [1, 0, 160])
  const full = move(4)
  assert.deepEqual(events(full), ['corporate', 'hydra'])
  assert.deepEqual([full.result.loss[0], full.opening.macro, full.heroes.boss], [0, null, 157])
  assert.deepEqual(history(resume(config, full)), {hydra: 1, sas: null, corporate: 1})
})

test('B6.1u · a transfer uses the Oracle shield without repeating Inbox, the draw or its discount', () => {
  const config = trial(['corporate', 'inbox', 'hallucination'], 'hydra')
  const b = beginLoadoutBattle(config, ['aegis', 'chronos', 'oracle'], {
    hand: ['Oracle-0', 'a', 'v'], pile: ['g', 'r', 'u', 'd', 'Oracle-1', 'Oracle-2'], charge: 6
  })
  b.opening = {turn: 1, before: 80, life: life(b)}
  b.heroes.team[0].shield = 11
  const one = resolveLoadoutUltimate(config, b, 'oracle')
  const swap = exchangeLoadoutCard(config, one, {...attempt, key: 'v', confirmed: true}).step
  const request = {...attempt, turn: 1, sequence: 1, confirmed: true}
  const full = repeatLoadoutDraw(config, swap, request).step
  assert.equal(full.heroes.round.discount, 'g')
  const move = current => correct(config, current, {from: 'oracle', to: 'aegis', amount: 2}, {}, {}, hydra)
  for (const current of [swap, full]) {
    const {step, shields: moved} = move(resume(config, current))
    assert.deepEqual(moved, [13, 0, 0])
    assert.deepEqual(events(step), ['corporate'])
    assert.equal(step.result.fullBlocks, 1)
    assert.equal(step.heroes.round.discount, null)
    assert.deepEqual(history(step), {inbox: 1, hallucination: current === swap ? null : 1, corporate: 1})
    assert.equal(repeatLoadoutDraw(config, step, {...request, turn: 2}).reason,
      current === swap ? 'no-draw' : 'already-used')
  }
})

test('B6.1u · a lethal counter spends Corporate and Hydra but leaves Meeting unused', () => {
  const config = trial(['meeting', 'corporate', 'hydra'], 'hydra')
  const b = againstHydra(config, [9, 0, 4], {boss: 3})
  const request = {key: 'v', from: 'ember', to: 'aegis'}
  const {step, carry} = correct(config, b, request, {}, deal, hydra)
  assert.equal(carry, 'finished')
  assert.deepEqual([step.result.outcome, step.heroes.boss, step.opening], ['win', 0, null])
  assert.deepEqual(events(step), ['corporate', 'hydra'])
  assert.deepEqual(history(step), {hydra: 1, meeting: null, corporate: 1})
  assert.deepEqual(step.heroes.hand, b.heroes.hand)
  const saved = resume(config, step)
  assert.deepEqual(correct(config, saved, request, {}, deal, hydra), {reason: 'finished', step: null})
  const fire = againstHydra(config, [9, 0, 4], {boss: 2, fire: [2]})
  const cancelled = correct(config, fire, request, {}, deal, hydra).step
  assert.equal(cancelled.result.strike, null)
  assert.deepEqual(history(resume(config, cancelled)), {hydra: null, meeting: null, corporate: 1})
})

test('B6.1u · v21 Keeper win, loss and reflected draw preserve the final turn and campaign ledger', () => {
  const config = trial(['corporate', 'meeting', 'auditor'], 'keeper')
  const old = json(config)
  for (const [hp, boss, outcome] of [[8, 8, 'win'], [7, 9, 'loss'], [7, 8, 'draw']]) {
    const b = beginLoadoutBattle(config, party, {boss, maxBoss: 136, hp: {aegis: hp, chronos: 0, ember: 1},
      hand: ['v'], charge: 6})
    b.state.turn = b.heroes.turn = 3
    b.opening = {turn: 3, before: boss, life: life(b)}
    const guard = resolveLoadoutUltimate(config, b, 'aegis')
    const request = {turn: 3, from: 'ember', to: 'aegis', key: 'v'}
    const {step, carry} = correct(config, guard, request, {lastActor: 0}, {}, keeper)
    assert.equal(carry, 'finished')
    assert.deepEqual(step.result.blocked, [12, 0, 4])
    assert.deepEqual([step.result.outcome, step.result.reflected, step.heroes.turn, step.opening],
      [outcome, 8, 3, null])
    assert.deepEqual(history(resume(config, step)), {meeting: null, auditor: null, corporate: 3})
    const award = awardFragment(ledger, {campaignId: 'A', bossId: 'keeper', confirmed: true, outcome})
    assert.deepEqual([award.granted, award.after], [null, old.ledger])
  }
  assert.deepEqual(config, old)
})

test('B6.1u · attempt ID, trigger time and terminal proof survive JSON and reject corruption', () => {
  const b = start(shared)
  const used = correct(shared, b, {key: 'v'}, {lastActor: 2}, deal).step
  const retry = {...shared, battleId: 'return-11', encounter: {...shared.encounter, battleId: 'return-11'}}
  assert.throws(() => resume(retry, used), /Mismatched/)
  assert.deepEqual(correct(retry, start(retry)), {reason: 'stale-battle', step: null})
  assert.equal(correct(retry, start(retry), {battleId: retry.battleId}).reason, 'corrected')
  for (const value of [0, -1, 0.5, 1, 2, '1', undefined]) {
    const bad = json(b)
    bad.state.fragments.find(f => f.id === 'corporate').triggeredAt = value
    assert.throws(() => resume(shared, bad), /trigger history/)
  }
  const rearmed = json(used)
  rearmed.state.fragments.find(f => f.id === 'corporate').triggeredAt = null
  assert.throws(() => resume(shared, rearmed), /Conflicting/)
  const terminal = correct(shared, start(shared, [5, 0, 14], {fire: [192]})).step
  assert.deepEqual(resume(shared, terminal), terminal)
  for (const patch of [{outcome: 'loss'}, {outcome: 'active'}, {after: {turn: 2}}]) {
    const corrupt = json(terminal)
    Object.assign(corrupt.result, patch)
    assert.throws(() => resume(shared, corrupt), /trigger history/)
  }
})

test('B6.1u · Query can close the choice on the card or leave the last hit to Hydra', () => {
  const config = trial(['corporate', 'query', 'hydra'], 'hydra')
  for (const boss of [3, 5]) {
    const b = againstHydra(config, [9, 0, 4], {boss, ward: 8})
    const castCard = cast(config, b, 'a', hit(8))
    assert.deepEqual(events(castCard), ['query'])
    assert.equal(castCard.heroes.boss, boss - 3)
    const result = correct(config, resume(config, castCard), {from: 'ember', to: 'aegis'}, {}, {}, hydra)
    if (boss === 3) {
      assert.deepEqual(result, {reason: 'finished', step: null})
      assert.deepEqual(history(castCard), {hydra: null, query: 1, corporate: null})
    } else {
      assert.deepEqual(events(result.step), ['corporate', 'hydra'])
      assert.equal(result.step.activations[1].damage, 2)
      assert.equal(result.step.result.outcome, 'win')
      assert.deepEqual(history(resume(config, result.step)), {hydra: 1, query: 1, corporate: 1})
    }
  }
})

test('B6.1u · an unhelpful transfer can break a full block without saving any team HP', () => {
  const config = trial(['corporate', 'hydra'], 'hydra')
  const b = againstHydra(config, [8, 3, 4])
  b.heroes.turn = b.state.turn = b.opening.turn = 2
  const effects = {perBlock: 4}
  const skip = resolveLoadoutTurn(config, b, hydra, b.opening, effects)
  const {step, shields} = correct(config, b, {turn: 2, to: 'chronos'}, effects, {}, hydra)
  assert.deepEqual(shields, [4, 7, 4])
  assert.deepEqual(skip.result.loss, [0, 5, 4])
  assert.deepEqual(step.result.loss, [4, 1, 4])
  assert.deepEqual([skip.result.fullBlocks, skip.result.echo, skip.heroes.boss], [1, 4, 73])
  assert.deepEqual([step.result.fullBlocks, step.result.echo, step.heroes.boss], [0, 0, 80])
  assert.deepEqual(history(step), {hydra: null, corporate: 2})
})
