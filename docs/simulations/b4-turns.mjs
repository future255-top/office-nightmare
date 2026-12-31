// Offline comparison only. Replay synthetic v21 deals in memory. Give the
// independent boss model neither campaign targets nor the expected answers.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {action,context,dealt,outcome,over} from '../../v2/live/combat.mjs'
import {beforeKeeperDraw,testKeeper} from '../../v2/live/replay.mjs'
import {teams} from '../../v2/campaign/path.mjs'
import {afterHydra,fight,keeperControls} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'

const names=[['Chyba vzorca','Trojitý výdych','Ochrana dát'],['Tlak termínu','Nadčas','Posledný podpis']]
const vector=xs=>Object.freeze(xs.slice())

function announcement(s,move){
 const {target,force,forces,fortify}=move
 const plan={name:names[s.b][s.t],phase:s.b&&s.late?2:1,target:target.slice(),force,forces:forces.slice(),fortify}
 if(s.b){
  plan.signer=move.special==='signature'?s.signer:null
  plan.spread=s.t===1&&s.e===0
 }
 return plan
}

function observe(a,opening,s,cast){
 // Healing must not silently retarget the announced attack. Similarly, the
 // signature follows the caster even when the recipient is someone else.
 const state=Object.freeze({
  turn:s.turn,before:opening.boss,boss:s.boss,ward:s.ward,openingLife:vector(opening.life),
  life:vector(s.life),sh:vector(s.sh),weak:s.weak,e:s.e,
  prev:s.b&&s.t===1?opening.prev:null
 })
 const flame=s.fire[0]??0
 const effects=Object.freeze({
  tick:flame+Number(flame>0&&!s.ignited&&s.life[a.slots.indexOf(2)]>0),
  perBlock:s.echo?4:0,reflectCap:s.reflect?8:0,weakPower:a.up('w')?4:3,
  redirect:s.guard?a.slots.indexOf(0):null,lastActor:cast?.actor??null
 })
 return {cast,state,effects,intent:over(s)?null:announcement(s,a.intent(s))}
}

function response(a,step){
 const {before:s,after:x,strike:hit,stop:blocked,loss}=step
 const result=outcome(x),active=result==='active'
 // The next hand may have already healed someone. Reconcile actual HP with
 // the damage at impact, including caps on lethal hits and no post-KO heals.
 const life=x.life.map((hp,i)=>hp-(active?x.gains[i]:0))
 assert.deepEqual(life,s.life.map((hp,i)=>hp-loss[i]))
 const after={turn:x.turn,boss:x.boss,before:active?x.before:x.boss,ward:x.ward,life,weak:x.weak}
 if(active&&s.b&&s.t===0)after.prev=x.prev
 const strike=step.lethal?null:announcement(s,hit)
 let interrupted=null
 if(strike?.fortify){
  // The next deal clears this flag. Inspect it before announcement on a copy.
  const impact=structuredClone(s)
  a.resolve(impact)
  interrupted=impact.interrupted
  assert.equal(impact.ward,x.ward)
 }
 const fullBlocks=blocked.filter((n,i)=>n>0&&n===hit.forces[i]).length
 return {strike,tick:hit.tick,interrupted,blocked,loss,fullBlocks,echo:hit.echo,reflected:hit.reflected,after,outcome:result}
}

// Each turn starts with an untouched announcement. Record every subsequent
// decision, including a lethal card that leaves no response to resolve.
export function recordTurns(run,moves){
 const ctx=context(run),turns=[]
 let s=run.s,opening,record
 assert(s.turn===1&&s.boss===s.before&&!s.discard.length,'Replay from the initial deal')
 for(const [key,aim=0] of moves){
  assert(!over(s),'Action after combat')
  if(!record){
   opening=s
   record={turn:s.turn,frames:[observe(ctx.a,opening,s,null)],result:null}
   turns.push(record)
  }
  const step=action(ctx,s,key,aim)
  assert(step,'Invalid action '+key+' in turn '+s.turn)
  s=step.after
  if(key==='end'){
   record.result=response(ctx.a,step)
   record=null
  }else{
   const cast={key,id:step.id,actor:step.owner,aim:ctx.a.targeted(key)?aim:null}
   record.frames.push(observe(ctx.a,opening,s,cast))
  }
 }
 assert(over(s),'Incomplete combat')
 return {turns,final:s}
}

export function compareTurn(model,turn,label){
 let point='opening'
 try{
  for(const [i,frame] of turn.frames.entries()){
   const {cast,state,effects,intent}=frame
   if(cast)point='action '+i+' '+cast.key+' by '+cast.actor+' aim '+cast.aim
   assert.deepEqual(model.intent(state,effects),intent)
  }
  if(turn.result){
   point='resolution'
   const {state,effects}=turn.frames.at(-1)
   assert.deepEqual(model.resolve(state,effects),turn.result)
  }
 }catch(error){
  throw new Error(label+' · turn '+turn.turn+' · '+point,{cause:error})
 }
}

// Named counterexamples for which a different order or choice really matters.
// Complete each prefix with the same policy and keep it outside the cohort.
export function probes(){
 const four=keeperControls(4).runs.a,thirteen=keeperControls(13).runs.a
 const signature='u h end u !0 end u h end a g d end a u r v end '
 const overtime='u a v end u !0 end a h w end u g end a h '
 const six=rewardEntries(afterHydra(6).reward,0).runs['*a']
 const cases=[
  ['signature-wg',four,signature+'w g end'],
  ['signature-gw',four,signature+'g w end'],
  ['overtime-one',thirteen,overtime+'end'],
  ['overtime-zero',thirteen,overtime+'v_1 end'],
  ['phase',six,'a g end u !0 end g a end u v w end u a end'],
  ['draw',testKeeper(0),[...beforeKeeperDraw,'end'].join(' ')]
 ]
 return cases.map(([label,run,line])=>{
  const ctx=context(run),moves=line.split(' ').map(item=>{
   const [key,aim=0]=item.split('_')
   return [key,Number(aim)]
  })
  const s=moves.reduce((s,[key,aim])=>action(ctx,s,key,aim).after,run.s)
  const tail=fight({...run,s})
  if(label==='draw')assert.equal(tail.result,'draw')
  return {label,run,reference:{moves:moves.concat(tail.moves),s:tail.s}}
 })
}

export function compareDeals(models,count=500){
 assert(Number.isSafeInteger(count)&&count>=1&&count<=500)
 const totals=()=>({fights:0,turns:0,frames:0,responses:0,cardKills:0,fireKills:0,draws:0})
 const report={hydra:totals(),keeper:totals(),extra:totals(),probes:totals()}
 function replay(run,source,group,reference=fight(run)){
  const id=[source,run.seed,run.team??0,run.prize||'-'].join('/')
  const {turns,final}=recordTurns(run,reference.moves)
  assert.deepEqual(final,reference.s,id)
  const stats=report[group]
  stats.fights++
  for(const turn of turns){
   compareTurn(models[run.s.b],turn,id)
   stats.turns++
   stats.frames+=turn.frames.length
   if(!turn.result)stats.cardKills++
   else{
    stats.responses++
    if(!turn.result.strike)stats.fireKills++
    if(turn.result.outcome==='draw')stats.draws++
   }
  }
 }
 for(let seed=1;seed<=count;seed++){
  const {hydra,runs}=keeperControls(seed)
  replay(dealt(seed,'Elixir'),'hydra','hydra',hydra)
  for(const [key,run] of Object.entries(runs))
   replay(run,key,'keeper',fight(run,key==='plan'?'plan':'greedy'))
 }
 // Keep substitutions, injuries, swaps and the known draw separate from
 // the 13 paired controls. Avoid repeating the original nine upgrades.
 for(const seed of [1,2,13,47,1027,1028]){
  const stress=seed>=1000,policy=stress?'firstTwo':'greedy'
  const {reward}=afterHydra(seed,'Elixir',policy)
  for(const team of [0,1,2,3]){
   const route=stress&&!team?afterHydra(seed,'Oracle',policy).reward:reward
   if(!teams(route).includes(team))continue
   for(const run of Object.values(rewardEntries(route,team).runs)){
    if(!team&&seed<=count&&run.prize.startsWith('+'))continue
    replay(run,'party','extra')
   }
  }
 }
 for(const {label,run,reference} of probes())replay(run,label,'probes',reference)
 return report
}

// Campaign replays assert the original labels too. Story simulations import b4/ directly.
export function loadModels(dir=process.env.B4_MODELS??fileURLToPath(new URL('./b4/v21/',import.meta.url))){
 return Promise.all(['hydra','keeper'].map(id=>import(pathToFileURL(resolve(dir,id+'.mjs')))))
}

// Never silently substitute the campaign for a missing independent model.
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const models=await loadModels(process.argv[2])
 console.log(JSON.stringify(compareDeals(models,Number(process.argv[3]??500)),null,2))
}
