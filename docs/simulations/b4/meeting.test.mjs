import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context, usable} from '../../../v2/live/combat.mjs'
import {meeting, start, allowed, speak, intent, resolve} from './meeting.mjs'

const life = [48, 32, 28]
const all = [0, 1, 2]
const vote = 'Zmena programu', attendance = 'Povinná porada', debate = 'Nekonečná diskusia'
const fresh = () => start(life)
const second = swapped => ({...fresh(), turn: 2, swapped})
const cast = (s, ...owners) => owners.reduce((state, owner) => speak(state, owner, all), s)
const subset = mask => all.filter(i => mask & (1 << i))

// Only card ownership, legal choices and immediate effects come from v21.
function play(ctx, live, model, key) {
  const keys = [...live.hand, '!0', '!1', '!2'].filter(k => usable(ctx, live, k))
  const candidates = keys.map(k => k.startsWith('!') ? Number(k[1]) : ctx.a.owner(k))
  const event = action(ctx, live, key)
  assert.ok(event)
  const next = speak(model, event.owner, candidates)
  const after = event.after
  const boss = model.boss - (live.boss - after.boss)
  return {live: after, model: {...next, boss, sh: after.sh, weak: after.weak}}
}

test('B4.1g · provisional profile, two cycles in different orders, no skipped or duplicate move', () => {
  assert.deepEqual([meeting.status, fresh().boss, meeting.phaseAt], ['provisional', 152, 76])
  let s = fresh()
  for (const [speakers, name, upcoming, forces, remaining, swapped, bonus] of [
    [[], vote, [debate, attendance], [14, 0, 0], [34, 32, 28], true, 0],
    [[], debate, [attendance, vote], [16, 0, 0], [18, 32, 28], true, 3],
    [all, attendance, [vote], [6, 6, 6], [12, 26, 22], null, 3],
    [[0, 2], vote, [attendance, debate], [0, 14, 0], [12, 12, 22], false, 3],
    [[1, 2, 0], attendance, [debate, vote], [6, 6, 6], [6, 6, 16], false, 3],
    [[], debate, [vote], [0, 0, 19], [6, 6, 0], null, 6]
  ]) {
    const ready = cast(s, ...speakers)
    const r = resolve(ready)
    assert.deepEqual(r.strike, intent(ready))
    assert.deepEqual([r.strike.name, r.strike.upcoming, r.strike.forces], [name, upcoming, forces])
    assert.deepEqual([r.after.life, r.after.swapped, r.after.discussionBonus], [remaining, swapped, bonus])
    assert.deepEqual(r.after.spoke, [])
    s = r.after
  }
  assert.deepEqual([s.turn, intent(s).name, intent(s).needed], [7, vote, 2])
})

test('B4.1g · live deal 4, two ways to spend three energy change the next attack', () => {
  const ctx = context({})
  for (const [sequence, hp, damage, next, interrupted] of [
    ['au', 134, 14, debate, false], ['vu', 142, 6, attendance, true]
  ]) {
    let s = {live: ctx.begin(4), model: fresh()}
    for (const key of sequence) s = play(ctx, s.live, s.model, key)
    const r = resolve(s.model)
    assert.deepEqual([s.live.e, r.after.boss, r.loss, r.interrupted], [1, hp, [damage, 0, 0], interrupted])
    assert.equal(r.strike.upcoming[0], next)
    assert.equal(intent(r.after).name, next)
  }
})

test('B4.1g · deal 2, speaking with the last energy prevents HP loss under the real team shield', () => {
  const ctx = context({})
  let s = {live: ctx.begin(2), model: second(false)}
  for (const key of 'gw') s = play(ctx, s.live, s.model, key)
  const early = resolve(s.model)
  assert.deepEqual([s.live.e, s.model.sh, early.loss, early.fullBlocks], [1, [5, 5, 5], [0, 3, 0], 2])
  const last = play(ctx, s.live, s.model, 'a')
  const full = resolve(last.model)
  assert.deepEqual([last.live.e, full.loss, full.fullBlocks, full.after.boss], [0, [0, 0, 0], 3, 143])
  assert.deepEqual([full.strike.forces, full.after.weak], [[3, 3, 3], false])
})

test('B4.1g · a charged ultimate supplies a second voice, passives and individual hits do not', () => {
  const ctx = context({prize: '+a'})
  let live = ctx.begin(3)
  for (const key of ['w', 'p', 'u', 'end']) live = action(ctx, live, key).after
  const first = play(ctx, live, start(live.life), 'g')
  assert.deepEqual([first.live.e, first.live.charge, intent(first.model).needed], [2, 6, 1])
  const same = play(ctx, first.live, first.model, '!0')
  const other = play(ctx, first.live, first.model, '!1')
  assert.deepEqual([same.model.spoke, other.model.spoke, other.live.e], [[0], [0, 1], 0])
  assert.equal(resolve(same.model, {tick: 3, reflectCap: 5}).interrupted, false)
  assert.equal(resolve(other.model).interrupted, true)
})

test('B4.1g · preview changes on the second distinct voice, order locks until the next vote', () => {
  let s = fresh()
  for (const [owner, needed] of [[1, 1], [1, 1], [0, 0], [2, 0]]) {
    s = speak(s, owner, all)
    const p = intent(s)
    assert.deepEqual([p.needed, p.swapped, p.force], [needed, needed > 0, 14])
  }
  const r = resolve(s)
  assert.deepEqual([r.after.swapped, r.after.spoke, intent(r.after).forces], [false, [], [11, 11, 11]])
  const last = resolve(r.after).after
  assert.equal(intent(last).name, debate)
  const next = resolve(last).after
  assert.deepEqual([next.swapped, intent(next).needed], [null, 2])
})

test('B4.1g · priority follows available actions, including new draws and running out of energy', () => {
  const s = speak(second(false), 0, [0, 0, 1])
  assert.deepEqual(allowed(s, [0, 0, 1]), [1])
  assert.throws(() => speak(s, 0, [0, 1]), RangeError)
  assert.deepEqual(allowed(s, [0, 0]), [0])
  const again = speak(s, 0, [0])
  assert.deepEqual(intent(again).forces, [6, 11, 11])
  assert.deepEqual(allowed(again, [2, 0]), [2])
  assert.deepEqual(allowed(again, []), [])
  assert.deepEqual(allowed(cast(again, 1, 2), [2, 0, 1]), all)
  for (const move of [fresh(), second(true)]) assert.deepEqual(allowed(cast(move, 0), all), all)
})

test('B4.1g · all living, participating and playable subsets preserve a legal choice when one exists', () => {
  let cases = 0
  for (let alive = 1; alive < 8; alive++) {
    const life = all.map(i => (alive & (1 << i)) ? 20 : 0)
    for (let used = 0; used < 8; used++) for (let can = 0; can < 8; can++) {
      if ((used | can) & ~alive) continue
      const spoke = subset(used), candidates = subset(can)
      const s = {...second(false), life, spoke}
      const options = allowed(s, candidates)
      assert.deepEqual(options, subset((can & ~used) || can))
      assert.equal(options.length > 0, can !== 0)
      for (const i of candidates) {
        if (options.includes(i)) assert.deepEqual(speak(s, i, candidates).spoke, subset(used | (1 << i)))
        else assert.throws(() => speak(s, i, candidates), RangeError)
      }
      const needed = Math.max(0, Math.min(2, subset(alive).length) - spoke.length)
      const v = intent({...start(life), spoke})
      assert.deepEqual([v.needed, v.swapped], [needed, needed > 0])
      cases++
    }
  }
  assert.equal(cases, 124)
})

test('B4.1g · a sole survivor can object, play repeatedly and earn relief only once', () => {
  const first = start([0, 0, 28])
  assert.equal(intent(first).needed, 1)
  const s = resolve(speak(first, 2, [2])).after
  assert.equal(intent(s).name, attendance)
  const again = speak(speak(s, 2, [2]), 2, [2])
  assert.deepEqual([again.spoke, intent(again).forces], [[2], [0, 0, 6]])
  assert.deepEqual(allowed(again, [2]), [2])
  assert.equal(resolve(again).after.life[2], 8)
})

test('B4.1g · each attack at 77 and 76 HP, including both orders and partial attendance', () => {
  for (const [hp, phase, single, area, rising] of [[77, 1, 14, 11, 16], [76, 2, 16, 13, 18]]) {
    const s = {...fresh(), before: hp, boss: hp}
    assert.deepEqual([intent(s).phase, intent(s).force], [phase, single])
    for (const swapped of [false, true]) {
      for (const turn of [2, 3]) {
        const p = intent({...s, turn, swapped, spoke: [1]})
        const isMeeting = swapped ? turn === 3 : turn === 2
        assert.deepEqual([p.phase, p.spread], [phase, isMeeting])
        assert.deepEqual(p.forces, isMeeting ? [area, area - 5, area] : [rising, 0, 0])
      }
    }
  }
})

test('B4.1g · cards, burn and counter change the next phase without revising the vote', () => {
  const s = {...cast(fresh(), 0, 1), before: 77, boss: 77}
  for (const r of [resolve({...s, boss: 76}), resolve(s, {tick: 1}),
    resolve({...s, sh: [14, 0, 0]}, {perBlock: 1})]) {
    assert.deepEqual([r.strike.phase, r.strike.force, r.after.boss, r.after.swapped], [1, 14, 76, false])
    const next = intent(r.after)
    assert.deepEqual([next.name, next.phase, next.forces], [attendance, 2, [13, 13, 13]])
  }
  const late = resolve({...second(true), before: 77, boss: 76})
  assert.deepEqual([late.strike.force, late.after.discussionBonus, intent(late.after).force], [16, 3, 13])
})

test('B4.1g · opening HP, tie order, redirection and a fallen voter', () => {
  const s = {...fresh(), life: [39, 12, 21], openingLife: [10, 12, 12]}
  assert.deepEqual(intent(s).target, [1])
  const r = resolve(cast(s, 1, 2), {redirect: 1})
  assert.deepEqual([r.loss, r.after.life, r.after.swapped], [[0, 12, 0], [39, 0, 21], false])
  const next = intent(r.after, {redirect: 2})
  assert.deepEqual([next.target, next.forces], [[0, 2], [11, 0, 11]])
  const last = resolve(r.after).after
  assert.deepEqual(intent(last, {redirect: 1}).forces, [16, 0, 0])
  assert.deepEqual(intent(last, {redirect: 2}).forces, [0, 0, 16])
})

test('B4.1g · Discussion growth uses the redirected hit after weakening, down to one missing shield', () => {
  const s = {...second(true), turn: 8, discussionBonus: 6, weak: true, before: 76, boss: 76}
  const effects = {redirect: 2, weakPower: 4}
  for (const shield of [0, 19, 20, 21]) {
    const p = {...s, sh: [30, 0, shield]}
    const r = resolve(p, effects)
    const full = shield >= 20
    assert.deepEqual([intent(p, effects).missingShield, r.strike.force], [Math.max(0, 20 - shield), 20])
    assert.deepEqual([r.interrupted, r.after.discussionBonus, r.after.weak], [full, full ? 0 : 6, false])
    assert.deepEqual(r.loss, [0, 0, Math.max(0, 20 - shield)])
  }
})

test('B4.1g · all 256 sequences of four votes and four complete or partial blocks', () => {
  let turns = 0
  for (let votes = 0; votes < 16; votes++) for (let blocks = 0; blocks < 16; blocks++) {
    let s = fresh(), bonus = 0
    const future = []
    for (let cycle = 0; cycle < 4; cycle++) {
      const objected = !!(votes & (1 << cycle))
      const protectedHit = !!(blocks & (1 << cycle))
      const order = objected ? [vote, attendance, debate] : [vote, debate, attendance]
      for (const name of order) {
        if (name === vote && objected) s = cast(s, 0, 1)
        const expected = name === vote ? 14 : name === attendance ? 11 : 16 + bonus
        const shield = name === debate && !protectedHit ? expected - 1 : expected
        const r = resolve({...s, sh: [shield, shield, shield]})
        assert.deepEqual([r.strike.name, r.strike.force], [name, expected])
        if (future.length) assert.equal(future.shift(), name)
        if (name === vote) future.push(...r.strike.upcoming)
        if (name === debate) bonus = protectedHit ? 0 : Math.min(6, bonus + 3)
        assert.equal(r.after.discussionBonus, bonus)
        s = r.after
        turns++
      }
      assert.equal(future.length, 0)
    }
  }
  assert.equal(turns, 3072)
})

test('B4.1g · individual relief precedes block reactions and retaliation through a ward', () => {
  const s = {...cast(second(false), 0, 2), weak: true, sh: [3, 6, 8], ward: 5}
  const r = resolve(s, {weakPower: 4, perBlock: 4, reflectCap: 5, redirect: 2})
  assert.deepEqual([r.strike.forces, r.blocked, r.loss], [[2, 7, 2], [2, 6, 2], [0, 1, 0]])
  assert.deepEqual([r.fullBlocks, r.echo, r.reflected, r.after.ward, r.after.boss], [2, 8, 5, 0, 144])
  assert.equal(r.interrupted, null)
})

test('B4.1g · direct and burning kills cancel all moves, speakers and pending order', () => {
  for (const state of [fresh(), second(true), second(false), {...second(true), turn: 8, discussionBonus: 6}]) {
    const s = {...cast(state, 1), boss: 2, sh: [15, 15, 15]}
    const fire = resolve(s, {tick: 5, perBlock: 4})
    const direct = resolve({...s, boss: 0}, {tick: 5})
    assert.deepEqual([fire.tick, direct.tick], [2, 0])
    for (const r of [fire, direct]) {
      assert.deepEqual([r.strike, r.interrupted, r.echo, r.outcome], [null, null, 0, 'win'])
      assert.deepEqual([r.after.swapped, r.after.discussionBonus, r.after.spoke], [null, 0, []])
      assert.equal(intent(r.after), null)
      assert.deepEqual(allowed(r.after, all), [])
      assert.throws(() => speak(r.after, 1, all), RangeError)
    }
  }
})

test('B4.1g · a final counter can win or draw, no growth or agenda after termination', () => {
  const s = {...second(true), turn: 5, life: [1, 0, 0], discussionBonus: 3, boss: 5}
  for (const [shield, cap, outcome] of [[19, 5, 'win'], [18, 5, 'draw'], [18, 4, 'loss']]) {
    const r = resolve({...s, sh: [shield, 0, 0]}, {reflectCap: cap})
    assert.deepEqual([r.strike.force, r.outcome, r.after.turn], [19, outcome, 5])
    assert.deepEqual([r.after.swapped, r.after.discussionBonus, r.interrupted], [null, 0, null])
    assert.equal(intent(r.after), null)
  }
})

test('B4.1g · forecasts, eligible choices and states are independent, with frozen inputs', () => {
  const s = Object.freeze({...fresh(), life: Object.freeze([...life]), openingLife: Object.freeze([...life]),
    sh: Object.freeze([1, 2, 3]), spoke: Object.freeze([0])})
  const candidates = Object.freeze([0, 1, 1, 2])
  const effects = Object.freeze({redirect: 2})
  const next = speak(s, 1, candidates)
  for (const key of ['life', 'openingLife', 'sh', 'spoke']) assert.notEqual(s[key], next[key])
  assert.deepEqual(resolve(s, effects), resolve(s, effects))
  allowed(s, candidates).pop()
  intent(s).upcoming.reverse()
  resolve(s).after.spoke.push(1)
  assert.deepEqual([allowed(s, candidates), intent(s).upcoming], [all, [debate, attendance]])
  assert.deepEqual([resolve(s).after.spoke, fresh().spoke], [[], []])
})

test('B4.1g · reject impossible schedules, stale speakers, dead actors and malformed state', () => {
  for (const patch of [{turn: 0}, {turn: 1.5}, {before: 153}, {boss: -1}, {before: 151},
    {life: [1, 2]}, {openingLife: [1, 0, -1]}, {sh: [0, 0, 0.5]}, {swapped: false}, {turn: 2},
    {turn: 3, swapped: 1}, {spoke: [2, 2]}, {spoke: [3]}, {life: [0, 1, 1], spoke: [0]},
    {discussionBonus: 3}, {turn: 3, swapped: false, discussionBonus: 3},
    {turn: 4, discussionBonus: 6}, {turn: 7, discussionBonus: 1}, {turn: 10, discussionBonus: 9}]) {
    assert.throws(() => resolve({...fresh(), ...patch}), RangeError)
  }
  assert.throws(() => intent({...fresh(), weak: true}, {weakPower: 9}), RangeError)
  for (const candidates of [null, 1, ['1'], [0, 3], [0, , 1], [2]]) {
    assert.throws(() => allowed(start([3, 2, 0]), candidates), RangeError)
  }
  assert.throws(() => speak(fresh(), 1, [0, 2]), RangeError)
})
