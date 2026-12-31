// B8.1c · Each node contains only visible information for this turn.
// Extending a line can play one card or ultimate. Never ask for a new hand.
import {hydra} from '../b4/hydra.mjs'
import {legalMoves} from './strategies.mjs'

// A bounded estimate of the value of effects already in place. These are
// preference weights, not damage, a new combat transition or a predicted draw.
export function outlook(view) {
  const wardRisk = view.intent.fortify && view.before - view.boss < hydra.interrupt
  const next = (view.fire[1] ?? 0) - 2 * view.loan - (wardRisk ? hydra.ward : 0)
  const later = (view.fire[2] ?? 0) + (view.usedBy ? 0 : view.charge)
  return {next, later}
}

function evaluate(view, forecast) {
  let danger = 0, exposed = 0, full = 0
  for (const [i, hero] of view.team.entries()) {
    if (!hero.hp) continue
    const force = view.intent.forces[i]
    const open = Math.max(0, force - hero.shield)
    if (open >= hero.hp) danger++
    if (force && !open) full++
    exposed += open
  }
  // Prefer reducing Hydra HP, covering the announced attack and setting
  // up fire or a counter. Only B7 will resolve the actual enemy response.
  const setup = (view.fire[0] ?? 0) + view.perBlock * full
  let value = 2 * (setup - view.boss) - view.ward - exposed
  if (forecast) {
    const {next, later} = outlook(view)
    value += 2 * next + later
  }
  return {danger, value}
}

// Enumerate in hand, target and ultimate order. Every play consumes a
// card or the single ultimate, even if it supplies energy. A missing legal
// action is the only non-terminal leaf. No speculative end is executed.
function search(root, forecast) {
  let best, previews = 0, lines = 0
  const path = []
  function visit(node) {
    const {view} = node
    if (view.boss === 0) {
      lines++
      if (!best?.win || path.length < best.moves.length) best = {win: true, moves: [...path]}
      return
    }
    if (best?.win && path.length + 1 >= best.moves.length) return
    let extended = false
    for (const move of legalMoves(view)) {
      extended = true
      previews++
      path.push(move)
      visit(node.advance(move))
      path.pop()
    }
    if (extended || best?.win) return
    lines++
    const {danger, value} = evaluate(view, forecast)
    if (!best || danger < best.danger || (danger === best.danger && value > best.value)) {
      best = {danger, value, moves: [...path, ['end',0]]}
    }
  }
  visit(root)
  return {moves: best.moves, previews, lines}
}

export const experienced = Object.freeze({
  id: 'experienced', version: 'B8.1c/1', plan: root => search(root, false)
})

export const expert = Object.freeze({
  id: 'expert', version: 'B8.1c/1', plan: root => search(root, true)
})
