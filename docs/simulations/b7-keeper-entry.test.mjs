import test from 'node:test'
import assert from 'node:assert/strict'
import {hydraSteps,testKeeper} from '../../v2/live/replay.mjs'
import {afterHydra} from './b4-controls.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules as hydraRules} from './b7-hydra.mjs'
import {rules,startKeeper,prepareKeeper} from './b7-keeper-entry.mjs'
import {checkEntries,checkEntry} from './b7-keeper-check.mjs'

const [,v21]=await loadModels()
const original=['aegis','chronos','ember']
const hydra={rules:hydraRules,seed:47,rescue:'elixir',moves:hydraSteps.map(k=>[k])}
const record={rules,hydra,team:original,reward:{kind:'II',key:'a'}}
const injury=(seed,rescue='elixir')=>({
 rules:hydraRules,seed,rescue,moves:afterHydra(seed,'Elixir','firstTwo').hydra.moves
})
const vitals=entry=>entry.first.heroes.team.map(h=>[h.hp,h.max])

test('B7.1b · the actual draw-47 replay enters with Absolute Value II and keeps all nine positions',()=>{
 const entry=startKeeper(record)
 checkEntry(entry,testKeeper(0),v21)
 assert.deepEqual(vitals(entry),[[31,48],[27,32],[23,28]])
 assert.equal(entry.first.rng,4076061872)
 assert.equal(entry.first.heroes.hand.join(''),'vdhrw')
 assert.equal(entry.first.heroes.pile.join(''),'puag')
 assert.deepEqual(entry.deck.filter(c=>c.tier==='II'),[{slot:'a',key:'a',id:'chrono-rez',tier:'II'}])
 assert.deepEqual(entry.announcement.target,[0])
})

test('B7.1b · swapping in the hand or in the pile changes only the chosen slot',()=>{
 const {start}=prepareKeeper(hydra)
 for(const [replace,hand,pile] of [['v','Adhrw','puag'],['g','vdhrw','puaA']]){
  const {first,deck}=start(original,{kind:'NEW',key:'A',replace})
  assert.equal(first.rng,4076061872)
  assert.equal(first.heroes.hand.join(''),hand)
  assert.equal(first.heroes.pile.join(''),pile)
  assert.equal(deck.map(c=>c.slot).join(''),'vgdaruwhp')
  assert.ok(deck.every(c=>c.tier==='I'&&c.key===(c.slot===replace?'A':c.slot)))
 }
})

test('B7.1b · the oracle detects a wrong cap, draw order, upgrade or target separately',()=>{
 const entry=startKeeper(record),run=testKeeper(0)
 for(const change of [
  e=>e.first.heroes.team[0].max--,
  e=>e.first.heroes.pile.reverse(),
  e=>e.deck.find(c=>c.key==='a').tier='I',
  e=>e.announcement.target=[2]
 ]){
  const edited=structuredClone(entry)
  change(edited)
  assert.throws(()=>checkEntry(edited,run,v21),assert.AssertionError)
 }
})

test('B7.1b · 1027 substitutes Elixir for Chronos before any emergency payment',()=>{
 const {options,start}=prepareKeeper(injury(1027))
 const team=['aegis','elixir','ember']
 assert.deepEqual(options.map(o=>o.team),[team])
 assert.throws(()=>start(original,record.reward),/zostava/)
 const entry=start(team,{kind:'II',key:'d'})
 assert.deepEqual(vitals(entry),[[26,48],[34,34],[18,28]])
 assert.deepEqual(entry.rest,['chronos'])
 assert.deepEqual(entry.emergency,[])
 assert.ok(entry.transfers.every(row=>!row.give&&!row.receive))
 assert.equal(entry.first.rng,3269211100)
 assert.equal(entry.first.heroes.hand.join(''),'ldwtp')
 assert.deepEqual(entry.announcement.target,[1])
})

test('B7.1b · 1028 requires one return with Elixir, both without a playable substitute',()=>{
 const {options,start}=prepareKeeper(injury(1028))
 assert.deepEqual(options.map(o=>o.team),[['elixir','chronos','ember'],['aegis','chronos','elixir']])
 const [left,right]=options.map(o=>start(o.team,record.reward))
 assert.deepEqual(vitals(left),[[32,34],[15,32],[14,21]])
 assert.deepEqual(vitals(right),[[24,36],[15,32],[32,34]])
 assert.deepEqual([left.emergency,left.rest,right.emergency,right.rest],[['ember'],['aegis'],['aegis'],['ember']])
 assert.deepEqual(left.transfers.map(t=>t.give),[0,2,0,2])
 assert.deepEqual(right.announcement.target,[2])
 const forced=startKeeper({...record,hydra:injury(1028,'oracle')})
 assert.deepEqual(vitals(forced),[[24,36],[9,32],[14,21]])
 assert.deepEqual(forced.transfers.map(t=>[t.give,t.receive]),[[0,4],[8,0],[0,4]])
 assert.deepEqual(forced.emergency,['aegis','ember'])
 for(const entry of [left,right,forced])assert.equal(entry.first.rng,384624027)
})

test('B7.1b · editing previews, prior results or replaying a record cannot charge twice',()=>{
 const input={...record,hydra:injury(1028,'oracle')}
 const copy=JSON.parse(JSON.stringify(input))
 const {start,options}=prepareKeeper(input.hydra)
 const again=()=>start(input.team,input.reward)
 const first=again()
 options[0].team.reverse()
 options[0].rewards.length=0
 first.pool.chronos.hp=1
 first.team.reverse()
 first.first.heroes.hand.pop()
 first.reward.key='x'
 assert.deepEqual(input,copy)
 const retry=again()
 assert.equal(retry.pool.chronos.hp,9)
 assert.deepEqual(retry,startKeeper(copy))
 assert.deepEqual(again(),retry)
})

test('B7.1b · rejects unfinished, lost, unversioned or state-injected replays',()=>{
 assert.throws(()=>prepareKeeper({...hydra,moves:hydra.moves.slice(0,-1)}),/víťazstvo/)
 assert.throws(()=>prepareKeeper(injury(1001)),/víťazstvo/)
 for(const input of [{...record,rules:'old'},{...record,hp:[48,32,28]},
  {...record,hydra:{...hydra,hand:[]}},{...record,hydra:{...hydra,seed:0}}])
  assert.throws(()=>startKeeper(input))
})

test('B7.1b · rejects illegal slots, protected cards, cross-owner swaps and rewards for nonparticipants',()=>{
 const {start}=prepareKeeper(hydra)
 for(const team of [original.slice().reverse(),['oracle','chronos','ember'],['aegis','aegis','ember'],new Array(3)])
  assert.throws(()=>start(team,record.reward),/zostava/)
 const sub=['elixir','chronos','ember']
 for(const key of ['v','l','x'])assert.throws(()=>start(sub,{kind:'II',key}),/odmena/)
 for(const choice of [{kind:'NEW',key:'A',replace:'d'},{kind:'NEW',key:'A',replace:'p'},
  {kind:'NEW',key:'C'},{kind:'II',key:'a',replace:'a'},{kind:'II',key:'C'},{kind:'III',key:'d'},null])
  assert.throws(()=>start(original,choice),/odmena/)
})

test('B7.1b · all seven routes on 47, 1027 and 1028 match v21, including both retry paths',()=>{
 assert.deepEqual(checkEntries(v21,47,1,'greedy'),
  {first:47,count:1,strategy:'greedy',wins:1,routes:7,teams:10,upgrades:81,swaps:72})
 assert.deepEqual(checkEntries(v21,1027,2,'firstTwo'),
  {first:1027,count:2,strategy:'firstTwo',wins:2,routes:14,teams:15,upgrades:126,swaps:112})
})
