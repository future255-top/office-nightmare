import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fragmentLoadouts} from '../b6/slots.mjs'
import {challengeCatalog} from '../b6/challenges.mjs'
import {cases} from './measure.mjs'
import {campaign} from './paths.mjs'
import {rebuild} from './ledger.mjs'
import {prepare,equipped} from './fragments.mjs'

export const subset=cases.filter(x=>x.seed%10000<=5)
export function cardRule(id,g){
 if(id==='hydra'||id==='inbox')return {}
 if(id==='keeper')return {keeperTurn:g.turn}
 return {[id+'Rule']:g.rule}
}
function playAll(b,initial,j,returning,verify){
 const plan=prepare(b,j,[],{returning}),available=[[],...fragmentLoadouts({...plan,capacity:3})]
 const trials=[],claims=[]
 const bare={...j,challenges:{...j.challenges,claimed:[]}}
 const simulate=(book,items,goal)=>{
  const rules=goal?cardRule(items[0],goal):{}
  const setup=prepare(b,book,items,{rules,returning})
  const result=equipped(b,initial,setup,{inboxRoute:goal?.route})
  if(!items.length)verify(result)
  return result
 }
 for(const ids of available){
  const trial=simulate(bare,ids)
  trials.push(trial)
  if(ids.length===1){
   const [id]=ids
   for(const g of challengeCatalog[id]){
    if(!j.challenges.claimed.includes(g.id))continue
    const single={...j,challenges:{...j.challenges,claimed:[g.id]}}
    claims.push({goal:g.id,arm:simulate(single,ids,g)})
   }
  }
 }
 return {trials,claims}
}
export function study({seed,rescue}){
 const r=campaign(seed,rescue,'average',{control:true})
 const encounters=[]
 let last
 const j=rebuild(r.rows.at(-1).boss,r.record,{claim:true,visit({b,a,attempt,before}){
  if(b<3||a)return
  const verify=t=>{
   assert.deepEqual(t.life,attempt.final.heroes.team.map(h=>h.hp))
   assert.equal(t.outcome,attempt.final.outcome)
   assert.equal(t.actions,attempt.steps.length)
   assert.equal(t.bossHp,attempt.final.heroes.boss)
  }
  encounters.push({b,...playAll(b,attempt.initial,before,false,verify)})
  last={initial:attempt.initial,verify}
 }})
 // One eligible post-finale return using precisely the original final
 // encounter. Nothing flows back to the story, its HP or deck.
 if(r.completed)encounters.push({b:10,returning:true,...playAll(10,last.initial,j,true,last.verify)})
 return {seed,rescue,encounters}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [dir,start,n]=process.argv.slice(2)
 assert.ok(Number.isInteger(+n)&&Number.isInteger(+start)&&+start>=0&&+start<+n)
 mkdirSync(dir,{recursive:true})
 for(let i=+start;i<subset.length;i+=+n){
  const file=join(dir,i+'.json')
  try{
   writeFileSync(file+'.partial',JSON.stringify(study(subset[i])))
   renameSync(file+'.partial',file)
  }catch(e){console.error(i,subset[i]);throw e}
 }
}
