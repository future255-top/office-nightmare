import {deliveryCatalog as catalog,startDialogue} from './dialogue.mjs'
import {bosses} from './roster.mjs'
const ids=new Set(catalog.map(x=>x.id))
export const initialMemory=campaignId=>({version:1,campaignId,texts:[],story:[],last:null})
export function readMemory(raw,campaignId){
 if(typeof campaignId!=='string'||!campaignId.trim())throw Error('campaignId')
 const out=initialMemory(campaignId)
 if(raw?.version!==1||raw.campaignId!==campaignId)return out
 if(Array.isArray(raw.texts))out.texts=[...new Set(raw.texts.filter(x=>ids.has(x)))].slice(-48)
 if(Array.isArray(raw.story))out.story=[...new Set(raw.story.filter(x=>bosses.includes(x)))]
 const l=raw.last
 if(l&&bosses.slice(-2).includes(l.boss)&&Number.isSafeInteger(l.attempt)&&l.attempt>0&&typeof l.battleId==='string')
  out.last={boss:l.boss,battleId:l.battleId,attempt:l.attempt,blocked:l.blocked===true}
 return out
}
// Replayable dialogue state is deliberately disconnected from the campaign AI.
export function liveDialogue(options,prior){
 const {campaignId,boss,attempt=1,battleId}=options
 const initial=readMemory(prior,campaignId)
 const memory=structuredClone(initial)
 const previous=initial.last
 const recall=previous?.boss===boss&&previous.attempt+1===attempt&&previous.battleId!==battleId
 const engine=startDialogue({...options,recall:!!(recall&&previous.blocked),timing:options.timing??'reserve'},initial.texts)
 let seq=0,blocked=false
 function advance(input){
  const frame=structuredClone(input)
  if(frame.turn===1&&frame.seq===1&&recall&&previous.blocked&&frame.events.some(e=>e.type==='retry'))
   frame.events.push({type:'recall'})
  const result=engine.advance(frame)
  if(frame.seq<=seq)return result
  seq=frame.seq
  blocked||=frame.events.some(e=>e.type==='blocked')
  memory.texts=engine.history()
  if(frame.outcome&&frame.outcome!=='active'){
   if(frame.outcome==='win'&&(options.mode??'story')==='story'&&!memory.story.includes(boss))memory.story.push(boss)
   memory.last=bosses.slice(-2).includes(boss)?{boss,battleId,attempt,blocked}:null
  }
  return result
 }
 return {advance,memory:()=>structuredClone(memory),save:()=>({version:'live-1',initial,engine:engine.save()})}
}
