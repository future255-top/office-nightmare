// B5.1a · One campaign, one independent rule. The caller supplies battle
// outcomes and the combat slots, before the next rescue or team selection.
import {trios} from '../b3-parties.mjs'
import {kitchenAfter} from '../k29-injury.mjs'

const validCampaign = n => Number.isSafeInteger(n) && n > 0
const validMode = mode => mode === 'choice' || mode === 'points'

export function createRewards(campaignNo, mode) {
  if (!validCampaign(campaignNo) || !validMode(mode)) throw new TypeError('Invalid campaign or reward mode')
  return {campaignNo, mode, points: 0, wins: []}
}

// These are deltas. Only points carry over. A past offer in the history
// documents its origin and never increases the next choice.
function firstWin(mode, boss) {
  const kind = boss === 10 ? 'finale' : kitchenAfter(boss) ? 'kitchen' : 'ordinary'
  const basis = mode === 'points' ? 'proposal' : boss <= 2 ? 'v21' : 'assumption'
  const offers = kind === 'ordinary' && mode === 'choice' ? 1 : 0
  const points = kind === 'ordinary' && mode === 'points' ? 2 : 0
  return {kind, basis, offers, points}
}

const sourceFields = ['campaignNo', 'boss', 'seed', 'participants']
const eventFields = [...sourceFields, 'type', 'outcome']
const winFields = [...sourceFields, 'kind', 'basis', 'offers', 'points']

function hasFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key))
}

function validSource({campaignNo, boss, seed, participants}) {
  return validCampaign(campaignNo) && Number.isInteger(boss) && boss >= 1 && boss <= 10 &&
    Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff &&
    Array.isArray(participants) && participants.length === 3 &&
    trios.some(ids => ids.every(id => participants.includes(id)))
}

// Validate JSON restores before accepting another result. Never fall back
// to an empty history when a campaign or its unspent total is inconsistent.
function validState(state) {
  if (!hasFields(state, ['campaignNo', 'mode', 'points', 'wins'])) return false
  const {campaignNo, mode, wins} = state
  if (!validCampaign(campaignNo) || !validMode(mode) || !Array.isArray(wins) || wins.length > 10) return false
  const seen = new Set()
  let total = 0
  for (const win of wins) {
    if (!hasFields(win, winFields) || !validSource(win) ||
        win.campaignNo !== campaignNo || seen.has(win.boss)) return false
    const expected = firstWin(mode, win.boss)
    if (Object.keys(expected).some(key => win[key] !== expected[key])) return false
    seen.add(win.boss)
    total += expected.points
  }
  return state.points === total
}

export function applyBattle(state, event) {
  if (!validState(state)) return {state: null, result: null, reason: 'invalid-state'}
  const next = structuredClone(state)
  const skip = reason => ({state: next, result: null, reason})

  if (!hasFields(event, eventFields) || !validSource(event) ||
      !['preview', 'confirm'].includes(event.type) ||
      !['active', 'loss', 'draw', 'win'].includes(event.outcome)) return skip('invalid-event')
  if (event.campaignNo !== next.campaignNo) return skip('campaign-mismatch')
  if (event.type === 'preview') return skip('preview')
  if (event.outcome !== 'win') return skip(event.outcome)

  // A different deal or line-up must not create another first victory.
  const {campaignNo, boss, seed, participants} = event
  if (next.wins.some(win => win.boss === boss)) return skip('repeat-win')
  const result = firstWin(next.mode, boss)
  next.wins.push({campaignNo, boss, seed, participants: [...participants], ...result})
  next.points += result.points
  return {state: next, result, reason: 'first-win'}
}
