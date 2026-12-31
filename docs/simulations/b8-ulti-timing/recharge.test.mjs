import test from 'node:test'
import assert from 'node:assert/strict'
import {action, context, dealt, outcome, usable} from '../../../v2/live/combat.mjs'
import {replayHydra, rules} from '../b7-hydra.mjs'
import {controls, players, runFight} from '../b8/run.mjs'
import {analyzeTiming} from './timing.mjs'

const team = ['aegis', 'chronos', 'ember']
const fight = (id, seed) => runFight(seed, players.find(p => p.id === id)).record
const beginner = fight('beginner', 47)
const lethalUlt = {...beginner, moves: [...beginner.moves.slice(0, -1), ['!2', 0]]}
const loanThenPass = {
  rules, seed: 47, rescue: 'elixir',
  moves: 'u p w end a d !1 end u p r end end end end end end end end end'.split(' ').map(k => [k])
}
const lateLoss = {
  rules, seed: 47, rescue: 'elixir',
  moves: 'u p w end a d !1 end u end end end end end h a d end end end end'.split(' ').map(k => [k])
}

test('expert 47 reaches the cap after u but cannot afford the next ultimate until turn five', () => {
  const record = fight('expert', 47)
  const snapshot = structuredClone(record)
  const t = analyzeTiming(record)
  assert.deepEqual(t.second, {
    charge: 6,
    charged: {index: 14, turn: 4, energy: 1, charge: 6, eligibleHeroes: [], move: ['u', 0]},
    firstOpportunity: {
      index: 17, turn: 5, energy: 4, charge: 6, eligibleHeroes: team, move: ['r', 0], cardAvailable: true
    }
  })
  assert.deepEqual([t.used.index, t.used.owner, t.opportunities, t.decisions, t.turns, t.outcome],
    [7, 'ember', 1, 22, 6, 'win'])
  assert.deepEqual(record, snapshot)
  assert.ok(replayHydra(record).steps.slice(6).every(({state: {heroes}}) =>
    heroes.usedBy === 'ember' && heroes.charge === 0))
})

test('no first use is distinct from a lethal first use with no later cards', () => {
  assert.equal(analyzeTiming(beginner).second, null)
  const t = analyzeTiming(lethalUlt)
  assert.equal(t.used.index, t.decisions)
  assert.equal(t.outcome, 'win')
  assert.deepEqual(t.second, {charge: 0, charged: null, firstOpportunity: null})
})

test('the first ultimate, passing and turn resets never contribute to the four paid points', () => {
  const record = fight('experienced', 10)
  const t = analyzeTiming(record)
  assert.deepEqual(record.moves.slice(t.used.index).map(([k]) => k), ['end', 'u', 'a', 'end', 'a'])
  assert.deepEqual(t.second, {charge: 4, charged: null, firstOpportunity: null})
})

test('Požičaný čas costs one even when energy increases, and the next decision can qualify', () => {
  const record = fight('attacker', 7)
  const {steps} = replayHydra(record)
  assert.deepEqual([steps[12].state.heroes.energy, steps[13].state.heroes.energy], [3, 4])
  const {charged, firstOpportunity} = analyzeTiming(record).second
  assert.deepEqual(charged, {
    index: 14, turn: 4, energy: 4, charge: 6, eligibleHeroes: team, move: ['r', 0]
  })
  assert.deepEqual([firstOpportunity.index, firstOpportunity.turn, firstOpportunity.move],
    [15, 4, ['w', 0]])
})

test('passing after a loan counts neither its refund nor its debt towards the cap', () => {
  const {steps} = replayHydra(loanThenPass)
  assert.deepEqual(steps.slice(9, 13).map(({state}) => state.heroes.energy), [1, 2, 3, 4])
  assert.deepEqual(analyzeTiming(loanThenPass).second, {charge: 4, charged: null, firstOpportunity: null})
})

test('the last card leaves no time to recover from a shortfall after recharging', () => {
  const record = fight('attacker', 1)
  const {steps} = replayHydra(record)
  assert.deepEqual(record.moves.slice(10).map(([k]) => k), ['p', 'r', 'h', 'end', 'u', 'd'])
  assert.equal(steps[13].state.heroes.energy, 3)
  const {charged, firstOpportunity} = analyzeTiming(record).second
  assert.deepEqual([charged.index, charged.energy, charged.move], [15, 1, ['u', 0]])
  assert.equal(firstOpportunity, null)
})

test('expert 13 recharges on the lethal card with two energy but gets no extra decision', () => {
  const t = analyzeTiming(fight('expert', 13))
  assert.deepEqual([t.decisions, t.outcome], [15, 'win'])
  assert.deepEqual(t.second.charged, {
    index: 15, turn: 4, energy: 2, charge: 6, eligibleHeroes: [], move: ['a', 0]
  })
  assert.equal(t.second.firstOpportunity, null)
})

test('a later end is a real opportunity, excluding Chronos who fell after charging', () => {
  const t = analyzeTiming(lateLoss)
  assert.deepEqual([t.outcome, t.used.owner, t.second.charged.index, t.second.charged.energy],
    ['loss', 'chronos', 17, 0])
  assert.deepEqual(t.second.firstOpportunity, {
    index: 19, turn: 9, energy: 4, charge: 6, eligibleHeroes: ['aegis', 'ember'],
    move: ['end'], cardAvailable: true
  })
})

// Independent v21 check. Only the original state and recorded moves reach
// action(). The temporary availability query cannot cast or advance a turn.
function compareLive(record) {
  const run = dealt(record.seed, 'Elixir')
  const ctx = context(run)
  const cap = ctx.a.cap
  let s = run.s, paid = 0, charged = null, firstOpportunity = null
  for (const [i, move] of record.moves.entries()) {
    const [key] = move
    const snapshot = state => {
      const probe = {...state, fired: 0, charge: cap}
      return {
        index: i + 1, turn: state.turn, energy: state.e, charge: cap, move,
        eligibleHeroes: team.filter((_, j) => usable(ctx, probe, '!' + j))
      }
    }
    if (s.fired && paid >= cap && !firstOpportunity) {
      const offer = snapshot(s)
      if (offer.eligibleHeroes.length) {
        firstOpportunity = {...offer, cardAvailable: s.hand.some(k => usable(ctx, s, k))}
      }
    }
    if (s.fired && key !== 'end') paid += ctx.a.cost(key)
    s = action(ctx, s, ...move).after
    if (paid >= cap) charged ??= snapshot(s)
  }

  const t = analyzeTiming(record)
  assert.deepEqual([t.outcome, t.turns, t.decisions], [outcome(s), s.turn, record.moves.length])
  assert.deepEqual(t.second, s.fired ? {
    charge: Math.min(cap, paid), charged, firstOpportunity
  } : null)
}

test('recharge, eligible heroes and timing agree with v21 across controls and edge cases', () => {
  for (const seed of controls) {
    for (const player of players) compareLive(runFight(seed, player).record)
  }
  for (const record of [lethalUlt, loanThenPass, lateLoss, fight('expert', 13), fight('experienced', 10)]) {
    compareLive(record)
  }
})
