import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cardCost} from '../b3-abilities.mjs'
import * as hydra from '../b4/v21/hydra.mjs'
import * as inbox from '../b4/inbox.mjs'
import * as auditor from '../b4/auditor.mjs'
import * as mirror from '../b4/hallucination.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginFragmentBattle, resolveFragmentUltimate, repeatLastDraw,
  beginLoadoutBattle, restoreLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate,
  resolveLoadoutTurn, exchangeLoadoutCard, resolveLoadoutMeetingTurn, repeatLoadoutDraw
} from './effects.mjs'

const ledger = {campaignId: 'A', owned: [
  'hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor', 'hallucination'
]}
const attempt = {campaignId: 'A', battleId: 'return-9'}
const party = ['oracle', 'aegis', 'chronos']
const deck = ['Oracle-0', 'a', 'v', 'g', 'r', 'u', 'd', 'Oracle-1', 'Oracle-2']
const deal = {hand: deck.slice(0, 3), pile: deck.slice(3)}
const request = {...attempt, turn: 1, sequence: 1, confirmed: true}
const options = capacity => [[], ...fragmentLoadouts({ledger, capacity})]
const fragment = (b, id = 'hallucination') => b.state.fragments.find(f => f.id === id)
const history = b => Object.fromEntries(b.state.fragments.map(f => [f.id, f.triggeredAt]))
const json = value => JSON.parse(JSON.stringify(value))
const resume = (config, b) => restoreLoadoutBattle(config, json(b))
const start = (config, overrides) => beginLoadoutBattle(config, party, {...deal, ...overrides})
const opening = ({heroes}) => ({turn: heroes.turn, before: heroes.boss, life: heroes.team.map(h => h.hp)})
const draw = amount => ({type: 'draw', amount})
const cast = (config, b, key, ...parts) => resolveLoadoutCard(config, b, key, parts)
const ult = (config, b) => resolveLoadoutUltimate(config, b, 'oracle')
const repeat = (config, b, patch, effects) => repeatLoadoutDraw(config, b, {...request, ...patch}, effects)
const denied = reason => ({reason, count: 0, step: null})

function trial(selected, capacity = 3, bossId = 'hydra') {
  const plan = {ledger, capacity}
  if (bossId) plan.encounter = {...attempt, mode: 'challenge', bossId}
  const choice = {campaignId: 'A', selected, battleId: plan.encounter?.battleId}
  const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  assert.equal(ready.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, battleId: attempt.battleId, loadout: ready.after}
}

const exchange = trial(['hallucination', 'inbox', 'dashboard'])
const carry = trial(['hallucination', 'meeting', 'inbox'])
const audit = trial(['hallucination', 'auditor', 'dashboard'], 3, 'auditor')

test('B6.1t · optional repeat across all selections and capacities, no replay of other fragments', () => {
  const counts = []
  for (const capacity of [1, 2, 3]) {
    const sets = options(capacity)
    counts.push([sets.length, sets.filter(ids => ids.includes('hallucination')).length])
    for (const ids of sets) {
      const config = trial([...ids].reverse(), capacity)
      const b = start(config, {charge: 6})
      const equipped = ids.includes('hallucination')
      assert.deepEqual(repeat(config, b), denied(equipped ? 'no-draw' : 'not-equipped'))
      const one = ult(config, b)
      const before = json(one)
      const result = repeat(config, one)
      assert.deepEqual(one, before)
      if (!equipped) {
        assert.deepEqual(result, denied('not-equipped'))
        continue
      }
      const {reason, count, step} = result
      assert.equal(reason, 'repeated')
      assert.equal(count, 2)
      assert.deepEqual(step.activations, [{id: 'hallucination', turn: 1, drawn: ['u', 'd']}])
      assert.deepEqual(step.heroes, {...one.heroes, hand: deck.slice(0, 7), pile: deck.slice(7)})
      assert.equal(step.heroes.team[0].shield, ids.includes('dashboard') ? 5 : 2)
      assert.equal(step.heroes.energy, ids.includes('keeper') ? 3 : 2)
      assert.deepEqual(history(step), {...history(one), hallucination: 1})
      assert.equal(fragment(step).lastDraw, null)
      assert.deepEqual(repeat(config, resume(config, step)), denied('already-used'))
    }
  }
  assert.deepEqual(counts, [[10, 1], [46, 9], [130, 37]])
})

test('B6.1t · 13,986 card draws with empty piles, exact fits and clipping', () => {
  let cases = 0, successes = 0, partial = 0
  for (const ids of options(3).filter(set => set.includes('hallucination'))) {
    const config = trial(ids)
    for (let h = 1; h <= 7; h++) for (let p = 0; p <= deck.length - h; p++) {
      const b = start(config, {hand: deck.slice(0, h), pile: deck.slice(h, h + p)})
      for (let n = 0; n <= 8; n++) {
        const one = cast(config, b, deck[0], draw(n))
        const original = Math.min(n, p, 8 - h)
        const extra = Math.min(original, p - original, 8 - h - original)
        assert.equal(fragment(one).lastDraw?.count ?? 0, original)
        const result = repeat(config, one)
        cases++
        if (!extra) {
          const reason = !original ? 'no-draw' : h + original === 8 ? 'full-hand' : 'empty-pile'
          assert.deepEqual(result, denied(reason))
          assert.equal(fragment(one).triggeredAt, null)
          continue
        }
        const {step, count} = result
        const split = h + original + extra
        assert.equal(count, extra)
        assert.deepEqual(step.heroes, {...one.heroes, hand: deck.slice(1, split), pile: deck.slice(split, h + p)})
        assert.deepEqual(step.activations[0].drawn, deck.slice(h + original, split))
        assert.deepEqual(repeat(config, step), denied('already-used'))
        successes++
        if (extra < original) partial++
      }
    }
  }
  assert.deepEqual([cases, successes, partial], [13986, 2849, 1147])
})

test('B6.1t · 1,924 Oracle ultimate cases preserve the one original discount', () => {
  let cases = 0, successes = 0, partial = 0
  for (const ids of options(3).filter(set => set.includes('hallucination'))) {
    const config = trial(ids)
    for (let h = 0; h <= 7; h++) for (let p = 0; p <= deck.length - h; p++) {
      const b = start(config, {hand: deck.slice(0, h), pile: deck.slice(h, h + p), charge: 6})
      const original = Math.min(2, p, 7 - h)
      cases++
      if (!original) {
        assert.throws(() => ult(config, b), /Ulti/)
        assert.deepEqual(repeat(config, b), denied('no-draw'))
        continue
      }
      const one = ult(config, b)
      const extra = Math.min(original, p - original, 7 - h - original)
      const {step, count} = repeat(config, one)
      assert.equal(count, extra)
      assert.equal(fragment(one).lastDraw.count, original)
      assert.equal((step ?? one).heroes.round.discount, deck[h])
      if (extra) {
        const split = h + original + extra
        assert.deepEqual(step.heroes, {...one.heroes, hand: deck.slice(0, split), pile: deck.slice(split, h + p)})
        successes++
        if (extra < original) partial++
      } else assert.equal(step, null)
    }
  }
  assert.deepEqual([cases, successes, partial], [1924, 925, 259])
})

test('B6.1t · the current pile wins after an Inbox exchange between preview and confirmation', () => {
  const b = start(exchange, {charge: 6})
  const first = ult(exchange, b)
  const original = json({first, exchange, request})
  const preview = repeat(exchange, first, {confirmed: false})
  assert.deepEqual(preview, {reason: 'preview', count: 2, step: null})
  assert.deepEqual(first.activations, [{id: 'dashboard', turn: 1, target: 'oracle', shield: 3}])
  for (const key of ['v', 'g']) {
    const swap = exchangeLoadoutCard(exchange, first, {...attempt, key, confirmed: true}).step
    assert.deepEqual(fragment(swap).lastDraw, {turn: 1, sequence: 1, count: 2})
    assert.deepEqual(swap.heroes.pile, ['d', 'Oracle-1', 'Oracle-2', key])
    const {step} = repeat(exchange, resume(exchange, swap))
    assert.deepEqual(step.activations, [{id: 'hallucination', turn: 1, drawn: ['d', 'Oracle-1']}])
    assert.deepEqual(step.heroes.pile, ['Oracle-2', key])
    assert.deepEqual(history(step), {inbox: 1, dashboard: 1, hallucination: 1})
    assert.equal(step.heroes.team[0].shield, 5)
    assert.equal(step.heroes.round.discount, key === 'g' ? null : 'g')
    if (key !== 'g') assert.equal(cardCost(step.heroes, 'g'), 1)
    assert.equal(cardCost(step.heroes, 'u'), 2)
    assert.equal(cardCost(step.heroes, 'Oracle-1'), 1)
    assert.deepEqual(repeat(exchange, swap).step, step)
    step.activations[0].drawn.pop()
    step.heroes.hand.pop()
    assert.equal(swap.heroes.hand.length, 5)
  }
  assert.deepEqual({first, exchange, request}, original)
})

test('B6.1t · Meeting can carry the real card gained by repeating a draw after Inbox', () => {
  const b = start(carry, {charge: 6})
  const first = ult(carry, b)
  const swap = exchangeLoadoutCard(carry, first, {...attempt, key: 'v', confirmed: true}).step
  const full = repeat(carry, swap).step
  const next = {hand: deck.slice(0, 5), pile: deck.slice(5)}
  const choice = {...attempt, turn: 1, key: 'Oracle-1', confirmed: true}
  const move = current => resolveLoadoutMeetingTurn(carry, current, hydra, opening(b), choice, {}, next)
  assert.deepEqual(move(swap), {reason: 'not-in-hand', step: null})
  const {reason, step} = move(resume(carry, full))
  assert.equal(reason, 'carried')
  assert.deepEqual(step.heroes.hand, ['Oracle-1', 'Oracle-0', 'a', 'v', 'g'])
  assert.deepEqual(step.heroes.pile, ['r', 'u', 'd', 'Oracle-2'])
  assert.equal(step.heroes.round.discount, null)
  assert.deepEqual(history(step), {inbox: 1, meeting: 1, hallucination: 1})
  assert.deepEqual(repeat(carry, resume(carry, step), {turn: 2}), denied('already-used'))
  assert.deepEqual(step.heroes.round.triggered, [])
})

test('B6.1t · a carried deal does not refresh or consume an unused repeat', () => {
  const b = start(carry)
  const one = cast(carry, b, 'Oracle-0', draw(1))
  const choice = {...attempt, turn: 1, key: 'g', confirmed: true}
  const {step} = resolveLoadoutMeetingTurn(carry, one, hydra, opening(b), choice, {}, deal)
  assert.deepEqual(history(step), {inbox: null, meeting: 1, hallucination: null})
  assert.equal(fragment(step).lastDraw, null)
  assert.deepEqual(repeat(carry, step, {turn: 2}), denied('no-draw'))
  const fresh = cast(carry, resume(carry, step), 'Oracle-0', draw(1))
  assert.deepEqual(fragment(fresh).lastDraw, {turn: 2, sequence: 1, count: 1})
  assert.deepEqual(repeat(carry, fresh), denied('stale-turn'))
  const done = repeat(carry, fresh, {turn: 2}).step
  assert.deepEqual(done.activations, [{id: 'hallucination', turn: 2, drawn: ['u']}])
})

test('B6.1t · Auditor counts the ultimate and actual cards, never the repeated draw', () => {
  const b = start(audit, {boss: 168, maxBoss: 168, charge: 6})
  b.opening = auditor.start(opening(b).life)
  const first = ult(audit, b)
  const two = cast(audit, first, 'a', {type: 'hit', amount: 8})
  const before = json(two)
  const bonus = repeat(audit, two).step
  assert.deepEqual(fragment(bonus, 'auditor').actions, [{owner: 0, key: '!oracle'}, {owner: 2, key: 'a'}])
  assert.deepEqual(bonus.heroes.team.map(h => h.shield), [5, 0, 0])
  assert.equal(fragment(bonus, 'auditor').triggeredAt, null)
  const three = cast(audit, resume(audit, bonus), 'v', {type: 'shield', amount: 8, target: 'aegis'})
  assert.deepEqual(three.heroes.team.map(h => h.shield), [7, 10, 2])
  assert.deepEqual(three.activations, [{id: 'auditor', turn: 1, targets: party, shield: 2}])
  const next = resolveLoadoutTurn(audit, three, auditor, three.opening)
  assert.deepEqual([next.result.strike.distinct, next.result.strike.repeats], [3, 0])
  assert.deepEqual(next.opening.recent, ['a', 'v'])
  assert.deepEqual(two, before)
})

test('B6.1t · wait for room, confirm the new count, and never retry a partial success', () => {
  const b = start(exchange, {charge: 6, hand: deck.slice(0, 4), pile: deck.slice(4)})
  const first = ult(exchange, b)
  assert.deepEqual(repeat(exchange, first, {confirmed: false}), {reason: 'preview', count: 1, step: null})
  const partial = repeat(exchange, first)
  assert.deepEqual(partial.step.activations[0].drawn, ['d'])
  assert.deepEqual(repeat(exchange, cast(exchange, partial.step, 'a')), denied('already-used'))
  const free = cast(exchange, first, 'a')
  const both = repeat(exchange, free)
  assert.deepEqual(both.step.activations[0].drawn, ['d', 'Oracle-1'])
  assert.equal(both.step.heroes.hand.length, 7)
  const full = ult(exchange, start(exchange, {charge: 6, hand: deck.slice(0, 6), pile: deck.slice(6)}))
  assert.deepEqual(repeat(exchange, full), denied('full-hand'))
  const twoFree = cast(exchange, cast(exchange, full, 'a'), 'v')
  assert.equal(repeat(exchange, twoFree).count, 1)
})

test('B6.1t · Inbox phases reserve spam slots, B4 validates the original discard', () => {
  const config = trial(['hallucination', 'inbox', 'keeper'], 3, 'inbox')
  const hand = deck.slice(0, 5)
  const openingHand = hand.map((id, i) => ({id, owner: [0, 2, 1, 1, 2][i]}))
  for (const boss of [73, 72]) {
    const spam = boss === 73 ? 1 : 2
    const b = start(config, {boss, maxBoss: 144, hand, pile: deck.slice(5)})
    const first = {...opening(b), openingHand}
    for (let removed = 0; removed <= spam; removed++) {
      const discard = ['v', 'g'].slice(0, removed)
      const next = {hand: hand.filter(k => !discard.includes(k)), pile: deck.slice(5)}
      const two = resolveLoadoutTurn(config, b, inbox, first, {}, next)
      two.opening.openingHand = openingHand
      assert.equal(two.opening.spam, spam)
      const drawn = cast(config, two, 'Oracle-0', draw(1))
      const use = effects => repeat(config, drawn, {turn: 2}, effects)
      assert.throws(() => use({discard: ['unknown']}), /discard/)
      assert.throws(() => use({discard: ['a', 'a']}), /discard/)
      const result = use({discard})
      const limit = 7 - spam + removed
      if (limit === drawn.heroes.hand.length) {
        assert.deepEqual(result, denied('full-hand'))
        assert.deepEqual(use(), result)
        assert.equal(fragment(drawn).triggeredAt, null)
      } else {
        assert.deepEqual(result.step.activations, [{id: 'hallucination', turn: 2, drawn: ['d']}])
        assert.deepEqual(result.step.opening, drawn.opening)
        assert.ok(result.step.heroes.hand.length <= limit)
      }
      const confirmed = resume(config, result.step ?? drawn)
      const reply = resolveLoadoutTurn(config, confirmed, inbox, confirmed.opening, {discard})
      assert.equal(reply.result.strike.hand.cardLimit, limit)
      assert.equal(reply.result.strike.hand.remainingSpam, spam - removed)
      assert.deepEqual(reply.result.strike.hand.kept, next.hand)
    }
  }
})

test('B6.1t · two mirror copies never reach the real pile or create a draw, SAS settles the fee once', () => {
  const config = trial(['hallucination', 'sas', 'auditor'], 3, 'hallucination')
  const b = start(config, {boss: 88, maxBoss: 176})
  const openingHand = b.heroes.hand.map((key, i) => ({key, owner: [0, 2, 1][i]}))
  const puzzle = {...mirror.start(opening(b).life), before: 88, boss: 88, openingHand, layout: 1}
  const {cards, copies} = mirror.offer(puzzle)
  assert.equal(copies, 2)
  const marked = cards.flatMap((card, i) => card.clock === card.reflection ? [] : [i])
  for (const choice of [[], marked]) {
    const identified = mirror.identify(puzzle, choice)
    b.opening = identified.after
    assert.deepEqual(repeat(config, b), denied('no-draw'))
    const played = cast(config, b, 'Oracle-0', draw(1))
    const {step} = repeat(config, resume(config, played))
    assert.deepEqual(step.opening, identified.after)
    assert.deepEqual([...step.heroes.hand, ...step.heroes.pile], deck.slice(1))
    assert.deepEqual(fragment(step, 'auditor').actions, [{owner: 0, key: 'Oracle-0'}])
    const two = resolveLoadoutTurn(config, step, mirror, step.opening, {}, deal)
    assert.equal(two.result.strike.missed, 2 - choice.length)
    const three = resolveLoadoutTurn(config, two, mirror, two.opening, {}, deal)
    assert.deepEqual(history(three), {sas: 2, auditor: null, hallucination: 1})
    assert.equal(three.opening.paid, true)
    assert.equal(mirror.play(three.opening, {owner: 2, key: 'a', cost: 1}).extra, 0)
    assert.deepEqual(repeat(config, three, {turn: 3}), denied('already-used'))
  }
})

test('B6.1t · only the last successful batch counts, stale confirmations cannot spend it', () => {
  const b = start(exchange, {energy: 6})
  const one = cast(exchange, b, 'Oracle-0', draw(1), draw(2), draw(0))
  assert.deepEqual(fragment(one).lastDraw, {turn: 1, sequence: 1, count: 2})
  assert.deepEqual(repeat(exchange, one, {confirmed: false}), {reason: 'preview', count: 2, step: null})
  const two = cast(exchange, one, 'a', draw(0))
  assert.deepEqual(fragment(two).lastDraw, fragment(one).lastDraw)
  const three = cast(exchange, two, 'v', draw(1))
  assert.deepEqual(fragment(three).lastDraw, {turn: 1, sequence: 2, count: 1})
  assert.deepEqual(repeat(exchange, three), denied('stale-draw'))
  const {step} = repeat(exchange, resume(exchange, three), {sequence: 2})
  assert.deepEqual(step.activations[0].drawn, ['Oracle-1'])
  assert.deepEqual(step.heroes.pile, ['Oracle-2'])
  const later = cast(exchange, step, 'g', draw(1))
  assert.equal(fragment(later).lastDraw, null)
  assert.deepEqual(repeat(exchange, later, {sequence: 2}), denied('already-used'))
})

test('B6.1t · a killing Query bonus or lethal counter clears the pending draw', () => {
  const config = trial(['query', 'hydra', 'hallucination'])
  const first = start(config, {boss: 3, ward: 8})
  const killed = cast(config, first, 'a', draw(1), {type: 'hit', amount: 8})
  assert.equal(killed.heroes.boss, 0)
  assert.deepEqual(history(killed), {hydra: null, query: 1, hallucination: null})
  assert.equal(fragment(killed).lastDraw, null)
  assert.deepEqual(repeat(config, resume(config, killed)), denied('finished'))
  const b = start(config, {boss: 3})
  const guard = cast(config, b, 'v', {type: 'shield', amount: 13, target: 'aegis'}, draw(1))
  assert.equal(fragment(guard).lastDraw.count, 1)
  const final = resolveLoadoutTurn(config, guard, hydra, opening(b))
  assert.deepEqual(history(final), {hydra: 1, query: null, hallucination: null})
  assert.equal(fragment(final).lastDraw, null)
  assert.deepEqual(repeat(config, resume(config, final)), denied('finished'))
})

test('B6.1t · one story slot matches the established Oracle repeat without extra costs', () => {
  const config = trial(['hallucination'], 1, null)
  const legacy = {...ledger, equipped: 'hallucination'}
  const ready = beginFragmentBattle(legacy, party, {...deal, charge: 6})
  const old = resolveFragmentUltimate(legacy, ready, 'oracle')
  const current = ult(config, start(config, {charge: 6}))
  for (const confirmed of [false, true]) {
    const single = repeatLastDraw(legacy, old, {...request, confirmed})
    const multi = repeat(config, current, {confirmed})
    assert.deepEqual([multi.reason, multi.count], [single.reason, single.count])
    if (!confirmed) assert.deepEqual(multi, single)
    else {
      assert.deepEqual(multi.step.heroes, single.step.heroes)
      assert.deepEqual(multi.step.activations, [single.step.activation])
      assert.equal(fragment(multi.step).triggeredAt, single.step.fragment.triggeredAt)
    }
  }
})

test('B6.1t · without Oracle a draw can be repeated after a different cast and a restore', () => {
  const config = trial(['hallucination', 'keeper', 'auditor'])
  const b = beginLoadoutBattle(config, ['aegis', 'chronos', 'ember'],
    {hand: ['v', 'd', 'a', 'r', 'w'], pile: ['h', 'p', 'u', 'g']})
  const first = cast(config, b, 'a', draw(2))
  const second = cast(config, first, 'd')
  const {step} = repeat(config, resume(config, second))
  assert.deepEqual(step.heroes.hand, ['v', 'r', 'w', 'h', 'p', 'u', 'g'])
  assert.deepEqual(step.heroes.round, second.heroes.round)
  assert.deepEqual(history(step), {keeper: 1, auditor: null, hallucination: 1})
  assert.deepEqual(fragment(step, 'auditor').actions, [{owner: 1, key: 'a'}, {owner: 0, key: 'd'}])
  const next = resolveLoadoutTurn(config, step, hydra, opening(b), {}, {hand: ['a', 'w', 'v']})
  assert.deepEqual(repeat(config, next, {turn: 2}), denied('already-used'))
})

test('B6.1t · loss and reflected draw preserve the final hand but close the repeat window', () => {
  const config = trial(['hallucination', 'auditor', 'meeting'])
  for (const outcome of ['loss', 'draw']) {
    const b = start(config, {hp: {aegis: 5, chronos: 0, oracle: 0}, boss: 4, charge: 6,
      hand: ['v'], pile: ['d', 'g']})
    const first = cast(config, b, 'v', draw(1))
    const current = outcome === 'draw' ? resolveLoadoutUltimate(config, first, 'aegis') : first
    const terminal = resolveLoadoutTurn(config, current, hydra, opening(b))
    assert.equal(terminal.result.outcome, outcome)
    assert.deepEqual(terminal.heroes.hand, ['d'])
    assert.equal(fragment(terminal).lastDraw, null)
    assert.deepEqual(repeat(config, resume(config, terminal)), denied('finished'))
  }
})

test('B6.1t · attempts, turns and campaigns are independent even with identical deals', () => {
  const old = ult(exchange, start(exchange, {charge: 6}))
  const retry = {...exchange, battleId: 'return-10', encounter: {...exchange.encounter, battleId: 'return-10'}}
  const fresh = ult(retry, start(retry, {charge: 6}))
  assert.throws(() => resume(retry, old), /Mismatched/)
  assert.deepEqual(repeat(retry, fresh), denied('stale-battle'))
  assert.deepEqual(repeat(exchange, old, {campaignId: 'B'}), denied('foreign-campaign'))
  assert.deepEqual(repeat(exchange, old, {turn: 2}), denied('stale-turn'))
  assert.equal(repeat(retry, fresh, {battleId: retry.battleId}).reason, 'repeated')
  assert.equal(repeat(exchange, old).reason, 'repeated')
})

test('B6.1t · reject malformed requests, impossible sources, duplicate cards and rearmed saves', () => {
  const b = start(exchange, {charge: 6})
  const first = ult(exchange, b)
  const before = json(first)
  for (const invalid of [null, [], {}, ...[
    {campaignId: ''}, {battleId: undefined}, {battleId: ' return-9'}, {turn: 0}, {sequence: 0},
    {sequence: 1.1}, {sequence: '1'}, {confirmed: 1}
  ].map(p => ({...request, ...p}))]) {
    assert.throws(() => repeatLoadoutDraw(exchange, first, invalid), RangeError)
  }
  for (const patch of [{lastDraw: undefined}, {lastDraw: {turn: 1, count: 1, sequence: 2}},
    {lastDraw: {turn: 1, count: 3, sequence: 1}}, {lastDraw: {turn: 1, count: 0, sequence: 1}},
    {triggeredAt: 1}, {triggeredAt: 2}]) {
    const bad = json(first)
    Object.assign(fragment(bad), patch)
    assert.throws(() => resume(exchange, bad), RangeError)
  }
  for (const invalid of [{pile: ['a']}, {pile: ['spam']}, {pile: ['w']},
    {round: {...first.heroes.round, played: {ember: 1}}}, {round: {...first.heroes.round, triggered: []}}]) {
    const bad = json(first)
    Object.assign(bad.heroes, invalid)
    assert.throws(() => repeat(exchange, bad), RangeError)
  }
  const rearmed = repeat(exchange, first).step
  fragment(rearmed).triggeredAt = null
  assert.throws(() => resume(exchange, rearmed), /Conflicting/)
  assert.deepEqual(first, before)
})

test('B6.1t · an old draw pasted into a later round with the same cast count is invalid', () => {
  const config = trial(['hallucination', 'keeper'])
  const cards = {hand: ['a', 'v', 'd'], pile: ['r', 'w', 'h']}
  const b = beginLoadoutBattle(config, ['aegis', 'chronos', 'ember'], cards)
  const one = cast(config, b, 'a', draw(1))
  const two = resolveLoadoutTurn(config, one, hydra, opening(b), {}, cards)
  const played = cast(config, two, 'a')
  assert.deepEqual(repeat(config, played, {turn: 2}), denied('no-draw'))
  fragment(played).lastDraw = json(fragment(one).lastDraw)
  assert.throws(() => resume(config, played), /draw history/)
})
