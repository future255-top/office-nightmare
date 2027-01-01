import {setWeakBonus} from './b10-weak.mjs'
import {makeArena} from '../k14-arena.mjs'
import {dashboard} from '../b4/dashboard.mjs'
import {settle,pair,record} from '../b7-mastery.mjs'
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
// IDs 46–55 belong to secret trios. Reward IDs 46–75 use offset 10.
export const rewardPairs=load('ODMENOVE_KOMBA.md',10)
export const allRecipes=recipes.concat(rewardPairs)
const allEndings=new Map(cards.map(c=>[c.key,allRecipes.filter(r=>r.keys.at(-1)===c.key)]))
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
 while(h.pile.length&&h.hand.length<(h.round.handLimit??7)){
  const k=h.pile.shift()
  if(!living(h).some(t=>t.id===cards.find(c=>c.key===k).heroId))continue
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
export function engine(b,mode,energy=5,rescueTurns=2,model=null,trace=null,revised=false){
 const m=model??models[b],lookup=model?allEndings:endings
 let previous=null
 const count={pairs:0,triples:0,refunds:0,cards:0,ult:0,turns:0,used:[],rescues:0}
 let rescueUntil=0,seen=new Map(),paid=0,secret=false,late=[],peek=[]
 function end(s){
  const h=s.heroes
  const guard=s.guard,red=s.redirect,aim=model?m.intent(s).target:[]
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
   if(id===59&&guard?.slot===red&&r.guardCounter&&r.strike.target.length===1)hit(a,3)
   if(id===60&&red!=null&&aim.includes(red)&&r.strike.target.length===1)heal(a.team[red],3)
   if(id===67&&full(i))heal(t,3)
   if(id===69&&r.fullBlocks)hit(a,3)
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
    if(id===66&&a.team[i]?.hp)shield(a.team[i],Math.max(0,Math.min(3,r.after.life[i]+x-a.team[i].max)))
    if(id===68){
     if(revised&&!a.pile.length&&n.discard.length&&a.hand.length<(a.round.handLimit??7)){
      const d={hand:[],pile:[],discard:n.discard.slice(),rng:n.rng}
      makeArena().draw(d,1)
      a.pile=d.hand.concat(d.pile);n.discard=d.discard;n.rng=d.rng
     }
     draw(a)
    }
    if(id===47)hit(a,x,true)
    if(id===50){n.opening.weak=true;n.weakPower=3}
    if(id===53)a.team.forEach((t,j)=>shield(t,Math.min(3,rest[j])))
   }
  }
  if(trace)settle(h,a,r,trace)
  if(n.actionLoss&&n.opening)n.opening.before=a.boss
  seen.clear();previous=null;paid=0;late=[];peek=[]
  return {...step,state:sync(n)}
 }
 function play(s,move){
  const [k,i]=move,h=s.heroes
  count.turns=h.turn
  if(k==='end')return end(s)
  if(['cover','discard','mirror','keys'].includes(k))return m.step(s,move)
  if(k.startsWith('!')){previous=null;count.ult++;if(k==='!'+h.team.findIndex(t=>t.id==='oracle'))peek=[];return m.step(s,move)}
  count.cards++
  const matches=(lookup.get(k)??[]).filter(({id,keys:[a,b]})=>
   seen.has(a)&&(id<=45||id>=56||(!secret&&seen.has(b)&&seen.get(a).pos<seen.get(b).pos)))
   .sort((a,b)=>seen.get(a.keys[0]).pos-seen.get(b.keys[0]).pos)
  const active=[],beforePaid=paid
  for(const r of matches){
   if(mode==='0')continue
   if(r.id>45&&r.id<=55){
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
  const last=previous
  previous=k
  const target=key=>h.team[seen.get(key)?.i]?.id
  // Only cards in the base deck, tier I. Skip ward for the indicated hit.
  const dawn=seen.get('Aurora-1')?.pos===0
  let skip=0,strip=0
  if((on(6)&&dawn)||(on(14)&&target('Aurora-0')==='aegis')||(on(17)&&target('v')==='nox'))skip=3
  if(on(35)&&seen.get('Oracle-2').drew.includes(k))skip=6
  if(on(33)&&seen.get('Oracle-0').drew.includes(k))skip=Math.max(0,h.ward-8)
  if(on(28)&&target('l')==='volt')strip=3
  if(on(37)&&s.opening.weak)strip=Math.min(3,Math.max(0,h.ward-8))
  if(on(57)&&last==='Nox-0')skip=Math.max(skip,Math.min(5,s.previousDirect??0))
  if(on(71)&&h.curseUntil>=h.turn)skip=Math.max(skip,3)
  if(on(73)&&h.team.filter(t=>t.hp&&t.id!=='nexus'&&t.shield).length===2)strip=3
  if(revised&&on(83)&&seen.get('d').bash)skip=Math.max(skip,3)
  if(on(78)&&h.curseUntil>=h.turn)skip=h.ward
  skip=Math.min(skip,Math.max(0,h.ward-strip))
  const input=skip||strip?{...s,heroes:{...h,ward:Math.max(0,h.ward-strip-skip)}}:s
  const priorAim=on(61)?m.intent({...s,redirect:undefined}).target:[]
  const step=m.step(input,move),n=step.state,a=n.heroes
  a.ward+=Math.min(skip,Math.max(0,h.ward-strip))
  if(skip&&n.opening?.crystals)a.ward=Math.min(a.ward,dashboard.wardPerCrystal*Object.values(n.opening.crystals).filter(Boolean).length)
  const gained=a.team.flatMap((t,j)=>t.hp>h.team[j].hp?[j]:[])
  const drew=a.hand.filter(x=>!h.hand.includes(x))
  if(drew.length)peek=[]
  const event={bash:k==='d'&&h.team.some(t=>t.id==='aegis'&&t.shield),oracle:h.round.triggered.includes('oracle'),
   shielded:k==='Aurora-0'&&h.team[i].hp===h.team[i].max,pos:seen.size,i,drew,gained,broken:h.ward>0&&!a.ward,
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
  if(trace){
   record(trace,n,k,last)
   for(const r of matches)if(active.includes(r.id)&&r.keys.length===2)pair(a,s.deck,r.keys,trace)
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
     top.sort((x,y)=>cards.find(c=>c.key===x).cost-cards.find(c=>c.key===y).cost)
     a.pile.unshift(...top);draw(a);break
    }
    case 49:defer(id,i);break
    case 52:{const x=Math.min(6,a.ward);a.ward-=x;hit(a,Math.floor((6-x)/2),true);break}
    case 54:shield(wounded(a)[0],3*seen.get('Nox-1').blades);break
    case 55:{let pool=8;for(const t of wounded(a)){const gain=Math.min(t.max-t.hp,pool);heal(t,gain);pool-=gain}shield(hero('elixir'),pool);break}
    case 56:if(last==='Volt-0')hit(a,Math.max(0,Math.min(2,(s.previousDirect??0)-5)));break
    case 57:case 71:case 73:case 78:break
    case 58:if(dawn&&last==='Aurora-1')shield(hero('aurora'),3);break
    case 59:if(target('Volt-2')==='aegis')defer(id);break
    case 60:if(target('l')==='aegis'&&seen.get('l').gained.includes(seen.get('l').i))defer(id);break
    case 61:
     if((revised?a.team[i]?.id==='aegis'&&s.redirect===i:target('Nexus-0')==='aegis')&&priorAim.length===1)heal(a.team[priorAim[0]],3)
     break
    case 62:if(h.fire.length===1)hit(a,3,true);break
    case 63:if(h.fire.length)shield(a.team[seen.get('C').i],3);break
    case 64:if(cursed&&a.fire.length>h.fire.length)a.fire[h.fire.length]+=2;break
    case 65:if(n.regen)n.regen={...n.regen,amount:n.regen.amount+3};break
    case 66:if(seen.get('Aurora-2').gained.includes(i)&&n.regen)defer(id,i,n.regen.amount);break
    case 67:if(seen.get('Nox-2').i===i)defer(id,i);break
    case 68:if(drew.length>=2)defer(id);break
    case 69:if(seen.get('Oracle-3').drew.includes(k))defer(id);break
    case 70:if(seen.get('Oracle-3').drew.includes(k))shield(a.team[i],3);break
    case 72:if(!rawEnergy)hit(a,3,true);break
    case 74:for(const j of seen.get('Aurora-3').gained)shield(a.team[j],2);break
    case 75:if(seen.get('Oracle-2').drew.includes(k))draw(a);break
    case 76:if(s.opening.weak)for(const t of living(a))if(t.hp*2>=t.max&&4*t.hp<3*t.max)heal(t,2);break
    case 77:if(h.fire.length>=2)hit(a,3);break
    case 79:if(a.team.every(t=>t.hp&&t.shield))allShield(1);break
    case 80:case 81:case 82:{
     const j=h.team.map((t,j)=>({t,j})).filter(v=>v.j!==i&&v.t.hp).sort((a,b)=>(b.t.max-b.t.hp)-(a.t.max-a.t.hp))[0]?.j
     if(id===80&&seen.get('Oracle-0').drew.includes(k)){shield(a.team[i],2);shield(a.team[j],2)}
     if(id===81&&seen.get('t').i===i)heal(a.team[j],3)
     if(id===82&&seen.get('Aurora-0').i===i&&seen.get('Aurora-0').shielded)shield(a.team[j],3)
     break
    }
    case 83:if(!revised&&seen.get('d').bash)hit(a,3);break
    case 84:
     if(!rawEnergy&&s.opening.weak){
      if(revised)setWeakBonus(n,s,b)
      else for(const j of single)shield(a.team[j],2)
     }
     break
    case 85:if(!rawEnergy&&seen.get('Oracle-1').oracle)draw(a);break
    default:throw Error('Unknown effect')
   }
  }
  if(n.actionLoss?.length)n.actionLoss[n.actionLoss.length-1]=h.boss-a.boss
  seen.set(k,event)
  return {...step,state:sync(n)}
 }
 return {play,count,visible:()=>peek.slice()}
}
