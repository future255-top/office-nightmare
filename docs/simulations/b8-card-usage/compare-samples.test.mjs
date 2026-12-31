import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {players, runFight} from '../b8/run.mjs'
import {replayHydra} from '../b7-hydra.mjs'
import {checkD3, compareSamples, selectContrasts} from './compare-samples.mjs'

const ids = players.map(p => p.id)
const contrasts = [
  {id: 'aegis-zaloha', key: 'g', high: 'defender', low: 'expert'},
  {id: 'chrono-posun', key: 'r', high: 'experienced', low: 'average'}
]

test('rank exact rate differences, break ties by B8 order and card ID, skip undefined rates', () => {
  const count = (playedTurns, opportunityTurns) => ({playedTurns, opportunityTurns})
  const strategies = {}
  for (const id of ids.toReversed()) {
    const top = ['beginner', 'attacker'].includes(id)
    strategies[id] = {cards: {
      'chrono-posun': count(top ? 6 : 5, 10),
      'aegis-zaloha': count(top ? 2 : 1, 10),
      'chrono-rez': count(top ? 1 : 0, top ? 1 : 0),
      'ember-formula': count(0, 0)
    }}
  }
  assert.deepEqual(selectContrasts({strategies}), contrasts.map(c =>
    ({...c, high: 'beginner', low: 'defender'})))
  for (const id of ids) strategies[id] = strategies.beginner
  assert.deepEqual(selectContrasts({strategies}), [])
})

test('D3 checks each strategy and distinguishes outcomes even with identical fight counts', () => {
  const results = {win: 7, loss: 2, draw: 1}
  const strategies = Object.fromEntries(ids.map(id => [id, {version: 'test', fights: 10, outcomes: results}]))
  const usage = {deals: 10, fights: 60, rules: 'test', rescue: 'elixir', strategies}
  const d3 = {...usage, strategies: Object.fromEntries(ids.map(id =>
    [id, {version: 'test', completed: 10, outcomes: {...results, incomplete: 0}}]))}
  checkD3(usage, d3)
  assert.throws(() => checkD3({...usage, fights: 59}, d3), /sample mismatch/)
  assert.throws(() => checkD3(usage, {...d3, deals: 11}), /sample mismatch/)
  for (const change of [
    r => r.completed--, r => r.version = 'other', r => r.outcomes.incomplete++,
    r => Object.assign(r.outcomes, {loss: 1, draw: 2})
  ]) {
    const bad = structuredClone(d3)
    change(bad.strategies.expert)
    assert.throws(() => checkD3(usage, bad), /outcome mismatch for expert/)
  }
})

test('require two separate measurement directories', () => {
  assert.throws(() => compareSamples('/same', '/same'), /separate/)
  assert.throws(() => compareSamples('/one'), /separate/)
})

function verifyOpening(example, contrast, seed) {
  const {key, high, low} = contrast
  assert.deepEqual([example.seed, example.turn, example.decision, example.energy], [seed, 1, 1, 4])
  assert.ok(example.hand.includes(key))
  for (const id of [high, low]) {
    const {record} = runFight(seed, players.find(p => p.id === id))
    const {initial} = replayHydra(record)
    assert.deepEqual(initial.heroes.hand, example.hand)
    assert.equal(initial.heroes.energy, example.energy)
    assert.deepEqual(record.moves[0], example.choices[id])
    const keys = record.moves.map(m => m[0])
    assert.equal(keys.slice(0, keys.indexOf('end')).includes(key), id === high)
  }
  assert.equal(example.choices[high][0], key)
}

test('disjoint samples agree with D3, including reproducible opening choices and resumed results', t => {
  const dirs = ['reference', 'independent'].map(name => {
    const path = mkdtempSync(join(tmpdir(), 'b8-u3-' + name + '-'))
    t.after(() => rmSync(path, {recursive: true, force: true}))
    return path
  })
  const result = compareSamples(...dirs)
  assert.deepEqual(result.contrasts, contrasts)
  const {reference, independent} = result
  assert.ok(reference.plan.last < independent.plan.first)
  for (const [sample, first, last, decisions, cardUses, ults, ends, wins, alternatives, seeds] of [
    [reference, 1, 100, 13301, 9858, 500, 2943, 522, 506, [14, 20]],
    [independent, 10001, 10200, 26855, 19900, 1000, 5955, 1055, 1028, [10001, 10039]]
  ]) {
    const {plan, usage, examples, finishers} = sample
    const n = last - first + 1
    assert.deepEqual([plan.first, plan.last, usage.deals, usage.fights], [first, last, n, 6 * n])
    assert.equal(sample.d3Verified, true)
    assert.deepEqual([usage.decisions, usage.cardUses, usage.ultimateUses, usage.ends],
      [decisions, cardUses, ults, ends])
    for (const id of ids) assert.deepEqual(usage.strategies[id].outcomes, {win: n, loss: 0, draw: 0})
    for (const [i, contrast] of contrasts.entries()) verifyOpening(examples[contrast.id], contrast, seeds[i])
    assert.equal(ids.reduce((s, id) => s + finishers[id].cardWins, 0), wins)
    assert.equal(ids.reduce((s, id) => s + finishers[id].withAlternative, 0), alternatives)
  }
  assert.deepEqual(compareSamples(...dirs), result)
})
