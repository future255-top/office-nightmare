// Rebuild the kitchen only from the actual winning attempt. B5 owns all
// healing and upgrades, including cards acquired at an earlier stop.
import {isDeepStrictEqual as same} from 'node:util'
import {partyOptions} from './b3-parties.mjs'
import {kitchenOptions,prepareTeam} from './b5/rewards.mjs'

export function kitchenStop({economy,route},boss){
 if(economy.wins.length!==boss||economy.wins.at(-1)?.kind!=='kitchen'||economy.entry)
  throw Error('Neplatná zastávka v kuchynke')
 // Include the lineups that only become legal with a full rest.
 // The route ends after seven rescues, but victory numbers keep advancing.
 const teams=partyOptions(route,Math.min(boss,route.length)).map(t=>t.members)
 function choices(team){
  if(!Array.isArray(team)||team.length!==3||!teams.some(ids=>ids.every(id=>team.includes(id))))
   throw Error('Neplatná zostava v kuchynke')
  return kitchenOptions(economy,team)
 }
 function pick(team,choice,type){
  if(!choices(team).some(c=>same(c,choice)))throw Error('Neplatná voľba v kuchynke')
  const step=prepareTeam(economy,{type,campaignNo:economy.campaignNo,boss,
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
