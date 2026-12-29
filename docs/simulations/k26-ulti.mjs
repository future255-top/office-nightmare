// Display model for the K2.6 offline proposal. Never advance the draw pile in a forecast.
import assert from 'node:assert/strict'
import {setup} from './k21-cards.mjs'
import {sum,over} from './k15-rules.mjs'

export const heroes=[
 {name:'Aegis',color:'#61eaff',ink:'#033779',theme:'sapphire',
  passive:'Pamäť kryštálu',trigger:['Ak tím úplne zablokuje útok,','Aegis začne ďalší ťah so štítom 1.'],
  title:'Nedobytný archív',effect:['Štít 8 pre každého. Odrazí polovicu','pohlteného útoku, najviac 8.']},
 {name:'Chronos',color:'#ff8274',ink:'#78051a',theme:'ruby',
  passive:'Presný súčet',trigger:['Ak jeho bežná karta minie poslednú','energiu, pridá úder za 1.'],
  title:'Veľká uzávierka',effect:['Útok 14. Pridaj 4 za každého spojenca,','ktorý už v tomto ťahu zahral kartu.']},
 {name:'Ember',color:'#ffbe4a',ink:'#873106',theme:'amber',
  passive:'Žeravé jadro',trigger:['Prvá dávka ohňa v každom ťahu','získa +1 aj pri odpálení.'],
  title:'Kolaps serverovne',effect:['Útok 12 a dve dávky ohňa po 4.','V rade sú najviac štyri dávky.']},
 {name:'Elixir',color:'#5dffb4',ink:'#014c3a',theme:'emerald',
  passive:'Druhá dávka',trigger:['Prvý vyliečený hrdina získa v ďalšom','ťahu ešte 1 HP, ak prežije.'],
  title:'Núdzová obnova',effect:['Každému živému doplní až 8 HP.','Prebytok zmení na štít do 5 na osobu.']}
]
export function gauge(a,s){
 const choices=a.indices(s).filter(i=>a.available(s,i))
 const mode=over(s)?'over':s.fired?'spent':s.charge<a.cap?'charging':s.e<2?'short':'ready'
 assert.equal(Boolean(choices.length),mode==='ready')
 return {mode,choices,points:s.charge,cap:a.cap,short:Math.max(0,2-s.e)}
}
export function preview(a,s,i){
 assert(gauge(a,s).choices.includes(i))
 const x=structuredClone(s),id=a.slots[i]
 a.cast(x,'!'+i)
 const shield=x.sh.map((v,j)=>v-s.sh[j]),heal=x.life.map((v,j)=>v-s.life[j])
 const energy=s.e-x.e,hit=s.boss-x.boss,ward=s.ward-x.ward
 const fire=x.fire.slice(s.fire.length)
 const plan=a.intent(x)
 const result=a.resolve(x)
 const incoming=result.target.map(j=>[j,plan.forces[j]])
 const loss=s.life.map((v,j)=>v+heal[j]-x.life[j])
 const after=x.boss
 return {id,i,energy,shield,heal,hit,ward,fire,incoming,after,team:sum(x.life)-sum(s.life),
  loss,tick:result.tick,echo:result.echo,reflect:result.reflected,stillBurning:x.fire,
  interrupted:x.interrupted,signer:s.b&&s.t===2?x.signer:null}
}
export function pick(a,s,i){
 if(i===null)return s
 const v=preview(a,s,i),next=structuredClone(s)
 a.cast(next,'!'+v.i)
 return next
}
export function scenario(){
 const a=setup(),start=a.begin(0,53)
 a.cast(start,'h');a.cast(start,'u');a.end(start)
 const five=structuredClone(start);a.cast(five,'p')
 const six=structuredClone(five);a.cast(six,'d')
 const low=structuredClone(six);a.cast(low,'v',0)
 const options=gauge(a,six).choices.map(i=>preview(a,six,i))
 const used=pick(a,six,0),memory=structuredClone(used)
 const report=a.end(memory)
 return {a,start,five,six,low,options,used,memory,report}
}
