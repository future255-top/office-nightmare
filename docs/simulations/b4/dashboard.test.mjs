import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {dashboard, start, applyHit, intent, resolve} from './dashboard.mjs'

const life = [48, 32, 28]
const fresh = () => start(life)
const hit = (state, target, amount) => applyHit(state, {target, amount}).after
const noEffect = {energyPenalty: 0, blockFirstCombo: false}
const broken = {filter: 0, dax: 0}

test('B4.1d · provisional profile, two cycles, repair and fallen slots', () => {
  const first = fresh()
  assert.equal(dashboard.status, 'provisional')
  assert.deepEqual([first.boss, first.crystals, first.ward], [150, {filter: 8, dax: 8}, 4])
  let state = hit(first, 'filter', 8)
  for (const [name, forces, hp, ward, penalty] of [
    ['Filter ohrozených', [14, 0, 0], [34, 32, 28], 2, 0],
    ['Miera rizika', [10, 10, 10], [24, 22, 18], 2, 0],
    ['Obnova dát', [14, 0, 0], [10, 22, 18], 4, 1],
    ['Filter ohrozených', [0, 20, 0], [10, 2, 18], 4, 0],
    ['Miera rizika', [10, 10, 10], [0, 0, 8], 4, 0],
    ['Obnova dát', [0, 0, 14], [0, 0, 0], 4, 0]
  ]) {
    const r = resolve(state)
    assert.deepEqual(intent(state), r.strike)
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life, r.after.ward, r.next.energyPenalty],
      [name, forces, hp, ward, penalty])
    assert.deepEqual(r.restored, state.turn === 3 ? {target: 'filter', amount: 8} : null)
    state = r.after
  }
  assert.equal(resolve(state).outcome, 'loss')
  assert.equal(intent(state), null)
})

test('B4.1d · deal 4, four targeting choices followed by two turns without casts', () => {
  // Only the two card strengths come from v21. The encounter is a proposal.
  const ctx = context({})
  const a = action(ctx, ctx.begin(4), 'a')
  const u = action(ctx, a.after, 'u')
  assert.deepEqual([a.raw, u.raw, u.after.e], [8, 10, 1])
  for (const [first, second, boss, single, area, loss, shield] of [
    ['boss', 'boss', 136, 20, 10, 64, 4],
    ['filter', 'boss', 142, 14, 10, 58, 4],
    ['dax', 'boss', 142, 20, 7, 55, 4],
    ['filter', 'dax', 150, 14, 7, 49, 0]
  ]) {
    const s = hit(hit(fresh(), first, a.raw), second, u.raw)
    const r = resolve(s)
    assert.deepEqual([s.boss, r.loss, intent(r.after).forces], [boss, [single, 0, 0], [area, area, area]])
    const end = resolve(resolve(r.after).after)
    const teamLoss = life.reduce((sum, hp, i) => sum + hp - end.after.life[i], 0)
    assert.deepEqual([end.after.boss, teamLoss, end.after.ward], [boss, loss, shield])
    assert.equal(end.next.energyPenalty, shield ? 1 : 0)
  }
})

test('B4.1d · hit order, depleted ward, excess crystal damage and no implicit retarget', () => {
  const coreFirst = hit(fresh(), 'boss', 8)
  const smash = applyHit(coreFirst, {target: 'filter', amount: 10})
  assert.deepEqual([smash.lost, smash.excess, smash.after.boss, smash.after.ward], [8, 2, 146, 0])
  assert.deepEqual(intent(smash.after).playerTargets, ['boss', 'dax'])
  assert.throws(() => hit(smash.after, 'filter', 1), RangeError)
  const crystalFirst = hit(hit(fresh(), 'filter', 10), 'boss', 8)
  assert.equal(crystalFirst.boss, 144)
  assert.equal(resolve(smash.after).after.ward, 2)
})

test('B4.1d · exact break thresholds update the current forecast immediately', () => {
  for (const [turn, target, full, reduced] of [[1, 'filter', 20, 14], [2, 'dax', 10, 7]]) {
    const partial = hit({...fresh(), turn}, target, 7)
    assert.deepEqual([partial.crystals[target], partial.ward, intent(partial).force], [1, 4, full])
    const gone = hit(partial, target, 1)
    assert.deepEqual([gone.crystals[target], gone.ward, intent(gone).force], [0, 2, reduced])
  }
})

test('B4.1d · last crystal interrupts repair and energy drain but not the hit', () => {
  const third = hit({...fresh(), turn: 3}, 'dax', 8)
  assert.deepEqual([intent(third).repair, intent(third).energyPenalty], ['dax', 1])
  const partial = hit(third, 'filter', 7)
  const saved = resolve(partial)
  assert.deepEqual(saved.after.crystals, {filter: 1, dax: 8})
  assert.deepEqual(saved.next, {energyPenalty: 1, blockFirstCombo: false})
  const cut = resolve(hit(partial, 'filter', 1))
  assert.deepEqual([cut.interrupted, cut.restored, cut.next, cut.loss], [true, null, noEffect, [14, 0, 0]])
  assert.deepEqual(cut.after.crystals, broken)
  assert.equal(cut.after.ward, 0)
  let s = cut.after
  for (let i = 0; i < 3; i++) s = resolve({...s, sh: [25, 25, 25]}).after
  assert.deepEqual(s.crystals, broken)
  assert.deepEqual(intent(s).playerTargets, ['boss'])
})

test('B4.1d · 61 vs 60 HP, gateway offline cancels future repairs', () => {
  for (const [hp, phase, single, area, last] of [[61, 1, 20, 10, 14], [60, 2, 23, 13, 17]]) {
    const s = {...fresh(), before: hp, boss: hp}
    for (const [turn, force] of [[1, single], [2, area], [3, last]]) {
      const plan = intent({...s, turn})
      assert.deepEqual([plan.phase, plan.gatewayOffline, plan.force], [phase, phase === 2, force])
    }
    const damaged = hit({...s, turn: 3}, 'dax', 8)
    const r = resolve(damaged)
    assert.equal(r.after.crystals.dax, phase === 1 ? 8 : 0)
    assert.deepEqual(r.next, {energyPenalty: phase === 1 ? 1 : 0, blockFirstCombo: phase === 2})
    assert.equal(r.strike.name, phase === 1 ? 'Obnova dát' : 'Prerušený vzťah')
    assert.deepEqual(resolve(hit(damaged, 'filter', 8)).next, noEffect)
    assert.deepEqual(resolve(r.after).next, noEffect)
  }
})

test('B4.1d · crossing 40% during the turn preserves the announced repair', () => {
  const s = hit({...fresh(), before: 61, boss: 61, turn: 3}, 'filter', 8)
  for (const r of [resolve(hit(s, 'boss', 3)), resolve(s, {tick: 1}),
    resolve({...s, sh: [14, 0, 0]}, {perBlock: 3})]) {
    assert.deepEqual([r.strike.phase, r.after.boss, r.after.ward, r.restored.target], [1, 60, 4, 'filter'])
    assert.deepEqual([intent(r.after).phase, intent(r.after).force], [2, 23])
  }
})

test('B4.1d · direct, burn and reflected kills shatter both crystals and cancel restoration', () => {
  const s = hit({...fresh(), turn: 3, boss: 2}, 'dax', 8)
  const direct = resolve(hit(s, 'boss', 4))
  const fire = resolve(s, {tick: 4})
  const counter = resolve({...s, sh: [14, 0, 0]}, {perBlock: 4})
  assert.equal(direct.strike, null)
  assert.deepEqual([fire.strike, fire.tick, fire.wardAtImpact], [null, 2, 2])
  assert.deepEqual([counter.strike.force, counter.echo, counter.wardAtImpact], [14, 4, 0])
  for (const r of [direct, fire, counter]) {
    assert.deepEqual([r.outcome, r.restored, r.next, r.after.ward], ['win', null, noEffect, 0])
    assert.deepEqual(r.after.crystals, broken)
    assert.equal(intent(r.after), null)
    assert.throws(() => hit(r.after, 'boss', 1), RangeError)
  }
})

test('B4.1d · terminal reflection is a draw, no repair or next-turn penalty', () => {
  const s = hit({...start([1, 0, 0]), turn: 3, boss: 2, sh: [9, 0, 0]}, 'filter', 8)
  const r = resolve(s, {reflectCap: 8})
  assert.deepEqual([r.reflected, r.outcome, r.after.boss, r.after.life], [4, 'draw', 0, [0, 0, 0]])
  assert.deepEqual([r.restored, r.next, r.after.crystals], [null, noEffect, broken])
})

test('B4.1d · original HP, ties, redirection, weakening and lone survivor', () => {
  const s = {...fresh(), life: [31, 25, 25], openingLife: [20, 25, 25], weak: true}
  assert.deepEqual(intent(s).forces, [0, 17, 0])
  assert.deepEqual(intent(s, {redirect: 2, weakPower: 4}).forces, [0, 0, 16])
  const solo = {...s, life: [0, 0, 21], openingLife: [0, 0, 21]}
  assert.deepEqual(intent(solo, {redirect: 1}).forces, [0, 0, 17])
  assert.deepEqual(intent({...solo, turn: 2}).forces, [0, 0, 7])
  const area = resolve({...s, turn: 2, sh: [6, 7, 9]}, {redirect: 0, perBlock: 4, reflectCap: 8})
  assert.deepEqual(area.strike.target, [0, 1, 2])
  assert.deepEqual(area.blocked, [6, 7, 7])
  assert.deepEqual(area.loss, [1, 0, 0])
  assert.deepEqual([area.echo, area.reflected, area.after.boss], [8, 8, 138])
  assert.deepEqual([area.wardAtImpact, area.after.ward, area.after.weak], [0, 4, false])
})

test('B4.1d · every crystal HP pair, possible ward balance, move and phase', () => {
  let cases = 0
  for (let filter = 0; filter <= 8; filter++) for (let dax = 0; dax <= 8; dax++) {
    const active = Number(filter > 0) + Number(dax > 0)
    const candidates = ['boss']
    if (filter) candidates.push('filter')
    if (dax) candidates.push('dax')
    for (let ward = 0; ward <= 2 * active; ward++) for (const hp of [61, 60]) {
      const strengths = hp === 61 ? [filter ? 20 : 14, dax ? 10 : 7, 14] : [filter ? 23 : 17, dax ? 13 : 10, 17]
      for (let turn = 1; turn <= 3; turn++) {
        const s = {turn, life, boss: hp, before: hp, ward, crystals: {filter, dax}}
        const r = resolve(s)
        const {strike, after} = r
        assert.deepEqual(strike.playerTargets, candidates)
        assert.equal(strike.force, strengths[turn - 1])
        assert.equal(r.wardAtImpact, ward)
        assert.equal(after.boss, hp)
        const refresh = turn === 3 && hp === 61
        assert.equal(r.interrupted, refresh ? active === 0 : null)
        assert.equal(r.next.energyPenalty, Number(refresh && active > 0))
        assert.equal(r.next.blockFirstCombo, turn === 3 && hp === 60 && active > 0)
        const expected = {filter, dax}
        let repair = null
        if (refresh && active && Math.min(filter, dax) < 8) {
          const target = dax < filter ? 'dax' : 'filter'
          repair = {target, amount: 8 - expected[target]}
          expected[target] = 8
        }
        assert.deepEqual(r.restored, repair)
        assert.deepEqual(after.crystals, expected)
        assert.equal(after.ward, 2 * Object.values(expected).filter(Boolean).length)
        cases++
      }
    }
  }
  assert.equal(cases, 2214)
})

test('B4.1d · damage conservation for all legal targets and hits from 1 to 12', () => {
  let cases = 0
  for (let filter = 0; filter <= 8; filter++) for (let dax = 0; dax <= 8; dax++) {
    const crystals = {filter, dax}
    const active = Number(filter > 0) + Number(dax > 0)
    for (let ward = 0; ward <= 2 * active; ward++) {
      const s = {turn: 1, life, boss: 6, before: 60, ward, crystals}
      for (const target of ['boss', 'filter', 'dax']) {
        if (target !== 'boss' && !crystals[target]) continue
        for (let amount = 1; amount <= 12; amount++) {
          const {blocked, lost, excess, after} = applyHit(s, {target, amount})
          assert.equal(blocked + lost + excess, amount)
          assert.equal(after.before, 60)
          if (target === 'boss') {
            assert.equal(blocked, Math.min(ward, amount))
            assert.equal(after.boss, Math.max(0, 6 - (amount - blocked)))
            assert.equal(lost, 6 - after.boss)
            assert.deepEqual(after.crystals, after.boss ? crystals : broken)
          } else {
            assert.equal(blocked, 0)
            assert.equal(after.boss, 6)
            assert.equal(lost, Math.min(amount, crystals[target]))
            assert.deepEqual(after.crystals, {...crystals, [target]: crystals[target] - lost})
          }
          const ceiling = 2 * Object.values(after.crystals).filter(Boolean).length
          assert.equal(after.ward, Math.min(ceiling, ward - blocked))
          cases++
        }
      }
    }
  }
  assert.equal(cases, 12684)
})

test('B4.1d · bypass ignores ward, and an exact finishing blow wins with a crystal still up', () => {
  const low = hit({...start([1, 0, 0]), turn: 3, before: 6, boss: 6}, 'filter', 8)
  const fire = applyHit(low, {target: 'boss', amount: 4, bypass: true})
  assert.deepEqual([fire.after.boss, fire.after.ward, fire.blocked], [2, 2, 0])
  assert.equal(resolve(hit(low, 'boss', 8)).outcome, 'win')
  assert.equal(resolve(hit(low, 'dax', 8)).outcome, 'loss')
})

test('B4.1d · no input mutation, aliasing of combat arrays or state across encounters', () => {
  const s = Object.freeze({...fresh(), life: Object.freeze([...life]), openingLife: Object.freeze([...life]),
    crystals: Object.freeze({filter: 8, dax: 8}), sh: Object.freeze([1, 2, 3])})
  const change = Object.freeze({target: 'dax', amount: 8})
  const a = applyHit(s, change)
  assert.deepEqual(a, applyHit(s, change))
  for (const field of ['life', 'openingLife', 'sh', 'crystals']) assert.notEqual(a.after[field], s[field])
  const r = resolve(s)
  r.after.crystals.dax = 0
  r.strike.playerTargets.pop()
  assert.deepEqual(intent(s).playerTargets, ['boss', 'filter', 'dax'])
  assert.deepEqual(resolve(s).after.crystals, fresh().crystals)
})

test('B4.1d · reject invalid states, stale targets and incoherent ward amounts', () => {
  for (const patch of [{turn: 0}, {life: [1, 2]}, {before: 149}, {before: 151}, {boss: -1},
    {crystals: undefined}, {crystals: {filter: 1}}, {crystals: {filter: 9, dax: 7}},
    {crystals: {filter: 8, dax: 0}}, {ward: 5}, {ward: -1}, {sh: [0, 0, -1]}]) {
    assert.throws(() => resolve({...fresh(), ...patch}), RangeError)
  }
  for (const change of [{target: 'unknown', amount: 1}, {target: 'filter', amount: 3, bypass: true},
    {target: 'dax', amount: 0}, {target: 'boss', amount: 0.1}, {target: 'boss', amount: -1}]) {
    assert.throws(() => applyHit(fresh(), change), RangeError)
  }
  assert.throws(() => intent({...fresh(), weak: true}, {weakPower: 9}), RangeError)
})
