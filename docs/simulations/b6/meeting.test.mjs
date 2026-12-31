import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cardCost, resolveBossTurn} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as inbox from '../b4/inbox.mjs'
import * as query from '../b4/query.mjs'
import * as meeting from '../b4/meeting.mjs'
import {awardFragment, createFragments, equipFragment} from './fragments.mjs'
import {
  beginFragmentBattle, resolveFragmentCard, resolveFragmentTurn, resolveFragmentUltimate,
  resolveMeetingTurn
} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const owned = ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting'].reduce(
  (s, bossId) => awardFragment(s, {campaignId: 'A', bossId, outcome: 'win', confirmed: true}).after,
  createFragments('A'))
const ledger = equipFragment(owned, {campaignId: 'A', fragmentId: 'meeting'}, 'before-battle').after
const deck = ['v', 'd', 'w', 'a', 'p', 'r', 'h', 'g', 'u']
const deal = {hand: deck.slice(0, 5), pile: deck.slice(5)}
const start = options => beginFragmentBattle(ledger, party,
  {hand: ['a', 'g', 'w', 'v', 'h'], pile: ['d', 'r', 'u', 'p'], ...options})
const opening = ({heroes}) => ({
  turn: heroes.turn, life: heroes.team.map(h => h.hp), before: heroes.boss
})
const choose = (key = 'g', turn = 1) => ({campaignId: 'A', key, turn, confirmed: true})
const carry = (b, request = choose(), next = deal, effects = {}) =>
  resolveMeetingTurn(ledger, b, hydra, b.opening ?? opening(b), request, effects, next)
const restore = value => JSON.parse(JSON.stringify(value))

test('B6.1h · no card selected means the unmodified B3/B4 turn, choice can wait', () => {
  const b = start()
  const first = resolveFragmentTurn(ledger, b, hydra, opening(b), {}, deal)
  const {activation, fragment, ...plain} = first
  assert.deepEqual(plain, resolveBossTurn(b.heroes, hydra, opening(b), {}, deal))
  assert.deepEqual([activation, fragment.triggeredAt], [null, null])
  const {step} = carry(first, choose('a', 2))
  assert.deepEqual(step.activation, {id: 'meeting', turn: 2, key: 'a'})
  assert.deepEqual(step.heroes.hand, ['a', 'v', 'd', 'w', 'p'])
  assert.equal(step.heroes.turn, 3)
})

test('B6.1h · preview reveals nothing, confirmation rechecks the hand before any attack', () => {
  const b = start()
  const before = restore(b)
  const preview = {...choose(), confirmed: false}
  const forbidden = {resolve() { assert.fail('Unexpected boss action') }}
  const hidden = {get hand() { assert.fail('Unexpected future deal') }}
  assert.deepEqual(resolveMeetingTurn(ledger, b, forbidden, opening(b), preview, {}, hidden),
    {reason: 'preview', step: null})
  const cast = resolveFragmentCard(ledger, b, 'g', [{type: 'shield', target: 'aegis', amount: 8}])
  assert.deepEqual(carry(cast), {reason: 'not-in-hand', step: null})
  assert.deepEqual(carry(b, choose('r')), {reason: 'not-in-hand', step: null})
  assert.deepEqual(carry(start({hand: []})), {reason: 'not-in-hand', step: null})
  assert.deepEqual(b, before)
})

test('B6.1h · keep one card, put the displaced card on top, spend no energy or charge', () => {
  const b = start({energy: 0, charge: 5})
  const next = {...deal, energy: 3}
  const old = restore({b, next, ledger})
  const result = carry(b, choose(), next)
  assert.deepEqual(carry(restore(b), choose(), restore(next)), result)
  const {reason, step} = result
  assert.equal(reason, 'carried')
  assert.deepEqual(step.heroes.hand, ['g', 'v', 'd', 'w', 'a'])
  assert.deepEqual(step.heroes.pile, ['p', 'r', 'h', 'u'])
  assert.deepEqual(step.activation, {id: 'meeting', turn: 1, key: 'g'})
  assert.deepEqual(step.heroes.round.played, {})
  assert.deepEqual([step.heroes.energy, step.heroes.charge, step.opening.e], [3, 5, 3])
  assert.deepEqual(step.result.loss, [13, 0, 0])
  const cast = resolveFragmentCard(ledger, step, 'v', [{type: 'draw', amount: 1}])
  assert.deepEqual(cast.heroes.hand, ['g', 'd', 'w', 'a', 'p'])
  assert.equal(cast.fragment.triggeredAt, 1)
  assert.deepEqual({b, next, ledger}, old)
})

test('B6.1h · stale confirmation, restore, later turns and a fresh fight', () => {
  const saved = restore(carry(start()).step)
  assert.deepEqual(carry(saved), {reason: 'stale-turn', step: null})
  assert.deepEqual(carry(saved, choose('g', 2)), {reason: 'already-used', step: null})
  const third = resolveFragmentTurn(ledger, saved, hydra, saved.opening, {}, deal)
  assert.deepEqual(third.heroes.hand, deal.hand)
  assert.deepEqual([third.activation, third.fragment.triggeredAt], [null, 1])
  assert.deepEqual(carry(third, choose('w', 3)), {reason: 'already-used', step: null})
  assert.equal(carry(start()).reason, 'carried')
})

test('B6.1h · an explicitly reserved card, a short deal and an empty pile', () => {
  for (let size = 0; size <= 5; size++) {
    const hand = deck.slice(0, size)
    const {heroes} = carry(start(), choose(), {hand, pile: []}).step
    assert.deepEqual(heroes.hand, ['g', ...hand].slice(0, 5))
    assert.deepEqual(heroes.pile, hand.slice(4))
  }
  const natural = carry(start(), choose('v'))
  assert.equal(natural.reason, 'carried')
  assert.deepEqual(natural.step.heroes.hand, deal.hand)
  assert.deepEqual(natural.step.heroes.pile, deal.pile)
  assert.equal(natural.step.fragment.triggeredAt, 1)
})

test('B6.1h · a fallen owner loses the card but a survivor can use the fragment next turn', () => {
  const b = start({hp: {aegis: 13}})
  const survivors = {hand: ['w', 'a', 'r', 'p', 'h'], pile: ['u']}
  const {reason, step} = carry(b, choose(), survivors, {redirect: 0})
  assert.equal(reason, 'owner-fell')
  assert.deepEqual(step.heroes.hand, survivors.hand)
  assert.deepEqual([step.heroes.team[0].hp, step.activation, step.fragment.triggeredAt], [0, null, null])
  assert.deepEqual(carry(restore(step)), {reason: 'stale-turn', step: null})
  assert.equal(carry(restore(step), choose('w', 2), survivors).reason, 'carried')
  const saveOther = carry(b, choose('a'), survivors, {redirect: 0})
  assert.equal(saveOther.reason, 'carried')
  assert.equal(saveOther.step.heroes.hand[0], 'a')
})

test('B6.1h · lethal fire, team loss, reflected draw and a killing cast close the window', () => {
  const alone = {hp: {aegis: 5, chronos: 0, ember: 0}, hand: ['g'], pile: []}
  const draw = resolveFragmentUltimate(ledger, start({...alone, boss: 4, charge: 6}), 'aegis')
  const win = start({boss: 4, fire: [4]})
  for (const [b, outcome] of [[win, 'win'], [start(alone), 'loss'], [draw, 'draw']]) {
    const {reason, step} = carry(b)
    assert.equal(reason, 'finished')
    assert.equal(step.result.outcome, outcome)
    assert.deepEqual([step.activation, step.fragment.triggeredAt, step.opening], [null, null, null])
    assert.equal(step.heroes.turn, 1)
  }
  const killed = resolveFragmentCard(ledger, start({boss: 8}), 'a', [{type: 'hit', amount: 8}])
  assert.deepEqual(carry(killed), {reason: 'finished', step: null})
})

test('B6.1h · choose the seventh card or a discounted draw, clear the old discount, no Oracle trigger', () => {
  const b = beginFragmentBattle(ledger, ['aegis', 'chronos', 'oracle'], {
    hand: ['a', 'r', 'v', 'd', 'Oracle-0'], pile: ['g', 'u', 'Oracle-1', 'Oracle-2'], charge: 6
  })
  const full = resolveFragmentUltimate(ledger, b, 'oracle')
  assert.equal(full.heroes.hand.length, 7)
  assert.equal(cardCost(full.heroes, 'g'), 1)
  const next = {hand: b.heroes.hand, pile: b.heroes.pile}
  for (const key of ['g', 'u']) {
    const {step} = carry(full, choose(key), next)
    assert.equal(step.heroes.hand.length, 5)
    assert.equal(step.heroes.hand[0], key)
    assert.equal(cardCost(step.heroes, key), 2)
    assert.equal(step.heroes.round.discount, null)
    assert.equal(step.heroes.team[2].shield, 0)
    assert.deepEqual(step.heroes.round.triggered, [])
    const cast = resolveFragmentCard(ledger, step, 'v', [{type: 'draw', amount: 4}])
    assert.equal(cast.heroes.hand.length, 7)
    assert.equal(cast.heroes.hand[4], 'Oracle-0')
    assert.equal(cast.heroes.team[2].shield, 2)
  }
})

test('B6.1h · carry does not count as a vote or participation in the next meeting', () => {
  const b = start({boss: 152, maxBoss: 152})
  const vote = meeting.start(opening(b).life)
  for (const spoke of [[0], [0, 1]]) {
    const {step} = resolveMeetingTurn(ledger, b, meeting, {...vote, spoke}, choose(), {}, deal)
    assert.equal(step.opening.swapped, spoke.length === 1)
    assert.deepEqual(step.opening.spoke, [])
    assert.deepEqual(meeting.allowed(step.opening, [0, 1, 2]), [0, 1, 2])
    const after = meeting.speak(step.opening, 0, [0, 1, 2])
    assert.deepEqual(meeting.allowed(after, [0, 1]), spoke.length === 1 ? [0, 1] : [1])
  }
})

test('B6.1h · DELETE acts on the final order, not the pre-carry hand', () => {
  const b = start({boss: 156, maxBoss: 156})
  const one = resolveFragmentTurn(ledger, b, query, opening(b), {}, deal)
  const next = {hand: ['v', 'd', 'w', 'a', 'p'], pile: ['r', 'h', 'g', 'u']}
  const {step} = resolveMeetingTurn(ledger, one, query, one.opening, choose('p', 2), {}, next)
  assert.equal(step.opening.pendingDelete, true)
  assert.deepEqual(query.opening(step.opening, step.heroes.hand),
    {removed: 'a', kept: ['p', 'v', 'd', 'w']})
  assert.deepEqual(next.hand, deal.hand)
})

test('B6.1h · five real cards plus two spam slots, no spill or extra draw', () => {
  const b = start({boss: 72, maxBoss: 144})
  const openingHand = b.heroes.hand.map((id, i) => ({id, owner: [1, 0, 2, 0, 2][i]}))
  const first = {...opening(b), openingHand}
  const {step} = resolveMeetingTurn(ledger, b, inbox, first, choose(), {}, deal)
  assert.deepEqual(step.result.strike.hand.kept, b.heroes.hand)
  assert.equal(step.opening.spam, 2)
  const hand = step.heroes.hand.map((id, i) => ({id, owner: [0, 0, 0, 2, 1][i]}))
  const reply = inbox.intent({...step.opening, openingHand: hand})
  assert.equal(reply.hand.drawSlots, 0)
  assert.deepEqual(reply.hand.kept, ['g', 'v', 'd', 'w', 'a'])
})

test('B6.1h · reject malformed choices, foreign states and corrupted deals', () => {
  const b = start()
  for (const patch of [{turn: 0}, {turn: 1.1}, {turn: undefined}, {key: ''}, {confirmed: 1}]) {
    assert.throws(() => carry(b, {...choose(), ...patch}), RangeError)
  }
  assert.deepEqual(carry(b, {...choose(), campaignId: 'old'}), {reason: 'foreign-campaign', step: null})
  const plain = beginFragmentBattle(owned, party, {hand: ['g']})
  assert.deepEqual(resolveMeetingTurn(owned, plain, hydra, opening(plain), choose()),
    {reason: 'not-equipped', step: null})
  for (const patch of [{id: 'auditor'}, {campaignId: 'old'}, {turn: 2}, {triggeredAt: 0},
    {triggeredAt: 1}, {triggeredAt: 0.5}]) {
    assert.throws(() => carry({...b, fragment: {...b.fragment, ...patch}}), RangeError)
  }
  for (const patch of [{pile: ['g']}, {hand: ['g', 'g']}, {pile: ['Oracle-0']},
    {hand: ['g', 'spam']}, {hand: deck.slice(0, 8)}]) {
    assert.throws(() => carry({...b, heroes: {...b.heroes, ...patch}}), RangeError)
  }
  for (const next of [{hand: ['g'], pile: ['g']}, {hand: ['Oracle-0']}, {hand: ['spam']},
    {hand: deck.slice(0, 6)}, {pile: 'v'}, {hand: 'a'}]) {
    assert.throws(() => carry(b, choose(), next))
  }
  assert.equal(b.fragment.triggeredAt, null)
})

test('B6.1h · every hand subset, every selection and all nine deal positions or a reserved key', () => {
  let count = 0
  for (let mask = 1; mask < 1 << deck.length; mask++) {
    const hand = deck.filter((_, i) => mask & (1 << i))
    if (hand.length > 7) continue
    const b = start({hand, pile: deck.filter(k => !hand.includes(k))})
    for (const key of hand) {
      const others = deck.filter(k => k !== key)
      const expected = [key, ...others]
      for (let pos = -1; pos < deck.length; pos++) {
        const order = [...others]
        if (pos >= 0) order.splice(pos, 0, key)
        const next = {hand: order.slice(0, 5), pile: order.slice(5)}
        const {heroes} = carry(b, choose(key), next).step
        assert.deepEqual(heroes.hand, expected.slice(0, 5))
        assert.deepEqual(heroes.pile, expected.slice(5))
        count++
      }
    }
  }
  assert.equal(count, 22230)
})
