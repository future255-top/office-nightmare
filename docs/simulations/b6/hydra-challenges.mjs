// B6.2a · Evaluate resolved turns. Names may differ in v21. The cycle,
// the actual hit vectors and the B4 interruption verdict are authoritative.
import {hydra} from '../b4/hydra.mjs'
import {checkParty, points} from '../b4/turn.mjs'

const team = 'hydra-team', error = 'hydra-error', defense = 'hydra-defense'
export const hydraChallenges = Object.freeze([
  {id: team, name: 'Bez straty kolegu', goal: 'Vyhraj s tromi živými hrdinami.',
    bonus: 'Zablokuj útok na jediný cieľ, keď sú všetci traja nažive.'},
  {id: error, name: 'Chyba odstránená', goal: 'Preruš Ochranu dát a vyhraj.',
    bonus: 'Zablokuj zásah, keď má boss pred protiútokom ešte štít.'},
  {id: defense, name: 'Dokonalá obrana', goal: 'Úplne zablokuj všetky tri zásahy spoločného útoku a vyhraj.',
    bonus: 'Úplne zablokuj plošný útok aspoň na dvoch hrdinov.'}
].map(Object.freeze))

// Called only for the existing first full block. Alternative conditions
// for the same +1, never another hit. Colossus may refresh after impact.
export function hydraCounterPower(claimed, result) {
  if (!claimed?.length) return 3
  const hits = result.strike.forces.filter(n => n > 0).length
  const ward = result.wardAtImpact ?? result.after.ward
  const boosted = (claimed.includes(team) && hits === 1 && result.after.life.every(hp => hp > 0)) ||
    (claimed.includes(error) && ward > 0) ||
    (claimed.includes(defense) && hits >= 2 && hits === result.fullBlocks)
  return boosted ? 4 : 3
}

function checkBlocks(move, {strike, blocked, loss, fullBlocks, after}) {
  const {forces} = strike
  checkParty(forces)
  const hits = forces.filter(n => n > 0)
  const covered = forces.filter((n, i) => n > 0 && blocked[i] === n).length
  const expectedHits = {self: 0, highest: 1, all: after.life.filter((hp, i) => hp || loss[i]).length}
  if (hits.length !== expectedHits[move.aim] || new Set(hits).size > 1 ||
      hits.some(n => n !== move.power && n !== move.power - 3) || covered !== fullBlocks) {
    throw new RangeError('Conflicting Hydra blocks')
  }
  for (const [i, incoming] of forces.entries()) {
    const alive = after.life[i] > 0
    const targeted = incoming > 0
    const present = alive || loss[i] > 0
    if ((targeted && !present) || (move.aim === 'all' && targeted !== present) ||
        blocked[i] + loss[i] > incoming || (alive && blocked[i] + loss[i] !== incoming)) {
      throw new RangeError('Invalid Hydra damage')
    }
  }
}

// Do not replay burn, cast damage, echo, reflection or a fragment counter.
// An action kill has no B4 strike. A lethal tick has an explicit null strike.
export function evaluateHydra(steps) {
  let before = hydra.maxHp
  const goals = new Set()
  for (const [index, {heroes, result}] of steps.entries()) {
    if (heroes.maxBoss !== hydra.maxHp || heroes.boss > before) throw new RangeError('Wrong Hydra HP')
    if (result !== undefined) {
      const {strike, interrupted, blocked, loss, fullBlocks, after, tick} = result
      checkParty(blocked)
      checkParty(loss)
      if (!points(tick) || tick > before - after.boss) throw new RangeError('Invalid Hydra tick')
      if (strike === null) {
        if (after.boss || !tick || interrupted !== null || fullBlocks !== 0 || blocked.some(Boolean) || loss.some(Boolean)) {
          throw new RangeError('Expected lethal burn')
        }
      } else {
        const move = hydra.cycle[index % hydra.cycle.length]
        const fortify = move.aim === 'self'
        const expected = fortify ? before - after.boss >= hydra.interrupt : null
        if (!strike || strike.fortify !== fortify || interrupted !== expected) {
          throw new RangeError('Conflicting Hydra move or interruption')
        }
        checkBlocks(move, result)
        if (fortify && interrupted) goals.add(error)
        if (move.aim === 'all' && fullBlocks === 3) goals.add(defense)
      }
    }
    before = heroes.boss
  }
  if (steps.at(-1).heroes.team.every(h => h.hp > 0)) goals.add(team)
  return hydraChallenges.map(c => c.id).filter(id => goals.has(id))
}
