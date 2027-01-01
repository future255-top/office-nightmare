import {readFileSync} from 'node:fs'
import {cards} from '../b2-cards.mjs'
import {begin} from '../b3-abilities.mjs'
import {deal} from '../b7-trio.mjs'
import * as audit from '../b4/auditor.mjs'
import * as final from '../b4/corporate.mjs'
import {models} from './models.mjs'

const byName=new Map(cards.map(c=>[c.name,c.key]))
export const base=cards.filter(c=>c.kind==='base')
function load(file,offset){
 return readFileSync(new URL(file,import.meta.url),'utf8').split('\n').filter(l=>/^\| \d+ /.test(l)).map(line=>{
  const [id,,,seq]=line.split('|').slice(1).map(s=>s.trim())
  return {id:offset+Number(id),keys:seq.split(' → ').map(k=>byName.get(k))}
 })
}
export const recipes=[...load('KOMBA.md',0),...load('TAJNE.md',45)]
const endings=new Map(base.map(c=>[c.key,recipes.filter(r=>r.keys.at(-1)===c.key)]))
export function setup(b,team,seed,energy=5){
 const rule=b===8?audit:final
 const boss=(b===8?audit.auditor:final.corporate).maxHp
 const heroes=begin(team,{boss,maxBoss:boss,energy})
 const life=heroes.team.map(t=>t.hp)
 const deck=team.flatMap(id=>base.filter(c=>c.heroId===id).map(({key,id})=>({id,key,tier:'I'})))
 const first={...deal(heroes,Math.imul(seed,2654435761)>>>0,[],deck.map(c=>c.key),true),
  opening:{...rule.start(life),openingLife:life,sh:[0,0,0],e:energy,weak:false},outcome:'active'}
 return models[b].battle({first,deck})
}
const sum=a=>a.reduce((x,y)=>x+y,0)
const living=h=>h.team.filter(t=>t.hp)
const wounded=h=>living(h).sort((a,b)=>(b.max-b.hp)-(a.max-a.hp))
const heal=(t,n)=>{if(t?.hp)t.hp=Math.min(t.max,t.hp+n)}
const shield=(t,n)=>{if(t?.hp)t.shield+=n}
function hit(h,n,pierce=false){
 const stop=pierce?0:Math.min(h.ward,n)
 h.ward-=stop
 h.boss=Math.max(0,h.boss-n+stop)
}
function draw(h){
 while(h.pile.length&&h.hand.length<7){
  const k=h.pile.shift()
  if(!living(h).some(t=>t.id===base.find(c=>c.key===k).heroId))continue
  h.hand.push(k)
  const oracle=living(h).find(t=>t.id==='oracle')
  if(oracle&&!h.round.triggered.includes('oracle')){
   oracle.shield+=2
   h.round.triggered.push('oracle')
  }
  break
 }
}
function sync(s){
 const h=s.heroes
 if(!h.boss){s.outcome=living(h).length?'win':'draw';s.opening=null}
 if(s.opening)s.opening={...s.opening,boss:h.boss,life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield),e:h.energy,ward:h.ward}
 return s
}
// mode 0: no recipes, A: refunds, B: effects, C: both, P: both without secrets.
export function engine(b,mode,energy=5,rescueTurns=2){
 const m=models[b],count={pairs:0,triples:0,refunds:0,cards:0,ult:0,turns:0,used:[],rescues:0}
 let rescueUntil=0,seen=new Map(),paid=0,secret=false,late=[],peek=[]
 function end(s){
  const h=s.heroes
  let step=m.step(s,['end'])
  // Replay with exactly the missing life for the first lethal hit.
  // Opening aim stays locked and the model computes casualties before dealing.
  if(h.turn<=rescueUntil&&step.result.strike){
   const i=h.team.findIndex((t,j)=>t.hp&&!step.result.after.life[j])
   if(i>=0){
    const copy=structuredClone(s)
    copy.heroes.team[i].hp=step.result.strike.forces[i]-step.result.blocked[i]+1
    step=m.step(copy,['end'])
    count.rescues++
    rescueUntil=0
   }
  }
  const {state:n,result:r}=step,a=n.heroes
  const rest=h.team.map((t,i)=>Math.max(0,t.shield-r.blocked[i]-(r.stripped?.[i]??0)))
  const full=i=>r.blocked[i]>0&&!r.loss[i]
  if(r.strike&&!r.strike.fortify)for(const {id,i} of late){
   const t=a.team[i]
   if(id===10&&r.fullBlocks)hit(a,2)
   if(id===11&&t?.hp){const x=Math.min(rest[i],3,t.max-t.hp);heal(t,x);rest[i]-=x}
   if(id===15&&r.guardCounter)hit(a,3)
   if(id===21&&r.fullBlocks)heal(wounded(a)[0],3)
   if(id===22&&r.guardCounter)a.ward=Math.max(0,a.ward-3)
   if(id===42&&full(i))hit(a,3)
   if(id===46)hit(a,Math.min(6,sum(rest)))
   if(id===49)heal(t,Math.min(7,r.blocked[i]))
  }
  if(n.outcome==='active'){
   a.energy+=energy-4
   for(const {id,i,x} of late){
    if(id===8||id===45)shield(a.team[i],Math.min(3,rest[i]))
    if(id===47)hit(a,x,true)
    if(id===50){n.opening.weak=true;n.weakPower=3}
    if(id===53)a.team.forEach((t,j)=>shield(t,Math.min(3,rest[j])))
   }
  }
  seen.clear();paid=0;late=[];peek=[]
  return {...step,state:sync(n)}
 }
 function play(s,move){
  const [k,i]=move,h=s.heroes
  count.turns=h.turn
  if(k==='end')return end(s)
  if(k==='cover')return m.step(s,move)
  if(k.startsWith('!')){count.ult++;if(k==='!'+h.team.findIndex(t=>t.id==='oracle'))peek=[];return m.step(s,move)}
  count.cards++
  const matches=(endings.get(k)??[]).filter(({id,keys:[a,b]})=>
   seen.has(a)&&(id<=45||(!secret&&seen.has(b)&&seen.get(a).pos<seen.get(b).pos)))
   .sort((a,b)=>seen.get(a.keys[0]).pos-seen.get(b.keys[0]).pos)
  const active=[],beforePaid=paid
  for(const r of matches){
   if(mode==='0')continue
   if(r.id>45){
    if(mode==='P')continue
    secret=true;count.triples++
   }else{
    if(paid===2)continue
    paid++;count.pairs++
   }
   count.used.push(r.id)
   if(mode!=='A')active.push(r.id)
  }
  const on=id=>active.includes(id)
  const target=key=>h.team[seen.get(key)?.i]?.id
  // Only cards in the base deck, tier I. Skip ward for the indicated hit.
  const dawn=seen.get('Aurora-1')?.pos===0
  let skip=0,strip=0
  if((on(6)&&dawn)||(on(14)&&target('Aurora-0')==='aegis')||(on(17)&&target('v')==='nox'))skip=3
  if(on(35)&&seen.get('Oracle-2').drew.includes(k))skip=6
  if(on(33)&&seen.get('Oracle-0').drew.includes(k))skip=Math.max(0,h.ward-8)
  if(on(28)&&target('l')==='volt')strip=3
  if(on(37)&&s.opening.weak)strip=Math.min(3,Math.max(0,h.ward-8))
  skip=Math.min(skip,h.ward)
  const input=skip||strip?{...s,heroes:{...h,ward:Math.max(0,h.ward-strip-skip)}}:s
  const step=m.step(input,move),n=step.state,a=n.heroes
  a.ward+=skip
  const gained=a.team.flatMap((t,j)=>t.hp>h.team[j].hp?[j]:[])
  const drew=a.hand.filter(x=>!h.hand.includes(x))
  if(drew.length)peek=[]
  const event={pos:seen.size,i,drew,gained,broken:h.ward>0&&!a.ward,
   blades:k==='Nox-1'?Number(h.ward-skip<6||!h.ward)+Number(h.boss>Math.max(0,6-h.ward+skip)+(!h.ward?2:0)):0}
  const hero=id=>a.team.find(t=>t.id===id)
  const defer=(id,i,x)=>late.push({id,i,x})
  const allShield=x=>living(a).forEach(t=>shield(t,x))
  const cursed=h.curseUntil>=h.turn
  const single=m.intent(s).target
  const rawEnergy=a.energy
  if(mode==='A'||mode==='C'||mode==='P'){
   const refund=paid-beforePaid
   a.energy+=refund;count.refunds+=refund
  }
  for(const id of active){
   switch(id){
    case 1:shield(hero('aegis'),3);break
    case 2:if(h.fire.length>=2)hit(a,2);break
    case 3:if(!rawEnergy)heal(a.team[seen.get('t').i],3);break
    case 4:peek=a.pile.slice(0,1);break
    case 5:if(cursed)a.curseUntil++;break
    case 6:case 14:case 17:case 28:case 33:case 35:case 37:break
    case 7:hit(a,2);break
    case 8:defer(id,a.team.indexOf(hero('chronos')));break
    case 9:if(seen.get('u').broken)hit(a,3);break
    case 10:case 21:case 22:case 46:case 50:case 53:defer(id);break
    case 51:rescueUntil=h.turn+rescueTurns-1;break
    case 11:if(seen.get('l').i===i)defer(id,i);break
    case 12:if(hero('aegis').shield)shield(living(a).sort((x,y)=>x.hp-y.hp)[0],2);break
    case 13:if(single.length>1)allShield(1);break
    case 15:if(seen.get('v').i===i)defer(id,i);break
    case 16:{const allies=living(a).filter(t=>t.id!=='nexus'&&t.shield);if(allies.length===2)allies.forEach(t=>shield(t,2));break}
    case 18:if(h.fire.length)heal(wounded(a)[0],2);break
    case 19:if(s.opening.weak)peek=a.pile.slice(0,2);break
    case 20:if(cursed&&a.fire.length>h.fire.length)a.fire[h.fire.length]+=2;break
    case 23:if(gained.includes(i))shield(a.team[i],3);break
    case 24:if(s.opening.weak&&h.ward)hit(a,2,true);break
    case 25:if(seen.get('Oracle-0').drew.includes(k))draw(a);break
    case 26:shield(a.team[gained[0]],3);break
    case 27:if(seen.get('t').gained.length>=2)shield(a.team[seen.get('t').i],3);break
    case 29:if(seen.get('t').gained.length&&a.team.every(t=>t.hp===t.max))allShield(1);break
    case 30:if(seen.get('Nox-2').i===i&&single.length===1&&single[0]===i)heal(a.team[i],3);break
    case 31:if(h.round.triggered.includes('oracle'))hit(a,2);break
    case 32:if(dawn)draw(a);break
    case 34:if(seen.get('Oracle-2').drew.length)shield(hero('nexus'),3);break
    case 36:if(target('Aurora-0')==='hex')heal(hero('aurora'),3);break
    case 38:if(target('Nexus-0')==='hex')shield(hero('nexus'),3);break
    case 39:if(cursed)hit(a,2,true);break
    case 40:if(dawn)hit(a,2);break
    case 41:if(seen.get('Aurora-2').gained.length)living(a).forEach(t=>heal(t,1));break
    case 42:if(seen.get('Nox-2').i===i)defer(id,i);break
    case 43:if(seen.get('Volt-2').i===i)living(a).filter(t=>t!==a.team[i]).forEach(t=>shield(t,2));break
    case 44:if(seen.get('Volt-0').broken)hit(a,3);break
    case 45:if(single.length===1&&single[0]===i)defer(id,i);break
    case 47:defer(id,null,Math.min(6,Math.floor((sum(h.fire)+Number(h.fire.length>0&&!h.round.triggered.includes('ember')))/2)));break
    case 48:{
     const top=a.pile.splice(0,3)
     top.sort((x,y)=>base.find(c=>c.key===x).cost-base.find(c=>c.key===y).cost)
     a.pile.unshift(...top);draw(a);break
    }
    case 49:defer(id,i);break
    case 52:{const x=Math.min(6,a.ward);a.ward-=x;hit(a,Math.floor((6-x)/2),true);break}
    case 54:shield(wounded(a)[0],3*seen.get('Nox-1').blades);break
    case 55:{let pool=8;for(const t of wounded(a)){const gain=Math.min(t.max-t.hp,pool);heal(t,gain);pool-=gain}shield(hero('elixir'),pool);break}
    default:throw Error('Unknown effect')
   }
  }
  seen.set(k,event)
  return {...step,state:sync(n)}
 }
 return {play,count,visible:()=>peek.slice()}
}
