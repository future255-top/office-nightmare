// Reproducible v21 inputs for B4.2. No UI, storage or dependency on the B4.1 branch.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import * as campaign from '../../v2/campaign/path.mjs'
import {action,context,outcome,over} from '../../v2/live/combat.mjs'
import {keeperSeed} from './k16-match.mjs'
import {policy} from './k16-run.mjs'

export const upgrades=Object.freeze([...'avghwdupr'])

// The policy chooses actions. The campaign, including the actual payment,
// targeting and end-of-turn resolution, decides their consequences.
export function fight(run,strategy='greedy'){
 assert(['greedy','plan'].includes(strategy))
 const ctx=context(run),rules={...ctx.a,cast:ctx.cast},moves=[]
 let s=structuredClone(run.s)
 function apply(key,aim=0){
  const step=action(ctx,s,key,aim)
  assert(step,'Invalid action '+key+' on deal '+run.seed)
  moves.push([key,aim])
  s=step.after
 }
 while(!over(s)){
  assert(s.turn<=40,'Unfinished deal '+run.seed)
  while(!over(s)&&s.e){
   const choices=strategy==='plan'?ctx.pick(ctx.plans(s),'6').seq:policy(rules,s,'greedy')
   if(!choices.length)break
   for(const [key,aim] of choices)apply(key,aim)
   if(strategy==='plan')break
  }
  if(!over(s))apply('end')
 }
 return {s,moves,result:outcome(s)}
}

// A change to HP also changes the first target, last recipient, signature
// holder and starting HP total. Re-announce with the same shuffle, not just
// the same hand. These synthetic controls never go back to campaign saves.
function control(base,prize,hp){
 const run=structuredClone(base)
 run.prize=prize
 run.s={...context(run).a.begin(1,keeperSeed(run.seed),hp),loan:0}
 run.entry=structuredClone(run.s)
 return run
}

export function keeperControls(seed){
 assert(Number.isSafeInteger(seed)&&seed>0&&seed<=0xffffffff,'Invalid deal')
 const start=campaign.next(campaign.fresh())
 const hydra=campaign.next(campaign.next(campaign.choose(start,'Elixir',seed)))
 assert.equal(hydra.run.s.boss,80)
 const won=fight(hydra.run)
 // The audit cohort is explicitly restricted to three survivors.
 // Never silently skip or replace a losing deal.
 assert(won.result==='win'&&won.s.life.every(Boolean),'Outside intact Hydra cohort: '+seed)
 let reward=campaign.saveTurn(hydra,{...hydra.run,s:won.s})
 for(const step of ['03b','free1','map','03c']){
  assert.equal(reward.phase,step)
  reward=campaign.next(reward)
 }
 assert.equal(reward.phase,'prize1')
 const runs={}
 for(const key of upgrades){
  const entry=campaign.next(campaign.commitReward(reward,0,{kind:'II',key}))
  assert(entry.phase==='keeper'&&campaign.ready(entry)&&entry.claims.length===1)
  assert.equal(entry.run.prize,'+'+key)
  runs[key]=entry.run
 }
 const base=runs.a
 assert.equal(base.s.boss,136)
 for(const key of upgrades)assert.deepEqual(runs[key].s,base.s)
 runs.noUpgrade=control(base,'',base.s.life)
 runs.fullHP=control(base,'+a',base.max)
 runs.fullNoUpgrade=control(base,'',base.max)
 runs.plan=structuredClone(base)
 assert.deepEqual(runs.noUpgrade.s,base.s)
 assert.deepEqual(runs.fullNoUpgrade.s,runs.fullHP.s)
 for(const k of ['hand','pile','discard','rng'])assert.deepEqual(runs.fullHP.s[k],base.s[k])
 return {seed,hydra:won,runs}
}

// Count paired reversals, including cases where a seemingly better option
// loses a deal won by Absolute Value II. A draw never earns a victory.
export function benchmark(first=1,count=500){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 const rows={},near=[0,0,0]
 let changedTarget=0,otherUpgradeWins=0
 for(let seed=first;seed<first+count;seed++){
  const {runs}=keeperControls(seed)
  if(runs.a.s.target[0]!==runs.fullHP.s.target[0])changedTarget++
  const trials=Object.fromEntries(Object.entries(runs).map(([id,run])=>
   [id,fight(run,id==='plan'?'plan':'greedy')]))
  const won=id=>trials[id].result==='win'
  for(const [id,{result,s}] of Object.entries(trials)){
   const row=rows[id]??={win:0,loss:0,draw:0,intact:0,gained:0,lost:0}
   row[result]++
   if(won(id)&&s.life.every(Boolean))row.intact++
   if(won(id)&&!won('a'))row.gained++
   if(!won(id)&&won('a'))row.lost++
  }
  if(!won('a')&&upgrades.some(won))otherUpgradeWins++
  if(trials.a.result==='loss'){
   for(const [i,n] of [2,5,10].entries())if(trials.a.s.boss<=n)near[i]++
  }
 }
 return {first,count,changedTarget,otherUpgradeWins,near,rows}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {rows,...stats}=benchmark()
 console.table(rows)
 console.log(stats)
}
