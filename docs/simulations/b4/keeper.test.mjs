import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context, outcome} from '../../../v2/live/combat.mjs'
import {beforeKeeperDraw, keeperSteps, testKeeper} from '../../../v2/live/replay.mjs'
import {keeperSeed} from '../k16-match.mjs'
import {intent, keeper, resolve} from './keeper.mjs'

const ctx = context({prize: '+a'})
const entry = (c, seed, hp) => ({...c.a.begin(1, keeperSeed(seed), hp), loan: 0})
const play = (c, s, ...keys) => keys.reduce((x, key) => action(c, x, key).after, s)

// Only observations and history go in. Never supply the engine's phase, base,
// chosen targets, move index, signer or expected result to the model.
function snapshot({turn, boss, before, life, sh, e, prev, ward, weak}) {
  return {turn, boss, before, life: [...life], sh: [...sh], e, prev, ward, weak}
}

function hit({target, force, forces, fortify}) {
  return {target, force, forces, fortify}
}

function compare(c, s, effects = {}, input = snapshot(s)) {
  const plan = intent(input, effects)
  const result = resolve(input, effects)
  const end = action(c, s, 'end')
  if (!end) {
    assert.notEqual(outcome(s), 'active')
    assert.equal(plan, null)
    assert.equal(result.strike, null)
    assert.equal(result.outcome, outcome(s))
    assert.deepEqual(result.after.life, s.life)
    assert.equal(result.after.boss, s.boss)
    assert.equal(result.after.turn, s.turn)
    return result
  }
  const {strike, after} = end
  assert.deepEqual(hit(plan), hit(c.a.intent(s)))
  assert.equal(plan.phase, s.late ? 2 : 1)
  assert.equal(plan.signer, s.t === 2 ? s.signer : null)
  assert.equal(plan.spread, s.t === 1 && s.e === 0)
  if (result.strike) assert.deepEqual(hit(result.strike), hit(strike))
  else assert.deepEqual([strike.force, strike.target, strike.fortify], [0, [], false])
  assert.equal(result.interrupted, null)
  assert.deepEqual([result.tick, result.echo, result.reflected], [strike.tick, strike.echo, strike.reflected])
  assert.deepEqual(result.blocked, end.stop)
  assert.deepEqual(result.loss, end.loss)
  // The model stops at impact. Scheduled healing belongs to the next hand.
  const impact = structuredClone(s)
  c.a.resolve(impact)
  assert.deepEqual(result.after.life, impact.life)
  assert.deepEqual(result.after.life.map((hp, i) => hp + end.gains[i]), after.life)
  for (const key of ['turn', 'boss', 'ward', 'weak']) assert.equal(result.after[key], after[key], key)
  assert.equal(result.outcome, outcome(after))
  if (result.outcome === 'active') {
    assert.equal(result.after.before, after.before)
    if (s.t === 0) assert.equal(result.after.prev, after.prev)
  }
  return result
}

// Set HP before the preceding strike. The campaign itself announces all
// three moves, including the phase, targets and power, on the next deals.
function cycleAt(hp) {
  const overtime = play(ctx, {...ctx.begin(5), boss: hp}, 'end')
  const signature = play(ctx, overtime, 'end')
  const pressure = play(ctx, signature, 'end')
  return {overtime, signature, pressure}
}

test('B4.1b · 136 HP, two complete cycles, fixed party order and defeat', () => {
  let live = entry(ctx, 47, [48, 32, 28])
  assert.equal(keeper.maxHp, 136)
  assert.equal(live.boss, keeper.maxHp)
  let model = {turn: 1, before: 136, boss: 136, life: [48, 32, 28]}
  for (const [name, forces, life] of [
    ['Tlak termínu', [15, 0, 0], [33, 32, 28]],
    ['Nadčas', [0, 9, 0], [33, 23, 28]],
    ['Časová pečiatka', [16, 8, 8], [17, 15, 20]],
    ['Tlak termínu', [0, 0, 15], [17, 15, 5]],
    ['Nadčas', [9, 0, 0], [8, 15, 5]],
    ['Časová pečiatka', [8, 16, 8], [0, 0, 0]]
  ]) {
    const r = compare(ctx, live, {}, {...model, e: 4})
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life], [name, forces, life])
    model = r.after
    live = play(ctx, live, 'end')
  }
  assert.equal(compare(ctx, live).outcome, 'loss')
})

for (const [hp, phase, pressure, single, group, base, marked] of [
  [69, 1, 15, 9, 5, 8, 16],
  [68, 2, 18, 12, 8, 11, 19]
]) {
  test('B4.1b · fresh announcements at ' + hp + ' HP including 1 vs 0 energy', () => {
    const cycle = cycleAt(hp)
    const p = compare(ctx, cycle.pressure).strike
    assert.deepEqual([p.phase, p.force], [phase, pressure])
    const one = compare(ctx, {...cycle.overtime, e: 1}).strike
    const zero = compare(ctx, {...cycle.overtime, e: 0}).strike
    assert.deepEqual([one.phase, one.forces], [phase, [0, single, 0]])
    assert.deepEqual([zero.phase, zero.forces], [phase, [group, group, group]])
    const sig = compare(ctx, cycle.signature).strike
    assert.deepEqual([sig.phase, sig.signer, sig.forces], [phase, 2, [base, base, marked]])
  })
}

test('B4.1b · four attack variants at every positive announcement HP from 1 to 136', () => {
  let cases = 0
  for (let hp = 1; hp <= 136; hp++) {
    const {pressure, overtime, signature} = cycleAt(hp)
    for (const s of [pressure, {...overtime, e: 1}, {...overtime, e: 0}, signature]) {
      assert.equal(s.before, hp)
      const {strike} = compare(ctx, s)
      assert.equal(strike.phase, hp <= 68 ? 2 : 1)
      cases++
    }
  }
  assert.equal(cases, 544)
})

test('B4.1b · mid-turn crossing by damage or fire waits for the next announcement', () => {
  const {overtime} = cycleAt(69)
  for (const [s, tick] of [[{...overtime, boss: 68}, 0], [{...overtime, fire: [4], burn: 1}, 5]]) {
    const r = compare(ctx, s, {tick})
    assert.deepEqual([r.strike.phase, r.strike.force], [1, 9])
    const next = compare(ctx, play(ctx, s, 'end'), {}, r.after)
    assert.deepEqual([next.strike.phase, next.strike.name, next.strike.force], [2, 'Časová pečiatka', 11])
  }
})

test('B4.1b · actual redirected Pressure recipient is excluded from Overtime', () => {
  const c = context({prize: '*v'})
  const first = entry(c, 2, [28, 30, 27])
  assert.deepEqual(compare(c, first).strike.target, [1])
  const guarded = play(c, first, 'v')
  const r = compare(c, guarded, {redirect: 0})
  assert.deepEqual([r.strike.target, r.after.prev, r.blocked, r.loss], [[0], 0, [11, 0, 0], [4, 0, 0]])
  const next = compare(c, play(c, guarded, 'end'), {}, {...r.after, e: 4})
  assert.deepEqual(next.strike.target, [1])
})

test('B4.1b · ties, fallen ally, empty slots, lone survivor and energy branch', () => {
  const first = entry(ctx, 8, [13, 13, 13])
  const r = compare(ctx, first)
  assert.deepEqual([r.strike.target, r.after.life], [[0], [0, 13, 13]])
  const second = play(ctx, first, 'end')
  assert.deepEqual(compare(ctx, second, {}, {...r.after, e: 4}).strike.target, [1])
  assert.deepEqual(compare(ctx, {...second, e: 0}).strike.forces, [0, 5, 5])
  const third = play(ctx, second, 'end')
  assert.deepEqual(compare(ctx, third).strike.forces, [0, 8, 16])
  const solo = play(ctx, entry(ctx, 9, [48, 9, 8]), 'end', 'end', 'end', 'end')
  assert.deepEqual(solo.life, [2, 0, 0])
  assert.deepEqual(compare(ctx, {...solo, e: 1}).strike.forces, [9, 0, 0])
  assert.deepEqual(compare(ctx, {...solo, e: 0}).strike.forces, [5, 0, 0])
  const last = play(ctx, {...solo, sh: [9, 0, 0]}, 'end')
  assert.deepEqual(compare(ctx, last).strike.forces, [16, 0, 0])
})

test('B4.1b · Overtime reads energy after payment, including the loan refund', () => {
  const one = play(ctx, ctx.begin(3), 'end', 'v', 'g')
  const empty = play(ctx, one, 'd')
  const loan = play(ctx, one, 'r')
  assert.deepEqual([one.e, empty.e, loan.e], [1, 0, 2])
  assert.deepEqual(compare(ctx, one).strike.forces, [0, 9, 0])
  assert.deepEqual(compare(ctx, empty).strike.forces, [5, 5, 5])
  assert.deepEqual(compare(ctx, loan).strike.forces, [0, 9, 0])
})

test('B4.1b · spending the last two energy on an ultimate switches Overtime to all', () => {
  const ready = play(ctx, ctx.begin(3), 'w', 'p', 'u', 'end', 'g')
  const spent = play(ctx, ready, '!1')
  assert.deepEqual([ready.e, spent.e], [2, 0])
  assert.deepEqual(compare(ctx, ready).strike.forces, [0, 9, 0])
  const r = compare(ctx, spent)
  assert.deepEqual(r.strike.forces, [5, 5, 5])
  assert.deepEqual(r.loss, [0, 0, 0])
})

test('B4.1b · upgraded weakening and a team shield cover zero-energy Overtime', () => {
  const c = context({prize: '+w'})
  const s = play(c, c.begin(1), 'end', 'w', 'd', 'g')
  const r = compare(c, s, {weakPower: 4})
  assert.equal(s.e, 0)
  assert.deepEqual(r.strike.forces, [1, 1, 1])
  assert.deepEqual(r.blocked, [1, 1, 1])
  assert.deepEqual(r.loss, [0, 0, 0])
})

test('B4.1b · deal 5, same cards in a different order save a teammate', () => {
  const start = play(ctx, entry(ctx, 5, [38, 25, 16]), 'end', 'end')
  const shield = action(ctx, start, 'v', 1).after
  const ready = play(ctx, shield, 'a')
  assert.equal(compare(ctx, start).strike.signer, 0)
  assert.equal(compare(ctx, shield, {lastActor: 0}).strike.signer, 0)
  assert.equal(compare(ctx, ready, {lastActor: 1}).strike.signer, 1)
  const ember = compare(ctx, play(ctx, ready, 'd', 'p'), {lastActor: 2, perBlock: 4})
  const aegis = compare(ctx, play(ctx, ready, 'p', 'd'), {lastActor: 0, perBlock: 4})
  assert.deepEqual([ember.after.boss, aegis.after.boss], [115, 115])
  assert.deepEqual(ember.after.life, [15, 16, 0])
  assert.deepEqual(aegis.after.life, [7, 16, 8])
  assert.deepEqual(intent(ember.after).target, [1])
  assert.deepEqual(intent(aegis.after).target, [1])
})

test('B4.1b · a heal marks the caster, then a loan transfers the signature', () => {
  const c = context({team: 1, prize: '+a'})
  const start = play(c, c.begin(11), 'end', 'end')
  const healed = action(c, start, 'l', 1).after
  assert.equal(compare(c, start).strike.signer, 2)
  assert.ok(healed.life[1] > start.life[2])
  const input = s => ({...snapshot(s), openingLife: start.life})
  assert.equal(compare(c, healed, {lastActor: 0}, input(healed)).strike.signer, 0)
  const loan = play(c, healed, 'r')
  assert.equal(compare(c, loan, {lastActor: 1}, input(loan)).strike.signer, 1)
})

test('B4.1b · ultimate transfers the mark, phase remains fixed until the next turn', () => {
  const run = testKeeper(1)
  const c = context(run)
  const s = play(c, run.s, 'h', 'x', 'end', 'x', 'u', 'end')
  const ult = play(c, s, '!2')
  const last = play(c, ult, 'u')
  assert.deepEqual([s.boss, ult.boss, last.boss], [83, 71, 51])
  assert.equal(compare(c, s).strike.signer, 1)
  assert.equal(compare(c, ult, {lastActor: 2, tick: 5}).strike.signer, 2)
  const r = compare(c, last, {lastActor: 1})
  assert.deepEqual(r.strike.forces, [8, 16, 8])
  assert.deepEqual(intent(r.after).forces, [0, 0, 18])
})

test('B4.1b · the signature is one hit even when exactly blocked', () => {
  const {signature} = cycleAt(68)
  const s = {...signature, sh: [0, 0, 19], echo: true, reflect: true}
  const r = compare(ctx, s, {perBlock: 4, reflectCap: 8})
  assert.deepEqual([r.fullBlocks, r.echo, r.reflected], [1, 4, 8])
  assert.deepEqual(r.blocked, [0, 0, 19])
  assert.equal(r.after.boss, 56)
})

test('B4.1b · lethal fire cancels all three attacks before shields or reactions', () => {
  for (const live of Object.values(cycleAt(4))) {
    const s = {...live, fire: [4], burn: 1, sh: [20, 20, 20], reflect: true}
    const r = compare(ctx, s, {tick: 5, reflectCap: 8})
    assert.deepEqual([r.tick, r.strike, r.reflected, r.outcome], [4, null, 0, 'win'])
    assert.deepEqual(r.loss, [0, 0, 0])
    assert.equal(intent(r.after), null)
  }
})

// Feed the effective fire dose independently of the campaign's strike result.
// Track the paid card / ultimate owner across casts and reset it on each deal.
for (const [team, steps, doses, expected] of [
  [1, keeperSteps, [5, 0, 0, 5, 0], 'win'],
  [0, [...beforeKeeperDraw, 'end'], [5, 5, 5, 0, 5, 0, 5, 4, 0], 'draw']
]) {
  test('B4.1b · campaign deal 47 through ' + expected + ', including fallen heroes', () => {
    const run = testKeeper(team)
    const c = context(run)
    let s = run.s, openingLife = s.life, lastActor = null, turns = 0
    for (const key of steps) {
      if (key === 'end') {
        const effects = {lastActor, tick: doses[turns++], perBlock: s.echo ? 4 : 0, reflectCap: s.reflect ? 8 : 0}
        compare(c, s, effects, {...snapshot(s), openingLife})
        s = play(c, s, key)
        openingLife = s.life
        lastActor = null
      } else {
        lastActor = key.startsWith('!') ? Number(key[1]) : c.a.owner(key)
        s = play(c, s, key)
      }
    }
    assert.equal(turns, doses.length)
    assert.equal(compare(c, s).outcome, expected)
  })
}

test('B4.1b · immutable state, deterministic predictions and independent outputs', () => {
  const life = Object.freeze([20, 20, 20])
  const s = Object.freeze({turn: 3, boss: 68, before: 69, life, sh: Object.freeze([8, 0, 0])})
  const effects = Object.freeze({lastActor: 1, perBlock: 4})
  const r = resolve(s, effects)
  assert.deepEqual(resolve(s, effects), r)
  r.after.life[0] = 0
  r.strike.target.pop()
  assert.deepEqual(resolve(s, effects).after.life, [20, 4, 12])
  assert.deepEqual(intent(s).target, [0, 1, 2])
  assert.equal(intent(s).signer, 0)
})

test('B4.1b · reject incomplete phase, energy, previous recipient and caster data', () => {
  const s = {turn: 2, life: [20, 0, 15], boss: 68, before: 69, e: 1, prev: 0}
  for (const patch of [{turn: 0}, {boss: 137}, {before: undefined}, {before: 67}, {before: 137},
                       {e: -1}, {e: undefined}, {e: 0.1}, {prev: undefined}, {prev: 3}, {life: [1, 2]}]) {
    assert.throws(() => resolve({...s, ...patch}), RangeError)
  }
  assert.throws(() => intent({...s, turn: 3}, {lastActor: 1}), RangeError)
  assert.throws(() => intent({...s, weak: true}, {weakPower: 5}), RangeError)
})
