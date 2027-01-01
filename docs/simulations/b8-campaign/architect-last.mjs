import {settle,pair,record} from '../b7-mastery.mjs'
import {allRecipes as recipes} from './synergy.mjs'
import {cards as base} from '../b2-cards.mjs'
import {resolveBossTurn,ultimate,canUseUltimate,cardCost} from '../b3-abilities.mjs'
import {resolveTurn} from '../b4/turn.mjs'
import {deal,observeParts} from '../b7-trio.mjs'
import {castModelCard} from '../b7-model-cards.mjs'
import {makeArena} from '../k14-arena.mjs'
const arena=makeArena()
const proxy={chronos:'r',aegis:'g',ember:'h',elixir:'t',oracle:'Oracle-0',hex:'Hex-1',volt:'Volt-0',nexus:'Nexus-0',nox:'Nox-0',aurora:'Aurora-2'}
const byKey=new Map(base.map(c=>[c.key,c]))
const ending=new Map(base.map(c=>[c.key,recipes.filter(r=>r.keys.at(-1)===c.key)]))
const power=new Map(base.map(c=>[c.key,['attack','bash','detonate','pierce','conditionalPierce','curse','serum','double','chain','burn'].includes(c.effect)?c.tiers.I.value*(c.effect==='chain'?3:['burn','double'].includes(c.effect)?2:1):0]))
const live=h=>h.team.filter(t=>t.hp)
function heal(t,n){if(t?.hp)t.hp=Math.min(t.max,t.hp+n)}
function pad(h,n){for(const t of live(h))t.shield+=n}
function draw(s,count){
 const d={rng:s.rng,hand:s.heroes.hand,pile:s.heroes.pile,discard:s.discard}
 arena.draw(d,count)
 s.heroes.pile=d.pile;s.rng=d.rng;s.discard=d.discard
}
function hit(h,n,pierce=false){
 const stop=pierce?0:Math.min(h.ward,n)
 h.ward-=stop;h.boss=Math.max(0,h.boss-n+stop)
}
function ignite(h,n){if(h.fire.length<4)h.fire.push(n)}
function repeat(s,parts){
 const h=s.heroes
 for(const {type,target,amount:n,pierce} of parts){
  const t=h.team.find(x=>x.id===target)
  if(type==='hit')hit(h,n,pierce)
  if(type==='ignite')ignite(h,n)
  if(type==='heal')heal(t,n)
  if(type==='shield'&&t?.hp)t.shield+=n
  if(type==='energy')h.energy+=n
  if(type==='draw')draw(s,n)
  if(type==='curse')h.curseUntil=Math.max(h.curseUntil,h.turn+n-1)
  if(type==='burn')hit(h,h.fire.splice(0,n).reduce((a,b)=>a+b,0),true)
 }
}
export function support(s,id,f){
 const h=s.heroes
 if(!f.cards.includes(id)||f.used||!h.energy||id==='nexus'&&!f.parts?.length)throw Error('Illegal support')
 h.energy--;f.used=true;f.cards.splice(f.cards.indexOf(id),1)
 switch(id){
  case 'chronos':h.energy+=3;break
  case 'aegis':pad(h,12);break
  case 'ember':hit(h,16);ignite(h,4);ignite(h,4);break
  case 'elixir':for(const t of live(h))heal(t,10);break
  case 'oracle':{
   const pool=h.pile.concat(s.discard).sort((a,b)=>power.get(b)-power.get(a))
   for(const k of pool.slice(0,2))if(h.hand.length<7){
    const from=h.pile.includes(k)?h.pile:s.discard
    from.splice(from.indexOf(k),1);h.hand.push(k)
   }
   break
  }
  case 'hex':f.hex=true;break
  case 'volt':f.discount=2;break
  case 'nexus':repeat(s,f.parts);break
  case 'nox':hit(h,18,true);break
  case 'aurora':f.save=true;break
  default:throw Error(id)
 }
}
export function passive(s,f,turn){
 const h=s.heroes
 if(f.passive==='chronos'&&turn%2===0)h.energy++
 if(f.passive==='aegis')pad(h,2)
 if(f.passive==='elixir')heal(live(h).sort((a,b)=>(b.max-b.hp)-(a.max-a.hp))[0],3)
 if(f.passive==='oracle')draw(s,1)
}
export function match(h,f,k,ordinary){
 const matches=ending.get(k)??[]
 for(const {id,keys:[a,b]} of matches){
  if(!f.order.includes(a))continue
  if(id>45&&id<=55){
   if(ordinary&&!f.secret&&f.real.includes(a)&&f.real.indexOf(b)>f.real.indexOf(a))f.secret=true
  }else{
   f.pairs.add(id)
   if(f.paid<2){
    if(!f.paid&&f.passive==='volt')h.energy++
    if(!f.paid&&f.passive==='nexus')pad(h,3)
    if(f.trace&&ordinary&&f.real.includes(a))pair(h,f.deck,[a,k],f.trace)
    h.energy++;f.paid++
   }
  }
 }
 f.order.push(k)
 if(ordinary)f.real.push(k)
 if(!f.pause&&!f.broken&&(f.pairs.size>=2||f.secret&&!f.secretSpent)){
  f.broken=true;f.interrupts++;hit(h,10,true)
  if(f.secret)f.secretSpent=true
 }
}
function target(h){
 let i=-1
 h.team.forEach((t,j)=>{if(t.hp&&(i<0||t.hp+t.shield<h.team[i].hp+h.team[i].shield))i=j})
 return i
}
function cardMove(h,f){
 let best=-1,move=null
 for(const k of h.hand){
  const c=byKey.get(k)
  if(cardCost(h,k)>h.energy+Number(f.discount>0)||c.effect==='scry'&&!h.pile.length)continue
  if(k==='Hex-3'&&h.turn>h.curseUntil||k==='Oracle-3'&&h.hand.length<2)continue
  let value=power.get(k)
  if(k==='r')value=21
  if(k==='Oracle-0')value=7
  if(!value&&f.left===1&&!f.pause&&!f.broken)value=c.effect==='shieldAll'?14:6
  if(ending.get(k).some(r=>r.keys.length===2&&f.order.includes(r.keys[0])&&!f.pairs.has(r.id)))value+=8
  if(value>best){best=value;move=k==='Oracle-3'?[k,h.hand.find(x=>x!==k)]:c.effect==='scry'?[k,0]:c.target==='ally'?[k,target(h)]:[k]}
 }
 return move
}
function helper(h,f){
 if(f.used||h.energy<1)return
 return f.cards.map(id=>{
  const rank={nox:18,ember:17,hex:14,chronos:13,volt:12,oracle:h.hand.length<=5?10:0,
   nexus:f.parts?.length?11:0,aegis:f.left===1&&!f.broken&&!f.pause?20:0,
   elixir:live(h).some(t=>t.max-t.hp>=6)?9:0,aurora:4}
  return {id,v:rank[id]}
 }).sort((a,b)=>b.v-a.v).find(x=>x.v)?.id
}
function protocol(f){
 return {resolve(o,e){
  const force=f.left===1&&!f.broken&&!f.pause?28-(o.weak?e.weakPower:0):0
  if(force)f.strikes++
  const r=resolveTurn(o,e,{forces:o.life.map(x=>x?force:0)})
  if(f.save&&r.strike){
   const i=r.after.life.findIndex((hp,j)=>!hp&&o.life[j])
   if(i>=0){r.after.life[i]=1;r.loss[i]--;f.save=false;r.outcome=r.after.boss?'active':'win';r.after.turn=o.turn+Number(r.outcome==='active')}
  }
  return r
 }}
}
export function finish(input,max,choice=[],trace=null,free=[]){
 let s=structuredClone(input)
 s.heroes.boss+=max-192;s.heroes.maxBoss=max
 const f={trace,deck:s.deck,cards:choice.slice(0,2),passive:choice[2],left:3,pairs:new Set(),interrupts:0,strikes:0}
 let turn=0
 const result=outcome=>({turn,outcome,used:choice.slice(0,2).length-f.cards.length,interrupts:f.interrupts,strikes:f.strikes})
 for(turn=1;turn<=30;turn++){
  Object.assign(f,{used:false,parts:null,hex:false,discount:0,order:[],real:[],paid:0,first:true,broken:false})
  let previous=null
  passive(s,f,turn)
  for(let i=0;i<24;i++){
   let h=s.heroes
   const old=h.team.map(t=>t.hp)
   const id=helper(h,f)
   if(id){
    previous=null
    support(s,id,f);match(h,f,proxy[id],false)
   }else{
    const ult=h.team.find(t=>['chronos','ember','volt','nox','hex'].includes(t.id)&&canUseUltimate(h,t.id))
    const move=ult?null:cardMove(h,f)
    if(!ult&&!move)break
    const before=h.boss
    const combat={strike:(state,n,pierce)=>{
     const extra=(f.passive==='ember'&&f.first?3:0)+(f.passive==='nox'&&state.boss<25?3:0)
     hit(state,n+extra,pierce||f.passive==='hex'&&f.first)
     f.first=false
    }}
    if(ult){previous=null;s.heroes=ultimate(h,ult.id,combat);s.previousHero=null;s.previousDirect=0}
    else{
     const [k]=move
     if(f.discount>0){h.round.discount=k;f.discount--}
     s[observeParts]=parts=>{f.parts=parts}
     s=castModelCard(s,move,{intent:()=>({target:f.left===1?[0,1,2]:[]})},()=>({}),()=>({target:f.left===1?[0,1,2]:[]}),combat)
     record(trace,s,k,previous)
     previous=k
     if(free.includes(k))trace.reservePlays.push(k)
     delete s[observeParts]
     s.previousHero=byKey.get(k).heroId
    }
    h=s.heroes
    if(f.hex)hit(h,Math.floor((before-h.boss)/2),true)
    if(move)match(h,f,move[0],true)
   }
   if(f.passive==='aurora')h.team.forEach((t,j)=>heal(t,Math.floor(.3*(t.hp-old[j]))))
   if(!h.boss)return result('win')
  }
  const h=s.heroes
  const o={turn:h.turn,boss:h.boss,before:h.boss,life:h.team.map(t=>t.hp),weak:s.opening.weak}
  const r=resolveBossTurn(h,protocol(f),o,{perBlock:s.perBlock,weakPower:s.weakPower??3,guard:s.guard},{energy:5-s.loan,regen:s.regen})
  if(trace){settle(h,r.heroes,r.result,trace);if(!r.heroes.boss)return result('win')}
  if(r.result.outcome!=='active')return result(r.result.outcome)
  s={...deal(r.heroes,s.rng,h.pile,s.discard.concat(h.hand),true),deck:s.deck,opening:r.opening,previousDirect:0,previousHero:null}
  if(f.broken||f.pause||f.left===1){f.pause=f.broken;f.left=3;f.pairs.clear()}
  else f.left--
 }
 return result('limit')
}
