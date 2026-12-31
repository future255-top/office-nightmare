// Earn each reserve swap through its own victory on seed 47.
import {winInbox,inboxLog} from './b7-inbox-fixture.mjs'
import {dashboardLog,play} from './b7-dashboard-log.mjs'
import {replayDashboardAttempts} from './b7-dashboard-retry.mjs'
import {stepDashboardFight} from './b7-dashboard.mjs'
import {choose,targets} from './b7-dashboard-cycle-check.mjs'
import {prepareQuery,rules} from './b7-query-entry.mjs'

export const reserves=['Oracle','Hex','Volt','Nox','Nexus','Aurora','Elixir']
export function reserveEntry(name){
 const id=name.toLowerCase(),log=dashboardLog()
 const team=id==='oracle'?['chronos',id,'aegis']:['chronos','aegis',id]
 Object.assign(log.entry.kitchen,{inbox:winInbox(inboxLog(name)),team})
 let s=replayDashboardAttempts(log).attempts[0].initial
 const moves=[]
 while(s.outcome==='active'&&moves.length<256){
  const move=choose(s,targets[1])
  moves.push(move)
  s=stepDashboardFight(s,move).state
 }
 if(s.outcome!=='win')throw Error('Chýba výhra pre '+name)
 const dashboard=play(log,moves)
 const next=['chronos','ember',id]
 const offers=prepareQuery(dashboard).rewards(next)
 const key=id==='elixir'?'E':name+'-3'
 const reward=offers.find(r=>r.key===key&&r.replace===name+'-1')??offers.find(r=>r.key===key)
 if(!reward)throw Error('Chýba výmena pre '+name)
 return {rules,dashboard,team:next,reward}
}
