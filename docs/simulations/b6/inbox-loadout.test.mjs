import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cardCost} from '../b3-abilities.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as inbox from '../b4/inbox.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginLoadoutBattle, exchangeLoadoutCard, restoreLoadoutBattle, resolveLoadoutCard,
  resolveLoadoutUltimate, resolveLoadoutTurn, beginFragmentBattle, exchangeInboxCard
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard']}
const party = ['aegis', 'chronos', 'ember']
const oracle = ['oracle', 'aegis', 'chronos']
const deck = ['v', 'd', 'g', 'a', 'r', 'u', 'w', 'h', 'p']
const json = x => JSON.parse(JSON.stringify(x))
const guard = [{type: 'shield', target: 'aegis', amount: 10}]
const draw = [{type: 'draw', amount: 1}]
const announce = ({heroes}) => ({
  turn: heroes.turn, before: heroes.boss, life: heroes.team.map(h => h.hp)
})
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const request = (key, confirmed = true) => ({campaignId: 'A', battleId: 'try-1', key, confirmed})
const trial = (selected, capacity = 3, bossId) => {
  const plan = {ledger, capacity, battleId: 'try-1'}
  const choice = {campaignId: 'A', selected}
  if (bossId) {
    plan.encounter = {campaignId: 'A', mode: 'challenge', bossId, battleId: plan.battleId}
    choice.battleId = plan.battleId
  }
  const {reason, after} = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  assert.equal(reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, loadout: after}
}
const shields = trial(['inbox', 'hydra', 'dashboard'])
const drawTeam = trial(['keeper', 'inbox', 'dashboard'])
const resume = (config, battle) => restoreLoadoutBattle(config, json(battle))

function swap(config, battle, key) {
  const {reason, step} = exchangeLoadoutCard(config, battle, request(key))
  assert.equal(reason, 'exchanged')
  return step
}

function unchanged(config, battle, choice, reason) {
  const before = structuredClone(battle)
  assert.deepEqual(exchangeLoadoutCard(config, battle, choice), {reason, step: null})
  assert.deepEqual(battle, before)
}

test('B6.1o · every legal selection and capacity, including empty slots and zero energy', () => {
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const options = [[], ...fragmentLoadouts({ledger, capacity})]
    let accepted = 0
    for (const ids of options) {
      const config = trial(ids, capacity)
      const start = beginLoadoutBattle(config, party, {energy: 0, hand: ['a', 'g', 'w'], pile: ['v', 'd']})
      const before = structuredClone(start)
      if (!ids.includes('inbox')) {
        unchanged(config, start, request('g'), 'not-equipped')
        continue
      }
      unchanged(config, start, request('g', false), 'preview')
      const step = swap(config, start, 'g')
      assert.deepEqual(start, before)
      assert.deepEqual(step.heroes, {...before.heroes, hand: ['a', 'v', 'w'], pile: ['d', 'g']})
      assert.equal(step.heroes.energy, Number(ids.includes('keeper')))
      assert.deepEqual(history(step), {...history(start), inbox: 1})
      assert.deepEqual(step.activations, [{id: 'inbox', turn: 1, outgoing: 'g', incoming: 'v'}])
      const loaded = resume(config, step)
      unchanged(config, loaded, request('v'), 'already-used')
      assert.deepEqual(swap(config, start, 'g'), step)
      accepted++
    }
    counts.push([options.length, accepted])
  }
  assert.deepEqual(counts, [[5, 1], [11, 4], [15, 7]])
})

test('B6.1o · the replacement can complete a block, only its actual cast spends Dashboard', () => {
  const options = {hand: ['a', 'w'], pile: ['v', 'd']}
  for (const ids of fragmentLoadouts({ledger, capacity: 3}).filter(s => s.includes('inbox'))) {
    const config = trial(ids, 3, 'hydra')
    const start = beginLoadoutBattle(config, party, options)
    const opening = announce(start)
    const exchanged = swap(config, {...start, opening}, 'w')
    const ready = resume(config, exchanged)
    assert.deepEqual(ready.heroes.round, start.heroes.round)
    assert.deepEqual(ready.heroes.team, start.heroes.team)
    const cast = resolveLoadoutCard(config, ready, 'v', guard)
    const full = ids.includes('dashboard')
    const counter = full && ids.includes('hydra')
    assert.equal(cast.heroes.team[0].shield, full ? 13 : 10)
    assert.equal(cast.heroes.energy, ids.includes('keeper') ? 4 : 3)
    assert.equal(cast.heroes.charge, 1)
    const step = resolveLoadoutTurn(config, cast, hydra, cast.opening)
    assert.deepEqual([step.result.loss[0], step.heroes.boss], [full ? 0 : 3, counter ? 77 : 80])
    assert.equal(step.heroes.energy, 4)
    assert.equal(history(resume(config, step)).inbox, 1)
  }
})

test('B6.1o · swapping after protection preserves its target and cannot boost a second shield', () => {
  const start = beginLoadoutBattle(shields, party, {hand: ['v', 'w'], pile: ['g', 'd']})
  const cast = resolveLoadoutCard(shields, start, 'v', guard)
  const traded = swap(shields, resume(shields, cast), 'w')
  assert.deepEqual(traded.heroes.team, cast.heroes.team)
  assert.deepEqual(traded.heroes.round, cast.heroes.round)
  const more = resolveLoadoutCard(shields, resume(shields, traded), 'g',
    party.map(target => ({type: 'shield', target, amount: 5})))
  assert.deepEqual(more.heroes.team.map(h => h.shield), [18, 5, 5])
  assert.deepEqual(more.activations, [])
  const step = resolveLoadoutTurn(shields, more, hydra, announce(start), {perBlock: 4})
  assert.deepEqual(history(step), {hydra: 1, inbox: 1, dashboard: 1})
  assert.equal(step.heroes.boss, 73)
})

test('B6.1o · preview hides the replacement and confirmation rechecks both cards after a draw', () => {
  const start = beginLoadoutBattle(drawTeam, oracle, {hand: ['Oracle-0', 'a'], pile: ['v', 'g', 'r']})
  unchanged(drawTeam, start, request('a', false), 'preview')
  unchanged(drawTeam, start, request('Oracle-0', false), 'preview')
  const cast = resolveLoadoutCard(drawTeam, start, 'Oracle-0', draw)
  unchanged(drawTeam, cast, request('Oracle-0'), 'not-in-hand')
  const step = swap(drawTeam, cast, 'a')
  assert.deepEqual([step.heroes.hand, step.heroes.pile], [['g', 'v'], ['r', 'a']])
  assert.deepEqual(step.heroes.team, cast.heroes.team)
  assert.equal(step.heroes.team[0].shield, 5)
  assert.deepEqual(history(step), {keeper: 1, inbox: 1, dashboard: 1})
})

test('B6.1o · exchange is not a draw, Oracle and Dashboard wait for a real draw', () => {
  const start = beginLoadoutBattle(drawTeam, oracle, {hand: ['Oracle-0', 'a'], pile: ['v', 'g']})
  const traded = swap(drawTeam, start, 'a')
  assert.deepEqual([traded.heroes.energy, traded.heroes.charge, traded.heroes.team[0].shield], [5, 0, 0])
  assert.deepEqual([traded.heroes.round.triggered, history(traded).dashboard], [[], null])
  const cast = resolveLoadoutCard(drawTeam, resume(drawTeam, traded), 'Oracle-0', draw)
  assert.deepEqual([cast.heroes.hand, cast.heroes.pile], [['v', 'g'], ['a']])
  assert.deepEqual([cast.heroes.energy, cast.heroes.charge, cast.heroes.team[0].shield], [4, 1, 5])
  assert.deepEqual(cast.activations, [{id: 'dashboard', turn: 1, target: 'oracle', shield: 3}])
})

test('B6.1o · at the seven-card cap, the Oracle discount stays with the original card or expires', () => {
  const start = beginLoadoutBattle(drawTeam, oracle, {
    hand: ['Oracle-0', 'Oracle-1', 'Oracle-2', 'd', 'g'], pile: ['a', 'v', 'r', 'u'], charge: 6
  })
  const cast = resolveLoadoutUltimate(drawTeam, start, 'oracle')
  assert.deepEqual([cast.heroes.energy, cast.heroes.hand.length, cardCost(cast.heroes, 'a')], [3, 7, 0])
  const kept = swap(drawTeam, resume(drawTeam, cast), 'v')
  assert.equal(cardCost(kept.heroes, 'a'), 0)
  const traded = swap(drawTeam, resume(drawTeam, cast), 'a')
  assert.deepEqual([traded.heroes.hand.length, traded.heroes.round.discount, cardCost(traded.heroes, 'r')],
    [7, null, 1])
  assert.deepEqual([traded.heroes.usedBy, traded.heroes.charge, traded.heroes.energy], ['oracle', 0, 3])
  const loan = resolveLoadoutCard(drawTeam, traded, 'r', [{type: 'energy', amount: 2}])
  const scry = resolveLoadoutCard(drawTeam, loan, 'Oracle-0', draw)
  const again = resolveLoadoutCard(drawTeam, scry, 'Oracle-2', [
    ...oracle.map(target => ({type: 'shield', target, amount: 4})), ...draw
  ])
  assert.equal(cardCost(again.heroes, 'a'), 1)
  assert.deepEqual([again.heroes.energy, again.heroes.team[0].shield, again.activations], [1, 9, []])
  unchanged(drawTeam, resume(drawTeam, again), request('a'), 'already-used')
})

test('B6.1o · Inbox Overlord keeps the original deal at both phase boundaries', () => {
  const config = trial(['keeper', 'inbox', 'hydra'], 3, 'inbox')
  for (const boss of [73, 72]) {
    const start = beginLoadoutBattle(config, party, {boss, maxBoss: 144,
      hand: deck.slice(0, 5), pile: deck.slice(5)})
    const openingHand = start.heroes.hand.map((id, i) => ({id, owner: i < 3 ? 0 : 1}))
    const opening = {...announce(start), openingHand}
    const traded = swap(config, {...start, opening}, 'g')
    assert.deepEqual(traded.opening, opening)
    assert.notEqual(traded.opening.openingHand, openingHand)
    const saved = resume(config, traded)
    const next = resolveLoadoutTurn(config, saved, inbox, saved.opening, {}, {hand: ['v'], pile: ['d']})
    assert.deepEqual(next.result.strike.hand.kept, start.heroes.hand)
    assert.equal(next.opening.spam, boss === 73 ? 1 : 2)
    assert.deepEqual(history(next), {hydra: null, keeper: 1, inbox: 1})
    unchanged(config, resume(config, next), request('v'), 'expired')
  }
})

test('B6.1o · missing replacement, stale confirmations, expiration and terminal cards do not spend Inbox', () => {
  const empty = beginLoadoutBattle(shields, party, {hand: ['v']})
  unchanged(shields, empty, request('v'), 'empty-pile')
  const start = beginLoadoutBattle(shields, party, {boss: 8, hand: ['a', 'g'], pile: ['v']})
  unchanged(shields, start, request('v'), 'not-in-hand')
  unchanged(shields, start, {...request('g'), campaignId: 'old'}, 'foreign-campaign')
  unchanged(shields, start, {...request('g'), battleId: 'old'}, 'stale-battle')
  const late = resolveLoadoutTurn(shields, start, hydra, announce(start), {}, {hand: ['g'], pile: ['v']})
  unchanged(shields, resume(shields, late), request('g'), 'expired')
  const won = resolveLoadoutCard(shields, start, 'a', [{type: 'hit', amount: 8}])
  unchanged(shields, won, request('g'), 'finished')
  const retry = {...shields, battleId: 'try-2'}
  const fresh = beginLoadoutBattle(retry, party, {hand: ['g'], pile: ['v']})
  unchanged(retry, fresh, request('g'), 'stale-battle')
  assert.throws(() => exchangeLoadoutCard(retry, start, request('g')), RangeError)
  const valid = exchangeLoadoutCard(retry, fresh, {...request('g'), battleId: 'try-2'})
  assert.equal(valid.reason, 'exchanged')
})

test('B6.1o · malformed requests, corrupted hands and impossible exchange turns fail closed', () => {
  const ready = beginLoadoutBattle(shields, party, {hand: ['v', 'g'], pile: ['a']})
  const before = structuredClone(ready)
  for (const choice of [null, {}, {...request('v'), confirmed: 1}, {...request('v'), key: []},
    ...[undefined, null, '', ' try-1', 42].map(battleId => ({...request('v'), battleId}))]) {
    assert.throws(() => exchangeLoadoutCard(shields, ready, choice), RangeError)
  }
  for (const patch of [{hand: ['v', 'v']}, {pile: ['v']}, {pile: ['spam']}, {pile: ['Oracle-0']},
    {hand: deck.slice(0, 8), pile: []}, {round: {...ready.heroes.round, discount: 'a'}}]) {
    const invalid = {...ready, heroes: {...ready.heroes, ...patch}}
    assert.throws(() => swap(shields, invalid, 'v'), RangeError)
  }
  const traded = swap(shields, ready, 'v')
  for (const value of [undefined, null, 0, -1, 0.5, '1', 2]) {
    const bad = json(traded)
    bad.state.fragments.find(f => f.id === 'inbox').triggeredAt = value
    assert.throws(() => resume(shields, bad), RangeError)
  }
  const later = resolveLoadoutTurn(shields, traded, hydra, announce(ready))
  later.state.fragments.find(f => f.id === 'inbox').triggeredAt = 2
  assert.throws(() => resume(shields, later), RangeError)
  assert.deepEqual(ready, before)
})

test('B6.1o · a single Inbox slot agrees with the existing exchange after a JSON round trip', () => {
  const legacy = {...ledger, equipped: 'inbox'}
  const config = trial(['inbox'], 1)
  for (let size = 1; size <= 7; size++) {
    const options = {hand: deck.slice(0, size), pile: deck.slice(size)}
    const original = beginFragmentBattle(legacy, party, options)
    const start = beginLoadoutBattle(config, party, options)
    for (const key of options.hand) {
      const expected = exchangeInboxCard(legacy, original, request(key))
      const actual = resume(config, swap(config, start, key))
      assert.deepEqual(actual.heroes, expected.heroes)
      assert.deepEqual(actual.activations, [expected.activation])
      assert.equal(history(actual).inbox, expected.fragment.triggeredAt)
    }
  }
})

test('B6.1o · seven loadouts, all hand positions and all ordered pairs in the nine-card deck', () => {
  let cases = 0
  for (const ids of fragmentLoadouts({ledger, capacity: 3}).filter(s => s.includes('inbox'))) {
    const config = trial(ids)
    for (const outgoing of deck) for (const incoming of deck) {
      if (outgoing === incoming) continue
      const rest = deck.filter(k => k !== outgoing && k !== incoming)
      for (let size = 1; size <= 7; size++) for (let index = 0; index < size; index++) {
        const hand = rest.slice(0, size - 1)
        const tail = rest.slice(size - 1)
        hand.splice(index, 0, outgoing)
        const start = beginLoadoutBattle(config, party, {hand, pile: [incoming, ...tail]})
        const traded = swap(config, start, outgoing)
        const replacement = hand.slice()
        replacement[index] = incoming
        assert.deepEqual(traded.heroes.hand, replacement)
        assert.deepEqual(traded.heroes.pile, [...tail, outgoing])
        assert.deepEqual(start.heroes.hand, hand)
        assert.deepEqual(start.heroes.pile, [incoming, ...tail])
        cases++
      }
    }
  }
  assert.equal(cases, 14112)
})
