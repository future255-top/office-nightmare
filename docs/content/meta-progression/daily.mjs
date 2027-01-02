import {bosses,check,difficulties,teamOK,card} from './catalog.mjs'
import {defaultDeck,validateSetup,possible} from './archive.mjs'
import {prepare,judge} from './challenges.mjs'

export const generator='day-1'
export const zone='UTC'
export const pool=bosses.map(b=>b.id)
// A damage source, a protector and a flexible slot. No compulsory story powers.
const teams=[
 'chronos aegis ember','volt elixir hex','ember nexus oracle','nox aegis aurora',
 'chronos elixir volt','ember aegis hex','nox nexus chronos','volt aegis oracle',
 'ember elixir aurora','chronos aegis hex','volt nexus nox','ember aegis oracle',
 'chronos nexus aurora','nox elixir hex','ember nexus volt','chronos elixir oracle'
].map(x=>x.split(' '))
const rules=['CH-31','CH-32','CH-33','CH-34','CH-26','CH-29','CH-35']
const hash=text=>{
 let n=2166136261
 for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0
 return n
}
export function daily(date,version){
 check(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&
   typeof version==='string'&&/^[a-zA-Z0-9._+-]{1,48}$/.test(version))
 const time=Date.parse(date+'T00:00:00Z')
 check(Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===date)
 const day=time/86400000
 const key=generator+'/'+version,seed=hash(key+'/'+date)
 const rotate=(a,s)=>a[((day+hash(key+s))%a.length+a.length)%a.length]
 const team=[...rotate(teams,'team')],boss=rotate(pool,'boss'),challenge=rotate(rules,'rule')
 const deck=defaultDeck(team,'III').map((c,i)=>({...c,branch:seed&(1<<i)?'B':'A'}))
 const setup={mode:'daily',team,boss,deck,difficulty:difficulties[0]}
 validateSetup(setup)
 check(teamOK(team)&&possible(deck).length>=3&&deck.every(c=>card(c.id).kind==='base'))
 return {...setup,id:key+'/'+date,generator,version,date,zone,seed,challenge}
}
export const today=version=>daily(new Date().toISOString().slice(0,10),version)
export function openDaily(profile,date,version){
 const d=daily(date,version)
 const plan=prepare(profile,d.challenge,d)
 return {...d,start:plan.start,energyOverride:plan.energyOverride}
}
export function scoreDaily(profile,date,version,result){
 const d=openDaily(profile,date,version)
 return judge(profile,d.challenge,d,result)
}
