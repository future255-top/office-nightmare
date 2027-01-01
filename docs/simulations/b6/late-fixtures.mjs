// Fixed deals for actual B3/B4 transitions. Optional probes override HP or
// shields to isolate thresholds and must not be counted as full fights.
import {cards} from '../b2-cards.mjs'
import {cardCost, limits} from '../b3-abilities.mjs'
import * as mirror from '../b4/hallucination.mjs'
import * as final from '../b4/corporate.mjs'
import {battle, hit, shield, party, life} from './challenge-fixtures.mjs'
const library = new Map(cards.map(c => [c.key,c]))
const owner = key => party.indexOf(library.get(key).heroId)
export const illusionRounds = () => Array.from({length: 21}, (_,i) => ['vdaw','gwp','vda'][i%3])

export function lateFight(setup, rounds, options = {}) {
  const illusion = setup.bossId === 'hallucination'
  const model = illusion ? mirror : final
  const keys = r => [...(typeof r === 'string' || Array.isArray(r) ? r : r?.keys ?? [])]
  const deal = i => ({hand: [...new Set([...keys(rounds[i]).filter(k => k !== '!0'), ...'avdgup'])].slice(0,5)})
  const run = battle(setup, model, {...options,...deal(0)})
  for (const [i,r] of rounds.entries()) {
    const effects = {actions:[],puzzle:null}
    let {opening} = run.current
    const h = run.current.heroes
    const target = r.target ?? life(run.current).indexOf(Math.max(...life(run.current)))
    if (illusion && i % 3 === 0) {
      const openingHand = h.hand.map(key => ({key,owner:owner(key)}))
      const puzzle = {openingHand,layout:i+1,second:i%60}
      const {cards} = mirror.offer({...opening,...puzzle})
      const found = cards.flatMap((c,j) => c.clock !== c.reflection ? [j] : [])
      const marked = r.marks ?? found.slice(0,r.take ?? found.length)
      effects.puzzle = {...puzzle,marked}
      opening = mirror.identify({...opening,...puzzle},marked).after
    }
    if (!illusion && opening.finalTurn === i+1) effects.cover = r.cover ?? 'team'
    for (const key of keys(r)) {
      const hero = run.current.heroes, actor = key === '!0' ? 0 : owner(key)
      const tier = library.get(key)?.tiers.I
      const n = tier?.value, parts = []
      if (key === 'g') parts.push(...hero.team.filter(t=>t.hp).map(t => shield(t.id,n)))
      else if (key === 'A' || key === 'v') {
        parts.push(shield(key === 'A' ? 'aegis' : party[target], n))
        if (key === 'A') effects.redirect = 0
      } else if (key === 'w') {
        opening = {...opening, weak:true}
        effects.weakPower = n
      } else if (key !== '!0') {
        if (key === 'p') effects.perBlock = tier.params.perBlock ?? 4
        parts.push(hit(n+(key === 'd' && hero.team[0].shield ? tier.params.shieldBonus : 0)))
      }
      let extra = 0
      if (illusion) {
        const quote = mirror.play({...opening,boss:hero.boss,ward:hero.ward},
          {owner:actor,key,cost:key === '!0'?2:cardCost(hero,key),ultimate:key === '!0',
           amount:parts[0]?.type === 'hit'?parts[0].amount:0})
        if (quote.price > hero.energy) throw Error('Unaffordable '+key)
        extra = quote.extra
        hero.energy -= extra
        if (!hero.usedBy) hero.charge = Math.min(limits.charge,hero.charge+extra)
        if (quote.resisted) parts[0].amount -= quote.resisted
        opening = quote.after
      }
      run.cast(key,...parts)
      effects.actions.push({key,owner:actor,extra})
      effects.lastActor = actor
      if (!run.current.heroes.boss) return run.steps
    }
    run.current.opening = opening
    const hero = run.current.heroes
    if (r.boss !== undefined) hero.boss = r.boss
    if (r.guard !== undefined) hero.team.forEach((t,j)=>{ t.shield=t.hp?(r.guard[j]??r.guard):0 })
    if (r.energy !== undefined) hero.energy = r.energy
    if (r.fire) hero.fire = [...r.fire]
    if (r.reflect) hero.round.reflect = true
    const step = run.impact(effects,i+1<rounds.length?deal(i+1):{})
    if (!step.opening) break
  }
  return run.steps
}

export const finalRounds = () => ['avwd','avd','aud',{keys:'vdwa',target:1},
  {keys:'vad',target:1},'aud',['!0','w','p'],{keys:'advw',target:2},
  {keys:'vda',target:2},'aud',{keys:'avwd',target:0},{keys:'avd',target:0}]
