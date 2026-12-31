// First kitchen. B5 owns both treatment and upgrades. A saved decision
// carries the Inbox history, never a second copy of HP, prices or cards.
import {isDeepStrictEqual as same} from 'node:util'
import {partyOptions} from './b3-parties.mjs'
import {kitchenOptions,prepareTeam} from './b5/rewards.mjs'
import {settleInbox} from './b7-inbox-retry.mjs'

export const rules='B7.2g/first-kitchen/model/1'

export function prepareKitchen(inbox){
 const {economy,route}=settleInbox(inbox)
 // Include the lineups that only become legal with a full rest.
 const teams=partyOptions(route,3).map(t=>t.members)
 function choices(team){
  if(!Array.isArray(team)||team.length!==3||!teams.some(ids=>ids.every(id=>team.includes(id))))
   throw Error('Neplatná zostava v kuchynke')
  return kitchenOptions(economy,team)
 }
 function pick(team,choice,type){
  if(!choices(team).some(c=>same(c,choice)))throw Error('Neplatná voľba v kuchynke')
  const step=prepareTeam(economy,{type,campaignNo:economy.campaignNo,boss:3,
   roster:'model',team,kitchen:choice})
  if(!step.result)throw Error('B5 · '+step.reason)
  return step
 }
 function confirm(team,choice){
  const {state,result}=pick(team,choice,'confirm')
  return {route:[...route],economy:state,plan:result}
 }
 return {teams:structuredClone(teams),choices,preview:(team,choice)=>pick(team,choice,'preview').result,confirm}
}

export function replayKitchen(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['choice','inbox','rules','team']))
  throw Error('Neplatný záznam prvej kuchynky')
 return prepareKitchen(record.inbox).confirm(record.team,record.choice)
}
