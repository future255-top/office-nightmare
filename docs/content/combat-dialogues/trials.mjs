// Synthetic opportunities only. No combat, card draw, damage calculation or payout.
import assert from 'node:assert/strict'
import {startDialogue,restoreDialogue,catalog} from './dialogue.mjs'
import {bosses,heroes,required,phases} from './roster.mjs'
import {pairLines} from './pairs.mjs'
import {powers} from './story.mjs'
const teams=[]
for(let i=0;i<8;i++)for(let j=i+1;j<9;j++)for(let k=j+1;k<10;k++)teams.push([heroes[i],heroes[j],heroes[k]])
const byId=new Map(catalog.flatMap(x=>x.lines.map(y=>[y.id,x])))
const stat=()=>({runs:0,boss:0,hero:0,pair:0,normalBoss:0,normalHero:0})
function input(config,t,n){
 const {boss,party,attempt,battleId,seed}=config
 const phase=phases(boss)===1?1:t>=Math.ceil(n*0.72)&&boss==='architect'?3:t>=Math.ceil(n/2)?2:1
 const alive=party.slice(0,3-Number(t>4&&seed%3===0)-Number(t>8&&seed%7===0))
 const [a,b]=alive
 const pair=pairLines.find(x=>[a,b].includes(x.first)&&[a,b].includes(x.last))
 const events=[]
 const offer=(type,body={})=>events.push({type,...body})
 if(t===1)offer(attempt===1?'open':'retry')
 if(t===2)offer('firstHit',{actor:a,amount:2})
 if(t===3&&pair)offer('combo',{...pickPair(pair),actor:pair.last})
 if(t===4)offer('blocked')
 if(t===Math.ceil(n/2))offer(boss==='hydra'?'cycle':'phase')
 if(t===5&&required[boss]&&alive.includes(required[boss])){
  const actor=required[boss]
  offer('powerUsed',{actor,power:powers[actor]})
 }
 if(t===6&&b)offer('protect',{actor:a,target:b,amount:1})
 if(t===7){
  if(phase===3)offer('support',{ally:heroes.find(h=>!party.includes(h))})
  else offer('denied',{mechanic:catalog.find(x=>x.boss===boss&&x.mechanic).mechanic})
 }
 if(t===8)offer('ultimate',{actor:a})
 if(t===9)offer('critical')
 if(t>9)offer('heavy',{amount:5,actor:a})
 if(t>2)offer('strike',{amount:2})
 if(t>1)offer('hit',{actor:a,amount:4})
 if(t>3)offer('danger',{target:a})
 const outcome=t<n?'active':seed%11===0?'loss':seed%17===0?'draw':'win'
 return {seq:t,turn:t,battleId,phase,alive:['loss','draw'].includes(outcome)?[]:alive,events,outcome,blocked:config.tutorial&&t===2}
}
const pickPair=({first,last,combo})=>({first,last,combo})
export function trials(){
 const totals={short:stat(),ordinary:stat(),long:stat(),tutorial:stat()}
 const reached=new Set(),sizes=new Set()
 let restored=0,retries=0
 for(const [i,party] of teams.entries())for(const [j,boss] of bosses.entries()){
  let memory=[],opening=null
  for(const attempt of [1,2]){
   const seed=i*15+j+1
   const tutorial=seed%13===0
   const n=[4,5,7,8,9,10,11,12,15,18][(i+j+attempt)%10]
   sizes.add(n)
   const config={boss,party,attempt,seed,battleId:seed+'-'+attempt,tutorial,
    mode:required[boss]&&!party.includes(required[boss])?'free':'story'}
   const result=totals[tutorial?'tutorial':n<7?'short':n<=12?'ordinary':'long']
   let state=startDialogue(config,memory)
   const reference=startDialogue(config,memory)
   const spoken=new Set(),situations=new Set()
   let last=-2,b=0,h=0,p=0
   for(let t=1;t<=n;t++){
    const f=input(config,t,n)
    const out=state.advance(f)
    assert.deepEqual(out,reference.advance(f))
    if(t===Math.ceil(n/2)){
     state=restoreDialogue(JSON.parse(JSON.stringify(state.save())),config.battleId)
     assert.deepEqual(state.advance(f),[])
     restored++
    }
    if(f.blocked||['loss','draw'].includes(f.outcome))assert.equal(out.length,0)
    if(!out.length)continue
    assert.ok(t-last>=2&&out.length<=2)
    last=t
    if(t===1){
     if(attempt===2){assert.notEqual(out[0].text,opening);retries++}
     opening=out[0].text
    }
    for(const group of new Set(out.map(y=>byId.get(y.id)))){
     reached.add(group.id)
     assert.ok(!group.phase||group.phase===f.phase)
     assert.ok(!group.boss||group.boss===boss)
     const key=group.event+group.kind+(group.event==='phase'?f.phase:'')
     assert.ok(!situations.has(key))
     situations.add(key)
     if(group.kind==='pair')p++
     if(group.kind==='story')assert.equal(config.mode,'story')
    }
    for(const y of out){
     if(y.speaker===boss)b++
     else{
      assert.ok(f.alive.includes(y.speaker)&&!spoken.has(y.speaker))
      spoken.add(y.speaker)
      h++
     }
    }
   }
   assert.deepEqual(state.save(),reference.save())
   memory=state.history()
   assert.ok(b<=(tutorial?2:4)&&h<=(tutorial?1:2)&&p<=(tutorial?0:1))
   result.runs++
   result.boss+=b
   result.hero+=h
   result.pair+=p
   if(b>=3&&b<=4)result.normalBoss++
   if(h>=1&&h<=2)result.normalHero++
  }
 }
 return {teams:teams.length,lengths:[...sizes].sort((a,b)=>a-b),restored,retries,reached:reached.size,totals}
}
