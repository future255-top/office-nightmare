import {isDeepStrictEqual as same} from 'node:util'
import {auditor,start,intent} from './b4/auditor.mjs'
import {modelParty} from './b7-model-entry.mjs'
import {prepareChoiceEntry} from './b7-choice-entry.mjs'
import {settleMeeting} from './b7-meeting-retry.mjs'
import {reviewFor} from './b7-auditor-review.mjs'

export const rules='B7.7a/auditor-entry/model/1'
export function auditorOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==8||board.b!==7||board.turn!==1||board.boss!==auditor.maxHp)
  throw Error('Neplatný vstup do ôsmeho boja')
 const {deck,heroes}=modelParty(entry)
 const opening={...start(board.life),openingLife:[...board.life],sh:heroes.team.map(h=>h.shield),
  e:heroes.energy,weak:false}
 const first={heroes,opening,rng:board.rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening)}
}

export function prepareAuditor(meeting){
 const win=settleMeeting(meeting)
 const stop=prepareChoiceEntry(win,7,auditor.maxHp,auditorOpening)
 return {...stop,review:reviewFor(win,stop)}
}

export function startAuditor(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['meeting','reward','rules','team']))
  throw Error('Neplatný záznam ôsmeho boja')
 return prepareAuditor(record.meeting).start(record.team,record.reward)
}
