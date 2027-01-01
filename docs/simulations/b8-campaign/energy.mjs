import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {campaign,throughKeeper,lineup,choose} from './paths.mjs'
import {models} from './models.mjs'
import {duel,reduced} from './novice.mjs'
import {startKeeperFight} from '../b7-keeper.mjs'
import {startHydra} from '../b7-hydra.mjs'
import {FIRST_RESCUES,routeFor} from '../b1-routes.mjs'
import {cards} from '../b2-cards.mjs'
import {cardCost,limits} from '../b3-abilities.mjs'

const owners=new Map(cards.map(c=>[c.key,c.heroId]))
export const base=(v,b)=>v===1?5:v<3?4:4+Number(b>=4)+Number(v===5&&b>=7)
export const carry=(v,e)=>Number((v===4||v===6)&&e>0)
export function bonus(v,seen,k,h,paid){
 if(v<2||paid>=2)return null
 if(v===6)return !paid&&new Set([...seen,k].map(x=>owners.get(x)).filter(Boolean)).size===3?'trio':null
 const has=(...keys)=>keys.some(x=>seen.has(x))
 if(k==='u'&&has('h','C')&&h.fire.length)return 'fire'
 if(k==='p'&&has('v','g','A')&&h.team.some(t=>t.hp&&t.shield))return 'shield'
 if(owners.get(k)==='nox'&&k!=='Nox-2'&&has('Hex-0','Hex-3')&&h.turn<=h.curseUntil)return 'curse'
 if(k==='Aurora-2'&&has('l','t','x','E')&&seen.has('#heal'))return 'heal'
 return null
}
function add(s,n){
 if(!n)return s
 return {...s,heroes:{...s.heroes,energy:s.heroes.energy+n}}
}
export function fight(b,initial,style,key,v){
 const extra=base(v,b)-4
 const a={n:1,wins:0,turns:0,cards:0,twoOrLess:0,threeFour:0,fivePlus:0,ulti:0,
  ends:0,left:0,carried:0,bonus:0,bonusTurns:0,enabledCard:0,enabledUlt:0,
  fire:0,shield:0,curse:0,heal:0,trio:0}
 let seen=new Set(),paid=0,count=0,needed=false
 function close(){
  a.turns++
  a[count<=2?'twoOrLess':count<=4?'threeFour':'fivePlus']++
  seen.clear()
  paid=count=0
  needed=false
 }
 function step(s,[k],next,m){
  const h=s.heroes
  if(k==='end'){
   const stored=next.outcome==='active'?carry(v,h.energy):0
   a.left+=h.energy
   a.ends++
   a.carried+=stored
   close()
   return next.outcome==='active'?add(next,extra+stored):next
  }
  if(['mirror','cover','discard'].includes(k))return next
  const ult=k.startsWith('!')
  assert(ult||owners.has(k),k)
  const price=m.cost?m.cost(s,k):ult?limits.cost:cardCost(h,k)
  assert(price<=h.energy)
  // First action in this turn whose quoted price needs a refunded point.
  if(!needed&&price>h.energy-paid){
   a[ult?'enabledUlt':'enabledCard']++
   needed=true
  }
  if(ult)a.ulti++
  else{
   a.cards++
   count++
   const kind=bonus(v,seen,k,h,paid)
   if(v!==6&&owners.get(k)==='elixir'&&h.team.some((t,i)=>next.heroes.team[i].hp>t.hp))seen.add('#heal')
   seen.add(k)
   if(kind){
    if(!paid)a.bonusTurns++
    paid++
    a.bonus++
    a[kind]++
    next=add(next,1)
   }
  }
  if(next.outcome!=='active')close()
  return next
 }
 const result=duel(b,add(initial,extra),style,key,null,reduced(b),step).combat
 assert(a.turns>0&&!count)
 a.wins=Number(result.outcome==='win')
 return {a,result}
}
function merge(dest,src){
 for(const [k,n] of Object.entries(src))dest[k]=(dest[k]??0)+n
}
export function measure(seeds){
 const rows={},teams=new Set(),heroes=new Set()
 function pair(b,state,key,style,group){
  teams.add(state.heroes.team.map(t=>t.id).sort().join('/'))
  state.heroes.team.forEach(t=>heroes.add(t.id))
  const ref=duel(b,state,style,key).combat
  for(let v=0;v<=6;v++){
   const {a,result}=fight(b,state,style,key,v)
   if(!v)assert.deepEqual(result,ref)
   a.gain=Number(!v?false:ref.outcome==='loss'&&a.wins===1)
   a.lost=Number(!v?false:ref.outcome==='win'&&!a.wins)
   const row=rows['V'+v]??={}
   for(const id of ['total','boss'+b,group,style])merge(row[id]??={},a)
  }
 }
 for(const seed of seeds){
  for(const style of ['beginner','average'])pair(1,startHydra(seed),String(seed),style,'main')
  for(const rescue of FIRST_RESCUES){
   const key=b=>[seed,rescue,b,1].join('/')
   const f=throughKeeper(seed,rescue,'average',{control:true}).fights[1]
   if(f)for(const style of ['beginner','average'])pair(2,startKeeperFight(f.record.entry),key(2),style,'main')
   campaign(seed,rescue,'average',{control:true,visit({boss,initial,stop,team}){
    for(const style of ['beginner','average'])pair(boss,initial,key(boss),style,'main')
    const alt=lineup(stop,routeFor(rescue),boss,true)
    if(alt.some((id,i)=>team[i]!==id)){
     const m=models[boss],other=m.battle(stop.start(alt,choose(stop,alt,m.kitchen,0)))
     pair(boss,other,key(boss),'average','alternate')
    }
   }})
  }
 }
 return {seeds,teams:teams.size,heroes:heroes.size,rows}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(measure(process.argv.length>2?process.argv.slice(2).map(Number):[1,2,47,10001,10002,10003]),null,2))
