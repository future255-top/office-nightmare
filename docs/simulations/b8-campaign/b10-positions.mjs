// Node 24, in-memory side fights. Never feed an alternate outcome into the campaign.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const target=new URL('./campaign15.mjs',import.meta.url).href
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url!==target)return r
 let src=r.source.toString()
 function patch(a,b){assert.equal(src.split(a).length,2);src=src.replace(a,b)}
 patch('  arena.draw(draw,5)',`  arena.draw(draw,5)
  if(p.exchange!==undefined){
   const i=Math.floor(p.exchange/4),j=p.exchange%4
   assert.equal(draw.pile.length,4)
   ;[draw.hand[i],draw.pile[j]]=[draw.pile[j],draw.hand[i]]
  }
  if(p.observe)p.observe([...draw.hand])`)
 patch('   if(!p.book&&probe?.rewards',`
   if(!attempt&&(stage===2||stage>=13)){
    const run=(ids,slots,extra={})=>{
     const state=structuredClone(entry)
     return duel(Object.assign(state,extra),boss,ids,structuredClone(slots),rng,style,loadout,accuracy,previous,focus,mode,
      {personal:true,aid,relief:probe.relief,light:probe.light,fast:probe.fast,live:probe.live})
    }
    const check=run(team,gear.slots)
    assert.deepEqual(check,r)
    if(stage===2){
     const hands=[]
     const results=Array.from({length:20},(_,exchange)=>run(team,gear.slots,{exchange,observe:h=>hands.push(h)}).win)
     r.probe={results,hands}
    }else if(!entry.hp.aegis.down&&!entry.hp.ember.down){
     const pool=[...new Set([...team,...Object.keys(entry.hp)])].filter(t=>!['aegis','ember'].includes(t)&&!entry.hp[t].down)
     const pair=pool.slice(0,2)
     if(stage===13&&!pair.includes('nexus'))pair[1]='nexus'
     const tests={}
     for(const hero of ['aegis','ember']){
      const ids=[hero,...pair]
      const slots=prepare(entry,ids,stage,0).slots
      tests[hero]=[0,1,2].map(pos=>{
       const order=[...pair];order.splice(pos,0,hero)
       return run(order,slots).win
      })
     }
     r.probe={pair,tests}
    }
   }
   if(!p.book&&probe?.rewards`)
 return {...r,source:src}
}})
await import('./b10-run.mjs')
