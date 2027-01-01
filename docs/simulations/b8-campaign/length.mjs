import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {models} from './models.mjs'
import {throughKeeper} from './paths.mjs'
import {replayAttempts} from '../b7-keeper-retry.mjs'
import {routeFor,FIRST_RESCUES} from '../b1-routes.mjs'
import {byId,cards} from '../b2-cards.mjs'
import {makeArena} from '../k14-arena.mjs'
import {combatVitals,recoverVictory,initialHealth} from '../b5/recovery.mjs'
import {resolvePurchase} from '../b5/purchases.mjs'
import {decision} from './play.mjs'
import {recipes} from './synergy.mjs'
import {draft,prototype} from './prototypes.mjs'

const first=[1,2,3,4,5,6,7]
export const paths={
 10:[...first,8,9,10],
 12:[...first,'Firewall',8,'Archivist',9,10],
 15:[...first,'Firewall',8,'Archivist','KPI','Replicator','Admin',9,10]
}
const arena=makeArena(),bosses={},names=Object.keys(draft)
for(const [k,m] of Object.entries(models)){
 const id=m.id,entry=await import('../b7-'+id+'-entry.mjs'),rule=await import('../b4/'+id+'.mjs')
 bosses[k]={...m,max:rule[id].maxHp,init:e=>m.battle(entry[id+'Opening'](e))}
}
for(const id of names){
 const m=prototype(id)
 bosses[id]={...m,max:draft[id],init:m.battle}
}
const opening=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
const rank=['aegis','ember','chronos','elixir','aurora','volt','nox','oracle','hex','nexus']
export function order(p,rotate,attempt){
 const available=rank.filter(id=>p.hp[id]&&!p.hp[id].down)
 const candidates=available.length>=3?available:available.concat(rank.filter(id=>p.hp[id]?.down))
 if(rotate&&attempt===0){
  const last=p.route.at(-1)
  candidates.sort((a,b)=>(p.usage[a]??0)-(p.usage[b]??0)||Number(b===last)-Number(a===last))
 }
 if(attempt>=3&&available.length>3){
  const i=attempt-2
  candidates.unshift(...candidates.splice(2+i,1))
 }
 return candidates.slice(0,3)
}
export function reward(p,team){
 const book={mode:'choice',campaignNo:1,points:0,credits:[],wins:[{boss:p.rows.findLast(r=>r.win).stage,
  offers:true,participants:p.last}],slots:p.slots}
 const options=[]
 for(const hero of team.filter(id=>p.last.includes(id))){
  const own=p.slots.filter(s=>byId.get(s.id).heroId===hero)
  const extra=cards.find(c=>c.heroId===hero&&c.kind==='additional')
  for(const s of own){
   const key=byId.get(s.id).key
   for(const fields of [{cardId:s.id,tier:'II'},...key==='Hex-0'?[]:[{cardId:extra.id,tier:'I',replace:s.id}]]){
    const o=resolvePurchase(book,{campaignNo:1,team,...fields})
    if(o.result)options.push({slots:o.slots,key:byId.get(fields.cardId).key,newCard:!!fields.replace,
     score:(fields.replace?10:0)+(hero===p.route.at(-1)?3:0)+(s.tier==='I'?1:0)})
   }
  }
 }
 return options.sort((a,b)=>b.score-a.score)[0]
}
export function initial(p,id,team,slots){
 const m=bosses[id],{hp,maxHp}=combatVitals(p.hp)
 const deck=team.flatMap(owner=>slots.filter(s=>byId.get(s.id).heroId===owner).map(s=>({...s,owner,slot:byId.get(s.id).key})))
 assert.equal(deck.length,9)
 const board={turn:1,b:typeof id==='number'?id-1:0,boss:m.max,life:team.map(x=>hp[x]),e:id===3?4:5,
  hand:[],pile:[],discard:deck.map(c=>c.slot),rng:Math.imul(p.seed*37+(typeof id==='number'?id:11+names.indexOf(id)),2654435761)>>>0}
 arena.draw(board,5)
 return m.init({board,deck,battle:{team,boss:id},max:team.map(x=>maxHp[x])})
}
const pairs=recipes.filter(r=>r.id<=45).map(r=>r.keys)
export function play(s,id,style,m=bosses[id],observe=null){
 const used=new Set(),seen=new Set()
 let actions=0,turns=0,refunds=0,paid=0
 while(s.outcome==='active'){
  if(actions>=1024||s.heroes.turn>120)return {id,turns,actions,win:false,stalled:true,life:s.heroes.team.map(t=>t.hp),used:[...used],refunds}
  actions++
  const move=decision(m,s,style),k=move[0]
  if(process.env.LENGTH_TRACE==='1'&&turns>=118&&k==='end')console.error(id,style,turns,s.heroes.boss,s.heroes.ward,s.heroes.team.map(t=>t.id+'='+t.hp+'+'+t.shield).join(','),[...seen].join(','))
  turns=s.heroes.turn
  const previous=s
  s=m.step(s,move).state
  observe?.(previous,move,s)
  if(k==='end'){
   if(s.outcome==='active'&&typeof id==='number'&&id!==3)s.heroes.energy++
   paid=0;seen.clear()
  }else if(!['cover','mirror','discard'].includes(k)){
   used.add(k)
   for(const [a,b] of pairs)if(k===b&&seen.has(a)&&paid<2){
    s.heroes.energy++;paid++;refunds++
   }
   seen.add(k)
  }
 }
 return {id,turns,actions,win:s.outcome==='win',life:s.heroes.team.map(t=>t.hp),used:[...used],refunds}
}
const policies=['average','defender','expert','average','expert','defender']
export function advance(p,id,stage,rotate,model=null){
 const kitchen=(stage-1)%3===0
 if(kitchen)p.hp=initialHealth(p.route.slice(0,Math.min(7,stage-1)))
 for(const [attempt,policy] of policies.entries()){
  const team=order(p,rotate,attempt)
  assert(team.length===3&&new Set(team).size===3&&team.every(x=>!p.hp[x].down))
  const offer=kitchen?null:reward(p,team)
  const slots=offer?.slots??p.slots
  const state=initial(p,id,team,slots)
  const result=model?play(model.start(state),id,policy,model):play(state,id,policy)
  p.rows.push({...result,stage,team,attempt,offer:offer?.key??null})
  if(!result.win)continue
  p.slots=slots;p.last=team
  const report={life:result.life}
  if(stage<=7)report.rescued=p.route[stage-1]
  // K2.9 uses the boss number only as metadata in recovery, capped at 10.
  const recovered=recoverVictory(p.hp,{boss:Math.min(stage,10),participants:team},report)
  assert(recovered)
  p.hp=recovered.health
  for(const id of team)p.usage[id]=(p.usage[id]??0)+1
  return true
 }
 return false
}
export function prefix(seed,rescue){
 const {log,fights}=throughKeeper(seed,rescue,'average',{control:true})
 const rows=fights.map((r,i)=>({stage:i?2:1,id:i?2:1,team:i?r.record.entry.team:['aegis','chronos','ember'],
  win:r.outcome==='win',life:r.life,turns:r.turns,actions:r.record.moves.length,used:r.record.moves.map(m=>m[0])}))
 const p={seed,route:routeFor(rescue),rows,usage:{}}
 if(!log)return p
 const {economy}=replayAttempts(log)
 p.hp=economy.health;p.last=economy.wins.at(-1).participants
 p.slots=structuredClone(opening)
 for(const {order:o} of economy.claims){
  const s=p.slots.find(c=>c.id===(o.replace??o.cardId))
  Object.assign(s,{id:o.cardId,tier:o.tier})
 }
 for(const r of rows.filter(r=>r.win))for(const id of r.team)p.usage[id]=(p.usage[id]??0)+1
 for(const stage of [3,4,5,6,7])if(!advance(p,stage,stage,false))break
 return p
}
const extras=new Set(cards.filter(c=>c.kind==='additional').map(c=>c.key))
export function report(p,n,rotate){
 const r=p.rows,w=r.filter(x=>x.win),late=w.filter(x=>x.stage>=8)
 const sum=f=>r.reduce((v,x)=>v+f(x),0)
 const all=w.flatMap(x=>x.team),last=p.route.at(-1)
 return {seed:p.seed,rescue:p.route[0],n,rotate,won:w.length===n,stop:r.at(-1).id,attempts:r.length,
  turns:sum(x=>x.turns),actions:sum(x=>x.actions),losses:r.length-w.length,stalls:r.filter(x=>x.stalled).map(x=>x.id),fallen:w.flatMap(x=>x.life).filter(x=>!x).length,
  teams:new Set(w.map(x=>x.team.slice().sort().join('/'))).size,heroes:new Set(all).size,
  lateTeams:new Set(late.map(x=>x.team.slice().sort().join('/'))).size,lastUses:all.filter(x=>x===last).length,
  rewards:new Set(w.flatMap(x=>x.used).filter(k=>extras.has(k))).size,
  fights:r.map(x=>[x.id,x.turns,+x.win,x.life.filter(h=>!h).length])}
}
export function run(seeds){
 const out=[]
 for(const seed of seeds)for(const rescue of FIRST_RESCUES){
  const start=prefix(seed,rescue)
  for(const rotate of [false,true])for(const n of [10,12,15]){
   const p=structuredClone(start)
   if(p.rows.at(-1).stage===7&&p.rows.at(-1).win)
    for(const [index,id] of paths[n].entries())if(index>=7&&!advance(p,id,index+1,rotate))break
   out.push(report(p,n,rotate))
  }
 }
 return out
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(run(process.argv.slice(2).map(Number))))
