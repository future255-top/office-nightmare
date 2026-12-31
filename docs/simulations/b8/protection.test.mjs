import test from 'node:test'
import assert from 'node:assert/strict'
import {begin, limits} from '../b3-abilities.mjs'
import {loadModels} from '../b4-turns.mjs'
import {rules, startHydra, hydraIntent, replayHydra, stepHydra} from '../b7-hydra.mjs'
import {checkHydra} from '../b7-hydra-check.mjs'
import {decide, observe, players, runPairs} from './run.mjs'
import {attacker, defender, average, legalMoves} from './strategies.mjs'

const [v21] = await loadModels()
const both = [defender, average]
const health = s => s.heroes.team.map(h => h.hp)

// A controlled single decision, outside the measured deals.
function position(hand, options = {}, turn = 1) {
  const s = startHydra(1)
  s.heroes = begin(['aegis','chronos','ember'], {hand, ...options})
  s.heroes.turn = turn
  s.opening = {...s.opening, turn, life: health(s), boss: s.heroes.boss, before: s.heroes.boss}
  return s
}

// The common prefix deliberately passes seven turns. Both B7 and v21
// must reach the same danger without forcing any HP, hands or targets.
function danger(seed, player) {
  const record = {rules, seed, rescue: 'elixir', moves: Array.from({length: 7}, () => ['end',0])}
  let state = replayHydra(record).final
  assert.deepEqual(health(state), [6,3,12])
  assert.deepEqual(hydraIntent(state).forces, [8,8,8])
  const moves = []
  while (state.outcome === 'active' && state.heroes.turn === 8) {
    assert.ok(moves.length < 10)
    const move = decide(state, player)
    moves.push(move)
    state = stepHydra(state, move).state
  }
  record.moves.push(...moves)
  const life = health(state)
  // The v21 comparator requires a complete fight. Keep the eighth-turn
  // measurement separate and finish using the same policy.
  while (state.outcome === 'active') {
    assert.ok(record.moves.length < 240)
    const move = decide(state, player)
    record.moves.push(move)
    state = stepHydra(state, move).state
  }
  assert.deepEqual(checkHydra(record, v21), state)
  return {moves, life}
}

test('47: both protect Chronos after a team shield leaves exactly lethal exposure', () => {
  for (const player of both) {
    assert.deepEqual(danger(47, player), {
      moves: [['g',0],['v',1],['d',0],['end',0]], life: [3,3,9]
    })
  }
  assert.deepEqual(danger(47, attacker).life, [6,0,4])
})

test('104: weakening first and shielding Chronos saves two, shielding the first slot saves one', () => {
  assert.deepEqual(danger(104, defender), {
    moves: [['w',0],['v',1],['h',0],['end',0]], life: [1,3,7]
  })
  assert.deepEqual(danger(104, average), {
    moves: [['v',0],['w',0],['h',0],['end',0]], life: [6,0,7]
  })
})

test('low HP changes the average choice at 12/48 even when the warning is not lethal', () => {
  for (const aegis of [12,13]) {
    const s = position(['d','v'], {hp: {aegis, chronos: 11, ember: 10}, energy: 1})
    s.heroes.team[0].shield = 6
    assert.deepEqual(hydraIntent(s).forces, [13,0,0])
    assert.equal(stepHydra(s, ['d',0]).state.heroes.boss, 73)
    assert.deepEqual(decide(s, defender), ['v',0])
    assert.deepEqual(decide(s, average), aegis === 12 ? ['v',0] : ['d',0])
  }
})

test('prevent a knockout with Aegis ultimate unless an immediate win is possible', () => {
  const options = {hp: {aegis: 13, chronos: 11, ember: 10}, charge: limits.charge, energy: limits.cost}
  for (const player of both) {
    const warn = position(['u'], options)
    assert.deepEqual(decide(warn, player), ['!0',0])
    const paid = stepHydra(warn, ['!0',0]).state
    assert.deepEqual(decide(paid, player), ['end',0])
    assert.deepEqual(health(stepHydra(paid, ['end',0]).state), [8,11,10])
    for (const [boss, winning] of [[10,'u'],[14,'!1']]) {
      const s = position(['u'], {...options, boss})
      const move = decide(s, player)
      assert.deepEqual(move, [winning,0])
      assert.equal(stepHydra(s, move).state.outcome, 'win')
    }
  }
})

test('ignore fallen allies, excess shield and a fortification without an incoming hit', () => {
  const area = position(['v','d'], {hp: {chronos: 0, ember: 4}}, 2)
  area.heroes.team[0].shield = 8
  const calm = position(['v','a'], {}, 3)
  assert.equal(hydraIntent(calm).fortify, true)
  for (const player of both) {
    assert.deepEqual(decide(area, player), ['v',2])
    const covered = stepHydra(area, ['v',2]).state
    assert.deepEqual(decide(covered, player), ['d',0])
    assert.deepEqual(decide(calm, player), ['a',0])
    assert.deepEqual(decide(position(['g','v'], {}, 3), player), ['g',0])
    assert.deepEqual(decide(position(['g'], {energy: 1}), player), ['end',0])
  }
})

test('public impact matches B7 on the same action and cannot read an end, pile or next hand', () => {
  const inspect = {choose(view, unused, impact) {
    assert.throws(() => impact(['end',0]), /not a preview/)
    return [...legalMoves(view)].map(m => impact(m))
  }}
  for (const pair of runPairs([1,7,47,104,1027,1028], both)) {
    for (const {id} of both) {
      const {initial, steps} = replayHydra(pair[id].record)
      for (const state of [initial, ...steps.slice(0,-1).map(s => s.state)]) {
        const original = structuredClone(state)
        const hidden = structuredClone(state)
        hidden.rng = 0
        hidden.heroes.pile.reverse()
        hidden.discard.reverse()
        const view = observe(state)
        assert.deepEqual(observe(hidden), view)
        const expected = [...legalMoves(view)].map(move => {
          const next = stepHydra(state, move).state
          return {boss: next.heroes.boss, team: next.heroes.team, intent: hydraIntent(next)}
        })
        assert.deepEqual(decide(hidden, inspect), expected)
        for (const player of both) assert.deepEqual(decide(state, player), decide(hidden, player))
        assert.deepEqual(state, original)
      }
    }
  }
})

test('all six choose from the identical opening of 47 and finish with independently replayable HP', () => {
  const [pair] = runPairs([47])
  assert.deepEqual(players.map(({id}) => {
    const row = pair[id]
    return [row.strategy, row.record.moves[0][0], row.turns, row.life]
  }), [
    ['beginner','w',8,[28,21,17]],
    ['attacker','u',6,[17,16,12]],
    ['defender','g',9,[36,27,23]],
    ['average','u',8,[20,24,20]],
    ['experienced','p',4,[40,24,20]],
    ['expert','w',6,[33,21,17]]
  ])
})
