import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {query, opening, intent, resolve} from './query.mjs'

const life = [48, 32, 28]
const state = (turn, hp = 156) => ({turn, life, before: hp, boss: hp})
const hand = ['v', 'a', 'u', 'p', 'w']

test('B4.1e · provisional profile and two complete cycles with casualties', () => {
  assert.deepEqual([query.status, query.maxHp, query.phaseAt], ['provisional', 156, 78])
  let s = state(1, query.maxHp)
  for (const [name, forces, remaining, pending] of [
    ['INNER JOIN', [11, 11, 0], [37, 21, 28], false],
    ['DELETE', [16, 0, 0], [21, 21, 28], true],
    ['ROLLBACK', [0, 0, 12], [21, 21, 16], false],
    ['INNER JOIN', [11, 11, 0], [10, 10, 16], false],
    ['DELETE', [0, 0, 16], [10, 10, 0], true],
    ['ROLLBACK', [12, 0, 0], [0, 10, 0], false]
  ]) {
    const r = resolve(s)
    assert.deepEqual(intent(s), r.strike)
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life, r.after.pendingDelete],
      [name, forces, remaining, pending])
    assert.equal(r.healed, 0)
    s = r.after
  }
  const end = resolve(s)
  assert.deepEqual([end.loss, end.outcome, intent(end.after)], [[0, 10, 0], 'loss', null])
})

test('B4.1e · all three announcements on both sides of 79/78', () => {
  for (const [hp, phase, join, del, back, cap] of [[79, 1, 11, 16, 12, 10], [78, 2, 13, 19, 15, 14]]) {
    for (const [turn, force, blockNeeded, healCap] of [[1, join, 0, 0], [2, del, 8, 0], [3, back, 0, cap]]) {
      const p = intent(state(turn, hp))
      assert.deepEqual([p.phase, p.force, p.blockNeeded, p.healCap], [phase, force, blockNeeded, healCap])
    }
  }
})

test('B4.1e · JOIN uses the two highest opening HP, stable ties and one weakening', () => {
  const s = {...state(1), life: [39, 31, 28], openingLife: [20, 20, 28], weak: true}
  const p = intent(s, {redirect: 1})
  assert.deepEqual([p.target, p.forces, p.spread], [[2, 0], [9, 0, 10], true])
  assert.deepEqual(intent(s, {weakPower: 4}).forces, [9, 0, 9])
  const r = resolve({...s, sh: [15, 0, 4]}, {perBlock: 3, reflectCap: 8})
  assert.deepEqual([r.blocked, r.loss, r.fullBlocks], [[9, 0, 4], [0, 0, 6], 1])
  assert.deepEqual([r.echo, r.reflected, r.after.boss, r.after.weak], [3, 6, 147, false])
})

test('B4.1e · JOIN conserves the pool for every pair, drops the vacant share for one survivor', () => {
  for (let mask = 1; mask < 8; mask++) for (const hp of [79, 78]) for (const reduction of [0, 3, 4]) {
    const life = [0, 1, 2].map(i => mask & (1 << i) ? 20 : 0)
    const s = {...state(1, hp), life, weak: !!reduction}
    const p = intent(s, {weakPower: reduction || 3})
    const pair = [0, 1, 2].filter(i => life[i]).slice(0, 2)
    const total = (hp === 79 ? 22 : 26) - reduction
    assert.deepEqual(p.target, pair)
    assert.equal(p.forces[pair[0]], Math.ceil(total / 2))
    assert.equal(p.forces.reduce((a, b) => a + b), pair.length === 2 ? total : Math.ceil(total / 2))
    assert.equal(p.spread, pair.length === 2)
  }
})

test('B4.1e · DELETE needs eight blocked on the actual recipient, even when weakened', () => {
  const s = {...state(2, 78), weak: true}
  for (const n of [0, 7, 8, 15, 16]) {
    const r = resolve({...s, sh: [18, 0, n]}, {redirect: 2, weakPower: 4})
    assert.deepEqual([r.strike.target, r.blocked, r.loss], [[2], [0, 0, Math.min(15, n)], [0, 0, Math.max(0, 15 - n)]])
    assert.deepEqual([r.strike.interrupted, r.interrupted, r.after.pendingDelete], [n >= 8, n >= 8, n < 8])
  }
  assert.deepEqual(intent({...s, life: [24, 0, 26]}, {redirect: 1}).target, [2])
})

test('B4.1e · DELETE persists across the phase change for one deal only', () => {
  const penalty = resolve({...state(2, 79), boss: 78, sh: [7, 0, 0]})
  assert.deepEqual([penalty.loss, penalty.strike.phase, intent(penalty.after).phase], [[9, 0, 0], 1, 2])
  for (let n = 0; n <= 5; n++) {
    const deal = hand.slice(0, n)
    const expected = {kept: n > 1 ? deal.slice(0, -1) : deal, removed: n > 1 ? deal.at(-1) : null}
    assert.deepEqual(opening(penalty.after, deal), expected)
    assert.deepEqual(opening(resolve(penalty.after).after, deal), {kept: deal, removed: null})
  }
  const spared = resolve({...state(2), sh: [8, 0, 0]})
  assert.deepEqual(opening(spared.after, hand), {kept: hand, removed: null})
})

test('B4.1e · no pending DELETE on lethal fire, retaliation or party defeat', () => {
  const s = {...state(2, 1), sh: [7, 0, 0]}
  const burned = resolve(s, {tick: 1})
  const reflected = resolve(s, {reflectCap: 3})
  const defeated = resolve({...s, life: [1, 0, 0]})
  assert.deepEqual([burned.strike, reflected.reflected, defeated.outcome], [null, 3, 'loss'])
  for (const r of [burned, reflected, defeated]) {
    assert.equal(r.after.pendingDelete, false)
    assert.throws(() => opening(r.after, hand), RangeError)
  }
})

test('B4.1e · deal 229, blocking 7 vs 8 changes the available response to ROLLBACK', () => {
  const ctx = context({})
  const deal = ctx.begin(229)
  assert.deepEqual(deal.hand, ['g', 'w', 'a', 'v', 'u'])
  for (const [shield, removed, losses, healed, remaining] of [
    [7, 'u', [8], 8, 100],
    [8, null, [8, 10], 0, 82]
  ]) {
    const s = resolve({...state(2, 100), sh: [shield, 0, 0]}).after
    const cards = opening(s, deal.hand)
    assert.equal(cards.removed, removed)
    const a = action(ctx, {...deal, hand: cards.kept, life: s.life}, 'a')
    const u = action(ctx, a.after, 'u')
    const actionLoss = [deal.boss - a.after.boss]
    if (u) actionLoss.push(a.after.boss - u.after.boss)
    assert.deepEqual(actionLoss, losses)
    const dealt = deal.boss - (u ?? a).after.boss
    const r = resolve({...s, boss: s.boss - dealt}, {actionLoss})
    assert.deepEqual([r.healed, r.after.boss, r.after.pendingDelete], [healed, remaining, false])
  }
})

test('B4.1e · deal 4, same cost, shield and damage, different interruption by order', () => {
  // Replay real casts, grouping all immediate hits of a card into one action.
  // Only the proposed Query model resolves the response.
  const ctx = context({})
  for (const [order, losses, healed, hp] of [
    ['avu', [8, 0, 11], 10, 91],
    ['vau', [0, 8, 11], 0, 81]
  ]) {
    let s = ctx.begin(4)
    assert.deepEqual(s.hand, hand)
    const actionLoss = []
    for (const key of order) {
      const cast = action(ctx, s, key)
      if (key === 'u') assert.deepEqual(cast.hits.map(hit => hit.lost), [10, 1])
      actionLoss.push(s.boss - cast.after.boss)
      s = cast.after
    }
    assert.deepEqual([actionLoss, s.e, s.sh, s.life], [losses, 0, [8, 0, 0], life])
    const r = resolve({...state(3, 100), boss: 100 - (s.before - s.boss), sh: s.sh}, {actionLoss})
    assert.deepEqual([r.interrupted, r.healed, r.after.boss, r.after.before, r.loss],
      [healed === 0, healed, hp, hp, [4, 0, 0]])
  }
})

test('B4.1e · ROLLBACK checks adjacency, keeps a completed break and resets next cycle', () => {
  const solo = {...state(3, 60), boss: 51, life: [0, 0, 22]}
  for (const [actionLoss, interrupted] of [
    [[9], false], [[3, 0, 6], false], [[0, 9, 0], false],
    [[3, 6, 0], true], [[1, 0, 2, 6], true], [[1, 8], true]
  ]) {
    const r = resolve(solo, {actionLoss})
    assert.deepEqual([r.strike.target, r.interrupted, r.healed, r.after.life],
      [[2], interrupted, interrupted ? 0 : 9, [0, 0, 7]])
    assert.equal(intent(r.after).interrupted, null)
    assert.equal(intent({...r.after, turn: 6}).interrupted, false)
  }
})

test('B4.1e · ROLLBACK only restores lost action HP, then the next forecast selects a phase', () => {
  for (const [damage, healed, nextHP, phase] of [[0, 0, 79, 1], [1, 1, 79, 1],
    [10, 10, 79, 1], [11, 10, 78, 2]]) {
    const s = {...state(3, 79), boss: 79 - damage}
    const r = resolve(s, {actionLoss: [damage]})
    assert.deepEqual([r.strike.phase, r.strike.heal, r.healed, r.after.boss, r.after.before, intent(r.after).phase],
      [1, healed, healed, nextHP, nextHP, phase])
  }
})

test('B4.1e · no refunds for burn, echo or reflection, including partial ward absorption', () => {
  const s = {...state(3, 78), boss: 72, sh: [0, 15, 0], ward: 3}
  const r = resolve(s, {actionLoss: [6], tick: 2, redirect: 1, reflectCap: 5, perBlock: 4})
  assert.deepEqual([r.blocked, r.tick, r.reflected, r.echo, r.after.ward], [[0, 15, 0], 2, 5, 4, 0])
  assert.deepEqual([r.interrupted, r.healed, r.after.boss, r.after.before], [false, 6, 70, 70])
  const onlyFire = resolve(state(3, 78), {tick: 3})
  assert.deepEqual([onlyFire.healed, onlyFire.after.boss], [0, 75])
})

test('B4.1e · lethal cast, burn and shield response cannot revive Query', () => {
  const s = {...state(3, 12), boss: 2, pendingDelete: true}
  const direct = resolve({...s, boss: 0}, {actionLoss: [12], tick: 1})
  const fire = resolve(s, {actionLoss: [10], tick: 3})
  const echo = resolve({...s, sh: [15, 0, 0]}, {actionLoss: [10], perBlock: 2})
  assert.deepEqual([direct.strike, direct.tick, fire.strike, fire.tick, echo.echo], [null, 0, null, 2, 2])
  for (const r of [direct, fire, echo]) {
    assert.deepEqual([r.outcome, r.after.boss, r.after.before, r.healed, r.interrupted], ['win', 0, 0, 0, null])
    assert.equal(r.after.pendingDelete, false)
    assert.equal(intent(r.after), null)
  }
})

test('B4.1e · final blow with or without retaliation cancels the queued heal', () => {
  const s = {...state(3, 9), boss: 4, life: [1, 0, 0], sh: [8, 0, 0]}
  for (const [reflectCap, outcome, hp] of [[3, 'loss', 1], [4, 'draw', 0]]) {
    const r = resolve(s, {actionLoss: [5], reflectCap})
    assert.deepEqual([r.strike.heal, r.healed, r.outcome, r.after.boss, r.after.life], [5, 0, outcome, hp, [0, 0, 0]])
    assert.equal(intent(r.after), null)
  }
})

test('B4.1e · every live opening/current HP pair, one action vs two consecutive actions', () => {
  let cases = 0
  for (let before = 1; before <= 156; before++) for (let boss = 1; boss <= before; boss++) {
    const s = {...state(3, before), boss}
    const damage = before - boss
    for (const actionLoss of damage >= 2 ? [[damage], [1, damage - 1]] : [[damage]]) {
      const r = resolve(s, {actionLoss})
      const interrupted = actionLoss.length === 2
      const expected = interrupted ? boss : Math.min(before, boss + (before <= 78 ? 14 : 10))
      assert.equal(r.interrupted, interrupted)
      assert.equal(r.after.boss, expected)
      assert.equal(r.after.before, expected)
      assert.equal(r.healed, expected - boss)
      assert.equal(r.after.boss <= before, true)
      cases++
    }
  }
  assert.equal(cases, 24181)
})

test('B4.1e · repeated previews and resolutions do not alias the caller or another encounter', () => {
  const s = Object.freeze({...state(3, 100), life: Object.freeze([...life]), boss: 81,
    sh: Object.freeze([8, 0, 0]), pendingDelete: true})
  const effects = Object.freeze({actionLoss: Object.freeze([8, 0, 11])})
  const original = Object.freeze([...hand])
  const r = resolve(s, effects)
  assert.deepEqual(r, resolve(s, effects))
  opening(s, original).kept.pop()
  r.after.life[0] = 0
  r.strike.forces.fill(0)
  assert.deepEqual(opening(s, original).kept, hand.slice(0, 4))
  assert.deepEqual(resolve(s, effects).after.life, [44, 32, 28])
  assert.deepEqual(intent(s, effects).forces, [12, 0, 0])
  assert.deepEqual(opening(state(3), original), {kept: hand, removed: null})
})

test('B4.1e · reject invalid states, stale penalties and inconsistent action histories', () => {
  for (const patch of [{turn: 0}, {turn: 1.5}, {before: 157}, {boss: -1}, {before: 155},
    {life: [10, 20]}, {openingLife: [1, 1, -1]}, {sh: [0, 1.5, 2]}, {pendingDelete: true}]) {
    assert.throws(() => resolve({...state(2), ...patch}), RangeError)
  }
  assert.throws(() => intent({...state(3), pendingDelete: 1}), RangeError)
  assert.throws(() => intent({...state(1), weak: true}, {weakPower: 5}), RangeError)
  for (const actionLoss of [undefined, null, 10, [], [9], [4, 7], [5, 5, -1], [0.5, 9.5], [, 10]]) {
    assert.throws(() => resolve({...state(3, 50), boss: 40}, {actionLoss}), RangeError)
  }
  for (const cards of [null, 'a', ['a', 'a'], [' '], [1], [...hand, 'd'], [, 'a']]) {
    assert.throws(() => opening({...state(3), pendingDelete: true}, cards), RangeError)
  }
})
