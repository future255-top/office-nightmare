// Confirm a fourth reward only for a continuing participant. When no
// legal card exists, require explicit null and submit no order to B5.
import {isDeepStrictEqual as same} from 'node:util'
import {query,intent,opening as deal} from './b4/query.mjs'
import {settleDashboard} from './b7-dashboard-retry.mjs'
import {prepareChoiceEntry} from './b7-choice-entry.mjs'
import {modelParty} from './b7-model-entry.mjs'

export const rules='B7.4a/query-entry/model/1'

export function queryOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==5||board.b!==4||board.turn!==1||board.boss!==query.maxHp)
  throw Error('Neplatný vstup do piateho boja')
 const {deck,heroes}=modelParty(entry)
 const {turn,boss,life,e,rng}=board
 const opening={turn,boss,before:boss,life:[...life],openingLife:[...life],sh:heroes.team.map(h=>h.shield),
  e,ward:heroes.ward,weak:false,pendingDelete:false}
 const {kept,removed}=deal(opening,heroes.hand)
 heroes.hand=kept
 const first={heroes,opening,rng,discard:[],loan:0,perBlock:0,outcome:'active',removed,actionLoss:[]}
 return {deck,first,announcement:intent(opening)}
}

export function prepareQuery(dashboard){
 return prepareChoiceEntry(settleDashboard(dashboard),4,query.maxHp,queryOpening)
}

export function startQuery(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['dashboard','reward','rules','team']))
  throw Error('Neplatný záznam piateho boja')
 return prepareQuery(record.dashboard).start(record.team,record.reward)
}
