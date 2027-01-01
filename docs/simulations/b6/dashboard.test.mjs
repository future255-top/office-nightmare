import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cards} from '../b2-cards.mjs'
import {resolveCard, ultimate} from '../b3-abilities.mjs'
import {trios} from '../b3-parties.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as auditor from '../b4/auditor.mjs'
import {awardFragment, createFragments, equipFragment} from './fragments.mjs'
import {
  beginFragmentBattle, resolveFragmentCard, resolveFragmentTurn, resolveFragmentUltimate
} from './effects.mjs'

const owned = ['hydra', 'keeper', 'inbox', 'dashboard'].reduce((state, bossId) =>
  awardFragment(state, {campaignId: 'A', bossId, outcome: 'win', confirmed: true}).after,
  createFragments('A'))
const ledger = equipFragment(owned, {campaignId: 'A', fragmentId: 'dashboard'}, 'before-battle').after
const party = ['aegis', 'chronos', 'ember']
const start = (options = {}, ids = party) => beginFragmentBattle(ledger, ids, options)
const shield = (target, amount) => ({type: 'shield', target, amount})
const cast = (battle, key, ...parts) => resolveFragmentCard(ledger, battle, key, parts)
const ult = (battle, id) => resolveFragmentUltimate(ledger, battle, id)
const shields = battle => battle.heroes.team.map(h => h.shield)
const life = battle => battle.heroes.team.map(h => h.hp)
const opening = battle => ({turn: battle.heroes.turn, before: battle.heroes.boss, life: life(battle)})
const restore = battle => JSON.parse(JSON.stringify(battle))

test('B6.1e · retargeting a preview, first real shield, repeated use and JSON restore', () => {
  const ready = start({hand: ['v', 'g']})
  const before = structuredClone(ready)
  const preview = cast(ready, 'v', shield('ember', 8))
  assert.deepEqual(shields(preview), [0, 0, 11])
  assert.deepEqual(ready, before)
  const selected = cast(ready, 'v', shield('chronos', 8))
  assert.deepEqual(shields(selected), [0, 11, 0])
  assert.deepEqual(selected.activation, {id: 'dashboard', turn: 1, target: 'chronos', shield: 3})
  assert.deepEqual([selected.heroes.energy, selected.heroes.charge], [3, 1])
  assert.deepEqual(cast(ready, 'v', shield('chronos', 8)), selected)
  const again = cast(restore(selected), 'g', ...party.map(id => shield(id, 5)))
  assert.deepEqual(shields(again), [5, 16, 5])
  assert.equal(again.activation, null)
  assert.throws(() => cast(selected, 'v', shield('ember', 8)), /Karta/)
  assert.equal(start().fragment.triggeredAt, null)
})

test('B6.1e · healing without overflow and a zero shield save the bonus for a later turn', () => {
  const ready = start({hand: ['l'], hp: {aegis: 34}}, ['aegis', 'elixir', 'ember'])
  const healed = cast(ready, 'l', {type: 'heal', target: 'aegis', amount: 7}, shield('aegis', 0))
  assert.equal(healed.activation, null)
  assert.deepEqual(shields(healed), [0, 0, 0])
  const next = resolveFragmentTurn(ledger, healed, hydra, opening(ready), {}, {hand: ['v']})
  const saved = restore(next)
  const protectedHero = cast(saved, 'v', shield('ember', 8))
  assert.deepEqual(shields(protectedHero), [0, 0, 11])
  assert.equal(protectedHero.fragment.triggeredAt, 2)
  assert.deepEqual(protectedHero.opening, next.opening)
  assert.notEqual(protectedHero.opening, saved.opening)
})

test('B6.1e · Nexus gives priority to the protected ally before her own passive', () => {
  const ready = start({hand: ['Nexus-0'], hp: {ember: 25}}, ['nexus', 'chronos', 'ember'])
  const result = cast(ready, 'Nexus-0', shield('ember', 6), {type: 'heal', target: 'ember', amount: 2})
  assert.deepEqual(shields(result), [2, 0, 9])
  assert.equal(result.activation.target, 'ember')
  assert.deepEqual(result.heroes.round.triggered, ['nexus'])
  assert.equal(life(result)[2], 27)
  const self = cast(ready, 'Nexus-0', shield('nexus', 6))
  assert.deepEqual(shields(self), [9, 0, 0])
  assert.deepEqual(self.heroes.round.triggered, [])
})

test('B6.1e · Oracle requires a successful extra draw and honours the order of effects', () => {
  const ids = ['aegis', 'oracle', 'ember']
  const draw = {type: 'draw', amount: 1}
  const empty = cast(start({hand: ['Oracle-0']}, ids), 'Oracle-0', draw)
  assert.equal(empty.activation, null)
  const ready = start({hand: ['Oracle-2'], pile: ['v']}, ids)
  const all = ids.map(id => shield(id, 4))
  const normal = cast(ready, 'Oracle-2', ...all, draw)
  assert.deepEqual(shields(normal), [7, 6, 4])
  assert.deepEqual(normal.heroes.hand, ['v'])
  const drawFirst = cast(ready, 'Oracle-2', draw, ...all)
  assert.deepEqual(shields(drawFirst), [4, 9, 4])
  const extra = ult(start({charge: 6, pile: ['v', 'g']}, ids), 'oracle')
  assert.deepEqual(shields(extra), [0, 5, 0])
  assert.equal(extra.heroes.round.discount, 'v')
})

test('B6.1e · Elixir applies her overflow cap before the one bonus and skips empty gains', () => {
  const ids = ['aegis', 'elixir', 'ember']
  const result = ult(start({charge: 6, hp: {aegis: 40, elixir: 30}}, ids), 'elixir')
  assert.deepEqual(shields(result), [0, 7, 5])
  assert.deepEqual(life(result), [48, 34, 28])
  const none = ult(start({charge: 6, hp: {aegis: 40, elixir: 26, ember: 20}}, ids), 'elixir')
  assert.equal(none.activation, null)
  assert.equal(none.fragment.triggeredAt, null)
})

test('B6.1e · changing a partial block into a full block gives one echo and ordinary Aegis memory', () => {
  const ready = start({hand: ['v']})
  const block = cast(ready, 'v', shield('aegis', 10))
  const next = resolveFragmentTurn(ledger, block, hydra, opening(ready), {perBlock: 4})
  assert.deepEqual([next.result.fullBlocks, next.result.echo, next.heroes.boss], [1, 4, 76])
  assert.deepEqual(life(next), life(ready))
  assert.deepEqual(shields(next), [1, 0, 0])
  assert.deepEqual(next.opening.sh, shields(next))
  assert.equal(next.activation, null)
  const partial = cast(ready, 'v', shield('aegis', 8))
  const hit = resolveFragmentTurn(ledger, partial, hydra, opening(ready), {perBlock: 4})
  assert.deepEqual([hit.result.fullBlocks, hit.result.echo, life(hit)[0]], [0, 0, 46])
})

test('B6.1e · a newly granted turn-start shield can trigger, old and terminal shields cannot', () => {
  // Synthetic carry-in protection, already present before B6 observes a grant.
  const ready = start()
  ready.heroes.team[0].shield = 13
  const next = resolveFragmentTurn(ledger, ready, hydra, opening(ready))
  assert.deepEqual(shields(next), [4, 0, 0])
  assert.deepEqual(next.opening.sh, [4, 0, 0])
  assert.equal(next.fragment.triggeredAt, 2)
  assert.equal(next.activation.turn, 2)
  const lethal = start({boss: 5, fire: [4]})
  lethal.heroes.team[0].shield = 13
  const done = resolveFragmentTurn(ledger, lethal, hydra, opening(lethal))
  assert.deepEqual([done.result.outcome, done.opening, done.activation], ['win', null, null])
  assert.deepEqual(shields(done), [13, 0, 0])
})

test('B6.1e · one stronger Aegis ultimate changes Keeper impact, echo and reflection only once', () => {
  const ready = start({boss: 136, maxBoss: 136, charge: 6})
  const two = resolveFragmentTurn(ledger, ready, keeper, opening(ready), {redirect: 1})
  const guard = ult(two, 'aegis')
  assert.deepEqual(shields(guard), [11, 8, 8])
  const three = resolveFragmentTurn(ledger, guard, keeper, guard.opening, {perBlock: 4})
  const {blocked, fullBlocks, echo, reflected} = three.result
  assert.deepEqual([blocked, fullBlocks, echo, reflected], [[9, 0, 0], 1, 4, 4])
  assert.equal(three.heroes.boss, 128)
  assert.deepEqual(shields(three), [1, 0, 0])
  assert.equal(three.activation, null)
})

test('B6.1e · Auditor removes part of the strengthened shield before blocking', () => {
  const ready = start({boss: 168, maxBoss: 168, hand: ['v']})
  ready.heroes.turn = ready.fragment.turn = 2
  const guard = cast(ready, 'v', shield('aegis', 10))
  const audit = {...auditor.start(life(ready)), turn: 2}
  const step = resolveFragmentTurn(ledger, guard, auditor, audit, {perBlock: 4})
  assert.deepEqual(step.result.stripped, [5, 0, 0])
  assert.deepEqual(step.result.blocked, [8, 0, 0])
  assert.deepEqual([step.result.fullBlocks, step.result.echo, step.heroes.boss], [1, 4, 164])
})

test('B6.1e · ownership alone has no effect, switched or corrupt saves and invalid casts fail closed', () => {
  const plain = beginFragmentBattle(owned, party, {charge: 6, hand: ['v']})
  const parts = [shield('chronos', 8)]
  assert.deepEqual(resolveFragmentCard(owned, plain, 'v', parts).heroes, resolveCard(plain.heroes, 'v', parts))
  assert.deepEqual(resolveFragmentUltimate(owned, plain, 'aegis').heroes, ultimate(plain.heroes, 'aegis'))
  assert.throws(() => cast(plain, 'v', ...parts), RangeError)
  const ready = start({hand: ['v'], hp: {ember: 0}})
  const before = structuredClone(ready)
  for (const patch of [{turn: 2}, {campaignId: 'old'}, {triggeredAt: 2}, {triggeredAt: 0}, {triggeredAt: 1.5}]) {
    const invalid = {...ready, fragment: {...ready.fragment, ...patch}}
    assert.throws(() => cast(invalid, 'v', ...parts), RangeError)
  }
  assert.throws(() => cast(ready, 'v', shield('ember', 8)), /cieľ/)
  assert.throws(() => cast(ready, 'v', shield('aegis', Number.MAX_SAFE_INTEGER)), RangeError)
  assert.throws(() => ult(ready, 'aegis'), /Ulti/)
  assert.deepEqual(ready, before)
})

test('B6.1e · a pending bonus never strengthens the boss ward or unrelated healing', () => {
  const ready = start({charge: 6}, ['aegis', 'aurora', 'ember'])
  const heal = ult(ready, 'aurora')
  assert.equal(heal.activation, null)
  const second = resolveFragmentTurn(ledger, heal, hydra, opening(heal))
  const third = resolveFragmentTurn(ledger, second, hydra, second.opening)
  const fourth = resolveFragmentTurn(ledger, third, hydra, third.opening, {}, {hand: ['v']})
  assert.deepEqual([fourth.heroes.ward, fourth.activation, fourth.fragment.triggeredAt], [11, null, null])
  const chosen = cast(restore(fourth), 'v', shield('aurora', 8))
  assert.deepEqual(shields(chosen), [0, 11, 0])
  assert.equal(chosen.fragment.triggeredAt, 4)
})

// Independent B3 results must differ only by +3 to one living party member.
// Reverse the primary effect list to check that simultaneous team grants
// do not silently depend on the caller's enumeration of recipients.
test('B6.1e · four team cards and three ultimates across all party orders and living masks', () => {
  const orders = trios.flatMap(([a, b, c]) =>
    [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]])
  const teamCards = cards.filter(c => c.effect === 'shieldAll')
  assert.deepEqual([orders.length, teamCards.length], [720, 4])
  let cardCases = 0
  let ultCases = 0
  function compare(step, reference, recipient) {
    assert.equal(step.activation.target, recipient)
    reference.team.find(h => h.id === recipient).shield += 3
    assert.deepEqual(step.heroes, reference)
  }
  for (const ids of orders) for (let mask = 1; mask < 8; mask++) {
    const living = ids.filter((_, i) => mask & (1 << i))
    const hp = Object.fromEntries(ids.filter(id => !living.includes(id)).map(id => [id, 0]))
    for (const card of teamCards) {
      if (!living.includes(card.heroId)) continue
      const ready = start({hp, hand: [card.key]}, ids)
      const amount = card.tiers.I.value + Number(card.heroId === 'nexus')
      const effects = living.map(id => shield(id, amount)).reverse()
      if (card.heroId === 'oracle') effects.push({type: 'draw', amount: 1})
      if (card.heroId === 'aurora') {
        effects.push(...living.map(target => ({type: 'heal', target, amount: 2})))
      }
      const reference = resolveCard(ready.heroes, card.key, effects)
      compare(cast(ready, card.key, ...effects), reference, living[0])
      cardCases++
    }
    for (const id of ['aegis', 'nexus', 'elixir']) {
      if (!living.includes(id)) continue
      const ready = start({hp, charge: 6}, ids)
      compare(ult(ready, id), ultimate(ready.heroes, id), living[0])
      ultCases++
    }
  }
  assert.deepEqual([cardCases, ultCases], [3456, 2592])
})
