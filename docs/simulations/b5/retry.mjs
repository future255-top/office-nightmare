// B5.3a · A simulation hands us its first turn, never a player save.
// Keep the complete board, including the boss intent, apart from the mutable
// copy used for combat. Only a victory can replace the campaign ledger.
import {isDeepStrictEqual as equal} from 'node:util'
import {crc32} from 'node:zlib'
import {parties} from '../k15-rules.mjs'
import {arena} from '../k211-loan.mjs'
import {ids as liveIds} from '../k27-rewards.mjs'
import {cardsForHero} from '../b2-cards.mjs'
import {applyBattle, deckFor} from './rewards.mjs'
import {combatVitals} from './recovery.mjs'

const starters = liveIds.slice(0, 3)
const uint = n => Number.isInteger(n) && n >= 0 && n <= 0xffffffff
const positive = n => Number.isSafeInteger(n) && n > 0
const fields = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj, k))

// A swap keeps the original draw key in K1.5. B5 stores the equipped card
// and its tier in that position, including after a kitchen upgrade.
function slotsFor(economy, team) {
  const keys = team.flatMap(id => cardsForHero(id).filter(c => c.kind === 'base').map(c => c.key))
  return deckFor(economy, team).map((card, i) => ({slot: keys[i], ...card}))
}

function validDeal(s, deck, live, team, seed) {
  if (!uint(s.rng) || !Array.isArray(s.hand) || s.hand.length !== 5 ||
      !Array.isArray(s.pile) || s.pile.length !== 4 || !equal(s.discard, [])) return false
  const keys = [...s.hand, ...s.pile]
  if (new Set(keys).size !== 9 || !deck.every(c => keys.includes(c.slot))) return false
  if (!live) return true // B7 owns the deal and initial intent for model encounters.
  // v21 retains each draw key even after a swap. The prize changes the
  // active spell, not the first board. Check its full deal and first intent.
  const index = parties.findIndex(ids => ids.every((id, i) => liveIds[id] === team[i]))
  if (index < 0) return false
  const ref = arena('B5', 1, {boss: s.b, team: index, prize: '', hp: s.life})
  return equal(s, ref.begin(seed))
}

// Check the campaign and deal. The saved first turn remains the
// source for a retry, even if the last action exhausted the hand or pile.
function snapshot(economy, battle, board) {
  if (!economy?.health || !fields(battle, ['campaignNo', 'boss', 'seed', 'team'])) return null
  const {campaignNo, boss, seed, team} = battle
  if (campaignNo !== economy.campaignNo || !uint(seed) || !seed ||
      !positive(boss) || boss > 10 || !Array.isArray(economy.wins)) return null
  const first = boss === 1
  const live = first || economy.entry?.roster === 'v21'
  if (first) {
    if (economy.wins.length || economy.entry || !equal(team, starters)) return null
  } else {
    if (!economy.entry || economy.entry.boss + 1 !== boss || !equal(team, economy.entry.team) ||
        economy.wins.some(w => w?.boss === boss) || (live && seed !== economy.wins.at(-1)?.seed)) return null
  }
  // deckFor validates the campaign, claims, purchases, kitchen and transfer.
  const deck = slotsFor(economy, team)
  const {hp, maxHp} = combatVitals(economy.health)
  if (first && team.some(id => hp[id] !== maxHp[id])) return null
  if (!board || board.b !== boss - 1 || board.turn !== 1 || board.e !== 4 || board.charge !== 0 ||
      !positive(board.boss) || !equal(board.life, team.map(id => hp[id])) ||
      !validDeal(board, deck, live, team, seed)) return null
  return {battle, board, deck, max: team.map(id => maxHp[id]), points: economy.points}
}

// Catch accidental damage to the JSON checkpoint, including opaque boss
// fields supplied by the battle simulator. This is not authentication.
function checksum({phase, attempt, economy, entry}) {
  return crc32(JSON.stringify([phase, attempt, economy, entry]))
}

function valid(state) {
  if (!fields(state, ['phase', 'attempt', 'economy', 'entry', 'check']) ||
      !['active', 'lost'].includes(state.phase) || !positive(state.attempt) || !state.entry) return false
  try {
    const {battle, board} = state.entry
    return state.check === checksum(state) && equal(state.entry, snapshot(state.economy, battle, board))
  } catch {
    return false
  }
}

function ticket(state) {
  const {campaignNo, boss, seed} = state.entry.battle
  // Bind the action to this precise team and reward, even on the same seed.
  return {campaignNo, boss, seed, attempt: state.attempt, check: state.check}
}

function playable(state, reason) {
  state.check = checksum(state)
  const result = structuredClone(state.entry)
  result.ticket = ticket(state)
  return {state, result, reason}
}

const invalid = reason => ({state: null, result: null, reason})

export function beginAttempt(economy, battle, board) {
  try {
    const entry = snapshot(economy, battle, board)
    if (!entry) return invalid('invalid-entry')
    const state = {phase: 'active', attempt: 1, economy, entry}
    const saved = JSON.parse(JSON.stringify(state))
    if (equal(saved, state)) return playable(saved, 'started')
  } catch {
    // Invalid ledger, malformed input or a non-serializable first turn.
    return invalid('invalid-entry')
  }
  return invalid('invalid-entry')
}

// Only the simulator supplies outcomes. Never accept a replacement board,
// fresh HP, a card purchase or a new team through the retry action.
export function stepAttempt(state, action, report) {
  if (state?.phase === 'won' && fields(state, ['phase', 'economy'])) {
    return {state: structuredClone(state), result: null, reason: 'finished'}
  }
  if (!valid(state)) return invalid('invalid-state')
  const next = structuredClone(state)
  const skip = reason => ({state: next, result: null, reason})
  if (!fields(action, ['type', 'ticket']) || !['loss', 'draw', 'win', 'retry'].includes(action.type) ||
      (action.type !== 'win' && report !== undefined)) return skip('invalid-action')
  if (!equal(action.ticket, ticket(next))) return skip('stale-attempt')
  const required = action.type === 'retry' ? 'lost' : 'active'
  if (next.phase !== required) return skip('wrong-phase')

  if (action.type === 'loss') {
    next.phase = 'lost'
    next.check = checksum(next)
    return {state: next, result: {ticket: ticket(next)}, reason: 'loss'}
  }
  if (action.type === 'win') {
    const {campaignNo, boss, seed, team} = next.entry.battle
    const event = {type: 'confirm', outcome: 'win', campaignNo, boss, seed, participants: team}
    const step = applyBattle(next.economy, event, report)
    if (!step.result) return skip(step.reason)
    return {state: {phase: 'won', economy: step.state}, result: step.result, reason: step.reason}
  }
  // A draw restarts immediately as in v21. A loss waits for an explicit retry.
  if (!positive(next.attempt + 1)) return skip('attempt-limit')
  next.phase = 'active'
  next.attempt++
  return playable(next, action.type === 'draw' ? 'draw' : 'retried')
}
