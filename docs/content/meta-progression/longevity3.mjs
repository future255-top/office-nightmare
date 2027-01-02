import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {empty,mandatory} from './campaign.mjs'
import {bosses,difficulties} from './catalog.mjs'
import {commit,exportProfile} from './profile.mjs'
import {archive,defaultDeck} from './archive.mjs'
import {fullHP} from './battle.mjs'
import {pack} from './transfer.mjs'
import {compactInto,expand} from './compact3.mjs'
import {memory} from './storage.mjs'
const root=empty(),db=memory(),samples=[],difficulty=difficulties[1]
const bytes=s=>Buffer.byteLength(s)
const push=e=>{root.profile=commit(root.profile,e).profile}
function battle(boss,attempt,mode,run){
 const team=['chronos','aegis',mandatory[boss.stage]??'ember']
 const setup={boss:boss.id,team,difficulty,deck:defaultDeck(team)}
 const hp=fullHP(team)
 const result={outcome:'win',turns:5,start:hp,hp,energy:[5,5,5,5,5],plays:[],ults:[],combos:[],healing:0,penalties:0,finish:'other',breaks:[]}
 push({key:attempt,type:'battle',slot:1,run,mode,attempt,setup,result,...mode==='special'?{challenge:'CH-02'}:{}})
}
for(let n=1;n<=40;n++){
 const run='repeat'+n,common={mode:'campaign',slot:1,run}
 push({...common,key:run,type:'start',difficulty})
 for(const boss of bosses)battle(boss,run+'-'+boss.stage,'campaign',run)
 push({...common,key:run+'-end',type:'ending',repeats:6})
 for(let i=0;i<10;i++){
   assert.equal(archive(root.profile).bosses.length,15)
   battle(bosses[1],run+'-visit'+i,i%2?'free':'special',run)
 }
 root.revision=n
 if(![1,10,20,40].includes(n))continue
 const t=performance.now()
 await compactInto(db,samples.length,root)
 const u=performance.now()
 const {data}=await db.read()
 const next=await expand(data)
 const v=performance.now()
 assert.deepEqual(next,root)
 assert.ok(commit(next.profile,root.profile.log[1]).duplicate)
 assert.ok(commit(next.profile,root.profile.log.at(-1)).duplicate)
 assert.ok(data.length<bytes(pack(root)))
 samples.push({campaigns:n,archiveVisits:n*10,repeatedChallenge:n*5,events:root.profile.log.length,
   profileBytes:bytes(exportProfile(root.profile)),exportBytes:bytes(pack(root)),gzipBytes:data.length,
   writeVerifyMs:+(u-t).toFixed(2),readReplayMs:+(v-u).toFixed(2),heapBytes:process.memoryUsage().heapUsed,rssMaxKiB:process.resourceUsage().maxRSS})
}
const saved=await db.read()
await assert.rejects(expand(saved.data.slice(0,-8)))
db.failOnce('staged')
await assert.rejects(compactInto(db,samples.length,root),/FAULT/)
assert.deepEqual(await db.read(),saved)
const result={source:'synthetic, Node '+process.version+' memory CAS Linux',samples}
console.log(samples.at(-1))
if(process.argv.includes('--record'))writeFileSync('longevity3.json',JSON.stringify(result,null,2)+'\n')
