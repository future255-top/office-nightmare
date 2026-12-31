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
import {validTeam} from './purchases.mjs'
import {planRevision} from './revision.mjs'

const starters = liveIds.slice(0, 3)
const uint = n => Number.isInteger(n) && n >= 0 && n <= 0xffffffff
const positive = n => Number.isSafeInteger(n) && n > 0
const fields = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
  Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj, k))

// A swap keeps the original draw key in K1.5. B5 stores the equipped card
// and its tier in that position, including after a kitchen upgrade.
const keysFor = team => team.flatMap(id => cardsForHero(id).filter(c => c.kind === 'base').map(c => c.key))
function slotsFor(economy, team) {
  const keys = keysFor(team)
  return deckFor(economy, team).map((card, i) => ({slot: keys[i], ...card}))
}

const liveParty = team => parties.findIndex(ids => ids.every((id, i) => liveIds[id] === team[i]))
function liveBoard(boss, team, hp, seed) {
  const index = liveParty(team)
  if (index < 0) return null
  return arena('B5', 1, {boss, team: index, prize: '', hp}).begin(seed)
}

function validDeal(s, deck, live, team, seed) {
  if (!uint(s.rng) || !Array.isArray(s.hand) || s.hand.length !== 5 ||
      !Array.isArray(s.pile) || s.pile.length !== 4 || !equal(s.discard, [])) return false
  const keys = [...s.hand, ...s.pile]
  if (new Set(keys).size !== 9 || !deck.every(c => keys.includes(c.slot))) return false
  if (!live) return true // B7 owns the deal and initial intent for model encounters.
  // v21 retains each draw key even after a swap. The prize changes the
  // active spell, not the first board. Check its full deal and first intent.
  return equal(s, liveBoard(s.b, team, s.life, seed))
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

// B5.3c · The campaign stays on its failed attempt during a visit.
// A sparse simulation may have skipped a boss. Only actual wins count.
const away = ['menu', 'challenges', 'challenge']
const routes = {
  menu: ['lost', 'challenges', 'challenge'],
  challenges: ['lost', 'challenge'],
  select: ['challenges'],
  resume: away
}
const defeated = state => state.economy.wins.map(w => w.boss).filter(b => b < state.entry.battle.boss)

// Catch accidental damage to the JSON checkpoint, including opaque boss
// fields supplied by the battle simulator. This is not authentication.
function checksum({phase, attempt, economy, entry, origin, visit, selected}) {
  const parts = [phase, attempt, economy, entry]
  if (origin) parts.push(origin) // Keep B5.3a and B5.3b checkpoints readable.
  if (visit) parts.push({visit, selected})
  return crc32(JSON.stringify(parts))
}

function valid(state) {
  const keys = ['phase', 'attempt', 'economy', 'entry', 'check']
  if (state?.origin) keys.push('origin')
  if (away.includes(state?.phase) || state?.visit !== undefined) {
    if (!positive(state?.visit) || state.phase === 'active') return false
    keys.push('visit')
  }
  if (state?.phase === 'challenge') keys.push('selected')
  if (!fields(state, keys) ||
      !['active', 'lost', ...away].includes(state.phase) || !positive(state.attempt) || !state.entry) return false
  try {
    const {battle, board} = state.entry
    if (state.check !== checksum(state) || !equal(state.entry, snapshot(state.economy, battle, board))) return false
    if (state.phase === 'challenges' && !defeated(state).length) return false
    if (state.phase === 'challenge' && !defeated(state).includes(state.selected)) return false
    if (!state.origin) return true
    const {economy, board: first} = state.origin
    return fields(state.origin, ['economy', 'board']) && state.attempt > 1 &&
      economy.entry.roster === state.economy.entry.roster &&
      !!snapshot(economy, {...battle, team: economy.entry.team}, first)
  } catch {
    return false
  }
}

function ticket(state) {
  const {campaignNo, boss, seed} = state.entry.battle
  // Bind the action to this precise team and reward, even on the same seed.
  const id = {campaignNo, boss, seed, attempt: state.attempt, check: state.check}
  if (state.visit) id.visit = state.visit
  return id
}

// Rebuild the view and current ticket from a JSON checkpoint alone.
// B6 gets only a campaign number and boss ID, never a writable ledger.
function pauseView(state) {
  const result = {phase: state.phase, ticket: ticket(state)}
  if (state.phase === 'challenges') result.bosses = defeated(state)
  if (state.phase === 'challenge') {
    result.challenge = {campaignNo: state.economy.campaignNo, boss: state.selected}
  }
  return result
}

export function readPause(state) {
  return valid(state) && state.phase !== 'active' ? pauseView(state) : null
}

function navigate(next, {type, boss}, skip) {
  if (!routes[type].includes(next.phase)) return skip('wrong-phase')
  if (type === 'challenges' && !defeated(next).length) return skip('no-challenges')
  if (type === 'select' && !defeated(next).includes(boss)) return skip('unavailable-boss')
  const visit = (next.visit ?? 0) + 1
  if (!positive(visit)) return skip('visit-limit')
  // Reopening the same screen must not reactivate an old selection,
  // resume, revision or retry. Only a genuine restart advances attempt.
  next.visit = visit
  delete next.selected
  if (type === 'select') {
    next.phase = 'challenge'
    next.selected = boss
  } else {
    next.phase = type === 'resume' ? 'lost' : type
  }
  next.check = checksum(next)
  return {state: next, result: pauseView(next), reason: type === 'resume' ? 'resumed' : next.phase}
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
  const keys = action?.type === 'select' ? ['type', 'ticket', 'boss'] : ['type', 'ticket']
  if (!fields(action, keys) || typeof action.type !== 'string' ||
      (action.type !== 'win' && report !== undefined)) return skip('invalid-action')
  const navigation = Object.hasOwn(routes, action.type)
  if (!navigation && !['loss', 'draw', 'win', 'retry'].includes(action.type)) return skip('invalid-action')
  if (!equal(action.ticket, ticket(next))) return skip('stale-attempt')
  if (navigation) return navigate(next, action, skip)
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
  delete next.visit
  next.attempt++
  return playable(next, action.type === 'draw' ? 'draw' : 'retried')
}

// B5.3b · v21 recomputes the target and signature from the new starting
// HP. For a model encounter keep the permutation of the nine B2 slots.
// Only the simulator can supply a new announcement for a changed trio.
function revisedBoard(state, paid, announce) {
  const {battle} = state.entry
  const {team, roster} = paid.entry
  if (equal(team, battle.team)) return state.entry.board
  // Always derive a different trio from the same first turn. Intermediate
  // announcements must not influence the next preview.
  const board = state.origin?.board ?? state.entry.board
  const original = state.origin?.economy.entry.team ?? battle.team
  if (equal(team, original)) return board
  const hp = team.map(id => paid.health[id].hp)
  if (roster === 'v21') return liveBoard(board.b, team, hp, battle.seed)

  const before = keysFor(original), after = keysFor(team)
  const remap = key => after[before.indexOf(key)]
  const next = {...board, life: hp, hand: board.hand.map(remap), pile: board.pile.map(remap)}
  if ('startLife' in board) next.startLife = hp.reduce((sum, n) => sum + n, 0)
  const intent = ['target', 'intent', 'signer', 'prev'].filter(k => Object.hasOwn(board, k))
  if (intent.length) {
    if (typeof announce !== 'function') return null
    const update = announce(structuredClone(next), [...team])
    if (!fields(update, intent)) return null
    for (const key of intent) next[key] = update[key]
  }
  return next
}

// Request options for a trio, preview a complete decision, or commit it.
// No outcome, board, roster, seed or payment comes from the request.
export function reviseAttempt(state, request, announce) {
  if (state?.phase === 'won' && fields(state, ['phase', 'economy'])) {
    return {state: structuredClone(state), result: null, reason: 'finished'}
  }
  if (!valid(state)) return invalid('invalid-state')
  const next = structuredClone(state)
  const keep = (reason, result = null) => ({state: next, result, reason})
  if (!request || !['options', 'preview', 'confirm'].includes(request.type)) return keep('invalid-request')
  const keys = ['type', 'ticket']
  if (Object.hasOwn(request, 'team')) keys.push('team')
  if (request.type !== 'options') {
    for (const k of ['order', 'kitchen']) if (Object.hasOwn(request, k)) keys.push(k)
  }
  if (!fields(request, keys)) return keep('invalid-request')
  if (!equal(request.ticket, ticket(next))) return keep('stale-attempt')
  if (next.phase !== 'lost') return keep('wrong-phase')
  if (!next.economy.entry) return keep('no-intermission')
  const {battle, board} = next.entry
  const team = Object.hasOwn(request, 'team') ? request.team : battle.team
  if (!validTeam(team) || (next.economy.entry.roster === 'v21' && liveParty(team) < 0)) {
    return keep('unavailable-team')
  }

  const origin = next.origin ?? {economy: next.economy, board}
  const plan = planRevision(origin.economy, next.economy, team, request)
  if (!plan.result || request.type === 'options') return keep(plan.reason, plan.result)
  let first
  try {
    first = revisedBoard(next, plan.state, announce)
  } catch {
    return keep('invalid-announcement')
  }
  if (!first) return keep('invalid-announcement')
  const ready = beginAttempt(plan.state, {...battle, team}, first)
  if (!ready.state) return keep(ready.reason)
  if (request.type === 'preview') return keep('preview', {...ready.state.entry, plan: plan.result})
  if (!positive(next.attempt + 1)) return keep('attempt-limit')
  const active = ready.state
  active.origin = origin
  active.attempt = next.attempt + 1
  const confirmed = playable(active, 'revised')
  confirmed.result.plan = plan.result
  return confirmed
}
