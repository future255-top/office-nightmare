import {limits} from '../b3-abilities.mjs'
import {byId} from '../b2-cards.mjs'
import {models} from './models.mjs'

export const styles=Object.freeze(['beginner','attacker','defender','average','experienced','expert','experimenter'])
const sum=a=>a.reduce((x,y)=>x+y,0)
const life=s=>s.heroes.team.map(t=>t.hp)
const end=['end']
const extra=new Set(['cover','discard','mirror'])
const ultimate=k=>k.startsWith('!')
const top=(a,b)=>b.value-a.value

// A price and an attack announcement are public. Score only the visible
// board, never the identity of a card about to be drawn, the RNG or a seed.
// The weights order decisions and have no effect on a combat transition.
export function score(model,s,style){
 const h=s.heroes
 if(!h.boss)return 1e6
 const plan=model.intent(s)
 let life=0,down=0,risk=0,blocks=0
 h.team.forEach((hero,i)=>{
  if(!hero.hp)return
  const force=plan.forces[i]
  const exposure=Math.max(0,force-hero.shield)
  if(exposure>=hero.hp)down++
  if(force&&!exposure)blocks++
  life+=hero.hp-exposure
  if(hero.hp<=hero.max/4)risk+=exposure
 })
 const offense=-h.boss-h.ward
 if(style==='attacker')return offense
 if(style==='defender')return -down*1e4+life*100-risk+offense
 if(style==='average')return -down*1e4+2*offense+life-risk
 const setup=s.perBlock*blocks+(h.fire[0]??0)
 const future=style==='expert'?sum(h.fire.slice(1,3))-2*s.loan+(h.usedBy?0:h.charge/2)-
  (plan.nextKpi??0)-(plan.wardFloor??0):0
 return -down*1e4+2*(offense+setup+future)+life-risk/2
}

// After a draw, evaluate the confirmed new hand on the next real decision.
// At no point does a plan execute an end or inspect an unknown future card.
export function decision(model,s,policy,legal=model.moves(s)){
 if(!styles.includes(policy))throw Error('Neznáma stratégia')
 const style=policy==='experimenter'?'average':policy
 const special=model.special(s,style)
 if(special.length){
  if(special.length===1||style==='beginner'||style==='attacker')return special[0]
  return special.map(move=>({move,value:score(model,model.step(s,move).state,style)})).sort(top)[0].move
 }
 if(!legal.length)return end
 if(style==='beginner')return legal[0]
 const ranked=legal.map(move=>{
  const after=model.step(s,move).state
  return {move,after,value:score(model,after,style)+(model.priority?.(after)??0)}
 }).sort(top)
 if(!['experienced','expert'].includes(style)||ranked[0].value===1e6)return ranked[0].move
 const width=style==='expert'?3:2
 for(const line of ranked.slice(0,width)){
  const a=line.after
  if(a.heroes.hand.length!==s.heroes.hand.length-Number(!ultimate(line.move[0]))||
     a.heroes.pile.length!==s.heroes.pile.length)continue
  for(const move of model.moves(a)){
   const value=score(model,model.step(a,move).state,style)
   if(value>line.value)line.value=value
  }
 }
 return ranked.sort(top)[0].move
}

export function simulate(boss,state,style,{maxTurns=120,maxSteps=1024,inspect}={}){
 const m=models[boss]
 if(!m||state.outcome!=='active'||!styles.includes(style))throw Error('Neplatný vstup')
 const team=state.heroes.team.map(t=>t.id),start=life(state),moves=[]
 const cards={},passives={},targets={},offered={},seen={}
 const count=(d,k)=>{d[k]=(d[k]??0)+1}
 const active=(h,id)=>h.team.some(t=>t.id===id&&t.hp>0)
 let s=state,first=null,used=null,second=null,recharge=0,empty=0,spare=0,forced=0,turns=0
 let options=0,decisions=0,energy=0,phase2=null
 while(s.outcome==='active'&&moves.length<maxSteps&&s.heroes.turn<=maxTurns){
  const h=s.heroes,plan=m.intent(s)
  if(plan.phase===2)phase2??=h.turn
  turns=h.turn
  const legal=m.moves(s)
  const move=decision(m,s,style,legal),[key,target]=move
  const choice=!extra.has(key)
  if(choice){
   const keys=new Set(legal.map(x=>x[0]))
   for(const k of h.hand)count(seen,k)
   for(const k of keys)count(offered,k)
   if(!keys.size)empty++
   if(keys.size===1)forced++
   options+=keys.size
   decisions++
   if(legal.some(([k])=>ultimate(k)))first??=h.turn
   if(used&&recharge>=limits.charge&&!second){
    const probe={...s,heroes:{...h,charge:limits.charge,usedBy:null}}
    if(m.moves(probe).some(([k])=>ultimate(k)))second=h.turn
   }
   if(key==='end'){
    spare+=h.energy
   }else if(ultimate(key)){
    used={turn:h.turn,hero:team[Number(key[1])]}
   }else{
    const cost=m.cost(s,key)
    if(used)recharge+=cost
    energy+=cost
    cards[key]=(cards[key]??0)+1
   }
  }else targets[key]=(targets[key]??0)+1
  const step=m.step(s,move)
  const after=step.state.heroes
  if(key==='end'){
   if(h.fire.length&&active(h,'ember')&&!h.round.triggered.includes('ember'))count(passives,'ember')
   if(after.turn>h.turn){
    if(step.result.fullBlocks&&active(after,'aegis'))count(passives,'aegis')
    if(after.round.triggered.includes('aurora'))count(passives,'aurora')
   }
  }else if(choice){
   for(const id of after.round.triggered)if(!h.round.triggered.includes(id))count(passives,id)
   if(!ultimate(key)&&!after.energy&&m.cost(s,key)>0&&byId.get(s.deck.find(c=>c.key===key).id).heroId==='chronos')
    count(passives,'chronos')
  }
  inspect?.(s,move,step)
  s=step.state
  moves.push(move)
 }
 const outcome=s.outcome==='active'?'incomplete':s.outcome
 return {final:s,moves,row:{boss,style,team,start,outcome,turns,life:life(s),bossHp:s.heroes.boss,
  actions:moves.length,empty,forced,options,decisions,spare,energy,cards,passives,targets,offered,seen,
  phase2,first,used,recharge,second}}
}
