import {isDeepStrictEqual as same} from 'node:util'
import {corporate,start,intent} from './b4/corporate.mjs'
import {prepareThirdKitchen,replayThirdKitchen} from './b7-third-kitchen.mjs'
import {dealModel,modelParty} from './b7-model-entry.mjs'

export const rules='B7.9a/corporate-entry/model/1'

export function corporateOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==10||board.b!==9||board.boss!==corporate.maxHp||board.turn!==1)
  throw Error('Neplatný vstup do finále')
 const {deck,heroes}=modelParty(entry)
 const opening={...start(board.life),openingLife:[...board.life],sh:heroes.team.map(t=>t.shield),
  e:heroes.energy,weak:false}
 const first={heroes,opening,rng:board.rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening)}
}

function enter({economy,route,plan}){
 const {state:attempt,result}=dealModel(economy,10,corporate.maxHp)
 return {route,plan,attempt,ticket:result.ticket,...corporateOpening(result)}
}

export function prepareCorporate(hallucination){
 const stop=prepareThirdKitchen(hallucination)
 return {teams:stop.teams,choices:stop.choices,preview:stop.preview,
  start:(team,choice)=>enter(stop.confirm(team,choice))}
}

export function startCorporate(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['kitchen','rules']))
  throw Error('Neplatný záznam finále')
 return enter(replayThirdKitchen(record.kitchen))
}
