// B7.3a · First deal and announcement only. The two crystals are targets,
// never team members or additional cards in the physical nine-slot deck.
import {isDeepStrictEqual as same} from 'node:util'
import {dashboard,start,intent} from './b4/dashboard.mjs'
import {prepareKitchen,replayKitchen} from './b7-kitchen.mjs'
import {dealModel,modelParty} from './b7-model-entry.mjs'

export const rules='B7.3a/dashboard-entry/model/1'

export function dashboardOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==4||board.b!==3||board.boss!==dashboard.maxHp||board.turn!==1)
  throw Error('Neplatný vstup do štvrtého boja')
 const opening=start(board.life)
 const {deck,heroes}=modelParty(entry,opening.ward)
 opening.openingLife=[...opening.life]
 opening.sh=heroes.team.map(h=>h.shield)
 opening.e=heroes.energy
 opening.weak=false
 const first={heroes,opening,rng:board.rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening)}
}

function enter({economy,route,plan}){
 const {state:attempt,result}=dealModel(economy,4,dashboard.maxHp)
 return {route,plan,attempt,ticket:result.ticket,...dashboardOpening(result)}
}

// Batch callers can compare all kitchen choices after a single verified win.
export function prepareDashboard(inbox){
 const stop=prepareKitchen(inbox)
 return {teams:stop.teams,choices:stop.choices,preview:stop.preview,
  start:(team,choice)=>enter(stop.confirm(team,choice))}
}

export function startDashboard(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['kitchen','rules']))
  throw Error('Neplatný záznam štvrtého boja')
 return enter(replayKitchen(record.kitchen))
}
