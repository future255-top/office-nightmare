import test from 'node:test'
import assert from 'node:assert/strict'
import {action,cards,context,dealt,over,usable} from '../../v2/live/combat.mjs'
import {teams as teamsFor} from '../../v2/campaign/path.mjs'
import {attackDetails,attackHeader,forecast,previewLine} from '../../v2/live/forecast.mjs'
import {explain} from '../../v2/live/guide.mjs'
import {visibleState} from '../../v2/live/presentation.mjs'
import {beforeKeeperDraw,testKeeper} from '../../v2/live/replay.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
cards()

function position(seed,prize,line){
 const run=prize?rewardEntries(afterHydra(seed).reward,0).runs[prize]:dealt(seed,'Elixir')
 const ctx=context(run)
 for(const op of line.split(' ')){
  const [key,aim=0]=op.split('_')
  run.s=action(ctx,run.s,key,+aim).after
 }
 return {ctx,run}
}

// Compare the forecast to the paid action and actual end turn. Damage is
// measured at impact, before Elixir can heal a survivor on the next deal.
function verify(ctx,s,key=null,aim=0){
 const v=forecast(ctx,s,key,aim)
 assert(v)
 const paid=key?action(ctx,s,key,aim).after:s
 if(over(paid)){
  assert(v.stopped)
  assert.deepEqual(v.target,[])
  assert.deepEqual(v.loss,[0,0,0])
  assert.equal(action(ctx,paid,'end'),null)
  return v
 }
 const hit=action(ctx,paid,'end')
 assert.equal(v.tick,hit.strike.tick)
 assert.equal(v.stopped,hit.lethal)
 assert.deepEqual(v.target,hit.strike.target)
 assert.deepEqual(v.forces,hit.strike.forces??[0,0,0])
 assert.deepEqual(v.blocked,hit.stop)
 assert.deepEqual(v.loss,hit.loss)
 assert.deepEqual(v.loss,paid.life.map((hp,i)=>hp-hit.after.life[i]+hit.gains[i]))
 assert.equal(v.signer,hit.strike.special==='signature'?paid.signer:null)
 assert.equal(v.progress!==null,hit.strike.fortify)
 if(v.progress!==null)assert.equal(v.progress===18,paid.before-hit.after.boss>=18)
 return v
}

test('Cover replaces Weaken: paying the last energy spreads the strike, aim changes the damage',()=>{
 const ui=position(2,'*w','h v d end u !0 end w v_1 d p end u a p end h v_1')
 const {ctx,run}=ui,before=structuredClone(run)
 assert.equal(ctx.a.active('w'),'C')
 assert.deepEqual(attackHeader(ctx.a,run.s),['Nadčas','12 → Chronos'])
 assert.equal(explain({...ui,key:'w'}).forecast,'Po karte · 8 → všetci')
 assert.equal(forecast(ctx,run.s,'w'),null)
 for(const [aim,loss] of [[0,[4,0,8]],[1,[8,0,8]],[2,[8,0,4]]]){
  const v=verify(ctx,run.s,'w',aim)
  assert.deepEqual(v.forces,[8,8,8])
  assert.deepEqual(v.loss,loss)
 }
 assert.deepEqual(run,before)
})

test('Signature follows the caster of the equipped card, not the ally who gets the shield',()=>{
 const ui=position(1,'*w','h a p end u !0 end a h v_1 end u d v_1 end u a r p end')
 const {ctx,run:{s}}=ui
 assert.equal(verify(ctx,s).signer,1)
 for(const [key,name,signer] of [['w','Ember',2],['v','Aegis',0]]){
  assert.equal(previewLine({...ui,key}),'Podpis +8 → '+name)
  for(const aim of ctx.a.indices(s))assert.equal(verify(ctx,s,key,aim).signer,signer)
 }
 assert.equal(previewLine({...ui,key:null}),null)
 assert.equal(previewLine({...ui,key:'v',next:{key:'v',aim:2}}),null)
})

test('Guard redirects Pressure and an Echo in the loan slot pays two energy without issuing a loan',()=>{
 const guard=position(1,'*g','h a p end u !0 end a h v_1 end')
 const {ctx,run:{s}}=guard
 assert.deepEqual(verify(ctx,s).target,[1])
 const v=verify(ctx,s,'g')
 assert.deepEqual(v.target,[0])
 assert.deepEqual(v.blocked,[12,0,0])
 assert.deepEqual(v.loss,[3,0,0])
 const echo=position(1,'*r','h r end u !0 end a r v_1 end u d v_1 end u')
 assert.equal(echo.ctx.a.active('r'),'B')
 assert.equal(explain({...echo,key:'r'}).forecast,'Po karte · 8 → všetci')
 assert.deepEqual(verify(echo.ctx,echo.run.s,'r').loss,[4,8,8])
})

test('Hydra counts only HP lost before fortifying, including the first dose and its passive',()=>{
 for(const [seed,line,key,progress,headline,ward] of [
  [6,'h g end u !0 end d p w r end u a end g w a end u','d',17,'Ochrana dát',11],
  [1,'h a p end g !1 end u','a',18,'Prerušené',0],
  [13,'u a d end g !2 end u','h',18,'Oheň preruší',0]
 ]){
  const {ctx,run:{s}}=position(seed,'',line)
  assert.equal(verify(ctx,s,key).progress,progress)
  const paid=action(ctx,s,key).after
  assert.deepEqual(attackHeader(ctx.a,paid),[headline,progress+'/18'+(ward?' · štít 11':'')])
  assert.equal(action(ctx,paid,'end').after.ward,ward)
 }
 const {ctx,run:{s}}=position(20,'','h v d end u !0 end h d p end u a w end a h v end')
 assert.deepEqual([s.boss,s.fire],[5,[4]])
 assert.equal(verify(ctx,s).tick,5)
 assert.deepEqual(attackDetails(ctx,s),['Horenie','Oheň dorazí bossa ešte pred jeho akciou.'])
 assert.deepEqual(attackHeader(ctx.a,s),['Horenie','Bez útoku'])
})

test('The visible attack stays put during a burn and a delayed direct hit never looks like a burn',()=>{
 const {ctx,run}=position(2,'*w','h v d end u !0 end w v_1 d p end u a p end h v_1')
 const hit=action(ctx,run.s,'end')
 const {state,hp}=visibleState({s:hit.after},hit,hit.tick)
 assert.equal(state.fire.length,1)
 assert.deepEqual(attackHeader(ctx.a,state,hp,hit),['Nadčas','12 → Chronos'])
 const kill=position(20,'','h v d end u !0 end h d p end u a w end a h v end')
 const before={...kill.run.s,fire:[],burn:0}
 const fx=action(kill.ctx,before,'u')
 assert.equal(fx.after.boss,0)
 const visible=visibleState({s:fx.after},fx,0)
 assert.deepEqual(attackHeader(kill.ctx.a,visible.state,visible.hp,fx),attackHeader(kill.ctx.a,before))
})

test('A reflected draw still receives its full strike, invalid selections never forecast',()=>{
 const run=testKeeper(0),ctx=context(run)
 for(const k of beforeKeeperDraw)run.s=action(ctx,run.s,k).after
 const v=verify(ctx,run.s)
 assert(!v.stopped)
 assert.deepEqual(v.loss,run.s.life)
 assert.equal(forecast(ctx,action(ctx,run.s,'end').after),null)
 for(const key of ['end','?','!4'])assert.equal(forecast(ctx,run.s,key),null)
 const ui=position(2,'*w','h v d end u !0 end w v_1 d p end u a p end h v_1')
 for(const aim of [-1,3,'1',null])assert.equal(forecast(ui.ctx,ui.run.s,'w',aim),null)
 const s={...ui.run.s,life:[0,31,11]}
 assert.equal(forecast(ui.ctx,s,'w',0),null)
 assert.equal(previewLine({...ui,key:'w',run:{s:{...s,e:0}}}),null)
})

test('Attack details use screen order and pre-healing losses, including full blocks and lethal overflow',()=>{
 const {ctx,run}=position(2,'*w','h v d end u !0 end w v_1 d p end u a p end h v_1')
 const s=action(ctx,run.s,'w',1).after
 ctx.field={party:[[1232,572],[816,572],[433,572]]}
 const before=structuredClone(s)
 assert.deepEqual(attackDetails(ctx,s),['Strata HP · bonus +3 už započítaný','Ember −8 · Chronos blok · Aegis −8'])
 assert.deepEqual(s,before)
 const sign=position(1,'*w','h a p end u !0 end a h v_1 end u d v_1 end u a r p end')
 assert.equal(attackDetails(sign.ctx,sign.run.s)[1],'Aegis −4 (pád) · Chronos −19 · Ember −7 (pád)')
 const fire=position(13,'','u a d end g !2 end u h')
 assert.equal(attackDetails(fire.ctx,fire.run.s)[1],'Horenie preruší obnovu štítu.')
 const interrupted=position(1,'','h a p end g !1 end u a')
 assert.equal(attackDetails(interrupted.ctx,interrupted.run.s)[1],'Hydra v tomto ťahu nezíska nový štít.')
})

test('B4 reference checks each legal next card, ally and ultimate along four Keeper lineups and Hydra',t=>{
 const teams=new Set(),casts=new Set(),ults=new Set(),rewards=new Set()
 let runs=0,steps=0,checks=0,aims=0
 function replay(run,strategy){
  runs++
  const ctx=context(run),{a}=ctx
  let s=run.s
  for(const [move,aim] of fight(run,strategy).moves){
   steps++
   const original=structuredClone(s)
   verify(ctx,s)
   checks++
   for(const key of [...s.hand,...a.indices(s).map(i=>'!'+i)]){
    if(!usable(ctx,s,key))continue
    if(key[0]==='!')ults.add(a.slots[+key[1]])
    else casts.add(a.active(key))
    const targeted=a.targeted(key)
    for(const i of targeted?a.indices(s):[0]){
     verify(ctx,s,key,i)
     checks++
     if(targeted)aims++
    }
   }
   assert.deepEqual(s,original)
   s=action(ctx,s,move,aim).after
  }
  assert(over(s))
 }
 for(const seed of [1,2,13,47,1027,1028]){
  const opening=seed<1000?'greedy':'firstTwo'
  replay(dealt(seed,'Elixir'),opening)
  const {reward}=afterHydra(seed,'Elixir',opening)
  for(const team of [0,1,2,3]){
   // If a substitution is mandatory the original party is available
   // only through one of the six routes without a playable substitute.
   const source=team===0&&seed>=1000?afterHydra(seed,'Oracle',opening).reward:reward
   if(!teamsFor(source).includes(team))continue
   teams.add(team)
   for(const run of Object.values(rewardEntries(source,team).runs)){
    rewards.add(team+run.prize)
    replay(run,'greedy')
   }
  }
 }
 assert.equal(teams.size,4)
 assert.equal(rewards.size,51)
 assert.equal(runs,278)
 assert.equal(ults.size,4)
 // The fourth cards of Aegis, Chronos and Ember can replace a starter.
 // Elixir herself cannot receive the Hydra reward.
 assert.deepEqual([...casts].sort(),[...'vgdaruwhpltxABC'].sort())
 t.diagnostic(JSON.stringify({runs,steps,checks,aims,teamRewards:rewards.size}))
})
