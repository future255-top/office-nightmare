import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {replayCorporate,rules,stepCorporateCard} from './b7-corporate.mjs'
import {signatureChoices} from './b7-corporate-signature.mjs'

const play=moves=>replayCorporate({rules,entry:corporateEntry(),moves}).final

test('B7.9b1 · target, recorded hero and shield recipient are independent',()=>{
 const s=play([['A']]),before=structuredClone(s)
 const view=signatureChoices(s)
 const move=view.choices.find(t=>t.move[0]==='Volt-2'&&t.move[1]===1)
 assert.deepEqual(move,{move:['Volt-2',1],energy:2,actor:'volt',record:'volt',
  target:'aegis',redirected:true,force:18,shield:11})
 const a=stepCorporateCard(s,move.move).state
 assert.equal(a.heroes.team[1].shield,6)
 assert.deepEqual(signatureChoices(a).current,{...move,move:null})
 move.move[1]=0
 assert.deepEqual(s,before)
})
test('B7.9b1 · the highest HP fallback is not the last caster, ultimates have a signer',()=>{
 const s=play([])
 s.heroes.charge=6
 const {current,choices}=signatureChoices(s)
 assert.deepEqual([current.actor,current.record,current.target],[null,'aegis','aegis'])
 const ulti=choices.find(t=>t.move[0]==='!2')
 assert.deepEqual([ulti.record,ulti.target,ulti.energy],['volt','volt',2])
 assert.ok(!/"(hand|pile|discard|rng|deck)"/.test(JSON.stringify(choices)))
})
test('B7.9b1 · the final hit leaves no announcement, later moves do not reuse the signature',()=>{
 const s=play([])
 s.heroes.boss=s.opening.boss=1
 const move=signatureChoices(s).choices.find(t=>t.move[0]==='Volt-0')
 assert.deepEqual([move.actor,move.target,move.record,move.force],['volt',null,null,null])
 assert.equal(signatureChoices(stepCorporateCard(s,move.move).state),null)
 s.heroes.turn=s.opening.turn=2
 s.opening.record=0
 assert.equal(signatureChoices(s),null)
})
