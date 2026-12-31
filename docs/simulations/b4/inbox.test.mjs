import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {inbox, intent, resolve} from './inbox.mjs'

// The deck, owner lookup, initial deal and a shield cast come from the campaign.
// Boss 3 has no playable counterpart. Expectations below specify the proposal.
const ctx = context({})
const card = id => ({id, owner: ctx.a.owner(id)})
const deal = keys => [...keys].map(card)
const life = [48, 32, 28]
const start = {turn: 1, before: 144, boss: 144, life, openingHand: deal('vgaru')}
const reply = {...start, turn: 2, spam: 1}
const urgent = {...start, turn: 3}
const late = {before: 72, boss: 72}

function* subsets(values, count, offset = 0) {
  if (!count) {
    yield []
    return
  }
  for (let i = offset; i <= values.length - count; i++) {
    for (const rest of subsets(values, count - 1, i + 1)) yield [values[i], ...rest]
  }
}

test('B4.1c · two cycles, one-turn spam, marked hero falls, dead slots stay empty', () => {
  assert.equal(inbox.status, 'provisional')
  assert.equal(inbox.maxHp, 144)
  let state = start
  for (const [name, discard, forces, hp, spam] of [
    ['Duplicitné správy', [], [15, 0, 0], [33, 32, 28], 1],
    ['Odpovedať všetkým', ['v'], [7, 7, 7], [26, 25, 21], 0],
    ['Hlásenie o incidente', ['a'], [0, 15, 0], [26, 10, 21], 0],
    ['Duplicitné správy', [], [15, 0, 0], [11, 10, 21], 1],
    ['Odpovedať všetkým', ['v'], [7, 7, 7], [4, 3, 14], 0],
    ['Hlásenie o incidente', [], [0, 20, 0], [4, 0, 14], 0]
  ]) {
    const r = resolve(state, {discard})
    assert.deepEqual(r.strike, intent(state, {discard}))
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life, r.after.spam], [name, forces, hp, spam])
    assert.equal(r.outcome, 'active')
    state = {...r.after, openingHand: start.openingHand}
  }
  assert.throws(() => intent(state), RangeError) // Still contains the fallen hero's cards.
  const seventh = resolve({...state, openingHand: deal('vghpw')})
  assert.deepEqual(seventh.strike.target, [2])
  assert.deepEqual(seventh.loss, [0, 0, 14])
  assert.deepEqual(seventh.after.life, [4, 0, 0])
})

test('B4.1c · 73 vs 72 HP, wave size and all three base attacks', () => {
  for (const [hp, phase, flood, count, area, marked] of [[73, 1, 15, 1, 7, 20], [72, 2, 17, 2, 8, 22]]) {
    const boundary = {boss: hp, before: hp}
    const first = resolve({...start, ...boundary})
    const second = resolve({...reply, ...boundary, spam: count}, {discard: ['a', 'g'].slice(0, count)})
    const third = resolve({...urgent, ...boundary})
    assert.deepEqual([first.strike.phase, first.strike.force, first.after.spam], [phase, flood, count])
    assert.deepEqual([second.strike.phase, second.strike.force], [phase, area])
    assert.deepEqual([third.strike.phase, third.strike.force], [phase, marked])
  }
})

test('B4.1c · full cycle pressure and actual HP loss differ on a lethal hit', () => {
  for (const [hp, clean, pressure, lost] of [
    [144, false, 65, 65], [144, true, 51, 51],
    [72, false, 81, 77], [72, true, 58, 58]
  ]) {
    const first = resolve({...start, before: hp, boss: hp})
    const second = resolve({...first.after, openingHand: start.openingHand}, {
      discard: clean ? ['v', 'g'].slice(0, first.after.spam) : []
    })
    const third = resolve({...second.after, openingHand: start.openingHand}, {discard: clean ? ['a'] : []})
    const sum = values => values.reduce((a, b) => a + b, 0)
    assert.equal(sum([first, second, third].flatMap(r => r.strike.forces)), pressure)
    assert.equal(sum(life) - sum(third.after.life), lost)
  }
})

test('B4.1c · earlier wave survives phase crossing by cards, fire or reflection', () => {
  for (const [patch, effects] of [
    [{before: 73, boss: 72}, {}],
    [{before: 73, boss: 73}, {tick: 1}],
    [{before: 76, boss: 76, sh: [15, 0, 0]}, {perBlock: 4}]
  ]) {
    const first = resolve({...start, ...patch}, effects)
    assert.deepEqual([first.strike.phase, first.after.boss, first.after.spam], [1, 72, 1])
    const next = resolve({...first.after, openingHand: deal('vgaru')})
    assert.deepEqual([next.strike.phase, next.strike.forces, next.after.spam], [2, [11, 11, 11], 0])
  }
})

test('B4.1c · deal 1 keeps five real cards, cleans zero, one or two messages', () => {
  const s = ctx.begin(1)
  const original = structuredClone(s)
  const state = {...reply, ...late, spam: 2, openingHand: deal(s.hand)}
  assert.deepEqual(s.hand, ['r', 'h', 'a', 'w', 'p'])
  for (const [discard, force, slots, limit] of [[[], 14, 0, 5], [['h'], 11, 2, 6], [['p', 'h'], 8, 4, 7]]) {
    const r = resolve(state, {discard})
    const {hand} = r.strike
    assert.deepEqual([r.strike.force, hand.drawSlots, hand.cardLimit], [force, slots, limit])
    assert.deepEqual(hand.kept, s.hand.filter(k => !discard.includes(k)))
    assert.deepEqual(hand.discarded, s.hand.filter(k => discard.includes(k)))
    assert.deepEqual(r.loss, [force, force, force])
    assert.equal(r.after.spam, 0)
  }
  assert.deepEqual(s, original)
})

test('B4.1c · all 126 opening hands and every legal cleanup, including phase crossing', () => {
  let hands = 0, cases = 0
  for (const keys of subsets(ctx.a.deck, 5)) {
    hands++
    for (const [hp, spam, base] of [[144, 1, 7], [72, 1, 8], [72, 2, 8]]) {
      const state = {...reply, before: hp, boss: hp, spam, openingHand: deal(keys)}
      for (let n = 0; n <= spam; n++) for (const discard of subsets(keys, n)) {
        const {strike, after, loss} = resolve(state, {discard})
        const {hand} = strike
        assert.deepEqual(hand.eligible, keys)
        assert.equal(hand.maxDiscard, spam)
        assert.deepEqual(hand.kept, keys.filter(id => !discard.includes(id)))
        assert.deepEqual(hand.discarded, discard)
        assert.equal(hand.remainingSpam, spam - n)
        assert.equal(hand.kept.length + hand.remainingSpam + hand.drawSlots, 7)
        assert.deepEqual(loss, Array(3).fill(base + 3 * (spam - n)))
        assert.equal(after.spam, 0)
        cases++
      }
    }
  }
  assert.deepEqual([hands, cases], [126, 3528])
})

test('B4.1c · all opening hands, both urgent phases and every eligible discard', () => {
  let cases = 0
  for (const keys of subsets(ctx.a.deck, 5)) {
    const counts = ['vgd', 'aru', 'whp'].map(group => keys.filter(id => group.includes(id)).length)
    const mark = counts.indexOf(Math.max(...counts)) // HP in this fixture strictly descend.
    const eligible = keys.filter(id => ['vgd', 'aru', 'whp'][mark].includes(id))
    for (const [hp, power] of [[144, 20], [72, 22]]) {
      const state = {...urgent, before: hp, boss: hp, openingHand: deal(keys)}
      for (const discard of [[], ...eligible.map(id => [id])]) {
        const {strike, loss} = resolve(state, {discard})
        assert.deepEqual(strike.target, [mark])
        assert.equal(strike.hand.mark, mark)
        assert.deepEqual(strike.hand.eligible, eligible)
        assert.deepEqual(loss, life.map((_, i) => i === mark ? power - 5 * discard.length : 0))
        cases++
      }
    }
  }
  assert.equal(cases, 846)
})

test('B4.1c · urgent ties use opening HP and then party order, even after a discard', () => {
  const s = {...urgent, openingHand: deal('vgarh'), life: [31, 25, 24], openingLife: [20, 25, 24]}
  assert.deepEqual(intent(s).target, [1])
  const clean = intent(s, {discard: ['a']})
  assert.deepEqual([clean.target, clean.force], [[1], 15])
  const redirect = intent(s, {discard: ['r'], redirect: 2})
  assert.deepEqual([redirect.target, redirect.hand.mark, redirect.hand.eligible], [[2], 1, ['a', 'r']])
  assert.deepEqual(intent({...s, openingLife: [25, 25, 24]}).target, [0])
  assert.deepEqual(intent({...start, life: [0, 25, 25], openingHand: deal('aruhp')}, {redirect: 0}).target, [1])
})

test('B4.1c · a short deal protects the last card, one survivor takes one hit', () => {
  const s = {...reply, ...late, spam: 2, life: [0, 0, 28]}
  for (const [keys, discard, power] of [['', [], 14], ['p', [], 14], ['pw', ['p'], 11], ['pwh', ['p', 'w'], 8]]) {
    const r = resolve({...s, openingHand: deal(keys)}, {discard})
    assert.deepEqual(r.strike.target, [2])
    assert.deepEqual(r.loss, [0, 0, power])
    assert.equal(r.strike.hand.maxDiscard, discard.length)
    assert.equal(r.strike.hand.kept.length, keys.length ? 1 : 0)
  }
  assert.throws(() => intent({...s, openingHand: deal('p')}, {discard: ['p']}), RangeError)
  assert.deepEqual(intent({...urgent, openingHand: []}).target, [0])
})

test('B4.1c · deal 2, sacrificing the team shield can cost more than keeping spam', () => {
  const live = ctx.begin(2)
  assert.deepEqual(live.hand, ['g', 'h', 'r', 'w', 'a'])
  const s = {...reply, ...late, spam: 2, openingHand: deal(live.hand)}
  function defend(discard) {
    const {kept, discarded} = intent(s, {discard}).hand
    // Apply the opening choice once. The existing card rules supply only
    // the shield. No attack by a live boss is used to evaluate Inbox.
    const ready = {...live, hand: kept, discard: live.discard.concat(discarded)}
    const cast = action(ctx, ready, 'g')
    assert.equal(Boolean(cast), !discard.includes('g'))
    const result = resolve({...s, sh: cast?.after.sh ?? ready.sh}, {discard})
    return result.loss.reduce((sum, n) => sum + n, 0)
  }
  assert.equal(defend([]), 27)
  assert.equal(defend(['g']), 33)
  assert.equal(defend(['h']), 18)
  assert.equal(defend(['h', 'r']), 9)
})

test('B4.1c · cleanup, weakening, partial and full blocks, echo and capped reflection', () => {
  const s = {...reply, ...late, spam: 2, weak: true, sh: [6, 7, 10], ward: 3}
  const r = resolve(s, {discard: ['u'], weakPower: 4, perBlock: 4, reflectCap: 8, redirect: 0})
  assert.deepEqual(r.strike.forces, [7, 7, 7])
  assert.deepEqual(r.blocked, [6, 7, 7])
  assert.deepEqual(r.loss, [1, 0, 0])
  assert.deepEqual([r.fullBlocks, r.echo, r.reflected], [2, 8, 8])
  assert.deepEqual([r.after.boss, r.after.ward, r.after.weak], [59, 0, false])
  assert.equal(intent({...urgent, weak: true}, {discard: ['a']}).force, 12)
})

test('B4.1c · a full block stops damage, while a nonlethal flood still sends mail', () => {
  const r = resolve({...start, sh: [15, 0, 0]})
  assert.deepEqual(r.loss, [0, 0, 0])
  assert.equal(r.after.spam, 1)
  assert.equal(r.after.turn, 2)
})

test('B4.1c · lethal fire cancels all moves, and terminal results never carry spam', () => {
  for (const base of [start, reply, urgent]) {
    const s = {...base, boss: 3, ward: 6}
    const r = resolve(s, {tick: 5})
    assert.deepEqual([r.strike, r.tick, r.outcome, r.after.ward, r.after.spam], [null, 3, 'win', 6, 0])
    assert.deepEqual(r.after.life, life)
    assert.equal(intent(r.after), null)
    assert.equal(resolve(r.after).strike, null)
  }
  for (const [hp, boss, outcome] of [[1, 4, 'draw'], [1, 5, 'loss'], [20, 4, 'win']]) {
    const s = {...start, ...late, boss, life: [hp, 0, 0], sh: [9, 0, 0], openingHand: deal('vgd')}
    const r = resolve(s, {reflectCap: 8})
    assert.deepEqual([r.outcome, r.after.turn, r.after.spam], [outcome, 1, 0])
    assert.equal(intent(r.after), null)
  }
})

test('B4.1c · immutable snapshots, repeatable previews, independent output arrays', () => {
  const openingHand = Object.freeze(deal('vgaru').map(Object.freeze))
  const input = Object.freeze({...reply, ...late, life: Object.freeze([...life]), spam: 2, openingHand})
  const effects = Object.freeze({discard: Object.freeze(['r', 'g'])})
  const first = resolve(input, effects)
  assert.deepEqual(first, resolve(input, effects))
  first.after.life[0] = 0
  first.strike.hand.kept.pop()
  first.strike.hand.discarded.pop()
  const next = resolve(input, effects)
  assert.deepEqual(next.strike.hand.kept, ['v', 'a', 'u'])
  assert.deepEqual(next.strike.hand.discarded, ['g', 'r'])
  assert.deepEqual(next.after.life, [40, 24, 20])
  assert.equal(intent(input).hand.remainingSpam, 2)
})

test('B4.1c · reject invalid states, stale waves and impossible discards', () => {
  for (const change of [{turn: 0}, {boss: 145}, {before: 143}, {before: undefined}, {life: [1, 2]},
    {spam: 0}, {spam: undefined}, {spam: 2}, {spam: 3}, {spam: -1}, {openingHand: undefined},
    {openingHand: deal('vgdaru')}, {openingHand: deal('vaav')}, {openingHand: deal('z')},
    {openingHand: [{id: '', owner: 0}]}, {openingHand: [...deal('vgd'), {id: 'extra', owner: 0}]}]) {
    assert.throws(() => resolve({...reply, ...change}), RangeError)
  }
  assert.throws(() => resolve({...urgent, spam: 1}), RangeError)
  assert.throws(() => resolve(start, {discard: ['a']}), RangeError)
  assert.throws(() => resolve(urgent, {discard: ['v']}), RangeError)
  assert.throws(() => resolve(reply, {discard: ['a', 'u']}), RangeError)
  for (const discard of [['a', 'a'], ['unknown'], ['a', 'g', 'u'], 'v', new Array(1)]) {
    assert.throws(() => intent({...reply, ...late, spam: 2}, {discard}), RangeError)
  }
})
