// Acceptance check for B8.2b on Hydra only. Drive the original v21 combat
// engine from the committed moves. Never derive an expected offer from B8.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {action,context,dealt,outcome,usable} from '../../v2/live/combat.mjs'
import {cards} from './b2-cards.mjs'
import {parts,planRange} from './b8-batches/batches.mjs'
import {openMeasurement} from './b8-batches/checkpoints.mjs'
import {analyzeUsage} from './b8-card-usage/usage.mjs'
import {compareSamples} from './b8-card-usage/compare-samples.mjs'

const players=['beginner','attacker','defender','average','experienced','expert']
const party=['aegis','chronos','ember']
const spells=cards.filter(c=>c.kind==='base'&&party.includes(c.heroId))
const ids=new Map(spells.map(c=>[c.key,c.id]))
const perHero=make=>Object.fromEntries(party.map(id=>[id,make()]))
const rate=(a,b)=>b?a/b:null

function counters(){
 return {fights:0,turns:0,decisions:0,cardUses:0,ultimateUses:0,
  ends:{total:0,noEnergy:0,withEnergyAndMove:0,withEnergyNoMove:0},
  validationTargets:perHero(()=>0),
  ultimates:perHero(()=>({opportunityFights:0,opportunityTurns:0,uses:0})),
  cards:Object.fromEntries(spells.map(c=>[c.id,{handTurns:0,opportunityTurns:0,playedTurns:0,uses:0}]))}
}

function offers(ctx,s){
 const options=[]
 for(const k of s.hand){
  if(!usable(ctx,s,k))continue
  if(ctx.a.targeted(k))s.life.forEach((hp,i)=>{if(hp)options.push([k,i])})
  else options.push([k,0])
 }
 for(let i=0;i<3;i++)if(usable(ctx,s,'!'+i))options.push(['!'+i,0])
 return options
}

function countFight(row,seed,id,totals,finish){
 const label=id+' / '+seed
 const {record}=row
 assert.deepEqual([record.seed,record.rescue,row.strategy],[seed,'elixir',id],label)
 const {trace}=analyzeUsage(record,{details:true})
 const run=dealt(seed,'Elixir'),ctx=context(run)
 let s=run.s
 const held=new Set(),available=new Set(),played=new Set(),ready=party.map(()=>new Set())
 let used=0
 assert.equal(trace.length,record.moves.length,label)
 for(const [index,move] of record.moves.entries()){
  const [key,aim]=move
  const options=offers(ctx,s)
  assert.deepEqual(trace[index],{index:index+1,turn:s.turn,energy:s.e,charge:s.charge,
   hand:s.hand,options,move},label+' / '+(index+1))
  const next=action(ctx,s,key,aim)
  assert.ok(next,label)
  // Count a set of (turn, card) pairs across the entire fight. Targets
  // and a second chance to play a card cannot inflate its denominator.
  const mark=k=>s.turn+'/'+k
  for(const k of s.hand)held.add(mark(k))
  for(const [k] of options){
   if(ids.has(k))available.add(mark(k))
   else ready[Number(k[1])].add(s.turn)
  }
  if(key==='end'){
   totals.ends.total++
   if(!s.e)totals.ends.noEnergy++
   else if(options.length)totals.ends.withEnergyAndMove++
   else totals.ends.withEnergyNoMove++
  }else if(ids.has(key)){
   totals.cards[ids.get(key)].uses++
   totals.cardUses++
   played.add(mark(key))
   if(key==='v')totals.validationTargets[party[aim]]++
   if(outcome(next.after)==='win'){
    finish.cardWins++
    if(options.some(([k])=>ids.has(k)&&k!==key))finish.withAlternative++
   }
  }else{
   totals.ultimates[party[next.owner]].uses++
   totals.ultimateUses++
   used++
  }
  // Beginner always takes the first affordable card before any ultimate.
  if(id==='beginner'&&options.some(([k])=>k.startsWith('!'))){
   assert.ok(ids.has(key),label)
   assert.deepEqual(move,options[0],label)
  }
  s=next.after
 }
 assert.equal(outcome(s),'win',label)
 assert.deepEqual([row.outcome,row.turns,row.life,row.boss],['win',s.turn,s.life,s.boss],label)
 assert.equal(used,id==='beginner'?0:1,label)
 for(const [i,turns] of ready.entries()){
  assert.ok(turns.size,label)
  const ult=totals.ultimates[party[i]]
  ult.opportunityFights++
  ult.opportunityTurns+=turns.size
 }
 for(const [set,field] of [[held,'handTurns'],[available,'opportunityTurns'],[played,'playedTurns']])
  for(const pair of set)totals.cards[ids.get(pair.split('/')[1])][field]++
 totals.fights++
 totals.decisions+=record.moves.length
 totals.turns+=s.turn
}

function checkSample(sample,directory,id,first,last){
 const plan=planRange(first,last,7)
 assert.deepEqual(sample.plan,plan)
 const store=openMeasurement({directory,id,plan})
 const countersByPlayer=Object.fromEntries(players.map(p=>[p,counters()]))
 const finishers=Object.fromEntries(players.map(p=>[p,{cardWins:0,withAlternative:0}]))
 let seed=first
 for(const part of parts(plan)){
  for(const row of store.load(part)){
   assert.equal(row.seed,seed)
   for(const p of players)countFight(row[p],seed,p,countersByPlayer[p],finishers[p])
   seed++
  }
 }
 assert.equal(seed,last+1)
 assert.deepEqual(finishers,sample.finishers)
 const combined={fights:0,decisions:0,cardUses:0,ultimateUses:0,ends:0}
 for(const p of players){
  const expected=countersByPlayer[p],actual=sample.usage.strategies[p]
  for(const c of Object.values(expected.cards))c.usageRate=rate(c.playedTurns,c.opportunityTurns)
  for(const u of Object.values(expected.ultimates))u.usageRate=rate(u.uses,u.opportunityTurns)
  for(const [k,v] of Object.entries(expected))assert.deepEqual(actual[k],v,p+' / '+k)
  assert.deepEqual(actual.outcomes,{win:last-first+1,loss:0,draw:0})
  for(const field of Object.keys(combined))
   combined[field]+=field==='ends'?expected.ends.total:expected[field]
 }
 for(const [field,n] of Object.entries(combined))assert.equal(sample.usage[field],n,field)
 return combined
}

export function auditCardUsage(){
 const root=mkdtempSync(join(tmpdir(),'office-b8-usage-'))
 try{
  const a=mkdtempSync(join(root,'reference-')),b=mkdtempSync(join(root,'independent-'))
  const {reference,independent,contrasts}=compareSamples(a,b)
  assert.deepEqual(contrasts.map(c=>[c.key,c.high,c.low]),
   [['g','defender','expert'],['r','experienced','average']])
  const ref=checkSample(reference,a,'hydra-u2',1,100)
  const other=checkSample(independent,b,'hydra-u3',10001,10200)
  assert.deepEqual(ref,{fights:600,decisions:13301,cardUses:9858,ultimateUses:500,ends:2943})
  assert.deepEqual(other,{fights:1200,decisions:26855,cardUses:19900,ultimateUses:1000,ends:5955})
  return {reference:ref,independent:other}
 }finally{
  rmSync(root,{recursive:true,force:true})
 }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(auditCardUsage()))
