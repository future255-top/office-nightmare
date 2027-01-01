import assert from 'node:assert/strict'
import {byId} from '../b2-cards.mjs'
import {deal,observeParts} from '../b7-trio.mjs'
import {withMirror} from '../b7-hallucination-entry.mjs'
import {bossIds} from '../b6/fragments.mjs'
import {equipLoadout,initialLoadout} from '../b6/slots.mjs'
import {beginLoadoutBattle,afterModelAction,exchangeLoadoutCard,repeatLoadoutDraw,
 resolveLoadoutTurn,resolveLoadoutMeetingTurn,resolveLoadoutCorrectionTurn} from '../b6/effects.mjs'
import {measureBattle} from '../b6/metrics.mjs'
import {decision} from './play.mjs'
import {models} from './models.mjs'
import {cards} from '../b2-cards.mjs'
import {capture} from '../b6/late-evidence.mjs'
import {ultimateKey} from '../b6/auditor-challenges.mjs'

const owners=new Map(cards.map(c=>[c.key,c.heroId]))
export function evidence(b,s,move,history){
 const [key,target]=move
 const h=s.heroes
 if(key==='mirror'){
  const {openingHand,layout,second}=s.opening
  history.puzzle={openingHand,layout,second,marked:target}
 }else if(!['end','discard','cover'].includes(key)){
  const special=key.startsWith('!')
  const owner=special?Number(key[1]):h.team.findIndex(t=>t.id===owners.get(key))
  const action={owner,key:special?ultimateKey(h.team[owner].id):key}
  if(b===9&&!special)action.extra=models[b].intent(s).extra
  history.actions.push(action)
 }
 if(key==='end'){
  const data=capture(h,s.opening,{...s,...history})
  history.puzzle=null
  history.actions=[]
  return b===8?{audit:data}:{evidence:data}
 }
 return {}
}
// Auditor remembers the last two ability IDs. Translate slot keys in
// both the strikes and the response history without touching the B7 log.
export function response(b,heroes,result){
 if(b!==8||!result?.strike)return result
 const map=key=>key.startsWith('!')?ultimateKey(heroes.team[Number(key[1])].id):key
 const convert=x=>({...x,recent:x.recent.map(map)})
 return {...result,strike:convert(result.strike),after:convert(result.after)}
}

const opponents={}
for(const m of Object.values(models))opponents[m.boss]=await import('../b4/'+m.id+'.mjs')
const find=(step,id)=>step.state.fragments.find(f=>f.id===id)
const ready=(step,id)=>find(step,id)?.triggeredAt===null
const balance=h=>h.team.map(t=>t.hp)
const total=h=>balance(h).reduce((a,b)=>a+b,0)
const req=step=>({battleId:step.state.battleId,campaignId:step.state.campaignId,
 turn:step.heroes.turn,confirmed:true})
function transfer(s,model,step){
 if(!ready(step,'corporate'))return null
 const force=model.intent(s).forces,h=s.heroes.team
 for(const [i,t] of h.entries())if(t.hp&&force[i]>t.shield){
  for(const [k,g] of h.entries())if(g.hp&&g.shield>force[k]){
   return {from:g.id,to:t.id,amount:Math.min(4,g.shield-force[k],force[i]-t.shield)}
  }
 }
 return null
}
// One B3 impact via B6. Deal from the B7 pile only when the casualties
// are known. A reserved Meeting card must not also enter the discard pile.
function impact(b,s,setup,live){
 const model=opponents[b],h=s.heroes
 const carry=ready(live,'meeting')?h.hand[0]:undefined
 const correction=transfer(s,models[b],live)
 let next
 const draw=step=>{
  const discard=s.discard.concat(h.hand.filter(k=>k!==carry))
  if(b===5&&s.removed!==null)discard.push(s.removed)
  next=deal(step.heroes,s.rng,h.pile,discard,!!step.opening,b===3?model.inbox.openingLimit:5)
 }
 const args=[setup,live,model,s.opening]
 const effects={weakPower:s.weakPower??3,perBlock:s.perBlock,redirect:s.redirect??null,
  guard:s.guard,actionLoss:s.actionLoss,lastActor:s.lastActor,cover:s.cover,actions:s.actions,
  ...(b===3?{discard:s.removed??[]}:{})}
 const options={energy:4-s.loan,regen:s.regen}
 let step
 if(correction||carry){
  const request={...req(live),...correction,...(carry?{key:carry}:{})}
  const run=correction?resolveLoadoutCorrectionTurn:resolveLoadoutMeetingTurn
  step=run(...args,request,effects,options,draw).step
  assert.ok(step&&next)
 }else{
  step=resolveLoadoutTurn(...args,effects,options)
  draw(step)
 }
 const {heroes,opening,result}=step
 const t={...next,opening,deck:s.deck,outcome:result.outcome,previousDirect:0}
 if(b>=5)t.previousHero=null
 if(b===3){
  t.removed=null
  if(opening){
   const owners=new Map(s.deck.map(c=>[c.key,byId.get(c.id).heroId]))
   opening.openingHand=heroes.hand.map(id=>({id,owner:heroes.team.findIndex(h=>h.id===owners.get(id))}))
   heroes.round.handLimit=model.inbox.handLimit-opening.spam
  }
 }
 if(b===4)t.blockFirstCombo=result.next.blockFirstCombo
 if(b===5){
  t.actionLoss=[];t.removed=null
  if(opening){
   const x=model.opening(opening,heroes.hand)
   t.removed=x.removed;heroes.hand=x.kept
  }
 }
 if(b===8)t.actions=[]
 if(b===9)t.opening=withMirror(opening,t)
 if(b===10)t.lastActor=null
 return {t,step}
}

export function prepare(b,j,selected,{rules={},returning=false,tag='trial'}={}){
 const {ledger,challenges}=j,{campaignId}=ledger
 const bossId=bossIds[b-1],battleId=campaignId+'/'+tag+'/'+b+'/'+selected.join('+')
 const setup={bossId,battleId,ledger,challenges,capacity:Math.max(1,selected.length),...rules}
 if(returning)setup.encounter={campaignId,bossId,battleId,mode:'challenge'}
 else assert.deepEqual(ledger.owned,bossIds.slice(0,b-1))
 const choice={campaignId,selected,battleId:setup.encounter?.battleId}
 setup.loadout=equipLoadout(setup,initialLoadout(setup),choice,'before-battle').after
 assert.deepEqual(setup.loadout.selected.toSorted(),selected.toSorted())
 return setup
}

// Strategy values and choices are identical to B8.1h. The simulated
// player reacts to actual fragment results without looking into the pile.
export function equipped(b,initial,setup,{style='average',trace=false,inboxRoute}={}){
 const model=models[b],s0=structuredClone(initial),h=s0.heroes
 const stats=k=>Object.fromEntries(h.team.map(t=>[t.id,t[k]]))
 const first=beginLoadoutBattle(setup,h.team.map(t=>t.id),{...h,hp:stats('hp'),maxHp:stats('max')})
 h.energy=first.heroes.energy
 if('e' in s0.opening)s0.opening.e=h.energy
 let live={...first,heroes:h,opening:s0.opening},s=s0
 const moves=[],steps=[],samples=[{step:live}],history={actions:[]}
 const take=step=>{
  samples.push({step})
  live=step
  s={...s,heroes:live.heroes}
 }
 if(ready(live,'inbox')&&h.hand.length){
  const request={...req(live),key:h.hand.at(-1),...(inboxRoute?{route:inboxRoute}:{})}
  const swap=exchangeLoadoutCard(setup,live,request)
  if(swap.step)take(swap.step)
 }
 while(s.outcome==='active'&&moves.length<1024&&s.heroes.turn<=120){
  const move=decision(model,s,style),key=move[0],ultimo=key.startsWith('!')
  moves.push(move)
  const data=trace&&b>=8?evidence(b,s,move,history):{}
  if(key==='end'){
   const {t,step}=impact(b,s,setup,live)
   s=t;live={...step,opening:t.opening}
   if(trace)steps.push({...live,...data,result:response(b,t.heroes,step.result)})
   samples.push({step:live})
   continue
  }
  let parts,caster
  const next=model.step({...s,[observeParts]:(p,h)=>{parts=p;caster=h}},move).state
  delete next[observeParts]
  if(['discard','cover','mirror'].includes(key)){
   s=next;live={...live,heroes:s.heroes,opening:s.opening,activations:[]}
   continue
  }
  const action=afterModelAction(setup,caster?{...live,heroes:caster}:live,next.heroes,ultimo?undefined:key,parts)
  if(!action.heroes.boss){next.outcome='win';next.opening=null}
  else if(action.activations.length&&next.opening){
   const o=next.opening
   next.opening={...o,boss:action.heroes.boss,sh:action.heroes.team.map(t=>t.shield)}
  }
  s=next
  take({...action,opening:next.opening})
  if(trace&&s.outcome==='win')steps.push(live)
  const draw=find(live,'hallucination')?.lastDraw
  if(draw&&ready(live,'hallucination')&&s.outcome==='active'){
   const more=repeatLoadoutDraw(setup,live,{...req(live),sequence:draw.sequence})
   if(more.step)take(more.step)
  }
 }
 const metrics=measureBattle(setup,samples)
 const {selected}=setup.loadout
 return {outcome:s.outcome==='active'?'incomplete':s.outcome,turns:s.heroes.turn,
  hp:total(s.heroes),life:balance(s.heroes),bossHp:s.heroes.boss,actions:moves.length,
  used:Object.fromEntries(selected.map(id=>[id,metrics[id]])),...(trace?{steps,moves,final:s}:{})}
}
