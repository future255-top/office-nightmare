import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {C,K} from './fixture3.mjs'
import * as M from './catalog.mjs'
import {mandatory} from './campaign.mjs'
import {achievements} from './achievements.mjs'
import {documents} from './documents.mjs'
import {order,chapters,required} from './.inputs/mp3/docs/content/kitchen-story/campaign.mjs'
import {rescues,route} from './.inputs/mp3/docs/content/kitchen-story/rescues.mjs'
import {modelBoss,secrets} from './.inputs/mp3/docs/content/combat-dialogues/adapter.mjs'
import {catalog} from './.inputs/mp3/docs/content/combat-dialogues/dialogue.mjs'
import * as B from './.inputs/mp3/docs/content/combat-dialogues/roster.mjs'
import {rescuable} from './.inputs/mp3/v2/campaign/catalog.mjs'
import {cards} from './.inputs/mp3/docs/simulations/b2-cards.mjs'
import {FIRST_RESCUES,routeFor} from './.inputs/mp3/docs/simulations/b1-routes.mjs'
import {allRecipes} from './.inputs/mp3/docs/simulations/b8-campaign/synergy.mjs'
import {required as story} from './.inputs/mp3/docs/simulations/b8-campaign/d4.mjs'
import {pathsFor} from './.inputs/mp3/docs/simulations/b8-campaign/mastery.mjs'
assert.deepEqual(M.difficulties,C.contracts)
assert.deepEqual(M.heroes.map(x=>x.id),B.heroes)
assert.deepEqual(required,mandatory)
assert.deepEqual(story,required)
assert.deepEqual(rescuable.map(x=>x.toLowerCase()),FIRST_RESCUES)
const bosses=order.map(({stage,id,key},i)=>{
 const model=Array.from({length:15},(_,j)=>j+1).find(n=>modelBoss(n)===B.bosses[i])
 assert.deepEqual([id,key,stage],[M.bosses[i].id,M.bosses[i].key,i+1])
 assert.equal(B.required[B.bosses[i]],required[stage])
 return {stage,id,key,model,bd:B.bosses[i],required:required[stage]}
})
const deck=cards.map(c=>{
 const m=M.card(c.id)
 for(const k of Object.keys(m))assert.equal(m[k],c[k],c.id+'/'+k)
 return [c.id,c.key,c.heroId,Object.keys(pathsFor(c.id)??{})]
})
const routes=rescues.map(r=>{
 assert.deepEqual(route(r.hero),routeFor(r.hero))
 for(const id of r.cardIds)assert.equal(M.card(id).heroId,r.hero)
 return [r.hero,r.id,r.abilityId]
})
const pairs=catalog.filter(x=>x.kind==='pair'&&x.id.endsWith('.1'))
const combos=allRecipes.map(({id,keys})=>{
 const r=M.recipes.find(x=>x.id===id)
 assert.deepEqual(keys,r.cards.map(x=>M.card(x).key))
 const actors=r.cards.map(x=>M.card(x).heroId)
 const p=pairs[id-1]
 if(id<=55)assert.deepEqual(actors,p?[p.first,p.last]:secrets[id-46])
 return [id,id>55?id-10:id>45?id-45:id,p?.id??(id<=55?'triple':null)]
})
const ids=a=>{const out=a.map(x=>x.id);assert.ok(M.unique(out));return out}
const result={heroes:B.heroes,bosses,routes,deck,combos,contracts:C.contracts.map(C.contract),
 achievements:ids(achievements),documents:ids(documents),chapters:ids(chapters.flatMap(x=>[x.entry,x.phase,x.win].filter(Boolean))),
 dialogue:ids(catalog),lines:ids(catalog.flatMap(x=>x.lines)).length,
 protocol:{ks:['interrupted','resolved'],d5:'interrupts/strikes absent in b10-run rows',repeat:'KS once per battle'},
 missing:['BD18 reward recipes 56-85 have no dedicated pair entry','v21 battle only stages 1-2']}
const json=JSON.stringify(result,null,1)+'\n'
if(process.argv.includes('--record'))writeFileSync('map3.json',json)
else assert.equal(readFileSync('map3.json','utf8'),json)
console.log('map',deck.length,combos.length,result.dialogue.length,result.lines)
