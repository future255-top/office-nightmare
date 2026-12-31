import {test} from 'node:test'
import assert from 'node:assert/strict'
import {byId, byName} from '../b1-heroes.mjs'
import {cardsForHero} from '../b2-cards.mjs'
import {FIRST_RESCUES, firstRoutes} from '../b1-routes.mjs'
import {begin, resolveCard, ultimate} from '../b3-abilities.mjs'
import {partyOptions} from '../b3-parties.mjs'
import {afterHydra} from '../b4-controls.mjs'
import * as p from '../../../v2/campaign/path.mjs'
import {action, context, outcome} from '../../../v2/live/combat.mjs'
import {hydraSteps, keeperSteps} from '../../../v2/live/replay.mjs'
import {createRewards, withHealth, applyBattle, buyCard, claimChoice, openShop, prepareTeam} from './rewards.mjs'
import {combatVitals} from './recovery.mjs'

const core = ['aegis', 'chronos', 'ember']
const sub = ['aegis', 'elixir', 'ember']
const reload = value => JSON.parse(JSON.stringify(value))
const start = (mode = 'points') => withHealth(createRewards(1, mode))
const win = (boss, participants = core) => ({
  type: 'confirm', campaignNo: 1, seed: 47, boss, outcome: 'win', participants
})
const full = ids => ids.map(id => byId.get(id).maxHp)
function finishKitchen(state, boss, team, kitchen) {
  const step = prepareTeam(state, {type: 'confirm', campaignNo: 1, boss, team, kitchen})
  assert.equal(step.reason, 'team-confirmed')
  return step.state
}

function unlocked(route = FIRST_RESCUES) {
  let state = start()
  for (const [i, rescued] of route.entries()) {
    state = applyBattle(state, win(i + 1), {life: full(core), rescued}).state
    if ([3, 6].includes(i + 1)) state = finishKitchen(state, i + 1, core, {kind: 'heal'})
  }
  return state
}

test('recovery and earnings commit together, with the original maximum and upward rounding', () => {
  const state = start()
  const event = win(1)
  const report = {life: [27, 0, 28], rescued: 'elixir'}
  const before = structuredClone({state, event, report})
  const step = applyBattle(state, event, report)
  assert.equal(step.reason, 'first-win')
  assert.deepEqual(step.result.recovery, [
    {id: 'aegis', before: 27, restored: 11, hp: 38, cap: 48},
    {id: 'chronos', before: 0, restored: 16, hp: 16, cap: 24},
    {id: 'ember', before: 28, restored: 0, hp: 28, cap: 28}
  ])
  assert.equal(step.state.points, 2)
  assert.deepEqual(step.state.health.elixir, {hp: 34, down: false, wound: false})
  assert.deepEqual(step.state.health.chronos, {hp: 16, down: true, wound: true})
  assert.deepEqual({state, event, report}, before)
  assert.deepEqual(applyBattle(state, event, report), step)
  step.result.recovery[0].hp = 0
  report.life[1] = 9
  assert.equal(step.state.health.aegis.hp, 38)
  assert.equal(step.state.health.chronos.hp, 16)
  assert.deepEqual(step.state.wins[0].participants, core)
  assert.throws(() => withHealth(step.state), TypeError)
})

test('all ten heroes, every legal finishing HP, healthy and injured, match independent expectations', () => {
  // Fixed B1 HP, expected K2.9 cap and target on a fall. Expected gains
  // use the unhealed remainder, independently of the production function.
  const table = {
    chronos: [32, 24, 16], aegis: [48, 36, 24], ember: [28, 21, 14],
    elixir: [34, 26, 17], oracle: [30, 23, 15], hex: [29, 22, 15],
    aurora: [34, 26, 17], volt: [30, 23, 15], nexus: [32, 24, 16], nox: [27, 21, 14]
  }
  const base = unlocked()
  const counts = [0, 0]
  for (const [id, [max, cap, target]] of Object.entries(table)) {
    const others = Object.keys(table).filter(other => other !== id)
    const team = [id, ...others.slice(0, 2)]
    // Keep one continuing ally eligible for II at stop 9. Rest would
    // erase the wound whose entire HP range is being tested at boss 10.
    const reserves = others.slice(1, 4)
    const fallen = applyBattle(base, win(8, team), {life: [0, ...full(team.slice(1))]}).state
    const afterNine = applyBattle(fallen, win(9, reserves), {life: full(reserves)}).state
    const cardId = cardsForHero(team[2]).find(c => c.kind === 'base').id
    const rested = finishKitchen(afterNine, 9, team, {kind: 'II', cardId})
    assert.deepEqual(rested.health[id], {hp: target, wound: true, down: false})
    for (const [initial, boss, limit] of [[base, 8, max], [rested, 10, cap]]) {
      assert.equal(combatVitals(initial.health).maxHp[id], limit)
      for (let hp = 0; hp <= limit; hp++) {
        const step = applyBattle(initial, win(boss, team), {life: [hp, ...full(team.slice(1))]})
        assert.equal(step.reason, 'first-win')
        const expected = max - Math.floor((max - hp) / 2)
        assert.deepEqual(step.state.health[id], {hp: expected, wound: hp === 0, down: hp === 0})
        assert.equal(step.result.recovery[0].restored, expected - hp)
        assert.equal(combatVitals(step.state.health).maxHp[id], hp === 0 ? cap : max)
        counts[Number(initial === rested)]++
      }
    }
  }
  assert.deepEqual(counts, [334, 256])
})

test('all 120 B3 trios, six slot orders and seven survivor masks recover by ID', () => {
  const base = unlocked()
  const teams = partyOptions(FIRST_RESCUES, 7, {health: base.health})
  const orders = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]]
  let count = 0
  for (const {members} of teams) {
    for (const order of orders) {
      const team = order.map(i => members[i])
      for (let mask = 1; mask <= 7; mask++) {
        const life = [1, 8, 17].map((hp, i) => mask & (1 << i) ? hp : 0)
        const step = applyBattle(base, win(8, team), {life})
        assert.equal(step.reason, 'first-win')
        for (const [id, row] of Object.entries(step.state.health)) {
          const i = team.indexOf(id)
          if (i < 0) assert.deepEqual(row, base.health[id])
          else {
            const expected = Math.floor((byId.get(id).maxHp + life[i] + 1) / 2)
            assert.deepEqual(row, {hp: expected, wound: !life[i], down: !life[i]})
          }
        }
        count++
      }
    }
  }
  assert.equal(count, 5040)
})

test('a bench victory clears down but not the wound, B3 healing respects the cap until survival', () => {
  const first = applyBattle(start(), win(1), {life: [48, 0, 28], rescued: 'elixir'}).state
  const options = state => partyOptions(FIRST_RESCUES, 1, {health: state.health})
  assert.deepEqual(options(first).map(t => [...t.members].sort()), [[...sub].sort()])
  const next = applyBattle(first, win(2, sub), {life: [40, 30, 20]}).state
  assert.equal(options(next).length, 4)
  assert.deepEqual(next.health.chronos, {hp: 16, wound: true, down: false})
  const team = ['elixir', 'chronos', 'ember']
  const battle = begin(team, {...combatVitals(next.health), hand: ['l'], charge: 6})
  const card = resolveCard(battle, 'l', [{type: 'heal', target: 'chronos', amount: 7}])
  assert.equal(card.team[1].hp, 23)
  const healed = ultimate(card, 'elixir')
  assert.deepEqual([healed.team[1].hp, healed.team[1].max], [24, 24])
  const third = applyBattle(next, win(3, team), {life: healed.team.map(h => h.hp)})
  assert.equal(third.result.kind, 'kitchen')
  assert.equal(third.state.points, 4)
  assert.deepEqual(third.state.health.chronos, {hp: 28, wound: false, down: false})
  assert.equal(combatVitals(third.state.health).maxHp.chronos, 32)
  assert.deepEqual(third.state.health.aegis, next.health.aegis)
})

test('all seven B1 routes add full reserves once and keep each rescue out of the preceding battle', () => {
  for (const route of firstRoutes) {
    const state = unlocked(route)
    assert.equal(Object.keys(state.health).length, 10)
    assert.equal(state.points, 10)
    for (const [i, id] of route.entries()) {
      assert.deepEqual(state.health[id], {hp: byId.get(id).maxHp, wound: false, down: false})
      assert(!state.wins[i].participants.includes(id))
    }
  }
})

test('confirmation, retries, previews, losses, draws and reload cannot repeat or consume recovery', () => {
  for (const mode of ['points', 'choice']) {
    const first = applyBattle(start(mode), win(1), {life: [4, 0, 7]}).state
    const events = [
      [win(1), 'repeat-win'], [{...win(1), seed: 99}, 'repeat-win'],
      [{...win(2), type: 'preview'}, 'preview'], [{...win(2), campaignNo: 2}, 'campaign-mismatch'],
      ...['active', 'loss', 'draw'].map(outcome => [{...win(2), outcome}, outcome])
    ]
    for (const [event, reason] of events) {
      const life = ['loss', 'draw'].includes(reason) ? [0, 0, 0] : full(core)
      const step = applyBattle(reload(first), event, {life, rescued: 'elixir'})
      assert.deepEqual(step, {reason, state: first, result: null})
      step.state.health.chronos.hp = 1
      assert.equal(first.health.chronos.hp, 16)
    }
    const order = {campaignNo: 1, team: core, cardId: 'aegis-validacia', tier: 'II'}
    const paid = mode === 'choice' ? claimChoice(first, 1, order, 'confirm') :
      buyCard(openShop(first, 'dashboard'), order, 'confirm')
    assert.equal(paid.reason, mode === 'choice' ? 'claimed' : 'purchased')
    assert.deepEqual(paid.state.health, first.health)
    assert.deepEqual(applyBattle(reload(paid.state), win(1), {life: full(core)}).state, paid.state)
    const fresh = withHealth(createRewards(2, mode))
    assert.deepEqual(fresh.health.chronos, {hp: 32, wound: false, down: false})
  }
})

test('invalid end HP, false victories and unknown heroes grant neither recovery nor an economic reward', () => {
  assert.throws(() => withHealth(start()), TypeError)
  for (const ids of [['aegis'], ['unknown'], ['elixir', 'elixir'], Array(1)]) {
    assert.throws(() => withHealth(createRewards(1, 'points'), ids), TypeError)
  }
  const state = start()
  for (const report of [
    null, undefined, {}, {life: full(core), extra: 1}, {life: [2, 4, 6], rescued: 'aegis'},
    {life: [2, 4, 6], rescued: 'unknown'},
    ...[[0,0,0], [], [48,32], [1,2,3,4], [49,0,0], [1,33,1], [1,1,29], [-1,1,1],
      [1, , 1], ['1',1,1], [NaN,1,1], [1,1.5,2], [1,2,Infinity]].map(life => ({life}))
  ]) {
    assert.deepEqual(applyBattle(state, win(1), report), {state, result: null, reason: 'invalid-report'})
  }
  assert.equal(applyBattle(state, win(1, sub), {life: [1, 2, 3], rescued: 'elixir'}).reason, 'invalid-report')
  const injured = applyBattle(state, win(1), {life: [0, 2, 0]}).state
  for (const life of [[37, 1, 21], [36, 1, 22]]) {
    assert.deepEqual(applyBattle(injured, win(2), {life}), {state: injured, result: null, reason: 'invalid-report'})
  }
  assert.equal(applyBattle(createRewards(1, 'points'), win(1), {life: full(core)}).reason, 'invalid-report')
})

test('damaged health snapshots fail closed before another victory', () => {
  const state = applyBattle(start(), win(1), {life: [48, 0, 28], rescued: 'elixir'}).state
  for (const breakRow of [
    h => delete h.chronos, h => h.chronos.hp = 25, h => h.ember.hp = 0,
    h => h.chronos.down = false, h => h.elixir.wound = true, h => h.chronos.wound = false,
    h => h.aegis.max = 100, h => h.fake = h.ember, h => h.ember.wound = 'no',
    h => {for (const id of core) h[id] = {hp: 1, wound: true, down: true}}
  ]) {
    const bad = reload(state)
    breakRow(bad.health)
    assert.deepEqual(applyBattle(bad, win(2, sub), {life: full(sub)}),
      {state: null, result: null, reason: 'invalid-state'})
  }
})

test('deal 47 matches both actual v21 reward pools, including reserves and injured heroes', () => {
  let game = p.next(p.next(p.choose(p.next(p.fresh()), 'Elixir', 47)))
  let model = start('choice')
  for (const [moves, key, expected, target] of [
    [hydraSteps, 'a', [14, 21, 17], [31, 27, 23]],
    [keeperSteps, 'l', [0, 6, 0], [17, 19, 14]]
  ]) {
    const {run} = game
    const participants = p.partyFor(game).map(name => byName.get(name).id)
    const ctx = context(run)
    const s = moves.reduce((s, move) => action(ctx, s, move).after, run.s)
    assert.equal(outcome(s), 'win')
    assert.deepEqual(s.life, expected)
    const step = applyBattle(model, win(s.b + 1, participants),
      {life: s.life, rescued: s.b ? undefined : 'elixir'})
    assert.deepEqual(step.result.recovery.map(c => c.hp), target)
    game = p.saveTurn(game, {...run, s})
    while (p.films.includes(game.phase)) game = p.next(game)
    const team = p.partyFor(game, 1).map(name => byName.get(name).id)
    const order = {campaignNo: 1, team, cardId: s.b ? 'elixir-obnova' : 'chrono-rez', tier: 'II'}
    model = reload(claimChoice(step.state, s.b + 1, order, 'confirm').state)
    game = p.next(p.commitReward(game, 1, {kind: 'II', key}))
    const vitals = combatVitals(model.health)
    assert.deepEqual([...core, 'elixir'].map(id => ({
      hp: vitals.hp[id], max: byId.get(id).maxHp, wound: model.health[id].wound
    })), game.pool)
  }
  assert.equal(game.phase, 'done')
  assert.equal(model.health.aegis.hp, 31)
})

test('deals 1027 and 1028 match the intended HP before any emergency payment', () => {
  for (const [seed, before, target, limits] of [
    [1027, [4, 0, 7], [26, 16, 18], [48, 24, 28]],
    [1028, [0, 2, 0], [24, 17, 14], [36, 32, 21]]
  ]) {
    const {hydra} = afterHydra(seed, 'Elixir', 'firstTwo')
    assert.equal(hydra.result, 'win')
    assert.deepEqual(hydra.s.life, before)
    const step = applyBattle(start(), {...win(1), seed}, {life: hydra.s.life, rescued: 'elixir'})
    assert.deepEqual(step.result.recovery.map(row => row.hp), target)
    assert.deepEqual(step.result.recovery.map(row => row.cap), limits)
    assert.equal(step.state.health.elixir.hp, 34)
  }
})
