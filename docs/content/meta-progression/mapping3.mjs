import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {C,K} from './fixture3.mjs'
import * as M from './catalog.mjs'
import {mandatory} from './campaign.mjs'
import {achievements} from './achievements.mjs'
import {documents} from './documents.mjs'
import {extras} from './.inputs/mp3/docs/content/kitchen-story/bonuses.mjs'
import {stories} from './.inputs/mp3/docs/content/kitchen-story/stories.mjs'
import {scenes} from './.inputs/mp3/docs/content/kitchen-story/scenes.mjs'
import {witnesses} from './.inputs/mp3/docs/content/kitchen-story/witnesses.mjs'
import {bridges} from './.inputs/mp3/docs/content/kitchen-story/bridges.mjs'
import {variants} from './.inputs/mp3/docs/content/kitchen-story/continuity.mjs'
import {documents as found} from './.inputs/mp3/docs/content/kitchen-story/objects.mjs'
import {ambient} from './.inputs/mp3/docs/content/kitchen-story/ambient.mjs'
import {talks} from './.inputs/mp3/docs/content/kitchen-story/talks.mjs'
import * as E from './.inputs/mp3/docs/content/kitchen-story/ending.mjs'
import * as A from './.inputs/mp3/docs/content/kitchen-story/architect.mjs'
import {reunion,order,chapters,required} from './.inputs/mp3/docs/content/kitchen-story/campaign.mjs'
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
assert.deepEqual(K.contracts,C.contracts)
for(const h of M.heroes){
 assert.equal(K.maxHP[h.id],h.hp)
 assert.deepEqual(K.cards[h.id],cards.filter(c=>c.heroId===h.id).map(x=>x.id))
}
assert.equal(found.length,15)
assert.equal(found.filter(d=>d.source==='kitchen').length,12)
for(const {doc,object,visit,source} of found)assert.deepEqual(documents.find(d=>d.id===doc).kitchen,source==='archive'?null:{object,visit})
const storyIds=ids([reunion,...rescues,...variants,...scenes,...ambient,...extras,...stories.flatMap(s=>s.chapters),
 ...bridges.map(b=>b.approach),...witnesses.flatMap(w=>[w.notice,w.face,w.used,w.unused,w.won,w.echo]),
 ...chapters.flatMap(x=>[x.entry,x.phase,x.win].filter(Boolean)),A.testimony,A.doors([]),A.doors(B.heroes),
 A.support(B.heroes.slice(0,3),B.heroes.slice(3,5),B.heroes[5]),...Object.values(A.protocol),A.threshold,
 E.lastError,E.offer,E.choice,E.preview,E.question,E.accepted,E.monday,...E.epilogues.flatMap(e=>[e.base,e.extended]),E.after])
const result={storyIds,kitchenDocuments:found,talks:ids(talks),heroes:B.heroes,bosses,routes,deck,combos,contracts:C.contracts.map(C.contract),
 achievements:ids(achievements),documents:ids(documents),chapters:ids(chapters.flatMap(x=>[x.entry,x.phase,x.win].filter(Boolean))),
 dialogue:ids(catalog),lines:ids(catalog.flatMap(x=>x.lines)),
 protocol:{ks:['interrupted','resolved'],d5:'interrupts/strikes absent in b10-run rows',repeat:'KS once per battle'},
 missing:['BD18 reward recipes 56-85 have no dedicated pair entry','v21 battle only stages 1-2']}
const json=JSON.stringify(result,null,1)+'\n'
if(process.argv.includes('--record'))writeFileSync('map3.json',json)
else assert.equal(readFileSync('map3.json','utf8'),json)
console.log('map',deck.length,combos.length,result.dialogue.length,result.lines.length,result.storyIds.length)
