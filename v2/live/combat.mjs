import {newTurn} from './combinations.mjs'
import {completeCard,settleOpening} from './opening-combos.mjs'
import {recoverParty,support,chosenSupport,prepare} from './opening-recovery.mjs'
import {openingTactics,fightSeed} from './opening-tactics.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {cue} from './cues.mjs'
import {parties,over} from '../../docs/simulations/k15-rules.mjs'
// One ruleset for practice, real turns and the next fight. No animation touches a save.
import {game,light} from '../../docs/simulations/k212c-spells.mjs'
import {keeperSeed} from '../../docs/simulations/k16-match.mjs'
import {roster,lock,limit,available} from '../../docs/simulations/k29-injury.mjs'
import * as prize from '../../docs/simulations/k27-rewards.mjs'
import {byKey} from '../../docs/simulations/k25-collection.mjs'
import {heroes} from '../../docs/simulations/k26-ulti.mjs'
export {prize,byKey,heroes,over}
// Reflection resolves after the hit. It can take down the boss even when
// the last hero has already fallen. Only a surviving party earns a win.
export function outcome(s){
 if(!over(s))return 'active'
 if(s.boss>0)return 'loss'
 return s.life.some(hp=>hp>0)?'win':'draw'
}
export const names=heroes.map(x=>x.name)
const initial=[0,1,2]
const settings={echoCap:5,serumShift:1,bashBonus:3,aimCover:true,
 emberReaction(a,s,i,j){if(a.intent(s).target.length<2)return false;s.sh[j]+=4;return true}}
export function rules(prize='',team=0,trialII=false,difficulty,run){
 const scale=encounterScale(difficulty)
 if(run?.edition==='D5')scale.tactics=openingTactics(run.seed,contract(difficulty),run.attempt)
 if(run?.v3)scale.response=settleOpening
 return game(team,team||prize?'normal':'hydra',prize,trialII,light,{...settings,scale})
}
export function dealt(seed=9485,rescue=null,difficulty,edition,v3=false){
 const run={...(difficulty===undefined?{}:{difficulty}),seed,rescue,prize:'',reward:null}
 if(v3&&edition==='D5')run.v3=true
 if(edition==='D5')return openAttempt({...run,edition,attempt:0},roster())
 return {...run,s:context(run).begin(seed)}
}
export function context(run){
 const benched=run.mastery&&run.prize?.startsWith('+')&&!parties[run.team||0].includes(prize.owner(run.prize.slice(1)))
 const ctx=rules(benched?'':run.prize,run.team||0,!!run.trialII,run.difficulty,run)
 if(run.trialII){const up=ctx.a.up;ctx.a.up=k=>up(k)||!byKey.get(ctx.a.active(k)).starter}
 if(run.help==='energy')ctx.secondEnergy=true
 if(run.max)run.max.forEach((v,i)=>ctx.a.life[i]=v)
 return ctx
}
export function advance(run){
 const r=run.reward
 if(!r?.prize||run.prize)throw Error('Chýba odmena')
 return keeperStart({...run,team:r.team,prize:r.prize,reward:null},nextTeam(r).pool)
}
function openAttempt(run,pool,help){
 const b=Number(!!run.prize),party=parties[run.team||0].map(i=>pool[i])
 const next={...run,reward:null,max:party.map(limit)}
 delete next.help
 const {a}=context(next)
 const {life,aid,card}=help===undefined?support(run.attempt,party,run.difficulty):
  chosenSupport(party,run.difficulty,help,a.deck.map(a.active))
 next.aid=aid
 if(help!==undefined)next.help=structuredClone(help)
 const seed=run.attempt?fightSeed(run.seed,b+1,run.attempt):b?keeperSeed(run.seed):run.seed
 const s={...a.begin(b,seed,life),loan:0}
 if(run.v3)s.combos=newTurn()
 prepare(s,a,aid,card)
 return {...next,s,entry:structuredClone(s)}
}
function keeperStart(run,pool){
 if(run.edition==='D5')return openAttempt({...run,attempt:0},pool)
 const party=parties[run.team||0].map(i=>pool[i])
 const next={...run,max:party.map(limit)}
 const s={...context(next).a.begin(1,keeperSeed(run.seed),party.map(h=>h.hp)),loan:0}
 return {...next,s,entry:structuredClone(s)}
}
export function validHelp(run,pool){
 if(run.help===undefined)return true
 if(!run.mastery||!run.attempt)return false
 try{
  const {help,aid,entry}=run
  if(aid!==(Array.isArray(help)?'card':help)||entry.e!==(aid==='energy'?5:4))return false
  if(!['none','energy','hp'].includes(help)&&!(Array.isArray(help)&&help.length===2&&
    help[0]==='card'&&entry.hand.includes(help[1])))return false
  if(!pool)return true
  const expected=openAttempt(run,run.s.b?pool:roster(),help)
  return JSON.stringify(expected.entry)===JSON.stringify(entry)
 }catch{return false}
}
export function retryRun(run,pool,help){
 if(run.edition==='D5'&&outcome(run.s)==='loss'){
  if(run.s.b&&!Array.isArray(pool))throw Error('Chýba zostava')
  return openAttempt({...run,attempt:run.attempt+1},run.s.b?pool:roster(),help)
 }
 return replayEntry(run,pool)
}
export function replayEntry(run,pool){
 if(run.edition==='D5')return {...run,s:structuredClone(run.entry),reward:null}
 if(!run.s.b)return dealt(run.seed,run.rescue,run.difficulty,run.edition)
 const e=run.entry
 if(e?.b===1&&e.turn===1&&Number.isInteger(e.boss)&&e.boss>0&&
  [e.life,e.hand,e.pile,e.discard,e.sh,e.fire].every(Array.isArray)&&
  e.life.length===3&&e.life.every(hp=>Number.isInteger(hp)&&hp>0)&&e.hand.length)
  return {...run,s:structuredClone(e),reward:null}
 // Older saves can still carry the locked roster even without an entry.
 // Rebuild its exact deal without charging the revival cost again.
 if(!Array.isArray(pool))throw Error('Chýba uložená zostava pred súbojom s Keeperom.')
 return keeperStart({...run,reward:null},pool)
}
function recovered(r){
 return recoverParty(1,roster(),initial,r.before,r.unlocked?[34]:[],r.recovery)
}
export function lineups(r){
 const pool=recovered(r)
 return parties.map((ids,i)=>i).filter(i=>(!i||r.unlocked)&&available(pool,parties[i]))
}
export function nextTeam(r){
 return lock(recovered(r),parties[r.team||0],r.prize?.startsWith('*')?'NEW':'II',4)
}
export function chooseTeam(r,team){
 if(r.prize||!lineups(r).includes(team))throw Error('Nedostupná zostava')
 const {options,choosing,...offer}=r
 const next={...offer,team,selected:null,out:null,filter:null,page:0,replacing:false}
 next.healed=nextTeam(next).pool.slice(0,3).map(h=>h.hp)
 return next
}
// Use the roster from before the rescue for the reward. A newly
// rescued substitute can still cover an injured hero in the next fight.
function directReward(r){
 if(!r.unlocked)return chooseTeam(r,0)
 const pool=recovered(r).pool
 const score=i=>parties[i].reduce((s,h)=>s+(h===3?0:r.before[h]/pool[h].max),0)
 const legal=lineups(r).sort((a,b)=>score(b)-score(a)||a-b)
 const base=legal.includes(0)?0:legal[0]
 const ids=initial.filter(h=>legal.some(i=>parties[i].includes(h)))
 const teams={}
 for(const h of ids)teams[h]=parties[base].includes(h)?base:legal.find(i=>parties[i].includes(h))
 return {...chooseTeam(r,base),options:{base,ids,teams,preRescue:true}}
}
export function finish(run){
 if(run.s.b||outcome(run.s)!=='win'||run.reward?.prize)return run
 if(!run.reward){
  const r=prize.open({seed:run.seed,won:true,hp:run.s.life})
  if(run.edition==='D5')r.recovery=run.difficulty
  if(run.rescue==='Elixir')r.unlocked=true
  run.reward=directReward(r)
 }else if(run.reward.choosing||run.reward.unlocked&&!run.reward.options?.preRescue){
  // Migrate only unclaimed rewards. Keep a valid focus or exchange even
  // when its page moved. An old recruit-only page returns to page one.
  const old=run.reward,ids=old.selected&&prize.owner(old.selected)
  let r=directReward(old)
  const allowed=prize.recipients(r)
  if(allowed.includes(old.filter))r=prize.act(r,'filter',old.filter)
  const pages=prize.pages(r)
  if(allowed.includes(ids)){
   const page=pages.findIndex(row=>row.includes(old.selected))
   if(page>=0){
    r=prize.act({...r,page},'select',old.selected)
    if(old.replacing&&!byKey.get(old.selected).starter){
     r=prize.act(r,'replace')
     if(prize.candidates(r).some(c=>!c.locked&&c.key===old.out))r=prize.act(r,'remove',old.out)
    }
   }
  }else if(!old.selected&&pages[old.page])r.page=old.page
  run.reward=r
 }
 return run
}
export function goal(a,k){
 if(k.startsWith('!'))return [0,3].includes(a.slots[+k[1]])?'team':'boss'
 const c=a.active(k)
 return a.targeted(k)?'ally':['g','A','r'].includes(c)?'team':'boss'
}
export function selectionTarget({ctx,key,ult}){
 if(Number.isInteger(ult)&&ult>=0)return goal(ctx.a,'!'+ult)
 return key?goal(ctx.a,key):null
}
export function usable(ctx,s,k){
 if(over(s))return false
 if(k==='end')return true
 if(/^![012]$/.test(k))return ctx.a.available(s,+k[1])
 return s.hand.includes(k)&&s.e>=ctx.a.cost(k)&&s.life[ctx.a.owner(k)]>0
}
// A presentation receives only its own caster, current target and numeric tier.
// No lookup of teammates, their visual anchors, or their animation tracks.
export function action(ctx,s,k,aim=0){
 const {a}=ctx
 if(!usable(ctx,s,k)||(!k.startsWith('!')&&k!=='end'&&a.targeted(k)&&(!Number.isInteger(aim)||!s.life[aim])))return null
 const before=s,x=structuredClone(s),ending=k==='end',ult=k[0]==='!'
 const id=ending?k:ult?'!'+a.slots[+k[1]]:a.active(k)
 const owner=ending?-1:ult?+k[1]:a.owner(k)
 const rank=!ending&&!ult&&a.up(k)?2:1, power=id==='!1'?a.allies(s):0
 const bonus=id==='B'&&s.watchTurn===s.turn&&s.atLoan===s.loan?Math.min(5,s.direct||0):0
 const intent=a.intent(s)
 if(ending){
  ctx.advance(x,[])
  if(ctx.secondEnergy&&s.turn===1&&x.turn===2&&!over(x))x.e++
 }
 else ctx.cast(x,k,aim)
 let combinations
 if(s.combos){
  if(ending){
   combinations=x.comboResult??[]
   delete x.comboResult
   x.combos=newTurn(s.combos.secret)
  }else if(!ult)combinations=completeCard(a,s,x,id,aim)
 }
 const hits=[]
 let hp=s.boss,ward=s.ward
 const hit=(kind,at,amount,bypass=false)=>{
  if(!hp||!amount)return
  const block=bypass?0:Math.min(ward,amount),lost=Math.min(hp,amount-block)
  hp-=lost;ward-=block
  if(block+lost)hits.push({kind,at,block,lost,hp,ward})
 }
 const doses=s.fire.slice(),core=Number(!s.ignited&&x.ignited)
 const raw={a:6+rank*2,u:8+rank*2,B:6+rank*2+bonus,'!1':14+4*power}[id]||0
 const at={a:.525,u:.875,B:1.145,r:1.505,'!1':2.48,'!0':1.32,'!2':1.32,end:.72}[id]??.57
 if(raw){
  hit('direct',at,raw)
  if(id==='u'&&doses.length)hit('fire',1.42,doses.reduce((v,n)=>v+n,core),true)
  if(!ult&&x.plus)hit('echo',id==='a'?.77:id==='B'?1.685:doses.length?1.89:1.31,1)
  if(combinations)for(const effect of combinations)if(effect.damage||effect.blocked)
   hit('combo',hits.at(-1)?.at??at,effect.damage+effect.blocked,effect.id===62)
 }else if(hp>x.boss||ward>x.ward) hits.push({kind:ending?'fire':'direct',at,block:Math.max(0,ward-x.ward),lost:hp-x.boss,hp:x.boss,ward:x.ward})
 if(hp===0&&hits.length)hits.at(-1).ward=x.ward
 const echo=hits.find(v=>v.kind==='echo')?.at??null
 const duration=Math.max((echo||0)+.59,({a:1.17,u:doses.length?2.08:1.65,B:1.93,r:2.26,'!1':3.2,'!2':2.05,'!0':2.05,end:1.32}[id]??1.07))
 return cue({...(combinations?.length?{combinations}:{}),id,owner,aim,rank,raw,power,bonus,at,hits,duration,doses,core,echo,passive:echo!=null,
  hp:s.boss,ward:s.ward,turn:s.turn,life:s.life,resolved:{hp:x.boss,ward:x.ward},before,after:x,intent,
  refund:rank+1},ctx)
}
export const rewrites={
 r:['Požičaný čas',1,'Získaj 2 energie|Ďalší ťah −1','Získaj 3 energie|Ďalší ťah −1',2,3],
 d:['Úder štítom',1,'Útok 4|So štítom 7','Útok 6|So štítom 9',4,6],
 B:['Časová ozvena',2,'Útok 8|Ozvena až +5','Útok 10|Ozvena až +5',8,10],
 C:['Krycí oheň',1,'Horenie 4|Pri plošnom štít 4','Horenie 5|Pri plošnom štít 4',4,5],
 x:['Dvojité sérum',2,'Útok 6 a +2 HP|Pri horení útok 16','Útok 8 a +2 HP|Pri horení útok 18',6,8],
 t:['Delená dávka',2,'Tím +2 HP|Cieľ navyše +3','Tím +3 HP|Cieľ navyše +3',2,3]}
export function cards(){
 for(const [key,[name,cost,face,rankII,value,upgraded]] of Object.entries(rewrites)){
  const c=byKey.get(key)
  byKey.set(key,{...c,name,cost,face,rankII,value,upgraded})
 }
}
