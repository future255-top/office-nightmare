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
  if(p.openingRule){
   const hand=draw.hand.slice()
   const def=k=>['v','g','A','w'].includes(k)
   const strong=k=>['u','h','a','B','d','C'].includes(k)
   const cost=k=>cards.find(c=>c.key===k).cost
   let i=-1
   if(p.openingRule==='cost')i=hand.findIndex(k=>cost(k)>1)
   if(p.openingRule==='balance'){
    if(!hand.some(def))i=hand.findIndex(k=>cost(k)>1)
    else if(!hand.some(strong))i=hand.findIndex(def)
    else if(hand.filter(def).length>=3)i=hand.findIndex(def)
   }
   if(i>=0){
    const old=draw.hand[i]
    draw.hand[i]=draw.pile.shift()
    draw.pile.push(old)
   }
   assert.equal(new Set([...draw.hand,...draw.pile]).size,9)
   p.observe(i)
  }
  `)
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
     r.probe={}
     for(const openingRule of ['balance','cost']){
      let index
      const result=run(team,gear.slots,{openingRule,observe:i=>index=i})
      assert(Number.isInteger(index))
      if(index===-1)assert.deepEqual(result,check)
      r.probe[openingRule]=[index,result.win]
     }
    }else{
     const pair=['chronos',stage===13?'nexus':'volt']
     const tests={}
     for(const hero of ['aegis','elixir','aurora','oracle','ember',...(stage===13?[]:['nexus'])]){
      const ids=[hero,...pair]
      const hp=initialHealth(p.route)
      const basic=base.filter(c=>ids.includes(c.heroId)).map(c=>({id:c.id,tier:'I'}))
      const tested=run(ids,basic,{hp,free:[]})
      assert(!tested.limit)
      tests[hero]=[tested.win,tested.turns]
     }
     r.probe=tests
    }
   }
   if(!p.book&&probe?.rewards`)
 return {...r,source:src}
}})
await import('./b10-run.mjs')
