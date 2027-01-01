import test from 'node:test'
import assert from 'node:assert/strict'
import {startDialogue,catalog} from './dialogue.mjs'
import {secrets} from './adapter.mjs'
import {heroes} from './roster.mjs'
test('BD14 · all additional lines have positive and negative triggers',()=>{
 const groups=catalog.filter(g=>g.kind==='context')
 assert.equal(groups.length,204)
 for(const g of groups){
  const who=g.lines[0].speaker,boss=g.boss??'keeper',type=g.event
  const party=g.recipe?secrets[g.recipe-46]:[...new Set([g.hero,who,...heroes].filter(x=>heroes.includes(x)))].slice(0,3)
  const solo=['alone','narrow'].includes(type)
  const alive=solo?[who]:type==='down'?party.slice(0,2):party
  const event={type,actor:g.hero??party.at(-1),recipe:g.recipe,power:g.power,target:type==='down'?party[2]:who,
   mechanic:catalog.find(x=>x.boss===boss&&x.mechanic).mechanic}
  const frame={battleId:'t',alive,turn:1,seq:1,phase:g.phase||1,outcome:type==='narrow'?'win':'active',events:[event]}
  const config={boss,battleId:'t',party,timing:'reserve',attempt:type==='recall'?2:1,recall:type==='recall'}
  let found=false
  for(let seed=1;seed<150&&!found;seed++){
   const play=f=>{
    const d=startDialogue({...config,seed})
    if(type==='powerUsed'){
     d.advance({...frame,events:[{type:'hit',amount:3,actor:g.hero}]})
     f={...f,seq:2,turn:3}
    }
    return d.advance(f).some(l=>l.id===g.lines[0].id)
   }
   if(play(frame)){
    assert.equal(play({...frame,outcome:'loss'}),false)
    assert.equal(play({...frame,events:[]}),false)
    found=true
   }
  }
  assert.ok(found,g.id)
 }
})
