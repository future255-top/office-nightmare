import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as meeting from '../b4/meeting.mjs'
import {meetingChallenges} from './meeting-challenges.mjs'
import {resolveLoadoutMeetingTurn, resolveLoadoutCorrectionTurn, restoreLoadoutBattle} from './effects.mjs'
import {battle, hit, shield, json, prepare, earned, settle, checkCampaign, playRounds} from './challenge-fixtures.mjs'

const story = prepare('meeting')
const ids = ['meeting-vote', 'meeting-present', 'meeting-objection']
const [vote, attendance, debate] = ids
const clear = setup => playRounds(setup, meeting, [
  'Avad', 'wga', 'Aga', 'Avd', 'Avap', 'wga', 'aud', 'wga', 'Avad', 'aud', 'apd'
].map(keys => [...keys]))

const all = [0, 1, 2]
const yes = {spoke: [0, 1], shields: [14]}
const present = {spoke: all, shields: [6, 6, 6]}
const burn = {boss: 1, fire: [4]}
function probe(rounds, options, setup = story) {
  const run = battle(setup, meeting, options)
  for (const {spoke = [], shields = [], boss, fire = [], reflect = false} of rounds) {
    const b = run.current
    for (const i of spoke) b.opening = meeting.speak(b.opening, i, spoke)
    b.heroes.team.forEach((h, i) => { h.shield = shields[i] ?? 0 })
    b.heroes.fire = fire
    b.heroes.round.reflect = reflect
    if (boss !== undefined) b.heroes.boss = boss
    run.impact()
  }
  return run.steps
}
const goals = rounds => settle(story, probe(rounds)).completed

test('B6.2g · both agendas in one first win, all three claims and a partial revisit', () => {
  assert.deepEqual(meetingChallenges.map(g => g.id), ids)
  const steps = clear(story)
  assert.deepEqual(steps.map(b => b.heroes.boss), [137, 128, 119, 112, 97, 88, 63, 54, 39, 14, 0])
  assert.deepEqual(steps.slice(0, 6).map(b => b.result.strike.swapped), [false, false, false, true, true, true])
  assert.ok(steps.slice(0, 6).every(b => b.result.loss.every(n => n === 0)))
  checkCampaign(story, clear, ids, probe([yes, burn]))
})

test('B6.2g · vote needs two different speakers even when one survivor can reach quorum', () => {
  assert.deepEqual(goals([{...yes, spoke: [0, 0]}, burn]), [])
  assert.deepEqual(goals([{...yes, shields: [13]}, burn]), [])
  assert.deepEqual(goals([yes, burn]), [vote])
  const steps = probe([{}, {}, {spoke: [2], shields: [0, 0, 12]}, {spoke: [2], shields: [0, 0, 16]}, burn],
    {hp: {aegis: 12, chronos: 11, ember: 10}})
  assert.equal(steps[3].result.strike.needed, 0)
  assert.deepEqual(settle(story, steps).completed, [])
})

test('B6.2g · attendance checks three reliefs and three full blocks, including the phase boundary', () => {
  for (const boss of [77, 76]) {
    const n = boss === 77 ? 6 : 8
    const start = {...yes, boss}
    for (const delta of [-1, 0, 1]) {
      const covered = {...present, shields: [n, n, n + delta]}
      assert.deepEqual(goals([start, covered, burn]), delta < 0 ? [vote] : [vote, attendance])
    }
    assert.deepEqual(goals([start, {spoke: [1, 2], shields: [20, 20, 20]}, burn]), [vote])
  }
})

test('B6.2g · a missed debate adds three even across a swap, a block resets it', () => {
  const start = [yes, present, {}, {}]
  for (const n of [18, 19]) {
    const steps = probe([...start, {shields: [n, n, n]}, present, burn])
    assert.equal(steps[4].result.strike.force, 19)
    assert.equal(steps[4].result.after.discussionBonus, n === 19 ? 0 : 6)
    assert.deepEqual(settle(story, steps).completed, n === 19 ? ids : [vote, attendance])
  }
  assert.deepEqual(goals([yes, present, {shields: [16]}, burn]), [vote, attendance])
})

test('B6.2g · lethal tick cancels the objection, reflection or Hydra can close a genuine block', () => {
  const start = {shields: [14]}
  assert.deepEqual(goals([start, {...burn, shields: [16]}]), [])
  assert.deepEqual(goals([start, {boss: 1, reflect: true, shields: [16]}]), [debate])
  const setup = prepare('meeting', story.ledger, story.challenges, ['hydra'])
  const steps = probe([{...yes, boss: 3}], undefined, setup)
  assert.deepEqual(settle(setup, steps).completed, [vote])
})

test('B6.2g · defeat and simultaneous elimination after a successful vote pay nothing', () => {
  for (const reflect of [false, true]) {
    const steps = probe([yes, {boss: 1, shields: [2, 2, 2], reflect}],
      {hp: {aegis: 1, chronos: 1, ember: 1}})
    const result = settle(story, steps)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.equal(result.fragment, null)
  }
})

test('B6.2g · reject impossible quorum, changed agenda, fabricated relief and missing shield', () => {
  for (const [i, patch] of [[0, {needed: 3}], [1, {swapped: true}], [1, {force: 10}],
    [2, {missingShield: 0}], [2, {bonus: 3}]]) {
    const steps = probe([yes, present, {}, burn])
    Object.assign(steps[i].result.strike, patch)
    assert.throws(() => settle(story, steps), RangeError)
  }
})

const plan = (meetingRule, selected = ['meeting']) => ({...earned('meeting', ids, selected), meetingRule})
const deal = {hand: ['v', 'd', 'g', 'u', 'a'], pile: ['p']}
const request = setup => ({campaignId: 'A', battleId: setup.battleId, turn: 1, key: 'p', confirmed: true})
function play(setup, keys, options = {}) {
  const run = battle(setup, meeting, {hand: ['v', 'd', 'w', 'a', 'p'], ...options})
  for (const key of keys) {
    const b = run.current
    const slot = {a: 1, v: 0, w: 2}[key]
    b.opening = meeting.speak(b.opening, slot, [0, 1, 2])
    if (key === 'a') run.cast(key, hit(8))
    if (key === 'v') run.cast(key, shield('aegis', 8))
    if (key === 'w') { run.cast(key); run.current.opening.weak = true }
  }
  return run.current
}
const carry = (setup, b, patch = {}) => resolveLoadoutMeetingTurn(setup, b, meeting,
  b.opening, {...request(setup), ...patch}, {}, deal)

test('B6.2g · chosen carry uses the previous round once, only on the surviving owner', () => {
  for (const [rule, keys, gain] of [[undefined, 'avw', 0], ['voice', 'av', 2], ['voice', 'avw', 0],
    ['team', 'avw', 2], ['team', 'aw', 0], ['block', 'av', 0]]) {
    const setup = plan(rule)
    const b = play(setup, keys)
    const before = json(b)
    assert.equal(carry(setup, b, {confirmed: false}).step, null)
    const {reason, step} = carry(setup, b)
    assert.equal(reason, 'carried')
    assert.deepEqual(json(b), before)
    assert.deepEqual(step.heroes.hand, ['p', 'v', 'd', 'g', 'u'])
    assert.deepEqual(step.heroes.pile, ['a'])
    assert.deepEqual(step.opening.sh, [0, 0, gain])
    assert.equal(step.heroes.team[2].shield, gain)
    assert.equal(step.activations[0].shield ?? 0, gain)
    const restored = restoreLoadoutBattle(setup, json(step))
    assert.equal(carry(setup, restored, {turn: 2}).reason, 'already-used')
  }
  const setup = plan('voice')
  const b = play(setup, 'av', {hp: {aegis: 3, chronos: 3, ember: 4}})
  const fallen = resolveLoadoutMeetingTurn(setup, b, meeting, b.opening, request(setup), {}, {hand: deal.hand})
  assert.equal(fallen.reason, 'owner-fell')
  assert.deepEqual(fallen.step.activations, [])
  assert.equal(fallen.step.state.fragments[0].triggeredAt, null)
  assert.equal(carry(setup, play(setup, '', {boss: 1, fire: [4]})).reason, 'finished')
})

test('B6.2g · Corporate can complete the block, Dashboard boosts only the first new shield', () => {
  const ledger = {campaignId: 'A', owned: [...plan().ledger.owned, 'auditor', 'hallucination', 'corporate']}
  const setup = {...prepare('meeting', ledger, plan().challenges, ['corporate', 'meeting', 'dashboard']),
    meetingRule: 'block'}
  const b = play(setup, '')
  b.heroes.team[0].shield = 10
  b.heroes.team[1].shield = 4
  const choice = {...request(setup), from: 'chronos', to: 'aegis', amount: 4}
  const {step, carry: reason} = resolveLoadoutCorrectionTurn(setup, b, meeting, b.opening, choice, {}, deal)
  assert.equal(reason, 'carried')
  assert.equal(step.result.fullBlocks, 1)
  assert.deepEqual(step.activations.map(e => e.id), ['corporate', 'meeting', 'dashboard'])
  assert.deepEqual(step.opening.sh, [4, 0, 2])
  assert.deepEqual(restoreLoadoutBattle(setup, json(step)), step)
})

test('B6.2g · unclaimed, unequipped or swapped carry options are rejected', () => {
  const b = play(plan('voice'), 'av')
  assert.throws(() => restoreLoadoutBattle(plan('block'), b), RangeError)
  assert.throws(() => play({...earned('meeting', [vote]), meetingRule: 'team'}, ''), RangeError)
  assert.throws(() => play(plan('team', []), ''), RangeError)
})
