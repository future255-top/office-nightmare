import {corporateChallenges,evaluateCorporate} from './corporate-challenges.mjs'
// B6.2 · Pure campaign transitions. B7 supplies the ordered, committed B6
// steps. Persist ledger and challenges together before accepting a new event.
import {awardFragment, fragmentSlot} from './fragments.mjs'
import {checkReturn} from './slots.mjs'
import {checkParty, points} from '../b4/turn.mjs'
import {hydraChallenges, evaluateHydra} from './hydra-challenges.mjs'
import {keeperChallenges, evaluateKeeper} from './keeper-challenges.mjs'
import {inboxChallenges, evaluateInbox} from './inbox-challenges.mjs'
import {dashboardChallenges, evaluateDashboard} from './dashboard-challenges.mjs'
import {queryChallenges, evaluateQuery} from './query-challenges.mjs'
import {sasChallenges, evaluateSas} from './sas-challenges.mjs'
import {meetingChallenges, evaluateMeeting} from './meeting-challenges.mjs'
import {auditorChallenges, evaluateAuditor} from './auditor-challenges.mjs'

import {hallucinationChallenges, evaluateHallucination} from './hallucination-challenges.mjs'

const rules = new Map([
  ['hydra', {goals: hydraChallenges, evaluate: evaluateHydra}],
  ['keeper', {goals: keeperChallenges, evaluate: evaluateKeeper}],
  ['inbox', {goals: inboxChallenges, evaluate: evaluateInbox}],
  ['dashboard', {goals: dashboardChallenges, evaluate: evaluateDashboard}],
  ['query', {goals: queryChallenges, evaluate: evaluateQuery}],
  ['sas', {goals: sasChallenges, evaluate: evaluateSas}],
  ['meeting', {goals: meetingChallenges, evaluate: evaluateMeeting}],
  ['auditor', {goals: auditorChallenges, evaluate: evaluateAuditor}],
  ['hallucination', {goals: hallucinationChallenges, evaluate: evaluateHallucination}],
  ['corporate', {goals: corporateChallenges, evaluate: evaluateCorporate}]
])
const owners = new Map([...rules].flatMap(([boss, rule]) => rule.goals.map(g => [g.id, boss])))
const validId = id => typeof id === 'string' && id.length > 0 && id.trim() === id

export function createChallenges(ledger) {
  fragmentSlot(ledger)
  return {campaignId: ledger.campaignId, completed: [], claimed: []}
}

export function restoreChallenges(ledger, saved) {
  fragmentSlot(ledger)
  const {campaignId, completed, claimed} = saved ?? {}
  if (campaignId !== ledger.campaignId || Array.isArray(saved) || Object.keys(saved).length !== 3 ||
      !['campaignId', 'completed', 'claimed'].every(k => Object.hasOwn(saved, k))) {
    throw new RangeError('Wrong challenge save')
  }
  for (const list of [completed, claimed]) {
    if (!Array.isArray(list) || list.length > owners.size || new Set(list).size !== list.length) {
      throw new RangeError('Invalid challenge list')
    }
    for (const id of list) {
      if (!ledger.owned.includes(owners.get(id)) || !completed.includes(id)) {
        throw new RangeError('Unowned fragment or unearned challenge')
      }
    }
  }
  return {campaignId, completed: [...completed], claimed: [...claimed]}
}

// A step is one boss response, or the final hero action if it killed the boss.
// B3 advances only active turns. Healing after impact can change living HP.
function inspect(setup, steps) {
  const {ledger, battleId, encounter} = setup
  if (!validId(battleId) || !Array.isArray(steps) || steps.length === 0) {
    throw new RangeError('Expected a battle and its steps')
  }
  let outcome = 'active'
  let party, previous
  for (const [i, step] of steps.entries()) {
    const {heroes, state, result} = step ?? {}
    if (outcome !== 'active' || state?.campaignId !== ledger.campaignId ||
        state.battleId !== battleId || state.bossId !== (encounter?.bossId ?? null) ||
        !Array.isArray(heroes?.team) || heroes.team.length !== 3 || !points(heroes.boss)) {
      throw new RangeError('Mismatched battle or step')
    }
    party ??= heroes.team.map(h => h?.id)
    if (new Set(party).size !== 3 || !party.every(validId) ||
        heroes.team.some((h, j) => h?.id !== party[j] || !points(h.hp) || !points(h.max) || !h.max ||
          h.hp > h.max || (previous?.[j].hp === 0 && h.hp > 0))) {
      throw new RangeError('Invalid party')
    }
    previous = heroes.team
    const alive = heroes.team.some(h => h.hp > 0)
    outcome = heroes.boss ? (alive ? 'active' : 'loss') : (alive ? 'win' : 'draw')
    const turn = i + 1 + Number(outcome === 'active')
    if (state.turn !== turn || heroes.turn !== turn) throw new RangeError('Out-of-order turn')
    if (result === undefined) {
      if (outcome !== 'win') throw new RangeError('Missing boss response')
      continue
    }
    const after = result?.after
    checkParty(after?.life)
    if (result.outcome !== outcome || after.turn !== turn || after.boss !== heroes.boss ||
        after.life.some((hp, j) => hp > heroes.team[j].hp ||
          ((outcome !== 'active' || !hp) && hp !== heroes.team[j].hp))) {
      throw new RangeError('Conflicting battle result')
    }
  }
  return outcome
}

export function settleChallenges(setup, saved, steps, confirmed) {
  const {ledger, battleId, encounter} = setup
  const challenges = restoreChallenges(ledger, saved)
  const bossId = encounter?.bossId ?? setup.bossId
  const rule = rules.get(bossId)
  if (!rule || typeof confirmed !== 'boolean') throw new RangeError('Invalid challenge settlement')
  if (encounter !== undefined) {
    checkReturn(ledger, encounter)
    if (encounter.battleId !== battleId || (setup.bossId !== undefined && setup.bossId !== bossId)) {
      throw new RangeError('Wrong return')
    }
  }
  const outcome = inspect(setup, steps)
  const goals = rule.evaluate(steps)
  const event = {campaignId: ledger.campaignId, bossId, outcome, confirmed}
  const award = awardFragment(ledger, event)
  const settled = {ledger: award.after, challenges, fragment: award.granted, completed: [], outcome}
  if (!confirmed || outcome !== 'win' || (!encounter && !award.granted)) {
    return {...settled, reason: award.reason}
  }
  const completed = goals.filter(id => !challenges.completed.includes(id))
  challenges.completed.push(...completed)
  return {...settled, completed, reason: encounter ? 'return' : 'first-win'}
}

export function claimChallenge(ledger, saved, request) {
  const after = restoreChallenges(ledger, saved)
  const {campaignId, id, confirmed} = request ?? {}
  if (!validId(campaignId) || !owners.has(id) || typeof confirmed !== 'boolean') {
    throw new RangeError('Invalid challenge claim')
  }
  const skip = reason => ({after, granted: null, reason})
  if (campaignId !== after.campaignId) return skip('foreign-campaign')
  if (!confirmed) return skip('preview')
  if (!after.completed.includes(id)) return skip('incomplete')
  if (after.claimed.includes(id)) return skip('already-claimed')
  after.claimed.push(id)
  return {after, granted: id, reason: 'claimed'}
}

// Freeze the applicable rewards at preparation. They cannot change mid-fight.
export function hydraRewards(setup) {
  if (setup.challenges === undefined) return []
  const {claimed} = restoreChallenges(setup.ledger, setup.challenges)
  return hydraChallenges.map(g => g.id).filter(id => claimed.includes(id))
}

// Each claimed challenge unlocks one alternative date for the same point.
// The simulator supplies the choice before battle, never on a card or turn.
export function keeperTurns(ledger, saved) {
  const {claimed} = restoreChallenges(ledger, saved)
  if (!ledger.owned.includes('keeper')) return []
  const turns = keeperChallenges.filter(goal => claimed.includes(goal.id)).map(goal => goal.turn)
  return [1, ...turns.sort((a, b) => a - b)]
}

// Keep a canonical snapshot of earned options for equipped fragments only.
export function claimedOptions(setup, selected) {
  if (setup.challenges === undefined) return []
  const {claimed} = restoreChallenges(setup.ledger, setup.challenges)
  return [...owners].filter(([id, boss]) => boss !== 'hydra' && boss !== 'keeper' &&
    selected.includes(boss) && claimed.includes(id)).map(([id]) => id)
}

// Read-only public catalog. Each underlying goal and array is frozen.
export const challengeCatalog = Object.freeze(Object.fromEntries(
  [...rules].map(([boss, rule]) => [boss, rule.goals])))
