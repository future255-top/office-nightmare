import {test} from 'node:test'
import assert from 'node:assert/strict'
import {byId, cardsForHero} from '../b2-cards.mjs'
import {trios} from '../b3-parties.mjs'
import {applyBattle, buyCard, createRewards, deckFor, openShop} from './rewards.mjs'
import * as prize from '../k27-rewards.mjs'
import * as campaign from '../../../v2/campaign/path.mjs'
import {afterHydra} from '../b4-controls.mjs'

const base = ['aegis', 'chronos', 'ember']
const noAegis = ['elixir', 'chronos', 'ember']
const reload = value => JSON.parse(JSON.stringify(value))
const victory = (boss, seed = 47) => ({
  type: 'confirm', campaignNo: 1, boss, seed, outcome: 'win', participants: base
})
function earned(n, unlock = 'open', lastTeam = base, policy = 'origin') {
  let state = openShop(createRewards(1, 'points'), unlock, policy)
  for (let boss = 1; boss <= n; boss++) {
    const participants = boss === n ? lastTeam : base
    state = applyBattle(state, {...victory(boss), participants}).state
  }
  return state
}
const upgrade = (cardId, tier, team = base) => ({campaignNo: 1, cardId, tier, team})
const swap = (cardId, replace, team = base) => ({...upgrade(cardId, 'I', team), replace})
const second = upgrade('chrono-rez', 'II')
const third = upgrade('chrono-rez', 'III')
const extra = swap('chrono-uzavierka', 'chrono-posun')

function purchase(state, order, cost, warning = null) {
  const before = structuredClone({state, order})
  const preview = buyCard(state, order, 'preview')
  assert.equal(preview.reason, 'preview')
  assert.deepEqual(preview.state, before.state)
  const paid = buyCard(state, order, 'confirm')
  assert.equal(paid.reason, 'purchased')
  assert.deepEqual(paid.result, preview.result)
  assert.equal(paid.result.cost, cost)
  assert.equal(paid.result.warning, warning)
  assert.equal(paid.state.points, state.points - cost)
  assert.deepEqual({state, order}, before)
  return reload(paid.state)
}

function rejected(state, order, reason) {
  const before = structuredClone(state)
  for (const type of ['preview', 'confirm']) {
    assert.deepEqual(buyCard(state, order, type), {state: before, reason, result: null})
    assert.deepEqual(state, before)
  }
}

test('I → II → III costs 1 then 2, never skips, repeats or exceeds III', () => {
  const start = earned(1)
  rejected(start, third, 'invalid-tier')
  const ii = purchase(start, second, 1)
  rejected(ii, second, 'invalid-tier')
  rejected(ii, third, 'insufficient-points')
  rejected(ii, extra, 'insufficient-points')
  const more = applyBattle(ii, victory(2)).state
  assert.equal(more.points, 3)
  const iii = purchase(more, third, 2)
  assert.equal(iii.points, 1)
  assert.deepEqual(deckFor(iii, base)[3], {id: 'chrono-rez', tier: 'III'})
  rejected(iii, third, 'max-tier')
  rejected(iii, second, 'max-tier')
  assert.deepEqual(applyBattle(iii, victory(1, 200)).state, iii)
})

test('the same savings first buy III before boss 3, 4 or 5 depending on the rule', () => {
  // Buy II after Hydra and try to buy III after each subsequent fight.
  // The kitchen contributes zero points. Its own choice is out of scope.
  for (const [unlock, expected] of [
    ['open',            [[2, 'purchased', 1]]],
    ['dashboard',       [[2, 'tier-locked', 3], [3, 'purchased', 1]]],
    ['after-dashboard', [[2, 'tier-locked', 3], [3, 'tier-locked', 3], [4, 'purchased', 3]]]
  ]) {
    let state = purchase(earned(1, unlock), second, 1)
    for (const [boss, reason, balance] of expected) {
      state = applyBattle(state, victory(boss)).state
      const step = buyCard(state, third, 'confirm')
      assert.equal(step.reason, reason)
      assert.equal(step.state.points, balance)
      state = reload(step.state)
    }
    assert.equal(deckFor(state, base)[3].tier, 'III')
  }
  // An unrelated win or a repeat cannot stand in for the missing third boss.
  let partial = purchase(earned(2, 'dashboard'), second, 1)
  for (const boss of [1, 2, 4]) partial = applyBattle(partial, victory(boss)).state
  rejected(partial, third, 'tier-locked')
})

test('NEW replaces one slot at I even after a paid upgrade, then upgrades normally', () => {
  const ii = purchase(earned(4), upgrade('chrono-posun', 'II'), 1)
  const old = deckFor(ii, base)
  const traded = purchase(ii, extra, 2)
  const expected = structuredClone(old)
  expected[4] = {id: 'chrono-uzavierka', tier: 'I'}
  assert.equal(traded.points, 3)
  assert.deepEqual(deckFor(traded, base), expected)
  rejected(traded, extra, 'invalid-swap')
  rejected(traded, swap('chrono-uzavierka', 'chrono-rez'), 'already-equipped')
  rejected(traded, upgrade('chrono-posun', 'III'), 'not-equipped')
  const better = purchase(traded, upgrade('chrono-uzavierka', 'II'), 1)
  const best = purchase(better, upgrade('chrono-uzavierka', 'III'), 2)
  assert.equal(best.points, 0)
  assert.deepEqual(deckFor(best, noAegis)[4], {id: 'chrono-uzavierka', tier: 'III'})
  rejected(best, second, 'insufficient-points')
})

test('all 120 B3 trios × 9 swaps preserve size and owner, with 180 last-attack blocks', () => {
  const onlyAttack = ['aegis-duplicity', 'elixir-korekcia', 'oracle-zle-znamenie',
    'aurora-usvit', 'nexus-pulz']
  const onlyShield = ['elixir-obnova', 'oracle-suhvezdie', 'volt-hromozvod', 'nox-ukryt']
  const noShield = ['chronos', 'ember', 'hex']
  let allowed = 0, blocked = 0, warned = 0
  for (const team of trios) {
    // All ten heroes are available for the eighth fight.
    const state = earned(8, 'open', team)
    const deck = deckFor(state, team)
    assert.equal(deck.length, 9)
    for (const [slot, old] of deck.entries()) {
      const owner = team[Math.floor(slot / 3)]
      const incoming = cardsForHero(owner).find(c => c.kind === 'additional')
      const order = swap(incoming.id, old.id, team)
      const step = buyCard(state, order, 'confirm')
      if (onlyAttack.includes(old.id)) {
        assert.equal(step.reason, 'last-attack')
        assert.deepEqual(step.state, state)
        blocked++
        continue
      }
      const last = onlyShield.includes(old.id) && team.every(id => id === owner || noShield.includes(id))
      assert.equal(step.reason, 'purchased')
      assert.equal(step.result.warning, last ? 'last-shield' : null)
      assert.equal(step.state.points, 10)
      const after = deckFor(reload(step.state), team)
      const expected = structuredClone(deck)
      expected[slot] = {id: incoming.id, tier: 'I'}
      assert.deepEqual(after, expected)
      assert.equal(new Set(after.map(s => s.id)).size, 9)
      allowed++
      if (last) warned++
    }
  }
  assert.deepEqual([allowed, blocked, warned], [900, 180, 12])
})

test('conditional shields and III effects change the warning for the actual team', () => {
  const removeShield = swap('elixir-autoobnova', 'elixir-obnova', noAegis)
  const start = earned(4, 'open', noAegis, 'latest')
  purchase(start, removeShield, 2, 'last-shield')
  purchase(start, {...removeShield, team: ['elixir', 'aegis', 'chronos']}, 2)
  const fire = purchase(start, swap('ember-makro', 'ember-formula', noAegis), 2)
  purchase(fire, removeShield, 2)
  const ii = purchase(start, upgrade('elixir-hodnoty', 'II', noAegis), 1)
  purchase(ii, removeShield, 2, 'last-shield')
  const iii = purchase(ii, upgrade('elixir-hodnoty', 'III', noAegis), 2)
  purchase(iii, removeShield, 2)
})

test('all 40 B2 cards reach III and keep it through a party change', () => {
  const reached = new Set()
  for (const hero of new Set(trios.flat())) {
    const team = trios.find(ids => ids.includes(hero))
    const start = earned(8, 'open', team, 'latest')
    const deck = cardsForHero(hero)
    for (const card of deck) {
      let state = start
      if (card.kind === 'additional') {
        const outgoing = deck.find(c => c.kind === 'base' && c.effect !== 'attack')
        const step = buyCard(start, swap(card.id, outgoing.id, team), 'confirm')
        assert.equal(step.reason, 'purchased')
        state = step.state
      }
      state = purchase(state, upgrade(card.id, 'II', team), 1)
      state = purchase(state, upgrade(card.id, 'III', team), 2)
      const other = trios.find(ids => ids !== team && ids.includes(hero))
      assert.equal(deckFor(state, other).find(s => s.id === card.id).tier, 'III')
      reached.add(card.id)
    }
  }
  assert.equal(reached.size, 40)
})

test('the four v21 lineups match all K2.7 swaps, blocks and warnings', () => {
  let valid = 0, blocked = 0, warnings = 0
  for (const teamId of [0, 1, 2, 3]) {
    const ui = prize.open({seed: 47, won: true, hp: [30, 30, 20]}, teamId, 'elixir')
    const team = prize.active(ui).map(index => prize.ids[index])
    const state = earned(2, 'open', team)
    const keys = deckFor(state, team).map(slot => byId.get(slot.id).key)
    for (const hero of team) {
      const cards = cardsForHero(hero)
      const incoming = cards.find(c => c.kind === 'additional')
      const options = prize.candidates({...ui, selected: incoming.key, replacing: true})
      for (const {key, locked, warning} of options) {
        const out = cards.find(c => c.key === key)
        const step = buyCard(state, swap(incoming.id, out.id, team), 'confirm')
        if (locked) {
          assert.equal(step.reason, 'last-attack')
          blocked++
        } else {
          assert.equal(step.reason, 'purchased')
          assert.equal(step.result.warning, warning ? 'last-shield' : null)
          assert.deepEqual(deckFor(step.state, team).map(s => byId.get(s.id).key),
            keys.map(k => k === key ? incoming.key : k))
          valid++
          if (warning) warnings++
        }
      }
    }
  }
  assert.deepEqual([valid, blocked, warnings], [30, 6, 1])
})

test('deal 47 matches the campaign equipment after a real II or NEW claim', () => {
  const {reward} = afterHydra(47)
  const start = earned(1)
  for (const [order, decision] of [
    [second, {kind: 'II', key: 'a'}],
    [extra, {kind: 'NEW', key: 'B', replace: 'r'}]
  ]) {
    const claimed = campaign.commitReward(reward, 0, decision)
    assert.equal(claimed.phase, '04a')
    const state = buyCard(start, order, 'confirm').state
    const keys = deckFor(state, base).map(s => ({key: byId.get(s.id).key, rank: s.tier === 'II' ? 2 : 1}))
    assert.deepEqual(keys, [0, 1, 2].flatMap(i => campaign.equipment(claimed, i)))
    assert.equal(claimed.claims.length, 1)
    assert.equal(state.points, decision.kind === 'II' ? 1 : 0)
  }
})

test('bad orders, cross-hero swaps and foreign campaigns cannot alter a balance', () => {
  const state = earned(2)
  for (const order of [null, {}, {...second, cost: 0}, {...second, tier: 'IV'},
    {...extra, replace: undefined, tier: 'II'}, upgrade('missing', 'II'),
    {...second, team: ['aegis', 'aegis', 'chronos']}, {...second, team: Array(3)}]) {
    rejected(state, order, 'invalid-order')
  }
  rejected(state, {...extra, replace: 'ember-formula'}, 'invalid-swap')
  rejected(state, {...extra, replace: 'missing'}, 'invalid-swap')
  rejected(state, swap('chrono-rez', 'chrono-posun'), 'invalid-swap')
  rejected(state, upgrade('elixir-obnova', 'II'), 'outside-team')
  rejected(state, {...second, campaignNo: 2}, 'campaign-mismatch')
  rejected(state, upgrade('chrono-uzavierka', 'II'), 'not-equipped')
  rejected(earned(0), second, 'insufficient-points')
  rejected(earned(10), second, 'campaign-ended')
  assert.equal(buyCard(state, second).reason, 'invalid-action')
})

test('a saved order cannot use future income or unlocks and a spent shop cannot be reset', () => {
  const baseState = createRewards(1, 'points')
  const legacy = applyBattle(baseState, victory(1)).state
  const stored = openShop(legacy, 'dashboard')
  assert.equal(stored.points, 2)
  assert.equal(legacy.shop, undefined)
  const ii = purchase(stored, second, 1)
  const keeper = applyBattle(ii, victory(2)).state
  const inbox = applyBattle(keeper, victory(3)).state
  const state = purchase(inbox, third, 2)
  assert.throws(() => openShop(state, 'open'), TypeError)
  assert.throws(() => openShop(legacy, 'bad'), TypeError)
  const choice = applyBattle(createRewards(1, 'choice'), victory(1)).state
  assert.throws(() => openShop(choice, 'open'), TypeError)
  rejected(choice, second, 'shop-closed')
  for (const corrupt of [
    s => s.points++, s => s.shop.orders[0].after = 0, s => s.shop.orders[1].after = 2,
    s => s.shop.orders[1].after = 4, s => s.shop.orders.reverse(), s => s.shop.orders.push(null),
    s => s.shop.orders[0].order.cardId = 'unknown', s => s.shop.unlock = 'bad', s => s.shop = null
  ]) {
    const bad = reload(state)
    corrupt(bad)
    const failure = {reason: 'invalid-state', state: null, result: null}
    assert.deepEqual(buyCard(bad, second, 'confirm'), failure)
    assert.deepEqual(applyBattle(bad, victory(4)), failure)
    assert.throws(() => deckFor(bad, base), TypeError)
  }
})

test('six ordinary wins fund exactly twelve II purchases across two teams without refilling on reload', () => {
  const other = ['oracle', 'elixir', 'nox']
  let state = earned(8, 'dashboard', other, 'veteran')
  assert.equal(state.points, 12)
  for (const [team, count] of [[base, 9], [other, 3]]) {
    for (const {id} of deckFor(state, team).slice(0, count)) {
      state = purchase(state, upgrade(id, 'II', team), 1)
    }
  }
  assert.equal(state.points, 0)
  assert.equal(state.shop.orders.length, 12)
  rejected(state, upgrade('elixir-obnova', 'II', other), 'insufficient-points')
  for (const boss of [8, 9, 10]) {
    state = reload(applyBattle(state, victory(boss, 101)).state)
    assert.equal(state.points, 0)
    assert.equal(deckFor(state, base).filter(s => s.tier === 'II').length, 9)
    assert.equal(deckFor(state, other).filter(s => s.tier === 'II').length, 3)
  }
})

test('preview, purchase, the returned deck and a sibling campaign share no mutable slots', () => {
  const original = earned(2)
  const order = structuredClone(second)
  const step = buyCard(original, order, 'confirm')
  const expected = reload(step.state)
  step.result.to.id = 'bad'
  order.team.pop()
  const deck = deckFor(step.state, base)
  deck[3].tier = 'III'
  assert.deepEqual(step.state, expected)
  assert.equal(deckFor(step.state, base)[3].tier, 'II')
  assert.equal(deckFor(original, base)[3].tier, 'I')
  assert.equal(deckFor(earned(2), base)[3].tier, 'I')
})
