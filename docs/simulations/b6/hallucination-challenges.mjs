import {isDeepStrictEqual as same} from 'node:util'
import {cards} from '../b2-cards.mjs'
import {hallucination, identify, intent} from '../b4/hallucination.mjs'
import {requireEvidence as check} from './challenge-evidence.mjs'
import {impacts} from './late-evidence.mjs'

export const hallucinationChallenges = Object.freeze([
  {id:'hallucination-clock', name:'Sekunda navyše', rule:'second',
    goal:'Označ falošnú kartu podľa hodín v prvej fáze a pri dvojitej projekcii obe kópie. Vyhraj.'},
  {id:'hallucination-change', name:'Nečakaný ťah', rule:'cheap',
    goal:'Po naučenom útoku zasiahni počas Naučeného vzorca inou kartou bez opakovania naučených útokov a vyhraj.'},
  {id:'hallucination-price', name:'Cena za pravdu', rule:'tail',
    goal:'Pri Cene ilúzie zaplať príplatok, zahraj ešte jednu bežnú kartu, udrž cieľ nažive a vyhraj.'}
].map(Object.freeze))

const byKey = new Map(cards.map(c => [c.key, c]))
const damage = new Set(['attack','bash','detonate','echo','counter','serum','curse','conditionalPierce','chain','pierce','double'])

export function evaluateHallucination(steps) {
  let single = false, double = false, changed = false, paidTwice = false, learned = [], waived = false
  for (const {input, effects, evidence, heroes, strike, result} of impacts(steps, hallucination)) {
    const {actions, puzzle} = evidence
    const k = (input.turn - 1) % 3
    const real = actions.filter(a => byKey.has(a.key))
    const hits = real.filter(a => damage.has(byKey.get(a.key).effect)).map(a => a.key)
    let state = {...input, learned, paid:waived, check:null}
    if (!k) {
      check(puzzle && Array.isArray(puzzle.openingHand))
      const {openingHand, layout, second, marked} = puzzle
      check(openingHand.every(c => c && byKey.has(c.key) && byKey.get(c.key).heroId === heroes.team[c.owner]?.id))
      state = identify({...state, openingHand, layout, second}, marked).after
      if (!state.check.missed && state.check.copies === 1 && input.before > hallucination.phaseAt) single = true
      if (!state.check.missed && state.check.copies === 2) double = true
      learned = [...new Set(hits)]
    } else check(puzzle === null)
    if (k === 1) {
      if (learned.length && hits.length && hits.every(key => !learned.includes(key))) changed = true
      learned = []
    }
    for (const [i, a] of real.entries()) {
      check(a.extra === Number(k === 2 && !waived && i === 0))
    }
    if (k === 2 && real.length) state.paid = true
    check(same(strike, intent(state, effects)))
    const active = result.outcome === 'active'
    if (k === 2 && !waived && real.length >= 2 && result.after.life[strike.target[0]]) paidTwice = true
    check(same(result.after.learned, active ? learned : []))
    check(result.interrupted === (active && state.check?.copies ? !state.check.missed : null))
    check(result.upgrade === (active && input.before > hallucination.phaseAt &&
      heroes.boss <= hallucination.phaseAt ? hallucination.upgrade : null))
    waived = steps[input.turn - 1].activations.some(e => e.id === 'sas' && e.effect === 'surcharge')
    check(result.after.paid === waived && (!waived || k === 1))
  }
  return hallucinationChallenges.filter((_, i) => [single && double, changed, paidTwice][i]).map(g => g.id)
}

// Change which real cards arrive, never the number drawn. Stable ties.
export function reorderDraw(pile, rule) {
  if (pile.length < 2 || !rule) return
  const i = rule === 'second' ? 1 : rule === 'tail' ? pile.length - 1 :
    pile.reduce((best, key, j) => byKey.get(key).cost < byKey.get(pile[best]).cost ? j : best, 0)
  pile.unshift(...pile.splice(i, 1))
}
