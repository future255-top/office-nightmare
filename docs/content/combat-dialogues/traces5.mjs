import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {common,receipts} from './fixtures5.mjs'
import {version} from './route5.mjs'
import {config5,lineage} from './encounter5.mjs'
import {session5} from './session5.mjs'
export function play5(g,r){
 const a=g.accept(r),ids=[]
 assert.ok(a)
 for(let i=0;i<a.count;i++){
  const item=g.offer(a.view)
  assert.ok(item)
  assert.ok(g.ack(item.token,a.view))
  assert.equal(g.ack(item.token,a.view),false)
  ids.push(item.line.id)
 }
 return [r.offset,a.view.turn,a.view.phase,r.after.attempt,r.confirmed,a.view.outcome,ids]
}
export function traces(){
 const routes=common().map(x=>{
  const battles=x.battles.map(d=>{
   const rs=receipts(x,d).map(r=>({...r,lineage:lineage(d.start)}))
   const cfg=config5(rs[0],{run:'common',seed:47}),opts={profile:'case'}
   let resumed=session5(cfg,opts)
   const original=session5(cfg,opts)
   const steps=rs.map(r=>{
    const row=play5(original,r),revision=cfg.battleId+'/'+r.offset
    assert.deepEqual(play5(resumed,r),row)
    const saved=JSON.parse(JSON.stringify(resumed.save(revision)))
    resumed=session5(cfg,{...opts,saved,revision})
    assert.ok(resumed)
    assert.equal(resumed.accept(r),null)
    assert.deepEqual(resumed.save(revision),JSON.parse(JSON.stringify(original.save(revision))))
    return row
   })
   return {stage:d.stage,party:cfg.party,from:d.start.phase,to:d.end.phase,steps}
  })
  return {contract:x.contract,campaignNo:x.back.campaignNo,battles,
   branches:[['enter',true,x.second.phase,x.second.pool.length,x.second.claims.length,[]],
    ['preview',false,'free6',null,4,[]],['cancel',false,'free6',null,4,[]],
    ['return',true,x.back.phase,x.back.pool.length,x.back.claims.length,[]],['stale',false,x.back.phase,null,2,[]]]}
 })
 return {version,seed:47,layer:'BD5/salient',derived:['offset from log','IDs by offline projection'],
  columns:['offset','turn','phase','attempt','confirmed','outcome','lineIds'],
  branchColumns:['decision','committed','phase','pool','claims','lineIds'],routes}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(traces()))
