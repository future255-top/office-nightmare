import {test} from 'node:test'
import assert from 'node:assert/strict'
import {firstRoutes} from '../b1-routes.mjs'
import {byId, cardsForHero} from '../b2-cards.mjs'
import {partyOptions} from '../b3-parties.mjs'
import {afterHydra} from '../b4-controls.mjs'
import * as p from '../../../v2/campaign/path.mjs'
import {rescuable} from '../../../v2/campaign/catalog.mjs'
import {action, context, names, outcome} from '../../../v2/live/combat.mjs'
import {hydraSteps, keeperSteps} from '../../../v2/live/replay.mjs'
import {applyBattle, buyCard, claimChoice, createRewards, deckFor, openShop, rewardOptions} from './rewards.mjs'

const core = ['aegis', 'chronos', 'ember']
const substitute = ['elixir', 'chronos', 'ember']
const policies = ['origin', 'latest', 'veteran']
const reload = s => JSON.parse(JSON.stringify(s))
const victory = (boss, participants = core) => ({
  type: 'confirm', campaignNo: 1, boss, seed: 47, outcome: 'win', participants
})
const win = (s, boss, team) => applyBattle(s, victory(boss, team)).state
function run(policy, count) {
  let s = policy === 'choice' ? createRewards(1, 'choice') :
    openShop(createRewards(1, 'points'), 'dashboard', policy)
  for (let boss = 1; boss <= count; boss++) s = win(s, boss)
  return s
}
const upgrade = (cardId, team, tier = 'II') => ({campaignNo: 1, team, cardId, tier})
const trade = (cardId, replace, team) => ({...upgrade(cardId, team, 'I'), replace})
const owners = view => [...new Set(view.options.map(o => byId.get(o.order.cardId).heroId))].sort()

function buy(state, order) {
  const snapshot = structuredClone(state)
  const preview = buyCard(state, order, 'preview')
  assert.deepEqual(preview.state, snapshot)
  const paid = buyCard(state, order, 'confirm')
  assert.equal(paid.reason, 'purchased')
  assert.deepEqual(paid.result, preview.result)
  assert.deepEqual(state, snapshot)
  return reload(paid.state)
}

test('the immediate claim requires a winner who continues, expires and cannot be copied', () => {
  const state = run('choice', 1)
  const view = rewardOptions(state, substitute)
  assert.deepEqual(owners(view), ['chronos', 'ember'])
  const heal = upgrade('elixir-obnova', substitute)
  const bench = upgrade('aegis-validacia', substitute)
  for (const type of ['preview', 'confirm']) {
    assert.deepEqual(claimChoice(state, 1, heal, type), {state, result: null, reason: 'ineligible-hero'})
    assert.equal(claimChoice(state, 1, bench, type).reason, 'outside-team')
    assert.equal(claimChoice(state, 1, {...heal, campaignNo: 2}, type).reason, 'campaign-mismatch')
  }
  const order = upgrade('chrono-rez', substitute)
  const preview = claimChoice(state, 1, order, 'preview')
  assert.deepEqual(preview.state, state)
  const paid = claimChoice(state, 1, order, 'confirm')
  assert.equal(paid.reason, 'claimed')
  assert.deepEqual(paid.result, preview.result)
  assert.equal(paid.result.cost, 0)
  const again = win(reload(paid.state), 1, substitute)
  assert.equal(claimChoice(again, 1, upgrade('ember-formula', substitute), 'confirm').reason, 'no-choice')
  assert.equal(rewardOptions(again, core).reason, 'no-choice')
  const keeper = win(again, 2, substitute)
  assert.equal(claimChoice(keeper, 1, order, 'confirm').reason, 'stale-choice')
  assert.equal(claimChoice(keeper, 2, {...order, tier: 'III'}, 'confirm').reason, 'tier-locked')
  assert.equal(claimChoice(keeper, 2, heal, 'confirm').reason, 'claimed')
  assert.equal(claimChoice(win(state, 2), 1, order, 'confirm').reason, 'stale-choice')
  for (const boss of [3, 6, 9, 10]) {
    const stop = run('choice', boss)
    assert.equal(rewardOptions(stop, core).options.length, 0)
    assert.equal(claimChoice(stop, boss, order, 'confirm').reason, 'no-choice')
  }
})

function compareWithCampaign(reward, state) {
  const keys = new Map([...byId.values()].map(c => [c.key, c.id]))
  for (const t of p.teams(reward)) {
    const team = p.partyFor(reward, t).map(n => n.toLowerCase())
    const view = rewardOptions(state, team)
    assert.deepEqual(owners(view), p.eligible(reward, t).map(i => names[i].toLowerCase()).sort())
    const actual = view.options.map(({order}) => [order.cardId, order.replace ?? ''].join('/')).sort()
    const expected = []
    for (const i of p.eligible(reward, t)) {
      for (const offer of p.offers(reward, t, i)) {
        const choices = offer.kind === 'II' ? [''] : p.changeable(reward, offer.key).map(c => keys.get(c.key))
        for (const out of choices) expected.push(keys.get(offer.key) + '/' + out)
      }
    }
    assert.deepEqual(actual, expected.sort())
  }
}

test('v21 deal 47 matches both offers, including every legal swap and the changed Keeper team', () => {
  let game = p.next(p.next(p.choose(p.next(p.fresh()), 'Elixir', 47)))
  let state = run('choice', 0)
  for (const [moves, key, card] of [[hydraSteps, 'a', 'chrono-rez'], [keeperSteps, 'l', 'elixir-obnova']]) {
    const {run: battle} = game
    const participants = p.partyFor(game).map(n => n.toLowerCase())
    const ctx = context(battle)
    const s = moves.reduce((s, move) => action(ctx, s, move).after, battle.s)
    assert.equal(outcome(s), 'win')
    game = p.saveTurn(game, {...battle, s})
    while (p.films.includes(game.phase)) game = p.next(game)
    state = win(state, s.b + 1, participants)
    compareWithCampaign(game, state)
    game = p.commitReward(game, 1, {kind: 'II', key})
    state = reload(claimChoice(state, s.b + 1, upgrade(card, substitute), 'confirm').state)
    assert.equal(state.claims.length, game.claims.length)
    game = p.next(game)
  }
  assert.equal(game.phase, 'done')
  assert.deepEqual(deckFor(state, substitute).filter(s => s.tier === 'II').map(s => s.id),
    ['elixir-obnova', 'chrono-rez'])
})

test('v21 forced substitutions on deals 1027 and 1028 preserve the rights of returning winners', () => {
  for (const [seed, count] of [[1027, 1], [1028, 2]]) {
    const {reward} = afterHydra(seed, 'Elixir', 'firstTwo')
    assert.equal(p.teams(reward).length, count)
    const state = applyBattle(run('choice', 0), {...victory(1), seed}).state
    compareWithCampaign(reward, state)
  }
})

test('all seven v21 first rescues match the resulting deck for every concrete upgrade and swap', () => {
  const state = run('choice', 1)
  let upgrades = 0, swaps = 0
  for (const rescue of rescuable) {
    const {reward} = afterHydra(47, rescue)
    compareWithCampaign(reward, state)
    for (const t of p.teams(reward)) {
      const team = p.partyFor(reward, t).map(n => n.toLowerCase())
      for (const {order} of rewardOptions(state, team).options) {
        const key = byId.get(order.cardId).key
        const decision = order.replace ? {key, kind: 'NEW', replace: byId.get(order.replace).key} : {key, kind: 'II'}
        const game = p.commitReward(reward, t, decision)
        const step = claimChoice(state, 1, order, 'confirm')
        assert.equal(game.phase, '04a')
        assert.equal(step.reason, 'claimed')
        const ids = p.partyFor(game).map(name => names.indexOf(name))
        const deck = deckFor(reload(step.state), team)
        assert.deepEqual(deck.map(s => ({key: byId.get(s.id).key, rank: s.tier === 'I' ? 1 : 2})),
          ids.flatMap(i => p.equipment(game, i)))
        if (order.replace) swaps++
        else upgrades++
      }
    }
  }
  assert.deepEqual([upgrades, swaps], [81, 72])
})

test('all seven rescue routes exclude the late recruit until a win, then compare actual spending', () => {
  for (const route of firstRoutes) {
    const late = route[6]
    const team = [late, 'chronos', 'ember']
    const matches = t => team.every(id => t.members.includes(id))
    assert(!partyOptions(route, 6).some(matches))
    assert(partyOptions(route, 7).some(matches))
    const id = cardsForHero(late)[0].id
    const order = upgrade(id, team)
    for (const policy of policies) {
      const start = run(policy, 7)
      assert.equal(start.points, 10)
      assert.equal(rewardOptions(start, team).available[late], 0)
      for (const event of [victory(7, team), {...victory(8, team), type: 'preview'},
        ...['active', 'draw', 'loss'].map(outcome => ({...victory(8, team), outcome}))]) {
        const unchanged = applyBattle(start, event).state
        assert.deepEqual(unchanged, start)
        assert.deepEqual(buyCard(unchanged, order, 'confirm'),
          {state: start, reason: 'ineligible-points', result: null})
      }
      const after = win(start, 8, team)
      assert.equal(after.points, 12)
      assert.equal(rewardOptions(after, team).available[late], policy === 'origin' ? 2 : 12)
      const ii = buy(after, order)
      const iii = buyCard(ii, {...order, tier: 'III'}, 'confirm')
      if (policy === 'origin') {
        assert.deepEqual(iii, {state: ii, reason: 'ineligible-points', result: null})
        assert.equal(rewardOptions(ii, team).available[late], 1)
      } else {
        assert.equal(iii.reason, 'purchased')
        assert.equal(iii.state.points, 9)
        assert.deepEqual(iii.result.sources, [1, 2])
      }
    }
  }
})

test('a returning reserve cannot take the latest points earned without them', () => {
  for (const [policy, allowed] of [['origin', 2], ['latest', 0], ['veteran', 2]]) {
    const keeper = win(run(policy, 1), 2, substitute)
    const order = trade('aegis-sklad', 'aegis-validacia', core)
    assert.equal(rewardOptions(keeper, core).available.aegis, allowed)
    const result = buyCard(keeper, order, 'confirm')
    if (allowed === 0) {
      assert.deepEqual(result, {state: keeper, result: null, reason: 'ineligible-points'})
    } else {
      assert.deepEqual(result.result.sources, [1, 1])
      const after = reload(result.state)
      assert.equal(after.points, 2)
      assert.equal(rewardOptions(after, core).available.aegis, 0)
      assert.equal(buyCard(after, upgrade('aegis-zaloha', core), 'confirm').reason, 'ineligible-points')
    }
  }
})

test('unspent points stay with their source after mixed payments, other wins and a return', () => {
  const state = win(run('origin', 1), 2, substitute)
  const ii = buy(state, upgrade('chrono-rez', substitute))
  const mixed = trade('ember-makro', 'ember-formula', substitute)
  const step = buyCard(ii, mixed, 'confirm')
  assert.deepEqual(step.result.sources, [1, 2])
  const back = win(reload(step.state), 3, core)
  assert.deepEqual(rewardOptions(back, core).available, {aegis: 0, chronos: 1, ember: 1})
  assert.equal(buyCard(back, upgrade('aegis-validacia', core), 'confirm').reason, 'ineligible-points')
  assert.equal(buy(back, upgrade('chrono-prepocet', core)).points, 0)
})

test('120 legal follow-up teams on the same history distinguish origin, latest and veteran', () => {
  const teams = partyOptions(firstRoutes[0], 7)
  const last = ['nox', 'oracle', 'hex']
  assert.equal(teams.length, 120)
  for (const [policy, expectedEmpty] of [['choice', 35], ['origin', 4], ['latest', 35], ['veteran', 4]]) {
    const state = win(run(policy, 7), 8, last)
    let empty = 0
    for (const {members} of teams) {
      const view = rewardOptions(state, members)
      const eligible = members.filter(id => last.includes(id) ||
        (['origin', 'veteran'].includes(policy) && core.includes(id)))
      assert.deepEqual(owners(view), eligible.sort())
      if (!eligible.length) {
        assert.equal(view.reason, 'no-eligible-card')
        empty++
      }
    }
    assert.equal(empty, expectedEmpty)
  }
})

test('no eligible card preserves points even when the sole continuing hero has all three cards at III', () => {
  const team = ['chronos', 'elixir', 'nox']
  let state = buy(run('origin', 8), trade('chrono-uzavierka', 'chrono-posun', core))
  for (const id of ['chrono-rez', 'chrono-uzavierka', 'chrono-prepocet']) {
    state = buy(state, upgrade(id, core))
    state = buy(state, upgrade(id, core, 'III'))
  }
  assert.equal(state.points, 1)
  const view = rewardOptions(state, team)
  assert.equal(view.available.chronos, 1)
  assert.equal(view.reason, 'no-eligible-card')
  assert.deepEqual(view.options, [])
  const after = win(reload(state), 9, team)
  assert.equal(after.points, 1)
  assert.equal(buy(after, upgrade('aegis-validacia', core)).points, 0)
})

test('an exhausted immediate recipient cannot pass the offer to a recruit or save it for later', () => {
  let state = run('choice', 0)
  const orders = [trade('chrono-uzavierka', 'chrono-posun', core),
    ...['chrono-rez', 'chrono-uzavierka', 'chrono-prepocet'].map(id => upgrade(id, core))]
  for (let boss = 1; boss <= 7; boss++) {
    state = win(state, boss)
    if ([1, 2, 4, 5].includes(boss)) {
      const step = claimChoice(state, boss, orders.shift(), 'confirm')
      assert.equal(step.reason, 'claimed')
      state = reload(step.state)
    }
  }
  const team = ['chronos', 'elixir', 'nox']
  assert.equal(rewardOptions(state, team).reason, 'no-eligible-card')
  const next = win(state, 8, team)
  const order = upgrade('elixir-obnova', team)
  assert.equal(claimChoice(next, 7, order, 'confirm').reason, 'stale-choice')
  const paid = claimChoice(next, 8, order, 'confirm')
  assert.equal(paid.reason, 'claimed')
  assert.equal(rewardOptions(paid.state, team).reason, 'no-choice')
})

test('replay rejects forged eligibility, double claims and invalid policies without awarding anything', () => {
  const points = buy(run('origin', 1), upgrade('chrono-rez', core))
  const choice = claimChoice(run('choice', 1), 1, upgrade('chrono-rez', core), 'confirm').state
  const fake = upgrade('elixir-obnova', substitute)
  for (const input of [points, choice]) {
    const invalid = reload(input)
    const entries = invalid.shop?.orders ?? invalid.claims
    entries[0].order = fake
    assert.deepEqual(applyBattle(invalid, victory(2)), {state: null, result: null, reason: 'invalid-state'})
    assert.throws(() => rewardOptions(invalid, substitute), TypeError)
  }
  const twice = reload(choice)
  twice.claims.push({after: 1, order: upgrade('ember-formula', core)})
  twice.wins.push(win(choice, 2).wins[1])
  assert.equal(applyBattle(twice, victory(3)).reason, 'invalid-state')
  assert.throws(() => openShop(createRewards(1, 'points'), 'dashboard', 'free'), TypeError)
  const legacy = reload(points)
  delete legacy.shop.policy
  assert.deepEqual(deckFor(legacy, core), deckFor(points, core))
  legacy.shop.policy = 'bad'
  assert.equal(applyBattle(legacy, victory(2)).reason, 'invalid-state')
  assert.throws(() => rewardOptions(points, ['aegis', 'aegis', 'ember']), TypeError)
})
