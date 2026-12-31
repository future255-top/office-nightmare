import test from 'node:test'
import assert from 'node:assert/strict'
import {players, runFight} from '../b8/run.mjs'
import {analyzeUsage} from './usage.mjs'

const expert = players.find(p => p.id === 'expert')
const {record} = runFight(47, expert)
const report = analyzeUsage(record, {details: true})
const ultimateMoves = step => step.options.filter(([key]) => key.startsWith('!'))
const total = (table, field) => Object.values(table).reduce((n, row) => n + row[field], 0)

// Use B8 to finish synthetic prefixes with real enemy turns, even after a fall.
function passAfter(seed, moves) {
  let index = 0
  const run = runFight(seed, {id: 'fixture', version: 'test', choose: () => moves[index++] ?? ['end', 0]})
  assert.notEqual(run.outcome, 'incomplete', JSON.stringify(run.error))
  return run.record
}

test('expert 47 counts only the 22 committed actions, with no end after lethal damage', () => {
  const {outcome, turns, life, boss, decisions, cardUses, ultimateUses, ends, trace} = report
  assert.deepEqual([outcome, turns, life, boss], ['win', 6, [33, 21, 17], 0])
  assert.deepEqual([decisions, cardUses, ultimateUses], [22, 16, 1])
  assert.deepEqual(ends, {total: 5, noEnergy: 5, withEnergyAndMove: 0, withEnergyNoMove: 0})
  assert.deepEqual(trace.map(step => step.move), record.moves)
  assert.deepEqual([trace.at(-1).turn, trace.at(-1).move], [6, ['u', 0]])
  assert.equal(total(report.cards, 'uses'), cardUses)
  assert.equal(total(report.ultimates, 'uses'), ultimateUses)
  assert.equal(cardUses + ultimateUses + ends.total, decisions)
})

test('all nine B2 IDs are counted by turn, including unplayed cards in the final hand', () => {
  const observed = Object.fromEntries(Object.entries(report.cards).map(([id, c]) =>
    [id, [c.handTurns, c.opportunityTurns, c.playedTurns, c.uses]]))
  assert.deepEqual(observed, {
    'chrono-rez': [3, 3, 3, 3], 'chrono-posun': [3, 3, 1, 1], 'chrono-prepocet': [4, 4, 3, 3],
    'aegis-validacia': [3, 3, 2, 2], 'aegis-duplicity': [3, 3, 0, 0], 'aegis-zaloha': [3, 3, 1, 1],
    'ember-formula': [4, 4, 2, 2], 'ember-pretazenie': [3, 3, 2, 2], 'ember-odchylka': [4, 4, 2, 2]
  })
  assert.ok(report.trace.at(-1).hand.includes('v'))
})

test('three Validácia dát targets contribute one opportunity in turn two', () => {
  const options = report.trace.filter(s => s.turn === 2).flatMap(s => s.options)
  assert.deepEqual(options.filter(([key]) => key === 'v'), [['v', 0], ['v', 1], ['v', 2]])
  const turns = report.trace.filter(s => s.options.some(([key]) => key === 'v')).map(s => s.turn)
  assert.deepEqual(turns, [2, 4, 6])
  assert.equal(report.cards['aegis-validacia'].opportunityTurns, 3)
  assert.deepEqual(report.validationTargets, {aegis: 2, chronos: 0, ember: 0})
})

test('shared charge opens all three ultimates before decision seven, then closes for the fight', () => {
  const {trace, ultimates} = report
  assert.deepEqual(ultimateMoves(trace[5]), [])
  const choice = trace[6]
  assert.deepEqual([choice.index, choice.turn, choice.energy, choice.charge], [7, 2, 2, 6])
  assert.deepEqual(ultimateMoves(choice), [['!0', 0], ['!1', 0], ['!2', 0]])
  assert.deepEqual(choice.move, ['!2', 0])
  assert.equal(trace[7].charge, 0)
  assert.ok(trace.slice(7).every(step => !ultimateMoves(step).length))
  for (const [id, stats] of Object.entries(ultimates)) {
    assert.deepEqual(stats, {opportunityFights: 1, opportunityTurns: 1, uses: Number(id === 'ember')})
  }
})

test('map the ultimate slot and shield target independently, never use aim as the caster', () => {
  const heroes = ['aegis', 'chronos', 'ember']
  for (const slot of [0, 1, 2]) {
    const target = (slot + 1) % 3
    const moves = [...record.moves.slice(0, 4), ['v', target], ['a', 0], ['!' + slot, 0]]
    const usage = analyzeUsage(passAfter(47, moves))
    assert.equal(usage.ultimates[heroes[slot]].uses, 1)
    assert.equal(usage.validationTargets[heroes[target]], 1)
    assert.equal(usage.ultimateUses, 1)
    assert.equal(usage.cards['aegis-validacia'].uses, 1)
  }
})

test('Požičaný čas raises energy 4 to 5 and repeated offers count only once per turn', () => {
  const fifth = report.trace.filter(s => s.turn === 5)
  assert.deepEqual([fifth[0].move, fifth[0].energy, fifth[1].energy], [['r', 0], 4, 5])
  assert.equal(fifth.filter(s => s.options.some(([key]) => key === 'p')).length, 4)
  assert.deepEqual(fifth.at(-1).hand, ['p'])
  assert.deepEqual(fifth.at(-1).options, [])
  assert.equal(report.cards['ember-odchylka'].opportunityTurns, 4)
})

test('a card can become unaffordable and playable again within a single turn', () => {
  const usage = analyzeUsage(passAfter(2, [...'gwrh'].map(k => [k, 0])), {details: true})
  const first = usage.trace.filter(s => s.turn === 1)
  const offersHeat = s => s.options.some(([key]) => key === 'h')
  assert.deepEqual(first.map(s => s.energy), [4, 2, 1, 2, 0])
  assert.deepEqual(first.map(offersHeat), [true, true, false, true, false])
  assert.ok(first[2].hand.includes('h'))
  assert.deepEqual(first[3].move, ['h', 0])
  const turns = new Set(usage.trace.filter(offersHeat).map(s => s.turn))
  const heat = usage.cards['ember-pretazenie']
  assert.equal(heat.opportunityTurns, turns.size)
  assert.equal(heat.playedTurns, 1)
  assert.equal(heat.uses, 1)
})

test('energy left on end distinguishes an unaffordable card from a playable move', () => {
  const usage = analyzeUsage(passAfter(2, [...'grwa'].map(k => [k, 0])), {details: true})
  const firstEnd = usage.trace[4]
  assert.deepEqual([firstEnd.move, firstEnd.energy, firstEnd.hand], [['end', 0], 1, ['h']])
  assert.deepEqual(firstEnd.options, [])
  assert.ok(usage.trace[3].options.some(([key]) => key === 'h'))
  assert.deepEqual(usage.ends, {total: 11, noEnergy: 0, withEnergyAndMove: 10, withEnergyNoMove: 1})
  assert.equal(usage.outcome, 'loss')
  assert.equal(usage.decisions, 15)
  assert.equal(total(usage.ultimates, 'opportunityFights'), 0)
})

test('full charge needs enough energy, and a fallen ally loses future opportunities', () => {
  const moves = [...record.moves.slice(0, 4), ['v', 2], ['u', 0]]
  const {trace, ultimates} = analyzeUsage(passAfter(47, moves), {details: true})
  assert.deepEqual([trace[6].charge, trace[6].energy, ultimateMoves(trace[6])], [6, 1, []])
  assert.equal(ultimateMoves(trace[7]).length, 3)
  assert.deepEqual(ultimateMoves(trace.at(-1)), [['!0', 0]])
  assert.deepEqual(ultimates, {
    aegis: {opportunityFights: 1, opportunityTurns: 9, uses: 0},
    chronos: {opportunityFights: 1, opportunityTurns: 8, uses: 0},
    ember: {opportunityFights: 1, opportunityTurns: 6, uses: 0}
  })
})

test('reject incomplete replays, illegal actions, bad versions and moves after victory', () => {
  assert.throws(() => analyzeUsage({...record, moves: []}), /Incomplete Hydra replay on seed 47/)
  assert.throws(() => analyzeUsage({...record, moves: record.moves.slice(0, -1)}), /Incomplete/)
  assert.throws(() => analyzeUsage({...record, rules: 'wrong'}), /verzia/)
  assert.throws(() => analyzeUsage({...record, moves: [['!0', 0]]}), /akcia 1/)
  assert.throws(() => analyzeUsage({...record, moves: [...record.moves, ['end', 0]]}), /akcia 23/)
})

test('frozen inputs remain unchanged and returned metrics and traces are independent', () => {
  const input = structuredClone(record)
  for (const move of input.moves) Object.freeze(move)
  Object.freeze(input.moves)
  Object.freeze(input)
  const copy = analyzeUsage(input, {details: true})
  assert.deepEqual(copy, report)
  copy.trace[0].move[0] = 'end'
  copy.trace[0].hand.pop()
  copy.cards['chrono-rez'].uses++
  assert.deepEqual(input, record)
  assert.deepEqual(analyzeUsage(input, {details: true}), report)
  const {trace, ...summary} = report
  assert.deepEqual(analyzeUsage(input), summary)
})
