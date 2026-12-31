// B6.2b · Inspect resolved B4 responses, never the translated move title
// or the energy of the next hand. An early victory need not wait for overtime.
import {keeper} from '../b4/keeper.mjs'
import {checkParty, points, slots} from '../b4/turn.mjs'

const deadline = 'keeper-deadline', overtime = 'keeper-overtime', signature = 'keeper-signature'
export const keeperChallenges = Object.freeze([
  {id: deadline, name: 'Pred termínom', goal: 'Vyhraj najneskôr v siedmom ťahu.', turn: 7},
  {id: overtime, name: 'Bez nadčasov', goal: 'Vyhraj bez jediného plošného Nadčasu.', turn: 2},
  {id: signature, name: 'Zodpovedná osoba',
    goal: 'Úplne ochráň držiteľa Časovej pečiatky pred zosilneným zásahom a vyhraj.', turn: 3}
].map(Object.freeze))

function checkStrike(move, before, {strike, blocked, loss, fullBlocks, after}) {
  if (!strike) throw new RangeError('Missing Keeper strike')
  const phase = before <= keeper.phaseAt ? 2 : 1
  const stamp = move.id === 'signature'
  const {signer, spread, forces, target, force} = strike
  const living = slots.filter(i => after.life[i] || loss[i])
  const base = (spread ? move.spread : move.power) + (phase === 2 ? keeper.bonus : 0)
  if (strike.phase !== phase || strike.fortify !== false || typeof spread !== 'boolean' ||
      (spread && move.id !== 'overtime') || (stamp ? !living.includes(signer) : signer !== null) ||
      !points(force) || ![0, 3, 4].includes(base - force) || !Array.isArray(target) ||
      target.length !== (stamp || spread ? living.length : 1) || new Set(target).size !== target.length ||
      ![...target].every(i => living.includes(i))) throw new RangeError('Conflicting Keeper move')
  checkParty(forces)
  let covered = 0
  for (const i of slots) {
    const incoming = target.includes(i) ? force + (i === signer ? move.extra : 0) : 0
    const accounted = blocked[i] + loss[i]
    if (forces[i] !== incoming || accounted > incoming || (after.life[i] && accounted !== incoming)) {
      throw new RangeError('Conflicting Keeper damage')
    }
    if (incoming > 0 && blocked[i] === incoming) covered++
  }
  if (covered !== fullBlocks) throw new RangeError('Conflicting Keeper blocks')
}

export function evaluateKeeper(steps) {
  let before = keeper.maxHp
  let spread = false, protectedSigner = false
  for (const [index, {heroes, result}] of steps.entries()) {
    if (heroes.maxBoss !== keeper.maxHp || heroes.boss > before) throw new RangeError('Wrong Keeper HP')
    if (result === undefined) break // already checked as the final, lethal hero action
    const {strike, tick, interrupted, blocked, loss, fullBlocks} = result
    checkParty(blocked)
    checkParty(loss)
    if (!points(tick) || tick > before - heroes.boss || interrupted !== null) {
      throw new RangeError('Invalid Keeper response')
    }
    if (strike === null) {
      if (!tick || heroes.boss || fullBlocks !== 0 || blocked.some(Boolean) || loss.some(Boolean)) {
        throw new RangeError('Expected lethal burn')
      }
      break
    }
    const move = keeper.cycle[index % keeper.cycle.length]
    checkStrike(move, before, result)
    if (move.id === 'overtime' && strike.spread) spread = true
    if (move.id === 'signature') {
      // B4 combines the ordinary and extra damage into one hit. The shield
      // pays the base first. The extra eight are covered only at full cover.
      const i = strike.signer
      if (blocked[i] === strike.forces[i]) protectedSigner = true
    }
    before = heroes.boss
  }
  const goals = []
  if (steps.length <= 7) goals.push(deadline)
  if (!spread) goals.push(overtime)
  if (protectedSigner) goals.push(signature)
  return goals
}
