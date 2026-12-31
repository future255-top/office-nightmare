import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FIRST_RESCUES, validParties} from '../b1-routes.mjs'
import {byId} from '../b2-cards.mjs'
import {afterHydra} from '../b4-controls.mjs'
import {rescuable} from '../../../v2/campaign/catalog.mjs'
import * as p from '../../../v2/campaign/path.mjs'
import {retryRun} from '../../../v2/live/combat.mjs'
import {applyBattle, buyCard, claimChoice, createRewards, deckFor, openShop, prepareTeam,
  rewardOptions, withHealth} from './rewards.mjs'

const core = ['aegis', 'chronos', 'ember']
const sub = ['aegis', 'elixir', 'ember']
const left = ['elixir', 'chronos', 'ember']
const right = ['aegis', 'chronos', 'elixir']
const reload = value => JSON.parse(JSON.stringify(value))
const win = (boss, participants = core) => ({
  type: 'confirm', campaignNo: 1, boss, seed: 1028, participants, outcome: 'win'
})
function recovered(life, reserves = [], mode = 'points', boss = 1) {
  const start = withHealth(createRewards(1, mode), reserves)
  return applyBattle(start, win(boss), {life}).state
}
const request = (team, orders = []) => ({campaignNo: 1, boss: 1, type: 'confirm', team, orders})
const upgrade = (team, cardId = 'chrono-rez') => ({campaignNo: 1, team, cardId, tier: 'II'})
const hp = (state, team) => team.map(id => state.health[id].hp)
const preview = (state, req) => prepareTeam(state, {...req, type: 'preview'})

test('K2.9 uses every required substitute before allowing a return, without exceeding recovery targets', () => {
  for (const [reserves, team, expected, emergency, rest] of [
    [[], core, [22, 16, 14], ['chronos', 'ember'], []],
    [['elixir'], right, [28, 16, 32], ['chronos'], ['ember']],
    [['elixir'], sub, [28, 32, 14], ['ember'], ['chronos']],
    [['elixir', 'hex'], ['hex', 'elixir', 'aegis'], [29, 34, 30], [], ['chronos', 'ember']]
  ]) {
    const state = recovered([12, 0, 0], reserves)
    const snapshot = reload(state)
    const req = request(team)
    const view = preview(state, req)
    const locked = prepareTeam(state, req)
    assert.equal(view.reason, 'preview')
    assert.deepEqual(view.state, snapshot)
    assert.equal(locked.reason, 'team-confirmed')
    assert.deepEqual(locked.result, view.result)
    assert.deepEqual(locked.result.emergency, emergency)
    assert.deepEqual(locked.result.rest, rest)
    assert.deepEqual(hp(locked.state, team), expected)
    assert.equal(locked.state.points, 2)
    assert.deepEqual(state, snapshot)
    assert.deepEqual(prepareTeam(reload(locked.state), req),
      {state: locked.state, reason: 'team-locked', result: null})
    if (reserves.length) assert.equal(preview(state, request(core)).reason, 'unavailable-team')
  }
})

test('all rosters from 3 to 10, seven survivor masks, every trio and every forced slot order', () => {
  const legal = [0, 0, 0]
  let rejected = 0, forced = 0
  for (let n = 0; n <= 7; n++) {
    const trios = validParties(FIRST_RESCUES, n)
    for (let mask = 1; mask <= 7; mask++) {
      const life = core.map((_, i) => mask & (1 << i) ? 5 : 0)
      const state = recovered(life, FIRST_RESCUES.slice(0, n))
      const fallen = core.filter((_, i) => !life[i])
      const required = Math.max(0, fallen.length - n)
      for (const trio of trios) {
        const ids = trio.map(h => h.id)
        const returns = ids.filter(id => fallen.includes(id))
        if (returns.length !== required) {
          assert.deepEqual(prepareTeam(state, request(ids)), {state, result: null, reason: 'unavailable-team'})
          rejected++
          continue
        }
        legal[required]++
        const orders = required ? [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]] : [[0,1,2]]
        for (const slots of orders) {
          const team = slots.map(i => ids[i])
          const step = prepareTeam(state, request(team))
          assert.equal(step.reason, 'team-confirmed')
          assert.deepEqual(step.result.rows.map(r => r.id), team)
          assert.deepEqual(step.result.emergency, team.filter(id => fallen.includes(id)))
          assert.deepEqual(step.result.rest.sort(), fallen.filter(id => !team.includes(id)).sort())
          if (required) forced++
          for (const row of step.result.rows) {
            const recipient = returns.includes(row.id)
            const due = recipient ? 0 : [0, 2, 8][required]
            const before = state.health[row.id].hp
            assert.deepEqual([row.before, row.give, row.receive, row.hp],
              [before, due, recipient ? 4 : 0, before - due])
          }
          for (const [id, row] of Object.entries(state.health)) {
            if (!team.includes(id)) assert.deepEqual(step.state.health[id], row)
          }
        }
      }
    }
  }
  assert.deepEqual(legal, [1338, 9, 3])
  assert.deepEqual([rejected, forced], [960, 72])
})

test('short payments keep each donor alive and split an odd total in party order', () => {
  // Synthetic low donors exercise the floor. Normal victory healing leaves
  // a survivor with enough HP to cover both 4-HP contributions.
  const weak = recovered([0, 2, 0])
  weak.health.chronos.hp = 4
  for (const team of [core, [...core].reverse()]) {
    const step = prepareTeam(weak, request(team))
    const [first, donor, last] = step.result.rows
    assert.deepEqual([first.receive, donor.give, donor.hp, last.receive], [2, 3, 1, 1])
    assert.equal(first.hp, first.before - 2)
    assert.equal(last.hp, last.before - 3)
    assert.equal(prepareTeam(reload(step.state), request(team)).reason, 'team-locked')
  }
  const short = recovered([0, 2, 0], ['elixir'])
  short.health.elixir.hp = 1
  const step = prepareTeam(short, request(left))
  assert.deepEqual(hp(step.state, left), [1, 15, 12])
  assert.deepEqual(step.result.rows.map(r => [r.give, r.receive]), [[0, 0], [2, 0], [0, 2]])
})

test('v21 deals 1027 and 1028 match all Keeper entries, injury caps and retries across seven routes', () => {
  // Independent expected slot values. The six other rescues are not playable in v21.
  const targets = {
    1027: {0: [24,16,16], 2: [26,34,18]},
    1028: {0: [24,9,14], 1: [32,15,14], 3: [24,15,32]}
  }
  let teams = 0, upgrades = 0, swaps = 0
  for (const seed of [1027, 1028]) {
    for (const rescue of rescuable) {
      const {hydra, reward} = afterHydra(seed, rescue, 'firstTwo')
      assert.equal(hydra.result, 'win')
      const start = withHealth(createRewards(1, 'choice'))
      const state = applyBattle(start, {...win(1), seed}, {life: hydra.s.life, rescued: rescue.toLowerCase()}).state
      assert.deepEqual(hp(state, core), seed === 1027 ? [26,16,18] : [24,17,14])
      const options = p.teams(reward)
      for (const [i, team] of [core, left, sub, right].entries()) {
        const view = preview(state, {...request(team), roster: 'v21'})
        assert.equal(view.reason, options.includes(i) ? 'preview' : 'unavailable-team')
      }
      for (const i of options) {
        const team = p.partyFor(reward, i).map(name => name.toLowerCase())
        teams++
        for (const {order} of rewardOptions(state, team).options) {
          const key = byId.get(order.cardId).key
          const decision = order.replace ? {key, kind: 'NEW', replace: byId.get(order.replace).key} : {key, kind: 'II'}
          const game = p.next(p.commitReward(reward, i, decision))
          assert.equal(game.phase, 'keeper')
          const req = {...request(team, [order]), roster: 'v21'}
          const view = preview(state, req)
          const step = prepareTeam(reload(state), req)
          assert.equal(step.reason, 'team-confirmed')
          assert.deepEqual(view.state, state)
          assert.deepEqual(step.result, view.result)
          assert.deepEqual(hp(step.state, team), targets[seed][i])
          assert.deepEqual(step.result.rows.map(r => r.hp), game.run.s.life)
          assert.deepEqual(step.result.rows.map(r => r.cap), game.run.max)
          assert.deepEqual(retryRun(game.run, game.pool).s.life, hp(step.state, team))
          assert.equal(step.state.claims.length, 1)
          assert.deepEqual(prepareTeam(reload(step.state), req).state, step.state)
          if (order.replace) swaps++
          else upgrades++
        }
      }
    }
  }
  assert.deepEqual([teams, upgrades, swaps], [15, 126, 112])
})

test('model reserves can cover the same wound that still needs a return in v21', () => {
  const state = recovered([4, 0, 7], ['oracle'])
  const replacement = ['aegis', 'oracle', 'ember']
  assert.equal(prepareTeam(state, request(core)).reason, 'unavailable-team')
  const model = prepareTeam(state, request(replacement))
  assert.deepEqual(hp(model.state, replacement), [26,30,18])
  assert.deepEqual(model.result.rest, ['chronos'])
  const live = prepareTeam(state, {...request(core), roster: 'v21'})
  assert.deepEqual(hp(live.state, core), [24,16,16])
  const second = applyBattle(live.state, win(2), {life: [20,10,8]})
  assert.equal(second.reason, 'first-win')
  assert.equal(prepareTeam(second.state, {...request(core), boss: 2, roster: 'v21'}).reason, 'unavailable-team')
})

test('card orders and HP are atomic, including no spend, multiple purchases and late rejection', () => {
  const initial = openShop(recovered([0,2,0], ['elixir']), 'dashboard')
  const snapshot = reload(initial)
  const first = upgrade(left), second = upgrade(left, 'ember-formula')
  const req = request(left, [first, second])
  for (const [bad, reason] of [
    [upgrade(left, 'elixir-obnova'), 'ineligible-points'],
    [upgrade(right), 'order-team-mismatch'],
    [{...second, campaignNo: 2}, 'campaign-mismatch'],
    [first, 'invalid-tier']
  ]) {
    const order = request(left, [first, bad])
    for (const type of ['preview', 'confirm']) {
      assert.deepEqual(prepareTeam(initial, {...order, type}), {state: snapshot, result: null, reason})
    }
  }
  const saved = prepareTeam(initial, request(left))
  const view = preview(initial, req)
  const locked = prepareTeam(initial, req)
  assert.deepEqual(initial, snapshot)
  assert.deepEqual(view.state, snapshot)
  assert.deepEqual(view.result, locked.result)
  assert.deepEqual(saved.state.health, locked.state.health)
  assert.deepEqual([saved.state.points, locked.state.points], [2,0])
  assert.deepEqual(locked.result.purchases.map(p => p.sources), [[1],[1]])
  assert.equal(deckFor(reload(locked.state), left).filter(c => c.tier === 'II').length, 2)
  assert.equal(rewardOptions(saved.state, left).reason, 'team-locked')
  assert.equal(buyCard(saved.state, first, 'confirm').reason, 'team-locked')
  assert.equal(prepareTeam(saved.state, request(right)).reason, 'team-locked')
  const earlier = buyCard(initial, first, 'confirm').state
  assert.equal(prepareTeam(earlier, request(right)).reason, 'order-team-mismatch')
  assert.deepEqual(prepareTeam(earlier, request(left, [second])).state, locked.state)
  req.team = right
  view.result.rows[0].hp = 1
  assert.deepEqual(locked.state.entry.team, left)
  assert.deepEqual(hp(locked.state, left), [32,15,14])
})

test('a pending choice needs a legal card, unless the new trio has no eligible winner', () => {
  const state = recovered([0,2,0], ['elixir'], 'choice')
  assert.equal(preview(state, request(left)).result.needsChoice, true)
  assert.equal(prepareTeam(state, request(left)).reason, 'choice-required')
  assert.equal(prepareTeam(state, request(core, [upgrade(core)])).reason, 'unavailable-team')
  assert.equal(prepareTeam(state, request(left, [upgrade(left, 'elixir-obnova')])).reason, 'ineligible-hero')
  assert.equal(prepareTeam(state, request(left, [upgrade(left), upgrade(left)])).reason, 'no-choice')
  const locked = prepareTeam(state, request(left, [upgrade(left, 'ember-formula')])).state
  assert.equal(claimChoice(locked, 1, upgrade(left), 'confirm').reason, 'team-locked')
  assert.deepEqual(hp(locked, left), [32,15,14])
  const bench = ['oracle', 'elixir', 'hex']
  const fresh = recovered([4,0,7], bench, 'choice')
  const step = prepareTeam(fresh, request(bench))
  assert.equal(step.reason, 'team-confirmed')
  assert.equal(step.result.needsChoice, false)
  assert.equal(prepareTeam(reload(step.state), request(bench)).reason, 'team-locked')
})

test('a paid entry survives loss, draw, repeated win and reload until a matching next win', () => {
  const state = recovered([0,2,0], ['elixir'])
  const life = [22,6,0]
  assert.equal(applyBattle(state, win(2, left), {life}).reason, 'team-required')
  assert.equal(applyBattle(state, win(2, core), {life}).reason, 'team-required')
  const paid = prepareTeam(state, request(left)).state
  for (const [event, reason] of [
    [win(1), 'repeat-win'], [win(3, left), 'entry-mismatch'],
    [win(2, ['chronos', 'elixir', 'ember']), 'entry-mismatch'],
    [win(2, right), 'entry-mismatch'], [{...win(2, left), type: 'preview'}, 'preview'],
    ...['loss','active','draw'].map(outcome => [{...win(2, left), outcome}, outcome])
  ]) {
    const step = applyBattle(reload(paid), event, {life})
    assert.deepEqual(step, {state: paid, result: null, reason})
    assert.deepEqual(hp(step.state, left), [32,15,14])
    assert.equal(prepareTeam(step.state, request(left)).reason, 'team-locked')
  }
  const won = applyBattle(reload(paid), win(2, left), {life})
  assert.equal(won.reason, 'first-win')
  assert.equal(won.state.points, 4)
  assert(!Object.hasOwn(won.state, 'entry'))
  assert(!Object.hasOwn(won.state, 'transfer'))
  assert.deepEqual(won.state.health.aegis, {hp: 24, wound: true, down: false})
  assert.deepEqual(won.state.health.ember, {hp: 14, wound: true, down: true})
  assert.equal(prepareTeam(won.state, request(left)).reason, 'stale-win')
  const next = prepareTeam(won.state, {...request(right), boss: 2})
  assert.equal(next.reason, 'team-confirmed')
  assert.deepEqual(next.result.rest, ['ember'])
  assert.deepEqual(next.result.emergency, [])
  assert.deepEqual(hp(next.state, right), [24,19,28])
  // A forced return carries no postponed bench obligation after survival.
  const alive = applyBattle(paid, win(2, left), {life: [22,6,3]}).state
  assert.deepEqual(alive.health.ember, {hp: 16, wound: false, down: false})
  assert.equal(prepareTeam(alive, {...request(left), boss: 2}).reason, 'team-confirmed')
})

test('invalid inputs, other campaigns, kitchens and the finale cannot charge a party', () => {
  const state = recovered([0,2,0])
  const req = request(core)
  for (const [bad, reason] of [
    [null, 'invalid-request'], [{...req, fee: 0}, 'invalid-request'], [{...req, orders: 1}, 'invalid-request'],
    [{...req, type: 'apply'}, 'invalid-request'], [{...req, campaignNo: 2}, 'campaign-mismatch'],
    [{...req, boss: 2}, 'stale-win'], [{...req, roster: 'other'}, 'unavailable-team'],
    ...[left, null, [], Array(3), [...core, 'hex'], ['aegis','aegis','ember']].map(t => [request(t), 'unavailable-team'])
  ]) assert.deepEqual(prepareTeam(state, bad), {state, result: null, reason})
  const noHealth = applyBattle(createRewards(1, 'points'), win(1)).state
  assert.equal(prepareTeam(noHealth, req).reason, 'health-required')
  for (const boss of [3,6,9,10]) {
    const stop = recovered([0,2,0], [], 'points', boss)
    assert.deepEqual(prepareTeam(stop, {...req, boss}),
      {state: stop, result: null, reason: boss === 10 ? 'campaign-ended' : 'kitchen'})
  }
})

test('JSON restore rejects inconsistent payments, slots, purchases and stale entries', () => {
  const state = recovered([0,2,0], ['elixir'], 'choice')
  const req = request(left, [upgrade(left)])
  const locked = prepareTeam(state, req).state
  for (const damage of [
    s => s.entry = null, s => s.entry.boss++, s => s.entry.roster = 'unknown',
    s => s.entry.team = core, s => s.entry.team.reverse(), s => s.transfer.pop(),
    s => delete s.entry, s => delete s.transfer, s => s.transfer[0].give = 0,
    s => s.transfer[2].receive++, s => s.transfer[1].before++, s => s.health.chronos.hp--, s => s.health.ember.hp = 18,
    s => s.claims[0].order.team = right, s => delete s.claims, s => delete s.health
  ]) {
    const bad = reload(locked)
    damage(bad)
    assert.deepEqual(prepareTeam(bad, req), {state: null, result: null, reason: 'invalid-state'})
  }
})
