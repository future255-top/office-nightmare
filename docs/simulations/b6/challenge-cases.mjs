// Fixed-deal battle paths shared by per-boss tests, QA1 and replay trials.
import assert from 'node:assert/strict'
import {cards} from '../b2-cards.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate, resolveLoadoutTurn, restoreLoadoutBattle} from './effects.mjs'
import {battle, party, hit, shield, json, life, playRounds} from './challenge-fixtures.mjs'
import {lateFight, finalRounds, illusionRounds} from './late-fixtures.mjs'
import * as hydra from '../b4/hydra.mjs'
import * as keeper from '../b4/keeper.mjs'
import * as inbox from '../b4/inbox.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import * as query from '../b4/query.mjs'
import * as sas from '../b4/sas.mjs'
import * as meeting from '../b4/meeting.mjs'
import * as auditor from '../b4/auditor.mjs'

const start = b => ({turn: 1, life: life(b), before: b.heroes.maxBoss})
const opening = {maxBoss: 136, boss: 136}
const hand = ['a', 'u', 'd', 'g', 'v']

export function hydraClear(setup, model = hydra) {
  const hand = ['a', 'u', 'd', 'h', 'p']
  let b = beginLoadoutBattle(setup, party, {hand})
  b.opening = start(b)
  const steps = []
  const cast = (key, ...parts) => { b = resolveLoadoutCard(setup, b, key, parts) }
  const impact = (next, effects = {}) => {
    b = resolveLoadoutTurn(setup, b, model, b.opening, effects, {hand: next})
    steps.push(b)
    b = restoreLoadoutBattle(setup, json(b))
  }
  cast('a', hit(8))
  cast('u', hit(10))
  cast('d', hit(4))
  impact(['w', 'g', 'p', 'a', 'r'])
  cast('w')
  b.opening.weak = true
  cast('g', ...party.map(id => shield(id, 5)))
  cast('p', hit(3))
  impact(['a', 'u', 'v', 'd', 'h'], {perBlock: 4})
  cast('a', hit(8))
  cast('u', hit(10))
  cast('v', shield('aegis', 8))
  impact(hand)
  cast('a', hit(8))
  cast('u', hit(10))
  cast('d', hit(4))
  impact(['a', 'd', 'w', 'p', 'v'])
  cast('a', hit(8))
  return [...steps, b]
}

export function keeperClear(setup, model = keeper) {
  const attack = ['a', 'u', 'd', 'h', 'p']
  const paired = ['a', 'u', 'w', 'r', 'v']
  let b = beginLoadoutBattle(setup, party, {...opening, hand: attack})
  b.opening = start(b)
  const steps = []
  const cast = (key, ...parts) => { b = resolveLoadoutCard(setup, b, key, parts) }
  const impact = (hand, effects = {}) => {
    b = resolveLoadoutTurn(setup, b, model, b.opening, effects, {hand})
    steps.push(b)
    b = restoreLoadoutBattle(setup, json(b))
  }
  function pair() {
    cast('a', hit(8))
    cast('u', hit(10))
  }
  function trio() {
    pair()
    cast('d', hit(b.heroes.team[0].shield ? 7 : 4))
  }
  trio()
  impact(paired)
  pair()
  impact(['v', 'p', 'd', 'w', 'a'])
  cast('v', shield('aegis', 8))
  cast('p', hit(3))
  b = resolveLoadoutUltimate(setup, b, 'aegis')
  impact(attack, {lastActor: 0, perBlock: 4})
  trio()
  impact(paired)
  pair()
  impact(attack)
  trio()
  impact(['a', 'r', 'u', 'w', 'p'], {lastActor: 0})
  cast('a', hit(8))
  return [...steps, b]
}

export const deal = keys => keys.map(id => ({id, owner: party.indexOf(cards.find(c => c.key === id).heroId)}))
const attack = ['a', 'u', 'd', 'h', 'p']
export const inboxClear = setup => {
  const run = battle(setup, inbox, {hand: attack})
  const {cast} = run
  let opening = attack, discard = []
  function impact(next, drop = [], effects = {}) {
    run.current.opening.openingHand = deal(opening)
    run.impact({...effects, discard}, {hand: next.filter(key => !drop.includes(key))})
    opening = next
    discard = drop
  }
  function trio() {
    cast('a', hit(8))
    cast('u', hit(10))
    cast('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  const cover = () => cast('g', ...party.map(id => shield(id, 5)))
  const weaken = () => { cast('w'); run.current.opening.weak = true }
  trio()
  impact(['r', 'w', 'g', 'p', 'a'], ['r'])
  weaken()
  cover()
  cast('p', hit(3))
  impact(['v', 'd', 'g', 'w', 'a'], ['d'], {perBlock: 4})
  weaken()
  cover()
  cast('v', shield('aegis', 8))
  impact(attack)
  trio()
  impact(['w', 'p', 'a', 'u', 'v'])
  weaken()
  cast('p', hit(3))
  cast('!0')
  impact(['a', 'u', 'd', 'g', 'v'], [], {perBlock: 4})
  cast('a', hit(8))
  cast('u', hit(10))
  cast('v', shield('aegis', 8))
  impact(attack)
  trio()
  impact(attack)
  trio()
  return run.steps
}

// B3 prices the cast, B4 handles the crystal target. No overflow to the boss.
export function crystal(b, target, amount = 8) {
  const {opening, heroes} = b
  b.opening = dashboard.applyHit({...opening, life: life(b), boss: heroes.boss, ward: heroes.ward},
    {target, amount}).after
  heroes.ward = b.opening.ward
}
export function dashboardClear(setup) {
  const run = battle(setup, dashboard, {hand})
  const {cast, impact} = run
  function attack(target) {
    if (target) {
      cast('a')
      crystal(run.current, target)
    } else cast('a', hit(8))
    cast('u', hit(10))
    if (run.current.heroes.boss) cast('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  attack('filter')
  impact({}, {hand: ['w', 'p', 'v', 'g', 'a']})
  cast('w')
  run.current.opening.weak = true
  cast('p', hit(3))
  cast('!0')
  impact({perBlock: 4}, {hand})
  attack('dax')
  impact({}, {hand})
  for (let turn = 4; turn <= 7; turn++) {
    attack()
    impact({}, {hand: turn === 7 ? ['a', 'u', 'r', 'w', 'p'] : hand})
  }
  attack()
  return run.steps
}

export function queryClear(setup) {
  const run = battle(setup, query, {hand})
  const {cast} = run
  let losses = []
  function play(key, ...parts) {
    const before = run.current.heroes.boss
    cast(key, ...parts)
    losses.push(before - run.current.heroes.boss)
  }
  function impact(next = hand) {
    const step = run.impact({actionLoss: losses}, {hand: next})
    // All three DELETE casts must preserve the following five cards.
    if (step.heroes.turn % 3 === 0) assert.deepEqual(query.opening(step.opening, next), {kept: next, removed: null})
    losses = []
  }
  function pair() {
    play('a', hit(8))
    play('u', hit(10))
  }
  function trio() {
    pair()
    play('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  trio()
  impact()
  play('v', shield('aegis', 8))
  pair()
  impact()
  trio()
  impact()
  play('g', ...party.map(id => shield(id, 5)))
  play('!0')
  impact()
  pair()
  play('v', shield('ember', 8))
  impact()
  trio()
  impact()
  trio()
  impact()
  play('v', shield('ember', 8))
  pair()
  impact(['a', 'u', 'd', 'g', 'v'])
  play('a', hit(8))
  return run.steps
}

export function remove(run, target, amount) {
  const b = run.current
  b.opening = sas.applyHit({...b.opening, boss: b.heroes.boss, life: life(b)}, {target, amount}).after
}

export function sasClear(setup) {
  const run = battle(setup, sas, {hand})
  const {cast} = run
  const next = (cards = hand, effects = {}) => run.impact(effects, {hand: cards})
  const valid = target => cast('v', shield(target, 8))
  const weaken = () => { cast('w'); run.current.opening.weak = true }
  const cover = () => cast('g', ...party.map(id => shield(id, 5)))
  function attack(target) {
    cast('a', hit(8))
    cast('u', hit(10))
    if (target) valid(target)
    else cast('d', hit(run.current.heroes.team[0].shield ? 7 : 4))
  }
  attack()
  next()
  attack('aegis')
  next()
  assert.equal(sas.cost(run.current.opening, {owner: 0, cost: 1}), 1)
  attack('aegis')
  next(['g', 'w', 'p', 'a', 'd'])
  weaken()
  cover()
  cast('p', hit(3))
  next(hand, {perBlock: 4})
  // B3 charges the card. Only the restored record takes its primary hit.
  cast('a')
  remove(run, 'batch1', 8)
  cast('u', hit(10))
  cast('d', hit(7))
  next(['g', 'w', 'v', 'a', 'd'])
  weaken()
  cover()
  valid('chronos')
  next(['v', 'p', 'a', 'g', 'd'])
  valid('chronos')
  cast('p', hit(3))
  cast('!0')
  next(hand, {perBlock: 4})
  attack('chronos')
  next()
  attack()
  next()
  cast('a', hit(8))
  return run.steps
}

export const meetingClear = setup => playRounds(setup, meeting, [
  'Avad', 'wga', 'Aga', 'Avd', 'Avap', 'wga', 'aud', 'wga', 'Avad', 'aud', 'apd'
].map(keys => [...keys]))

export const auditorClear = setup => playRounds(setup, auditor, [
  'Avad', 'wga', 'Avdp', 'Avad', 'wga', 'Avdp', 'aud', 'wga', 'Avwd', 'aud', 'apd', 'aud'
].map(keys => [...keys]))

export const clears = Object.freeze({
  hydra: hydraClear,
  keeper: keeperClear,
  inbox: inboxClear,
  dashboard: dashboardClear,
  query: queryClear,
  sas: sasClear,
  meeting: meetingClear,
  auditor: auditorClear,
  hallucination: s => lateFight(s,illusionRounds()),
  corporate: s => lateFight(s,finalRounds())
})
