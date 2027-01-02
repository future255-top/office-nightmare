import {meeting,intent} from '../../docs/simulations/b4/meeting.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget} from './opening-tactics.mjs'
import {meetingCost} from '../../docs/simulations/b8-campaign/d3.mjs'
import {bonus,increase} from '../../docs/simulations/b8-campaign/balance.mjs'

function price(s,plan,difficulty){
 const missed=plan.name==='Tichý súhlas'&&plan.needed>0
 const extra=missed?5:0
 const live={...plan,forces:plan.forces.map(n=>n?n+extra:0)}
 const pressure=1+bonus('C2',7,s.heroes.turn+Number(difficulty==='Nadčasy'))
 const out=increase(meetingCost(s,live),pressure)
 const forces=out.forces.map(encounterScale(difficulty).strike)
 return {...out,forces,force:Math.max(...forces)}
}
export function meetingFirst(state,difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(meeting.maxHp)
 const forecast=redirect=>price(state,intent(state.opening,{redirect},max),difficulty)
 const first=forecast(null),i=first.target[0]
 const to=noviceTarget(seed,1,state.opening.life,state.heroes.team.map(t=>t.max),i,
  first.forces[i],contract(difficulty).redirect,null,true)
 const tactics={variant:'',redirected:to!==undefined}
 const battle={...state,tactics,sequence:[]}
 if(to===undefined)return {battle,announcement:first}
 tactics.follow=battle.redirect=to
 return {battle,announcement:forecast(to)}
}
