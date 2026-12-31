import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context, outcome} from '../../../v2/live/combat.mjs'
import {hydraSteps, testHydra} from '../../../v2/live/replay.mjs'
import {hydra, intent, resolve} from './hydra.mjs'

const ctx = context({})
const play = (s, ...keys) => keys.reduce((state, key) => action(ctx, state, key).after, s)
const third = seed => play(ctx.begin(seed), 'end', 'end')

// Never pass the campaign's move index, target, base power or RNG to the model.
function snapshot({turn, life, sh, boss, before, ward, weak}) {
  return {turn, life: [...life], sh: [...sh], boss, before, ward, weak}
}

function hit({target, force, forces, fortify}) {
  return {target, force, forces, fortify}
}

function compare(s, effects = {}, input = snapshot(s)) {
  const plan = intent(input, effects)
  const result = resolve(input, effects)
  const end = action(ctx, s, 'end')
  if (!end) {
    assert.notEqual(outcome(s), 'active')
    assert.equal(plan, null)
    assert.equal(result.strike, null)
    assert.equal(result.outcome, outcome(s))
    assert.deepEqual(result.after.life, s.life)
    assert.equal(result.after.boss, s.boss)
    assert.equal(result.after.turn, s.turn)
    assert.equal(result.after.ward, s.ward)
    return result
  }
  assert.deepEqual(hit(plan), hit(ctx.a.intent(s)))
  const {strike, after} = end
  if (result.strike) assert.deepEqual(hit(result.strike), hit(strike))
  else assert.deepEqual([strike.force, strike.target, strike.fortify], [0, [], false])
  assert.deepEqual([result.tick, result.echo, result.reflected], [strike.tick, strike.echo, strike.reflected])
  assert.deepEqual(result.blocked, end.stop)
  assert.deepEqual(result.loss, end.loss)
  assert.deepEqual(result.after.life, after.life)
  assert.equal(result.after.boss, after.boss)
  assert.equal(result.after.turn, after.turn)
  assert.equal(result.after.weak, after.weak)
  assert.equal(result.after.ward, after.ward)
  assert.equal(result.outcome, outcome(after))
  // The next announcement clears interrupted. Inspect the moment of impact too.
  const impact = structuredClone(s)
  ctx.a.resolve(impact)
  assert.equal(result.interrupted, impact.interrupted)
  assert.equal(result.after.ward, impact.ward)
  return result
}

test('B4.1a · two independent cycles and a new highest-HP target on turn 7', () => {
  let live = ctx.begin(47)
  assert.equal(hydra.maxHp, 80)
  assert.equal(live.boss, hydra.maxHp)
  let model = {turn: 1, life: [48, 32, 28], boss: hydra.maxHp}
  const expected = [
    ['Chyba vzorca', [0], 13, [35, 32, 28], 0],
    ['Trojité hodnotenie', [0, 1, 2], 8, [27, 24, 20], 0],
    ['Ochrana dát', [], 0, [27, 24, 20], 11],
    ['Chyba vzorca', [0], 13, [14, 24, 20], 11],
    ['Trojité hodnotenie', [0, 1, 2], 8, [6, 16, 12], 11],
    ['Ochrana dát', [], 0, [6, 16, 12], 11],
    ['Chyba vzorca', [1], 13, [6, 3, 12], 11]
  ]
  for (const row of expected) {
    const {strike, after} = compare(live, {}, model)
    assert.equal(strike.phase, 1)
    assert.deepEqual([strike.name, strike.target, strike.force, after.life, after.ward], row)
    model = after
    live = play(live, 'end')
  }
})

test('B4.1a · every positive starting HP triple, including all ties in party order', () => {
  let cases = 0
  for (let a = 1; a <= 48; a++) for (let b = 1; b <= 32; b++) for (let c = 1; c <= 28; c++) {
    const life = [a, b, c]
    const live = ctx.a.begin(0, 47, life)
    const plan = intent({turn: 1, boss: 80, life})
    assert.deepEqual(plan.target, [life.indexOf(Math.max(...life))])
    assert.deepEqual(hit(plan), hit(ctx.a.intent(live)))
    cases++
  }
  assert.equal(cases, 43008)
})

test('B4.1a · fallen slots stay empty, a lone survivor takes just one area hit', () => {
  const start = ctx.a.begin(0, 47, [13, 12, 12])
  const second = play(start, 'end')
  assert.deepEqual(compare(second).strike.target, [1, 2])
  const fourth = play(second, 'end', 'end')
  const single = compare(fourth)
  assert.deepEqual(single.strike.target, [1])
  assert.deepEqual(single.loss, [0, 4, 0])
  const fifth = play(fourth, 'end')
  const last = compare(fifth)
  assert.deepEqual(last.strike.forces, [0, 0, 8])
  assert.deepEqual(last.loss, [0, 0, 4])
  assert.equal(last.outcome, 'loss')
  compare(play(fifth, 'end'))
})

test('B4.1a · opening HP fixes the target, a living guard can redirect a single hit', () => {
  const s = ctx.a.begin(0, 7, [20, 25, 25])
  const openingLife = s.life.slice()
  s.life[0] = 30 // Controlled healing fixture after the announcement.
  const input = {...snapshot(s), openingLife}
  assert.deepEqual(compare(s, {}, input).strike.target, [1])
  assert.deepEqual(compare({...s, guard: true}, {redirect: 0}, input).strike.target, [0])
  assert.deepEqual(intent({...input, life: [0, 25, 25]}, {redirect: 0}).target, [1])
})

test('B4.1a · partial, exact and excess shields, weakening and return damage', () => {
  const first = {...ctx.begin(7), sh: [5, 0, 0]}
  assert.deepEqual(compare(first).loss, [8, 0, 0])
  const area = {...play(first, 'end'), weak: true, sh: [4, 5, 12], echo: true, reflect: true, ward: 6}
  const r = compare(area, {perBlock: 4, reflectCap: 8})
  assert.deepEqual(r.blocked, [4, 5, 5])
  assert.deepEqual(r.loss, [1, 0, 0])
  assert.deepEqual([r.fullBlocks, r.echo, r.reflected, r.after.ward, r.after.boss], [2, 8, 7, 0, 71])
  const full = compare({...area, weak: false, sh: [8, 8, 8]}, {perBlock: 4, reflectCap: 8})
  assert.deepEqual([full.fullBlocks, full.reflected, full.after.boss], [3, 8, 66])
})

test('B4.1a · deal 9 fully blocks the breath and returns 12 without losing HP', () => {
  const s = play(ctx.begin(9), 'end', 'w', 'g', 'p')
  const r = compare(s, {perBlock: 4})
  assert.deepEqual(r.strike.forces, [5, 5, 5])
  assert.deepEqual(r.blocked, [5, 5, 5])
  assert.deepEqual(r.loss, [0, 0, 0])
  assert.deepEqual([r.fullBlocks, r.echo, s.boss, r.after.boss], [3, 12, 77, 65])
})

// Real deals, no card injection. The first two turns end without playing a card.
for (const [seed, keys, dose, damage] of [[5, 'dup', 0, 17], [2, 'au', 0, 18],
                                        [1, 'hpa', 5, 17], [16, 'dha', 5, 18]]) {
  test('B4.1a · deal ' + seed + ', HP loss ' + damage + ' including fire ' + dose, () => {
    const s = play(third(seed), ...keys)
    const r = compare(s, {tick: dose, perBlock: s.echo ? 4 : 0})
    assert.equal(r.after.boss, 80 - damage)
    assert.equal(r.interrupted, damage === 18)
    assert.equal(r.after.ward, damage === 18 ? 0 : 11)
    assert.equal(r.fullBlocks, 0)
    assert.equal(r.echo, 0)
    assert.deepEqual(r.loss, [0, 0, 0])
  })
}

test('B4.1a · deal 120 reproduces 39 → 21, fortify intent but no ward', () => {
  const s = play(ctx.begin(120), 'u', 'p', 'd', 'end', 'u', '!1', 'end', 'a', 'u')
  assert.deepEqual([s.before, s.boss], [39, 21])
  const r = compare(s)
  assert.deepEqual([r.strike.fortify, r.interrupted, r.after.ward], [true, true, 0])
})

test('B4.1a · deal 13 spends the last energy after a loan, reaching 39 → 20', () => {
  const s = play(ctx.begin(13), 'd', 'u', 'p', 'end', 'r', 'u', '!1', 'end', 'a', 'u')
  assert.deepEqual([s.before, s.boss, s.e, s.plus], [39, 20, 0, true])
  const r = compare(s)
  assert.deepEqual([r.interrupted, r.after.ward], [true, 0])
})

test('B4.1a · all positive HP pairs on protection, with and without a ward and fire', () => {
  const base = third(1)
  let cases = 0
  for (let before = 1; before <= 80; before++) for (let boss = 1; boss <= before; boss++) {
    for (const ward of [0, 4]) for (const tick of [0, 5]) {
      const live = {...base, before, boss, ward, fire: tick ? [4] : [], burn: tick ? 1 : 0}
      const r = resolve(snapshot(live), {tick})
      const strike = ctx.a.resolve(live)
      assert.equal(r.tick, strike.tick)
      assert.equal(r.after.boss, live.boss)
      assert.equal(r.interrupted, live.interrupted)
      assert.equal(r.after.ward, live.ward)
      assert.equal(r.strike === null, live.boss === 0)
      cases++
    }
  }
  assert.equal(cases, 12960)
})

test('B4.1a · absorbed damage does not count, protection sets a floor and preserves weak', () => {
  const s = {...third(2), ward: 1, weak: true}
  const paid = play(s, 'a', 'u')
  assert.deepEqual([paid.boss, paid.ward], [63, 0])
  const r = compare(paid)
  assert.deepEqual([r.interrupted, r.after.ward, r.after.weak], [false, 11, true])
  assert.equal(compare(play(paid, 'end'), {}, r.after).strike.force, 10)
  assert.equal(compare({...s, ward: 14}).after.ward, 14)
  const interrupted = {...s, boss: 67, ward: 4, fire: [4, 4], burn: 2}
  assert.equal(compare(interrupted, {tick: 5}).after.ward, 4)
})

test('B4.1a · lethal fire cancels both damage and protection, even with a ward', () => {
  for (const live of [ctx.begin(1), play(ctx.begin(1), 'end'), third(1)]) {
    const s = {...live, boss: 3, ward: 2, fire: [4], burn: 1}
    const r = compare(s, {tick: 5})
    assert.deepEqual([r.strike, r.tick, r.interrupted, r.after.ward, r.outcome], [null, 3, null, 2, 'win'])
    assert.deepEqual(r.loss, [0, 0, 0])
    assert.equal(intent(r.after), null)
  }
})

test('B4.1a · reflection resolves after the hit, including simultaneous defeat', () => {
  for (const [hp, expected] of [[1, 'draw'], [5, 'win']]) {
    const s = {...ctx.begin(1), boss: 4, life: [hp, 0, 0], sh: [9, 0, 0], reflect: true}
    assert.equal(compare(s, {reflectCap: 8}).outcome, expected)
  }
})

test('B4.1a · campaign replay, direct kill prevents any further action', () => {
  let s = testHydra().s
  for (const key of hydraSteps) {
    if (key === 'end') compare(s, {perBlock: s.echo ? 4 : 0})
    s = play(s, key)
  }
  assert.equal(s.boss, 0)
  assert.equal(compare(s).outcome, 'win')
})

test('B4.1a · immutable inputs, repeatable output and independent result arrays', () => {
  const life = Object.freeze([20, 20, 20])
  const s = Object.freeze({turn: 2, life, openingLife: life, sh: Object.freeze([2, 8, 0]), boss: 40})
  const effects = Object.freeze({tick: 4, perBlock: 4})
  const r = resolve(s, effects)
  assert.deepEqual(resolve(s, effects), r)
  r.after.life[0] = 0
  r.strike.target.pop()
  assert.deepEqual(resolve(s, effects).after.life, [14, 20, 12])
  assert.deepEqual(intent(s).target, [0, 1, 2])
})

test('B4.1a · reject invalid HP, turn, slots, shield and ambiguous protection history', () => {
  const s = {turn: 3, life: [1, 1, 1], boss: 50, before: 70}
  for (const change of [{boss: 81}, {turn: 0}, {life: [1, 1]}, {sh: [0, -1, 0]},
                        {before: undefined}, {before: 49}, {before: 81}]) {
    assert.throws(() => resolve({...s, ...change}), RangeError)
  }
  assert.throws(() => resolve(s, {tick: -1}), RangeError)
})
