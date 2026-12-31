// B6.2 · Common checks on committed B4 responses. Never deal damage again.
import {checkParty, points, slots} from '../b4/turn.mjs'

export function requireEvidence(ok) {
  if (!ok) throw new RangeError('Inconsistent challenge evidence')
}

export function* responses(steps, model) {
  let before = model.maxHp
  for (const [index, {heroes, result}] of steps.entries()) {
    requireEvidence(heroes.maxBoss === model.maxHp && heroes.boss <= before)
    if (result === undefined) break // final hero kill, already checked by settleChallenges
    const {strike, tick, blocked, loss, fullBlocks, after} = result
    checkParty(blocked)
    checkParty(loss)
    requireEvidence(points(tick) && tick <= before)
    if (strike === null) {
      requireEvidence(!heroes.boss && tick > 0 && !blocked.some(Boolean) && !loss.some(Boolean) && fullBlocks === 0)
      break
    }
    const phase = before <= model.phaseAt ? 2 : 1
    requireEvidence(strike?.phase === phase && strike.fortify === false)
    const {target, forces} = strike
    checkParty(forces)
    const living = slots.filter(i => after.life[i] || loss[i])
    requireEvidence(Array.isArray(target) && target.length > 0 && new Set(target).size === target.length &&
      [...target].every(i => living.includes(i)))
    let covered = 0
    for (const i of slots) {
      const accounted = blocked[i] + loss[i]
      requireEvidence(target.includes(i) === (forces[i] > 0) && accounted <= forces[i] &&
        (!after.life[i] || accounted === forces[i]))
      if (forces[i] && blocked[i] === forces[i]) covered++
    }
    requireEvidence(covered === fullBlocks)
    yield {move: model.cycle[index % model.cycle.length], phase, living, before, strike, result}
    before = heroes.boss
  }
}
