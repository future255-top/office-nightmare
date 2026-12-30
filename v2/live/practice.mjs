// Isolated real actions. A training hand can be reset at any time and is
// never written into the campaign slot, including on defeat, pause or reload.
import {byKey,context} from './combat.mjs'
export const practices=[
 ['v','g','d','A'],['a','r','u','B'],['w','h','p','C'],['l','t','x','E']
]
const replace=['g','u','h','t']
const preparePassive=['v','a','h','l']
export function trial(hero=1,spell='ult',rank=1,hot=false,team=hero===3?3:0){
 const passive=spell==='passive',ult=spell==='ult'
 const code=passive?preparePassive[hero]:spell
 const reward=!ult&&!byKey.get(code).starter
 const key=ult?'!'+hero:reward?replace[hero]:code
 const run={team,prize:reward?'*'+key:rank===2&&!ult?'+'+key:'',trialII:reward&&rank===2,
  seed:26,reward:null,training:true,rescue:team?'Elixir':null}
 const ctx=context(run),{a}=ctx
 const owner=a.slots.indexOf(hero)
 if(owner<0||!ult&&!a.deck.includes(key))throw Error('Chyba výberu hrdinu')
 const slot=ult?'!'+owner:key
 const keeper=!!run.team||!!run.prize
 for(;run.seed<256;run.seed++){
  const s=ctx.begin(run.seed)
  if(ult||s.hand.includes(key)){run.s=s;break}
 }
 const s=run.s
 if(!s)throw Error('Chýba karta')
 s.charge=6
 if(hero===3)s.life=a.life.map((n,i)=>n-(passive?12:[9,3,11][i]))
 if(hero===0&&code==='d')s.sh[owner]=6
 if(hero===0&&code==='A'){s.target=[1];s.t=0;s.base=15}
 if(hero===1){
  if(ult)s.marks=5
  if(passive)s.e=1
  if(code==='B'){s.direct=5;s.ordinary=1;s.atLoan=s.loan;s.watchTurn=s.turn}
 }
 if(code==='C'||code==='p'||hero===0&&ult||hero===0&&passive){
  if(keeper){s.t=2;s.base=9;s.signer=1}
  else{s.t=1;s.base=5}
  s.target=[0,1,2]
  if(code==='p')s.sh=[10,18,10]
 }
 if(code==='u'||code==='x'&&hot){
  s.fire=[4,4];s.burn=2
 }
 if(hero===0&&passive)s.sh=[8,8,8]
 if(!ult&&a.active(key)!==code)throw Error('Nesprávna náhrada')
 return {run,key:ult?null:key,ult:ult?owner:null,slot,passive,hero,spell,rank,hot,team}
}
