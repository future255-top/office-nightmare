import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {byId} from '../b2-cards.mjs'
import {initialBook,victory,options,upgrade} from './mastery.mjs'
const data=new Map()
for(const path of process.argv.slice(2)){
 for(const l of readFileSync(path,'utf8').trim().split('\n')){
  const x=JSON.parse(l)
  assert(x.name==='C3-live'&&x.won)
  const key=[x.seed,x.rescue,x.rotate,x.loadout].join('/')
  assert(!data.has(key))
  data.set(key,x)
 }
}
assert.equal(data.size,336)
function replay(x,broad){
 let book=initialBook(),firstIII=null,count=0,usable=0,equipped=0
 const wins=x.rows.filter(r=>r.win)
 const fourth=new Set(),used=new Set()
 const choices=[]
 for(const r of wins){
  for(const id of r.team)if(fourth.has(id))used.add(id)
  if(r.stage===15)break
  book=victory(book,r.stage,r.team)
  for(const id of r.team)if(book.wins[id]===2)fourth.add(id)
  if(!book.pending)continue
  const list=options(book)
  const eligible=list.filter(c=>c.tier==='III')
  if(eligible.length){
   usable++
   firstIII??=r.stage+1
  }
  const pick=list.find(o=>o.tier===(broad?'II':'III'))??list[0]
  book=upgrade(book,pick)
  if(pick.tier==='III'){
   count++
   const id=byId.get(pick.id).heroId
   if(wins.slice(r.stage).some(w=>w.team.includes(id)))equipped++
  }
  choices.push(pick)
 }
 assert.equal(choices.length,10)
 assert.equal(book.stage,14)
 assert.equal(fourth.size,Object.keys(book.owned).length-30)
 return {count,firstIII,usable,equipped,fourth:fourth.size,used:used.size,
  old:wins.filter(r=>r.reward?.tier).length}
}
function dist(rows,key){
 const a=rows.map(r=>r[key]).sort((a,b)=>a-b),mid=a.length/2
 return [a[0],(a[mid-1]+a[mid])/2,a.at(-1)]
}
function summary(xs,broad){
 const rows=xs.map(x=>replay(x,broad))
 const frequency={}
 for(const r of rows)frequency[r.firstIII??'never']=(frequency[r.firstIII??'never']??0)+1
 return {n:xs.length,previous:dist(rows,'old'),firstIII:frequency,
  unlocked:dist(rows,'fourth'),fieldedAfterUnlock:dist(rows,'used'),
  mastered:dist(rows,'count'),withLaterAppearance:dist(rows,'equipped'),
  allTenHeroes:rows.filter(r=>r.fourth===10).length,
  upgrades:rows.length*10}
}
const all=[...data.values()]
console.log(JSON.stringify(Object.fromEntries(['steady','rotate','all'].map((m,i)=>{
 const xs=all.filter(x=>i===2||x.rotate===!!i)
 return [m,{masterFirst:summary(xs,false),spreadFirst:summary(xs,true)}]
})),null,2))
