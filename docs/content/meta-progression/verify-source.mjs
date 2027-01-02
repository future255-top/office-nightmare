// Read-only drift check. Run in the full repository or pass a map of file contents on stdin.
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {heroes,cards,recipes,bosses} from './catalog.mjs'
import {documents} from './documents.mjs'
const map=process.argv.includes('--stdin')?JSON.parse(readFileSync(0,'utf8')):null
const source=f=>map?map[f]:readFileSync(new URL('../../'+f,import.meta.url),'utf8')
const b8=f=>source('simulations/b8-campaign/'+f)
const h=source('simulations/b1-heroes.mjs')
const c=source('simulations/b2-cards.mjs')
assert.deepEqual([...h.matchAll(/entry\('([^']+)','([^']+)',(\d+)/g)].map(([,id,name,hp])=>({id,name,hp:+hp})),heroes)
assert.deepEqual(c.split("{heroId:'").slice(1).flatMap(s=>[...s.matchAll(/key:'([^']+)',id:'([^']+)',name:'([^']+)',kind:'([^']+)',\s*cost:(\d+)/g)]
 .map(([,key,id,name,kind,cost])=>({heroId:s.split("'")[0],id,key,name,kind,cost:+cost}))),cards)
const byName=n=>cards.find(c=>c.name===n).id
const parsed=['KOMBA','TAJNE','ODMENOVE_KOMBA'].flatMap((f,i)=>b8(f+'.md').split('\n').filter(l=>/^\| \d+ /.test(l)).map(l=>{
 const [,n,a,b,seq]=l.split('|').map(v=>v.trim())
 return {id:+n+[0,45,10][i],name:i===1?a:b,cards:seq.split(' → ').map(byName)}
}))
assert.deepEqual(parsed,recipes)
const ids=b8('models.mjs').match(/const ids=\[(.*?)\]/)[1].replaceAll("'","").split(',')
assert.ok(b8('d4.mjs').includes('n===10?11:n===11?10:n'))
const order=[1,2,3,4,5,6,7,'Firewall',8,'KPI','Archivist','Replicator','Admin',9,10]
assert.deepEqual(bosses.map(b=>b.key),order)
assert.deepEqual(bosses.map(b=>b.id),order.map(k=>ids[k]??k))
console.log('B1/B2/B8/D4 OK')
const kitchen='content/kitchen-story/objects.mjs'
if(map?map[kitchen]:existsSync(new URL('../../'+kitchen,import.meta.url))){
 const objects=source(kitchen)
 const names=objects.match(/const sources=\[(.*?)\]/)[1].replaceAll("'","").split(',')
 assert.deepEqual(names,documents.slice(0,12).map(d=>d.kitchen.object))
 assert.ok(objects.includes('1+Math.floor(i/3)'))
 console.log('C2 OK')
}else console.log('C2 skipped · separate branch')
