import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {hallucination, start, offer, identify, play, intent, resolve} from './hallucination.mjs'

const life = [48, 32, 28]
const ctx = context({})
const card = key => ({key, owner: ctx.a.owner(key), cost: ctx.a.cost(key)})
const state = (turn, hp = 176) => ({...start(life), turn, before: hp, boss: hp})
const opening = (keys, hp = 176, layout = 0, second = 24) =>
  ({...state(1, hp), openingHand: [...keys].map(card), layout, second})
const solve = puzzle => puzzle.cards.flatMap((f, i) => f.clock === f.reflection ? [] : [i])
const attack = (key, amount) => ({...card(key), amount})

test('B4.1i · provisional profile and two complete cycles with different mirror choices', () => {
  assert.deepEqual([hallucination.status, start(life).boss, hallucination.phaseAt], ['provisional', 176, 88])
  let s = start(life)
  for (const [turn, name, forces, remaining, memory] of [
    [1, 'Falošný odraz', [21, 0, 0], [32, 32, 28], ['a']],
    [2, 'Strojové učenie', [8, 8, 8], [29, 29, 25], []],
    [3, 'Vyčerpané tokeny', [18, 0, 0], [16, 29, 25], []],
    [4, 'Falošný odraz', [0, 16, 0], [16, 18, 25], ['a']],
    [5, 'Strojové učenie', [8, 8, 8], [13, 15, 22], []],
    [6, 'Vyčerpané tokeny', [0, 0, 18], [13, 15, 9], []]
  ]) {
    if (turn === 1 || turn === 4) {
      s = identify({...s, openingHand: [card('a')], layout: 0}, turn === 1 ? [] : [0]).after
      s = play(s, attack('a', 8)).after
    }
    const ready = {...s, sh: [5, 5, 5]}
    const r = resolve(ready)
    assert.deepEqual(intent(ready), r.strike)
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life], [name, forces, remaining])
    assert.deepEqual([r.after.turn, r.after.learned, r.after.check, r.after.paid], [turn + 1, memory, null, false])
    s = r.after
  }
  assert.equal(s.boss, 160)
})

test('B4.1i · live deal 1, wrong and correct choice leave the very same five cards', () => {
  const live = ctx.begin(1)
  const s = opening(live.hand, 176, 13)
  const puzzle = offer(s)
  assert.deepEqual(puzzle.cards.map(c => c.face), ['r', 'h', 'w', 'a', 'w', 'p'])
  assert.deepEqual(puzzle.cards[2], {face: 'w', owner: 2, clock: 24, reflection: 23})
  assert.deepEqual(puzzle.cards[4], {face: 'w', owner: 2, clock: 24, reflection: 24})
  assert.deepEqual([intent(s).pending, intent(s).force], [true, 21])
  for (const marked of [[], [4], [2]]) {
    const {hand, after} = identify(s, marked)
    const correct = marked[0] === 2
    assert.deepEqual(hand, s.openingHand)
    assert.deepEqual(hand.map(c => c.key), live.hand)
    const r = resolve(after)
    assert.deepEqual([r.interrupted, r.loss[0], r.strike.pending], [correct, correct ? 16 : 21, false])
    assert.throws(() => identify(after, []), RangeError)
  }
})

test('B4.1i · same two energy on the next live hand, a different attack beats the learned attack', () => {
  // Only draws, prices, shield and raw direct damage come from the campaign.
  const live = ctx.begin(1)
  const first = action(ctx, live, 'a')
  const check = identify(opening(live.hand, 176, 13), [2]).after
  const learned = resolve(play(check, attack('a', first.raw)).after).after
  assert.deepEqual([learned.boss, intent(learned).resistant], [168, ['a']])
  const second = action(ctx, first.after, 'end').after
  assert.deepEqual(second.hand, ['v', 'u', 'g', 'd', 'a'])
  const v = action(ctx, second, 'v')
  const ready = {...play(learned, card('v')).after, sh: v.after.sh}
  for (const [key, strength, resisted, left] of [['a', 8, 4, 164], ['d', 7, 0, 161]]) {
    const cast = action(ctx, v.after, key)
    const amount = v.after.boss - cast.after.boss
    assert.deepEqual([cast.after.e, amount, cast.after.sh], [2, strength, [8, 0, 0]])
    const hit = play(ready, attack(cast.id, amount))
    assert.deepEqual([hit.resisted, hit.after.boss], [resisted, left])
    const end = resolve(hit.after)
    assert.deepEqual([end.loss, end.after.learned], [[0, 8, 8], []])
    assert.equal(play(end.after, attack('a', 8)).lost, 8)
  }
})

test('B4.1i · every layout with zero to five cards, both phases, all legal sets of guesses', () => {
  let layouts = 0, choices = 0, distinct = 0
  for (let n = 0; n <= 5; n++) for (const hp of [89, 88]) {
    const copies = Math.min(n, hp === 89 ? 1 : 2)
    const size = n + copies
    const count = copies === 0 ? 1 : copies === 1 ? n * size : n * (n - 1) * size * (size - 1)
    const positions = new Set(), views = new Set()
    for (let layout = 0; layout < count; layout++) {
      const s = opening('vaupw'.slice(0, n), hp, layout, 0)
      const puzzle = offer(s)
      views.add(JSON.stringify(puzzle.cards))
      const fake = solve(puzzle)
      assert.deepEqual([puzzle.copies, puzzle.cards.length, fake.length], [copies, size, copies])
      assert.ok(size <= 7)
      const originals = puzzle.cards.filter(f => f.clock === f.reflection)
      assert.deepEqual(originals.map(f => f.face), s.openingHand.map(c => c.key))
      assert.equal(new Set(fake.map(i => puzzle.cards[i].face)).size, copies)
      for (const i of fake) {
        positions.add(i)
        const f = puzzle.cards[i]
        assert.deepEqual([f.clock, f.reflection], [0, 59])
        assert.ok(originals.some(o => o.face === f.face && o.owner === f.owner))
      }
      const guesses = [[]]
      for (let i = 0; i < size; i++) {
        guesses.push([i])
        if (copies === 2) for (let j = 0; j < i; j++) guesses.push([j, i])
      }
      for (const chosen of guesses) {
        const {hand, after} = identify(s, chosen)
        const missed = fake.filter(i => !chosen.includes(i)).length
        assert.deepEqual(hand, s.openingHand)
        assert.equal(intent(after).force, (hp === 89 ? 16 : 19) + missed * 5)
        assert.equal(after.check.missed, missed)
        choices++
      }
      layouts++
    }
    assert.equal(positions.size, size)
    // Either insertion order of two distinct copies can produce the same view.
    assert.equal(views.size, copies === 2 ? count / 2 : count)
    distinct += views.size
  }
  assert.equal(distinct, 71 + 675)
  assert.equal(layouts, 1418)
  // For m displayed cards there are 1 + m guesses, plus m*(m-1)/2 for two copies.
  assert.equal(choices, 421 + 34471)
})

test('B4.1i · every second on the clock, one survivor, a single card and an empty deal', () => {
  for (let second = 0; second < 60; second++) {
    const s = {...opening('a', 88, second, second), life: [0, 30, 0]}
    const puzzle = offer(s)
    assert.equal(puzzle.copies, 1)
    assert.equal(puzzle.cards[second % 2].reflection, (second + 59) % 60)
    const choice = identify(s, solve(puzzle))
    assert.deepEqual(choice.hand, [card('a')])
    assert.deepEqual(intent(choice.after, {redirect: 2}).forces, [0, 19, 0])
    assert.equal(play(choice.after, attack('a', 8)).lost, 8)
  }
  const s = opening('', 88)
  assert.deepEqual(offer(s), {cards: [], copies: 0})
  const empty = resolve(identify(s, []).after)
  assert.deepEqual([empty.strike.bonus, empty.interrupted], [0, null])
})

test('B4.1i · two copies reward partial recognition without replacing a real card', () => {
  const s = opening('vaupw', 88, 173)
  const [a, b] = solve(offer(s))
  const real = offer(s).cards.findIndex(c => c.clock === c.reflection)
  for (const [marks, force] of [[[], 29], [[a], 24], [[real, b], 24], [[b, a], 19]]) {
    const choice = identify(s, marks)
    const r = resolve(choice.after)
    assert.deepEqual([r.strike.force, r.interrupted, choice.hand.length], [force, force === 19, 5])
  }
})

test('B4.1i · 89 vs 88 HP at announcement for every move', () => {
  for (const [hp, phase, copies, single, area, fee] of [[89, 1, 1, 16, 8, 18], [88, 2, 2, 19, 10, 21]]) {
    const s = opening('au', hp)
    const puzzle = offer(s)
    const p = intent(identify(s, solve(puzzle)).after)
    assert.deepEqual([p.phase, puzzle.copies, p.force], [phase, copies, single])
    assert.deepEqual(intent(state(2, hp)).forces, [area, area, area])
    assert.deepEqual(intent(state(3, hp)).forces, [fee, 0, 0])
  }
})

test('B4.1i · upgrade after direct damage, burn or retaliation preserves choice and learned key', () => {
  const s = identify(opening('au', 89), []).after
  const direct = play(s, attack('a', 1)).after
  for (const r of [resolve(direct), resolve(s, {tick: 1}), resolve({...s, sh: [21, 0, 0]}, {perBlock: 1})]) {
    assert.deepEqual([r.strike.phase, r.strike.missed, r.strike.force], [1, 1, 21])
    assert.deepEqual([r.upgrade, r.after.boss, intent(r.after).force], ['Nová verzia', 88, 10])
    assert.equal(resolve(r.after).upgrade, null)
  }
  assert.deepEqual(intent(resolve(direct).after).resistant, ['a'])
  const third = resolve({...state(3, 89), boss: 88})
  assert.deepEqual([third.strike.force, third.upgrade], [18, 'Nová verzia'])
  assert.equal(offer({...third.after, openingHand: [card('a'), card('u')], layout: 2}).copies, 2)
})

test('B4.1i · only real direct attacks teach resistance, once per key and for one turn', () => {
  let s = identify(opening('vaur'), []).after
  for (const c of [card('v'), attack('a', 8), attack('a', 8), attack('u', 10),
    {key: '!1', owner: 1, cost: 2, ultimate: true, amount: 14}]) {
    const r = play(s, c)
    assert.equal(r.resisted, 0)
    s = r.after
  }
  const next = resolve(s, {tick: 3}).after
  assert.deepEqual(next.learned, ['a', 'u'])
  assert.deepEqual(intent(next).resistant, ['a', 'u'])
  assert.equal(play(next, attack('d', 7)).lost, 7)
  assert.equal(play(next, attack('u', 9)).lost, 5)
  assert.equal(play(next, attack('a', 1)).lost, 1)
  assert.equal(play(next, {...attack('a', 14), ultimate: true}).lost, 14)
  const r = resolve(next, {tick: 7})
  assert.deepEqual([r.tick, r.after.learned, r.after.boss], [7, [], next.boss - 7])
})

test('B4.1i · even a fully blocked attack teaches the key, bypass ignores only the ward', () => {
  const ready = identify({...opening('au'), ward: 11}, [0]).after
  const first = play(ready, attack('a', 8))
  assert.deepEqual([first.blocked, first.lost, first.after.ward], [8, 0, 3])
  const second = resolve(first.after).after
  assert.deepEqual(intent(second).resistant, ['a'])
  const normal = play(second, attack('a', 8))
  const piercing = play(second, {...attack('a', 8), bypass: true})
  assert.deepEqual([normal.resisted, normal.lost, normal.after.ward], [4, 1, 0])
  assert.deepEqual([piercing.resisted, piercing.lost, piercing.after.ward], [4, 4, 3])
  const third = resolve(piercing.after).after
  assert.deepEqual([third.learned, play(third, attack('a', 8)).lost], [[], 5])
})

test('B4.1i · resistance before ward, half rounded down once per cast, excess clamped', () => {
  let cases = 0
  for (const known of [false, true]) for (const bypass of [false, true]) {
    for (let boss = 1; boss <= 16; boss++) for (let ward = 0; ward <= 8; ward++) {
      const s = {...state(2), boss, ward, learned: known ? ['a'] : []}
      for (let amount = 0; amount <= 20; amount++) {
        const r = play(s, {...attack('a', amount), bypass})
        const incoming = known ? Math.ceil(amount / 2) : amount
        const blocked = bypass ? 0 : Math.min(incoming, ward)
        assert.equal(r.resisted + r.blocked + r.lost + r.excess, amount)
        assert.equal(r.resisted, amount - incoming)
        assert.equal(r.after.ward, ward - blocked)
        assert.equal(r.after.boss, Math.max(0, boss - incoming + blocked))
        assert.equal(r.excess, Math.max(0, incoming - blocked - boss))
        cases++
      }
    }
  }
  assert.equal(cases, 12096)
})

test('B4.1i · fee only on first ordinary card, preview or ultimate never spends it', () => {
  const s = state(3)
  const ulti = play(s, {owner: 0, key: '!0', cost: 2, ultimate: true})
  assert.deepEqual([ulti.price, ulti.after.paid, intent(ulti.after).extra], [2, false, 1])
  const expensive = play(ulti.after, attack('u', 10))
  assert.deepEqual([expensive.price, expensive.extra], [3, 1])
  // With two energy left the quote is declined. Continue from the old state.
  const first = play(ulti.after, card('v'))
  assert.deepEqual([first.price, first.after.paid, intent(first.after).extra], [2, true, 0])
  assert.equal(play(first.after, attack('u', 10)).price, 2)
  assert.equal(resolve(first.after).after.paid, false)
  assert.equal(resolve(s).after.paid, false)
  assert.equal(play(s, {...card('v'), cost: 0}).price, 1)
})

test('B4.1i · stable opening ties, redirect, weakening and team reactions', () => {
  const s = {...identify(opening('v'), [0]).after, openingLife: [19, 22, 22], weak: true}
  assert.deepEqual(intent(s).forces, [0, 13, 0])
  assert.deepEqual(intent(s, {redirect: 2, weakPower: 4}).forces, [0, 0, 12])
  assert.deepEqual(intent({...s, life: [39, 20, 0]}, {redirect: 2}).forces, [0, 13, 0])
  const area = resolve({...state(2), weak: true, sh: [5, 3, 5], ward: 2},
    {redirect: 1, perBlock: 4, reflectCap: 5})
  assert.deepEqual([area.strike.target, area.loss, area.fullBlocks], [[0, 1, 2], [0, 2, 0], 2])
  assert.deepEqual([area.echo, area.reflected, area.after.boss, area.after.weak], [8, 5, 165, false])
  const solo = {...state(2), life: [0, 0, 8]}
  assert.deepEqual([intent(solo).target, resolve(solo).outcome], [[2], 'loss'])
})

test('B4.1i · direct and burning kills cancel all three moves, memory, fees and upgrades', () => {
  const mirror = play(identify(opening('au'), []).after, attack('a', 8)).after
  const learning = {...state(2), learned: ['a']}
  const last = play(state(3), card('v')).after
  for (const move of [mirror, learning, last]) {
    const s = {...move, boss: 2}
    const direct = resolve(play(s, attack('a', 4)).after, {tick: 5})
    const fire = resolve(s, {tick: 5})
    assert.deepEqual([direct.tick, fire.tick], [0, 2])
    for (const r of [direct, fire]) {
      assert.deepEqual([r.outcome, r.strike, r.upgrade, r.interrupted], ['win', null, null, null])
      assert.deepEqual([r.after.check, r.after.learned, r.after.paid], [null, [], false])
      assert.deepEqual(r.loss, [0, 0, 0])
      assert.equal(intent(r.after), null)
      assert.throws(() => play(r.after, card('v')), RangeError)
    }
  }
})

test('B4.1i · no surviving memory on reflection win, defeat or draw', () => {
  const learned = play(identify(opening('a'), [0]).after, attack('a', 8)).after
  const s = {...learned, boss: 3, life: [1, 0, 0]}
  for (const [shield, cap, outcome] of [[16, 3, 'win'], [15, 3, 'draw'], [15, 2, 'loss']]) {
    const r = resolve({...s, sh: [shield, 0, 0]}, {reflectCap: cap})
    assert.deepEqual([r.reflected, r.outcome, r.after.turn, r.upgrade], [cap, outcome, 1, null])
    assert.deepEqual([r.after.learned, r.after.check, r.interrupted], [[], null, null])
  }
})

test('B4.1i · independent immutable deals, repeated previews and no leaked puzzle flags', () => {
  const s = Object.freeze({...opening('au', 88, 4), openingHand: Object.freeze(['a', 'u'].map(k => Object.freeze(card(k)))),
    life: Object.freeze([...life]), sh: Object.freeze([1, 2, 3]), openingLife: Object.freeze([...life]),
    learned: Object.freeze([])})
  const puzzle = offer(s)
  assert.deepEqual(offer(s), puzzle)
  for (const f of puzzle.cards) assert.deepEqual(Object.keys(f).sort(), ['clock', 'face', 'owner', 'reflection'])
  const marked = Object.freeze(solve(puzzle))
  const a = identify(s, marked)
  const b = identify(s, marked)
  assert.deepEqual(a, b)
  assert.equal('openingHand' in a.after, false)
  a.hand[0].key = 'x'
  puzzle.cards.pop()
  assert.deepEqual(b.hand, s.openingHand)
  const played = play(a.after, Object.freeze(attack('a', 8)))
  for (const key of ['check', 'life', 'sh', 'openingLife', 'learned']) assert.notEqual(played.after[key], a.after[key])
  const next = resolve(played.after).after
  intent(next).resistant.pop()
  assert.deepEqual(next.learned, ['a'])
  assert.deepEqual(start(life).learned, [])
})

test('B4.1i · reject malformed hands, invalid picks and attempts to bypass the mirror choice', () => {
  const s = opening('av')
  for (const openingHand of [undefined, null, [card('a'), card('a')], [{key: '', owner: 1}],
    [{key: 'x', owner: 3}], [, card('v')], [...'abcdef'].map((key, i) => ({key, owner: i % 3})),
    [...'abcd'].map(key => ({key, owner: 0}))]) {
    assert.throws(() => offer({...s, openingHand}), RangeError)
  }
  for (const patch of [{life: [0, 10, 2]}, {layout: -1}, {layout: 0.1}, {second: 60}, {second: -1}]) {
    assert.throws(() => offer({...s, ...patch}), RangeError)
  }
  for (const marked of [null, [0, 1], [-1], [1.5], [3], ['1'], Array(1)]) {
    assert.throws(() => identify(s, marked), RangeError)
  }
  assert.throws(() => identify(opening('av', 88), [1, 1]), RangeError)
  assert.throws(() => resolve(s), RangeError)
  assert.throws(() => play(s, card('v')), RangeError)
  assert.throws(() => play(identify(s, []).after, {...offer(s).cards[0], cost: 1}), RangeError)
  assert.throws(() => offer(state(2)), RangeError)
})

test('B4.1i · reject impossible phases, stale memory or charges and invalid actions', () => {
  for (const patch of [{turn: 0}, {turn: 1.5}, {before: 177}, {before: 175}, {boss: -1}, {life: [1]},
    {openingLife: [0, -1, 2]}, {sh: [0, 0, -1]}, {ward: -1}, {learned: ['a', 'a']}, {learned: ['']},
    {turn: 3, learned: ['a']}, {paid: true}, {check: {copies: 1, missed: 1}},
    {turn: 1, check: {copies: 2, missed: 0}}, {turn: 1, check: {copies: 1, missed: 2}}]) {
    assert.throws(() => intent({...state(2), ...patch}), RangeError)
  }
  assert.throws(() => intent({...state(2), weak: true}, {weakPower: 0}), RangeError)
  for (const patch of [{owner: 1}, {owner: 4}, {key: ' '}, {amount: -1}, {cost: 1.5},
    {cost: Number.MAX_SAFE_INTEGER}, {bypass: 1}, {ultimate: null}]) {
    assert.throws(() => play({...state(3), life: [4, 0, 1]}, {...card('v'), ...patch}), RangeError)
  }
})
