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
