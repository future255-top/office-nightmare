import {bosses,heroes,phases,required} from './roster.mjs'
import {powers} from './story.mjs'
import {pairLines} from './pairs.mjs'
import {bossLines} from './bosses.mjs'

const combos=pairLines.filter(p=>p.id.endsWith('.1'))
export const modelBoss=id=>Number.isInteger(id)?bosses[(id===10?11:id===11?10:id)-1]:undefined
export const secrets=['aegis ember chronos','hex ember chronos','oracle chronos aegis','elixir aegis volt',
 'ember oracle hex','elixir aurora nexus','hex volt nox','nox aurora nexus','oracle nox nexus','aurora volt elixir']
 .map(s=>s.split(' '))
const alive=h=>h.team.filter(t=>t.hp>0).map(t=>t.id)
const sum=a=>a.reduce((x,y)=>x+y,0)
const health=h=>sum(h.team.map(t=>t.hp))/sum(h.team.map(t=>t.max))
const valid=h=>h?.team?.length===3&&new Set(h.team.map(t=>t.id)).size===3&&
 h.team.every(t=>heroes.includes(t.id)&&Number.isFinite(t.hp)&&t.hp>=0&&t.max>0)&&h.maxBoss>0&&h.boss>=0
const mechanic=boss=>bossLines.find(x=>x.boss===boss&&x.mechanic).mechanic
const stableIds=h=>h.team.map(t=>t.id).join('/')

// A batch contains only the actions settled so far in ONE public decision window.
// The caller owns the combat state. Never inspect a planned move or use a preview to infer damage.
export function confirmedFrame(config,packet){
 const {boss,party,attempt=1,battleId}=config
 if(packet?.source!=='commit'||packet.battleId!==battleId||modelBoss(packet.model)!==boss)return null
 const {turn,seq,phase,steps,outcome='active',scene=false}=packet
 if(!Number.isSafeInteger(seq)||seq<1||!Number.isSafeInteger(turn)||turn<1||
   !Number.isInteger(phase)||phase<1||phase>phases(boss)||!Array.isArray(steps)||!steps.length||
   !['win','loss','draw','quit','limit','active'].includes(outcome))return null
 const team=party.join('/')
 if(!steps.every(s=>s?.confirmed===true&&[s.before,s.after].every(h=>valid(h)&&stableIds(h)===team)))return null
 const end=steps.at(-1).after,living=alive(end),events=[]
 const add=(type,data={})=>events.push({type,...data})
 const duration=health(end)
 const common={battleId,turn,seq,phase,alive:living,events,blocked:!!scene,outcome:outcome==='limit'?'quit':outcome}
 if(!living.length&&['active','win'].includes(outcome))return null
 if(outcome==='win'&&end.boss!==0)return null
 if(outcome==='active'&&!end.boss)return null
 if(outcome==='win'){
  add('defeated')
  if(living.length===1&&end.team.find(t=>t.hp>0).hp<=3)add('narrow',{target:living[0]})
  return common
 }
 if(outcome!=='active'){add(outcome);return common}
 if(turn===1&&seq===1)add(attempt>1?'retry':'open')
 if(phase>(packet.previousPhase??1))add('phase')
 if(boss==='hydra'&&turn===4)add('cycle')
 for(const s of steps){
  const {before:a,after:b,actor,forces,blocked}=s
  const was=alive(a),now=alive(b),lost=was.filter(id=>!now.includes(id))
  const damage=a.boss-b.boss,byHero=was.includes(actor)&&living.includes(actor)
  for(const id of lost)add('down',{target:id})
  if(lost.length&&living.length===1&&now.length===1)add('alone',{target:living[0]})
  if(s.saved&&was.includes(s.saved)&&living.includes(s.saved)&&now.includes(s.saved))add('saved',{target:s.saved})
  if(a.ward>0&&b.ward===0&&byHero&&['card','ultimate'].includes(s.action))add('break',{actor})
  if(byHero){
   if(s.action==='ultimate')add('ultimate',{actor})
   if(damage>0){
    add('hit',{actor,amount:damage})
    if(a.boss===a.maxBoss)add('firstHit',{actor,amount:damage})
    if(damage>=Math.ceil(.15*a.maxBoss))add('heavy',{actor,amount:damage})
   }
   for(const [i,t] of b.team.entries()){
    if(!living.includes(t.id)||!was.includes(t.id)||t.id===actor)continue
    for(const [key,type] of [['hp','heal'],['shield','protect']]){
     const amount=t[key]-a.team[i][key]
     if(amount>0&&s.direct===true)add(type,{actor,target:t.id,amount})
    }
   }
   for(const id of s.recipes??[]){
    const pair=combos[id-1],trio=secrets[id-46]
    if(pair&&actor===pair.last&&living.includes(pair.first))add('combo',{actor,first:pair.first,last:actor,combo:pair.combo})
    if(trio&&actor===trio[2]&&trio.every(x=>living.includes(x)))add('triple',{actor,recipe:id})
   }
  }
  if(forces?.length===3&&blocked?.length===3&&sum(forces)>0&&forces.every((v,i)=>v>=blocked[i]&&blocked[i]>=0)){
   const n=sum(forces)-sum(blocked)
   if(!n)add('blocked')
   else if(s.loss?.some(x=>x>0))add(phase===3?'protocolHit':'strike',{amount:sum(s.loss)})
  }
  if(s.power&&required[boss]===s.power&&living.includes(s.power))add('powerUsed',{actor:s.power,power:powers[s.power]})
  if(['denied','mechanic'].includes(s.effect)&&s.mechanic===mechanic(boss)&&phase!==3)
   add(s.effect,{mechanic:s.mechanic})
  if(boss==='architect'){
   if(phase===3&&heroes.includes(s.ally)&&!party.includes(s.ally))add('support',{ally:s.ally})
   if(phase===3&&s.interrupted)add('interrupted')
   if(phase===2&&s.secondMiss)add('secondMiss')
  }
  if(a.boss>.2*a.maxBoss&&b.boss<=.2*b.maxBoss)add('critical')
  if(health(a)<a.boss/a.maxBoss&&health(b)>b.boss/b.maxBoss&&duration>end.boss/end.maxBoss&&duration<=.35&&damage>0)add('turnaround')
  for(const [i,t] of b.team.entries())if(living.includes(t.id)&&a.team[i].hp>t.max*.2&&t.hp<=t.max*.2){
   add('criticalHero',{target:t.id})
   add('danger',{target:t.id})
  }
 }
 return common
}
