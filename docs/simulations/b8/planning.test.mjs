import test from 'node:test'
import assert from 'node:assert/strict'
import {begin, limits} from '../b3-abilities.mjs'
import {loadModels} from '../b4-turns.mjs'
import {hydra} from '../b4/hydra.mjs'
import {startHydra, stepHydra, replayHydra, rules} from '../b7-hydra.mjs'
import {checkHydra} from '../b7-hydra-check.mjs'
import {legalMoves} from './strategies.mjs'
import {experienced, expert, outlook} from './planning.mjs'
import {controls, observe, decide, planTurn, runFight} from './run.mjs'

const [v21] = await loadModels()
const planners = [experienced, expert]

function position(hand, options = {}) {
  const state = startHydra(1)
  state.heroes = begin(['aegis','chronos','ember'], {hand, ...options})
  state.opening = {...state.opening, life: state.heroes.team.map(h => h.hp),
    before: state.heroes.boss, boss: state.heroes.boss}
  return state
}

test('planning exposes only same-turn actions and never advances to the response or next draw', () => {
  const s = startHydra(47)
  const saved = structuredClone(s)
  planTurn(s, {plan(root) {
    for (const key of ['state','heroes','opening','pile','discard','rng','seed','moves']) {
      assert.equal(Object.hasOwn(root.view, key), false)
    }
    const a = root.advance(['w',0])
    const b = root.advance(['u',0])
    assert.equal(a.view.intent.force, 10)
    assert.equal(b.view.intent.force, 13)
    assert.equal(a.view.turn, 1)
    assert.deepEqual(b.view.hand, ['w','p','g','r'])
    assert.deepEqual(root.view, observe(saved))
    for (const node of [root, a, b]) assert.throws(() => node.advance(['end',0]), /not a preview/)
    a.view.team[0].hp = 0
    assert.deepEqual(root.view, observe(saved))
  }})
  assert.deepEqual(s, saved)
})

test('changing or withholding hidden state cannot change either plan or its search cost', () => {
  for (const seed of controls) {
    const s = startHydra(seed), hidden = structuredClone(s)
    hidden.heroes.pile.reverse()
    hidden.rng = 123
    hidden.seed = 777
    const blocked = structuredClone(s)
    for (const [object, key] of [[blocked,'rng'],[blocked,'discard'],[blocked.heroes,'pile'],[blocked,'seed']]) {
      Object.defineProperty(object, key, {get() { throw Error('Read hidden ' + key) }})
    }
    for (const p of planners) {
      const expected = planTurn(s, p)
      assert.deepEqual(planTurn(hidden, p), expected)
      assert.deepEqual(planTurn(blocked, p), expected)
      assert.deepEqual(decide(s, p), expected.moves[0])
    }
  }
})

test('plan can reserve energy for a combo or unlock an ultimate within the current turn', () => {
  // Playing the direct hit first leaves no energy to use the loan.
  const loan = position(['a','r','p'], {energy: 1, boss: 11})
  const charge = position(['v'], {energy: 3, charge: limits.charge - 1, boss: 18})
  for (const p of planners) {
    for (const [s, keys] of [[loan, ['r','a','p']], [charge, ['v','!1']]]) {
      const {moves} = planTurn(s, p)
      assert.deepEqual(moves.map(m => m[0]), keys)
      assert.equal(moves.reduce((state, move) => stepHydra(state, move).state, s).outcome, 'win')
    }
  }
})

test('first shortest lethal line, first tied living slot, and only one end when exhausted', () => {
  for (const p of planners) {
    const kill = position(['p','a','u'], {boss: 8})
    assert.deepEqual(planTurn(kill, p).moves, [['a',0]])
    const s = position(['v'], {hp: {chronos: 0}})
    s.heroes.turn = s.opening.turn = 2
    assert.deepEqual(planTurn(s, p).moves, [['v',0],['end',0]])
    const empty = position(['u'], {energy: 1})
    assert.deepEqual(planTurn(empty, p), {moves: [['end',0]], previews: 0, lines: 1})
  }
})

test('two-turn estimate uses only pending effects and the visible fortification threshold', () => {
  const s = position([], {fire: [4,3,2,1], charge: 5})
  s.loan = 1
  const view = observe(s)
  assert.deepEqual(outlook(view), {next: 1, later: 7})
  view.fire[3] = 100
  assert.deepEqual(outlook(view), {next: 1, later: 7})
  view.intent.fortify = true
  view.usedBy = 'chronos'
  view.boss = view.before - hydra.interrupt + 1
  assert.deepEqual(outlook(view), {next: 1 - hydra.ward, later: 2})
  view.boss--
  assert.deepEqual(outlook(view), {next: 1, later: 2})
  const first = startHydra(47)
  assert.deepEqual(planTurn(first, experienced).moves.map(m => m[0]), ['p','g','r','u','end'])
  assert.deepEqual(planTurn(first, expert).moves.map(m => m[0]), ['w','p','u','end'])
})

test('104: seven passes, then both plans protect Chronos and Aegis through the eighth turn', () => {
  for (const p of planners) {
    const record = {rules, seed: 104, rescue: 'elixir', moves: Array.from({length: 7}, () => ['end',0])}
    let state = replayHydra(record).final
    const hp = () => state.heroes.team.map(h => h.hp)
    assert.deepEqual(hp(), [6,3,12])
    while (state.outcome === 'active') {
      assert.ok(state.heroes.turn <= 40)
      const {moves} = planTurn(state, p)
      if (state.heroes.turn === 8) {
        assert.deepEqual(moves, [['h',0],['w',0],['r',0],['p',0],['v',1],['end',0]])
      }
      record.moves.push(...moves)
      for (const move of moves) state = stepHydra(state, move).state
      if (state.heroes.turn === 9) assert.deepEqual(hp(), [1,3,7])
    }
    assert.deepEqual([state.outcome, state.heroes.turn], ['loss',13])
    assert.deepEqual(checkHydra(record, v21), state)
  }
})

test('each recorded turn uses one plan, with no moves left after a win or early end', () => {
  for (const p of planners) {
    for (const seed of controls) {
      const row = runFight(seed, p)
      assert.equal(row.search.plans, row.turns)
      const totals = {plans: 0, previews: 0, lines: 0, peak: 0}
      let s = startHydra(seed), i = 0
      while (s.outcome === 'active') {
        const {moves, previews, lines} = planTurn(s, p)
        totals.plans++
        totals.previews += previews
        totals.lines += lines
        totals.peak = Math.max(totals.peak, previews)
        assert.ok(moves.length <= s.heroes.hand.length + 2)
        assert.deepEqual(row.record.moves.slice(i, i + moves.length), moves)
        for (const move of moves) {
          if (move[0] === 'end') {
            assert.deepEqual([...legalMoves(observe(s))], [])
            assert.equal(move, moves.at(-1))
          }
          s = stepHydra(s, move).state
          i++
        }
      }
      assert.equal(i, row.record.moves.length)
      assert.deepEqual(row.search, totals)
      assert.deepEqual(replayHydra(row.record).final, s)
    }
    const limited = runFight(47, p, {maxActions: 1})
    assert.equal(limited.outcome, 'incomplete')
    assert.equal(limited.record.moves.length, 1)
    assert.equal(replayHydra(limited.record).final.outcome, 'active')
  }
})
