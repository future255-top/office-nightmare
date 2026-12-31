// B1.2 · trasy prvej voľby a odomykanie pre simulátor.
// Model je zámerne oddelený od hráčskeho klienta a nemení živý balans.

import {heroes,byId} from './b1-heroes.mjs'

export const FIRST_RESCUES=Object.freeze([
 'elixir','oracle','hex','aurora','volt','nexus','nox'
])

const BASE_IDS=Object.freeze(heroes
 .filter(hero=>hero.availability.rescue===0)
 .map(hero=>hero.id))

const sameSet=(a,b)=>a.length===b.length&&a.every(id=>b.includes(id))

export function routeFor(firstId){
 if(!FIRST_RESCUES.includes(firstId))throw Error('Neplatná prvá záchrana '+firstId)
 return Object.freeze([firstId,...FIRST_RESCUES.filter(id=>id!==firstId)])
}

export const firstRoutes=Object.freeze(FIRST_RESCUES.map(routeFor))

export function unlockedFor(route,rescueCount){
 if(!Array.isArray(route)||route.length!==FIRST_RESCUES.length||!sameSet(route,FIRST_RESCUES))throw Error('Neplatná trasa záchrany')
 if(!Number.isInteger(rescueCount)||rescueCount<0||rescueCount>7)throw Error('Neplatný počet záchran')
 const ids=[...BASE_IDS,...route.slice(0,rescueCount)]
 return Object.freeze(ids.map(id=>byId.get(id)))
}

function combinations(items,size,start=0,prefix=[],result=[]){
 if(prefix.length===size){result.push(Object.freeze([...prefix]));return result}
 for(let i=start;i<=items.length-(size-prefix.length);i++)combinations(items,size,i+1,[...prefix,items[i]],result)
 return result
}

export function validParties(route,rescueCount){
 const unlocked=unlockedFor(route,rescueCount)
 return Object.freeze(combinations(unlocked,3))
}

export function validateRoutes(){
 if(firstRoutes.length!==7)throw Error('Musí existovať sedem prvých trás')
 for(const route of firstRoutes){
  if(route.length!==7||new Set(route).size!==7||!sameSet(route,FIRST_RESCUES))throw Error('Trasa nemá sedem jedinečných záchran')
  if(unlockedFor(route,0).length!==3||unlockedFor(route,1).length!==4||unlockedFor(route,7).length!==10)throw Error('Trasa má nesprávny počet odomknutých hrdinov')
  for(let count=0;count<=7;count++){
   const parties=validParties(route,count)
   if(parties.length===0)throw Error('Trasa nemá prípustnú zostavu')
   for(const party of parties){
    if(party.length!==3||new Set(party.map(hero=>hero.id)).size!==3||party.some(hero=>hero.maxHp<=0))throw Error('Neplatná zostava')
   }
  }
 }
 return true
}

validateRoutes()
