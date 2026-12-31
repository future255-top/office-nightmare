// B8.1a · No simulator state or shuffle here. Tie order is hand, living
// ally slot, then ultimate slot. Aim 0 is ignored for untargeted actions.
import {cards} from '../b2-cards.mjs'
import {cardCost, canUseUltimate} from '../b3-abilities.mjs'

const byKey = new Map(cards.map(c => [c.key, c]))

export function* legalMoves(view) {
  const {team, hand, energy} = view
  for (const key of hand) {
    const card = byKey.get(key)
    if (!card) throw Error('Unknown hand key ' + key)
    if (!team.some(h => h.id === card.heroId && h.hp > 0) || cardCost(view, key) > energy) continue
    if (card.target === 'ally') {
      for (const [slot, hero] of team.entries()) if (hero.hp > 0) yield [key, slot]
    } else {
      yield [key, 0]
    }
  }
  for (const [slot, hero] of team.entries()) {
    if (canUseUltimate(view, hero.id)) yield ['!' + slot, 0]
  }
}

export const beginner = Object.freeze({
  id: 'beginner', version: 'B8.1a/1',
  choose(view) {
    return legalMoves(view).next().value ?? ['end', 0]
  }
})

export const attacker = Object.freeze({
  id: 'attacker', version: 'B8.1a/1',
  choose(view, immediateLoss) {
    let best = null, loss = -Infinity
    for (const move of legalMoves(view)) {
      const current = immediateLoss(move)
      // Strict improvement preserves the beginner's tie order even at zero.
      if (current > loss) {
        best = move
        loss = current
      }
    }
    return best ?? ['end', 0]
  }
})

// B8.1b · Compare the visible warning with existing shields. This is a
// priority for choosing one action, not a resolution of the enemy turn.
const exposed = (side, i) => Math.max(0, side.intent.forces[i] - side.team[i].shield)

function priority(view, after, defend) {
  let saved = 0, protection = 0, low = 0
  for (const [i, hero] of view.team.entries()) {
    if (!hero.hp) continue
    const before = exposed(view, i), remaining = exposed(after, i)
    const hp = after.team[i].hp
    if (before >= hero.hp && remaining < hp) saved++
    const benefit = before - remaining + hp - hero.hp
    protection += benefit
    if (4 * hero.hp <= hero.max) low += benefit
  }
  const hit = view.boss - after.boss
  // Average values ordinary protection at half of direct damage and
  // protection at <= 25% HP at full weight. Integers keep ties exact.
  return defend ? [saved, protection, low, hit] : [saved, 2 * hit + protection + low, low, hit]
}

function better(rank, best) {
  if (!best) return true
  const i = rank.findIndex((value, index) => value !== best[index])
  return i !== -1 && rank[i] > best[i]
}

function chooseProtection(view, impact, defend) {
  let best, chosen = ['end', 0]
  for (const move of legalMoves(view)) {
    const after = impact(move)
    if (after.boss === 0) return move
    const rank = priority(view, after, defend)
    if (better(rank, best)) {
      best = rank
      chosen = move
    }
  }
  return chosen
}

export const defender = Object.freeze({
  id: 'defender', version: 'B8.1b/1',
  choose: (view, unused, impact) => chooseProtection(view, impact, true)
})

export const average = Object.freeze({
  id: 'average', version: 'B8.1b/1',
  choose: (view, unused, impact) => chooseProtection(view, impact, false)
})
