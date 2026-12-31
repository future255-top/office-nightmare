import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as auditor from '../b4/auditor.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as sas from '../b4/sas.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginFragmentBattle, resolveFragmentCard, resolveFragmentUltimate, resolveFragmentTurn,
  beginLoadoutBattle, restoreLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate,
  resolveLoadoutTurn, exchangeLoadoutCard, resolveLoadoutMeetingTurn
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor']}
const attempt = {campaignId: 'A', battleId: 'return-8'}
const party = ['aegis', 'chronos', 'ember']
const options = capacity => [[], ...fragmentLoadouts({ledger, capacity})]
const audit = b => b.state.fragments.find(f => f.id === 'auditor')
const keys = b => audit(b).actions.map(a => a.key)
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const events = b => b.activations.map(e => e.id)
const shields = b => b.heroes.team.map(h => h.shield)
const json = value => JSON.parse(JSON.stringify(value))
const resume = (config, b) => restoreLoadoutBattle(config, json(b))
const cast = (config, b, key, ...parts) => resolveLoadoutCard(config, b, key, parts)
const ult = (config, b, id = 'aegis') => resolveLoadoutUltimate(config, b, id)
const end = (config, b, next, effects) => resolveLoadoutTurn(config, b, auditor, b.opening, effects, next)
const hit = amount => ({type: 'hit', amount})
const shield = (target, amount) => ({type: 'shield', target, amount})

function trial(selected, capacity = 3, bossId = 'auditor') {
  const plan = {ledger, capacity}
  if (bossId) plan.encounter = {...attempt, mode: 'challenge', bossId}
  const choice = {campaignId: 'A', selected, battleId: plan.encounter?.battleId}
  const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  assert.equal(ready.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, battleId: attempt.battleId, loadout: ready.after}
}

function start(config, overrides, ids = party) {
  const b = beginLoadoutBattle(config, ids, {boss: 168, maxBoss: 168, hand: ['a', 'r', 'v', 'd', 'w'], ...overrides})
  b.opening = {...auditor.start(b.heroes.team.map(h => h.hp)), boss: b.heroes.boss, before: b.heroes.boss}
  return b
}

const trio = trial(['auditor', 'hydra', 'dashboard'])
const choices = trial(['meeting', 'auditor', 'inbox'])
const attack = trial(['auditor', 'dashboard', 'query'])
const pair = (config, b) => cast(config, cast(config, b, 'a'), 'r')

test('B6.1s · all selections at each capacity with and without a third distinct ability', () => {
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const sets = options(capacity)
    counts.push([sets.length, sets.filter(ids => ids.includes('auditor')).length])
    for (const ids of sets) {
      const config = trial([...ids].reverse(), capacity)
      const b = start(config)
      const two = pair(config, b)
      assert.equal(b.heroes.energy, ids.includes('keeper') ? 5 : 4)
      assert.deepEqual(events(two), [])
      const three = cast(config, resume(config, two), 'v')
      const active = ids.includes('auditor')
      const extra = active && ids.includes('dashboard')
      assert.deepEqual(shields(three), active ? [extra ? 5 : 2, 2, 2] : [0, 0, 0])
      assert.deepEqual(events(three), active ? (extra ? ['auditor', 'dashboard'] : ['auditor']) : [])
      assert.deepEqual(audit(three)?.actions, active ?
        [{owner: 1, key: 'a'}, {owner: 1, key: 'r'}, {owner: 0, key: 'v'}] : undefined)
      const four = cast(config, resume(config, three), 'w')
      assert.deepEqual(events(four), [])
      assert.deepEqual(shields(four), shields(three))
      assert.equal(audit(four)?.triggeredAt, active ? 1 : undefined)
    }
  }
  assert.deepEqual(counts, [[9, 1], [37, 8], [93, 29]])
})

test('B6.1s · 6,696 independent shield, strip, echo, reflection and counter checks', () => {
  let checked = 0
  const orders = party.flatMap(first => party.filter(id => id !== first).map(second =>
    [first, second, party.find(id => id !== first && id !== second)]))
  for (const ids of options(3)) {
    const config = trial(ids)
    const hasAudit = ids.includes('auditor')
    for (const order of orders) for (const boss of [85, 84]) {
      const initial = start(config, {boss, charge: 6}, order)
      const second = end(config, initial, {hand: ['a', 'r'], energy: 6})
      for (const distinct of [2, 3]) for (let position = 0; position < 3; position++) {
        const sequence = ['a', distinct === 3 ? 'r' : 'a']
        sequence.splice(position, 0, '!0')
        const actions = sequence.map(key => ({owner: order.indexOf(key === '!0' ? 'aegis' : 'chronos'), key}))
        let b = second
        for (const key of sequence) {
          if (key === '!0') b = ult(config, b)
          else {
            // B7 can return a previously cast key to hand from the discard.
            if (!b.heroes.hand.includes(key)) b.heroes.hand.push(key)
            b = cast(config, b, key)
          }
        }
        const guard = order.map((_, i) => 8 + (hasAudit && distinct === 3 ? 2 : 0) +
          (ids.includes('dashboard') && i === 0 ? 3 : 0))
        const force = boss === 84 ? 10 : 8
        const strip = distinct === 3 ? 0 : 5
        const blocked = guard.map(n => Math.min(n - strip, force))
        const full = blocked.filter(n => n === force).length
        const echo = full * 4
        const reflected = Math.min(8, Math.floor(blocked.reduce((sum, n) => sum + n, 0) / 2))
        const counter = ids.includes('hydra') && full > 0
        assert.deepEqual(shields(b), guard)
        if (hasAudit) assert.deepEqual(audit(b).actions, actions)
        const step = end(config, b, {}, {perBlock: 4, actions: hasAudit ? undefined : actions})
        const r = step.result
        assert.deepEqual([r.strike.distinct, r.strike.repeats, r.interrupted], [distinct, 3 - distinct, distinct === 3])
        assert.deepEqual(r.stripped, [strip, strip, strip])
        assert.deepEqual(r.blocked, blocked)
        assert.deepEqual(r.loss, blocked.map(n => force - n))
        assert.deepEqual([r.fullBlocks, r.echo, r.reflected], [full, echo, reflected])
        assert.equal(step.heroes.boss, boss - echo - reflected - (counter ? 3 : 0))
        assert.deepEqual(events(step), counter ? ['hydra'] : [])
        checked++
      }
    }
  }
  assert.equal(checked, 6696)
})

test('B6.1s · a primary shield gets Dashboard before the team award, even off slot zero', () => {
  const b = pair(attack, start(attack, {ward: 8}))
  const before = json(b)
  const three = cast(attack, b, 'v', shield('ember', 8), hit(8))
  assert.deepEqual(three.activations, [
    {id: 'dashboard', turn: 1, target: 'ember', shield: 3},
    {id: 'query', turn: 1, power: 3, damage: 3},
    {id: 'auditor', turn: 1, targets: party, shield: 2}
  ])
  assert.deepEqual(shields(three), [2, 2, 13])
  assert.deepEqual([three.heroes.boss, three.heroes.ward], [165, 0])
  assert.deepEqual(keys(three), ['a', 'r', 'v'])
  assert.deepEqual(history(resume(attack, three)), {dashboard: 1, query: 1, auditor: 1})
  assert.deepEqual(b, before)
})

test('B6.1s · a lethal Query bonus suppresses both award and follow-up boost', () => {
  for (const boss of [1, 2, 3, 4]) {
    const b = pair(attack, start(attack, {ward: 8, boss}))
    const final = cast(attack, b, 'v', hit(8))
    const alive = boss > 3
    assert.deepEqual(events(final), alive ? ['query', 'auditor', 'dashboard'] : ['query'])
    assert.equal(final.heroes.boss, alive ? 1 : 0)
    assert.deepEqual(shields(final), alive ? [5, 2, 2] : [0, 0, 0])
    assert.deepEqual(keys(resume(attack, final)), ['a', 'r', 'v'])
    assert.deepEqual(history(final), {dashboard: alive ? 1 : null, query: 1, auditor: alive ? 1 : null})
  }
})

test('B6.1s · the first living recipient wins the bonus, with one caster and existing protection', () => {
  const b = start(trio, {hp: {aegis: 0}, hand: ['a', 'r', 'u']})
  b.heroes.team[2].shield = 7
  const three = cast(trio, pair(trio, b), 'u', hit(6), hit(4))
  assert.deepEqual(three.activations, [
    {id: 'auditor', turn: 1, shield: 2, targets: ['chronos', 'ember']},
    {id: 'dashboard', turn: 1, shield: 3, target: 'chronos'}
  ])
  assert.deepEqual(shields(three), [0, 5, 9])
  assert.deepEqual(audit(three).actions.map(a => a.owner), [1, 1, 1])
  assert.deepEqual(resume(trio, three), three)
})

test('B6.1s · Oracle reacts to a draw before the award, Volt hits and passives are not extra casts', () => {
  const ids = ['volt', 'oracle', 'ember']
  const b = start(attack, {charge: 6, ward: 6, fire: [3], hand: ['Volt-0', 'Volt-2'], pile: ['Oracle-0']}, ids)
  const one = ult(attack, b, 'volt')
  assert.deepEqual(events(one), ['query'])
  const two = cast(attack, resume(attack, one), 'Volt-0', hit(1), hit(1))
  assert.deepEqual(events(two), [])
  const three = cast(attack, two, 'Volt-2', {type: 'draw', amount: 1}, {type: 'burn', amount: 1})
  assert.deepEqual(three.heroes.round.triggered, ['oracle', 'ember', 'volt'])
  assert.deepEqual(events(three), ['dashboard', 'auditor'])
  assert.deepEqual(shields(three), [2, 7, 2])
  assert.deepEqual(keys(resume(attack, three)), ['!volt', 'Volt-0', 'Volt-2'])
  assert.equal(three.heroes.boss, 138)
})

test('B6.1s · one boss response, one log shared with B4, repeats retained after the award', () => {
  const first = pair(trio, start(trio))
  const second = end(trio, first, {hand: ['a', 'r', 'v', 'd']})
  assert.deepEqual(keys(second), [])
  assert.deepEqual(second.opening.recent, ['a', 'r'])
  const three = cast(trio, pair(trio, second), 'v')
  const four = cast(trio, three, 'd')
  const actions = json(audit(four).actions)
  const expected = end(trio, four)
  let calls = 0
  const model = {...auditor, resolve(...args) { calls++; return auditor.resolve(...args) }}
  const resolve = supplied => resolveLoadoutTurn(trio, four, model, four.opening, {actions: supplied})
  assert.deepEqual(resolve(actions), expected)
  assert.deepEqual([expected.result.strike.repeats, expected.result.strike.distinct], [2, 4])
  assert.deepEqual(expected.opening.recent, ['v', 'd'])
  assert.deepEqual([expected.opening.findings, audit(expected).triggeredAt], [2, 2])
  assert.deepEqual(keys(expected), [])
  for (const bad of [[], actions.slice().reverse(), actions.concat(actions), [{...actions[0], owner: 2}, ...actions.slice(1)]]) {
    assert.throws(() => resolve(bad), /Conflicting/)
  }
  assert.equal(calls, 1)
  assert.deepEqual(audit(four).actions, actions)
})

test('B6.1s · Inbox and Meeting preserve the actual two casts, only playing the carried card counts', () => {
  const b = start(choices, {pile: ['g', 'p']})
  const request = {...attempt, key: 'w', confirmed: true}
  const first = cast(choices, b, 'a')
  const swap = exchangeLoadoutCard(choices, first, request).step
  assert.deepEqual(keys(swap), ['a'])
  const two = cast(choices, resume(choices, swap), 'r')
  const next = {hand: ['v', 'd', 'a', 'p', 'w'], pile: ['r', 'g']}
  const carry = confirmed => resolveLoadoutMeetingTurn(choices, two, auditor, two.opening,
    {...request, key: 'g', turn: 1, confirmed}, {}, next)
  assert.deepEqual(carry(false), {reason: 'preview', step: null})
  assert.deepEqual(keys(two), ['a', 'r'])
  const {reason, step} = carry(true)
  assert.equal(reason, 'carried')
  assert.deepEqual([step.result.strike.distinct, step.opening.recent], [2, ['a', 'r']])
  assert.deepEqual(history(step), {inbox: 1, meeting: 1, auditor: null})
  assert.deepEqual(keys(step), [])
  assert.deepEqual(step.heroes.hand, ['g', 'v', 'd', 'a', 'p'])
  const play = cast(choices, resume(choices, step), 'g')
  assert.deepEqual(keys(play), ['g'])
  const three = cast(choices, cast(choices, play, 'v'), 'd')
  assert.deepEqual(events(three), ['auditor'])
  assert.deepEqual(shields(three), [2, 2, 2])
  assert.equal(audit(three).triggeredAt, 2)
  assert.equal(end(choices, three).result.strike.distinct, 3)
})

test('B6.1s · active shields can save SAS for a subsequent penalty', () => {
  const config = trial(['auditor', 'dashboard', 'sas'], 3, 'sas')
  const b = start(config, {boss: 160, maxBoss: 160})
  b.opening = sas.start(b.heroes.team.map(h => h.hp))
  const two = cast(config, cast(config, b, 'a'), 'v', shield('aegis', 8))
  const three = cast(config, two, 'r')
  const impact = current => resolveLoadoutTurn(config, current, sas, current.opening)
  const partial = impact(two)
  const full = impact(three)
  assert.deepEqual([shields(two)[0], partial.result.loss[0], partial.opening.macro], [11, 2, 0])
  assert.deepEqual(history(partial), {dashboard: 1, sas: 1, auditor: null})
  assert.deepEqual([shields(three)[0], full.result.loss[0], full.opening.macro], [13, 0, null])
  assert.deepEqual(history(full), {dashboard: 1, sas: null, auditor: 1})
  assert.deepEqual(keys(full), [])
  const later = impact(resume(config, full))
  assert.deepEqual(events(later), ['sas'])
  assert.equal(later.opening.overflow, null)
})

test('B6.1s · terminal losses and reflected draws retain the fallen caster and ultimate', () => {
  const alone = {hp: {aegis: 5, chronos: 0, ember: 0}, hand: ['v', 'd', 'g']}
  const charged = start(choices, {...alone, boss: 4, charge: 6})
  const draw = end(choices, ult(choices, charged))
  const three = cast(choices, cast(choices, cast(choices, start(choices, alone), 'v'), 'd'), 'g')
  const loss = end(choices, three)
  for (const [b, outcome, log] of [[draw, 'draw', ['!0']], [loss, 'loss', ['v', 'd', 'g']]]) {
    assert.equal(b.result.outcome, outcome)
    assert.equal(b.opening, null)
    assert.deepEqual(keys(resume(choices, b)), log)
    assert.deepEqual(b.result.loss, [5, 0, 0])
    assert.deepEqual(b.heroes.team.map(h => h.hp), [0, 0, 0])
    const corrupt = json(b)
    corrupt.result.loss[0] = 0
    assert.throws(() => resume(choices, corrupt), /owner/)
  }
  assert.equal(audit(draw).ultimateAt, 1)
  assert.equal(audit(loss).triggeredAt, 1)
})

test('B6.1s · lethal Hydra counter leaves the completed log and consumes no pending carry', () => {
  const config = trial(['meeting', 'hydra', 'auditor'], 3, 'hydra')
  const b = beginLoadoutBattle(config, party, {boss: 3, hand: ['a', 'r', 'v', 'w']})
  const three = cast(config, pair(config, b), 'v', shield('aegis', 11))
  const {reason, step} = resolveLoadoutMeetingTurn(config, three, hydra,
    {turn: 1, life: [48, 32, 28], before: 3}, {...attempt, turn: 1, key: 'w', confirmed: true})
  assert.equal(reason, 'finished')
  assert.deepEqual([step.result.outcome, step.heroes.boss], ['win', 0])
  assert.deepEqual(history(step), {hydra: 1, meeting: null, auditor: 1})
  assert.deepEqual(keys(resume(config, step)), ['a', 'r', 'v'])
  const fake = json(step)
  audit(fake).triggeredAt = null
  assert.throws(() => resume(config, fake), /history/)
})

test('B6.1s · round reset preserves the ultimate turn and prevents a second award', () => {
  const b = start(trio, {charge: 6})
  const three = ult(trio, pair(trio, b))
  const next = end(trio, resume(trio, three), {hand: ['v', 'd', 'w']})
  assert.deepEqual(audit(next), {id: 'auditor', triggeredAt: 1, actions: [], ultimateAt: 1})
  const later = cast(trio, cast(trio, cast(trio, resume(trio, next), 'v'), 'd'), 'w')
  assert.deepEqual(events(later), [])
  assert.deepEqual(shields(later), [0, 0, 0])
  assert.equal(end(trio, later).result.strike.distinct, 3)
  const missing = json(three)
  audit(missing).actions.pop()
  assert.throws(() => resume(trio, missing), /history/)
  const replay = json(next)
  audit(replay).actions.push({owner: 0, key: '!0'})
  assert.throws(() => resume(trio, replay), /ultimate history/)
  assert.throws(() => ult(trio, next), /Ulti/)
})

test('B6.1s · a story encounter with one slot matches the established Auditor path', () => {
  const config = trial(['auditor'], 1, null)
  const legacy = {...ledger, equipped: 'auditor'}
  const initial = {boss: 84, maxBoss: 168, charge: 6, hand: ['a', 'r']}
  const b = start(config, initial)
  const old = beginFragmentBattle(legacy, party, initial)
  const one = resolveFragmentCard(legacy, old, 'a', [hit(8)])
  const two = resolveFragmentCard(legacy, one, 'r', [])
  const three = resolveFragmentUltimate(legacy, two, 'aegis')
  const multi = ult(config, cast(config, cast(config, b, 'a', hit(8)), 'r'))
  assert.deepEqual(multi.heroes, three.heroes)
  assert.deepEqual(multi.activations, [three.activation])
  assert.deepEqual(audit(multi).actions, three.fragment.actions)
  const single = resolveFragmentTurn(legacy, three, auditor, b.opening)
  const next = end(config, multi)
  for (const key of ['heroes', 'result', 'opening']) assert.deepEqual(next[key], single[key])
  assert.deepEqual(audit(next).actions, single.fragment.actions)
})

test('B6.1s · preserve inputs on preview, bad casts, overflow and conflicting snapshots', () => {
  const two = pair(trio, start(trio))
  const original = json(two)
  const preview = cast(trio, two, 'v')
  assert.deepEqual(preview, cast(trio, resume(trio, two), 'v'))
  audit(preview).actions[0].owner = 2
  assert.throws(() => cast(trio, two, 'a'), /Karta/)
  assert.throws(() => cast(trio, two, 'v', shield('nox', 1)), /cieľ/)
  assert.throws(() => ult(trio, two), /Ulti/)
  assert.throws(() => resume(trial(['auditor', 'dashboard']), two), /Mismatched/)
  for (const amount of [Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER - 2]) {
    const bad = json(two)
    bad.heroes.team[0].shield = amount
    assert.throws(() => cast(trio, bad, 'v'), /shield total/)
    assert.equal(bad.heroes.team[0].shield, amount)
    assert.deepEqual(keys(bad), ['a', 'r'])
  }
  assert.deepEqual(two, original)
})

test('B6.1s · reject invalid logs, timestamps, forged ultimate, and rearmed Dashboard', () => {
  const two = pair(trio, start(trio))
  const [a, r] = audit(two).actions
  for (const patch of [{actions: null}, {actions: [a]}, {actions: [a, null]}, {actions: [a, {...r, owner: 0}]},
    {actions: [a, r, {owner: 0, key: '!0'}]}, {triggeredAt: 1}, {triggeredAt: 2}, {ultimateAt: 1}]) {
    const bad = json(two)
    Object.assign(audit(bad), patch)
    assert.throws(() => resume(trio, bad), RangeError)
  }
  const bad = json(two)
  bad.heroes.round.played = {chronos: 2, nox: 1}
  assert.throws(() => resume(trio, bad), /cast counts/)
  const spent = cast(trio, two, 'v')
  delete spent.activations
  spent.state.fragments.find(f => f.id === 'dashboard').triggeredAt = null
  assert.throws(() => resume(trio, spent), /Dashboard/)
  const early = ult(trio, start(trio, {charge: 6}))
  audit(early).actions = []
  assert.throws(() => resume(trio, early), /ultimate history/)
})

test('B6.1s · Thermal Fuse and Aegis ultimate at 84 HP, with the same actions for each loadout', () => {
  for (const [ids, guard, loss, blocks, hp] of [
    [['hydra'], [8, 8, 8], [2, 2, 2], 0, 65],
    [['hydra', 'dashboard'], [11, 8, 8], [0, 2, 2], 1, 58],
    [['hydra', 'auditor'], [10, 10, 10], [0, 0, 0], 3, 50],
    [['hydra', 'auditor', 'dashboard'], [13, 10, 10], [0, 0, 0], 3, 50]
  ]) {
    const config = trial(ids, ids.length)
    const b = start(config, {boss: 84, charge: 6, hand: []})
    const second = end(config, b, {hand: ['a', 'p']})
    const first = cast(config, second, 'a', hit(8))
    const fuse = cast(config, first, 'p', hit(3))
    const ready = ult(config, resume(config, fuse))
    const actions = [{owner: 1, key: 'a'}, {owner: 2, key: 'p'}, {owner: 0, key: '!0'}]
    const step = end(config, ready, {}, {perBlock: 4, actions})
    assert.deepEqual(shields(ready), guard)
    assert.equal(ready.heroes.boss, 73)
    assert.deepEqual(step.result.loss, loss)
    assert.deepEqual([step.result.strike.force, step.result.fullBlocks, step.result.echo, step.result.reflected],
      [10, blocks, 4 * blocks, 8])
    assert.equal(step.heroes.boss, hp)
    assert.deepEqual(resume(config, step), step)
  }
})
