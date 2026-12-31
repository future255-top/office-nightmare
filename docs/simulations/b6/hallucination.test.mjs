import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cardCost, resolveCard, ultimate} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as inbox from '../b4/inbox.mjs'
import * as mirror from '../b4/hallucination.mjs'
import {awardFragment, createFragments, equipFragment} from './fragments.mjs'
import {
  beginFragmentBattle, repeatLastDraw, resolveFragmentCard, resolveFragmentTurn, resolveFragmentUltimate
} from './effects.mjs'

const owned = ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor', 'hallucination']
  .reduce((state, bossId) => awardFragment(state,
    {campaignId: 'A', bossId, outcome: 'win', confirmed: true}).after, createFragments('A'))
const ledger = equipFragment(owned, {campaignId: 'A', fragmentId: 'hallucination'}, 'before-battle').after
const party = ['oracle', 'aegis', 'chronos']
const deck = ['Oracle-0', 'a', 'v', 'g', 'r', 'u', 'd', 'Oracle-1', 'Oracle-2']
const deal = {hand: deck.slice(0, 3), pile: deck.slice(3)}
const start = options => beginFragmentBattle(ledger, party, {...deal, ...options})
const draw = amount => ({type: 'draw', amount})
const cast = (b, key, ...parts) => resolveFragmentCard(ledger, b, key, parts)
const ult = b => resolveFragmentUltimate(ledger, b, 'oracle')
const request = {campaignId: 'A', turn: 1, sequence: 1, confirmed: true}
const repeat = (b, patch, effects) => repeatLastDraw(ledger, b, {...request, ...patch}, effects)
const denied = reason => ({reason, count: 0, step: null})
const restore = b => JSON.parse(JSON.stringify(b))
const announce = b => ({turn: b.heroes.turn, before: b.heroes.boss, life: b.heroes.team.map(h => h.hp)})

test('B6.1j · only an equipped fragment and a successful extra draw qualify', () => {
  const b = start()
  assert.deepEqual(repeat(b), denied('no-draw'))
  assert.deepEqual(repeat(cast(b, 'v', draw(0))), denied('no-draw'))
  const plain = beginFragmentBattle(owned, party, deal)
  const played = resolveFragmentCard(owned, plain, 'Oracle-0', [draw(1)])
  assert.deepEqual(played.heroes, resolveCard(plain.heroes, 'Oracle-0', [draw(1)]))
  assert.deepEqual(repeatLastDraw(owned, played, request), denied('not-equipped'))
  assert.equal(Object.hasOwn(played.fragment, 'lastDraw'), false)
})

test('B6.1j · Oracle ultimate repeats the count, never the originals, shield or discount', () => {
  const b = start({charge: 6})
  const first = ult(b)
  assert.deepEqual(first.heroes, ultimate(b.heroes, 'oracle'))
  assert.deepEqual(first.fragment.lastDraw, {sequence: 1, count: 2})
  const old = restore(first)
  assert.deepEqual(repeat(first, {confirmed: false}), {reason: 'preview', count: 2, step: null})
  const {reason, count, step} = repeat(first)
  assert.deepEqual([reason, count], ['repeated', 2])
  assert.deepEqual(step.activation, {id: 'hallucination', turn: 1, drawn: ['u', 'd']})
  assert.deepEqual(step.heroes, {...first.heroes, hand: deck.slice(0, 7), pile: deck.slice(7)})
  assert.equal(step.heroes.team[0].shield, 2)
  assert.equal(cardCost(step.heroes, 'g'), 1)
  assert.equal(cardCost(step.heroes, 'u'), 2)
  assert.deepEqual([step.heroes.energy, step.heroes.charge, step.heroes.usedBy], [2, 0, 'oracle'])
  assert.deepEqual(first, old)
  assert.deepEqual(repeat(restore(first)).step, step)
  assert.deepEqual(repeat(restore(step)), denied('already-used'))
  assert.equal(step.fragment.lastDraw, null)
  const later = cast(step, 'g', draw(1))
  assert.equal(later.heroes.round.discount, null)
  assert.deepEqual(repeat(later), denied('already-used'))
})

test('B6.1j · latest successful batch takes precedence and an old confirmation cannot replay it', () => {
  const first = cast(start(), 'Oracle-0', draw(2))
  const second = cast(first, 'v', draw(1))
  assert.deepEqual(first.fragment.lastDraw, {sequence: 1, count: 2})
  assert.deepEqual(second.fragment.lastDraw, {sequence: 2, count: 1})
  assert.deepEqual(repeat(second), denied('stale-draw'))
  const next = cast(second, 'a', draw(0))
  assert.deepEqual(next.fragment.lastDraw, second.fragment.lastDraw)
  assert.notEqual(next.fragment.lastDraw, second.fragment.lastDraw)
  assert.deepEqual(repeat(next, {sequence: 2}).step.activation.drawn, ['d'])
  const split = cast(start(), 'Oracle-0', draw(2), draw(1), draw(0))
  assert.deepEqual(split.fragment.lastDraw, {sequence: 1, count: 1})
  assert.deepEqual(repeat(split).step.activation.drawn, ['d'])
})

test('B6.1j · wait for space after a clipped batch, then draw only what actually fit', () => {
  const full = start({hand: deck.slice(0, 7), pile: deck.slice(7), charge: 6})
  assert.throws(() => ult(full), /Ulti/)
  const first = cast(full, 'Oracle-0', draw(4), draw(2))
  assert.deepEqual(first.fragment.lastDraw, {sequence: 1, count: 1})
  assert.deepEqual(repeat(first), denied('full-hand'))
  assert.equal(first.fragment.triggeredAt, null)
  const free = cast(cast(first, 'a'), 'v')
  const {count, step} = repeat(free)
  assert.equal(count, 1)
  assert.equal(step.heroes.hand.length, 6)
  assert.equal(step.heroes.hand.at(-1), 'Oracle-2')
  assert.equal(step.heroes.pile.length, 0)
})

test('B6.1j · pile exhaustion never invents a copy, a partial repeat spends the fragment once', () => {
  const empty = cast(start({pile: []}), 'Oracle-0', draw(2))
  assert.deepEqual(repeat(empty), denied('no-draw'))
  const exhausted = cast(start({pile: ['g']}), 'Oracle-0', draw(3))
  assert.deepEqual(exhausted.fragment.lastDraw, {sequence: 1, count: 1})
  assert.deepEqual(repeat(exhausted), denied('empty-pile'))
  assert.equal(exhausted.fragment.triggeredAt, null)
  const partial = cast(start({pile: ['g', 'r', 'u']}), 'Oracle-0', draw(2))
  const {count, step} = repeat(partial)
  assert.equal(count, 1)
  assert.deepEqual(step.activation.drawn, ['u'])
  assert.deepEqual(repeat(step), denied('already-used'))
})

test('B6.1j · the draw expires on the next deal, a spent fragment stays spent across JSON', () => {
  const one = cast(start(), 'Oracle-0', draw(1))
  for (const spent of [false, true]) {
    const b = spent ? repeat(one).step : one
    const next = resolveFragmentTurn(ledger, restore(b), hydra, announce(b), {}, deal)
    assert.equal(next.fragment.lastDraw, null)
    assert.deepEqual(repeat(next), denied('stale-turn'))
    assert.deepEqual(repeat(next, {turn: 2}), denied(spent ? 'already-used' : 'no-draw'))
    const fresh = cast(restore(next), 'Oracle-0', draw(1))
    const result = repeat(fresh, {turn: 2})
    assert.equal(result.reason, spent ? 'already-used' : 'repeated')
    if (!spent) assert.equal(result.step.fragment.triggeredAt, 2)
  }
  assert.equal(repeat(cast(start(), 'v', draw(1))).reason, 'repeated')
})

test('B6.1j · identifying a mirror does not create a draw or put a fake card in the pile', () => {
  const b = start({boss: 88, maxBoss: 176})
  const openingHand = b.heroes.hand.map((key, owner) => ({key, owner: [0, 2, 1][owner]}))
  const opening = {...mirror.start(announce(b).life), before: 88, boss: 88, openingHand, layout: 1}
  const {cards, copies} = mirror.offer(opening)
  assert.equal(copies, 2)
  const marked = cards.flatMap((card, i) => card.clock === card.reflection ? [] : [i])
  const identified = mirror.identify(opening, marked)
  assert.deepEqual(identified.hand, openingHand)
  b.opening = identified.after
  assert.deepEqual(repeat(b), denied('no-draw'))
  const action = cast(b, 'Oracle-0', draw(1))
  const {step} = repeat(action)
  assert.deepEqual(step.activation.drawn, ['r'])
  assert.deepEqual(step.opening, identified.after)
  assert.notEqual(step.opening, action.opening)
  assert.deepEqual([...step.heroes.hand, ...step.heroes.pile], deck.slice(1))
  const next = resolveFragmentTurn(ledger, step, mirror, step.opening)
  assert.equal(next.result.strike.missed, 0)
  assert.equal(next.fragment.triggeredAt, 1)
})

test('B6.1j · two spam slots restrict the repeat until a valid discard frees room', () => {
  const hand = deck.slice(0, 5)
  const openingHand = hand.map((id, i) => ({id, owner: [0, 2, 1, 1, 2][i]}))
  const b = start({boss: 72, maxBoss: 144, hand, pile: deck.slice(5)})
  const first = {...announce(b), openingHand}
  for (const discard of [[], ['v']]) {
    const next = {hand: hand.filter(k => !discard.includes(k)), pile: deck.slice(5)}
    const two = resolveFragmentTurn(ledger, b, inbox, first, {}, next)
    two.opening.openingHand = openingHand
    assert.equal(two.opening.spam, 2)
    const after = cast(two, 'Oracle-0', draw(1))
    const result = repeat(after, {turn: 2}, {discard})
    if (!discard.length) {
      assert.deepEqual(result, denied('full-hand'))
      assert.deepEqual(repeat(after, {turn: 2}), result)
      assert.throws(() => repeat(after, {turn: 2}, {discard: ['unknown']}), RangeError)
    } else {
      assert.equal(result.count, 1)
      const {step} = result
      assert.deepEqual(step.heroes.hand, ['a', 'g', 'r', 'u', 'd'])
      const reply = resolveFragmentTurn(ledger, step, inbox, step.opening, {discard})
      assert.equal(reply.result.strike.hand.remainingSpam, 1)
      assert.equal(reply.result.strike.hand.cardLimit, 6)
    }
  }
})

test('B6.1j · a lethal player action or boss response cannot be followed by a repeat', () => {
  const killed = cast(start({boss: 1}), 'Oracle-0', draw(1), {type: 'hit', amount: 1})
  assert.deepEqual(repeat(killed), denied('finished'))
  const lost = start({hp: {oracle: 5, chronos: 0, aegis: 0},
    hand: ['Oracle-0'], pile: ['Oracle-1', 'Oracle-2']})
  const one = cast(lost, 'Oracle-0', draw(1))
  const terminal = resolveFragmentTurn(ledger, one, hydra, announce(one))
  assert.equal(terminal.result.outcome, 'loss')
  assert.deepEqual(repeat(terminal), denied('finished'))
  assert.equal(terminal.fragment.triggeredAt, null)
})

test('B6.1j · foreign, stale or corrupted data cannot grant extra cards', () => {
  const b = cast(start(), 'Oracle-0', draw(1))
  assert.deepEqual(repeat(b, {campaignId: 'old'}), denied('foreign-campaign'))
  for (const patch of [{turn: 0}, {sequence: -1}, {sequence: 1.5}, {campaignId: ''}, {confirmed: 1}]) {
    assert.throws(() => repeat(b, patch), RangeError)
  }
  for (const patch of [{id: 'hydra'}, {campaignId: 'old'}, {turn: 2}, {triggeredAt: 1},
    {triggeredAt: 2}, {lastDraw: undefined}, {lastDraw: {count: 1, sequence: 2}},
    {lastDraw: {count: 0, sequence: 1}}, {lastDraw: {count: 8, sequence: 1}}]) {
    assert.throws(() => repeat({...b, fragment: {...b.fragment, ...patch}}), RangeError)
  }
  for (const patch of [{pile: ['a']}, {pile: ['w']}, {hand: ['v', 'v']}, {pile: ['spam']},
    {hand: deck.slice(0, 8), pile: []}, {round: {...b.heroes.round, discount: 'Oracle-2'}}]) {
    assert.throws(() => repeat({...b, heroes: {...b.heroes, ...patch}}), RangeError)
  }
  assert.equal(b.fragment.triggeredAt, null)
})

test('B6.1j · without Oracle a draw can be repeated after another card, without replaying the source', () => {
  const b = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {
    hand: ['a', 'r', 'v', 'd', 'g'], pile: ['w', 'p', 'h', 'u']
  })
  const first = cast(b, 'a', {type: 'hit', amount: 8}, draw(2))
  assert.deepEqual(repeat(first, {confirmed: false}), {reason: 'preview', count: 1, step: null})
  const later = cast(first, 'v', {type: 'shield', target: 'aegis', amount: 5})
  const {step} = repeat(later)
  assert.deepEqual(step.activation.drawn, ['h', 'u'])
  assert.deepEqual(step.heroes, {...later.heroes, hand: [...later.heroes.hand, 'h', 'u'], pile: []})
  assert.deepEqual([step.heroes.boss, step.heroes.charge, step.heroes.energy], [72, 2, 2])
})

function checkRepeat(b, first, available, room) {
  const expected = Math.min(first, available, room)
  const {reason, count, step} = repeat(b)
  assert.equal(count, expected)
  if (!expected) {
    assert.equal(reason, !first ? 'no-draw' : !room ? 'full-hand' : 'empty-pile')
    assert.equal(step, null)
    assert.equal(b.fragment.triggeredAt, null)
    return 0
  }
  assert.equal(reason, 'repeated')
  const hand = [...b.heroes.hand, ...b.heroes.pile.slice(0, expected)]
  assert.deepEqual(step.heroes, {...b.heroes, hand, pile: b.heroes.pile.slice(expected)})
  assert.deepEqual(repeat(step), denied('already-used'))
  return expected
}

test('B6.1j · card draw matrix with up to two intervening casts, zero gain and clipping', () => {
  let cases = 0, successes = 0, partial = 0
  for (let h = 1; h <= 7; h++) {
    for (let p = 0; p <= deck.length - h; p++) {
      for (let n = 0; n <= 8; n++) {
        const b = start({hand: deck.slice(0, h), pile: deck.slice(h, h + p), energy: 6})
        let current = cast(b, deck[0], draw(n))
        const first = Math.min(n, p, 8 - h)
        assert.equal(current.fragment.lastDraw?.count ?? 0, first)
        for (let spent = 0; spent <= Math.min(2, h - 1 + first); spent++) {
          if (spent) current = cast(current, current.heroes.hand[0])
          const extra = checkRepeat(current, first, p - first, 8 - h - first + spent)
          cases++
          if (extra) successes++
          if (extra && extra < first) partial++
        }
      }
    }
  }
  assert.deepEqual([cases, successes, partial], [1069, 294, 141])
})

test('B6.1j · Oracle ultimate matrix includes an empty hand and all blocked attempts', () => {
  let cases = 0, successes = 0, partial = 0
  for (let h = 0; h <= 7; h++) {
    for (let p = 0; p <= deck.length - h; p++) {
      const b = start({hand: deck.slice(0, h), pile: deck.slice(h, h + p), charge: 6})
      const first = Math.min(2, p, 7 - h)
      cases++
      if (!first) {
        assert.throws(() => ult(b), /Ulti/)
        assert.deepEqual(repeat(b), denied('no-draw'))
        continue
      }
      const current = ult(b)
      assert.equal(current.fragment.lastDraw.count, first)
      assert.equal(current.heroes.round.discount, deck[h])
      const extra = checkRepeat(current, first, p - first, 7 - h - first)
      if (extra) successes++
      if (extra && extra < first) partial++
    }
  }
  assert.deepEqual([cases, successes, partial], [52, 25, 7])
})
