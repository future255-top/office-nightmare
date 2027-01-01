// Offline K2.12b. For each matched control suppress one legal action only.
// The card itself remains in the hand, discard, shuffle and ownership model.
import assert from 'node:assert/strict'
import {parties,over,sum,tradable} from './k15-rules.mjs'
import {arena,living} from './k211-loan.mjs'
import {cards as chrono} from './k21-cards.mjs'
import {cards as aegis} from './k22-cards.mjs'
import {cards as ember} from './k23-cards.mjs'
import {cards as elixir} from './k24-cards.mjs'
const cards=[...aegis,...chrono,...ember,...elixir].map(c=>c.key==='r'?
 {...c,name:'Požičaný čas',effect:'loan',face:'Vráť 2 energie',rankII:'Vráť 3 energie'}:c)
export const byKey=new Map(cards.map(c=>[c.key,c]))
const powerKeys={A:'guardPower',B:'matrixPower',C:'sparkPower',E:'regenPower'}
const rewards=['A','B','C','E']
export const activeHealth=(team,state)=>parties[team].map(i=>({normal:[40,31,27,34],low:[22,16,14,17],hydra:[48,32,28,34]})[state][i])
export function setup(team,state,prize='',rewardII=false,scale){
 const rewardPowers={}
 for(const k of rewards){
  const c=byKey.get(k)
  rewardPowers[powerKeys[k]]=rewardII?c.upgraded:c.value
 }
 const ctx=arena('audit',1,{boss:Number(state!=='hydra'),team,hp:activeHealth(team,state),prize,rewardPowers,scale})
 for(const k of ctx.a.deck)assert.equal(ctx.a.cost(k),byKey.get(ctx.a.active(k)).cost)
 return ctx
}
const seeds=[30000,50000].flatMap(b=>Array.from({length:50},(_,i)=>b+i+1))
export function study(team,state){
 const deck=setup(team,state).a.deck
 const data=[]
 // On a replacement, compare the new spell both to a disabled slot and to the starter it replaced.
 function fight(ctx,seed,blocked='',policy='6',watch=''){
  const {a,begin,advance,plans,pick}=ctx,s=begin(seed)
  let seen=0,used=0,needed=0,firstFull=0
  while(!over(s)){
   assert(s.turn<=40&&!s.loan)
   const visible=s.hand.map(a.active)
   assert.equal(new Set(visible).size,visible.length)
   const hide=id=>({...s,hand:s.hand.filter(k=>a.active(k)!==id)})
   const menu=plans(blocked&&visible.includes(blocked)?hide(blocked):s)
   const line=pick(menu,policy).seq
   assert(!blocked||!line.some(([k])=>a.active(k)===blocked))
   if(visible.includes(watch)){
    seen++
    if(line.some(([k])=>a.active(k)===watch)){
     used++
     if(plans(hide(watch)).minKO>0&&menu.minKO===0)needed++
    }
   }
   const turn=s.turn
   advance(s,line)
   if(!firstFull&&(s.charge===6||s.fired))firstFull=turn
  }
  return {seen,used,needed,win:Number(!s.boss),intact:Number(!s.boss&&living(s)===3),hp:sum(s.life),
   turns:s.turn,firstFull:Number(firstFull===1)}
 }
 const base=setup(team,state)
 const originals=seeds.map(seed=>fight(base,seed))
 function evaluate(ctx,k,rank,prize,mode='6'){
  const card=byKey.get(k)
  const r={team,state,k,id:card.id,rank,prize:prize||'-',mode,n:0,seen:0,used:0,needed:0,
   wins:0,withoutWins:0,intact:0,withoutIntact:0,winPlus:0,winMinus:0,intactPlus:0,intactMinus:0,
   hp:0,withoutHP:0,turns:0,withoutTurns:0,baseWins:0,baseIntact:0,baseHP:0,baseTurns:0,firstFull:0}
  for(const [i,seed] of seeds.entries()){
   const x=fight(ctx,seed,'',mode,k),y=fight(ctx,seed,k),z=originals[i]
   r.n++;r.seen+=x.seen;r.used+=x.used;r.needed+=x.needed;r.firstFull+=x.firstFull
   r.wins+=x.win;r.withoutWins+=y.win;r.baseWins+=z.win
   r.intact+=x.intact;r.withoutIntact+=y.intact;r.baseIntact+=z.intact
   r.winPlus+=Number(x.win>y.win);r.winMinus+=Number(x.win<y.win)
   r.intactPlus+=Number(x.intact>y.intact);r.intactMinus+=Number(x.intact<y.intact)
   r.hp+=x.hp;r.withoutHP+=y.hp;r.baseHP+=z.hp;r.turns+=x.turns;r.withoutTurns+=y.turns;r.baseTurns+=z.turns
  }
  assert(r.used<=r.seen&&r.needed<=r.used)
  if(mode==='always')assert.equal(r.used,r.seen)
  assert.equal(r.wins-r.withoutWins,r.winPlus-r.winMinus)
  assert.equal(r.intact-r.withoutIntact,r.intactPlus-r.intactMinus)
  data.push(r)
 }
 for(const id of deck){
  evaluate(base,id,1,'')
  if(id==='r')evaluate(base,id,1,'','always')
  if(state==='hydra')continue
  const up=setup(team,state,'+'+id)
  evaluate(up,id,2,'+'+id)
  if(id==='r')evaluate(up,id,2,'+'+id,'always')
  if(!tradable(id))continue
  for(const rank of [1,2]){
   const ctx=setup(team,state,'*'+id,rank===2)
   const k=ctx.a.active(id)
   assert.equal(k,rewards[parties[team][ctx.a.owner(id)]])
   evaluate(ctx,k,rank,'*'+id)
  }
 }
 return data
}
