import {test} from 'node:test'
import assert from 'node:assert/strict'
import {byName} from '../b1-heroes.mjs'
import {byId as cards} from '../b2-cards.mjs'
import {trios} from '../b3-parties.mjs'
import * as campaign from '../../../v2/campaign/path.mjs'
import {action, context, outcome} from '../../../v2/live/combat.mjs'
import {hydraSteps, keeperSteps} from '../../../v2/live/replay.mjs'
import {applyBattle, createRewards} from './rewards.mjs'

const modes = ['choice', 'points']
const restore = value => JSON.parse(JSON.stringify(value))
const win = (boss, changes = {}) => ({
  type: 'confirm', campaignNo: 1, boss, seed: 47, outcome: 'win',
  participants: ['aegis', 'chronos', 'ember'], ...changes
})

function unchanged(state, event, reason) {
  const before = structuredClone(state)
  const response = applyBattle(state, event)
  assert.deepEqual(response, {state: before, reason, result: null})
  assert.deepEqual(state, before)
}

// Hand-written expectations from B5.1a. No production classification or
// point function is used to calculate the reference values.
const route = [
  // boss, type, new offers, new points, saved points
  [1, 'ordinary', 1, 2, 2],
  [2, 'ordinary', 1, 2, 4],
  [3, 'kitchen',  0, 0, 4],
  [4, 'ordinary', 1, 2, 6],
  [5, 'ordinary', 1, 2, 8],
  [6, 'kitchen',  0, 0, 8],
  [7, 'ordinary', 1, 2, 10],
  [8, 'ordinary', 1, 2, 12],
  [9, 'kitchen',  0, 0, 12],
  [10, 'finale',  0, 0, 12]
]

test('the same ten wins yield six individual choices or twelve saved points', () => {
  let choice = createRewards(1, 'choice')
  let points = createRewards(1, 'points')
  let count = 0
  for (const [boss, kind, offers, delta, saved] of route) {
    const event = win(boss)
    const a = applyBattle(choice, event)
    const b = applyBattle(points, event)
    assert.equal(a.reason, 'first-win')
    assert.equal(b.reason, 'first-win')
    const basis = boss <= 2 ? 'v21' : 'assumption'
    assert.deepEqual(a.result, {kind, basis, offers, points: 0})
    assert.deepEqual(b.result, {kind, basis: 'proposal', offers: 0, points: delta})
    count += a.result.offers
    choice = restore(a.state)
    points = restore(b.state)
    assert.deepEqual([choice.points, points.points], [0, saved])
    for (const state of [choice, points]) {
      assert.equal(state.wins.length, boss)
      unchanged(state, event, 'repeat-win')
      unchanged(state, win(boss, {seed: 99}), 'repeat-win')
    }
  }
  assert.equal(count, 6)
  assert.equal(points.points, 12)
  for (const state of [choice, points]) {
    const paid = state.wins.filter(w => w.offers || w.points)
    assert.deepEqual(paid.map(w => w.boss), [1, 2, 4, 5, 7, 8])
  }
})

test('replaying any previous boss between wins never interrupts saving or reopens a kitchen', () => {
  for (const mode of modes) {
    let state = createRewards(1, mode)
    for (const [boss, , offers, , saved] of route) {
      const step = applyBattle(state, win(boss))
      assert.equal(step.result.offers, mode === 'choice' ? offers : 0)
      assert.equal(step.state.points, mode === 'points' ? saved : 0)
      state = step.state
      for (let earlier = boss; earlier >= 1; earlier--) {
        const replay = applyBattle(restore(state), win(earlier, {seed: 100 * boss + earlier}))
        assert.deepEqual(replay, {state: step.state, result: null, reason: 'repeat-win'})
        state = replay.state
      }
    }
  }
})

for (const mode of modes) {
  test(mode + ' rejects double confirmation and preserves the first team across a replay and reload', () => {
    const first = applyBattle(createRewards(1, mode), win(1))
    unchanged(first.state, win(1), 'repeat-win')
    const team = ['elixir', 'chronos', 'ember']
    const second = applyBattle(restore(first.state), win(2, {participants: team}))
    assert.equal(second.state.points, mode === 'choice' ? 0 : 4)
    assert.equal(second.result.offers, mode === 'choice' ? 1 : 0)
    const reloaded = restore(second.state)
    unchanged(reloaded, win(2, {seed: 48}), 'repeat-win')
    unchanged(reloaded, win(1, {seed: 49}), 'repeat-win')
    assert.deepEqual(reloaded.wins.map(w => [w.campaignNo, w.boss, w.seed, w.participants]), [
      [1, 1, 47, ['aegis', 'chronos', 'ember']], [1, 2, 47, team]
    ])
  })

  test(mode + ' ignores previews, active turns, losses and draws before and after a win', () => {
    const start = createRewards(1, mode)
    const first = applyBattle(start, win(1))
    for (const state of [start, first.state]) {
      unchanged(state, win(1, {type: 'preview'}), 'preview')
      for (const outcome of ['active', 'loss', 'draw']) unchanged(state, win(1, {outcome}), outcome)
    }
    assert.equal(applyBattle(start, win(1)).reason, 'first-win')
    assert.equal(first.state.wins.length, 1)
  })

  test(mode + ' separates new campaigns even on the same deal and rejects stale events', () => {
    const previous = applyBattle(createRewards(1, mode), win(1)).state
    const fresh = createRewards(2, mode)
    assert.deepEqual([fresh.points, fresh.wins], [0, []])
    unchanged(fresh, win(1), 'campaign-mismatch')
    const event = win(1, {campaignNo: 2})
    unchanged(previous, event, 'campaign-mismatch')
    const next = applyBattle(fresh, event)
    assert.equal(next.reason, 'first-win')
    assert.equal(next.state.wins[0].campaignNo, 2)
    assert.equal(previous.wins[0].campaignNo, 1)
    assert.equal(next.state.points, previous.points)
    unchanged(next.state, event, 'repeat-win')
  })
}

test('repeating a calculation is deterministic and neither inputs nor sibling histories are shared', () => {
  const start = createRewards(1, 'points')
  const event = win(1)
  const a = applyBattle(start, event)
  const b = applyBattle(start, event)
  assert.deepEqual(a, b)
  assert.deepEqual(start, {campaignNo: 1, mode: 'points', points: 0, wins: []})
  assert.deepEqual(event, win(1))
  const next = applyBattle(a.state, win(2))
  event.participants.reverse()
  next.state.wins[0].participants.reverse()
  next.result.points = 99
  assert.deepEqual(a, b)
  assert.deepEqual(a.state.wins[0].participants, ['aegis', 'chronos', 'ember'])
  assert.equal(next.state.wins[1].points, 2)
})

test('all 120 B3 trios retain the supplied combat order, independent of catalogue order', () => {
  let base = createRewards(1, 'points')
  for (let boss = 1; boss <= 7; boss++) base = applyBattle(base, win(boss)).state
  assert.equal(trios.length, 120)
  for (const ids of trios) {
    const participants = [...ids].reverse()
    const {state} = applyBattle(base, win(8, {participants}))
    assert.deepEqual(state.wins[7].participants, participants)
    assert.equal(state.points, 12)
  }
})

test('bad events never consume or reissue a first win', () => {
  const bad = [
    null, undefined, {}, [], {...win(1), preview: true},
    ...[0, 11, -1, 1.5, '1', NaN, Infinity, null].map(n => win(n)),
    ...[0, 2 ** 32, -1, 1.5, '47', null].map(seed => win(1, {seed})),
    ...[0, '1', -1, 1.5, 2 ** 53].map(campaignNo => win(1, {campaignNo})),
    win(1, {outcome: 'victory'}), win(1, {type: undefined}), win(1, {type: 'claim'}),
    ...[null, 'abc', [], ['aegis', 'ember'], ['aegis', 'ember', 'nobody'],
      ['aegis', 'aegis', 'ember'], ['aegis', , 'ember'], ['aegis', 'chronos', 'ember', 'elixir']]
      .map(participants => win(1, {participants}))
  ]
  for (const mode of modes) {
    const start = createRewards(1, mode)
    const after = applyBattle(start, win(1)).state
    for (const event of bad) {
      unchanged(start, event, 'invalid-event')
      unchanged(after, event, 'invalid-event')
    }
    assert.equal(applyBattle(start, win(1)).reason, 'first-win')
    unchanged(after, win(1), 'repeat-win')
  }
})

test('invalid or inconsistent restored histories cannot silently restart the campaign', () => {
  assert.throws(() => createRewards(0, 'points'), TypeError)
  assert.throws(() => createRewards(1, 'other'), TypeError)
  const state = applyBattle(createRewards(1, 'points'), win(1)).state
  const [record] = state.wins
  const bad = [
    null, {}, {...state, mode: 'choice'}, {...state, points: 0}, {...state, wins: []},
    {...state, wins: Array(1)}, {...state, wins: [record, record], points: 4},
    ...[{campaignNo: 2}, {boss: 3}, {seed: 0}, {participants: []}, {points: 4},
      {kind: 'finale'}, {offers: 1}, {basis: 'v21'}]
      .map(change => ({...state, wins: [{...record, ...change}]}))
  ]
  for (const input of bad) {
    assert.deepEqual(applyBattle(input, win(1)), {state: null, reason: 'invalid-state', result: null})
  }
})

test('deal 47 matches both v21 claims and records the party before each rescue', () => {
  let game = campaign.next(campaign.next(campaign.choose(campaign.next(campaign.fresh()), 'Elixir', 47)))
  let choice = createRewards(game.campaignNo, 'choice')
  let points = createRewards(game.campaignNo, 'points')
  for (const [steps, cardId, phase] of [
    [hydraSteps, 'chrono-rez', 'prize1'], [keeperSteps, 'elixir-obnova', 'prize2']
  ]) {
    const {run, campaignNo} = game
    const ctx = context(run)
    const s = steps.reduce((s, key) => action(ctx, s, key).after, run.s)
    const participants = campaign.partyFor(game).map(name => byName.get(name).id)
    const event = {type: 'confirm', campaignNo, seed: run.seed, boss: s.b + 1,
      outcome: outcome(s), participants}
    game = campaign.saveTurn(game, {...run, s})
    while (campaign.films.includes(game.phase)) game = campaign.next(game)
    assert.equal(game.phase, phase)
    const decision = {kind: 'II', key: cards.get(cardId).key}
    const claimed = campaign.commitReward(game, 1, decision)
    const added = claimed.claims.length - game.claims.length
    assert.equal(added, 1)
    assert.equal(campaign.commitReward(claimed, 1, decision), claimed)
    const a = applyBattle(choice, event)
    const b = applyBattle(points, event)
    assert.deepEqual(a.result, {kind: 'ordinary', basis: 'v21', offers: added, points: 0})
    assert.equal(b.result.points, 2)
    choice = a.state
    points = b.state
    game = campaign.next(claimed)
  }
  assert.equal(game.phase, 'done')
  assert.equal(points.points, 4)
  for (const state of [choice, points]) {
    assert.deepEqual(state.wins.map(w => w.participants), [
      ['aegis', 'chronos', 'ember'], ['elixir', 'chronos', 'ember']
    ])
  }
})
