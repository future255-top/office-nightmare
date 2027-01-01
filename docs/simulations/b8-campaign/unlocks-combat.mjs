// Observe confirmed B7 moves. Do not execute a second end of turn.
// A timestamp is [boss, attempt, turn, decision] within that attempt.
import assert from 'node:assert/strict'
import {cards} from '../b2-cards.mjs'
import {cardCost} from '../b3-abilities.mjs'
import {hydraIntent} from '../b7-hydra.mjs'
import {keeperIntent} from '../b7-keeper.mjs'
import {canAim} from '../b7-model-cards.mjs'
import {legalMoves} from '../b8/strategies.mjs'
import {models} from './models.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
const commands=new Set(['end','discard','mirror','cover'])
const ultimate=k=>k.startsWith('!')
const spell=k=>!commands.has(k)&&!ultimate(k)
const owner=(s,k)=>ultimate(k)?s.heroes.team[Number(k[1])].id:byKey.get(k).heroId
const tier=(s,k)=>s.deck?s.deck.find(c=>c.key===k).tier:s.upgrade===k?'II':'I'

function passiveTriggers(boss,s,key,{state,result}){
 const h=s.heroes,n=state.heroes,extra=[]
 if(key==='end'){
  if(h.fire.length&&h.team.some(t=>t.id==='ember'&&t.hp)&&!h.round.triggered.includes('ember'))
   extra.push('ember')
  if(state.outcome==='active'){
   if(result.fullBlocks>0&&n.team.some(t=>t.id==='aegis'&&t.hp&&t.shield===1))extra.push('aegis')
   if(n.round.triggered.includes('aurora'))extra.push('aurora')
  }
 }else{
  extra.push(...n.round.triggered.filter(id=>!h.round.triggered.includes(id)))
  if(spell(key)&&owner(s,key)==='chronos'&&h.energy>0&&
    (models[boss]?.cost(s,key)??cardCost(h,key))===h.energy&&n.energy===0)extra.push('chronos')
 }
 return extra
}

// Some boss rules resolve automatically. "Seen" for these means that
// the relevant warning occurred. "Met" requires the actual response.
// A legal aimed move, discard, mirror or door is a concrete player option.
function mechanic(boss,s,plan,moves,move,step){
 const [key,target]=move
 const end=key==='end'
 switch(boss){
  case 1:return [plan.fortify,end&&step.result.interrupted===true]
  case 2:return [plan.name==='Nadčas',end&&!!step.result.strike&&!plan.spread]
  case 3:return [s.removed===null&&plan.hand.maxDiscard>0,key==='discard'&&target.length>0]
  case 4:case 6:{
   const side=([k,t])=>canAim(s,k)&&t!=='boss'&&plan.playerTargets.includes(t)
   return [moves.some(side),key!=='end'&&side(move)]
  }
  case 5:return [plan.healCap>0,end&&step.result.interrupted===true]
  case 7:case 8:return [plan.needed!==null,end&&!!step.result.strike&&plan.needed===0]
  case 9:return [plan.pending,key==='mirror'&&target.length>0]
  case 10:return [plan.pending,key==='cover']
 }
}

export function observeFight(boss,runs,plays,heroes,features,powers){
 assert.equal(runs.length,plays.length)
 let seen=null,met=null,ulti=null,used=null,actions=0
 const passive=new Set(),actors=[]
 const earliest=(feature,field,at)=>{
  const pair=features[feature]??={visible:null,offered:null,used:null}
  pair[field]??=at
 }
 for(const [index,{initial,steps,final}] of runs.entries()){
  const m=models[boss],moves=plays[index]
  assert.equal(steps.length,moves.length)
  actions+=moves.length
  let s=initial
  actors.push(s.heroes.team.map(t=>t.id))
  for(const hero of s.heroes.team)heroes[hero.id].fielded??=[boss,index+1]
  for(const [j,step] of steps.entries()){
   const h=s.heroes,move=moves[j],[key]=move
   const plan=m?m.intent(s):boss===1?hydraIntent(s):keeperIntent(s)
   const legal=m?m.moves(s):Array.from(legalMoves(h))
   const at=[boss,index+1,h.turn,j+1]
   const [available,completed]=mechanic(boss,s,plan,legal,move,step)
   if(available){seen??=at;if(completed)met??=at}
   function observe(k,field){
    if(commands.has(k))return
    const id=owner(s,k),hero=heroes[id]
    if(ultimate(k)){
     if(field==='offered'){
      hero.ultiOffered??=at
      ulti??=at
     }else{
      hero.ultiUsed??=at
      used??=at
     }
     return
    }
    const card=byKey.get(k),level=tier(s,k)
    hero[field]??=at
    earliest(card.effect,field,at)
    if(card.effect==='detonate'&&h.fire.length)earliest('detonateFire',field,at)
    if(card.kind==='additional')earliest('additional',field,at)
    if(level==='II')earliest('rankII',field,at)
    assert.notEqual(level,'III')
    const grant=powers[k+'/'+level]
    if(grant)grant[field]??=at
   }
   for(const k of h.hand)observe(k,'visible')
   for(const [k] of legal)observe(k,'offered')
   if(!commands.has(key))assert.ok(legal.some(([k])=>k===key))
   observe(key,'used')
   for(const id of passiveTriggers(boss,s,key,step)){
    passive.add(id)
    heroes[id].passive??=id==='aurora'?[boss,index+1,step.state.heroes.turn,0]:at
   }
   s=step.state
  }
  assert.deepEqual(s,final)
 }
 return {actions,seen,met,ulti,used,passive:[...passive],lineups:actors.filter((t,i)=>!i||t.join()!==actors[i-1].join())}
}
