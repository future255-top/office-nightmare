// Node 24 dependency smoke test only. Use the same replacements as build.cjs.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const root=new URL('../../',import.meta.url)
const platform=new URL('../live/platform.mjs',import.meta.url).href
const intercepted=new Set()
const hooks=registerHooks({resolve(id,ctx,next){
 if(id.startsWith('node:')&&ctx.parentURL?.startsWith(root.href)&&!ctx.parentURL.endsWith('/inbox-fixtures.mjs')){
  intercepted.add(id)
  return {shortCircuit:true,url:platform}
 }
 return next(id,ctx)
}})
const p=await import(new URL('v2/campaign/path.mjs',root))
const {thirdWin}=await import(new URL('v2/campaign/inbox-fixtures.mjs',root))
for(let i=0;i<3;i++){
 const {db,won}=thirdWin(i)
 const room=p.commitKitchen(db,won,['enter'])
 assert.equal(room.phase,'room')
 const locked=p.confirmDashboard(db,room)
 assert.equal(locked.phase,'dashboardOpening')
 assert.equal(p.dashboardEntry(p.readSave(db)).battle.heroes.boss,[135,150,155][i])
}
hooks.deregister()
console.log('Campaign reached Dashboard on 3 contracts with platform substitutes',...intercepted)
