import test from 'node:test'
import assert from 'node:assert/strict'
import {action, context, dealt, outcome, usable} from '../../../v2/live/combat.mjs'
import {rules} from '../b7-hydra.mjs'
import {controls, players, runFight} from '../b8/run.mjs'
import {analyzeTiming} from './timing.mjs'

const team = ['aegis', 'chronos', 'ember']
const fight = id => runFight(47, players.find(p => p.id === id)).record
const expert = fight('expert')
const beginner = fight('beginner')
const ends = n => Array.from({length: n}, () => ['end'])
const custom = (...moves) => ({rules, seed: 47, rescue: 'elixir', moves})
const zero = {decisions: 0, turns: 0}

test('expert 47 charges after a, then spends the only team opportunity on Ember', () => {
  const result = analyzeTiming(expert)
  const {category, outcome, decisions, turns, charged, firstOpportunity, used} = result
  assert.deepEqual([category, outcome, decisions, turns], ['immediate', 'win', 22, 6])
  assert.deepEqual(expert.moves.at(-1), ['u', 0])
  const ready = {turn: 2, energy: 2, charge: 6, eligibleHeroes: team}
  assert.deepEqual(charged, {...ready, index: 6, move: ['a', 0]})
  assert.deepEqual(firstOpportunity, {...ready, index: 7, move: ['!2', 0], cardAvailable: true})
  assert.deepEqual(used, {...ready, index: 7, move: ['!2', 0], owner: 'ember'})
  assert.deepEqual([result.opportunities, result.opportunityTurns], [1, 1])
  assert.deepEqual([result.wait, result.delay, result.remainingTurns], [zero, zero, 4])
})

test('beginner 47 chooses h, can still cast before the lethal card and never does', () => {
  const result = analyzeTiming(beginner)
  assert.deepEqual([result.category, result.outcome, result.decisions, result.turns],
    ['unused', 'win', 30, 8])
  assert.deepEqual(result.charged, analyzeTiming(expert).charged)
  assert.deepEqual(result.firstOpportunity, {
    index: 7, turn: 2, energy: 2, charge: 6, eligibleHeroes: team, move: ['h', 0], cardAvailable: true
  })
  assert.deepEqual([result.opportunities, result.opportunityTurns], [15, 7])
  assert.deepEqual([result.wait, result.used, result.delay, result.remainingTurns], [zero, null, null, null])
})

test('experienced 47 waits through end for energy, then defers twice within turn two', () => {
  const t = analyzeTiming(fight('experienced'))
  assert.equal(t.category, 'delayed')
  assert.deepEqual(t.charged, {
    index: 4, turn: 1, energy: 0, charge: 6, eligibleHeroes: [], move: ['u', 0]
  })
  assert.deepEqual([t.firstOpportunity.index, t.firstOpportunity.move, t.opportunities, t.opportunityTurns],
    [6, ['v', 0], 3, 1])
  assert.deepEqual([t.used.index, t.used.owner, t.remainingTurns], [8, 'chronos', 2])
  assert.deepEqual(t.wait, {decisions: 1, turns: 1})
  assert.deepEqual(t.delay, {decisions: 2, turns: 0})
})

const postponed = custom(...expert.moves.slice(0, 6), ['end'], ['!1'], ...ends(9))
test('choosing end instead of an available ultimate counts as one decision of delay and crosses a turn boundary', () => {
  const t = analyzeTiming(postponed)
  assert.deepEqual([t.category, t.firstOpportunity.move, t.used.turn, t.used.energy],
    ['delayed', ['end'], 3, 4])
  assert.deepEqual(t.delay, {decisions: 1, turns: 1})
  assert.deepEqual([t.opportunities, t.opportunityTurns, t.remainingTurns], [2, 2, 8])
})

const uncharged = custom(...ends(10))
test('no charge before defeat leaves all moments and intervals null', () => {
  const t = analyzeTiming(uncharged)
  assert.deepEqual([t.category, t.outcome, t.turns, t.decisions, t.opportunities],
    ['uncharged', 'loss', 10, 10, 0])
  assert.deepEqual([t.charged, t.firstOpportunity, t.used, t.wait, t.delay, t.remainingTurns],
    [null, null, null, null, null, null])
})

const tooLate = custom(['u'], ['p'], ...ends(9), ['h'], ['w'], ['end'])
test('one energy at full charge before a fatal end never creates an opportunity', () => {
  const t = analyzeTiming(tooLate)
  assert.deepEqual([t.category, t.outcome, t.decisions], ['noOpportunity', 'loss', 14])
  assert.deepEqual(t.charged, {
    index: 13, turn: 10, energy: 1, charge: 6, eligibleHeroes: [], move: ['w']
  })
  assert.deepEqual([t.firstOpportunity, t.opportunities, t.used, t.wait, t.delay, t.remainingTurns],
    [null, 0, null, null, null, null])
})

const lastTurn = custom(['u'], ...ends(8), ['h'], ['w'], ['p'], ['end'], ['!2'], ['end'])
test('only Ember survives to cast on the last turn, zero remaining turns is measurable', () => {
  const t = analyzeTiming(lastTurn)
  assert.deepEqual([t.charged.index, t.firstOpportunity.index, t.firstOpportunity.eligibleHeroes],
    [12, 14, ['ember']])
  assert.deepEqual([t.category, t.used.owner, t.used.turn, t.remainingTurns], ['immediate', 'ember', 10, 0])
  assert.deepEqual(t.delay, zero)
})

// Shield Chronos on turn two. He alone survives to spend all three cards on turn eleven.
const emptyHand = custom(['end'], ['v', 1], ['a'], ...ends(9), ['r'], ['u'], ['a'], ['end'])
test('the only opportunity can be an end with no playable regular card', () => {
  const t = analyzeTiming(emptyHand)
  assert.deepEqual([t.category, t.opportunities, t.turns], ['unused', 1, 11])
  assert.deepEqual(t.firstOpportunity, {
    index: 16, turn: 11, energy: 2, charge: 6, eligibleHeroes: ['chronos'],
    move: ['end'], cardAvailable: false
  })
})

test('reject incomplete records, bad metadata, invalid moves and actions after a victory', () => {
  const {moves} = expert
  for (const invalid of [
    null, {}, {...expert, seed: -1}, {...expert, rescue: 'unknown'},
    {...expert, rules: 'B7'}, {...expert, outcome: 'win'}, {...expert, moves: null},
    custom(), custom(...moves.slice(0, -1)), custom(...moves, ['end']),
    custom(['!0']), custom(['w', 3], ...moves.slice(1)),
    custom(['w', undefined], ...moves.slice(1)), custom(['x'], ...moves.slice(1)),
    custom(...moves.slice(0, 7), ['!2'], ...moves.slice(7))
  ]) {
    const snapshot = structuredClone(invalid)
    assert.throws(() => analyzeTiming(invalid))
    assert.deepEqual(invalid, snapshot)
  }
})

test('frozen records are safe and reports own their data', () => {
  const input = structuredClone(expert)
  input.moves.forEach(Object.freeze)
  Object.freeze(input.moves)
  Object.freeze(input)
  const copy = analyzeTiming(input)
  copy.charged.move.pop()
  copy.firstOpportunity.eligibleHeroes.pop()
  assert.deepEqual(copy.used.eligibleHeroes, team)
  copy.used.move[0] = 'end'
  assert.deepEqual(input, expert)
  assert.deepEqual(analyzeTiming(input), analyzeTiming(expert))
})

// Independent check: v21 supplies legal options, actual caster, charge and
// final result. No calls to B3, B7 or U1 to derive the expected moments.
function compareLive(record) {
  const run = dealt(record.seed, 'Elixir')
  const ctx = context(run)
  const available = s => team.filter((_, i) => usable(ctx, s, '!' + i))
  let s = run.s, charged = null, used = null
  const offers = []
  for (const [i, move] of record.moves.entries()) {
    const snapshot = state => ({
      index: i + 1, turn: state.turn, energy: state.e, charge: state.charge,
      eligibleHeroes: available(state), move
    })
    const before = snapshot(s)
    if (before.eligibleHeroes.length) {
      offers.push({...before, cardAvailable: s.hand.some(key => usable(ctx, s, key))})
    }
    const step = action(ctx, s, ...move)
    assert.ok(step, 'v21 rejected action ' + (i + 1))
    if (step.after.fired !== s.fired) {
      assert.equal(used, null)
      used = {...before, owner: team[step.owner]}
    }
    s = step.after
    if (s.charge === 6) charged ??= snapshot(s)
  }

  const t = analyzeTiming(record)
  assert.deepEqual([t.outcome, t.turns, t.decisions], [outcome(s), s.turn, record.moves.length])
  assert.deepEqual([t.charged, t.firstOpportunity, t.used], [charged, offers[0] ?? null, used])
  assert.equal(t.opportunities, offers.length)
  assert.equal(t.opportunityTurns, new Set(offers.map(o => o.turn)).size)
  assert.equal(t.remainingTurns, used ? s.turn - used.turn : null)
}

test('v21 agrees on all B8 control fights and the five custom defeats', () => {
  for (const seed of controls) {
    for (const player of players) compareLive(runFight(seed, player).record)
  }
  for (const record of [postponed, uncharged, tooLate, lastTurn, emptyHand]) compareLive(record)
})
