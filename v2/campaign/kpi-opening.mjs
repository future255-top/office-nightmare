import {kitchenState,kitchenTeams} from './third-kitchen.mjs'
import {gear} from './first-kitchen.mjs'
import {poolIds} from './opening-rewards.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {required,storyEntry} from '../../docs/simulations/b8-campaign/d4.mjs'
import {temporary} from '../../docs/simulations/b8-campaign/d5.mjs'
import {kpiRules,kpiHP} from '../live/kpi-rules.mjs'

const byKey=new Map(cards.map(c=>[c.key,c.id]))
export const requiredKpi=required[10]
export function kpiPlan(p){
 if(p?.phase!=='room3')return null
 const s=kitchenState(p)
 if(!s||s.book.stage!==9||s.book.pending)return null
 const hp=Object.fromEntries(poolIds(p).map((id,i)=>[id,{...p.pool[i],down:false}]))
 const owned=Object.fromEntries(Object.entries(s.book.owned).map(([id,c])=>[id,{id,...c}]))
 const info=storyEntry({hp,owned,d4:{shield:12}},10)
 const teams=kitchenTeams(p).filter(t=>t.includes(requiredKpi))
 return {mandatory:requiredKpi,teams,hp,temporary:!!info.temporary}
}
export function kpiLoadout(p,team,changes={},inactive){
 const plan=kpiPlan(p),s=kitchenState(p)
 if(!plan)return null
 const choice=gear(s.book,plan.teams,inactive??s.inactive,team,changes,p.discoveries)
 const slots=choice.active.map(c=>({...c,id:byKey.get(c.key)}))
 const equipped=temporary(slots,10,plan)
 const temporaryKey=equipped.find((c,i)=>c!==slots[i])?.key??null
 return {...choice,active:equipped.map(({id,...c})=>c),temporaryKey}
}
// Story order 10, original simulator model 11, third non-numeric draw stream.
export function kpiAttempt(base,choice,attempt=0,help='none'){
 const {state,seed,aid}=encounterDeal(base,choice,{stage:10,maximum:kpiHP,drawIndex:13,attempt,choice:help})
 const rules=kpiRules(base.difficulty,seed),battle=rules.start(state)
 return {battle,announcement:rules.intent(battle),seed,aid}
}
