import assert from 'node:assert/strict'
import {test} from 'node:test'
import {info,order} from '../../v2/campaign/catalog.mjs'
import {action,context,goal,names} from '../../v2/live/combat.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {abilities,begin,resolveCard,ultimate,endTurn,canUseUltimate} from './b3-abilities.mjs'

test('B3.1 all ten ability pairs match effective profiles and distinguish reserves',()=>{
 assert.deepEqual(Object.keys(abilities).sort(),order.map(n=>n.toLowerCase()).sort())
 for(const name of order){
  const profile=info(name),model=abilities[name.toLowerCase()]
  assert.equal(model.status,profile.action?'live':'provisional')
  for(const key of ['passive','trigger','title','effect'])assert.equal(model[key],profile[key],name+' '+key)
  assert(Object.isFrozen(model))
 }
})

function fromGame(ctx,s){
 const ids=ctx.a.slots.map(i=>names[i].toLowerCase())
 return begin(ids,{hp:Object.fromEntries(ids.map((id,i)=>[id,s.life[i]])),
  boss:s.boss,maxBoss:s.b?136:80,ward:s.ward,fire:s.fire,charge:s.charge,energy:s.e,hand:s.hand})
}
function compare(model,s){
 assert.deepEqual(model.team.map(h=>h.hp),s.life)
 assert.deepEqual(model.team.map(h=>h.shield),s.sh)
 assert.equal(model.boss,s.boss)
 assert.equal(model.ward,s.ward)
 assert.deepEqual(model.fire,s.fire)
 assert.equal(model.energy,s.e)
 assert.equal(model.charge,s.charge)
 assert.equal(model.usedBy,s.fired?model.team[Math.log2(s.fired)].id:null)
}
function finish(ctx,s,model){
 const {forces}=ctx.a.intent(s)
 const incoming=Object.fromEntries(model.team.flatMap((h,i)=>h.hp?[[h.id,forces[i]]]:[]))
 const next=endTurn(model,incoming)
 ctx.advance(s,[])
 compare(next,s)
 return next
}

for(const team of [0,1,2,3]){
 test('B3.1 live formation '+team+' matches every ultimate before and after the boss attack',()=>{
  const ctx=context({team})
  for(const index of [0,1,2])for(const fallen of [false,true]){
   const s=ctx.begin(7)
   s.charge=6
   s.ward=3
   s.fire=[2,3,4]
   s.burn=s.fire.length
   s.life=s.life.map((hp,i)=>i===index?hp:Math.min(hp,12))
   if(fallen){
    s.life[(index+1)%3]=0
    const keep=k=>s.life[ctx.a.owner(k)]>0
    s.hand=s.hand.filter(keep)
    s.pile=s.pile.filter(keep)
    s.target=s.target.filter(i=>s.life[i]>0)
    if(!s.target.length)s.target=[index]
   }
   const state=fromGame(ctx,s),id=state.team[index].id
   assert.equal(abilities[id].target,goal(ctx.a,'!'+index))
   assert.equal(canUseUltimate(state,id),ctx.a.available(s,index))
   const model=ultimate(state,id),after=action(ctx,s,'!'+index).after
   compare(model,after)
   assert.deepEqual(model.team.map(h=>Number(h.id===model.round.heal)),after.recover)
   finish(ctx,after,model)
  }
 })
}

test('B3.1 real deal 7 combines burn, detonation, Ember and last-energy Chronos in order',()=>{
 const ctx=context({}),s=ctx.begin(7)
 const fire=cardRecord('ember-pretazenie'),burst=cardRecord('chrono-prepocet')
 const heated=resolveCard(fromGame(ctx,s),'h',Array(2).fill({type:'ignite',amount:fire.value}))
 const actual=action(ctx,s,'h').after
 compare(heated,actual)
 const result=resolveCard(heated,'u',[{type:'hit',amount:burst.value},{type:'burn',amount:heated.fire.length}])
 compare(result,action(ctx,actual,'u').after)
 assert.equal(s.boss-result.boss,20)
})

test('B3.1 the loan never fires a last-energy hit, including at one energy',()=>{
 const ctx=context({}),s=ctx.begin(1)
 s.e=1
 const loan=cardRecord('chrono-posun')
 const result=resolveCard(fromGame(ctx,s),'r',[{type:'energy',amount:loan.value}])
 compare(result,action(ctx,s,'r').after)
 assert.equal(result.boss,s.boss)
})

test('B3.1 Chronos counts distinct allies, not actions, and spending two on an ultimate adds no passive',()=>{
 const ctx=context({}),s=ctx.begin(8)
 s.charge=4
 const first=resolveCard(fromGame(ctx,s),'v',[{type:'shield',target:'aegis',amount:8}])
 const second=resolveCard(first,'w',[])
 const live=action(ctx,action(ctx,s,'v',0).after,'w').after
 const result=ultimate(second,'chronos')
 compare(result,action(ctx,live,'!1').after)
 assert.equal(result.boss,58)
 assert.equal(result.energy,0)
})

test('B3.1 one complete block suffices for memory, reflection is capped after all hits',()=>{
 const ctx=context({}),s=ctx.begin(7)
 s.charge=6
 s.t=1
 s.target=[0,1,2]
 s.base=8
 const result=ultimate(fromGame(ctx,s),'aegis')
 const after=action(ctx,s,'!0').after
 const next=finish(ctx,after,result)
 assert.equal(next.boss,72)
 assert.equal(next.team[0].shield,1)
})
