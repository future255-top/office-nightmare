import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {sas, start, cost, cleanse, applyHit, intent, resolve} from './sas.mjs'

const life = [48, 32, 28]
const fresh = () => start(life)
const hit = (s, target, amount) => applyHit(s, {target, amount}).after
const effectsOf = s => [s.macro, s.overflow, s.merged, s.fatal, s.minions]
const clear = [null, null, null, null, [0, 0]]
function at(turn) {
  let s = fresh()
  for (let i = 1; i < turn; i++) s = resolve(s).after
  assert.equal(s.turn, turn)
  return s
}

test('B4.1f · provisional SAS profile, two cycles with a casualty and a prevented merge', () => {
  assert.deepEqual([sas.status, fresh().boss, sas.phaseAt], ['provisional', 160, 80])
  const names = ['Opakovaný výpočet', 'Chýbajúca hodnota', 'Spojenie tabuliek', 'Obnovené záznamy', 'Celkový súčet']
  let s = fresh()
  for (const [turn, powers, left, interrupted, sh, weak = false] of [
    [1, [13, 0, 0], [35, 32, 28], false],
    [2, [9, 6, 6], [26, 26, 22], false],
    [3, [15, 0, 0], [11, 26, 22], false],
    [4, [5, 5, 5], [6, 21, 17], null],
    [5, [28, 0, 0], [0, 21, 17], null],
    [6, [0, 10, 0], [0, 19, 17], false, [0, 8, 0], true],
    [7, [0, 6, 3], [0, 18, 17], true, [0, 5, 5], true],
    [8, [0, 12, 0], [0, 14, 17], true, [0, 8, 0], true],
    [9, [0, 5, 5], [0, 9, 12], null],
    [10, [0, 0, 16], [0, 9, 4], null, [0, 0, 8]]
  ]) {
    if (turn === 10) s = hit(s, 'batch1', 6)
    const ready = {...s, sh, weak}
    const r = resolve(ready)
    assert.deepEqual(intent(ready), r.strike)
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life, r.interrupted],
      [names[(turn - 1) % 5], powers, left, interrupted])
    assert.equal(r.after.turn, turn + 1)
    assert.equal(r.after.weak, false)
    if (turn % 5 === 0) assert.deepEqual(effectsOf(r.after), clear)
    s = r.after
  }
})

test('B4.1f · deal 4 supplies the same shield and attack for two controlled timings', () => {
  // Only the two card values are sampled from the campaign. The timing of
  // their availability is fixed here, independent of the draw pile.
  const ctx = context({})
  const deal = ctx.begin(4)
  const v = action(ctx, deal, 'v', 0)
  const a = action(ctx, deal, 'a')
  assert.deepEqual([v.after.sh, a.raw], [[8, 0, 0], 8])
  for (const [timing, price, warned, power, left] of [
    [1, 2, 0, 28, [0, 21, 17]],
    [2, 1, 1, 22, [14, 5, 17]]
  ]) {
    let s = fresh()
    for (let turn = 1; turn <= 4; turn++) {
      const r = resolve(turn === timing ? {...s, sh: v.after.sh} : s)
      s = r.after
      if (turn === 2) {
        assert.deepEqual(s.life, [34, 26, 22])
        assert.equal(cost(s, {owner: ctx.a.owner('v'), cost: ctx.a.cost('v')}), price)
      }
      if (turn === 4) {
        assert.deepEqual(s.life, [14, 21, 17])
        assert.deepEqual(r.warning, {name: 'Celkový súčet', target: warned, force: power})
      }
    }
    const end = resolve(hit(s, 'batch1', a.raw))
    assert.deepEqual([end.strike.force, end.after.life, end.after.boss], [power - 6, left, 160])
  }
})

test('B4.1f · phase changes at 80 only on a new forecast, including the final attack warning', () => {
  for (const [hp, phase, powers] of [[81, 1, [13, 6, 12, 5, 28]], [80, 2, [16, 8, 15, 7, 31]]]) {
    for (let turn = 1; turn <= 5; turn++) {
      const p = intent({...at(turn), before: hp, boss: hp})
      assert.deepEqual([p.phase, p.force], [phase, powers[turn - 1]])
    }
  }
  const s = {...at(4), before: 81, boss: 81}
  for (const r of [resolve(hit(s, 'boss', 1)), resolve(s, {tick: 1}),
    resolve({...s, sh: [0, 5, 0]}, {perBlock: 1})]) {
    assert.deepEqual([r.strike.phase, r.after.boss, r.warning.force, intent(r.after).phase], [1, 80, 31, 2])
  }
  const last = hit({...at(5), before: 81, boss: 81}, 'boss', 1)
  assert.deepEqual([intent(last).force, intent(resolve(last).after).force], [28, 16])
})

test('B4.1f · original HP, stable ties, actual macro recipient and exact shield boundary', () => {
  const s = {...fresh(), openingLife: [20, 32, 32], weak: true}
  assert.deepEqual(intent(s).target, [1])
  for (const n of [8, 9]) {
    const r = resolve({...s, sh: [12, 0, n]}, {redirect: 2, weakPower: 4})
    assert.deepEqual([r.strike.forces, r.after.macro, r.interrupted], [[0, 0, 9], n === 8 ? 2 : null, n === 9])
    const p = intent(r.after, {redirect: 1})
    assert.deepEqual(p.forces, n === 8 ? [6, 6, 9] : [6, 6, 6])
    assert.equal(p.carrier, n === 8 ? 2 : 0)
  }
  assert.deepEqual(intent(start([0, 0, 13]), {redirect: 1}).target, [2])
})

test('B4.1f · shields absorb the direct attack before recurring damage', () => {
  const s = at(2)
  for (const [shield, loss, taxed, blocks] of [[5, 4, 0, 2], [6, 3, null, 2], [8, 1, null, 2], [9, 0, null, 3]]) {
    const r = resolve({...s, sh: [shield, 6, 6]}, {perBlock: 4})
    assert.deepEqual([r.loss[0], r.after.overflow, r.fullBlocks, r.echo], [loss, taxed, blocks, 4 * blocks])
    assert.deepEqual([r.after.macro, intent(r.after).canMerge], [0, taxed !== null])
  }
})

test('B4.1f · every carrier HP 1–48, shield 0–11, phase and weakening for Overflow', () => {
  let cases = 0
  const s = at(2)
  for (const hp of [81, 80]) for (const weak of [0, 3, 4]) {
    const direct = (hp === 81 ? 6 : 8) - weak
    for (let life = 1; life <= 48; life++) for (let shield = 0; shield <= 11; shield++) {
      const r = resolve({...s, before: hp, boss: hp, life: [life, 32, 28],
        sh: [shield, 0, 0], weak: !!weak}, {weakPower: weak || 3})
      const blockedDirect = Math.min(direct, shield)
      const blockedDot = Math.min(3, shield - blockedDirect)
      const remaining = Math.max(0, life - (direct - blockedDirect) - (3 - blockedDot))
      assert.equal(r.after.life[0], remaining)
      assert.equal(r.blocked[0], blockedDirect + blockedDot)
      assert.equal(r.after.macro, remaining ? 0 : null)
      assert.equal(r.after.overflow, remaining && blockedDirect < direct ? 0 : null)
      cases++
    }
  }
  assert.equal(cases, 3456)
})

test('B4.1f · surcharge is per ordinary card of the affected slot and expires after MERGE', () => {
  const s = at(3)
  const card = {owner: 0, cost: 2}
  assert.equal(cost(s, card), 3)
  assert.equal(cost(s, card), 3)
  assert.equal(cost(s, {...card, ultimate: true}), 2)
  assert.equal(cost(s, {...card, owner: 1}), 2)
  assert.equal(cost(resolve(s).after, card), 2)
  const solo = resolve({...start([0, 0, 24]), turn: 2}).after
  assert.deepEqual([solo.macro, solo.overflow, cost(solo, {owner: 2, cost: 1})], [null, 2, 2])
  assert.equal(resolve(solo).interrupted, true)
})

test('B4.1f · removing exactly one effect prevents the merge, without retroactive refunds', () => {
  const s = at(3)
  const card = {owner: 0, cost: 1}
  for (const [key, nextCost, power] of [['macro', 2, 12], ['overflow', 1, 15]]) {
    const paid = cost(s, card)
    const clean = cleanse(s, 0, key)
    const r = resolve(clean)
    assert.deepEqual([paid, cost(clean, card), r.strike.forces[0]], [2, nextCost, power])
    assert.deepEqual([r.interrupted, r.after.merged], [true, null])
    assert.deepEqual(resolve(r.after).after.minions, [6, 0])
    assert.throws(() => cleanse(clean, 0, key), RangeError)
  }
  const batch = resolve(s).after
  assert.deepEqual(effectsOf(batch), [null, null, 0, null, [0, 0]])
  assert.deepEqual(resolve(cleanse(batch, 0, 'merged')).after.minions, [6, 0])
})

test('B4.1f · early cleanse removes both ticks, phase change alone preserves the original target', () => {
  const first = resolve({...fresh(), before: 81, boss: 80}, {redirect: 2})
  const s = first.after
  assert.deepEqual([first.strike.phase, s.macro, s.life], [1, 2, [48, 32, 15]])
  const kept = resolve(s)
  assert.deepEqual([kept.strike.phase, kept.loss, kept.after.overflow], [2, [8, 8, 11], 2])
  assert.deepEqual(resolve(kept.after).loss, [15, 0, 3])
  const clean = resolve(cleanse(s, 2, 'macro'))
  assert.deepEqual([clean.strike.carrier, clean.loss, clean.after.overflow], [0, [8, 8, 8], 0])
  const third = resolve(clean.after)
  assert.deepEqual([third.loss, third.interrupted, third.after.merged], [[15, 0, 0], true, null])
})

test('B4.1f · redirect moves the attack but never the attached two-turn Macro', () => {
  const s = {...at(3), sh: [3, 12, 0], ward: 5}
  const r = resolve(s, {redirect: 1, perBlock: 4, reflectCap: 6})
  assert.deepEqual([r.strike.primary, r.strike.dotTarget, r.strike.spread, r.strike.forces], [1, 0, false, [3, 12, 0]])
  assert.deepEqual([r.blocked, r.fullBlocks, r.echo, r.reflected, r.after.boss], [[3, 12, 0], 2, 8, 6, 151])
  assert.deepEqual([r.after.ward, r.after.macro, r.after.overflow, r.after.merged], [0, null, null, 0])
  assert.deepEqual(intent(r.after).forces, [5, 5, 5])
})

test('B4.1f · death clears the carrier at each stage, no jumping to another hero', () => {
  for (const [turn, hp] of [[1, 13], [2, 9], [3, 3], [4, 5]]) {
    const s = {...at(turn), life: [hp, 20, 20]}
    const r = resolve(s, {redirect: turn === 3 ? 1 : 0})
    assert.equal(r.after.life[0], 0)
    if (turn < 4) {
      assert.equal(r.interrupted, true)
      assert.deepEqual(effectsOf(r.after), clear)
    } else {
      assert.deepEqual(effectsOf(r.after), [null, null, null, 1, [6, 0]])
      assert.deepEqual(r.warning, {name: 'Celkový súčet', target: 1, force: 22})
    }
  }
})

test('B4.1f · warning locks the surviving marked slot, healing and redirects do not move the mark', () => {
  const r = resolve(at(4))
  const s = {...r.after, life: [6, 21, 28]}
  assert.deepEqual(r.warning, {name: 'Celkový súčet', target: 0, force: 28})
  assert.deepEqual(intent(s).forces, [28, 0, 0])
  assert.deepEqual(intent(s, {redirect: 2}).forces, [0, 0, 28])
  const clean = resolve(cleanse(at(4), 0, 'merged'))
  assert.deepEqual(clean.warning, {name: 'Celkový súčet', target: 1, force: 22})
  assert.deepEqual(intent({...clean.after, life: [48, 21, 17]}).forces, [0, 22, 0])
  assert.deepEqual(intent({...s, life: [6, 21, 0]}, {redirect: 2}).target, [0])
})

test('B4.1f · injured minions retain their bonus until defeated, then expire after the final attack', () => {
  const partial = hit(at(5), 'batch1', 5)
  assert.deepEqual([partial.minions, intent(partial).force], [[1, 6], 28])
  const broken = hit(partial, 'batch1', 1)
  assert.deepEqual(intent(broken).playerTargets, ['boss', 'batch2'])
  assert.equal(intent(broken).force, 22)
  const last = applyHit(broken, {target: 'batch2', amount: 10})
  assert.deepEqual([last.lost, last.excess, last.after.boss], [6, 4, 160])
  assert.deepEqual(intent(last.after).forces, [16, 0, 0])
  for (const s of [partial, broken, last.after]) {
    const r = resolve(s)
    assert.deepEqual(effectsOf(r.after), clear)
    assert.deepEqual(intent(r.after).playerTargets, ['boss'])
    assert.equal(r.after.boss, 160)
  }
})

test('B4.1f · all minion HP pairs, both phases, weakening and every legal target', () => {
  const last = at(5)
  let forecasts = 0, hits = 0
  for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) {
    const minions = [a, b]
    const targets = ['boss']
    if (a) targets.push('batch1')
    if (b) targets.push('batch2')
    for (const hp of [81, 80]) for (const reduction of [0, 3, 4]) {
      const p = intent({...last, minions, before: hp, boss: hp, weak: !!reduction}, {weakPower: reduction || 3})
      const bonus = (a ? 6 : 0) + (b ? 6 : 0)
      assert.deepEqual(p.playerTargets, targets)
      assert.equal(p.force, (hp === 81 ? 16 : 19) + bonus - reduction)
      assert.equal(p.bonus, bonus)
      forecasts++
    }
    for (const target of targets) for (let amount = 1; amount <= 10; amount++) {
      const r = applyHit({...last, minions, boss: 8, ward: 3}, {target, amount})
      assert.equal(r.blocked + r.lost + r.excess, amount)
      assert.equal(r.after.before, 160)
      if (target === 'boss') {
        assert.deepEqual(r.after.minions, [a, b])
        assert.equal(r.after.ward, Math.max(0, 3 - amount))
        assert.equal(r.after.boss, Math.min(8, 11 - amount))
      } else {
        const remaining = [a, b]
        const index = target === 'batch1' ? 0 : 1
        remaining[index] = Math.max(0, remaining[index] - amount)
        assert.deepEqual([r.after.minions, r.after.boss, r.after.ward], [remaining, 8, 3])
        assert.equal(r.blocked, 0)
      }
      hits++
    }
  }
  assert.deepEqual([forecasts, hits], [294, 1330])
})

test('B4.1f · lethal direct or burn cancels each move and removes all scheduled effects', () => {
  for (let turn = 1; turn <= 5; turn++) {
    const s = {...at(turn), boss: 3, ward: 8}
    const kill = applyHit(s, {target: 'boss', amount: 5, bypass: true})
    assert.deepEqual([kill.blocked, kill.lost, kill.excess, kill.after.ward], [0, 3, 2, 8])
    const direct = resolve(kill.after, {tick: 4})
    const burn = resolve(s, {tick: 4})
    assert.deepEqual([direct.tick, burn.tick], [0, 3])
    for (const r of [direct, burn]) {
      assert.deepEqual([r.outcome, r.strike, r.warning, r.interrupted], ['win', null, null, null])
      assert.deepEqual(r.loss, [0, 0, 0])
      assert.deepEqual(effectsOf(r.after), clear)
      assert.equal(intent(r.after), null)
    }
  }
})

test('B4.1f · Batch never summons after a terminal counter, defeat or draw', () => {
  const s = {...at(4), before: 3, boss: 3, life: [1, 0, 0]}
  for (const [shield, cap, outcome] of [[7, 3, 'win'], [6, 3, 'draw'], [6, 2, 'loss']]) {
    const r = resolve({...s, sh: [shield, 0, 0]}, {reflectCap: cap})
    assert.deepEqual([r.reflected, r.outcome, r.warning, r.after.turn], [cap, outcome, null, 4])
    assert.deepEqual(effectsOf(r.after), clear)
    assert.equal(intent(r.after), null)
  }
})

test('B4.1f · immutable inputs and independent output arrays across previews, hits and removals', () => {
  const frozen = turn => {
    const s = {...at(turn), sh: [4, 5, 6], openingLife: [...life]}
    for (const key of ['life', 'openingLife', 'minions', 'sh']) Object.freeze(s[key])
    return Object.freeze(s)
  }
  const s = frozen(3), end = frozen(5)
  const effects = Object.freeze({redirect: 1})
  assert.deepEqual(resolve(s, effects), resolve(s, effects))
  for (const [a, b] of [[s, cleanse(s, 0, 'macro')], [end, hit(end, 'batch1', 2)]]) {
    for (const key of ['life', 'openingLife', 'minions', 'sh']) assert.notEqual(a[key], b[key])
  }
  intent(end).playerTargets.pop()
  resolve(end).after.minions[0] = 5
  assert.deepEqual(intent(end).playerTargets, ['boss', 'batch1', 'batch2'])
  assert.deepEqual(effectsOf(fresh()), clear)
})

test('B4.1f · reject stale marks, impossible summons, malformed effects and illegal actions', () => {
  for (const patch of [{turn: 0}, {turn: 1.5}, {boss: -1}, {before: 159}, {before: 161},
    {life: [5, 5]}, {sh: [0, -1, 0]}, {macro: 0}, {overflow: 1}, {merged: 2}, {fatal: 1},
    {minions: [0, 1]}, {minions: [0]}, {ward: -1}]) {
    assert.throws(() => resolve({...fresh(), ...patch}), RangeError)
  }
  assert.throws(() => intent({...at(3), overflow: 1}), RangeError)
  assert.throws(() => intent({...at(4), life: [0, 26, 22]}), RangeError)
  assert.throws(() => intent({...at(5), fatal: null}), RangeError)
  assert.throws(() => intent({...at(5), minions: [6, 7]}), RangeError)
  assert.throws(() => intent({...fresh(), weak: true}, {weakPower: -1}), RangeError)
  for (const [owner, key] of [[1, 'macro'], [0, 'life'], [0, 'merged']]) {
    assert.throws(() => cleanse(at(3), owner, key), RangeError)
  }
  for (const card of [{owner: 3, cost: 1}, {owner: 0, cost: -1}, {owner: 1, cost: 1, ultimate: 1},
    {owner: 0, cost: Number.MAX_SAFE_INTEGER}]) assert.throws(() => cost(at(3), card), RangeError)
  assert.throws(() => cost(start([1, 0, 0]), {owner: 1, cost: 1}), RangeError)
  for (const change of [{target: 'boss', amount: 0}, {target: 'boss', amount: 1.5}, {target: 'other', amount: 1},
    {target: 'batch1', amount: 1, bypass: true}]) assert.throws(() => applyHit(at(5), change), RangeError)
  assert.throws(() => hit(hit(at(5), 'batch2', 6), 'batch2', 1), RangeError)
  assert.throws(() => hit(hit(fresh(), 'boss', 160), 'boss', 1), RangeError)
})
