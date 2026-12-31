import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {corporate, start, intent, resolve} from './corporate.mjs'

const life = [48, 32, 28]
const ctx = context({})
const state = (turn, hp = 192, finalTurn = null) =>
  ({...start(life), turn, before: hp, boss: hp, finalTurn})
const door = () => state(7, 96, 7)
const marked = (record = 0, e = 1) => ({...state(2), record, e})

test('B4.1j · two full cycles, one door, one late cycle and a single win', () => {
  assert.deepEqual([corporate.status, corporate.maxHp, corporate.phaseAt], ['provisional', 192, 96])
  let s = start(life)
  // Damage here is already net of the old ward. The caller spends that ward.
  const R = 'Reorganizácia', K = 'Rastúce KPI', P = 'Protokol nočnej mory'
  for (const [turn, hp, sh, effects, name, forces, rest, kpi, ward] of [
    [1, 179, [0, 0, 9], {lastActor: 2}, R, [0, 0, 18], [48, 32, 19], 0, 0],
    [2, 161, [4, 4, 4], {}, K, [8, 8, 8], [44, 28, 15], 2, 0],
    [3, 144, [0, 0, 0], {}, P, [0, 0, 0], [44, 28, 15], 2, 11],
    [4, 130, [7, 0, 0], {}, R, [20, 0, 0], [31, 28, 15], 2, 0],
    [5, 113, [8, 0, 0], {}, K, [16, 0, 0], [23, 28, 15], 2, 0],
    [6, 95, [0, 0, 0], {}, P, [0, 0, 0], [23, 28, 15], 0, 0],
    [7, 77, [8, 8, 8], {cover: 'team'}, 'Posledný termín', [10, 10, 10], [21, 26, 13], 0, 0],
    [8, 59, [8, 0, 0], {}, R, [0, 21, 0], [21, 5, 13], 0, 0],
    [9, 41, [4, 4, 4], {}, K, [10, 10, 10], [15, 0, 7], 2, 0],
    [10, 25, [0, 0, 0], {}, P, [0, 0, 0], [15, 0, 7], 2, 14]
  ]) {
    const now = {...s, sh, boss: hp, ward: 0, e: turn === 5 ? 1 : 0}
    const r = resolve(now, effects)
    assert.deepEqual(intent(now, effects), r.strike)
    assert.deepEqual([s.turn, r.strike.name, r.strike.forces, r.after.life], [turn, name, forces, rest])
    assert.deepEqual([r.after.kpi, r.after.ward, r.after.before], [kpi, ward, hp])
    assert.equal(r.scene, turn === 6 ? 'Druhé dvere' : null)
    assert.equal(r.after.finalTurn, turn >= 6 ? 7 : null)
    s = r.after
  }
  const end = resolve({...s, ward: 0, boss: 0})
  assert.deepEqual([end.outcome, end.strike, end.after.turn, end.scene], ['win', null, 11, null])
  assert.equal(intent(end.after), null)
})

test('B4.1j · live deal 3, identical shields, the safer door choice depends on current HP', () => {
  let live = ctx.begin(3)
  assert.deepEqual(live.hand, ['w', 'g', 'p', 'v', 'a'])
  for (const k of 'wgv') live = action(ctx, live, k, 0).after
  assert.deepEqual([live.e, live.weak, live.sh], [0, true, [13, 5, 5]])
  for (const [hp, one, all] of [
    [[8, 9, 9], [0, 9, 9], [8, 7, 7]],
    [[18, 2, 2], [10, 2, 2], [18, 0, 0]]
  ]) {
    const s = {...door(), life: hp, weak: live.weak, sh: live.sh}
    const single = resolve(s, {cover: 0}), team = resolve(s, {cover: 'team'})
    assert.deepEqual([single.loss, team.loss], [[8, 0, 0], [0, 2, 2]])
    assert.deepEqual([single.after.life, team.after.life], [one, all])
    for (const r of [single, team]) {
      assert.equal(r.scene, null)
      assert.equal(r.after.record, null)
      assert.equal(intent(r.after).name, 'Reorganizácia')
    }
  }
})

test('B4.1j · live deal 4, two direct attacks interrupt the protocol at exactly 18', () => {
  const open = ctx.begin(4)
  const a = action(ctx, open, 'a').after
  const u = action(ctx, a, 'u').after
  assert.deepEqual([open.boss - a.boss, open.boss - u.boss, u.e], [8, 18, 1])
  for (const [live, missing, ward] of [[a, 10, 11], [u, 0, 0]]) {
    const s = {...state(3), boss: 192 - (open.boss - live.boss)}
    assert.equal(intent(s).missing, missing)
    const r = resolve(s)
    assert.deepEqual([r.interrupted, r.after.ward, r.loss], [!missing, ward, [0, 0, 0]])
  }
})

test('B4.1j · live deal 3, casting order changes both targets at equal energy and defense', () => {
  for (const [order, owner, loss] of [['av', 0, [10, 0, 0]], ['va', 1, [0, 18, 0]]]) {
    const first = action(ctx, ctx.begin(3), order[0], 0)
    const last = action(ctx, first.after, order[1], 0)
    assert.deepEqual([last.owner, last.after.sh, last.after.e, last.after.boss], [owner, [8, 0, 0], 2, 72])
    const now = {...start(life), boss: 184, sh: last.after.sh}
    const r = resolve(now, {lastActor: last.owner})
    assert.deepEqual([r.after.record, r.loss], [owner, loss])
    assert.deepEqual(intent({...r.after, e: 1}, {lastActor: 2}).target, [owner])
  }
})

test('B4.1j · opening ties, healed slots, empty turn and guard distinct from the record', () => {
  const s = {...start(life), openingLife: [15, 21, 21]}
  assert.deepEqual(intent(s).target, [1])
  const cover = resolve(s, {lastActor: 2, redirect: 0})
  assert.deepEqual([cover.strike.target, cover.after.record], [[0], 2])
  const next = {...cover.after, e: 3}
  assert.deepEqual(intent(next).target, [2])
  assert.deepEqual(intent(next, {redirect: 1}).target, [1])
  assert.deepEqual(intent({...next, e: 0}, {redirect: 1}).target, [0, 1, 2])
  assert.equal(resolve(next).after.record, null)
})

test('B4.1j · a dead signer falls back to highest living HP and can never be hit again', () => {
  const first = resolve(start([18, 15, 15]), {lastActor: 0})
  assert.deepEqual([first.after.life, first.after.record], [[0, 15, 15], 0])
  const s = {...first.after, e: 1, life: [0, 15, 22], openingLife: first.after.life}
  assert.deepEqual(intent(s, {redirect: 0}).forces, [0, 14, 0])
  assert.deepEqual(intent({...s, e: 0}).forces, [0, 8, 8])
  const solo = {...s, life: [0, 0, 15]}
  assert.deepEqual(intent(solo).forces, [0, 0, 14])
  assert.deepEqual(intent({...solo, e: 0}).forces, [0, 0, 8])
})

test('B4.1j · KPI growth applies only to future attacks, caps at four and can reset', () => {
  let s = start(life)
  for (const [current, e, hit, next] of [[0, 0, 8, 2], [2, 1, 16, 2], [2, 0, 10, 4], [4, 0, 12, 4]]) {
    const sh = [30, 30, 30]
    const first = resolve({...s, sh})
    assert.equal(first.strike.force, 18 + current)
    const second = resolve({...first.after, sh, e})
    assert.deepEqual([second.strike.force, second.after.kpi], [hit, next])
    const p = second.after
    const interrupted = resolve({...p, boss: p.before - 18, ward: 0})
    assert.deepEqual([interrupted.interrupted, interrupted.after.kpi], [true, 0])
    assert.equal(intent(interrupted.after).force, 18)
    s = resolve(p).after
    assert.deepEqual([s.ward, s.kpi], [11, next])
  }
})

test('B4.1j · protocol counts actual HP including fire, preserves stronger wards and weakening', () => {
  for (const [s, floor] of [[state(3), 11], [state(10, 80, 7), 14]]) {
    for (const ward of [0, 6, 16]) for (const tick of [0, 1, 2]) {
      const now = {...s, boss: s.boss - 17, ward, kpi: 2, weak: true}
      const r = resolve(now, {tick, redirect: 1, reflectCap: 10, perBlock: 4})
      assert.deepEqual([r.strike.target, r.strike.force, r.strike.missing], [[], 0, tick ? 0 : 1])
      assert.deepEqual([r.interrupted, r.after.kpi, r.after.ward],
        [tick > 0, tick ? 0 : 2, tick ? ward : Math.max(ward, floor)])
      assert.deepEqual([r.after.weak, r.fullBlocks, r.reflected, r.echo], [true, 0, 0, 0])
    }
  }
})

test('B4.1j · crossing on any regular move at 97 vs 96 schedules the door exactly once', () => {
  for (const [s, force, next, kpi, ward] of [
    [state(4, 97), 18, 'Rastúce KPI', 0, 0],
    [{...state(5, 97), e: 0, record: 1}, 8, 'Protokol nočnej mory', 2, 0],
    [state(6, 97), 0, 'Reorganizácia', 0, 11]
  ]) {
    const held = resolve(s)
    assert.equal(held.scene, null)
    assert.equal(intent({...held.after, e: 1}).name, next)
    const r = resolve({...s, boss: 96})
    assert.deepEqual([r.strike.phase, r.strike.force, r.scene], [1, force, 'Druhé dvere'])
    assert.deepEqual([r.after.finalTurn, r.after.record, r.after.ward, r.after.kpi], [s.turn + 1, null, ward, kpi])
    const p = intent(r.after)
    assert.deepEqual([p.phase, p.name, p.pending, p.force], [2, 'Posledný termín', true, 10 + kpi])
    const d = resolve(r.after, {cover: 'team'})
    assert.deepEqual([d.scene, d.after.boss, d.after.finalTurn], [null, 96, s.turn + 1])
    assert.equal(intent(d.after).force, 21 + kpi)
    assert.equal(resolve(d.after).scene, null)
  }
})

test('B4.1j · burn, full block and reflection can open the same final phase', () => {
  const s = state(4, 97)
  for (const r of [
    resolve(s, {tick: 1}),
    resolve({...s, sh: [18, 0, 0]}, {perBlock: 1}),
    resolve({...s, sh: [6, 0, 0], ward: 2}, {reflectCap: 3})
  ]) {
    assert.deepEqual([r.after.boss, r.after.ward, r.scene, r.after.finalTurn], [96, 0, 'Druhé dvere', 5])
    assert.equal(r.after.record, null)
  }
  const blocked = resolve({...s, sh: [6, 0, 0], ward: 3}, {reflectCap: 3})
  assert.deepEqual([blocked.after.boss, blocked.scene], [97, null])
  const lost = resolve({...s, life: [1, 0, 0]}, {tick: 1})
  assert.deepEqual([lost.outcome, lost.scene, lost.after.finalTurn], ['loss', null, null])
})

test('B4.1j · end phase I on turns 1–12 with every preceding KPI and protocol outcome', () => {
  let histories = 0
  for (let end = 1; end <= 12; end++) {
    const turns = Array.from({length: end}, (_, i) => i + 1)
    const forks = turns.filter(t => t % 3 !== 1)
    for (let mask = 0; mask < 2 ** forks.length; mask++) {
      const selected = t => (mask >> forks.indexOf(t)) & 1
      // Distribute 96 net damage over this synthetic trace, reserving 17 or
      // 18 HP for each protocol. This exercises the boundary, not a deck.
      const reserve = turns.filter(t => t % 3 === 0).reduce((n, t) => n + 17 + selected(t), 0)
      let budget = 96 - reserve, attacks = end - Math.floor(end / 3)
      let s = start(life), expected = 0
      for (const t of turns) {
        let loss
        const e = t % 3 === 2 ? selected(t) : 1
        if (t % 3 === 0) {
          loss = 17 + selected(t)
          if (loss === 18) expected = 0
        } else {
          loss = Math.floor(budget / attacks)
          budget -= loss
          attacks--
          if (!e) expected = Math.min(4, expected + 2)
        }
        const r = resolve({...s, e, sh: [30, 30, 30], boss: s.boss - loss, ward: 0})
        assert.equal(r.after.kpi, expected)
        assert.equal(r.scene, t === end ? 'Druhé dvere' : null)
        s = r.after
      }
      assert.deepEqual([s.boss, s.finalTurn, s.record], [96, end + 1, null])
      for (const cover of ['team', 0]) {
        const d = resolve(s, {cover})
        assert.deepEqual([d.strike.force, d.scene], [(cover === 0 ? 24 : 10) + expected, null])
        assert.equal(intent(d.after).name, 'Reorganizácia')
      }
      histories++
    }
  }
  assert.equal(histories, 595)
})

test('B4.1j · require explicit door choice, respect redirection only for single targets', () => {
  const s = {...door(), kpi: 4, life: [20, 0, 26], weak: true}
  const preview = intent(s)
  assert.deepEqual([preview.choice, preview.pending, preview.forces], ['team', true, [11, 0, 11]])
  assert.throws(() => resolve(s), RangeError)
  for (const cover of [null, false, 1, -1, 3, '0', 'all']) assert.throws(() => intent(s, {cover}), RangeError)
  const team = resolve(s, {cover: 'team', redirect: 2, weakPower: 4})
  assert.deepEqual([team.strike.pending, team.loss], [false, [10, 0, 10]])
  const one = resolve(s, {cover: 0, redirect: 2, weakPower: 4})
  assert.deepEqual([one.strike.choice, one.loss, one.after.weak], [0, [0, 0, 24], false])
  assert.deepEqual(intent(s, {cover: 2, redirect: 1}).forces, [0, 0, 25])
  assert.throws(() => resolve(one.after, {cover: 0}), RangeError)
  assert.equal(intent(one.after).pending, false)
})

test('B4.1j · only actual blocks power counters at the door, with no second strike', () => {
  const s = {...door(), ward: 3, sh: [10, 9, 15]}
  const effects = {perBlock: 4, reflectCap: 7}
  const all = resolve(s, {...effects, cover: 'team'})
  assert.deepEqual([all.blocked, all.fullBlocks, all.echo, all.reflected], [[10, 9, 10], 2, 8, 7])
  assert.deepEqual([all.loss, all.after.boss, all.after.ward], [[0, 1, 0], 84, 0])
  const one = resolve(s, {...effects, cover: 0})
  assert.deepEqual([one.blocked, one.fullBlocks, one.echo, one.reflected], [[10, 0, 0], 0, 0, 5])
  assert.deepEqual([one.loss, one.after.boss, one.after.ward], [[14, 0, 0], 94, 0])
})

test('B4.1j · door matrix over party HP, guards, shields, weakening, redirect and KPI', () => {
  let cases = 0
  const hp = [0, 1, 10, 24, 28]
  for (const a of hp) for (const b of hp) for (const c of hp) {
    const life = [a, b, c]
    const living = [0, 1, 2].filter(i => life[i])
    if (!living.length) continue
    for (const cover of ['team', ...living]) for (const redirect of [null, 0, 1, 2]) {
      for (const kpi of [0, 2, 4]) for (const reduction of [0, 3, 4]) for (const shield of [0, 6, 10, 24, 28]) {
        const s = {...door(), life, kpi, weak: !!reduction, sh: [shield, shield, shield]}
        const r = resolve(s, {cover, redirect, weakPower: reduction || 3})
        const power = (cover === 'team' ? 10 : 24) + kpi - reduction
        const slot = living.includes(redirect) ? redirect : cover
        const expected = life.map((v, i) => cover === 'team' || i === slot ?
          Math.max(0, v - Math.max(0, power - shield)) : v)
        assert.deepEqual(r.after.life, expected)
        assert.equal(r.outcome, expected.some(Boolean) ? 'active' : 'loss')
        assert.equal(r.scene, null)
        cases++
      }
    }
  }
  // 124 nonempty parties and 3 * 4 * 5^2 living guard choices.
  assert.equal(cases, (124 + 300) * 4 * 3 * 3 * 5)
})

test('B4.1j · KPI matrix for all survivor masks, records, energy branches and redirects', () => {
  let cases = 0
  for (let mask = 1; mask <= 7; mask++) for (const late of [false, true]) {
    const life = [21, 28, 28].map((v, i) => (mask & (1 << i)) ? v : 0)
    const fallback = life.indexOf(Math.max(...life))
    for (const record of [0, 1, 2]) for (const redirect of [null, 0, 1, 2]) {
      for (const e of [0, 1, 4]) for (const kpi of [0, 2, 4]) {
        const s = {...(late ? state(9, 96, 7) : state(8)), life, e, kpi, record}
        const p = intent(s, {redirect})
        const slot = life[redirect] ? redirect : life[record] ? record : fallback
        const power = kpi + (e ? (late ? 17 : 14) : (late ? 10 : 8))
        assert.deepEqual(p.forces, life.map((v, i) => v && (!e || i === slot) ? power : 0))
        assert.equal(p.nextKpi, e ? kpi : Math.min(4, kpi + 2))
        cases++
      }
    }
  }
  assert.equal(cases, 1512)
})

test('B4.1j · lethal direct damage and fire cancel every move, even a pending door', () => {
  const s = {...door(), boss: 3}
  assert.equal(intent(s, {tick: 2}).pending, true)
  assert.throws(() => resolve(s, {tick: 2}), RangeError)
  assert.equal(intent(s, {tick: 3}).pending, false)
  assert.equal(resolve(s, {tick: 3}).strike, null)
  for (const s of [start(life), marked(0, 0), state(3), door(), state(8, 40, 7),
    {...state(9, 40, 7), e: 1, record: 1}, state(10, 40, 7)]) {
    const direct = resolve({...s, boss: 0}, {tick: 8})
    const fire = resolve({...s, boss: 3}, {tick: 8})
    assert.deepEqual([direct.tick, fire.tick], [0, 3])
    for (const r of [direct, fire]) {
      assert.deepEqual([r.outcome, r.scene, r.strike, r.interrupted], ['win', null, null, null])
      assert.deepEqual([r.after.kpi, r.after.finalTurn, r.after.record], [0, null, null])
      assert.deepEqual([r.after.ward, r.loss, r.after.turn], [0, [0, 0, 0], s.turn])
      assert.equal(intent(r.after), null)
    }
  }
})

test('B4.1j · reflection win, loss and draw clear the final state, including on a solo run', () => {
  const s = {...door(), boss: 4, life: [0, 1, 0], kpi: 2}
  for (const [shield, cap, outcome] of [[12, 4, 'win'], [11, 4, 'draw'], [11, 3, 'loss']]) {
    const r = resolve({...s, sh: [0, shield, 0]}, {cover: 'team', reflectCap: cap})
    assert.deepEqual([r.outcome, r.after.turn, r.after.kpi, r.after.finalTurn], [outcome, 7, 0, null])
    assert.equal(intent(r.after), null)
  }
  assert.equal(intent(start([0, 0, 0])), null)
})

test('B4.1j · immutable inputs and independent repeated previews through the transition', () => {
  const party = Object.freeze([...life])
  const s = Object.freeze({...state(5, 97), boss: 96, life: party, openingLife: party,
    sh: Object.freeze([1, 2, 3]), e: 0, record: 1})
  const effects = Object.freeze({perBlock: 4, reflectCap: 3})
  const p = intent(s, effects)
  const a = resolve(s, effects), b = resolve(s, effects)
  assert.deepEqual(p, a.strike)
  assert.deepEqual(a, b)
  a.after.life[0] = 0
  a.strike.target.pop()
  a.strike.forces.fill(0)
  assert.deepEqual(b, resolve(s, effects))
  assert.deepEqual(b.after.life, [41, 26, 23])
  assert.deepEqual([b.after.kpi, b.after.record, b.after.finalTurn], [2, null, 6])
  assert.notEqual(start(party).life, party)
  assert.ok(Object.isFrozen(corporate.finale) && corporate.cycle.every(Object.isFrozen))
})

test('B4.1j · invalid HP, memory, phase, energy or stale choices fail before the strike', () => {
  for (const patch of [{turn: 0}, {turn: 1.5}, {before: 193}, {boss: -1}, {before: 191},
    {life: [1]}, {openingLife: [1, 2, -1]}, {ward: -1}, {sh: [0, 1, 0.5]}, {record: 2},
    {kpi: 2}, {turn: 3, kpi: 4}, {turn: 6, kpi: 6}, {turn: 7, kpi: 1}, {finalTurn: 1}]) {
    assert.throws(() => intent({...start(life), ...patch}), RangeError)
  }
  for (const finalTurn of [null, 0, 1, 4.5, 8]) assert.throws(() => intent({...door(), finalTurn}), RangeError)
  for (const patch of [{record: null}, {record: 3}, {e: -1}, {e: undefined}, {e: 1.5}]) {
    assert.throws(() => intent({...marked(), ...patch}), RangeError)
  }
  for (const effects of [{cover: 0}, {weakPower: 2}, {tick: -1}, {lastActor: 0}, {lastActor: 3}]) {
    assert.throws(() => intent({...start([0, 5, 2]), weak: true}, effects), RangeError)
  }
})
