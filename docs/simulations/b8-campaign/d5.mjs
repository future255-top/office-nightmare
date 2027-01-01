import {byId} from '../b2-cards.mjs'
import {required} from './d4.mjs'
export function temporary(slots,stage,info){
 if(!info.temporary)return slots
 const eligible=c=>byId.get(c.id).heroId===required[stage]&&c.tier==='I'
 const chosen=slots.find(c=>eligible(c)&&byId.get(c.id).kind==='base')
 if(!chosen)throw Error('Missing story card')
 return slots.map(c=>c===chosen?{...c,tier:'II'}:c)
}
export function advice(hp,team,previous){
 const choices=['elixir','aurora','nexus'].filter(id=>hp[id]&&!hp[id].down)
 const healer=choices.find(id=>!previous.includes(id))??choices[0]
 if(!healer)return team
 const partner=team.find(id=>id!==healer&&id!=='hex')
 return [partner,healer,'hex']
}
export function copyCost(s,plan){
 if(!plan||s.replaceCopy||s.scan.broken||s.scan.left!==1||!Object.keys(s.scan.copies).length)return plan
 return {...plan,copyCost:true,forces:plan.forces.map(x=>x>0?x+2:0)}
}
