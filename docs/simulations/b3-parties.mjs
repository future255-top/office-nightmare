// B3.2 · Combinations are sets of permanent IDs. Array order here is for
// enumeration only. Keep the actual combat slots when resolving actions.
import {heroes} from './b1-heroes.mjs'
import {FIRST_RESCUES,unlockedFor,validParties} from './b1-routes.mjs'
import {available,limit} from './k29-injury.mjs'

const ids=heroes.map(h=>h.id)
export const pairs=Object.freeze(ids.flatMap((id,i)=>
 ids.slice(i+1).map(other=>Object.freeze([id,other]))))
export const trios=Object.freeze(validParties(FIRST_RESCUES,FIRST_RESCUES.length)
 .map(group=>Object.freeze(group.map(h=>h.id))))

function status(hero,health){
 const {id,maxHp:max}=hero
 if(health===undefined)return {id,max,hp:max,wound:false,down:false}
 if(!health||!Object.hasOwn(health,id)||!health[id])throw Error('Chýba stav hrdinu '+id)
 const {hp,wound=false,down=false}=health[id]
 if(typeof wound!=='boolean'||typeof down!=='boolean'||!Number.isInteger(hp)||
    hp<0||hp>limit({max,wound})||(down&&(!wound||!hp)))throw Error('Neplatný stav hrdinu '+id)
 return {id,max,hp,wound,down}
}

// Omitted health = healthy reference roster. Otherwise supply all unlocked
// fighters by ID, after recovery and before paying for the chosen party.
// "down" marks the last victory only. An older wound just caps HP.
// B5 owns revival payments, rest and kitchen treatment. Never charge a preview.
export function partyOptions(route,rescues,{mode='model',health}={}){
 if(!['model','v21'].includes(mode))throw Error('Neznámy režim')
 const unlocked=unlockedFor(route,rescues)
 if(mode==='v21'&&rescues>=2)return Object.freeze([]) // no third fight in v21
 const pool=unlocked.filter(h=>mode==='model'||h.status==='live')
  .map(h=>status(h,health)).filter(h=>h.hp>0)
 const index=new Map(pool.map((h,i)=>[h.id,i]))
 const down=pool.flatMap((h,i)=>h.down?[i]:[])
 // A victory requires at least one survivor in the previous trio.
 if(down.length>2)throw Error('Po výhre môžu byť vyradení najviac dvaja')
 if(pool.length<3)return Object.freeze([])
 const choices=[]
 for(const members of trios){
  if(!members.every(id=>index.has(id)))continue
  const indices=members.map(id=>index.get(id))
  if(!available({pool,down},indices))continue
  const emergency=members.filter(id=>pool[index.get(id)].down)
  choices.push(Object.freeze({members,emergency:Object.freeze(emergency)}))
 }
 return Object.freeze(choices)
}
