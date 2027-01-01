import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {comboEvidence} from './client.mjs'
import {confirmedLiveFrame} from './events.mjs'
import {heroes} from './roster.mjs'
import {startDialogue} from './dialogue.mjs'
const root=pathToFileURL(resolve(process.argv[2])+'/').href
const {cards}=await import(root+'docs/simulations/b2-cards.mjs')
const {afterCard,newTurn,discoveredRecipes}=await import(root+'v2/live/combinations.mjs')
const owner=k=>cards.find(x=>x.key===k).heroId
const map=discoveredRecipes(Array.from({length:85},(_,i)=>i+1))
assert.equal(map.length,85)
const results=[]
for(const {id,keys} of map){
 const actors=keys.map(owner),actor=actors.at(-1),triple=keys.length===3
 const party=[...actors,...heroes.filter(h=>!actors.includes(h))].slice(0,3)
 const cfg={party,boss:'hydra',battleId:'v3',seed:id,timing:'salient'}
 const h={team:party.map(id=>({id,max:40,hp:30})),boss:60,maxBoss:80}
 const step={before:h,after:h,actor,action:'card',confirmed:true}
 const packet={source:'commit',model:1,battleId:'v3',turn:1,seq:1,phase:1,steps:[step]}
 const play=ks=>ks.reduce((r,k)=>afterCard(r.turn,k),{turn:newTurn(),earned:[]})
 const r=play(keys)
 assert.ok(r.earned.includes(id))
 assert.ok(!play(keys.toReversed()).earned.includes(id))
 assert.ok(!play(keys.slice(0,-1)).earned.includes(id))
 assert.ok(!play(keys.slice(1)).earned.includes(id))
 assert.equal(r.refund,r.earned.filter(i=>i<46||i>55).length)
 // Synthetic award receipt, only the recipe recogniser is active for all 85.
 const f={id:keys.at(-1),before:{combos:play(keys.slice(0,-1)).turn},after:{combos:r.turn},
  combinations:[{id,energy:triple?0:1}]}
 assert.deepEqual(comboEvidence(f,[]),[])
 const known=comboEvidence(f,[id])
 assert.equal(known.length,1)
 step.recipes=known.map(x=>x.id)
 const frame=confirmedLiveFrame(cfg,packet)
 const type=triple?'triple':id>55?'rewardCombo':'combo'
 const event=frame.events.find(e=>e.type===type)
 assert.equal(event?.actor,actor)
 const lines=startDialogue(cfg).advance({...frame,events:[event]})
 assert.ok(lines.length>0&&lines.every(l=>[cfg.boss,...actors].includes(l.speaker)))
 step.recipes=[]
 assert.ok(!confirmedLiveFrame(cfg,packet).events.some(e=>e.type===type))
 results.push({id,keys,actors,reaction:type,energy:triple?0:1,
  opening:[1,2,3,18,62,63].includes(id)?'immediate':[10,11,46,60].includes(id)?'pending':'recognitionOnly'})
}
console.log(JSON.stringify(results,null,1))
