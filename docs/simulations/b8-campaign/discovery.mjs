import {recipes,base,setup,engine} from './synergy.mjs'
import {decision} from './play.mjs'
import {models} from './models.mjs'
import assert from 'node:assert/strict'
function play(b,s,keys,mode){
 const e=engine(b,mode,5,process.argv.includes("--two-turn-rescue")?2:1),m=models[b]
 let turn=0,queue=[],started=false,steps=0
 while(s.outcome==='active'){
  assert(++steps<1024)
  const h=s.heroes
  if(h.turn!==turn){
   turn=h.turn
   queue=[]
   if(!started&&keys.every(k=>h.hand.includes(k))){
    let budget=h.energy
    if(keys.every(k=>(budget-=m.cost(s,k))>=0)){
     queue=keys.slice()
     started=true
    }
   }
  }
  let move
  if(queue.length&&!m.intent(s).pending){
   const k=queue.shift()
   move=m.moves(s).find(([key])=>key===k)
   assert(move)
  }else move=decision(m,s,'average')
  s=e.play(s,move).state
 }
 return {win:Number(s.outcome==='win'),activated:e.count.triples,rescues:e.count.rescues,started}
}
const data=[]
for(const {id,keys} of recipes.slice(45).filter(r=>!process.argv.includes("--two-turn-rescue")||r.id===51)){
 const team=keys.map(k=>base.find(c=>c.key===k).heroId).sort()
 const r={id:id-45,n:0,started:0,activated:0,rescues:0,better:0,worse:0}
 for(const b of [8,10])for(let seed=101;seed<=120;seed++){
  const s=setup(b,team,seed)
  const c=play(b,s,keys,'C'),p=play(b,s,keys,'P')
  r.n++;r.started+=Number(c.started);r.activated+=c.activated;r.rescues+=c.rescues
  r.better+=Number(c.win>p.win);r.worse+=Number(c.win<p.win)
  if(!c.activated)assert.equal(c.win,p.win)
 }
 data.push(r)
}
console.log(JSON.stringify(data,null,2))
