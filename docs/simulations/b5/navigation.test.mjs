import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {byId as cards, cardsForHero} from '../b2-cards.mjs'
import {afterHydra, fight} from '../b4-controls.mjs'
import {rescuable} from '../../../v2/campaign/catalog.mjs'
import * as p from '../../../v2/campaign/path.mjs'
import {action, context, outcome, retryRun} from '../../../v2/live/combat.mjs'
import {createRewards, withHealth, openShop, applyBattle, prepareTeam,
  rewardOptions, kitchenOptions} from './rewards.mjs'
import {beginAttempt, stepAttempt, reviseAttempt, readPause} from './retry.mjs'

const core = ['aegis','chronos','ember']
const json = x => JSON.parse(JSON.stringify(x))
const start = (mode = 'choice', campaign = 1) => withHealth(createRewards(campaign, mode))
const order = (team, cardId) => ({campaignNo: 1, team, cardId, tier: 'II'})
const step = (a, type, extra = {}, report) =>
  stepAttempt(json(a.state), {type, ticket: a.result.ticket, ...extra}, report)
const change = (a, choice) => reviseAttempt(json(a.state), {type: 'confirm', ticket: a.result.ticket, ...choice})

function unchanged(a, type, reason, extra, report) {
  assert.deepEqual(step(a, type, extra, report), {state: a.state, result: null, reason})
}

// Discard the whole response except its checkpoint between screens.
function move(a, type, extra = {}) {
  const before = json(a.state)
  const moved = stepAttempt(a.state, {type, ticket: a.result.ticket, ...extra})
  assert.deepEqual(a.state, before)
  const state = json(moved.state)
  const result = readPause(state)
  assert.ok(result)
  assert.deepEqual(result, moved.result)
  assert.equal(state.visit, (before.visit ?? 0) + 1)
  assert.equal(state.attempt, before.attempt)
  assert.deepEqual(state.economy, before.economy)
  assert.deepEqual(state.entry, before.entry)
  assert.deepEqual(state.origin, before.origin)
  return {state, result}
}

function resume(a) {
  const lost = move(a, 'resume')
  assert.equal(lost.state.phase, 'lost')
  assert.equal('selected' in lost.state, false)
  return lost
}

function launch(paid, board, seed, team = core) {
  const first = beginAttempt(paid, {campaignNo: paid.campaignNo, boss: board.b + 1, seed, team}, board)
  assert.equal(first.reason, 'started')
  return first
}

function lock(economy, team, choices, roster = 'model') {
  const paid = prepareTeam(economy, {type: 'confirm', campaignNo: economy.campaignNo,
    boss: economy.wins.at(-1).boss, team, roster, ...choices})
  assert.equal(paid.reason, 'team-confirmed')
  return paid.state
}

function victory(economy, boss, seed, life, rescued) {
  const won = applyBattle(economy, {type: 'confirm', campaignNo: economy.campaignNo,
    boss, seed, participants: core, outcome: 'win'}, {life, rescued})
  assert.equal(won.reason, 'first-win')
  return won.state
}

// v21 controls use only a temporary Map, never browser storage.
function v21Loss(game) {
  const ctx = context(game.run)
  let s = game.run.s
  while (outcome(s) === 'active' && s.turn <= 40) s = action(ctx, s, 'end').after
  assert.equal(outcome(s), 'loss')
  const slots = new Map()
  const storage = {getItem: k => slots.get(k) ?? null, setItem: (k,v) => slots.set(k,v)}
  const lost = p.saveTurn(game, {...game.run, s})
  assert.ok(p.writeSave(storage, lost))
  const loaded = p.readSave(storage)
  assert.deepEqual(loaded, json(lost))
  return retryRun(loaded.run, loaded.pool).s
}

test('Hydra has a menu but no earlier bosses on any of the seven routes', () => {
  for (const rescue of rescuable) {
    const game = p.next(p.next(p.choose(p.next(p.fresh()), rescue, 47)))
    const first = launch(start(), game.run.s, 47)
    const lost = step(first, 'loss')
    unchanged(lost, 'challenges', 'no-challenges')
    const menu = move(lost, 'menu')
    assert.deepEqual(Object.keys(menu.result).sort(), ['phase','ticket'])
    const back = resume(menu)
    unchanged(back, 'challenges', 'no-challenges')
    const retry = step(back, 'retry')
    assert.deepEqual(retry, step(lost, 'retry'))
    assert.deepEqual(retry.result.board, v21Loss(game))
    assert.equal(retry.state.economy.wins.length, 0)
  }
  assert.equal(rescuable.length, 7)
})

function hydra(seed, rescue) {
  const {hydra, reward} = afterHydra(seed, rescue, seed === 47 ? 'greedy' : 'firstTwo')
  return {reward, economy: victory(start(), 1, seed, hydra.s.life, rescue.toLowerCase())}
}

function keeper({reward, economy}, index, card) {
  const key = cards.get(card.cardId).key
  const pick = card.replace ? {key, kind: 'NEW', replace: cards.get(card.replace).key} : {kind: 'II', key}
  const game = p.next(p.commitReward(reward, index, pick))
  const paid = lock(economy, card.team, {orders: [card]}, 'v21')
  return {game, first: launch(paid, game.run.s, game.run.seed, card.team)}
}

test('all Keeper claims preserve the v21 retry after menu, boss selection and return', () => {
  let total = 0, swaps = 0
  for (const seed of [47,1027,1028]) {
    for (const rescue of rescuable) {
      const session = hydra(seed, rescue)
      for (const index of p.teams(session.reward)) {
        const team = p.partyFor(session.reward, index).map(n => n.toLowerCase())
        for (const {order} of rewardOptions(session.economy, team).options) {
          const {game, first} = keeper(session, index, order)
          const expected = v21Loss(game)
          const lost = step(first, 'loss')
          const menu = resume(move(lost, 'menu'))
          const list = move(menu, 'challenges')
          assert.deepEqual(list.result.bosses, [1])
          const visit = move(list, 'select', {boss: 1})
          assert.deepEqual(visit.result.challenge, {campaignNo: 1, boss: 1})
          const back = resume(visit)
          const retry = step(back, 'retry')
          assert.deepEqual(retry, step(lost, 'retry'))
          assert.deepEqual(retry.result.board, expected)
          assert.deepEqual(retry.state.economy.claims, [{after: 1, order}])
          total++
          if (order.replace) swaps++
        }
      }
    }
  }
  assert.deepEqual([total, swaps], [391,184])
})

test('1028 preserves revised payment, intent and original entry through both exits', () => {
  const from = ['elixir','chronos','ember'], to = ['aegis','chronos','elixir']
  const {first} = keeper(hydra(1028,'Elixir'), 1, order(from, 'chrono-rez'))
  const changed = change(step(first, 'loss'), {team: to})
  assert.equal(changed.reason, 'revised')
  const lost = step(changed, 'loss')
  let current = lost
  for (let i = 0; i < 10; i++) {
    const visit = move(move(current, 'challenges'), 'select', {boss: 1})
    current = resume(move(visit, 'menu'))
  }
  assert.equal(current.state.attempt, 2)
  assert.equal(current.state.visit, 40)
  const retry = step(current, 'retry')
  assert.deepEqual(retry, step(lost, 'retry'))
  const b = retry.result.board
  assert.deepEqual([b.life, b.rng, b.target, b.signer], [[24,15,32],384624027,[2],2])
  const restored = change(current, {team: from})
  assert.deepEqual(restored.state.entry, first.state.entry)
  assert.deepEqual(restored.state.economy, first.state.economy)
  assert.deepEqual(restored.result.board.life, [32,15,14])
})

test('1027 can return, exchange the Hydra card and actually win Keeper only once', () => {
  const session = hydra(1027, 'Oracle')
  const {game, first} = keeper(session, 0, order(core, 'aegis-zaloha'))
  const loss = fight(game.run, 'plan')
  assert.equal(loss.result, 'loss')
  const lost = step(first, loss.result)
  const back = resume(move(move(lost, 'challenges'), 'select', {boss: 1}))
  const swap = {...order(core, 'aegis-sklad'), tier: 'I', replace: 'aegis-zaloha'}
  const edited = change(back, {order: swap})
  const ref = keeper(session, 0, swap)
  assert.deepEqual(edited.state.entry, ref.first.state.entry)
  const won = fight({...ref.game.run, s: edited.result.board}, 'plan')
  assert.equal(won.result, 'win')
  const result = step(edited, 'win', {}, {life: won.s.life, rescued: 'elixir'})
  assert.deepEqual(result.state.economy.wins.map(w => w.boss), [1,2])
  assert.deepEqual(result.state.economy.claims, [{after: 1, order: swap}])
  assert.equal(readPause(result.state), null)
  for (const type of ['resume','menu','challenges','select','win']) {
    unchanged(result, type, 'finished', {ticket: back.result.ticket})
  }
})

// For later encounters use synthetic first turns and supplied outcomes.
// No boss AI, fragment rules or challenge scoring are simulated here.
function model(paid) {
  const keys = core.flatMap(id => cardsForHero(id).filter(c => c.kind === 'base').map(c => c.key))
  const board = {b: paid.entry.boss, boss: 100, life: core.map(id => paid.health[id].hp),
    turn: 1, e: 4, charge: 0, hand: keys.slice(0,5), pile: keys.slice(5), discard: [],
    rng: 12345, target: [0], intent: {queue: [0,2,1]}}
  return launch(paid, board, 202)
}

test('ten fights per campaign, only defeated bosses, both kitchen choices and all savings rules', () => {
  let selections = 0, campaigns = 0
  for (const policy of ['choice','origin','latest','veteran']) {
    for (const kind of ['heal','II']) {
      const choice = policy === 'choice'
      const economy = choice ? start() : openShop(start('points'), 'dashboard', policy)
      const hydra = p.next(p.next(p.choose(p.next(p.fresh()), 'Elixir', 47)))
      let first = launch(economy, hydra.run.s, 47)
      for (let boss = 1; boss <= 10; boss++) {
        const lost = step(first, 'loss')
        let back = resume(move(lost, 'menu'))
        const prior = Array.from({length: boss - 1}, (_,i) => i + 1)
        if (boss > 1) {
          let list = move(back, 'challenges')
          assert.deepEqual(list.result.bosses, prior)
          unchanged(list, 'select', 'unavailable-boss', {boss})
          for (const id of prior) {
            const visit = move(list, 'select', {boss: id})
            assert.deepEqual(visit.result.challenge, {campaignNo: 1, boss: id})
            list = move(visit, 'challenges')
            assert.deepEqual(list.result.bosses, prior)
            selections++
          }
          back = resume(list)
        }
        const again = step(back, 'retry')
        assert.deepEqual(again, step(lost, 'retry'))
        const won = step(again, 'win', {}, {life: [12,9,7], rescued: FIRST_RESCUES[boss - 1]})
        assert.equal(won.reason, 'first-win')
        const state = won.state.economy
        assert.deepEqual(state.wins.map(w => w.boss), [...prior, boss])
        if (boss === 10) {
          assert.equal(state.wins.at(-1).kind, 'finale')
          assert.equal(state.points, choice ? 0 : 12)
          assert.equal(state.claims?.length ?? 0, choice ? 6 : 0)
          assert.deepEqual(state.wins.filter(w => w.kitchen?.choice.kind === kind).map(w => w.boss), [3,6,9])
          assert.equal(Object.keys(state.health).length, 10)
          campaigns++
          break
        }
        let pick = {}
        if ([3,6,9].includes(boss)) {
          pick = {kitchen: kitchenOptions(state, core).find(c => c.kind === kind)}
        } else if (choice) {
          pick = {orders: [rewardOptions(state, core).options.find(o => o.order.tier === 'II').order]}
        }
        first = model(lock(state, core, pick))
      }
    }
  }
  assert.deepEqual([campaigns, selections], [8,360])
})

test('reopening a cancelled purchase never exposes an older paid order', () => {
  for (const policy of ['origin','latest','veteran']) {
    const base = victory(openShop(start('points'), 'open', policy), 1, 47, [24,11,15])
    const paid = lock(base, core, {orders: [order(core, 'chrono-rez'), order(core, 'aegis-zaloha')]})
    const first = model(paid)
    const cancelled = change(step(first, 'loss'), {order: null})
    let lost = step(cancelled, 'loss')
    for (let i = 0; i < 3; i++) {
      const back = resume(move(resume(move(lost, 'menu')), 'challenges'))
      const revised = change(back, {order: null})
      assert.equal(revised.result.points, 1)
      assert.deepEqual(revised.state.origin.economy, paid)
      assert.deepEqual(revised.state.economy.shop.orders, paid.shop.orders.slice(0,1))
      lost = step(revised, 'loss')
    }
    const buy = change(lost, {order: order(core, 'aegis-zaloha')})
    assert.deepEqual(buy.state.economy, paid)
  }
})

function sparse(campaign = 1) {
  // Synthetic recovery study contains wins 2 and 5, not a full campaign.
  const second = victory(start('points', campaign), 2, 102, [24,11,15])
  const fifth = victory(second, 5, 105, [0,2,0])
  return step(model(lock(fifth, core, {})), 'loss')
}

test('only recorded wins are selectable and no challenge data can change the campaign', () => {
  const lost = sparse()
  const list = move(lost, 'challenges')
  assert.deepEqual(list.result.bosses, [2,5])
  for (const boss of [0,1,3,4,6,9,10,'2',null,2.1]) {
    unchanged(list, 'select', 'unavailable-boss', {boss})
  }
  unchanged(list, 'select', 'invalid-action')
  const visit = move(list, 'select', {boss: 2})
  assert.deepEqual(visit.result.challenge, {campaignNo: 1, boss: 2})
  const synthetic = {life: [48,32,28], rescued: 'elixir'}
  for (const away of [list,visit,move(lost, 'menu')]) {
    for (const type of ['win','loss','draw','retry']) unchanged(away, type, 'wrong-phase')
    unchanged(away, 'win', 'wrong-phase', {}, synthetic)
    unchanged(away, 'resume', 'invalid-action', {}, synthetic)
    for (const extra of [{boss: 2},{points: 100},{life: synthetic.life},{campaignNo: 2},
      {board: {}},{fragment: 1},{challenge: true},{order: null},{outcome: 'win'}]) {
      unchanged(away, 'resume', 'invalid-action', extra)
    }
    for (const type of ['options','preview','confirm']) {
      const attempt = reviseAttempt(away.state, {type, ticket: away.result.ticket})
      assert.deepEqual(attempt, {state: away.state, result: null, reason: 'wrong-phase'})
    }
  }
  const back = resume(visit)
  assert.deepEqual(back.state.entry.board.life, [24,9,14])
  assert.equal(back.state.economy.points, 4)
  assert.deepEqual(back.state.economy.wins, lost.state.economy.wins)
})

test('old tickets cannot resume twice, reopen, change a card or select in a later visit', () => {
  const lost = sparse()
  const active = step(lost, 'retry')
  assert.equal(readPause(active.state), null)
  for (const type of ['menu','challenges','resume']) unchanged(active, type, 'wrong-phase')
  unchanged(lost, 'select', 'wrong-phase', {boss: 2})
  unchanged(lost, 'resume', 'wrong-phase')
  const list = move(lost, 'challenges')
  const visit = move(list, 'select', {boss: 5})
  const reopened = move(visit, 'challenges')
  unchanged(reopened, 'select', 'stale-attempt', {boss: 2, ticket: list.result.ticket})
  const second = move(reopened, 'select', {boss: 5})
  unchanged(second, 'resume', 'stale-attempt', {ticket: visit.result.ticket})
  const back = resume(second)
  for (const type of ['resume','retry','menu','challenges']) {
    unchanged(back, type, 'stale-attempt', {ticket: second.result.ticket})
  }
  unchanged(back, 'retry', 'stale-attempt', {ticket: lost.result.ticket})
  assert.equal(reviseAttempt(back.state, {type: 'confirm', ticket: lost.result.ticket}).reason, 'stale-attempt')
  const other = move(sparse(2), 'challenges')
  unchanged(list, 'select', 'stale-attempt', {boss: 5, ticket: other.result.ticket})
  const menu = move(back, 'menu')
  unchanged(menu, 'menu', 'wrong-phase')
  const later = move(resume(menu), 'menu')
  unchanged(later, 'resume', 'stale-attempt', {ticket: menu.result.ticket})
  assert.deepEqual(step(resume(later), 'retry'), active)
})

test('a damaged visit cannot be restored and view objects have no references into the checkpoint', () => {
  const lost = sparse()
  const list = move(lost, 'challenges')
  const visit = move(list, 'select', {boss: 2})
  for (const damage of [
    s => { s.visit++ }, s => { delete s.visit }, s => { s.phase = 'menu' },
    s => { s.selected = 5 }, s => { delete s.selected }, s => { s.economy.wins.shift() },
    s => { s.entry.board.intent.queue.reverse() }, s => { s.economy.transfer[1].give = 0 },
    s => { s.entry.board.rng++ }, s => { s.economy.points++ }, s => { s.extra = 1 }
  ]) {
    const state = json(visit.state)
    damage(state)
    assert.equal(readPause(state), null)
    assert.deepEqual(stepAttempt(state, {type: 'resume', ticket: visit.result.ticket}),
      {state: null, result: null, reason: 'invalid-state'})
  }
  const original = json(visit.state)
  list.result.bosses.reverse()
  visit.result.challenge.boss = 5
  visit.result.ticket.visit++
  const fresh = readPause(visit.state)
  assert.deepEqual(fresh.challenge, {campaignNo: 1, boss: 2})
  fresh.challenge.campaignNo++
  fresh.ticket.seed++
  assert.deepEqual(visit.state, original)
  assert.deepEqual(readPause(list.state).bosses, [2,5])
  assert.deepEqual(step(resume({state: visit.state, result: readPause(visit.state)}), 'retry'), step(lost, 'retry'))
})
