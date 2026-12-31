import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {hallucination,start,intent,offer} from './b4/hallucination.mjs'
import {modelParty} from './b7-model-entry.mjs'
import {prepareChoiceEntry} from './b7-choice-entry.mjs'
import {settleAuditor} from './b7-auditor-retry.mjs'

export const rules='B7.8a/hallucination-entry/model/1'

// Derive a repeatable puzzle without drawing another card or advancing
// the arena generator. Snapshot the equipped keys, never original slots.
export function withMirror(opening,{heroes,deck,rng}){
 if(!opening||(opening.turn-1)%hallucination.cycle.length!==0)return opening
 const openingHand=heroes.hand.map(key=>{
  const id=byId.get(deck.find(c=>c.key===key).id).heroId
  return {key,owner:heroes.team.findIndex(h=>h.id===id)}
 })
 const layout=(rng^Math.imul(opening.turn,0x9e3779b1))>>>0
 return {...opening,openingHand,layout,second:(opening.turn-1)%60}
}

export function hallucinationOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==9||board.b!==8||board.turn!==1||board.boss!==hallucination.maxHp)
  throw Error('Neplatný vstup do deviateho boja')
 const {deck,heroes}=modelParty(entry),rng=board.rng
 const opening=withMirror({...start(board.life),openingLife:[...board.life],
  sh:heroes.team.map(h=>h.shield),e:heroes.energy,weak:false},{heroes,deck,rng})
 const first={heroes,opening,rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening),puzzle:offer(opening)}
}

export function prepareHallucination(auditor){
 return prepareChoiceEntry(settleAuditor(auditor),8,hallucination.maxHp,hallucinationOpening)
}
export function startHallucination(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['auditor','reward','rules','team']))
  throw Error('Neplatný záznam deviateho boja')
 return prepareHallucination(record.auditor).start(record.team,record.reward)
}
