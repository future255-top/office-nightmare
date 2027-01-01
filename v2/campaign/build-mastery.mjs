import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cards} from '../../docs/simulations/b2-cards.mjs'
const source=new URL('../../docs/simulations/b8-campaign/SPECIALIZACIE.md',import.meta.url)
const rows=readFileSync(source,'utf8').split('\n').filter(l=>l.startsWith('| `')).map(l=>{
 const [key,name,A,B]=l.split('|').slice(1,-1).map(x=>x.trim())
 const card=cards.find(c=>c.key===key.slice(1,-1))
 assert.ok(card&&card.name===name&&A&&B&&A!==B)
 return [card.id,A,B]
})
assert.equal(new Set(rows.map(r=>r[0])).size,40)
assert.equal(new Set(rows.flatMap(r=>r.slice(1))).size,80)
const output='// Generated from SPECIALIZACIE.md by v2/campaign/build-mastery.mjs.\nexport default [\n'+rows.map(row=>' '+JSON.stringify(row)).join(',\n')+'\n]\n'
const dest=new URL('mastery-data.mjs',source)
if(process.argv.includes('--check'))assert.equal(readFileSync(dest,'utf8'),output)
else writeFileSync(dest,output)
