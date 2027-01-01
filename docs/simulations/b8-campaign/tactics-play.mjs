// B8.2j · All variants use the ordinary B7 legal moves and transitions.
// Only action selection and observation differ. No simulated future deal.
import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
import {byId} from '../b2-cards.mjs'
import {limits,cardCost} from '../b3-abilities.mjs'
import {modelMoves} from '../b7-model-moves.mjs'
import {canAim} from '../b7-model-cards.mjs'
import {models} from './models.mjs'
import {decision,score} from './play.mjs'

const end=['end']
const ulti=k=>k.startsWith('!')
const sum=a=>a.reduce((x,y)=>x+y,0)
const side={filter:['filter','dax'],dax:['dax','filter'],records:['batch1','batch2']}
const bonusKeys=['d','Nexus-2','B','Oracle-1','u','x','Hex-2','!chronos','!hex']
const bonus=(h,k)=>ulti(k)?'!'+h.team[Number(k[1])].id:k
const price=(h,key)=>ulti(key)?limits.cost:cardCost(h,key)
const add=(m,key,n=1)=>m[key]=(m[key]??0)+n

// The ranking of attack cards is identical before redirecting the chosen
// strike. A support target is never replaced with an attack target.
function focus(m,s,legal,policy){
 const [style,target]=policy.split('/')
 const onBoss=legal.filter(([k,t])=>!canAim(s,k)||t==='boss')
 const move=decision(m,s,style,onBoss)
 if(!side[target]||move[1]!=='boss')return move
 const t=side[target].find(x=>legal.some(([k,a])=>k===move[0]&&a===x))
 return t?[move[0],t]:move
}

function value(m,s,policy){
 let v=score(m,s,'average')
 if(!s.heroes.boss)return v
 const p=m.intent(s)
 if(policy==='pairs'&&p.interrupted)v+=40
 if(['vote','block'].includes(policy))v-=26*(p.needed??0)
 if(policy==='block'&&p.missingShield===0)v+=42
 if(['shields','audit'].includes(policy)){
  v-=10*(p.needed??0)+3*sum(p.stripped)
  if(policy==='audit')v-=50*p.repeats
 }
 return v
}

// Only the first move is executed. Do not rank continuations after any
// change to the draw pile or an unexpected change to the visible hand.
function planned(m,s,legal,policy){
 if(m.boss===5&&!m.intent(s).healCap)return decision(m,s,'average',legal)
 let choice=end,best=-Infinity
 const h=s.heroes
 for(const move of legal){
  const next=m.step(s,move).state,a=next.heroes
  let v=value(m,next,policy)
  if(a.boss&&move[0]!=='Oracle-3'&&a.pile.length===h.pile.length&&a.hand.length===h.hand.length-Number(!ulti(move[0]))){
   for(const action of m.moves(next)){
    const after=m.step(next,action).state
    v=Math.max(v,value(m,after,policy))
   }
  }
  if(v>best){best=v;choice=move}
 }
 // No voluntary pass in case of a tie. Avoid another finding when all
 // alternatives repeat and even a second action cannot justify a repeat.
 if(policy==='audit'&&legal.length&&legal.every(([k])=>m.intent(s).recent.includes(k))&&
    best<value(m,s,policy))return end
 return choice
}

export function chooseTactic(m,s,policy,legal=m.moves(s)){
 if(!legal.length)return end
 if(policy==='hold'){
  // Stress control only. Keep at least two energy through turns 1–2.
  // On the third, prefer a surcharge that makes the ultimate payable now.
  const h=s.heroes
  if(h.turn<=2)return focus(m,s,legal.filter(([k])=>m.cost(s,k)<=h.energy-2),'average/boss')
  const useful=legal.find(([k])=>!ulti(k)&&!h.usedBy&&h.charge+price(h,k)<limits.charge&&
   h.charge+m.cost(s,k)>=limits.charge&&h.energy-m.cost(s,k)>=limits.cost)
  if(useful)return useful
  if(h.turn===3&&legal.some(([k])=>ulti(k)))return legal.find(([k])=>ulti(k))
  return focus(m,s,legal,'average/boss')
 }
 if(m.boss===4||m.boss===6)return focus(m,s,legal,policy)
 if(policy==='average')return decision(m,s,'average',legal)
 // Match the two B7.7d reference policies including first announced ally.
 if(policy==='first'||policy==='last'){
  const ready=legal.find(([k])=>ulti(k))
  if(ready)return ready
  const key=legal.at(policy==='last'?-1:0)[0]
  if(byId.get(s.deck.find(c=>c.key===key).id).target==='ally')return [key,m.intent(s).target[0]]
  return legal.find(([k])=>k===key)
 }
 return planned(m,s,legal,policy)
}

const eventKey=(turn,k)=>turn+'/'+k
function dashboard(s,move,legal,step,data,once){
 const h=s.heroes
 if(step.result?.next.blockFirstCombo)add(data,'blocks')
 if(!s.blockFirstCombo)return
 const counted=new Set()
 for(const act of legal){
  const key=bonus(h,act[0])
  if(!bonusKeys.includes(key))continue
  if(!counted.has(key)){once('payable/'+key,eventKey(h.turn,key));counted.add(key)}
  // Ask the real card transition whether the bonus would be lost NOW.
  // Never apply a shadow move to the run or to a later decision.
  if(models[4].step(s,act).blockedCombo)once('possible/'+key,eventKey(h.turn,key))
 }
 if(step.blockedCombo){
  const key=bonus(h,step.blockedCombo)
  assert.ok(bonusKeys.includes(key))
  add(data,'blocked/'+key)
  add(data,'blocked')
 }else if(move[0]==='end'||step.state.outcome!=='active')add(data,'expired')
}

function sas(s,move,legal,step,data,once){
 const h=s.heroes,[key]=move
 const current=new Set(legal.map(m=>m[0]))
 if(s.opening.overflow!==null){
  once('feeTurns',h.turn)
  const base=new Set(modelMoves(s).map(m=>m[0]))
  const missing=[...base].filter(k=>!current.has(k))
  if(missing.length){
   once('blockedTurns',h.turn)
   for(const k of missing){
    assert.ok(!ulti(k)&&models[6].cost(s,k)>h.energy)
    once('blockedCards',eventKey(h.turn,k))
   }
   if(!legal.length)once('forcedEnd',h.turn)
  }
 }
 if(!h.usedBy){
  const regular=data.baseCharge??0
  if(regular<limits.charge&&h.charge===limits.charge){
   data.fasterCharge=1
   if(legal.some(([k])=>ulti(k)))data.earlierUltimate=1
   if(ulti(key))data.earlierUse=1
  }
  if(key!=='end'&&!ulti(key))add(data,'baseCharge',price(h,key))
 }
 if(key!=='end'&&step.price>price(h,key))add(data,'paid',step.price-price(h,key))
}

function response(b,r,data){
 // A lethal end-of-turn fire tick cancels an attack and its rule.
 const p=r.strike
 if(!p)return
 add(data,'replies')
 if(b===5&&p.healCap){
  add(data,'rollback')
  if(p.interrupted)add(data,'cancelled')
  if(r.healed){add(data,'healing');add(data,'healed',r.healed)}
 }
 if(b===7){
  if(p.needed!==null){add(data,'votes');if(!p.needed)add(data,'quorum')}
  if(p.missingShield!==null){add(data,'debate');if(r.fullBlocks)add(data,'complete')}
 }
 if(b===8){
  add(data,'repeats',p.repeats)
  if(p.spread){
   add(data,'evidence')
   if(!p.needed)add(data,'met')
   add(data,'stripped',sum(r.stripped))
  }else if(p.name==='Záverečná správa')add(data,'reportBonus',p.bonus)
 }
}

export function duel(m,initial,policy){
 const data={},seen=new Set(),moves=[]
 if(m.boss===6)assert.equal(initial.heroes.charge,0)
 function once(key,id){
  const token=key+':'+id
  if(!seen.has(token)){seen.add(token);add(data,key)}
 }
 let s=initial,turns=0
 while(s.outcome==='active'&&s.heroes.turn<=120&&moves.length<1024){
  turns=s.heroes.turn
  const legal=m.moves(s),move=chooseTactic(m,s,policy,legal)
  assert.ok(move[0]==='end'||legal.some(x=>same(x,move)))
  const step=m.step(s,move)
  if(m.boss===4)dashboard(s,move,legal,step,data,once)
  if(m.boss===6)sas(s,move,legal,step,data,once)
  if(step.result)response(m.boss,step.result,data)
  if(step.hits){
   for(const hit of step.hits)if(hit.target!=='boss'){
    add(data,'sideHits')
    add(data,'sideDamage',hit.lost)
   }
  }
  s=step.state
  moves.push(move)
 }
 const outcome=s.outcome==='active'?'incomplete':s.outcome
 if(m.boss===4&&outcome!=='incomplete')
  assert.equal(data.blocks??0,(data.blocked??0)+(data.expired??0))
 if(m.boss===6)delete data.baseCharge
 return {policy,outcome,turns,hp:sum(s.heroes.team.map(h=>h.hp)),bossHp:s.heroes.boss,data,moves}
}
