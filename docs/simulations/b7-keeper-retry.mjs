// Offline decision log. B5 owns prices, recovery and tickets, B7 plays
// the moves. The log cannot supply a board, health, a win or a refund.
import {isDeepStrictEqual as same} from 'node:util'
import {routeFor} from './b1-routes.mjs'
import {cards,byId} from './b2-cards.mjs'
import * as keeper from './b4/keeper.mjs'
import {createRewards,withHealth,applyBattle,prepareTeam} from './b5/rewards.mjs'
import {beginAttempt,stepAttempt,reviseAttempt} from './b5/retry.mjs'
import {liveParty} from './b5/returns.mjs'
import {arena} from './k211-loan.mjs'
import {party} from './b7-trio.mjs'
import {replayHydra} from './b7-hydra.mjs'
import {rules as entryRules,keeperOpening} from './b7-keeper-entry.mjs'
import {keeperBattle,stepKeeper} from './b7-keeper.mjs'

export const rules='B7.1f/keeper/v21/1'
const byKey=new Map(cards.map(c=>[c.key,c]))
const life=state=>state.heroes.team.map(h=>h.hp)
function fields(value,...keys){
 if(!value||typeof value!=='object'||Array.isArray(value)||!same(Object.keys(value).sort(),keys.sort()))
  throw Error('Neplatné polia záznamu')
}
function required(step){
 if(!step.result)throw Error('B5 · '+step.reason)
 return step
}

function orderFor(campaignNo,team,reward){
 const swap=reward?.kind==='NEW'
 fields(reward,'kind','key',...(swap?['replace']:[]))
 const card=byKey.get(reward.key),base=byKey.get(reward.replace)
 if(swap?card?.kind!=='additional'||base?.kind!=='base':reward.kind!=='II'||card?.kind!=='base')
  throw Error('Neplatná odmena po Hydre')
 const order={campaignNo,team,cardId:card.id,tier:swap?'I':'II'}
 if(swap)order.replace=base.id
 return order
}

function start(campaignNo,entry){
 fields(entry,'rules','hydra','team','reward')
 if(entry.rules!==entryRules)throw Error('Neplatná verzia vstupu')
 const {hydra,team,reward}=entry
 const {final,rescue}=replayHydra(hydra)
 if(final.outcome!=='win')throw Error('Keeper vyžaduje víťazstvo nad Hydrou')
 const {seed}=hydra
 const won=required(applyBattle(withHealth(createRewards(campaignNo,'choice')),
  {type:'confirm',outcome:'win',campaignNo,boss:1,seed,participants:[...party]},
  {life:life(final),rescued:rescue}))
 const order=orderFor(campaignNo,team,reward)
 const paid=required(prepareTeam(won.state,{type:'confirm',campaignNo,boss:1,roster:'v21',team,orders:[order]}))
 const hp=team.map(id=>paid.state.health[id].hp)
 const board=arena('B7',1,{boss:1,team:liveParty(team),prize:'',hp}).begin(seed)
 return required(beginAttempt(paid.state,{campaignNo,boss:2,seed,team},board))
}

// A swap leaves the physical slot untouched. The B2 catalog and the v21
// shuffle list Aegis's cards in different orders, so match by key.
function opening({battle:{team},board,deck,max}){
 const active=new Map(deck.map(({slot,id})=>[slot,byId.get(id).key]))
 const changed=deck.filter(c=>c.tier==='II'||active.get(c.slot)!==c.slot)
 if(changed.length!==1)throw Error('Očakáva sa jediná odmena po Hydre')
 const {slot,tier}=changed[0],key=active.get(slot)
 const reward=tier==='II'?{kind:'II',key}:{kind:'NEW',key,replace:slot}
 const stats=values=>Object.fromEntries(team.map((id,i)=>[id,values[i]]))
 const first=keeperOpening(team,stats(board.life),stats(max),board,k=>active.get(k))
 return keeperBattle({first,reward})
}

function revise(state,event,type){
 fields(event,'type','ticket','team','reward')
 if(event.type!=='revise')throw Error('Neplatná zmena voľby')
 const {ticket,team,reward}=event
 const order=orderFor(state.economy.campaignNo,team,reward)
 return required(reviseAttempt(state,{type,ticket,team,order}))
}

function replay(record,model){
 fields(record,'rules','campaignNo','entry','events')
 if(record.rules!==rules||!Array.isArray(record.events))throw Error('Neplatný záznam pokusov')
 const {campaignNo,entry,events}=record
 let current=start(campaignNo,entry)
 const attempts=[]
 function begin(){
  const initial=opening(current.result)
  attempts.push({initial,steps:[],final:initial})
 }
 begin()
 for(const event of events){
  const {state,result}=current
  if(event?.type==='play'){
   fields(event,'type','ticket','from','moves')
   const attempt=attempts.at(-1)
   if(state.phase!=='active'||!same(event.ticket,result.ticket)||event.from!==attempt.steps.length)
    throw Error('Neaktuálny pokus alebo poradie akcií')
   if(!Array.isArray(event.moves)||!event.moves.length)throw Error('Chýbajú akcie')
   for(const move of event.moves){
    const step=stepKeeper(attempt.final,move,model)
    attempt.steps.push(step)
    attempt.final=step.state
   }
   const {outcome}=attempt.final
   if(outcome==='active')continue
   const report=outcome==='win'?{life:life(attempt.final),rescued:routeFor(entry.hydra.rescue)[1]}:undefined
   current=required(stepAttempt(state,{type:outcome,ticket:result.ticket},report))
  }else if(event?.type==='retry'){
   fields(event,'type','ticket')
   current=required(stepAttempt(state,event))
  }else{
   current=revise(state,event,'confirm')
  }
  // Draws restart immediately. Losses need an explicit retry or revision.
  if(current.state.phase==='active')begin()
 }
 return {state:current.state,ticket:current.result.ticket??null,attempts}
}

export function replayAttempts(record,model=keeper){
 const {state,ticket,attempts}=replay(record,model)
 return {phase:state.phase,economy:state.economy,ticket,attempts}
}

export function previewChange(record,decision,model=keeper){
 const {state}=replay(record,model)
 return opening(revise(state,decision,'preview').result)
}
