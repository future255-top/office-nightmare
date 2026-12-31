// B6.1v · Paired, deterministic two-turn probes. No RNG, campaign writes,
// victory estimates or changes to the number of slots in the game.
import {byId} from '../b1-heroes.mjs'
import {cards} from '../b2-cards.mjs'
import {canUseUltimate, cardCost} from '../b3-abilities.mjs'
import {hydra as hydraProfile} from '../b4/hydra.mjs'
import {keeper as keeperProfile} from '../b4/keeper.mjs'
import * as hydra from '../b4/v21/hydra.mjs'
import * as keeper from '../b4/v21/keeper.mjs'
import * as inbox from '../b4/inbox.mjs'
import * as dashboard from '../b4/dashboard.mjs'
import * as query from '../b4/query.mjs'
import * as sas from '../b4/sas.mjs'
import * as meeting from '../b4/meeting.mjs'
import * as auditor from '../b4/auditor.mjs'
import * as hallucination from '../b4/hallucination.mjs'
import * as corporate from '../b4/corporate.mjs'
import {bossIds} from './fragments.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout} from './slots.mjs'
import {
  beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate, exchangeLoadoutCard,
  repeatLoadoutDraw, resolveLoadoutTurn, resolveLoadoutMeetingTurn, resolveLoadoutCorrectionTurn
} from './effects.mjs'

const models = {hydra: {...hydra, hydra: hydraProfile}, keeper: {...keeper, keeper: keeperProfile},
  inbox, dashboard, query, sas, meeting, auditor, hallucination, corporate}
const catalog = new Map(cards.map(c => [c.key, c]))
const profiles = {
  oracle: {
    hand: ['Oracle-2', 'r', 'a', 'Oracle-1', 'g'], top: ['d', 'v', 'u'], bottom: 'Oracle-0',
    priority: ['v', 'a', 'Oracle-1', 'd'], carry: 'g',
    next: {hand: ['a', 'Oracle-1', 'd', 'u', 'Oracle-0'], pile: ['r', 'v', 'Oracle-2', 'g']}
  },
  ember: {
    hand: ['g', 'a', 'r', 'd', 'p'], top: ['w', 'v', 'u'], bottom: 'h',
    priority: ['v', 'a', 'd', 'p'], carry: 'p',
    next: {hand: ['a', 'w', 'd', 'u', 'r'], pile: ['v', 'p', 'h', 'g']}
  }
}
const orders = ({top, bottom}) => top.flatMap(a => top.filter(b => b !== a).map(b =>
  [a, b, top.find(c => c !== a && c !== b), bottom]))
const shield = (target, amount) => ({type: 'shield', target, amount})
const hit = amount => ({type: 'hit', amount})

function prepare(bossId, returns, selected, battleId) {
  const owned = returns ? [...bossIds] : bossIds.slice(0, bossIds.indexOf(bossId))
  const plan = {ledger: {campaignId: 'audit', owned}, capacity: Math.max(1, selected.length)}
  const choice = {campaignId: 'audit', selected}
  if (returns) {
    plan.encounter = {campaignId: 'audit', bossId, mode: 'challenge', battleId}
    choice.battleId = battleId
  }
  const equipped = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
  if (equipped.reason !== (selected.length ? 'equipped' : 'already-equipped')) throw Error(equipped.reason)
  return {...plan, battleId, loadout: equipped.after}
}

function announce(id, model, opening, hand, owner) {
  if (id === 'inbox') return {...opening, openingHand: hand.map(id => ({id, owner: owner(id)}))}
  if (id === 'hallucination' && opening.turn === 1) {
    const puzzle = {...opening, layout: 0, openingHand: hand.map(key => ({key, owner: owner(key)}))}
    const marked = model.offer(puzzle).cards.flatMap((c, i) => c.clock === c.reflection ? [] : [i])
    return model.identify(puzzle, marked).after
  }
  return opening
}

// Use the announced strike, not future cards or an already resolved turn.
// Move only surplus protection, in team order on ties.
function transfer(plan, heroes) {
  const margins = heroes.team.map((h, i) => h.shield - plan.forces[i])
  const surplus = Math.max(...margins)
  const need = -Math.min(...margins)
  if (need <= 0 || surplus <= 0) return null
  return {from: heroes.team[margins.indexOf(surplus)].id, to: heroes.team[margins.indexOf(-need)].id,
    amount: Math.min(4, surplus, need)}
}

// Standard first two turns, fixed five-card deals. Only Validácia dát varies
// by tier. The second deal is a controlled B7 input, not a shuffle model.
function play(setup, id, tier, pile, ally) {
  const profile = profiles[ally]
  const team = ['aegis', 'chronos', ally]
  const owner = key => team.indexOf(catalog.get(key).heroId)
  const life = team.map(id => byId.get(id).maxHp)
  const model = models[id]
  const maxBoss = model[id].maxHp
  const initial = model.start?.(life) ?? {turn: 1, life, boss: maxBoss, before: maxBoss}
  const picked = key => setup.loadout.selected.includes(key)
  const attempt = {campaignId: setup.ledger.campaignId, battleId: setup.battleId}
  let b = beginLoadoutBattle(setup, team, {boss: maxBoss, maxBoss, ward: initial.ward ?? 0, hand: profile.hand, pile})
  b.opening = initial
  const used = new Set()
  let blocks = 0
  function commit(step) {
    if (!step) throw Error('Rejected audit choice')
    b = step
    for (const event of step.activations) {
      if (used.has(event.id)) throw Error('Repeated activation ' + event.id)
      used.add(event.id)
    }
  }
  commit(b)
  for (const turn of [1, 2]) {
    const request = {...attempt, turn, confirmed: true}
    const actions = []
    const effects = {}
    b.opening = announce(id, model, b.opening, b.heroes.hand, owner)
    function act(key) {
      const ultimate = key === '!0'
      const slot = ultimate ? 0 : owner(key)
      const state = b.heroes
      const value = ultimate ? 0 : catalog.get(key).tiers[key === 'v' ? tier : 'I'].value
      let damage = 0, parts = []
      if (key === 'Oracle-2' || key === 'g') parts = team.map(id => shield(id, value))
      if (key === 'Oracle-2') parts.push({type: 'draw', amount: 1})
      if (key === 'v') parts = [shield('aegis', value)]
      if (key === 'a') damage = value
      if (key === 'p') {
        damage = value
        effects.perBlock = 4
      }
      if (key === 'w') {
        b.opening = {...b.opening, weak: true}
        effects.weakPower = value
      }
      if (key === 'd') damage = value + (state.team[0].shield ? catalog.get(key).tiers.I.params.shieldBonus : 0)
      if (key === 'Oracle-1') damage = value + (state.round.triggered.includes('oracle') ? 3 : 0)
      if (id === 'meeting') {
        const eligible = state.hand.filter(k => cardCost(state, k) <= state.energy).map(owner)
        team.forEach((hero, i) => { if (canUseUltimate(state, hero)) eligible.push(i) })
        b.opening = model.speak(b.opening, slot, [...new Set(eligible)])
      }
      if (id === 'hallucination') {
        const quote = model.play({...b.opening, boss: state.boss, ward: state.ward},
          {owner: slot, key, cost: ultimate ? 2 : cardCost(state, key), amount: damage, ultimate})
        b.opening = quote.after
        damage -= quote.resisted
      }
      if (damage) parts.push(hit(damage))
      commit(ultimate ? resolveLoadoutUltimate(setup, b, 'aegis') : resolveLoadoutCard(setup, b, key, parts))
      actions.push({owner: slot, key})
    }

    if (turn === 1) {
      if (picked('inbox')) commit(exchangeLoadoutCard(setup, b, {...request, key: 'r'}).step)
      act(profile.hand[0])
      if (ally === 'oracle' && picked('hallucination')) {
        commit(repeatLoadoutDraw(setup, b, {...request, sequence: 1}).step)
      }
      for (const key of profile.priority) {
        if (b.heroes.hand.includes(key) && cardCost(b.heroes, key) <= b.heroes.energy) act(key)
      }
    } else {
      if (ally === 'ember') {
        act('a')
        act(b.heroes.hand.includes('p') ? 'p' : 'w')
      } else if (b.heroes.hand.includes('g')) act('g')
      else { act('a'); act('Oracle-1') }
      act('!0')
    }
    if (id === 'auditor') effects.actions = actions
    if (id === 'corporate' || id === 'keeper') effects.lastActor = actions.at(-1).owner
    const next = turn === 1 ? profile.next : {}
    // Attendance requires different speakers, so use the ordinary three-cast
    // line against Meeting. There is no third deal in this comparison.
    const carry = turn === 1 && picked('meeting') && b.heroes.hand.includes(profile.carry) &&
      !(id === 'meeting' && ally === 'oracle')
    let move
    if (picked('corporate') && !used.has('corporate')) {
      const h = b.heroes
      const input = {...b.opening, boss: h.boss, ward: h.ward, e: h.energy,
        life: h.team.map(x => x.hp), sh: h.team.map(x => x.shield)}
      move = transfer(model.intent(input, effects), h)
    }
    if (carry) request.key = profile.carry
    if (move) commit(resolveLoadoutCorrectionTurn(setup, b, model, b.opening, {...request, ...move}, effects, next).step)
    else if (carry) commit(resolveLoadoutMeetingTurn(setup, b, model, b.opening, request, effects, next).step)
    else commit(resolveLoadoutTurn(setup, b, model, b.opening, effects, next))
    if (b.result.outcome !== 'active' || b.heroes.team.some(h => !h.hp)) throw Error('Probe ended early')
    blocks += b.result.fullBlocks
  }
  return {loss: b.heroes.team.reduce((n, h) => n + h.max - h.hp, 0), damage: maxBoss - b.heroes.boss, blocks, used}
}

// Select a loadout for the entire set of six orders, never a different
// winner per hidden pile. Ties prefer fewer slots, then canonical order.
function compare(a, b, priority) {
  const lessLoss = a.loss - b.loss
  const moreDamage = b.damage - a.damage
  const score = priority === 'defense' ? lessLoss || moreDamage : moreDamage || lessLoss
  return score || a.selected.length - b.selected.length
}

export function measureSlots(returns) {
  if (typeof returns !== 'boolean') throw new RangeError('Choose progression or returns')
  const rows = []
  let probes = 0
  for (const id of returns ? bossIds : bossIds.slice(2)) {
    const plan = prepare(id, returns, [], 'enumerate')
    const sets = [[], ...fragmentLoadouts({...plan, capacity: 3})]
    for (const ally of Object.keys(profiles)) for (const tier of ['I', 'II']) {
      const piles = orders(profiles[ally])
      if (piles.length !== 6 || new Set(piles.map(p => p.join(','))).size !== 6) {
        throw Error('Expected six different orders')
      }
      const results = sets.map((selected, i) => {
        const totals = {selected, loss: 0, damage: 0, blocks: 0,
          activations: Object.fromEntries(selected.map(key => [key, 0]))}
        for (const [j, pile] of piles.entries()) {
          const setup = prepare(id, returns, selected, [returns, id, ally, tier, i, j].join('-'))
          const value = play(setup, id, tier, pile, ally)
          for (const key of ['loss', 'damage', 'blocks']) totals[key] += value[key]
          for (const key of value.used) totals.activations[key]++
          probes++
        }
        return totals
      })
      const best = priority => [0, 1, 2, 3].map(limit => results
        .filter(row => row.selected.length <= limit).sort((a, b) => compare(a, b, priority))[0])
      rows.push({id, tier, ally, results, defense: best('defense'), offense: best('offense')})
    }
  }
  return {orders: 6, probes, rows}
}

export function summarizeSlots({orders, rows}) {
  const usage = Object.fromEntries(bossIds.map(id => [id, {equipped: 0, triggered: 0}]))
  let probes = 0
  for (const {results} of rows) for (const result of results) {
    probes += orders
    for (const key of result.selected) {
      usage[key].equipped += orders
      usage[key].triggered += result.activations[key]
    }
  }
  const totals = priority => [0, 1, 2, 3].map(limit => {
    const sum = {loss: 0, damage: 0, blocks: 0, improved: 0, primary: 0}
    for (const row of rows) {
      const best = row[priority][limit]
      for (const key of ['loss', 'damage', 'blocks']) sum[key] += best[key]
      if (limit && compare(best, row[priority][limit - 1], priority) < 0) sum.improved++
      const metric = priority === 'defense' ? 'loss' : 'damage'
      if (limit && best[metric] !== row[priority][limit - 1][metric]) sum.primary++
    }
    return sum
  })
  const both = [0, 1, 2, 3].map(limit => rows.filter(row =>
    row.defense[limit].damage === row.offense[limit].damage).length)
  return {probes, groups: rows.length, samples: orders * rows.length, both, usage,
    defense: totals('defense'), offense: totals('offense')}
}

if (import.meta.main) {
  for (const returns of [false, true]) {
    const mode = returns ? 'Návraty' : 'Postup'
    console.log(mode, JSON.stringify(summarizeSlots(measureSlots(returns))))
  }
}
