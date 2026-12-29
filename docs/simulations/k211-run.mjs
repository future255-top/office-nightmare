import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {arena,seeds,living,cases} from './k211-loan.mjs'
import {sum,over} from './k15-rules.mjs'
import {policy} from './k16-run.mjs'
const name=process.argv[2],penalty=1
const offset=Number(process.argv[3]??0)
assert(cases[name]&&[0,60000].includes(offset))
const {a,begin,advance,plans,pick}=arena(name,penalty)
const modes=['never','first','always','4','6','8']
const stats=modes.map(mode=>({name,offset,mode,n:0,wins:0,intact:0,hp:0,turns:0,seen:0,uses:0,repay:0,fastCharge:0,
 gainedWin:0,lostWin:0,gainedIntact:0,lostIntact:0}))
const pairs={name,offset,decisions:0,use:0,borrowWins:0,skipWins:0,borrowIntact:0,skipIntact:0,
 bothIntact:0,hpHigher:0,hpLower:0,hpSame:0,paid:0,KOFromBill:0,KOFromBillSaved:0,
 forcedLoss:0,billCostsIntact:0,billSavesIntact:0}
const examples={}
function result(s){
 return {win:!s.boss,all:!s.boss&&living(s)===3,hp:sum(s.life),turn:s.turn,life:s.life}
}
function play(s,mode,log=null){
 while(!over(s)){
  assert(s.turn<=40&&!s.loan)
  const p=plans(s),choice=pick(p,mode)
  if(log){
   log.turns++
   if(p.yes)log.seen++
   const loan=choice!==p.no
   if(loan)log.uses++
   if(s.turn===1&&s.charge===0&&loan&&choice.seq.reduce((u,[k])=>u+(k.startsWith('!')?0:a.cost(k)),0)>=6)log.fastCharge++
   advance(s,choice.seq)
   if(loan&&!over(s)){assert.equal(s.e,4-penalty);log.repay++}
  }else advance(s,choice.seq)
 }
 return result(s)
}
function view(s){
 return {turn:s.turn,energy:s.e,hand:s.hand.slice(),life:s.life.slice(),boss:s.boss,charge:s.charge,usedUlt:!!s.fired,shield:s.sh.slice(),fire:s.fire.slice(),intent:a.intent(s).forces}
}
function next(s,plan){
 return advance(structuredClone(s),plan.seq)
}
function contrast(seed,s,p){
 pairs.decisions++
 const withLoan=next(s,p.yes),without=next(s,p.no)
 const left=play(structuredClone(withLoan),'6'),right=play(structuredClone(without),'6')
 pairs.borrowWins+=Number(left.win&&!right.win);pairs.skipWins+=Number(right.win&&!left.win)
 pairs.borrowIntact+=Number(left.all&&!right.all);pairs.skipIntact+=Number(right.all&&!left.all)
 if(left.all&&right.all){
  pairs.bothIntact++
  pairs[left.hp>right.hp?'hpHigher':left.hp<right.hp?'hpLower':'hpSame']++
 }
 if(!examples.save&&left.all&&!right.all&&living(withLoan)>living(without))
  examples.save={seed,start:view(s),play:p.yes.seq,skip:p.no.seq,left,right}
 if(over(withLoan))return
 pairs.paid++
 // Isolate the debt. Exactly the same actions, HP, deck, RNG and next hand,
 // only the starting energy of that one next turn is changed.
 const free={...structuredClone(withLoan),e:4}
 const paidLine=pick(plans(withLoan),'6'),freeLine=pick(plans(free),'6')
 const after=next(withLoan,paidLine),instead=next(free,freeLine)
 const freeResult=play(structuredClone(instead),'6')
 pairs.KOFromBill+=Number(living(after)<living(instead))
 pairs.KOFromBillSaved+=Number(living(after)>living(instead))
 pairs.billCostsIntact+=Number(!left.all&&freeResult.all)
 pairs.billSavesIntact+=Number(left.all&&!freeResult.all)
 const forced=plans(withLoan).minKO>0&&plans(free).minKO===0
 if(forced)pairs.forcedLoss++
 if(forced&&!examples.cost&&right.all&&!left.all&&freeResult.all&&living(withLoan)===3&&living(instead)===3){
  const skipLine=pick(plans(without),'6'),cleanAfter=next(without,skipLine)
  examples.cost={seed,start:view(s),play:p.yes.seq,skip:p.no.seq,bill:view(withLoan),clean:view(without),
    paidLine:paidLine.seq,freeLine:freeLine.seq,skipLine:skipLine.seq,skipLife:cleanAfter.life,paidLife:after.life,freeLife:instead.life,left,right,freeResult}
 }
}
for(const seed of seeds.map(s=>s+offset)){
 const start=begin(seed)
 if(seed%25===1)assert.deepEqual(plans(start).no.seq,policy(a,start,'never'))
 const runs=stats.map(row=>{
  const v=play(structuredClone(start),row.mode,row)
  row.n++;row.wins+=Number(v.win);row.intact+=Number(v.all);row.hp+=v.hp
  return v
 })
 const baseline=runs[2]
 runs.forEach((v,i)=>{
  const row=stats[i]
  row.gainedWin+=Number(v.win&&!baseline.win);row.lostWin+=Number(!v.win&&baseline.win)
  row.gainedIntact+=Number(v.all&&!baseline.all);row.lostIntact+=Number(!v.all&&baseline.all)
 })
 const s=structuredClone(start)
 while(!over(s)){
  const p=plans(s),action=pick(p,'6')
  if(p.yes){contrast(seed,s,p);pairs.use+=Number(action===p.yes)}
  advance(s,action.seq)
 }
 assert.deepEqual(result(s),runs[4])
}
assert.equal(pairs.decisions,stats[4].seen)
assert.equal(pairs.use,stats[4].uses)
for(const row of stats){
 assert(row.uses<=row.seen&&row.repay<=row.uses)
 if(['first','always'].includes(row.mode))assert.equal(row.uses,row.seen)
 assert.equal(row.intact,stats[2].intact+row.gainedIntact-row.lostIntact)
 assert.equal(row.wins,stats[2].wins+row.gainedWin-row.lostWin)
}
const refName={HydraI:'Hydra',KeeperShield:'Keeper',KeeperII:'KeeperII'}
if(!offset&&refName[name]){
 const old=readFileSync(new URL('./k210-energy.csv',import.meta.url),'utf8').split('\n').find(l=>l.startsWith(refName[name]+',never,')).split(',')
 const x=stats[0]
 assert.deepEqual([x.wins,x.intact,x.turns,x.seen],old.slice(3,7).map(Number))
}
console.log(JSON.stringify({stats,pairs,examples}))
