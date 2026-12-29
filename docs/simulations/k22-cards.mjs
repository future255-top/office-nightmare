// Aegis K2.2. The K1.5 slot model and public game IDs are preserved.
// This module is for offline review, never the active campaign or its saves.
import assert from 'node:assert/strict'
import {training} from './k15-rules.mjs'
import {profile} from './k161-keeper.mjs'
import {matrix} from './k21-cards.mjs'

const draft=[
 ['aegis-validacia','v','Validácia dát',1,'ally','shield',8,10,'validate','Štít 8|pre jedného','Štít 10|pre jedného','SILA ŠTÍTU'],
 ['aegis-duplicity','d','Kontrola duplicít',1,'boss','attack',6,8,'split','Útok 6','Útok 8','SILA ÚTOKU'],
 ['aegis-zaloha','g','Záložná kópia',2,'team','shieldAll',5,6,'dome','Štít 5|pre všetkých','Štít 6|pre všetkých','ŠTÍT PRE KAŽDÉHO'],
 ['aegis-sklad','A','Zastupovanie',1,'none','redirect',11,13,'intercept','Štít 11 pre seba|Preber cielený útok','Štít 13 pre seba|Preber cielený útok','VLASTNÝ ŠTÍT']
]
export const cards=Object.freeze(draft.map(([id,key,name,cost,target,effect,value,upgraded,animation,face,rankII,caption],tile)=>Object.freeze({
 id,key,name,cost,target,effect,value,upgraded,animation:'aegis-'+animation,face,rankII,tile,caption,
 heroId:'aegis',starter:key!=='A',artId:'card-'+id
})))
const guard=cards.find(c=>c.key==='A')
export function setup({team=0,prize='',rankII=false,power}={}){
 const swap=['*v','*g'].includes(prize)
 assert(['','+v','+d','+g'].includes(prize)||swap)
 assert(!rankII||swap)
 assert(power===undefined||(swap&&!rankII))
 const guardPower=power??(rankII?guard.upgraded:guard.value)
 return training({team,handSize:5,keeper:profile(),prize,guardPower,rememberRedirect:true,matrixPower:matrix.value})
}
// Forecast end of turn after this one cast, without leaking the next hand.
// Separate immediate card effects from subsequent fire, enemy action and counters.
export function preview(a,s,k,aim){
 const c=cards.find(v=>v.key===a.active(k))
 assert(c&&s.hand.includes(k)&&s.e>=a.cost(k))
 if(a.targeted(k))assert(Number.isInteger(aim)&&s.life[aim]>0)
 const x=structuredClone(s)
 a.cast(x,k,aim)
 const damage=s.boss-x.boss,absorbed=s.ward-x.ward
 const shield=x.sh.map((n,i)=>n-s.sh[i])
 const r=a.resolve(x)
 return {id:c.id,cost:s.e-x.e,damage,absorbed,shield,charge:x.charge,
  signer:s.b&&s.t===2?x.signer:null,targets:r.target,loss:s.life.map((hp,i)=>hp-x.life[i]),
  fire:r.tick,echo:r.echo,reflected:r.reflected,crystal:x.crystal,remaining:x.boss}
}
