import {query} from '../b4/query.mjs'
import {points} from '../b4/turn.mjs'
import {responses, requireEvidence as check} from './challenge-evidence.mjs'

export const queryChallenges = Object.freeze([
  {id: 'query-join', name: 'Zhodné kľúče', rule: 'join',
    goal: 'Úplne zablokuj oba podiely jedného INNER JOIN a vyhraj.'},
  {id: 'query-delete', name: 'Ani riadok nazmar', rule: 'delete',
    goal: 'Zaži aspoň jeden DELETE, pri každom zablokuj aspoň 8 bodov a vyhraj.'},
  {id: 'query-commit', name: 'COMMIT', rule: 'commit',
    goal: 'Zastav DELETE a hneď v ďalšom ťahu preruš ROLLBACK dvoma útočnými akciami za sebou. Vyhraj.'}
].map(Object.freeze))

export function evaluateQuery(steps) {
  let joined = false, deletions = 0, failed = false, saved = false, committed = false
  for (const {move, before, living, phase, strike, result} of responses(steps, query)) {
    const {target, forces, force, blockNeeded, healCap, interrupted, heal} = strike
    const join = move === query.cycle[0]
    const primary = target[0]
    const continued = result.outcome === 'active'
    check(blockNeeded === (move.blockNeeded ?? 0) && healCap === (move.healCap?.[phase - 1] ?? 0))
    check(target.length === (join ? Math.min(2, living.length) : 1) &&
      strike.spread === (target.length > 1) && force === forces[primary])
    // Weakening applies once to the pool. Rounding favors the first recipient.
    check([0, 3, 4].some(reduction => {
      const pool = move.power[phase - 1] - reduction
      return join ? force === Math.ceil(pool / 2) &&
        (target.length === 1 || forces[target[1]] === Math.floor(pool / 2)) : force === pool
    }))
    check(result.interrupted === (continued ? interrupted : null) &&
      result.after.pendingDelete === Boolean(continued && blockNeeded && !interrupted) &&
      points(heal) && heal <= healCap && heal <= before && result.healed === (continued ? heal : 0))
    if (join) {
      check(interrupted === null)
      if (result.fullBlocks === 2) joined = true
    } else if (blockNeeded) {
      check(interrupted === (result.blocked[primary] >= blockNeeded))
      deletions++
      saved = interrupted
      if (!saved) failed = true
    } else {
      // Only B4 knows the ordered action losses. Two hits on a single card,
      // burn and retaliation cannot be inferred as two casts from HP loss.
      check(typeof interrupted === 'boolean' && (!interrupted || heal === 0))
      if (saved && result.interrupted === true) committed = true
      saved = false
    }
  }
  const completed = [joined, deletions > 0 && !failed, committed]
  return queryChallenges.filter((_, i) => completed[i]).map(g => g.id)
}
