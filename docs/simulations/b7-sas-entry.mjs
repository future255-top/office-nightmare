import {isDeepStrictEqual as same} from 'node:util'
import {sas,start,intent} from './b4/sas.mjs'
import {modelParty} from './b7-model-entry.mjs'
import {prepareChoiceEntry} from './b7-choice-entry.mjs'
import {settleQuery} from './b7-query-retry.mjs'

export const rules='B7.5a/sas-entry/model/1'
export function sasOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==6||board.b!==5||board.turn!==1||board.boss!==sas.maxHp)
  throw Error('Neplatný vstup do šiesteho boja')
 const {deck,heroes}=modelParty(entry)
 const opening={...start(board.life),openingLife:[...board.life],sh:heroes.team.map(h=>h.shield),
  e:heroes.energy,weak:false}
 const first={heroes,opening,rng:board.rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening)}
}

export function prepareSas(query){
 return prepareChoiceEntry(settleQuery(query),5,sas.maxHp,sasOpening)
}

export function startSas(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['query','reward','rules','team']))
  throw Error('Neplatný záznam šiesteho boja')
 return prepareSas(record.query).start(record.team,record.reward)
}
