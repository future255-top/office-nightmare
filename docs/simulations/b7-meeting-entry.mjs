import {isDeepStrictEqual as same} from 'node:util'
import {meeting,start,intent} from './b4/meeting.mjs'
import {prepareSecondKitchen,replaySecondKitchen} from './b7-second-kitchen.mjs'
import {dealModel,modelParty} from './b7-model-entry.mjs'

export const rules='B7.6a/meeting-entry/model/1'

export function meetingOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==7||board.b!==6||board.boss!==meeting.maxHp||board.turn!==1)
  throw Error('Neplatný vstup do siedmeho boja')
 const {deck,heroes}=modelParty(entry)
 const opening={...start(board.life),openingLife:[...board.life],sh:heroes.team.map(t=>t.shield),
  e:heroes.energy,weak:false}
 const first={heroes,opening,rng:board.rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening)}
}

function enter({economy,route,plan}){
 const {state:attempt,result}=dealModel(economy,7,meeting.maxHp)
 return {route,plan,attempt,ticket:result.ticket,...meetingOpening(result)}
}

export function prepareMeeting(sas){
 const stop=prepareSecondKitchen(sas)
 return {teams:stop.teams,choices:stop.choices,preview:stop.preview,
  start:(team,choice)=>enter(stop.confirm(team,choice))}
}

export function startMeeting(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['kitchen','rules']))
  throw Error('Neplatný záznam siedmeho boja')
 return enter(replaySecondKitchen(record.kitchen))
}
