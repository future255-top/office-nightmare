// Confirmed B3 inputs, captured before the turn discards its cast history.
// Rebuild announcements only. B3 and B4 have already resolved all damage.
import {isDeepStrictEqual as same} from 'node:util'
import {checkAuditCasts} from './auditor-challenges.mjs'
import {requireEvidence as check} from './challenge-evidence.mjs'
import {points, checkParty} from '../b4/turn.mjs'

export function capture(heroes, opening, effects) {
  return structuredClone({
    openingLife: opening.openingLife ?? opening.life, hp: heroes.boss,
    sh: heroes.team.map(h => h.shield), energy: heroes.energy, weak: opening.weak ?? false,
    played: heroes.round.played, actions: effects.actions ?? [], redirect: effects.redirect ?? null,
    cover: effects.cover ?? null, lastActor: effects.lastActor ?? null,
    weakPower: effects.weakPower ?? 3, puzzle: effects.puzzle ?? null
  })
}

export function* impacts(steps, profile) {
  let before = profile.maxHp, usedBy = null
  for (const [i, {heroes, result, evidence}] of steps.entries()) {
    check(heroes.maxBoss === profile.maxHp && heroes.boss <= before)
    if (!result) break
    const {after, loss, blocked, tick, strike, fullBlocks} = result
    checkParty(loss)
    checkParty(blocked)
    check(points(tick) && tick <= before)
    if (!strike) {
      check(tick > 0 && !heroes.boss && !fullBlocks && !loss.some(Boolean) && !blocked.some(Boolean))
      break
    }
    check(evidence && points(evidence.hp) && evidence.hp <= before && evidence.hp > tick &&
      heroes.boss <= evidence.hp - tick && points(evidence.energy) && typeof evidence.weak === 'boolean')
    const {hp, openingLife, sh, energy, actions, played, weak, weakPower, redirect} = evidence
    checkParty(sh)
    checkParty(openingLife)
    if (i) check(same(openingLife, steps[i - 1].heroes.team.map(h => h.hp)))
    const life = after.life.map((n, j) => n + loss[j])
    check(life.every((n, j) => n <= heroes.team[j].max && !!n === !!openingLife[j]))
    const ult = checkAuditCasts(actions, {...heroes, round: {played}}, loss)
    check(ult ? !usedBy && heroes.usedBy != null : heroes.usedBy === usedBy)
    usedBy = heroes.usedBy
    const input = {turn: i + 1, before, boss: hp, openingLife, life, sh, weak, e: energy}
    yield {input, effects: {weakPower, redirect, tick}, evidence, strike, result, heroes}
    const expected = strike.forces.map((n, j) => Math.min(n, sh[j]))
    check(same(blocked, expected) && same(loss, life.map((n, j) => Math.min(n, strike.forces[j] - blocked[j]))))
    check(fullBlocks === blocked.filter((n, j) => n && n === strike.forces[j]).length)
    before = heroes.boss
  }
}
