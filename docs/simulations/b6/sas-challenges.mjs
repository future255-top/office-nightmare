import {sas} from '../b4/sas.mjs'
import {responses, requireEvidence as check} from './challenge-evidence.mjs'

export const sasChallenges = Object.freeze([
  {id: 'sas-once', name: 'Bez opakovania', rule: 'repeat',
    goal: 'Štítom zastav Opakovaný výpočet ešte pred označením hrdinu a vyhraj.'},
  {id: 'sas-filled', name: 'Doplnená hodnota', rule: 'cost',
    goal: 'Hrdinu s opakovaním ochráň pred zdražením kariet pri Chýbajúcej hodnote a vyhraj.'},
  {id: 'sas-total', name: 'Čistý súčet', rule: 'link',
    goal: 'Pred Celkovým súčtom odstráň všetky obnovené záznamy, preži zásah a vyhraj.'}
].map(Object.freeze))

export function acceptsPenalty(rule, effect) {
  if (rule === 'repeat') return effect === 'macro'
  if (rule === 'cost') return ['overflow', 'energyPenalty', 'surcharge'].includes(effect)
  if (rule === 'link') return effect === 'merged' || effect === 'blockFirstCombo'
  return rule === undefined
}

export function evaluateSas(steps) {
  const [repeat, missing, merge, batch, total] = sas.cycle
  const completed = [false, false, false]
  let previous = {macro: null, minions: [0, 0]}
  for (const {move, phase, living, strike, result} of responses(steps, sas)) {
    const {spread, primary, force, forces, carrier, dotTarget, playerTargets, bonus} = strike
    const {after, blocked, interrupted} = result
    const active = result.outcome === 'active'
    check(spread === !!move.area && (spread ? primary === null : living.includes(primary)))
    // Cleansing may remove a mark but cannot transfer it to another hero.
    check(dotTarget === null || (dotTarget === previous.macro && living.includes(dotTarget)))
    check(Array.isArray(playerTargets) && playerTargets[0] === 'boss' &&
      new Set(playerTargets).size === playerTargets.length)
    const adds = playerTargets.slice(1)
    check([...adds].every(key => move === total && ['batch1', 'batch2'].includes(key) &&
      previous.minions[key === 'batch1' ? 0 : 1] > 0) && bonus === adds.length * sas.perMinion)
    const power = move.power + (phase === 2 ? (spread ? 2 : 3) : 0) + bonus
    check([0, 3, 4].includes(power - force))
    for (const i of living) {
      check(forces[i] === (spread || primary === i ? force : 0) + (dotTarget === i ? sas.macroDamage : 0))
    }
    if (move === repeat || move === missing) {
      check(living.includes(carrier) && (move !== repeat || carrier === primary) &&
        (dotTarget === null || dotTarget === carrier))
      const covered = blocked[carrier] >= force
      const survived = after.life[carrier] > 0
      check(interrupted === (active ? covered || !survived : null))
      // B4 also cancels a penalty on death. Only a genuine shield counts.
      if (covered && survived) {
        if (move === repeat) completed[0] = true
        else if (dotTarget === carrier) completed[1] = true
      }
    } else {
      check(carrier === null)
      if (move === merge) {
        check(!strike.canMerge || (dotTarget !== null && previous.overflow === dotTarget))
        check(interrupted === (active ? (!strike.canMerge || !after.life[dotTarget]) : null))
      } else check(interrupted === null)
    }
    if (move === batch && active) {
      const expected = previous.merged !== null && after.life[previous.merged] > 0
      check(result.warning?.target === after.fatal && after.life[after.fatal] > 0 &&
        Array.isArray(after.minions) && after.minions.length === 2 && after.minions[0] === sas.minionHp &&
        (after.minions[1] === 0 || (expected && after.minions[1] === sas.minionHp)))
    }
    if (move === total && previous.minions[0] && !adds.length && after.life[primary] > 0) completed[2] = true
    previous = after
  }
  return sasChallenges.filter((_, i) => completed[i]).map(g => g.id)
}
