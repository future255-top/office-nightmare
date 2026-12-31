import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as inbox from '../b4/inbox.mjs'
import {cards} from '../b2-cards.mjs'
import {inboxChallenges} from './inbox-challenges.mjs'
import {beginLoadoutBattle, exchangeLoadoutCard, restoreLoadoutBattle} from './effects.mjs'
import {battle, party, hit, shield, json, prepare, earned, settle, checkCampaign} from './challenge-fixtures.mjs'

const story = prepare('inbox')
const ids = ['inbox-clean', 'inbox-attachments', 'inbox-incident']
const [clean, attachments, incident] = ids
const deal = keys => keys.map(id => ({id, owner: party.indexOf(cards.find(c => c.key === id).heroId)}))
const attack = ['a', 'u', 'd', 'h', 'p']
const clear = setup => {
  const run = battle(setup, inbox, {hand: attack})
  const {cast} = run
  let opening = attack, discard = []
  function impact(next, drop = [], effects = {}) {
    run.current.opening.openingHand = deal(opening)
    run.impact({...effects, discard}, {hand: next.filter(key => !drop.includes(key))})
    opening = next
    discard = drop
  }
  function trio() {
    cast('a', hit(8))
    cast('u', hit(10))
    cast('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  const cover = () => cast('g', ...party.map(id => shield(id, 5)))
  const weaken = () => { cast('w'); run.current.opening.weak = true }
  trio()
  impact(['r', 'w', 'g', 'p', 'a'], ['r'])
  weaken()
  cover()
  cast('p', hit(3))
  impact(['v', 'd', 'g', 'w', 'a'], ['d'], {perBlock: 4})
  weaken()
  cover()
  cast('v', shield('aegis', 8))
  impact(attack)
  trio()
  impact(['w', 'p', 'a', 'u', 'v'])
  weaken()
  cast('p', hit(3))
  cast('!0')
  impact(['a', 'u', 'd', 'g', 'v'], [], {perBlock: 4})
  cast('a', hit(8))
  cast('u', hit(10))
  cast('v', shield('aegis', 8))
  impact(attack)
  trio()
  impact(attack)
  trio()
  return run.steps
}

const guard = [30, 30, 30]
const safe = {shields: guard}
const burn = {boss: 1, fire: [4]}
function probe(rounds, options) {
  const run = battle(story, inbox, options)
  for (const {shields = guard, boss, fire = [], reflect = false, ...effects} of rounds) {
    const {heroes, opening} = run.current
    opening.openingHand = deal(['d', 'v', 'g', 'a', 'w'])
    if (boss !== undefined) heroes.boss = boss
    heroes.fire = fire
    heroes.round.reflect = reflect
    heroes.team.forEach((h, i) => { h.shield = shields[i] })
    run.impact(effects)
  }
  return run.steps
}
const goals = rounds => settle(story, probe(rounds)).completed

test('B6.2c · eight-turn first clear, both spam choices and direct finish', () => {
  assert.deepEqual(inboxChallenges.map(g => g.id), ids)
  const steps = clear(story)
  assert.deepEqual(steps.map(b => b.heroes.boss), [122, 107, 107, 82, 59, 41, 19, 0])
  assert.deepEqual(steps[1].result.strike.hand.discarded, ['r'])
  assert.deepEqual(steps[2].result.strike.hand.discarded, ['d'])
  assert.equal(steps[4].result.strike.hand.remainingSpam, 1)
  checkCampaign(story, clear, ids, probe([safe, {discard: ['a']}, burn]))
})

test('B6.2c · use the wave sent before a phase change, no credit for a partial purge', () => {
  for (const start of [72, 73]) for (const count of [0, 1, 2]) {
    const n = start === 72 ? 2 : 1
    const rounds = [safe, {discard: ['a']}, {boss: start}, {boss: 70}, {discard: ['d', 'v'].slice(0, count)}, burn]
    if (count > n) assert.throws(() => probe(rounds), RangeError)
    else {
      const steps = probe(rounds)
      assert.equal(steps[4].result.strike.hand.remainingSpam, n - count)
      assert.deepEqual(settle(story, steps).completed, count ? [clean] : [clean, attachments])
    }
  }
  assert.deepEqual(goals([safe, {shields: [10, 10, 9]}, {boss: 72}, safe, {discard: ['d']}, burn]), [])
})

test('B6.2c · protect every recipient with all attachments, one missing shield point fails', () => {
  for (let mask = 0; mask < 8; mask++) {
    const shields = party.map((_, i) => mask & (1 << i) ? 10 : 9)
    assert.deepEqual(goals([safe, {shields}, burn]), mask === 7 ? [attachments] : [])
  }
  assert.deepEqual(goals([safe, burn]), [])
  assert.deepEqual(goals([safe, {boss: 8, reflect: true}]), [attachments])
})

test('B6.2c · discard a marked card and protect the mark, redirect and unassisted blocks excluded', () => {
  const first = [safe, {shields: [0, 0, 0]}]
  assert.deepEqual(goals([...first, {discard: ['d'], shields: [15, 0, 0]}, burn]), [incident])
  for (const urgent of [{}, {discard: ['d'], redirect: 1}, {discard: ['v'], shields: [14, 0, 0]}, burn]) {
    assert.deepEqual(goals([...first, urgent, ...(urgent === burn ? [] : [burn])]), [])
  }
  assert.throws(() => probe([...first, {discard: ['a']}]), RangeError)
})

test('B6.2c · simultaneous elimination or defeat cancels earned purge', () => {
  for (const reflect of [true, false]) {
    const trace = probe([safe, {discard: ['a'], boss: 1, shields: [2, 2, 2], reflect}],
      {hp: {aegis: 1, chronos: 1, ember: 1}})
    const result = settle(story, trace)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.equal(result.fragment, null)
  }
})

test('B6.2c · inconsistent wave, discarded IDs, target or blocks rejected', () => {
  for (const mutate of [s => { s[0].result.after.spam = 2 }, s => { s[1].result.strike.hand.remainingSpam = 1 },
    s => { s[1].result.strike.hand.discarded.push('r') }, s => { s[1].result.fullBlocks-- },
    s => { s[2].result.strike.hand.eligible = [] }, s => { s[2].result.strike.hand.mark = 9 }]) {
    const steps = clear(story)
    mutate(steps)
    assert.throws(() => settle(story, steps), RangeError)
  }
})

const plan = earned('inbox', ids)
const request = {campaignId: 'A', battleId: plan.battleId, confirmed: true}
test('B6.2c · each filter takes the first matching printed price and keeps skipped cards in order', () => {
  for (const [route, key, pile, incoming] of [['cheaper', 'u', ['g', 'a', 'd'], 'a'],
    ['dearer', 'a', ['d', 'g', 'u'], 'g'], ['equal', 'a', ['u', 'g', 'd'], 'd']]) {
    const b = beginLoadoutBattle(plan, party, {hand: [key, 'v'], pile})
    const saved = json(b)
    const pick = {...request, route, key}
    assert.deepEqual(exchangeLoadoutCard(plan, b, {...pick, confirmed: false}), {reason: 'preview', step: null})
    const {step} = exchangeLoadoutCard(plan, b, pick)
    assert.deepEqual(step.heroes.hand, [incoming, 'v'])
    assert.deepEqual(step.heroes.pile, [...pile.filter(k => k !== incoming), key])
    assert.equal(step.heroes.energy, 4)
    assert.deepEqual(step.heroes.round, b.heroes.round)
    assert.deepEqual(b, saved)
    assert.equal(exchangeLoadoutCard(plan, restoreLoadoutBattle(plan, json(step)), pick).reason, 'already-used')
  }
})

test('B6.2c · locked route, no match and forged options cannot spend or grant an exchange', () => {
  const setup = earned('inbox', [clean])
  const b = beginLoadoutBattle(setup, party, {hand: ['a'], pile: ['u']})
  const pick = {...request, key: 'a'}
  assert.equal(exchangeLoadoutCard(setup, b, {...pick, route: 'dearer'}).reason, 'locked-route')
  assert.equal(exchangeLoadoutCard(setup, b, {...pick, route: 'cheaper'}).reason, 'no-match')
  assert.equal(exchangeLoadoutCard(setup, b, pick).reason, 'exchanged')
  assert.throws(() => restoreLoadoutBattle(plan, b), RangeError)
})
