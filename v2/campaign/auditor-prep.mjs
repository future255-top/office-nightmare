import {firewallVictory} from './firewall-path.mjs'
import {prepareCards} from './progression.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {required,storyEntry} from '../../docs/simulations/b8-campaign/d4.mjs'
import {temporary} from '../../docs/simulations/b8-campaign/d5.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export const mandatory=required[9]

// The story exception is local to this fight. Build a fresh HP table so
// neither the eighth victory nor the kitchen checkpoint can be overwritten.
export function auditorRoster(p,win){
 const hp=Object.fromEntries(poolIds(p).map((id,i)=>[id,{hp:p.pool[i].hp,
  wound:p.pool[i].wound,down:win.down.includes(id)}]))
 const owned=Object.fromEntries(Object.entries(win.book.owned).map(([id,c])=>[id,{id,...c}]))
 const info=storyEntry({hp,owned,d4:{shield:12}},9)
 const teams=partyOptions(routeIds(p),7,{health:hp})
  .filter(t=>t.members.includes(mandatory)).map(t=>t.members.slice())
 return {mandatory,teams,hp,recovered:!!info.recovered,temporary:!!info.temporary}
}
export function auditorPlan(p){
 if(p?.phase!=='firewallDone')return null
 const win=firewallVictory(p)
 if(!win||win.book.stage!==8||win.book.pending||p.pool.length!==10||p.rescued.length!==7)return null
 return auditorRoster(p,win)
}
export function auditorLoadout(p,win,team,changes,inactive=win.inactive){
 const plan=auditorRoster(p,win)
 if(!Array.isArray(team)||team.length!==3||!plan.teams.some(t=>t.every(id=>team.includes(id))))return null
 const gear=prepareCards(win.book,team,inactive,changes,p.discoveries)
 const slots=gear.active.map(c=>({...c,id:byKey.get(c.key).id}))
 const equipped=temporary(slots,9,plan)
 const active=equipped.map(({id,...card})=>card)
 const temporaryKey=active.find((c,i)=>c.tier!==gear.active[i].tier)?.key??null
 return {...gear,active,team:team.slice(),life:team.map(id=>plan.hp[id].hp),
  recovered:plan.recovered,temporaryKey}
}
export function previewAuditor(p,team,changes={}){
 if(p?.phase!=='firewallDone')return null
 try{
  const win=firewallVictory(p)
  return win?auditorLoadout(p,win,team,changes):null
 }catch{return null}
}
