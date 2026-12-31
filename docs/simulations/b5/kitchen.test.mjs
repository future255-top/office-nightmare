import {test} from 'node:test'
import assert from 'node:assert/strict'
import {byId as heroes} from '../b1-heroes.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {byId as cards} from '../b2-cards.mjs'
import {trios} from '../b3-parties.mjs'
import {applyBattle, buyCard, claimChoice, createRewards, deckFor, kitchenOptions, openShop,
  prepareTeam, rewardOptions, withHealth} from './rewards.mjs'

const core = ['aegis', 'chronos', 'ember']
const sub = ['aegis', 'elixir', 'ember']
const heal = {kind: 'heal'}
const ii = (cardId = 'aegis-validacia') => ({kind: 'II', cardId})
const req = (boss, kitchen, team = core) => ({type: 'confirm', campaignNo: 1, boss, team, kitchen})
const win = (boss, participants = core) => ({
  type: 'confirm', campaignNo: 1, seed: 47, boss, participants, outcome: 'win'
})
const reload = value => JSON.parse(JSON.stringify(value))
const start = (mode = 'points', reserves = []) => withHealth(createRewards(1, mode), reserves)
const full = team => team.map(id => heroes.get(id).maxHp)
const hp = (s, team = core) => team.map(id => s.health[id].hp)
const tier = (s, id) => deckFor(s, core).find(slot => slot.id === id)?.tier
const upgrade = cardId => ({campaignNo: 1, team: core, cardId, tier: 'II'})
function clear(state, boss, team = core, life = full(team), rescued) {
  const step = applyBattle(state, win(boss, team), {life, rescued})
  assert.equal(step.reason, 'first-win')
  return step.state
}

function confirm(state, request) {
  const before = reload(state)
  const preview = prepareTeam(state, {...request, type: 'preview'})
  assert.equal(preview.reason, 'preview')
  assert.deepEqual(preview.state, before)
  const step = prepareTeam(reload(state), request)
  assert.equal(step.reason, 'team-confirmed')
  assert.deepEqual(step.result, preview.result)
  assert.deepEqual(state, before)
  assert.deepEqual(prepareTeam(reload(step.state), request),
    {state: step.state, result: null, reason: 'team-locked'})
  return step
}

test('all eight kitchen paths in both economies, ten bosses and exactly six ordinary rewards', () => {
  for (const mode of ['choice', 'points']) {
    for (let mask = 0; mask < 8; mask++) {
      let state = start(mode)
      const queue = deckFor(state, core).map(slot => slot.id)
      let stops = 0, upgraded = 0, ordinary = 0
      for (let boss = 1; boss <= 10; boss++) {
        const before = state.points
        const kitchen = [3,6,9].includes(boss)
        state = clear(reload(state), boss, core, kitchen ? [12,0,0] : [16,8,7])
        const last = state.wins.at(-1)
        assert.equal(state.wins.length, boss)
        if (kitchen) {
          assert.deepEqual([last.kind, last.points, last.offers], ['kitchen', 0, 0])
          assert.equal(rewardOptions(state, core).reason, 'kitchen')
          assert.equal(applyBattle(state, win(boss + 1), {life: [10,10,10]}).reason, 'kitchen-required')
          const rest = mask & (1 << stops++)
          const choice = rest ? heal : ii(queue.shift())
          const step = confirm(state, req(boss, choice))
          state = step.state
          if (!rest) upgraded++
          assert.equal(state.points, before)
          assert.deepEqual(hp(state), rest ? [48,32,28] : [22,16,14])
          assert.deepEqual(step.result.purchases, [])
          assert.deepEqual(kitchenOptions(state, core), [])
          assert.deepEqual(state.wins.at(-1).kitchen, {team: core, choice})
        } else {
          assert.deepEqual(kitchenOptions(state, core), [])
          if (boss === 10) {
            assert.equal(prepareTeam(state, req(10, heal)).reason, 'campaign-ended')
            assert.equal(last.kind, 'finale')
            continue
          }
          ordinary++
          assert.equal(prepareTeam(state, req(boss, heal)).reason, 'invalid-kitchen')
          const orders = mode === 'choice' ? [upgrade(queue.shift())] : []
          const step = prepareTeam(state, {campaignNo: 1, type: 'confirm', boss, team: core, orders})
          assert.equal(step.reason, 'team-confirmed')
          state = step.state
        }
        assert.equal(state.points, mode === 'points' ? ordinary * 2 : 0)
      }
      assert.equal(state.points, mode === 'points' ? 12 : 0)
      assert.equal(state.claims?.length ?? 0, mode === 'choice' ? 6 : 0)
      assert.deepEqual(state.wins.filter(w => w.kitchen).map(w => w.boss), [3,6,9])
      assert.equal(deckFor(reload(state), core).filter(s => s.tier === 'II').length,
        upgraded + (mode === 'choice' ? 6 : 0))
    }
  }
})

test('rest heals every unlocked hero, including an older wound on the bench, with no transfer', () => {
  const prior = clear(start('points', FIRST_RESCUES), 2, core, [2,0,7])
  const state = clear(prior, 3, sub, [0,6,0])
  assert.deepEqual(state.health.chronos, {hp: 16, wound: true, down: false})
  assert.deepEqual(kitchenOptions(state, core), [heal])
  const step = confirm(state, req(3, heal))
  assert.equal(Object.keys(step.result.healed).length, 10)
  assert.deepEqual(step.result.rest, [])
  assert.deepEqual(step.result.emergency, [])
  assert(step.result.rows.every(r => !r.give && !r.receive && r.hp === r.cap))
  for (const [id, hero] of heroes) {
    assert.deepEqual(step.state.health[id], {hp: hero.maxHp, wound: false, down: false})
  }
  assert.deepEqual(deckFor(step.state, core), deckFor(state, core))
  step.result.healed.elixir.hp = 1
  assert.equal(step.state.health.elixir.hp, 34)
  assert.equal(hp(state, sub)[1], 20)
  const other = confirm(state, req(3, ii('elixir-obnova'), ['elixir','hex','volt']))
  assert.deepEqual(other.state.health.chronos, state.health.chronos)
  assert.deepEqual(other.result.rest.sort(), ['aegis','ember'])
})

test('K2.9 shield 8 to 10 for one energy, no points spent and both returns paid exactly once', () => {
  const state = clear(start(), 3, core, [12,0,0])
  const step = confirm(state, req(3, ii()))
  assert.deepEqual(step.result.rows.map(r => [r.before,r.give,r.receive,r.hp,r.cap]),
    [[30,8,0,22,48], [16,0,4,16,24], [14,0,4,14,21]])
  const card = cards.get('aegis-validacia')
  assert.deepEqual([card.tiers[tier(state, card.id)].value, card.tiers[tier(step.state, card.id)].value,
    card.cost, step.state.points], [8,10,1,0])
  const after = clear(step.state, 4, core, [11,5,7])
  assert.equal(tier(after, card.id), 'II')
  assert.equal(after.points, 2)
  assert.deepEqual(hp(after), [30,19,18])
})

test('a rescue counts before picking the team, but earns no card for the preceding victory', () => {
  const state = clear(start(), 3, core, [12,0,0], 'elixir')
  assert.equal(prepareTeam(state, req(3, ii())).reason, 'unavailable-team')
  const right = ['aegis','chronos','elixir']
  for (const [team, rest, target] of [[sub, 'chronos', [28,32,14]], [right, 'ember', [28,16,32]]]) {
    const choices = kitchenOptions(state, team)
    assert.equal(choices.length, 7)
    assert(choices.filter(c => c.kind === 'II').every(c => cards.get(c.cardId).heroId !== 'elixir'))
    for (const id of ['elixir-obnova', rest === 'chronos' ? 'chrono-rez' : 'ember-formula']) {
      assert.equal(prepareTeam(state, req(3, ii(id), team)).reason, 'ineligible-card')
    }
    const step = confirm(state, req(3, ii(), team))
    assert.deepEqual(step.result.rest, [rest])
    assert.deepEqual(hp(step.state, team), target)
    assert.equal(step.state.health[rest].down, true)
    assert.equal(step.state.health[rest].wound, true)
  }
  assert.deepEqual(kitchenOptions(state, ['aegis','elixir','nox']), [])
  assert.equal(prepareTeam(state, req(3, heal, ['aegis','elixir','nox'])).reason, 'unavailable-team')
})

test('three stops, all 120 trios and seven survivor masks match an independent eligibility check', () => {
  let parties = 0, restOnly = 0, upgrades = 0
  for (const boss of [3,6,9]) {
    for (let mask = 1; mask <= 7; mask++) {
      const life = core.map((_, i) => mask & (1 << i) ? 5 : 0)
      const state = clear(start('points', FIRST_RESCUES), boss, core, life)
      for (const team of trios) {
        const choices = kitchenOptions(state, team)
        assert.deepEqual(choices[0], heal)
        // With ten unlocked heroes a fallen winner always has a substitute.
        const continuing = core.filter(id => team.includes(id))
        const available = continuing.every(id => life[core.indexOf(id)] > 0)
        const expected = [...cards.values()].filter(c => available && c.kind === 'base' &&
          continuing.includes(c.heroId)).map(c => c.id).sort()
        assert.deepEqual(choices.slice(1).map(c => c.cardId).sort(), expected)
        if (!expected.length) restOnly++
        parties++
        upgrades += expected.length
      }
    }
  }
  assert.deepEqual([parties, restOnly, upgrades], [2520, 1635, 3051])
})

test('replay keeps earlier exchanges, kitchen II and later paid III in their original order', () => {
  const extra = 'chrono-uzavierka'
  const out = 'chrono-posun'
  for (const mode of ['points','choice']) {
    const initial = start(mode)
    const first = clear(mode === 'points' ? openShop(initial, 'dashboard') : initial, 1)
    const swap = {campaignNo: 1, team: core, tier: 'I', cardId: extra, replace: out}
    const traded = mode === 'points' ? buyCard(first, swap, 'confirm') : claimChoice(first, 1, swap, 'confirm')
    assert.equal(tier(traded.state, extra), 'I')
    const stop = clear(clear(traded.state, 2), 3)
    assert.equal(prepareTeam(stop, req(3, ii(out))).reason, 'ineligible-card')
    assert(kitchenOptions(stop, core).some(c => c.cardId === extra))
    const {state} = confirm(stop, req(3, ii(extra)))
    assert.equal(state.points, mode === 'points' ? 2 : 0)
    const after = clear(reload(state), 4)
    assert.equal(tier(after, extra), 'II')
    assert.equal(tier(after, out), undefined)
    if (mode === 'points') {
      const paid = buyCard(after, {...upgrade(extra), tier: 'III'}, 'confirm')
      assert.equal(paid.reason, 'purchased')
      assert.deepEqual(paid.result.sources, [2,2])
      assert.equal(paid.state.points, 2)
      assert.equal(tier(reload(paid.state), extra), 'III')
    }
  }
})

test('saving without a shop preserves the free upgrade when the shop later opens', () => {
  const state = clear(clear(clear(start(), 1), 2), 3)
  const {state: paid} = confirm(state, req(3, ii()))
  assert.equal(paid.points, 4)
  const shop = openShop(clear(paid, 4), 'dashboard')
  assert.equal(tier(shop, 'aegis-validacia'), 'II')
  const later = clear(clear(shop, 5), 6)
  assert.equal(later.points, 8)
  assert.equal(prepareTeam(later, req(6, ii())).reason, 'ineligible-card')
  assert.equal(prepareTeam(later, req(3, heal)).reason, 'stale-win')
  const other = confirm(later, req(6, ii('chrono-rez')))
  assert.equal(other.state.points, 8)
  assert.equal(deckFor(other.state, core).filter(s => s.tier === 'II').length, 2)

  // The untracked B5.1b pricing study allows III before Dashboard. Here
  // the single kitchen decision postpones spending until the next reward.
  const first = clear(openShop(start(), 'dashboard'), 1)
  const order = upgrade('chrono-rez')
  const before = clear(buyCard(first, order, 'confirm').state, 2)
  const third = {...order, tier: 'III'}
  assert.equal(buyCard(before, third, 'confirm').reason, 'tier-locked')
  const kitchen = clear(before, 3)
  assert.equal(buyCard(kitchen, third, 'confirm').reason, 'kitchen')
  const locked = confirm(kitchen, req(3, heal)).state
  assert.equal(locked.points, 3)
  assert.equal(buyCard(locked, third, 'confirm').reason, 'team-locked')
  const dashboard = clear(locked, 4)
  const purchase = buyCard(dashboard, third, 'confirm')
  assert.equal(purchase.reason, 'purchased')
  assert.deepEqual([dashboard.points, purchase.state.points], [5,3])
})

test('no simultaneous shop, immediate claim, second benefit, deferred decision or duplicate', () => {
  for (const mode of ['points','choice']) {
    const base = start(mode)
    const first = clear(mode === 'points' ? openShop(base, 'dashboard') : base, 1)
    const stop = clear(clear(first, 2), 3, core, [12,0,0])
    const order = upgrade('aegis-validacia')
    assert.equal(claimChoice(stop, 3, order, 'confirm').reason, 'kitchen')
    assert.equal(buyCard(stop, order, 'confirm').reason, 'kitchen')
    for (const request of [
      req(3, {...heal, cardId: 'chrono-rez'}), req(3, null), req(3, [heal,ii()]),
      req(3, {kind: 'NEW'}), req(3, {kind: 'III', cardId: 'chrono-rez'}),
      req(3, ii('fake')), {...req(3, heal), orders: [order]}, {...req(3, ii()), orders: [order]}
    ]) {
      assert.deepEqual(prepareTeam(stop, request), {state: stop, result: null, reason: 'invalid-kitchen'})
    }
    assert.equal(prepareTeam(stop, {...req(3, heal), campaignNo: 2}).reason, 'campaign-mismatch')
    assert.equal(prepareTeam(stop, {...req(3, ii()), roster: 'v21'}).reason, 'unavailable-team')
    for (const kitchen of [heal, ii()]) {
      const {state} = confirm(stop, req(3, kitchen))
      const other = kitchen === heal ? ii() : heal
      assert.equal(prepareTeam(state, req(3, other)).reason, 'team-locked')
      for (const event of [{...win(3), seed: 1028}, {...win(4), type: 'preview'},
        {...win(4), outcome: 'loss'}, {...win(4), outcome: 'draw'}]) {
        assert.deepEqual(applyBattle(reload(state), event, {life: [0,0,0]}).state, state)
      }
      if (kitchen.kind === 'II') {
        assert.equal(applyBattle(state, win(4), {life: full(core)}).reason, 'invalid-report')
      }
      const next = clear(state, 4, core, [10,10,10])
      assert.equal(prepareTeam(next, req(3, other)).reason, 'stale-win')
      assert.deepEqual(applyBattle(next, win(3), {life: [10,10,10]}).state, next)
    }
  }
})

test('bad receipts, incomplete healing, injected orders and missing or stale kitchen history fail closed', () => {
  const base = openShop(start('points', ['elixir']), 'dashboard')
  const stop = clear(clear(clear(base, 1), 2), 3, core, [10,0,5])
  const healed = confirm(stop, req(3, heal)).state
  const raised = confirm(stop, req(3, ii(), sub)).state
  function corrupt(state, change) {
    const bad = reload(state)
    change(bad)
    assert.deepEqual(prepareTeam(bad, req(3, heal)), {state: null, result: null, reason: 'invalid-state'})
    assert.throws(() => deckFor(bad, core), TypeError)
  }
  corrupt(healed, s => s.health.elixir.hp--)
  corrupt(healed, s => s.health.aegis.hp--)
  corrupt(healed, s => s.wins[2].kitchen.choice.cardId = 'aegis-validacia')
  corrupt(raised, s => s.wins[2].kitchen.choice.cardId = 'elixir-obnova')
  corrupt(raised, s => s.wins[2].kitchen.choice.cardId = 'chrono-rez')
  corrupt(raised, s => s.wins[2].kitchen.team.reverse())
  corrupt(raised, s => delete s.wins[2].kitchen)
  corrupt(raised, s => {delete s.entry; delete s.transfer})
  corrupt(raised, s => {
    s.shop.orders.push({after: 3, order: {...upgrade('ember-formula'), team: sub}})
    s.points--
  })
  const after = clear(raised, 4, sub)
  corrupt(after, s => delete s.wins[2].kitchen)
  corrupt(after, s => s.wins[3].participants = core)
  corrupt(after, s => s.wins[3].boss = 5)
  corrupt(after, s => s.wins[0].kitchen = s.wins[2].kitchen)
})

test('all 40 equipped B2 cards can reach II, but a completed campaign cannot open a kitchen', () => {
  const checked = new Set()
  for (const id of heroes.keys()) {
    const team = [id, ...core.filter(x => x !== id).slice(0, 2)]
    const first = clear(start('choice', FIRST_RESCUES), 1, team)
    const trade = rewardOptions(first, team).options.find(({order}) =>
      order.replace && cards.get(order.cardId).heroId === id)
    assert(trade)
    const exchanged = claimChoice(first, 1, trade.order, 'confirm')
    assert.equal(exchanged.reason, 'claimed')
    for (const base of [first, exchanged.state]) {
      const stop = clear(clear(base, 2, team), 3, team)
      const equipped = deckFor(stop, team).filter(slot => cards.get(slot.id).heroId === id)
      assert.equal(equipped.length, 3)
      for (const slot of equipped) {
        const picked = prepareTeam(stop, req(3, ii(slot.id), team))
        assert.equal(picked.reason, 'team-confirmed')
        const deck = deckFor(reload(picked.state), team)
        assert.equal(deck.length, 9)
        assert.deepEqual(deck.filter(c => c.tier === 'II'), [{id: slot.id, tier: 'II'}])
        checked.add(slot.id)
      }
    }
  }
  assert.equal(checked.size, 40)
  const ended = clear(start(), 10)
  assert.deepEqual(applyBattle(ended, win(9), {life: [10,10,10]}),
    {state: ended, result: null, reason: 'campaign-ended'})
})
