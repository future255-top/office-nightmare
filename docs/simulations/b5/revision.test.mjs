import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {byId as cards, cardsForHero} from '../b2-cards.mjs'
import {trios} from '../b3-parties.mjs'
import {afterHydra, fight} from '../b4-controls.mjs'
import * as p from '../../../v2/campaign/path.mjs'
import {rescuable} from '../../../v2/campaign/catalog.mjs'
import {context, dealt} from '../../../v2/live/combat.mjs'
import {applyBattle, createRewards, withHealth, openShop, prepareTeam, rewardOptions} from './rewards.mjs'
import {beginAttempt, stepAttempt, reviseAttempt} from './retry.mjs'

const core = ['aegis','chronos','ember']
const sub = ['elixir','chronos','ember']
const reload = x => JSON.parse(JSON.stringify(x))
const start = (mode = 'choice', reserves = []) => withHealth(createRewards(1, mode), reserves)
const orderFor = (cardId, team = core, tier = 'II') => ({campaignNo: 1, team, cardId, tier})
const swap = {...orderFor('aegis-sklad', core, 'I'), replace: 'aegis-zaloha'}
const step = (a, type, report) => stepAttempt(reload(a.state), {type, ticket: a.result.ticket}, report)
const edit = (a, changes = {}, type = 'confirm', announce) =>
  reviseAttempt(reload(a.state), {type, ticket: a.result.ticket, ...changes}, announce)
function reject(a, changes, reason, type, announce) {
  assert.deepEqual(edit(a, changes, type, announce), {state: a.state, result: null, reason})
}

function win(economy, boss, life, rescued, seed = boss, participants = core) {
  const event = {type: 'confirm', campaignNo: 1, boss, seed, participants, outcome: 'win'}
  const result = applyBattle(economy, event, {life, rescued})
  assert.equal(result.reason, 'first-win')
  return result.state
}
function lock(economy, team, choices, roster = 'model') {
  const result = prepareTeam(economy, {type: 'confirm', campaignNo: 1,
    boss: economy.wins.at(-1).boss, team, roster, ...choices})
  assert.equal(result.reason, 'team-confirmed')
  return result.state
}

function hydra(seed, rescue) {
  const {hydra, reward} = afterHydra(seed, rescue, seed === 47 ? 'greedy' : 'firstTwo')
  return {reward, first: win(start(), 1, hydra.s.life, rescue.toLowerCase(), seed)}
}
const trio = (reward, index) => p.partyFor(reward, index).map(n => n.toLowerCase())

// Independent v21 choice straight after the original Hydra victory.
function keeper({first, reward}, index, order) {
  const key = cards.get(order.cardId).key
  const pick = order.replace ? {key, kind: 'NEW', replace: cards.get(order.replace).key} : {key, kind: 'II'}
  const {run} = p.next(p.commitReward(reward, index, pick))
  const team = trio(reward, index)
  const paid = lock(first, team, {orders: [order]}, 'v21')
  const attempt = beginAttempt(paid, {campaignNo: 1, boss: 2, seed: run.seed, team}, run.s)
  assert.equal(attempt.reason, 'started')
  return {run, attempt}
}

test('every Keeper party can revise to every legal v21 decision on deals 47, 1027 and 1028', () => {
  let total = 0, changed = 0, swaps = 0
  for (const seed of [47,1027,1028]) {
    for (const rescue of rescuable) {
      const session = hydra(seed, rescue)
      const {reward, first} = session
      for (const from of p.teams(reward)) {
        const firstOrder = rewardOptions(first, trio(reward, from)).options[0].order
        const lost = step(keeper(session, from, firstOrder).attempt, 'loss')
        for (const to of p.teams(reward)) {
          const team = trio(reward, to)
          const offered = edit(lost, {team}, 'options')
          assert.deepEqual(offered.state, lost.state)
          assert.deepEqual(offered.result.options, rewardOptions(first, team).options)
          for (const {order} of offered.result.options) {
            const {run, attempt} = keeper(session, to, order)
            const revised = edit(lost, {team, order})
            assert.equal(revised.reason, 'revised')
            assert.deepEqual(revised.state.economy, attempt.state.economy)
            assert.deepEqual(revised.state.entry, attempt.state.entry)
            assert.deepEqual(revised.result.board, run.s)
            assert.deepEqual(revised.result.max, run.max)
            const rules = context(run).a
            for (const {slot, id, tier} of revised.result.deck) {
              assert.equal(rules.active(slot), cards.get(id).key)
              assert.equal(rules.up(slot), tier === 'II')
            }
            total++
            if (from !== to) changed++
            if (order.replace) swaps++
          }
        }
      }
    }
  }
  assert.deepEqual({total, changed, swaps}, {total: 567, changed: 176, swaps: 267})
})

test('1028 recalculates one transfer, bench, target and signer from the original HP on every switch', () => {
  const session = hydra(1028, 'Elixir')
  const other = ['aegis','chronos','elixir']
  const {attempt} = keeper(session, 1, orderFor('chrono-rez', sub))
  const lost = step(attempt, 'loss')
  reject(lost, {team: core}, 'unavailable-team')
  reject(lost, {team: core}, 'unavailable-team', 'options')
  const preview = edit(lost, {team: other}, 'preview')
  assert.equal(preview.reason, 'preview')
  assert.deepEqual(preview.state, lost.state)
  assert.equal(preview.result.ticket, undefined)
  assert.deepEqual(preview.result.plan.rows.map(r => [r.before,r.give,r.receive]),
    [[24,0,4],[17,2,0],[34,2,0]])
  assert.deepEqual(preview.result.plan.rest, ['ember'])
  assert.deepEqual(step(lost, 'retry').state.entry, attempt.state.entry)
  let current = lost
  for (let i = 0; i < 10; i++) {
    const changed = edit(current, {team: other})
    assert.deepEqual({...changed.state.entry, plan: changed.result.plan}, preview.result)
    const b = changed.result.board
    assert.deepEqual([b.life, b.target, b.signer, b.prev, b.startLife, b.rng],
      [[24,15,32],[2],2,2,71,384624027])
    const retried = step(step(changed, 'loss'), 'retry')
    assert.deepEqual(retried.state.entry, changed.state.entry)
    const back = edit(step(retried, 'loss'), {team: sub})
    assert.deepEqual(back.state.entry, attempt.state.entry)
    assert.deepEqual(back.state.economy, attempt.state.economy)
    assert.deepEqual(back.result.board.life, [32,15,14])
    assert.equal(back.state.origin.economy.points, 0)
    current = step(back, 'loss')
  }
})

test('1027 Oracle, same strategy and deal, real loss with +g then victory with *g closes Hydra', () => {
  const session = hydra(1027, 'Oracle')
  const {run, attempt} = keeper(session, 0, orderFor('aegis-zaloha'))
  const loss = fight(run, 'plan')
  assert.deepEqual([loss.result,loss.s.turn,loss.s.boss], ['loss',6,22])
  const lost = step(attempt, loss.result)
  const revised = edit(lost, {order: swap})
  assert.deepEqual(revised.result.board, run.s)
  assert.deepEqual(revised.result.deck.find(s => s.slot === 'g'), {slot: 'g', id: 'aegis-sklad', tier: 'I'})
  const game = keeper(session, 0, swap)
  const result = fight({...game.run, s: revised.result.board}, 'plan')
  assert.deepEqual([result.result,result.s.turn,result.s.life], ['win',11,[8,0,0]])
  const won = step(revised, result.result, {life: result.s.life, rescued: 'elixir'})
  assert.equal(won.reason, 'first-win')
  assert.deepEqual(won.state.economy.claims, [{after: 1, order: swap}])
  assert.deepEqual(won.state.economy.wins.map(w => w.boss), [1,2])
  assert.equal(won.state.origin, undefined)
  reject(won, {ticket: lost.result.ticket, order: null}, 'finished')
})

test('a departing winner needs a replacement choice and the new rescue cannot claim it', () => {
  const session = hydra(47, 'Elixir')
  const {attempt} = keeper(session, 0, orderFor('aegis-validacia'))
  const lost = step(attempt, 'loss')
  reject(lost, {team: sub}, 'outside-team')
  reject(lost, {team: sub, order: null}, 'choice-required')
  reject(lost, {team: sub, order: orderFor('elixir-obnova',sub)}, 'ineligible-hero')
  reject(lost, {team: sub, order: orderFor('chrono-rez')}, 'order-team-mismatch')
  reject(lost, {order: {...swap, campaignNo: 2}}, 'campaign-mismatch')
  const revised = edit(lost, {team: sub, order: orderFor('chrono-rez',sub)})
  assert.deepEqual(revised.state.economy.claims, [{after: 1, order: orderFor('chrono-rez',sub)}])
  assert.deepEqual(revised.state.economy.wins, attempt.state.economy.wins)
})

// Synthetic first turns test deal positions and economics without assigning
// attacks or a difficulty level to the remaining bosses.
const perm = [8,2,6,3,7,0,4,1,5]
function model(paid, extras = {}) {
  const {team, boss} = paid.entry
  const keys = team.flatMap(id => cardsForHero(id).filter(c => c.kind === 'base').map(c => c.key))
  const deal = perm.map(i => keys[i])
  const board = {b: boss, turn: 1, boss: 100, life: team.map(id => paid.health[id].hp),
    hand: deal.slice(0,5), pile: deal.slice(5), discard: [], e: 4, charge: 0, rng: 12345, ...extras}
  const a = beginAttempt(paid, {campaignNo: 1, boss: boss + 1, seed: 202, team}, board)
  assert.equal(a.reason, 'started')
  return step(a, 'loss')
}

test('changing III to II, exchange, saving and buying again preserves sources under all policies', () => {
  for (const policy of ['origin','latest','veteran']) {
    const initial = openShop(start('points'), 'open', policy)
    const paid = lock(win(initial, 1, [20,10,9]), core, {orders: [orderFor('chrono-rez')]})
    const second = win(paid, 2, [10,10,10], 'elixir')
    const third = orderFor('chrono-rez', core, 'III')
    const locked = lock(second, core, {orders: [third]})
    assert.equal(locked.points, 1)
    const lost = model(locked)
    const options = edit(lost, {team: sub}, 'options')
    assert.equal(options.result.points, 3)
    assert.equal(options.result.available.elixir, 0)
    reject(lost, {team: sub, order: orderFor('elixir-obnova',sub)}, 'ineligible-points')
    const cheaper = {order: orderFor('aegis-zaloha')}
    const preview = edit(lost, cheaper, 'preview')
    assert.deepEqual(preview.state, lost.state)
    assert.equal(preview.result.points, 2)
    assert.deepEqual(preview.result.plan.purchases[0].sources, [1])
    const revised = edit(lost, cheaper)
    assert.deepEqual(revised.state.economy, lock(second, core, {orders: [cheaper.order]}))
    const exchange = edit(step(revised, 'loss'), {order: swap})
    assert.equal(exchange.result.points, 1)
    assert.deepEqual(exchange.result.plan.purchases[0].sources, [1,2])
    const saved = edit(step(exchange, 'loss'), {order: null})
    assert.equal(saved.result.points, 3)
    assert.deepEqual(saved.state.economy.shop.orders, paid.shop.orders)
    const again = edit(step(saved, 'loss'), {order: third})
    assert.deepEqual(again.state.economy, locked)
    assert.deepEqual(again.result.plan.purchases[0].sources, [1,2])
    assert.deepEqual(again.state.entry, lost.state.entry)
    const won = step(again, 'win', {life: [5,4,3]})
    assert.equal(won.state.economy.points, 1)
    assert.equal(won.state.economy.wins.at(-1).kind, 'kitchen')
    reject(won, {ticket: lost.result.ticket, order: null}, 'finished')
  }
})

test('repeated losses cannot refund earlier purchases at the same stop or bypass owner eligibility', () => {
  const first = win(openShop(start('points'), 'open'), 1, [20,10,10], 'elixir')
  const fixed = orderFor('aegis-zaloha')
  const original = lock(first, core, {orders: [fixed, orderFor('chrono-rez')]})
  const lost = model(original)
  reject(lost, {order: swap}, 'insufficient-points')
  reject(lost, {team: sub, order: null}, 'fixed-order-team')
  reject(lost, {team: sub}, 'fixed-order-team', 'options')
  const saved = edit(lost, {order: null})
  assert.equal(saved.result.points, 1)
  let current = saved
  for (let i = 0; i < 10; i++) {
    current = edit(step(step(current, 'draw'), 'loss'), i % 2 ? {} : {order: null})
    assert.deepEqual(current.state.economy.shop.orders, [{after: 1, order: fixed}])
    assert.equal(current.result.points, 1)
    assert.deepEqual(current.state.origin, saved.state.origin)
  }
  const team = ['aegis','elixir','ember']
  const revised = edit(step(current, 'loss'), {team, order: orderFor('ember-formula', team)})
  assert.deepEqual(revised.state.economy, lock(first, team, {
    orders: [orderFor('aegis-zaloha', team), orderFor('ember-formula', team)]}))
  assert.equal(revised.result.points, 0)
})

test('an unspent stop allows one decision without reopening prior wins or a closed shop', () => {
  const first = win(openShop(start('points'), 'open'), 1, [20,20,20])
  const earlier = lock(first, core, {orders: [swap]})
  const second = win(earlier, 2, [10,9,8])
  const original = lock(second, core, {})
  const lost = model(original)
  const saved = edit(lost, {order: null})
  assert.deepEqual(saved.state.economy, original)
  const buy = edit(step(saved, 'loss'), {order: orderFor('aegis-sklad')})
  assert.equal(buy.result.points, 1)
  assert.deepEqual(buy.result.deck.find(c => c.slot === 'g'), {id: 'aegis-sklad', slot: 'g', tier: 'II'})
  const back = edit(step(buy, 'loss'), {order: null})
  assert.deepEqual(back.state.economy, original)
  const closed = model(lock(win(start('points'), 1, [5,4,3]), core, {}))
  reject(closed, {order: swap}, 'shop-closed')
})

test('after 3, 6 and 9 revisions keep the kitchen benefit exclusive and unspent points intact', () => {
  for (const boss of [3,6,9]) {
    const before = win(openShop(start('points'), 'open'), boss - 1, [20,20,20])
    const first = win(before, boss, [0,2,0], 'elixir')
    const heal = {kind: 'heal'}
    const card = {kind: 'II', cardId: 'chrono-rez'}
    const rested = model(lock(first, core, {kitchen: heal}))
    reject(rested, {kitchen: card}, 'kitchen-locked')
    const newParty = edit(rested, {team: sub})
    assert.deepEqual(newParty.result.board.life, [34,32,28])
    assert.deepEqual(newParty.state.economy.health, rested.state.economy.health)
    assert.deepEqual(edit(step(newParty, 'loss'), {team: core}).state.economy, rested.state.economy)
    const lost = model(lock(first, sub, {kitchen: card}))
    reject(lost, {kitchen: heal}, 'kitchen-locked')
    reject(lost, {team: core}, 'unavailable-team')
    reject(lost, {order: null}, 'invalid-kitchen')
    reject(lost, {kitchen: {kind: 'II', cardId: 'elixir-obnova'}}, 'ineligible-card')
    const team = ['aegis','chronos','elixir']
    const kitchen = {kind: 'II', cardId: 'aegis-zaloha'}
    const options = edit(lost, {team}, 'options')
    assert.equal(options.result.options.length, 6)
    assert.ok(options.result.options.every(c => c.kind === 'II'))
    const changed = edit(lost, {team, kitchen})
    assert.deepEqual(changed.state.economy, lock(first, team, {kitchen}))
    assert.equal(changed.result.points, 2)
    assert.deepEqual(changed.result.board.life, [24,15,32])
    assert.deepEqual(changed.result.deck.filter(c => c.tier === 'II').map(c => c.slot), ['g'])
    const won = step(changed, 'win', {life: [1,2,3]})
    assert.equal(won.reason, 'first-win')
    assert.equal(won.state.economy.points, boss === 9 ? 2 : 4)
    assert.equal(won.state.economy.wins.filter(w => w.kitchen).length, 1)
  }
})

test('all 120 B3 trios retain the original nine positions on a supplied model deal', () => {
  const first = win(start('points', FIRST_RESCUES), 2, [5,4,3])
  const lost = model(lock(first, core, {}))
  assert.equal(trios.length, 120)
  for (const team of trios) {
    const revised = edit(lost, {team})
    assert.equal(revised.reason, 'revised')
    const {board, deck} = revised.result
    assert.deepEqual([...board.hand,...board.pile], perm.map(i => deck[i].slot))
    assert.equal(board.rng, 12345)
    assert.deepEqual(revised.state.economy, lock(first, team, {}))
    const back = edit(step(revised, 'loss'), {team: core})
    assert.deepEqual(back.state.entry, lost.state.entry)
    assert.deepEqual(back.state.economy, lost.state.economy)
  }
})

test('model announcement can retarget but cannot reroll, rewrite HP or leak references', () => {
  const first = win(start('points'), 2, [0,4,0], 'elixir')
  const lost = model(lock(first, sub, {}), {target: [0], intent: {turn: 1}, startLife: 62})
  const team = ['aegis','chronos','elixir']
  reject(lost, {team}, 'invalid-announcement')
  reject(lost, {team}, 'invalid-announcement', 'confirm', () => ({target: [1]}))
  reject(lost, {team}, 'invalid-announcement', 'confirm',
    () => ({target: [2], intent: {}, rng: 99}))
  reject(lost, {team}, 'invalid-announcement', 'confirm', () => { throw Error('missing intent') })
  const intent = {turn: 1}
  const announce = (board, ids) => {
    const target = ids.indexOf('elixir')
    board.life[0] = 100
    board.hand.length = 0
    board.rng = 0
    ids[0] = 'ember'
    return {target: [target], intent}
  }
  const changed = edit(lost, {team}, 'confirm', announce)
  intent.turn++
  const b = changed.result.board
  assert.deepEqual([b.life, b.startLife, b.target, b.intent, b.hand.length, b.rng],
    [[24,16,32],72,[2],{turn: 1},5,12345])
  assert.deepEqual(changed.result.battle.team, team)
  const back = edit(step(changed, 'loss'), {team: sub})
  assert.deepEqual(back.state.entry, lost.state.entry)
})

test('no prior stop, wrong phase, invalid payload, duplicate and stale confirmations fail atomically', () => {
  const opening = beginAttempt(start(), {campaignNo: 1, boss: 1, seed: 47, team: core}, dealt(47, 'Elixir').s)
  reject(step(opening, 'loss'), {}, 'no-intermission')
  const {attempt} = keeper(hydra(47, 'Elixir'), 0, orderFor('chrono-rez'))
  reject(attempt, {}, 'wrong-phase')
  const lost = step(attempt, 'loss')
  for (const extra of [{seed: 1},{board: {}},{life: [99,99,99]},{orders: [swap]},
    {roster: 'model'},{points: 5},{boss: 2},{origin: {}},{rescued: 'oracle'}]) {
    reject(lost, extra, 'invalid-request')
  }
  reject(lost, {order: swap}, 'invalid-request', 'options')
  reject(lost, {order: {...swap, cost: 0}}, 'invalid-order')
  reject(lost, {order: swap, kitchen: {kind: 'heal'}}, 'invalid-kitchen')
  for (const team of [null, [], ['aegis','aegis','ember'], ['aegis','chronos','oracle'], [...core].reverse()]) {
    reject(lost, {team}, 'unavailable-team')
  }
  const changed = edit(lost, {order: swap})
  reject(changed, {ticket: lost.result.ticket, order: swap}, 'stale-attempt')
  reject(step(changed, 'loss'), {ticket: lost.result.ticket}, 'stale-attempt')
  const next = step(changed, 'loss')
  reject(next, {ticket: {...next.result.ticket, campaignNo: 2}}, 'stale-attempt')
  for (const damage of [
    s => { s.origin.economy.health.aegis.hp-- },
    s => { s.origin.board.rng++ },
    s => { delete s.origin },
    s => { s.economy.claims.length = 0 }
  ]) {
    const copy = reload(next.state)
    damage(copy)
    assert.deepEqual(reviseAttempt(copy, {type: 'options', ticket: next.result.ticket}),
      {state: null, result: null, reason: 'invalid-state'})
  }
})

test('preview is disposable and only the confirmed trio participates in the next reward', () => {
  const first = win(start('choice', FIRST_RESCUES), 1, [25,15,12])
  const paid = lock(first, core, {orders: [orderFor('chrono-rez')]})
  const lost = model(paid)
  const request = {type: 'preview', team: [...sub], order: orderFor('ember-formula', [...sub]),
    ticket: lost.result.ticket}
  const copy = reload({lost, request})
  const preview = reviseAttempt(lost.state, request)
  const changed = reviseAttempt(lost.state, {...request, type: 'confirm'})
  assert.deepEqual({lost, request}, copy)
  assert.deepEqual(preview.state, lost.state)
  assert.deepEqual({...changed.state.entry, plan: changed.result.plan}, preview.result)
  preview.result.board.hand.length = 0
  preview.state.economy.health.aegis.hp = 1
  changed.result.board.life.fill(0)
  request.order.team.reverse()
  assert.deepEqual(lost, copy.lost)
  const won = step(changed, 'win', {life: [15,11,8]})
  assert.equal(won.reason, 'first-win')
  assert.deepEqual(won.state.economy.wins.map(w => w.participants), [core,sub])
  const fresh = rewardOptions(won.state.economy, sub)
  assert.equal(fresh.boss, 2)
  assert.ok(fresh.options.some(({order}) => order.cardId === 'elixir-obnova'))
  const next = model(lock(won.state.economy, sub, {orders: [orderFor('elixir-obnova',sub)]}))
  const updated = edit(next, {order: orderFor('chrono-rez',sub)})
  assert.deepEqual(updated.state.economy.claims, [
    {after: 1, order: orderFor('ember-formula',sub)},
    {after: 2, order: orderFor('chrono-rez',sub)}
  ])
})

test('a trio without a continuing winner cannot retain a claim or create a spare choice', () => {
  const first = win(start('choice', FIRST_RESCUES), 1, [25,15,12])
  const paid = lock(first, core, {orders: [orderFor('chrono-rez')]})
  const lost = model(paid, {intent: {first: 'initial'}})
  const reserves = FIRST_RESCUES.slice(0,3)
  const announce = (board, team) => ({intent: {first: team[0], parent: board.intent.first}})
  const options = edit(lost, {team: reserves}, 'options')
  assert.deepEqual(options.result.options, [])
  reject(lost, {team: reserves}, 'outside-team')
  const empty = edit(lost, {team: reserves, order: null}, 'confirm', announce)
  assert.deepEqual(empty.state.economy.claims, [])
  const again = step(empty, 'loss')
  reject(again, {team: core}, 'choice-required')
  const choice = {team: sub, order: orderFor('ember-formula', sub)}
  const changed = edit(again, choice, 'confirm', announce)
  const direct = edit(lost, choice, 'confirm', announce)
  assert.deepEqual(changed.state.entry, direct.state.entry)
  assert.deepEqual(changed.state.economy, direct.state.economy)
  assert.deepEqual(changed.state.economy.claims, [{after: 1, order: choice.order}])
})
