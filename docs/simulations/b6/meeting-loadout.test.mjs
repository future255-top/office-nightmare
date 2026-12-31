import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cardCost} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as sas from '../b4/sas.mjs'
import * as query from '../b4/query.mjs'
import * as meeting from '../b4/meeting.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginLoadoutBattle, restoreLoadoutBattle, exchangeLoadoutCard, resolveLoadoutCard,
  resolveLoadoutUltimate, resolveLoadoutTurn, resolveLoadoutMeetingTurn,
  beginFragmentBattle, resolveMeetingTurn
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting']}
const attempt = {campaignId: 'A', battleId: 'return-6'}
const party = ['aegis', 'chronos', 'ember']
const deck = ['v', 'd', 'w', 'a', 'p', 'r', 'h', 'g', 'u']
const deal = {hand: deck.slice(0, 5), pile: deck.slice(5)}
const start = (config, options) => beginLoadoutBattle(config, party,
  {hand: ['a', 'g', 'w', 'v', 'h'], pile: ['d', 'r', 'u', 'p'], ...options})
const opening = ({heroes}) => ({
  turn: heroes.turn, life: heroes.team.map(h => h.hp), before: heroes.boss
})
const choose = (key = 'g', turn = 1) => ({...attempt, key, turn, confirmed: true})
const carry = (config, b, request = choose(), next = deal, effects = {}) =>
  resolveLoadoutMeetingTurn(config, b, hydra, b.opening ?? opening(b), request, effects, next)
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const resume = (config, b) => restoreLoadoutBattle(config, JSON.parse(JSON.stringify(b)))

function trial(selected, capacity = 3, bossId = 'hydra') {
  const plan = {ledger, capacity, encounter: {...attempt, mode: 'challenge', bossId}}
  const choice = equipLoadout(plan, initialLoadout(plan), {...attempt, selected}, 'before-battle')
  assert.equal(choice.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, battleId: attempt.battleId, loadout: choice.after}
}

const exchange = trial(['meeting', 'inbox', 'keeper'])
const block = trial(['meeting', 'dashboard', 'hydra'])

test('B6.1r · a story encounter with Meeting alone matches the single-fragment turn', () => {
  const legacy = {...ledger, equipped: 'meeting'}
  const plan = {ledger, capacity: 1}
  const request = {campaignId: 'A', selected: ['meeting']}
  const choice = equipLoadout(plan, initialLoadout(plan), request, 'before-battle')
  const setup = {...plan, battleId: attempt.battleId, loadout: choice.after}
  for (const options of [{}, {hp: {aegis: 13}}, {boss: 4, fire: [4]}]) {
    const b = start(setup, options)
    const old = beginFragmentBattle(legacy, party, {...options, hand: b.heroes.hand, pile: b.heroes.pile})
    const next = options.hp ? {hand: ['w', 'a', 'r', 'p', 'h'], pile: ['u']} : deal
    const single = resolveMeetingTurn(legacy, old, hydra, opening(b), choose(), {redirect: 0}, next)
    const multi = carry(setup, b, choose(), next, {redirect: 0})
    const {fragment, activation, ...one} = single.step
    const {state, activations, ...many} = multi.step
    assert.deepEqual(one, many)
    assert.equal(multi.reason, single.reason)
    assert.deepEqual(activations, activation ? [activation] : [])
    assert.deepEqual(state.fragments, [{id: 'meeting', triggeredAt: fragment.triggeredAt}])
  }
})

test('B6.1r · optional carry across every supported selection and slot count', () => {
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const options = [[], ...fragmentLoadouts({ledger, capacity})]
    counts.push([options.length, options.filter(ids => ids.includes('meeting')).length])
    for (const ids of options) {
      const config = trial([...ids].reverse(), capacity)
      const b = start(config)
      const normal = resolveLoadoutTurn(config, b, hydra, opening(b), {}, deal)
      assert.deepEqual(normal.heroes.hand, deal.hand)
      const result = carry(config, b)
      if (!ids.includes('meeting')) {
        assert.deepEqual(result, {reason: 'not-equipped', step: null})
        continue
      }
      assert.equal(history(normal).meeting, null)
      const {reason, step} = result
      assert.equal(reason, 'carried')
      assert.deepEqual(step.result, normal.result)
      assert.deepEqual(step.opening, normal.opening)
      assert.deepEqual(step.heroes, {...normal.heroes, hand: ['g', 'v', 'd', 'w', 'a'], pile: ['p', 'r', 'h', 'u']})
      assert.deepEqual(history(step), {...history(normal), meeting: 1})
      assert.deepEqual(step.activations, [{id: 'meeting', turn: 1, key: 'g'}])
      assert.deepEqual(resume(config, step), step)
    }
  }
  assert.deepEqual(counts, [[8, 1], [29, 7], [64, 22]])
})

test('B6.1r · all 22 Meeting sets preserve order and multiplicity for 11,880 deals', () => {
  let checked = 0
  for (const ids of fragmentLoadouts({ledger, capacity: 3}).filter(ids => ids.includes('meeting'))) {
    const config = trial(ids)
    for (const key of deck) {
      const rest = deck.filter(k => k !== key)
      const b = start(config, {hand: [key], pile: rest})
      for (let pos = 0; pos <= deck.length; pos++) {
        const order = [...rest]
        // The last case reserves the key outside the deal.
        if (pos < deck.length) order.splice(pos, 0, key)
        for (let size = 0; size <= 5; size++) {
          const next = {hand: order.slice(0, size), pile: order.slice(size)}
          const {step: {heroes}} = carry(config, b, choose(key), next)
          const held = Math.min(5, size + Number(pos >= size))
          assert.equal(heroes.hand.length, held)
          assert.deepEqual([...heroes.hand, ...heroes.pile], [key, ...rest])
          checked++
        }
      }
    }
  }
  assert.equal(checked, 11880)
})

test('B6.1r · preview cannot inspect a future deal, an exchanged or cast card cannot be carried', () => {
  const b = start(exchange, {hand: ['a', 'w', 'h', 'v', 'p'], pile: ['g', 'd', 'r', 'u']})
  const request = choose('w')
  const original = structuredClone({b, exchange, request, deal})
  const hidden = {get hand() { assert.fail('Unexpected deal') }}
  const forbidden = {resolve() { assert.fail('Unexpected response') }}
  assert.deepEqual(resolveLoadoutMeetingTurn(exchange, b, forbidden, opening(b),
    {...request, confirmed: false}, {}, hidden), {reason: 'preview', step: null})
  const traded = exchangeLoadoutCard(exchange, b, request).step
  assert.deepEqual(traded.heroes.hand, ['a', 'g', 'h', 'v', 'p'])
  assert.deepEqual(carry(exchange, traded, request, hidden), {reason: 'not-in-hand', step: null})
  const cast = resolveLoadoutCard(exchange, traded, 'g', [{type: 'shield', target: 'aegis', amount: 8}])
  assert.deepEqual(carry(exchange, cast, choose(), hidden), {reason: 'not-in-hand', step: null})
  const {step} = carry(exchange, resume(exchange, traded))
  assert.deepEqual(history(step), {keeper: 1, inbox: 1, meeting: 1})
  assert.deepEqual(step.heroes.hand, ['g', 'v', 'd', 'w', 'a'])
  assert.deepEqual(step.heroes.pile, ['p', 'r', 'h', 'u'])
  assert.deepEqual(step.heroes.round.played, {})
  assert.deepEqual([traded.heroes.energy, step.heroes.energy], [5, 4])
  assert.deepEqual({b, exchange, request, deal}, original)
})

test('B6.1r · one boss response, then Hydra, Meeting and the new Dashboard shield', () => {
  const b = start(block)
  b.heroes.team[0].shield = 13 // Existing protection, not a fresh grant.
  const snapshot = structuredClone(b)
  let calls = 0
  const model = {...hydra, resolve(...args) { calls++; return hydra.resolve(...args) }}
  const {step} = resolveLoadoutMeetingTurn(block, b, model, opening(b), choose(), {}, deal)
  assert.equal(calls, 1)
  assert.deepEqual(step, carry(block, resume(block, b)).step)
  assert.deepEqual(b, snapshot)
  assert.deepEqual(step.activations, [
    {id: 'hydra', turn: 1, power: 3, absorbed: 0, damage: 3},
    {id: 'meeting', turn: 1, key: 'g'},
    {id: 'dashboard', turn: 2, target: 'aegis', shield: 3}
  ])
  assert.equal(step.heroes.boss, 77)
  assert.deepEqual(step.opening.sh, [4, 0, 0])
  assert.deepEqual(history(resume(block, step)), {hydra: 1, dashboard: 2, meeting: 1})
})

test('B6.1r · a lethal counter ends the turn without spending Meeting or Dashboard', () => {
  const b = start(block, {boss: 3})
  b.heroes.team[0].shield = 13
  const {reason, step} = carry(block, b)
  assert.equal(reason, 'finished')
  assert.deepEqual([step.result.outcome, step.opening, step.heroes.turn], ['win', null, 1])
  assert.deepEqual(step.heroes.hand, b.heroes.hand)
  assert.deepEqual(step.activations.map(e => e.id), ['hydra'])
  assert.deepEqual(history(step), {hydra: 1, dashboard: null, meeting: null})
  assert.deepEqual(carry(block, resume(block, step)), {reason: 'finished', step: null})
})

test('B6.1r · a fallen owner leaves the carry available and keeps the ordinary survivor deal', () => {
  const b = start(exchange, {hp: {aegis: 13}})
  const survivors = {hand: ['w', 'a', 'r', 'p', 'h'], pile: ['u']}
  const effects = {redirect: 0}
  const {reason, step} = carry(exchange, b, choose(), survivors, effects)
  assert.equal(reason, 'owner-fell')
  assert.deepEqual(step, resolveLoadoutTurn(exchange, b, hydra, opening(b), effects, survivors))
  assert.equal(step.heroes.team[0].hp, 0)
  assert.equal(history(step).meeting, null)
  const retry = carry(exchange, resume(exchange, step), choose('r', 2), survivors)
  assert.equal(retry.reason, 'carried')
  assert.equal(history(retry.step).meeting, 2)
  assert.deepEqual(retry.step.heroes.hand, ['r', 'w', 'a', 'p', 'h'])
  const saved = carry(exchange, b, choose('a'), survivors, effects)
  assert.equal(saved.reason, 'carried')
  assert.equal(saved.step.heroes.hand[0], 'a')
  assert.throws(() => carry(exchange, b, choose(), deal, effects), /Neplatné rozdanie/)
})

test('B6.1r · Hydra and SAS survive a failed carry, including after reload', () => {
  const config = trial(['meeting', 'sas', 'hydra'], 3, 'sas')
  const b = start(config, {hp: {ember: 6}, boss: 160, maxBoss: 160})
  // Controlled second turn without an earlier macro. Chronos blocks the area hit.
  b.state.turn = b.heroes.turn = 2
  b.heroes.team[1].shield = 6
  const input = {...sas.start(opening(b).life), turn: 2}
  const next = {hand: ['v', 'd', 'a', 'g', 'u'], pile: ['r']}
  for (const [key, expected] of [['w', 'owner-fell'], ['g', 'carried']]) {
    const {reason, step} = resolveLoadoutMeetingTurn(config, b, sas, input, choose(key, 2), {}, next)
    assert.equal(reason, expected)
    assert.equal(step.heroes.team[2].hp, 0)
    assert.equal(step.heroes.boss, 157)
    assert.equal(step.opening.overflow, null)
    assert.deepEqual(step.activations.map(e => e.id),
      key === 'w' ? ['hydra', 'sas'] : ['hydra', 'sas', 'meeting'])
    assert.deepEqual(history(resume(config, step)), {hydra: 2, sas: 2, meeting: key === 'w' ? null : 2})
  }
})

test('B6.1r · terminal fire, total loss, draw and a killing Query bonus never spend Meeting', () => {
  const config = trial(['meeting', 'query', 'inbox'])
  const alone = {hp: {aegis: 5, chronos: 0, ember: 0}, hand: ['g'], pile: []}
  const draw = resolveLoadoutUltimate(config, start(config, {...alone, boss: 4, charge: 6}), 'aegis')
  const burn = start(config, {boss: 4, fire: [4]})
  for (const [b, outcome] of [[burn, 'win'], [start(config, alone), 'loss'], [draw, 'draw']]) {
    const {reason, step} = carry(config, b)
    assert.equal(reason, 'finished')
    assert.equal(step.result.outcome, outcome)
    assert.deepEqual([step.activations, step.opening, history(resume(config, step)).meeting], [[], null, null])
  }
  const b = start(config, {boss: 3, ward: 8})
  const cast = resolveLoadoutCard(config, b, 'a', [{type: 'hit', amount: 8}])
  assert.deepEqual([cast.heroes.boss, history(cast).query], [0, 1])
  assert.deepEqual(carry(config, cast), {reason: 'finished', step: null})
})

test('B6.1r · a restored carry cannot run twice or cross turns, attempts or campaigns', () => {
  const b = start(exchange)
  const saved = resume(exchange, carry(exchange, b).step)
  assert.deepEqual(carry(exchange, saved), {reason: 'stale-turn', step: null})
  assert.deepEqual(carry(exchange, saved, choose('g', 2)), {reason: 'already-used', step: null})
  const later = resolveLoadoutTurn(exchange, saved, hydra, saved.opening, {}, deal)
  assert.deepEqual(later.heroes.hand, deal.hand)
  assert.equal(history(later).meeting, 1)
  const retry = {...exchange, battleId: 'return-7', encounter: {...exchange.encounter, battleId: 'return-7'}}
  const fresh = start(retry)
  assert.throws(() => resume(retry, saved), /Mismatched/)
  assert.deepEqual(carry(retry, fresh), {reason: 'stale-battle', step: null})
  assert.equal(carry(retry, fresh, {...choose(), battleId: retry.battleId}).reason, 'carried')
  assert.deepEqual(carry(exchange, b, {...choose(), campaignId: 'B'}), {reason: 'foreign-campaign', step: null})
})

test('B6.1r · reject corrupt requests, opening deals, fragment history and an unrelated boss', () => {
  const b = start(block)
  const old = structuredClone(b)
  for (const invalid of [null, 1, [], {}, ...[
    {turn: 1.5}, {turn: 0}, {key: ''}, {battleId: undefined}, {battleId: ' return-6'}, {confirmed: 1}
  ].map(p => ({...choose(), ...p}))]) {
    assert.throws(() => carry(block, b, invalid), RangeError)
  }
  for (const invalid of [null, [], {hand: 'g'}, {pile: 2}, {hand: deck.slice(0, 6)},
    {hand: ['g'], pile: ['g']}, {hand: ['Oracle-1']}]) {
    assert.throws(() => carry(block, b, choose(), invalid), /Invalid opening deal|Neplatné rozdanie/)
  }
  for (const value of [0, 1, 2, 0.5, '1']) {
    const fake = structuredClone(b)
    fake.state.fragments.find(f => f.id === 'meeting').triggeredAt = value
    assert.throws(() => resume(block, fake), /trigger history/)
  }
  const fake = {...b, activations: [{id: 'meeting', turn: 1, key: 'g'}]}
  assert.throws(() => resume(block, fake), /Conflicting/)
  assert.throws(() => resolveLoadoutMeetingTurn(block, b, sas, opening(b), choose()), /Wrong boss/)
  assert.deepEqual(b, old)
})

test('B6.1r · a carry from seven cards expires the Oracle discount without a second draw', () => {
  const config = trial(['meeting', 'inbox', 'dashboard'])
  const next = {hand: ['a', 'r', 'v', 'd', 'Oracle-0'], pile: ['g', 'u', 'Oracle-1', 'Oracle-2']}
  const b = beginLoadoutBattle(config, ['aegis', 'chronos', 'oracle'], {...next, charge: 6})
  const full = resolveLoadoutUltimate(config, b, 'oracle')
  assert.deepEqual(full.heroes.hand.slice(5), ['g', 'u'])
  assert.equal(cardCost(full.heroes, 'g'), 1)
  for (const key of ['g', 'u']) {
    const {step} = carry(config, resume(config, full), choose(key), next)
    assert.equal(cardCost(step.heroes, key), 2)
    assert.deepEqual(step.heroes.hand, [key, 'a', 'r', 'v', 'd'])
    assert.equal(step.heroes.team[2].shield, 0)
    assert.deepEqual(step.heroes.round.triggered, [])
    assert.deepEqual(history(step), {...history(full), meeting: 1})
    const cast = resolveLoadoutCard(config, step, 'v', [{type: 'draw', amount: 4}])
    assert.equal(cast.heroes.hand.length, 7)
    assert.equal(cast.heroes.hand[4], 'Oracle-0')
  }
})

test('B6.1r · transferring an available card is not a second vote at the meeting', () => {
  const config = trial(['meeting', 'inbox', 'keeper'], 3, 'meeting')
  const b = start(config, {boss: 152, maxBoss: 152})
  const vote = meeting.start(opening(b).life)
  const traded = exchangeLoadoutCard(config, b, choose('g')).step
  const {step} = resolveLoadoutMeetingTurn(config, traded, meeting, {...vote, spoke: [1]}, choose('d'), {}, deal)
  assert.deepEqual(history(step), {keeper: 1, inbox: 1, meeting: 1})
  assert.equal(step.opening.swapped, true)
  assert.deepEqual(step.opening.spoke, [])
  assert.deepEqual(meeting.allowed(step.opening, [0, 1, 2]), [0, 1, 2])
})

test('B6.1r · DELETE removes the last card of the adjusted hand after a delayed carry', () => {
  const config = trial(['meeting', 'query', 'keeper'], 3, 'query')
  const b = start(config, {boss: 156, maxBoss: 156})
  const first = resolveLoadoutTurn(config, b, query, opening(b), {}, deal)
  const saved = resume(config, first)
  const {step} = resolveLoadoutMeetingTurn(config, saved, query, saved.opening, choose('p', 2), {}, deal)
  assert.equal(step.opening.pendingDelete, true)
  assert.deepEqual(query.opening(step.opening, deal.hand), {removed: 'p', kept: ['v', 'd', 'w', 'a']})
  assert.deepEqual(query.opening(step.opening, step.heroes.hand), {removed: 'a', kept: ['p', 'v', 'd', 'w']})
  assert.deepEqual(history(step), {keeper: 1, query: null, meeting: 2})
})
