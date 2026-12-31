// Test helpers only. Ordered B6 steps are produced by real B3/B4 transitions.
import assert from 'node:assert/strict'
import {cards} from '../b2-cards.mjs'
import {canUseUltimate, cardCost} from '../b3-abilities.mjs'
import {bossIds} from './fragments.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {createChallenges, settleChallenges, claimChallenge} from './challenges.mjs'
import {beginLoadoutBattle, resolveLoadoutTurn, restoreLoadoutBattle,
  resolveLoadoutCard, resolveLoadoutUltimate} from './effects.mjs'

export const party = ['aegis', 'chronos', 'ember']
export const json = x => JSON.parse(JSON.stringify(x))
export const hit = amount => ({type: 'hit', amount})
export const shield = (target, amount) => ({type: 'shield', target, amount})
export const life = b => b.heroes.team.map(h => h.hp)
export const ledgerFor = (bossId, include = false) => ({
  campaignId: 'A', owned: bossIds.slice(0, bossIds.indexOf(bossId) + Number(include))
})
export function prepare(bossId, ledger = ledgerFor(bossId), challenges = createChallenges(ledger), selected = []) {
  const {campaignId} = ledger
  const returning = ledger.owned.includes(bossId)
  const battleId = bossId + (returning ? '-return' : '-first')
  const plan = {ledger, challenges, battleId, bossId, capacity: Math.max(1, selected.length)}
  const choice = {campaignId, selected}
  if (returning) {
    plan.encounter = {campaignId, battleId, bossId, mode: 'challenge'}
    choice.battleId = battleId
  }
  const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  assert.equal(ready.reason, selected.length ? 'equipped' : 'already-equipped')
  return {...plan, loadout: ready.after}
}
export const settle = (setup, steps, confirmed = true, saved = setup.challenges) =>
  settleChallenges(setup, saved, steps, confirmed)
export const claim = (ledger, saved, id, patch) =>
  claimChallenge(ledger, saved, {campaignId: 'A', id, confirmed: true, ...patch})
export function earned(bossId, goals, selected = [bossId], against = bossId) {
  const ledger = ledgerFor(bossId, true)
  let saved = {campaignId: 'A', completed: [...goals], claimed: []}
  for (const id of goals) saved = claim(ledger, saved, id).after
  return prepare(against, ledger, saved, selected)
}

// Input to B3 is the ordered primary effect. The passive, cost, charge,
// attack, block, reflection and transition are all handled by the simulator.
export function battle(setup, model, options = {}) {
  const boss = model[setup.bossId].maxHp
  let b = beginLoadoutBattle(setup, party, {boss, maxBoss: boss, ...options})
  b.opening = model.start?.(life(b)) ?? {turn: 1, before: boss, boss, life: life(b)}
  b.heroes.ward = b.opening.ward ?? 0
  const steps = []
  function cast(key, ...parts) {
    b = key === '!0' ? resolveLoadoutUltimate(setup, b, 'aegis') : resolveLoadoutCard(setup, b, key, parts)
    if (!b.heroes.boss) steps.push(b)
  }
  function impact(effects = {}, next = {}) {
    const step = resolveLoadoutTurn(setup, b, model, b.opening, effects, next)
    steps.push(step)
    b = restoreLoadoutBattle(setup, json(step))
    return step
  }
  return {get current() { return b }, cast, impact, steps}
}

export function checkCampaign(story, clear, ids, partial) {
  const steps = clear(story)
  const before = json([story, steps])
  const won = settle(story, steps)
  assert.deepEqual(won.completed, ids)
  assert.equal(won.fragment, story.bossId)
  assert.deepEqual(won.challenges.claimed, [])
  assert.deepEqual(settle(story, json(steps)), won)
  assert.deepEqual(json([story, steps]), before)
  for (const pending of [settle(story, steps, false), settle(story, steps.slice(0, -1))]) {
    assert.equal(pending.fragment, null)
    assert.deepEqual(pending.challenges, story.challenges)
  }
  const duplicate = settle({...story, ledger: won.ledger}, steps, true, won.challenges)
  assert.deepEqual(duplicate.completed, [])
  assert.equal(duplicate.fragment, null)
  for (const id of ids) {
    const paid = claim(won.ledger, won.challenges, id)
    assert.equal(paid.granted, id)
    assert.equal(claim(won.ledger, json(paid.after), id).reason, 'already-claimed')
    assert.equal(claim(won.ledger, won.challenges, id, {confirmed: false}).reason, 'preview')
    assert.equal(claim(won.ledger, won.challenges, id, {campaignId: 'B'}).reason, 'foreign-campaign')
  }
  const first = settle(story, partial)
  assert.equal(first.fragment, story.bossId)
  assert.ok(first.completed.length > 0 && first.completed.length < ids.length)
  const paid = claim(first.ledger, first.challenges, first.completed[0])
  const revisit = prepare(story.bossId, first.ledger, paid.after)
  const replay = clear(revisit)
  const result = settle(revisit, replay)
  assert.deepEqual(result.completed, ids.filter(id => !first.completed.includes(id)))
  assert.deepEqual(result.challenges.claimed, paid.after.claimed)
  assert.equal(result.fragment, null)
  assert.deepEqual(result.ledger, first.ledger)
  assert.deepEqual(settle(revisit, replay, true, json(result.challenges)).completed, [])
  assert.throws(() => settle(revisit, steps), RangeError)
  assert.throws(() => settle({...revisit, battleId: 'old'}, replay), RangeError)
  assert.throws(() => settle(story, steps.slice(1)), RangeError)
}

// Reproducible five-card opening deals for Meeting and Auditor. B7 normally
// supplies the affordable speakers or the ordered record of committed casts.
const library = new Map(cards.map(c => [c.key, c]))
const owner = key => key === '!0' ? 0 : party.indexOf(library.get(key).heroId)
export function playRounds(setup, model, rounds) {
  function deal(keys) {
    const pool = [...new Set([...keys.filter(k => k !== '!0'), ...'avdgup'])]
    return {hand: pool.slice(0, 5), pile: pool.slice(5)}
  }
  const run = battle(setup, model, deal(rounds[0]))
  for (const [i, keys] of rounds.entries()) {
    const actions = []
    const effects = {}
    for (const key of keys) {
      const {heroes, opening} = run.current
      const slot = owner(key)
      if (model.meeting) {
        const ready = heroes.hand.filter(k => cardCost(heroes, k) <= heroes.energy).map(owner)
        party.forEach((id, j) => { if (canUseUltimate(heroes, id)) ready.push(j) })
        run.current.opening = model.speak(opening, slot, [...new Set(ready)])
      }
      const tier = library.get(key)?.tiers.I
      const n = tier?.value
      if (key === 'g') run.cast(key, ...party.map(id => shield(id, n)))
      else if (key === 'A' || key === 'v') {
        run.cast(key, shield('aegis', n))
        if (key === 'A') effects.redirect = 0
      } else if (key === 'w') {
        run.cast(key)
        run.current.opening.weak = true
        effects.weakPower = n
      } else if (key === '!0') run.cast(key)
      else {
        assert.ok(['a', 'd', 'u', 'p'].includes(key))
        if (key === 'p') effects.perBlock = 4
        const bonus = key === 'd' && heroes.team[0].shield ? tier.params.shieldBonus : 0
        run.cast(key, hit(n + bonus))
      }
      actions.push({key, owner: slot})
      if (!run.current.heroes.boss) return run.steps
    }
    if (model.auditor) effects.actions = actions
    const step = run.impact(effects, deal(rounds[i + 1] ?? []))
    if (!step.opening) break
  }
  return run.steps
}
