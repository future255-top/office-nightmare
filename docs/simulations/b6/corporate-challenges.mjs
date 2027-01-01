import {isDeepStrictEqual as same} from 'node:util'
import {corporate, intent} from '../b4/corporate.mjs'
import {requireEvidence as check} from './challenge-evidence.mjs'
import {impacts} from './late-evidence.mjs'

export const corporateChallenges = Object.freeze([
  {id:'corporate-sign',name:'Podpis ostáva',rule:'reserve',
    goal:'Po Ľudskej chybe nech posledný aktér prežije cielený Prepočet rizika na seba. Vyhraj.'},
  {id:'corporate-stop',name:'Výnimka z pravidla',rule:'bare',
    goal:'Preruš Ochranný protokol stratou aspoň 18 HP bossa za ťah a vyhraj.'},
  {id:'corporate-door',name:'Dvere pre všetkých',rule:'wounded',
    goal:'Pri Druhých dverách zablokuj časť útoku. Všetky zasiahnuté ciele musia prežiť. Vyhraj.'}
].map(Object.freeze))

export function evaluateCorporate(steps) {
  let record=null, kpi=0, finalTurn=null, signed=false
  let signature=false, stopped=false, door=false
  for (const {input,effects,evidence,heroes,strike,result} of impacts(steps,corporate)) {
    const {after,blocked,outcome,scene,interrupted}=result
    const lastActor=evidence.actions.at(-1)?.owner ?? null
    check(evidence.lastActor===lastActor)
    const plan=intent({...input,record,kpi,finalTurn},{...effects,lastActor,cover:evidence.cover ?? undefined})
    check(!plan.pending && same(plan,strike))
    const active=outcome==='active'
    const crossing=active && strike.phase===1 && heroes.boss<=corporate.phaseAt
    check(scene===(crossing ? corporate.finale.scene : null))
    check(interrupted===(active && strike.fortify ? strike.missing===0 : null))
    if (signed && !strike.spread && strike.target[0]===record && after.life[record]) signature=true
    if (interrupted===true) stopped=true
    if (strike.choice!==null && blocked.some(Boolean) && strike.target.every(i=>after.life[i])) door=true
    if (crossing) finalTurn=input.turn+1
    kpi=active ? strike.nextKpi : 0
    record=active && !crossing && strike.name===corporate.cycle[0].name ? strike.record : null
    signed=record!==null && lastActor!==null
    check(after.kpi===kpi && after.record===record && after.finalTurn===(active ? finalTurn : null))
  }
  return corporateChallenges.filter((_,i)=>[signature,stopped,door][i]).map(g=>g.id)
}
