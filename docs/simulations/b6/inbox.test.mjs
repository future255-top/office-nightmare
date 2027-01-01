import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cardCost, resolveCard, ultimate} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as inbox from '../b4/inbox.mjs'
import {awardFragment, createFragments, equipFragment} from './fragments.mjs'
import {beginFragmentBattle, exchangeInboxCard, resolveFragmentTurn} from './effects.mjs'

const party = ['aegis', 'chronos', 'ember']
const deck = ['v', 'd', 'g', 'a', 'r', 'u', 'w', 'h', 'p']
const owned = ['hydra', 'keeper', 'inbox'].reduce((state, bossId) => {
  const event = {campaignId: 'A', bossId, outcome: 'win', confirmed: true}
  return awardFragment(state, event).after
}, createFragments('A'))
const ledger = equipFragment(owned, {campaignId: 'A', fragmentId: 'inbox'}, 'before-battle').after
const start = options => beginFragmentBattle(ledger, party,
  {hand: deck.slice(0, 5), pile: deck.slice(5), ...options})
const request = (key, confirmed = true) => ({campaignId: 'A', key, confirmed})
const swap = (battle, key, confirmed) => exchangeInboxCard(ledger, battle, request(key, confirmed))
const restore = value => JSON.parse(JSON.stringify(value))
const announce = ({heroes}) => ({
  turn: heroes.turn, before: heroes.boss, life: heroes.team.map(h => h.hp)
})

function unchanged(before, result, reason) {
  assert.equal(result.reason, reason)
  assert.equal(result.activation, null)
  assert.deepEqual(result.heroes, before.heroes)
  assert.deepEqual(result.fragment, before.fragment)
  assert.notEqual(result.heroes.hand, before.heroes.hand)
  assert.notEqual(result.heroes.pile, before.heroes.pile)
}

test('B6.1d · real ownership, repeated previews and a free same-slot exchange at zero energy', () => {
  const ready = start({energy: 0, charge: 5})
  const before = structuredClone(ready)
  const preview = swap(ready, 'g', false)
  unchanged(ready, preview, 'preview')
  assert.deepEqual(swap(ready, 'g', false), preview)
  const step = swap(ready, 'g')
  assert.deepEqual(step.activation, {id: 'inbox', turn: 1, outgoing: 'g', incoming: 'u'})
  assert.deepEqual(step.heroes, {...before.heroes, hand: ['v', 'd', 'u', 'a', 'r'], pile: ['w', 'h', 'p', 'g']})
  assert.deepEqual(step.fragment, {...before.fragment, triggeredAt: 1})
  assert.deepEqual(ready, before)
  assert.deepEqual(swap(preview, 'g'), step)
})

test('B6.1d · double confirmation and JSON restore keep the first exchange, a new fight resets it', () => {
  const done = swap(start(), 'v')
  unchanged(done, swap(done, 'v'), 'already-used')
  const loaded = restore(done)
  unchanged(loaded, swap(loaded, 'u'), 'already-used')
  const next = resolveFragmentTurn(ledger, loaded, hydra, announce(loaded))
  assert.equal(next.fragment.triggeredAt, 1)
  assert.equal(next.activation, null)
  assert.equal(swap(start(), 'v').reason, 'exchanged')
})

test('B6.1d · only a currently held card and a nonempty pile can spend the fragment', () => {
  const ready = start()
  for (const key of ['spam', 'not-a-card', 'h']) unchanged(ready, swap(ready, key), 'not-in-hand')
  const empty = start({pile: []})
  unchanged(empty, swap(empty, 'a'), 'empty-pile')
  const noHand = start({hand: []})
  unchanged(noHand, swap(noHand, 'a'), 'not-in-hand')
  const single = swap(start({hand: ['v'], pile: ['d']}), 'v')
  assert.deepEqual([single.heroes.hand, single.heroes.pile], [['d'], ['v']])
})

test('B6.1d · recheck the selected key and current top after a cast changes the preview', () => {
  const ready = beginFragmentBattle(ledger, ['oracle', 'aegis', 'chronos'],
    {hand: ['Oracle-0', 'a'], pile: ['g', 'r']})
  unchanged(ready, swap(ready, 'a', false), 'preview')
  unchanged(ready, swap(ready, 'Oracle-0', false), 'preview')
  const cast = {...ready, heroes: resolveCard(ready.heroes, 'Oracle-0', [{type: 'draw', amount: 1}])}
  unchanged(cast, swap(cast, 'Oracle-0'), 'not-in-hand')
  const changed = swap(cast, 'a')
  assert.equal(changed.activation.incoming, 'r')
  assert.equal(changed.heroes.energy, cast.heroes.energy)
  assert.equal(changed.heroes.charge, cast.heroes.charge)
  assert.deepEqual(changed.heroes.round.played, {oracle: 1})
})

test('B6.1d · swapping is not an extra draw, Oracle still triggers on the next real draw', () => {
  const battle = beginFragmentBattle(ledger, ['oracle', 'aegis', 'chronos'],
    {hand: ['Oracle-0', 'a'], pile: ['g', 'r']})
  const step = swap(battle, 'a')
  assert.deepEqual([step.heroes.team[0].shield, step.heroes.round.triggered], [0, []])
  const cast = resolveCard(step.heroes, 'Oracle-0', [{type: 'draw', amount: 1}])
  assert.deepEqual([cast.hand, cast.pile, cast.team[0].shield], [['g', 'r'], ['a'], 2])
})

test('B6.1d · seven cards fit, an Oracle discount never transfers to the replacement or returns later', () => {
  const battle = beginFragmentBattle(ledger, ['oracle', 'aegis', 'chronos'], {
    hand: ['Oracle-0', 'Oracle-1', 'Oracle-2', 'd', 'g'], pile: ['a', 'v', 'r', 'u'], charge: 6
  })
  const cast = {...battle, heroes: ultimate(battle.heroes, 'oracle')}
  assert.equal(cardCost(cast.heroes, 'a'), 0)
  const keep = swap(cast, 'v')
  assert.equal(cardCost(keep.heroes, 'a'), 0)
  const traded = swap(cast, 'a')
  assert.deepEqual([traded.heroes.hand.length, traded.heroes.round.discount, cardCost(traded.heroes, 'r')],
    [7, null, 1])
  // Pay for Borrowed Time, choose the top card with Oracle, then draw the
  // returned card with Constellation. Its former discount must be gone.
  const loan = resolveCard(traded.heroes, 'r', [{type: 'energy', amount: 2}])
  const scry = resolveCard(loan, 'Oracle-0', [{type: 'draw', amount: 1}])
  const again = resolveCard(scry, 'Oracle-2', [
    ...scry.team.map(h => ({type: 'shield', target: h.id, amount: 4})),
    {type: 'draw', amount: 1}
  ])
  assert.deepEqual([loan.energy, scry.energy, again.energy], [3, 2, 0])
  assert.equal(cardCost(again, 'a'), 1)
  assert.equal(again.team[0].shield, 6)
})

test('B6.1d · Inbox keeps the original deal, sends one or two messages, cleanup stays separate', () => {
  for (const boss of [73, 72]) {
    const ready = start({boss, maxBoss: 144})
    const openingHand = ready.heroes.hand.map((id, i) => ({id, owner: i < 3 ? 0 : 1}))
    const opening = {...announce(ready), openingHand}
    const original = structuredClone(opening)
    const traded = swap({...ready, opening}, 'g')
    assert.deepEqual(traded.opening, original)
    assert.notEqual(traded.opening.openingHand, openingHand)
    const wave = boss === 73 ? 1 : 2
    const next = resolveFragmentTurn(ledger, traded, inbox, traded.opening, {}, {hand: ['a', 'v'], pile: ['w']})
    assert.deepEqual(opening, original)
    assert.deepEqual(next.result.strike.hand.kept, ready.heroes.hand)
    assert.equal(next.opening.spam, wave)
    const late = swap(next, 'v')
    unchanged(next, late, 'expired')
    assert.deepEqual(late.result, next.result)
    assert.deepEqual(late.opening, next.opening)
    const reply = {...next.opening, openingHand: [{id: 'a', owner: 1}, {id: 'v', owner: 0}]}
    const step = resolveFragmentTurn(ledger, next, inbox, reply, {discard: ['v']})
    assert.equal(step.result.strike.hand.remainingSpam, wave - 1)
    assert.equal(step.opening.spam, 0)
  }
})

test('B6.1d · unused exchange expires after turn one, a killing card closes it immediately', () => {
  const ready = start({boss: 8})
  const next = resolveFragmentTurn(ledger, ready, hydra, announce(ready), {}, {hand: ['v'], pile: ['d']})
  unchanged(next, swap(restore(next), 'v'), 'expired')
  const won = {...ready, heroes: resolveCard(ready.heroes, 'a', [{type: 'hit', amount: 8}])}
  unchanged(won, swap(won, 'v'), 'finished')
})

test('B6.1d · reject stale campaign, missing equipment and malformed or corrupted inputs', () => {
  const ready = start()
  unchanged(ready, exchangeInboxCard(ledger, ready, {...request('v'), campaignId: 'old'}), 'foreign-campaign')
  const plain = beginFragmentBattle(owned, party, {hand: ['a'], pile: ['d']})
  unchanged(plain, exchangeInboxCard(owned, plain, request('a')), 'not-equipped')
  for (const bad of [null, {}, Object.create(request('v')), request(''), request(['v']), request('v', 1)]) {
    assert.throws(() => exchangeInboxCard(ledger, ready, bad), RangeError)
  }
  for (const patch of [{hand: ['v', 'v']}, {hand: ['v', 'spam']}, {pile: ['v']}, {pile: ['Oracle-1']},
    {pile: ['spam']}, {pile: null}, {hand: deck.slice(0, 8), pile: ['p']}]) {
    assert.throws(() => swap({...ready, heroes: {...ready.heroes, ...patch}}, 'v'), RangeError)
  }
  const invalid = {...ready, fragment: {...ready.fragment, triggeredAt: 2}}
  assert.throws(() => swap(invalid, 'v'), RangeError)
  const fallen = restore(ready)
  fallen.heroes.team[2].hp = 0
  assert.throws(() => swap(fallen, 'v'), RangeError)
  const stale = restore(ready)
  stale.heroes.round.discount = 'p'
  assert.throws(() => swap(stale, 'v'), RangeError)
  assert.deepEqual(ready, start())
})

test('B6.1d · nine-card deck, each hand subset of size 1–7, every outgoing and incoming pair', () => {
  let cases = 0
  let openingCases = 0
  for (let mask = 1; mask < 1 << deck.length; mask++) {
    const hand = deck.filter((_, i) => mask & (1 << i))
    if (hand.length > 7) continue
    const rest = deck.filter(key => !hand.includes(key))
    for (const top of rest) {
      const tail = rest.filter(key => key !== top)
      const ready = start({hand, pile: [top, ...tail]})
      for (const key of hand) {
        const step = swap(ready, key)
        assert.equal(step.reason, 'exchanged')
        assert.deepEqual(step.heroes.hand, hand.map(k => k === key ? top : k))
        assert.deepEqual(step.heroes.pile, [...tail, key])
        assert.equal(new Set([...step.heroes.hand, ...step.heroes.pile]).size, 9)
        cases++
        if (hand.length === 5) openingCases++
      }
    }
  }
  assert.deepEqual([cases, openingCases], [9144, 2520])
})
