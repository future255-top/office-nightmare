// Ember K2.3. IDs stay stable. These spells only apply in the offline simulator.
import assert from 'node:assert/strict'
import {training} from './k15-rules.mjs'
import {profile} from './k161-keeper.mjs'
import {matrix} from './k21-cards.mjs'
import {forecast} from './k2-forecast.mjs'

const draft=[
 ['ember-formula','w','Chybná formula',1,'weaken',3,4,'fracture','Útok bossa −3','Útok bossa −4','OSLABENIE'],
 ['ember-pretazenie','h','Prehriatie',2,'burn',4,5,'overheat','Horenie 2 × 4','Horenie 2 × 5','HORENIE'],
 ['ember-odchylka','p','Tepelná poistka',1,'counter',3,5,'rebound','Útok 3|+4 za plný blok','Útok 5|+4 za plný blok','PRIAMY ÚTOK'],
 ['ember-makro','C','Iskra',1,'ignite',2,3,'spark','Útok 2|Horenie 4','Útok 3|Horenie 4','PRIAMY ÚTOK']
]
export const cards=Object.freeze(draft.map(([id,key,name,cost,effect,value,upgraded,animation,face,rankII,caption],tile)=>Object.freeze({
 id,key,name,cost,target:'boss',effect,value,upgraded,animation:'ember-'+animation,face,rankII,tile,caption,
 heroId:'ember',starter:key!=='C',artId:'card-'+id
})))
const spark=cards.find(c=>c.key==='C')
export function setup({team=0,prize='',rankII=false,power}={}){
 const swap=['*w','*h','*p'].includes(prize)
 assert(['','+w','+h','+p'].includes(prize)||swap)
 assert(!rankII||swap)
 assert(power===undefined||(swap&&!rankII))
 const sparkPower=power??(rankII?spark.upgraded:spark.value)
 return training({team,handSize:5,keeper:profile(),prize,sparkPower,rememberRedirect:true,matrixPower:matrix.value})
}
export const preview=(a,s,k)=>forecast(cards,a,s,k)
