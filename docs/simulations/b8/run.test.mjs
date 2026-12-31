import test from 'node:test'
import assert from 'node:assert/strict'
import {loadModels} from '../b4-turns.mjs'
import {rules, replayHydra, stepHydra} from '../b7-hydra.mjs'
import {checkHydra} from '../b7-hydra-check.mjs'
import {attacker, beginner, legalMoves} from './strategies.mjs'
import {summarize} from './compare.mjs'
import {counts, experiment, observe, players, runFight, runPairs} from './run.mjs'

const [v21] = await loadModels()
const reload = value => JSON.parse(JSON.stringify(value))
const {checks, batch} = experiment()

test('six control pairs and 100 independent batch pairs, without adding the controls to totals', () => {
  assert.deepEqual(checks.map(p => p.seed), [1,7,47,104,1027,1028])
  assert.deepEqual(batch.map(p => p.seed), Array.from({length: 100}, (_,i) => i + 1))
  for (const pairs of [checks, batch]) {
    const totals = counts(pairs)
    assert.equal(players.length, 6)
    for (const {id} of players) {
      assert.deepEqual(totals[id], {win: pairs.length, loss: 0, draw: 0, incomplete: 0})
    }
    for (const pair of pairs) {
      const rows = players.map(p => pair[p.id])
      for (const row of rows) assert.deepEqual(row.hand, pair.beginner.hand)
      assert.equal(new Set(rows.map(r => r.hand)).size, players.length)
      assert.equal(new Set(rows.map(r => r.record.moves)).size, players.length)
    }
  }
  assert.notEqual(checks[2].attacker.record, batch[46].attacker.record)
  assert.deepEqual(checks[2], batch[46])
  const firstKey = row => row.record.moves[0][0]
  assert.equal(batch.filter(p => firstKey(p.attacker) !== firstKey(p.beginner)).length, 82)
  assert.equal(batch.filter(p => firstKey(p.defender) !== firstKey(p.average)).length, 93)
  assert.equal(batch.filter(p => firstKey(p.experienced) !== firstKey(p.expert)).length, 14)
})

test('all 636 JSON records reproduce the full fight and agree with independent v21 checks', () => {
  let n = 0
  for (const paired of [...checks, ...batch]) {
    for (const player of players) {
      const row = reload(paired[player.id])
      const {record} = row
      assert.deepEqual([row.strategy, row.version, record.rules, record.seed, record.rescue],
        [player.id, player.version, rules, paired.seed, 'elixir'])
      assert.ok(record.moves.every(m => m.length === 2 && Number.isInteger(m[1])))
      const replay = replayHydra(record, v21)
      const final = checkHydra(record, v21, replay)
      assert.deepEqual(row.hand, replay.initial.heroes.hand)
      assert.deepEqual([row.outcome, row.turns, row.life, row.boss],
        [final.outcome, final.heroes.turn, final.heroes.team.map(h => h.hp), final.heroes.boss])
      assert.deepEqual(final, replayHydra(record).final)
      n++
    }
  }
  assert.equal(n, 636)
})

test('the public preview chooses the same move as immediate scoring on the full B7 position', () => {
  for (const pair of checks) {
    for (const player of [beginner, attacker]) {
      const {record} = pair[player.id]
      const {initial, steps} = replayHydra(record)
      let state = initial
      for (const [i, move] of record.moves.entries()) {
        const legal = [...legalMoves(observe(state))]
        let expected = legal[0] ?? ['end',0]
        if (player === attacker && legal.length) {
          const hp = legal.map(m => stepHydra(state, m).state.heroes.boss)
          expected = legal[hp.indexOf(Math.min(...hp))]
        }
        assert.deepEqual(move, expected)
        state = steps[i].state
      }
    }
  }
})

test('order of players, reversed seed order and batch partitions cannot change a record', () => {
  const seeds = batch.map(p => p.seed)
  const reverse = runPairs(seeds.toReversed(), players.toReversed()).reverse()
  assert.deepEqual(reverse, batch)
  const split = [seeds.slice(0,1),seeds.slice(1,37),seeds.slice(37)].flatMap(chunk => runPairs(chunk))
  assert.deepEqual(split, batch)
})

test('47 finishes earlier for the attacker, with lower team HP before any recovery', () => {
  const {beginner: a, attacker: b} = checks[2]
  assert.deepEqual([a.record.moves[0], a.turns, a.life], [['w',0], 8, [28,21,17]])
  assert.deepEqual([b.record.moves[0], b.turns, b.life], [['u',0], 6, [17,16,12]])
})

test('failures keep the seed, valid prefix and failing action, never a false loss', () => {
  const invalid = runFight(47, {...beginner, choose: view => view.hand.includes('w') ? ['w',0] : ['w',2]})
  assert.equal(invalid.record.seed, 47)
  assert.deepEqual(invalid.record.moves, [['w',0]])
  assert.deepEqual([invalid.outcome, invalid.error.stage, invalid.error.turn, invalid.error.action, invalid.error.move],
    ['incomplete','step',1,2,['w',2]])
  assert.equal(replayHydra(invalid.record).final.outcome, 'active')
  for (const limits of [{maxTurns: 1}, {maxActions: 1}]) {
    const timed = runFight(47, attacker, limits)
    assert.equal(timed.error.stage, 'limit')
    assert.equal(timed.outcome, 'incomplete')
    assert.equal(timed.error.action, timed.record.moves.length + 1)
    assert.equal(replayHydra(timed.record).final.outcome, 'active')
  }
  const loss = runFight(1, {id: 'pass', version: 'test', choose: () => ['end',0]})
  assert.deepEqual([loss.outcome, loss.turns, loss.life], ['loss',10,[0,0,0]])
  const outcomes = [checks[0].beginner, loss, {outcome: 'draw'}, invalid]
  const totals = counts(outcomes.map(row => ({beginner: row, attacker: row})), [beginner, attacker])
  for (const v of Object.values(totals)) assert.deepEqual(v, {win: 1, loss: 1, draw: 1, incomplete: 1})
})

test('B8.2a covers 15 distinct matchups on the batch alone, before recovery', () => {
  const {strategies, pairs, shorterHp} = summarize(reload(batch))
  const results = Object.values(strategies)
  assert.deepEqual(results.map(r => [r.meanTurns, r.medianTurns, r.meanTeamHp]),
    [[7.66, 8, 61.29], [5.34, 5, 63.24], [6.77, 6, 89.07],
     [5.81, 5, 72.7], [4.67, 5, 85.6], [4.4, 4, 84.32]])
  for (const [id, r] of Object.entries(strategies)) {
    assert.equal(r.allAlive, 100)
    assert.deepEqual(r.alive, {aegis: 100, chronos: 100, ember: 100})
    for (const [t, n] of Object.entries(r.histogram)) {
      assert.equal(n, batch.filter(pair => pair[id].turns === Number(t)).length)
    }
    assert.equal(Object.values(r.histogram).reduce((a, b) => a + b), 100)
  }
  assert.equal(pairs.length, 15)
  assert.equal(new Set(pairs.map(p => [p.left, p.right].sort().join('/'))).size, 15)
  const sum = xs => xs.reduce((a, b) => a + b, 0)
  for (const p of pairs) {
    assert.notEqual(p.left, p.right)
    assert.deepEqual([p.bothWon, p.excluded, p.survivors], [100, 0, [0, 100, 0]])
    assert.deepEqual(p.joint.map(sum), p.turns)
    assert.deepEqual([0, 1, 2].map(i => sum(p.joint.map(row => row[i]))), p.teamHp)
    assert.equal(sum(p.shorterHp) + p.turns[1], 100)
  }
  assert.deepEqual(shorterHp, [371, 29, 785])
  const p = pairs.find(p => p.left === 'experienced' && p.right === 'expert')
  assert.deepEqual(p.joint, [[13, 1, 16], [17, 45, 6], [1, 0, 1]])
  assert.deepEqual([p.meanTurnDelta, p.meanHpDelta], [-0.27, -1.28])
})
