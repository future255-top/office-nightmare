// Test helpers only. Ordered B6 steps are produced by real B3/B4 transitions.
import assert from 'node:assert/strict'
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
