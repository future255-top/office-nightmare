// Run in a separate process against the pinned engine. No writes to that tree.
import {registerHooks} from 'node:module'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {cohort} from './cohort.mjs'
import {bench} from './bench.mjs'
const [root,folder]=process.argv.slice(2)
const base=pathToFileURL(resolve(root)+'/').href
const {contracts,contract}=await import(base+'v2/live/contracts.mjs')
const {openingTactics}=await import(base+'v2/live/opening-tactics.mjs')
const hidden=['hand','deck','openingHand','pile','discard','rng','nextDraw','future','decision','privateChoice','strategy','seed','memory']
function poison(obj){
 for(const k of hidden)Object.defineProperty(obj,k,{get(){throw Error('Hidden read '+k)}})
 return obj
}
const live={}
for(const name of contracts){
 const row=live[name]={checks:0,hydra:0,keeper:0,redirects:0}
 for(let seed=1;seed<=96;seed++)for(let attempt=0;attempt<3;attempt++)for(let b=0;b<=1;b++){
  const brain=openingTactics(seed,contract(name),attempt)
  for(let turn=1;turn<=6;turn++)for(const blocked of [true,false]){
   function capture(trap){
    const wrap=trap?poison:x=>x
    const s=wrap({b,turn,boss:60,t:(turn-1)%3,late:turn>3,base:15,target:[0],life:[15,30,22],
     ordinary:2,watchTurn:turn,loan:attempt===1?1:0,tactics:wrap({blocked,redirected:turn===3})})
    brain.announce(s,[48,32,28])
    const plan=brain.intent(s,wrap({target:s.target,force:15,forces:s.life.map((_,i)=>s.target.includes(i)?15:0)}),0)
    brain.settle(s,Number(blocked))
    return {plan,tactics:s.tactics,hp:s.boss}
   }
   const x=capture(true)
   assert.deepEqual(x,capture(false))
   if(x.tactics.redirected){
    assert.ok(b===1&&turn!==3&&x.plan.target[0]===1)
    row.redirects++
   }
   if(x.tactics.variant)row[b?'keeper':'hydra']++
   row.checks++
  }
 }
 assert.ok(row.hydra&&row.keeper&&row.redirects)
}
let digest,steps,protocol
globalThis.__bdProof=x=>{
 digest.update(JSON.stringify(x,(_,v)=>v instanceof Set?[...v]:v instanceof Map?[...v]:v)+'\n')
 steps++
 if(x[0]==='final')protocol++
}
registerHooks({load(url,ctx,next){
 const out=next(url,ctx)
 const folder=base+'docs/simulations/b8-campaign/'
 if(!url.startsWith(folder))return out
 let source=out.source.toString()
 function patch(anchor,line){
  assert.equal(source.split(anchor).length,2)
  source=source.replace(anchor,()=>line+'\n'+anchor)
 }
 if(url===folder+'campaign15.mjs'){
  patch('  s=step.state','  globalThis.__bdProof(["play",move,step.state,step.result,skill.count])')
  patch(' const c=skill.count',' globalThis.__bdProof(["end",s,{...stats,memory:null},skill.count,trace])')
 }else if(url===folder+'architect-last.mjs'){
  patch("   if(!h.boss)return result('win')",'   globalThis.__bdProof(["final",s,f,id])')
  patch('  if(trace){settle(h,r.heroes,r.result,trace);','  globalThis.__bdProof(["final",s,f,r])')
 }else return out
 return {...out,source}
}})
const b=await bench(root)
const {greeting}=await import(base+'docs/simulations/b8-campaign/novice.mjs')
const memory={hallucination:[],architect:[]}
for(const x of cohort(folder)){
 if(Object.values(memory).every(a=>a.length===24))break
 let input
 for(const [i,row] of x.rows.entries()){
  const a=memory[row.boss]
  if(!a||row.attempt<2||a.length>=24)continue
  input??=x.inputs()
  const args=input[i],boss=row.stage===14?9:10
  const lines=new Set()
  let first
  for(const hint of [null,{boss,blocked:false},{boss,blocked:true}]){
   args[8]=hint
   lines.add(greeting(boss,hint))
   digest=createHash('sha256');steps=protocol=0
   const {stage,attempt,...expected}=row
   assert.deepEqual(b.replay(args),expected)
   const result={steps,protocol,hash:digest.digest('hex')}
   first??=result
   assert.deepEqual(result,first)
  }
  assert.equal(lines.size,3)
  a.push({index:[x.i,x.j,i],...first})
 }
}
for(const a of Object.values(memory))assert.equal(a.length,24)
assert.ok(memory.architect.some(x=>x.protocol))
console.log(JSON.stringify({live,memory},null,1))
