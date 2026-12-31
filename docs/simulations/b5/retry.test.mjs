import {test} from 'node:test'
import assert from 'node:assert/strict'
import {byId as cards, cardsForHero} from '../b2-cards.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {trios} from '../b3-parties.mjs'
import {afterHydra} from '../b4-controls.mjs'
import * as p from '../../../v2/campaign/path.mjs'
import {rescuable} from '../../../v2/campaign/catalog.mjs'
import {action, context, outcome, retryRun} from '../../../v2/live/combat.mjs'
import {hydraSteps, keeperSteps, beforeKeeperDraw} from '../../../v2/live/replay.mjs'
import {applyBattle, createRewards, withHealth, openShop, prepareTeam, rewardOptions,
  deckFor} from './rewards.mjs'
import {beginAttempt, stepAttempt} from './retry.mjs'

const core = ['aegis','chronos','ember']
const reload = value => JSON.parse(JSON.stringify(value))
const start = (mode = 'choice', reserves = []) => withHealth(createRewards(1, mode), reserves)
const battle = (boss, seed, team = core) => ({campaignNo: 1, boss, seed, team})
const event = (boss, seed, participants = core) => ({
  type: 'confirm', campaignNo: 1, boss, seed, participants, outcome: 'win'
})
const orderFor = (team, cardId = 'chrono-rez') => ({campaignNo: 1, team, cardId, tier: 'II'})
const step = (attempt, type, report) =>
  stepAttempt(reload(attempt.state), {type, ticket: reload(attempt.result.ticket)}, report)

function play(run, moves) {
  const ctx = context(run)
  return moves.reduce((s, move) => action(ctx, s, move).after, run.s)
}

// Deliberately pass every turn. This produces losses through the v21 engine,
// independent of strategy or card appraisal.
function lose(run) {
  const ctx = context(run)
  let s = run.s
  while (outcome(s) === 'active' && s.turn <= 40) s = action(ctx, s, 'end').after
  assert.equal(outcome(s), 'loss')
  return {...run, s}
}

function compareLoss(game, economy) {
  const {run} = game
  const team = p.partyFor(game).map(name => name.toLowerCase())
  const first = beginAttempt(economy, battle(run.s.b + 1, run.seed, team), run.s)
  assert.equal(first.reason, 'started')
  const failed = lose({...run, s: first.result.board})
  const lost = step(first, outcome(failed.s))
  assert.equal(lost.reason, 'loss')
  assert.deepEqual(lost.state.economy, economy)
  const paid = p.saveTurn(game, failed)
  const restored = retryRun(paid.run, paid.pool)
  const again = step(lost, 'retry')
  assert.equal(again.reason, 'retried')
  assert.deepEqual(again.result.board, restored.s)
  assert.deepEqual(again.result.board, run.s)
  assert.deepEqual(again.result.max, run.max ?? [48,32,28])
  assert.deepEqual(again.result.battle.team, team)
  assert.deepEqual(again.state.economy, economy)
  assert.equal(again.result.ticket.attempt, 2)
  assert.deepEqual(lose({...run, s: again.result.board}).s, failed.s)
  for (const {slot, id, tier} of again.result.deck) {
    const rules = context(restored).a
    assert.equal(rules.active(slot), cards.get(id).key)
    assert.equal(rules.up(slot), tier === 'II')
  }
  return again
}

function hydra(rescue = 'Elixir') {
  return p.next(p.next(p.choose(p.next(p.fresh()), rescue, 47)))
}

test('Hydra deal 47 on all seven routes restores the first turn and grants a later win exactly once', () => {
  for (const rescue of rescuable) {
    const game = hydra(rescue)
    const again = compareLoss(game, start())
    assert.deepEqual(again.result.board.hand, ['w','u','p','g','r'])
    assert.deepEqual(again.result.board.pile, ['v','a','h','d'])
    assert.equal(again.result.board.rng, 518694663)
    const won = play({...game.run, s: again.result.board}, hydraSteps)
    assert.equal(outcome(won), 'win')
    const result = step(again, 'win', {life: won.life, rescued: rescue.toLowerCase()})
    assert.equal(result.reason, 'first-win')
    assert.equal(result.state.phase, 'won')
    assert.deepEqual(result.state.economy.wins.map(w => w.offers), [1])
    for (const type of ['win','loss','retry','draw']) {
      const stale = stepAttempt(reload(result.state), {type, ticket: again.result.ticket})
      assert.deepEqual(stale, {state: result.state, result: null, reason: 'finished'})
    }
  }
})

test('Keeper 1027 and 1028 match complete v21 retries for every rescue, substitution, upgrade and swap', () => {
  let upgrades = 0, swaps = 0
  for (const seed of [1027,1028]) {
    for (const rescue of rescuable) {
      const {hydra: battle1, reward} = afterHydra(seed, rescue, 'firstTwo')
      const first = applyBattle(start(), event(1, seed),
        {life: battle1.s.life, rescued: rescue.toLowerCase()}).state
      for (const i of p.teams(reward)) {
        const team = p.partyFor(reward, i).map(n => n.toLowerCase())
        for (const {order} of rewardOptions(first, team).options) {
          const key = cards.get(order.cardId).key
          const pick = order.replace ? {key, kind: 'NEW', replace: cards.get(order.replace).key} : {key, kind: 'II'}
          const game = p.next(p.commitReward(reward, i, pick))
          const paid = prepareTeam(first, {type: 'confirm', campaignNo: 1, boss: 1,
            roster: 'v21', team, orders: [order]})
          const again = compareLoss(game, paid.state)
          assert.deepEqual(again.state.economy.transfer, paid.state.transfer)
          assert.equal(again.state.economy.claims.length, 1)
          if (seed === 1028) {
            assert.equal(again.result.board.life[1], i === 0 ? 9 : 15)
            assert.equal(again.result.board.rng, 384624027)
            if (i === 0) {
              assert.deepEqual(again.result.board.hand, ['h','p','u','v','g'])
              assert.deepEqual(again.result.board.pile, ['d','w','r','a'])
            }
          }
          if (order.replace) swaps++
          else upgrades++
        }
      }
    }
  }
  assert.deepEqual([upgrades, swaps], [126,112])
})

function keeper47(i) {
  const game = hydra()
  const s = play(game.run, hydraSteps)
  let reward = p.saveTurn(game, {...game.run, s})
  while (p.films.includes(reward.phase)) reward = p.next(reward)
  const keeper = p.next(p.commitReward(reward, i, {kind: 'II', key: 'a'}))
  const team = p.partyFor(keeper).map(n => n.toLowerCase())
  const first = applyBattle(start(), event(1,47), {life: s.life, rescued: 'elixir'}).state
  const paid = prepareTeam(first, {type: 'confirm', campaignNo: 1, boss: 1,
    roster: 'v21', team, orders: [orderFor(team)]}).state
  return {game: keeper, economy: paid, info: battle(2,47,team)}
}

test('the real ninth-turn 0/0 draw restarts automatically and never counts as a win or loss', () => {
  const {game, economy, info} = keeper47(0)
  const first = beginAttempt(economy, info, game.run.s)
  const s = play(game.run, [...beforeKeeperDraw,'end'])
  assert.deepEqual([s.turn, s.boss, s.life], [9,0,[0,0,0]])
  const draw = step(first, outcome(s))
  assert.equal(draw.reason, 'draw')
  assert.equal(draw.state.phase, 'active')
  assert.deepEqual(draw.result.board, p.saveTurn(game, {...game.run,s}).run.s)
  assert.equal(draw.result.ticket.attempt, 2)
  assert.deepEqual(draw.state.economy, economy)
  assert.equal(step(draw, 'retry').reason, 'wrong-phase')
})

test('Keeper can be won on a different sequence after a loss without losing the Hydra claim', () => {
  const {game, economy} = keeper47(1)
  const again = compareLoss(game, economy)
  const s = play({...game.run, s: again.result.board}, keeperSteps)
  assert.equal(outcome(s), 'win')
  const won = step(again, 'win', {life: s.life, rescued: 'oracle'})
  assert.equal(won.reason, 'first-win')
  assert.deepEqual(won.state.economy.wins.map(w => w.boss), [1,2])
  assert.deepEqual(won.state.economy.claims, economy.claims)
  assert.equal(rewardOptions(won.state.economy, again.result.battle.team).boss, 2)
})

// Generic first turns supplied by a test caller. These are not models of
// the later bosses. Use all nine draw keys even when a spell was replaced.
function boardFor(economy, boss, team) {
  const keys = team.flatMap(id => cardsForHero(id).filter(c => c.kind === 'base').map(c => c.key))
  return {b: boss - 1, turn: 1, boss: 100, life: team.map(id => economy.health[id].hp),
    hand: keys.slice(0,5), pile: keys.slice(5), discard: [], e: 4, charge: 0, rng: 12345,
    target: [1], intent: {round: 1, queue: [2,0,1]}}
}

function stop(boss, team, rest, reserves) {
  const before = applyBattle(start('points', reserves), event(boss - 1, 200, team), {life: [10,10,10]}).state
  const won = applyBattle(before, event(boss, 201, team), {life: [0,2,0]})
  const card = cardsForHero(team[1]).find(c => c.kind === 'base')
  const kitchen = rest ? {kind: 'heal'} : {kind: 'II', cardId: card.id}
  const picked = prepareTeam(won.state, {type: 'confirm', campaignNo: 1, boss, team, kitchen})
  assert.equal(picked.reason, 'team-confirmed')
  return picked.state
}

test('retries keep the selected kitchen benefit after 3, 6 and 9 with no second heal or charge', () => {
  for (const previous of [3,6,9]) {
    for (const rest of [true,false]) {
      const paid = stop(previous, core, rest, [])
      const boss = previous + 1
      const first = beginAttempt(paid, battle(boss, 202), boardFor(paid, boss, core))
      assert.equal(first.reason, 'started')
      let run = first
      for (let count = 1; count <= 5; count++) {
        run = step(step(run, 'loss'), 'retry')
        assert.equal(run.result.ticket.attempt, count + 1)
        assert.deepEqual(run.state.economy, paid)
        assert.deepEqual(run.result.board.life, rest ? [48,32,28] : [24,9,14])
        assert.deepEqual(run.result.max, rest ? [48,32,28] : [36,32,21])
        assert.equal(run.result.deck.find(s => s.slot === 'a').tier, rest ? 'I' : 'II')
        assert.equal(run.result.points, 2)
        assert.equal(run.state.economy.transfer[1].give, rest ? 0 : 8)
        assert.deepEqual(run.result.board, first.result.board)
      }
      const won = step(run, 'win', {life: [5,4,3]})
      assert.equal(won.reason, 'first-win')
      assert.equal(won.state.economy.points, boss === 10 ? 2 : 4)
      assert.equal(won.state.economy.wins.filter(w => w.kitchen).length, 1)
    }
  }
})

test('all 120 B3 trios preserve their own deck, positions, reserves and queued intent', () => {
  let checked = 0
  for (const team of trios) {
    // All ten are available. With two down a heal permits the same trio.
    const paid = stop(3, team, true, FIRST_RESCUES)
    const board = boardFor(paid, 4, team)
    const begin = beginAttempt(paid, battle(4, 202, team), board)
    assert.equal(begin.reason, 'started')
    const again = step(step(begin, 'loss'), 'retry')
    assert.deepEqual(again.result.board, board)
    assert.deepEqual(again.state.economy.health, paid.health)
    assert.equal(Object.keys(again.state.economy.health).length, 10)
    assert.deepEqual(again.result.deck.map(({id,tier}) => ({id,tier})), deckFor(paid, team))
    checked++
  }
  assert.equal(checked, 120)
})

test('all savings policies preserve payment history, remaining credit and a purchased third tier', () => {
  for (const policy of ['origin','latest','veteran']) {
    const shop = openShop(start('points'), 'open', policy)
    const first = applyBattle(shop, event(1, 47), {life: [30,20,20]}).state
    const order = orderFor(core)
    const paid = prepareTeam(first, {type: 'confirm', campaignNo: 1, boss: 1, team: core, orders: [order]}).state
    const second = applyBattle(paid, event(2, 47), {life: [15,8,7]}).state
    const locked = prepareTeam(second, {type: 'confirm', campaignNo: 1, boss: 2, team: core,
      orders: [{...order,tier:'III'}]}).state
    assert.equal(locked.points, 1)
    const run = beginAttempt(locked, battle(3, 9), boardFor(locked, 3, core))
    const again = step(step(run, 'loss'), 'retry')
    assert.equal(again.result.points, 1)
    assert.equal(again.result.deck.find(c => c.slot === 'a').tier, 'III')
    assert.deepEqual(again.state.economy, locked)
    const report = {life: [10,10,10]}
    assert.deepEqual(step(again, 'win', report), step(run, 'win', report))
  }
})

test('attempt tokens reject double clicks, stale outcomes, different campaigns and injected HP', () => {
  const {game, info, economy} = keeper47(0)
  const first = beginAttempt(economy, info, game.run.s)
  assert.equal(step(first, 'retry').reason, 'wrong-phase')
  const lost = step(first, 'loss')
  for (const type of ['win','draw','loss']) assert.equal(step(lost, type).reason, 'wrong-phase')
  const ticket = lost.result.ticket
  const alternate = keeper47(1)
  const other = beginAttempt(alternate.economy, alternate.info, alternate.game.run.s)
  assert.equal(stepAttempt(first.state, {type: 'loss', ticket: other.result.ticket}).reason, 'stale-attempt')
  for (const key of ['campaignNo','boss','seed','attempt']) {
    const wrong = {...ticket, [key]: ticket[key] + 1}
    const stale = stepAttempt(lost.state, {type: 'retry', ticket: wrong})
    assert.deepEqual(stale, {state: lost.state, result: null, reason: 'stale-attempt'})
  }
  assert.equal(step(lost, 'retry', {life: [48,32,28]}).reason, 'invalid-action')
  assert.equal(stepAttempt(lost.state, {type: 'retry', ticket, team: core}).reason, 'invalid-action')
  const again = step(lost, 'retry')
  for (const type of ['retry','loss','win','draw']) {
    assert.deepEqual(stepAttempt(again.state, {type, ticket}),
      {state: again.state, result: null, reason: 'stale-attempt'})
  }
  assert.deepEqual(step(again, 'win', {life: [0,0,0]}),
    {state: again.state, result: null, reason: 'invalid-report'})
  assert.deepEqual(step(lost, 'retry'), again)
})

test('source objects, combat boards, tickets and repeated results do not alias the checkpoint', () => {
  const {game, info, economy} = keeper47(1)
  const input = reload({info, economy, board: game.run.s})
  const first = beginAttempt(economy, info, game.run.s)
  const saved = reload(first.state)
  info.team.reverse()
  economy.health.chronos.hp = 1
  game.run.s.hand.length = 0
  first.result.board.life.fill(0)
  first.result.board.pile.reverse()
  first.result.deck.pop()
  first.result.battle.team.reverse()
  assert.deepEqual(first.state, saved)
  const lost = step(first, 'loss')
  const replay = step(lost, 'retry')
  lost.result.ticket.attempt++
  lost.state.entry.board.life.fill(1)
  assert.deepEqual(replay.result.board, input.board)
  assert.deepEqual(replay.result.battle, input.info)
  assert.deepEqual(replay.state.economy, input.economy)
  replay.result.board.hand.length = 0
  assert.deepEqual(replay.state.entry.board, input.board)
})

test('reject wrong initial deals, unfinished stops, altered saves and mid-fight snapshots', () => {
  const {game, info, economy} = keeper47(1)
  const s = game.run.s
  for (const damage of [
    x => x.info.seed++, x => x.info.team.reverse(), x => x.info.campaignNo++, x => x.info.boss++,
    x => x.economy.points++, x => delete x.economy.entry, x => x.s.turn++, x => x.s.rng++,
    x => x.s.life[0]++, x => x.s.hand.reverse(), x => x.s.pile.reverse(), x => x.s.charge++,
    x => x.s.discard.push('a'), x => x.s.target = [2,1], x => x.s.loan++, x => x.s.e--,
    x => x.s.hand[0] = x.s.pile[0], x => x.s.boss--, x => x.s = play(game.run,['end'])
  ]) {
    const x = reload({economy,info,s})
    damage(x)
    assert.deepEqual(beginAttempt(x.economy, x.info, x.s), {state: null, result: null, reason: 'invalid-entry'})
  }
  const pending = applyBattle(start(), event(3, 4), {life: [10,10,10]}).state
  assert.equal(beginAttempt(pending, battle(4, 5), boardFor(pending, 4, core)).reason, 'invalid-entry')
  const after = stop(6, core, false, [])
  const lost = step(beginAttempt(after, battle(7, 77), boardFor(after, 7, core)), 'loss')
  for (const damage of [
    x => x.attempt++, x => x.phase = 'active', x => x.phase = 'won', x => delete x.check,
    x => x.entry.board.intent.queue.reverse(), x => x.entry.board.rng++,
    x => x.entry.board.hand.reverse(), x => x.economy.transfer[1].give--,
    x => x.entry.deck[0].tier = 'III', x => x.economy.wins.pop(), x => x.entry.max[0]++
  ]) {
    const bad = reload(lost.state)
    damage(bad)
    assert.deepEqual(stepAttempt(bad, {type: 'retry', ticket: lost.result.ticket}),
      {state: null, result: null, reason: 'invalid-state'})
  }
})
