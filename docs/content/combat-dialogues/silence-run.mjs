import {instrument,recorder} from './observe.mjs'
import {confirmedLiveFrame} from './events.mjs'
import {experiments} from './timing.mjs'
import {liveDialogue} from './memory.mjs'
import assert from 'node:assert/strict'
const [root,slice,original]=process.argv.slice(2)
const extended=slice==='X',start=extended?8:Number(slice)
const names=original?['bd18']:['reserve',...experiments]
const prior={}
let row,engines,rows
const observer=recorder((config,legacy,packet)=>{
 const f=original?legacy:confirmedLiveFrame(config,packet)
 if(f.seq===1){
  row={boss:config.boss,id:config.battleId,results:{},receipts:[],mechanics:[],extras:{}}
  rows.push(row)
  engines={}
  for(const name of names){
   engines[name]=liveDialogue({...config,timing:name==='bd18'?'reserve':name},prior[name])
   row.results[name]={boss:0,hero:0,pair:0,last:0,gap:0}
  }
 }
 for(const e of f.events){
  if(e.type==='rewardCombo')row.receipts.push(e.recipe)
  if(e.mechanic)row.mechanics.push(e.mechanic+'/'+e.type)
  if(['support','alone','secondMiss'].includes(e.type))row.extras[e.type]=(row.extras[e.type]??0)+1
 }
 for(const name of names){
  const run=engines[name],r=row.results[name],lines=run.advance(name==='bd18'?legacy:f)
  if(lines.length){
   assert.ok(!r.last||f.turn-r.last>=2)
   assert.ok(['active','win'].includes(f.outcome))
   r.gap=Math.max(r.gap,f.turn-r.last-1)
   r.last=f.turn
   r.pair+=Number(lines[0].id.startsWith('pair.'))
   for(const l of lines){
    if(l.speaker===config.boss)r.boss++
    else{assert.ok(f.alive.includes(l.speaker));r.hero++}
   }
   assert.ok(r.boss<=4&&r.hero<=2&&r.pair<=1)
  }
  if(f.outcome!=='active'){
   prior[name]=run.memory()
   r.tail=f.turn-r.last
   r.gap=Math.max(r.gap,r.tail)
  }
 }
 row.turns=f.turn
},!original)
const {campaign,FIRST_RESCUES}=await instrument(root,observer,extended)()
for(let n=start;n<start+(extended?1:12);n++){
 const i=n%12,rotate=n%24>=12,policy=rotate?'rotate':'steady'
 const seed=(n<24?40000:60000)+(i<6?i+1:9995+i)
 for(const [j,rescue] of FIRST_RESCUES.entries()){
  if(extended&&rescue!=='elixir')continue
  rows=[]
  observer.reset()
  const x=campaign(seed,rescue,rotate,['none','hydra','keeper'][(i+j)%3],.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy,powers:true,shield:12,sweep:false}})
  observer.digest(x)
  assert.equal(rows.length,x.rows.length)
  rows.forEach((v,i)=>assert.equal(v.turns,x.rows[i].turns))
  console.log(JSON.stringify({n,j,...observer.summary(),rows}))
 }
}
