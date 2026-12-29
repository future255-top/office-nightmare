// Elixir K2.4. Available only for post-rescue offline trials.
import assert from 'node:assert/strict'
import {training} from './k15-rules.mjs'
import {profile} from './k161-keeper.mjs'
import {matrix} from './k21-cards.mjs'
import {forecast} from './k2-forecast.mjs'
const draft=[
 ['elixir-obnova','l','Prenos zostatku',1,'ally','overflow',7,9,'transfer','+7 HP|Zvyšok na štít','+9 HP|Zvyšok na štít','LIEČENIE'],
 ['elixir-hodnoty','t','Doplnenie hodnôt',2,'team','healAll',3,4,'refill','+3 HP|pre všetkých','+4 HP|pre všetkých','HP PRE KAŽDÉHO'],
 ['elixir-korekcia','x','Katalyzátor',2,'boss','catalyst',8,10,'catalyst','Útok 8|Pri horení 16','Útok 10|Pri horení 18','ÚTOK BEZ OHŇA / S OHŇOM'],
 ['elixir-autoobnova','E','Automatická obnova',1,'ally','regen',4,5,'restore','+4 HP teraz|+4 HP o ťah','+5 HP teraz|+5 HP o ťah','LIEČENIE V DVOCH ŤAHOCH']
]
export const cards=Object.freeze(draft.map(([id,key,name,cost,target,effect,value,upgraded,animation,face,rankII,caption],tile)=>Object.freeze({
 id,key,name,cost,target,effect,value,upgraded,animation:'elixir-'+animation,face,rankII,tile,caption,
 heroId:'elixir',starter:key!=='E',artId:'card-'+id
})))
const restore=cards.find(c=>c.key==='E')
export function setup({team=1,prize='',rankII=false,power}={}){
 const swap=['*l','*t'].includes(prize)
 assert([1,2,3].includes(team))
 assert(['','+l','+t','+x'].includes(prize)||swap)
 assert(!rankII||swap)
 assert(power===undefined||(swap&&!rankII))
 const regenPower=power??(rankII?restore.upgraded:restore.value)
 return training({team,handSize:5,keeper:profile(),prize,regenPower,rememberRedirect:true,matrixPower:matrix.value})
}
export const preview=(a,s,k,aim)=>forecast(cards,a,s,k,aim)
