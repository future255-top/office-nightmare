import test from 'node:test'
import assert from 'node:assert/strict'
import {begin, limits} from '../b3-abilities.mjs'
import {startHydra, stepHydra, hydraIntent} from '../b7-hydra.mjs'
import {beginner, attacker, legalMoves} from './strategies.mjs'
import {observe, decide} from './run.mjs'

const both = [beginner, attacker]

// Synthetic single decisions. B3 builds the resources. B7 resolves all plays.
function position(hand, options = {}) {
  const state = startHydra(1)
  state.heroes = begin(['aegis','chronos','ember'], {hand, ...options})
  state.opening.life = state.heroes.team.map(h => h.hp)
  return state
}

test('deal 47 starts with a debuff versus an immediate 10 HP hit, without committing either preview', () => {
  const state = startHydra(47), saved = structuredClone(state)
  assert.deepEqual(observe(state).hand, ['w','u','p','g','r'])
  assert.deepEqual(observe(state).intent, hydraIntent(state))
  const moves = both.map(player => decide(state, player))
  assert.deepEqual(moves, [['w',0],['u',0]])
  assert.deepEqual(moves.map(move => stepHydra(state, move).state.heroes.boss), [80,70])
  assert.deepEqual(state, saved)
})

test('same visible input despite a different seed, generator, pile and discard', () => {
  const a = startHydra(47), b = structuredClone(a)
  b.seed = 999
  b.rng = 12
  b.heroes.pile.reverse()
  b.discard = ['a']
  b.heroes.pile = b.heroes.pile.filter(key => key !== 'a')
  assert.deepEqual(observe(a), observe(b))
  const inspect = {choose(view, evaluate) {
    for (const key of ['heroes','seed','opening','pile','discard','rng','moves','next','state']) {
      assert.equal(Object.hasOwn(view, key), false)
    }
    assert.throws(() => evaluate(['end',0]), /not a preview/)
    return [...legalMoves(view)].map(move => [move, evaluate(move)])
  }}
  for (const player of [...both, inspect]) assert.deepEqual(decide(a, player), decide(b, player))
  for (const path of ['hand','team','fire','round','intent']) {
    const view = observe(a)
    if (path === 'team') view.team[0].hp = 0
    else if (path === 'round') view.round.played.aegis = 9
    else if (path === 'intent') view.intent.target.reverse().push(2)
    else view[path].pop()
    assert.deepEqual(a, startHydra(47))
  }
})

test('dead slots are skipped for shields and ultimates, stale cards cannot be selected', () => {
  const shield = position(['v'], {hp: {chronos: 0}})
  assert.deepEqual([...legalMoves(observe(shield))], [['v',0],['v',2]])
  for (const player of both) assert.deepEqual(decide(shield, player), ['v',0])
  assert.throws(() => stepHydra(shield, ['v',1]))
  const down = position([], {hp: {aegis: 0}, charge: limits.charge})
  down.heroes.hand = ['v','d']
  assert.deepEqual([...legalMoves(observe(down))], [['!1',0],['!2',0]])
  for (const player of both) assert.deepEqual(decide(down, player), ['!1',0])
})

test('B3 prices, discounts and one-use ultimate restriction govern legal actions', () => {
  const s = position(['u','h'], {energy: 1, charge: limits.charge})
  for (const player of both) assert.deepEqual(decide(s, player), ['end',0])
  s.heroes.round.discount = 'h'
  for (const player of both) assert.deepEqual(decide(s, player), ['h',0])
  const ready = position([], {charge: limits.charge})
  assert.deepEqual(decide(ready, beginner), ['!0',0])
  assert.deepEqual(decide(ready, attacker), ['!1',0])
  const spent = stepHydra(ready, ['!1',0]).state
  spent.heroes.charge = limits.charge
  for (const player of both) assert.deepEqual(decide(spent, player), ['end',0])
})

test('attacker evaluates ultimates alongside cards and honours ties at zero or lethal damage', () => {
  const ready = position(['v','a'], {charge: limits.charge})
  assert.deepEqual(decide(ready, beginner), ['v',0])
  assert.deepEqual(decide(ready, attacker), ['!1',0])
  const blocked = position(['w','u','a'], {ward: 11})
  const lethal = position(['d','u'], {boss: 3, charge: limits.charge})
  for (const player of both) {
    assert.deepEqual(decide(blocked, player), ['w',0])
    assert.deepEqual(decide(lethal, player), ['d',0])
  }
})

test('only current HP lost counts, including detonated fire, never promised future damage', () => {
  const queued = position(['u','a'], {fire: [4,4], charge: limits.charge})
  assert.deepEqual(decide(queued, attacker), ['u',0])
  const future = position(['h','p'])
  assert.deepEqual(decide(future, beginner), ['h',0])
  assert.deepEqual(decide(future, attacker), ['p',0])
  const last = position(['d','a'], {energy: 1})
  assert.equal(decide(last, {choose: (_,loss) => loss(['a',0])}), 9)
})
