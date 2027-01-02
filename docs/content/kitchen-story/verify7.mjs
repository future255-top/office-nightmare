import test from 'node:test'
import assert from 'node:assert/strict'
import {path as P,main} from './reference4.mjs'
import {phases7,stage7,scenes7} from './events7.mjs'
test('KS73 · actual sequence after ALL-07 through auditorDone',()=>{
 assert.deepEqual(P.steps.slice(P.steps.indexOf('meetingDone')+1),Object.keys(phases7))
 assert.deepEqual(Object.keys(phases7).map(stage7),[8,8,8,8,9,9,9])
 assert.equal(stage7('15'),null)
 assert.equal(scenes7.auditorOpening,'13a')
 assert.equal(typeof P.auditorNotice,'function')
})
import {settle7} from './join7.mjs'
import {route as rescues} from './rescues.mjs'
test('KS74 · closed reunion remains known after return, not on a new run',()=>{
 const rescued=rescues('elixir'),present=['chronos','aegis','ember',...rescued]
 const book={phase:'meetingDone',campaign:1,rescued,present,pending:[{id:'ALL-07'}],known:[],done:{},profile:{archive:['ALL-07'],read:[]}}
 const p={phase:book.phase,campaignNo:1,rescued,secondKitchen:{events:[['return']]}}
 const fake={ready:()=>true,auditorNotice:()=>({stage:9,required:'hex'})}
 const view=settle7(fake,p,book)
 assert.equal(view.book.pending.length,0)
 assert.match(view.notice,/Hex/)
 p.secondKitchen.events=[]
 assert.equal(settle7(fake,p,book).notice,null)
 assert.equal(book.pending.length,1)
})
import {specialization,enter8} from './source7.mjs'
import {journal,nextText,respond} from './journal5.mjs'
test('KS75 · first confirmed III, not a benched owner or another equipped card',()=>{
 const f={choice:{team:['hex','volt','ember'],active:[{key:'h',tier:'III',branch:'B'}]},
  battle:{deck:[{owner:'ember',key:'h',branch:'B'}]},last:{move:['a']}}
 const s=journal('attempt'),e={phase:'firewall',outcome:'active',turn:1}
 s.window='fw'
 enter8(s,e,f,{})
 assert.equal(nextText(s),null)
 for(const patch of [{team:['hex','volt','nox']},{active:[]},{active:[{key:'p',branch:'B',tier:'III'}]}]){
  assert.equal(specialization({...f,choice:{...f.choice,...patch}}).length,0)
 }
 f.last.move=['h']
 enter8(s,e,f,{})
 assert.equal(nextText(s).id,'firstIII')
 assert.match(nextText(s).lines[0].text,/vetvu B/)
 assert.equal(s.profile.read.length,0)
})
import {firewallGuide,page7} from './firewall7.mjs'
test('KS76 · a preview never confirms an interruption',()=>{
 const s=journal('8'),e={outcome:'active',phase:'firewall',turn:1}
 s.window='a'
 const announcement={phase:1,protocol:'repair',remaining:0}
 firewallGuide(s,e,{announcement},{speaking:true})
 assert.equal(nextText(s),null)
 for(const key of ['phase8','stop8','burn8','protocol8-shield'])assert.equal(page7(s,key),null)
 assert.match(page7(s,'protocol8-repair'),/horenie/)
 firewallGuide(s,e,{announcement:{phase:2,protocol:'attack'},last:{announcement,result:{tick:4,interrupted:true}}})
 assert.ok(page7(s,'phase8')&&page7(s,'burn8'))
 assert.equal(nextText(s).id,'stop8')
})
import {outcome8,retry7} from './result7.mjs'
test('KS77 · date belongs to the win, not payment or failure',()=>{
 for(const phase of ['prize8','firewallDone']){
  const s=journal('8'),e={phase,outcome:'win',from:'firewall'}
  for(const partial of [{draw:true},{retry:true},{outcome:'loss'}]){
   outcome8(s,{...e,...partial})
   assert.equal(nextText(s),null)
  }
  outcome8(s,e)
  assert.equal(nextText(s).id,'12.1b')
  assert.match(s.result7,phase==='prize8'?/Vyber/:/opäť/)
  const after=respond(respond(s,'offer'),'skip')
  outcome8(after,{...e,from:'prize8',phase:'firewallDone'})
  assert.equal(nextText(after),null)
  assert.equal(retry7(P,{phase}),null)
 }
})
import {hexBrief,enter9} from './hex7.mjs'
const {cards}=await main('docs/simulations/b2-cards.mjs')
test('KS78 · prepared boundary states with real preparation and reserve',async()=>{
 const {auditorLoadout,auditorRoster}=await main('v2/campaign/auditor-prep.mjs')
 const {initialBook}=await main('v2/campaign/progression.mjs')
 const {firstRoutes}=await main('docs/simulations/b1-routes.mjs')
 const {poolIds,rescueHealth}=await main('v2/campaign/opening-rewards.mjs')
 const {recruit}=await main('docs/simulations/k29-injury.mjs')
 for(const route of firstRoutes)for(const down of [[],['hex']])for(const reserve of [false,true]){
  const p={route,rescued:route.slice(),phase:'firewallDone',discoveries:[]}
  p.pool=poolIds(p).map(id=>recruit(rescueHealth(id)))
  if(down.length)Object.assign(p.pool[poolIds(p).indexOf('hex')],{hp:1,wound:true})
  const win={book:{...initialBook(),stage:8},down,inactive:{}}
  if(reserve)win.book.owned['hex-dodatok']={tier:'III',branch:'A'}
  const testOnly={auditorPlan:()=>auditorRoster(p,win),previewAuditor:(_,team)=>auditorLoadout(p,win,team,{})}
  for(let i=0;i<3;i++){
   const team=['aegis','volt'];team.splice(i,0,'hex')
   const brief=hexBrief(testOnly,p,cards,team)
   assert.equal(brief.recovered,!!down.length)
   if(down.length)assert.equal(brief.hp,Math.ceil(rescueHealth('hex')/2))
   assert.equal(brief.temporaryKey,reserve?null:'Hex-0')
   const s=journal('9')
   enter9(s,{phase:'auditorOpening',from:'firewallDone',team})
   assert.ok(nextText(s).lines.some(l=>l.speaker==='chronos'))
   assert.equal(team.includes('chronos'),false)
  }
 }
})
import {auditorGuide} from './auditor7.mjs'
test('KS79 · acceptance is separate from availability and attack history',()=>{
 const s=journal('9'),e={phase:'auditor',outcome:'active',turn:1}
 const f={announcement:{name:'Záznam o pochybení'},legal:{moves:[['end']]},battle:{}}
 auditorGuide(s,e,f)
 for(const id of ['waive9','finding9','accepted9','report9','strip9'])assert.equal(page7(s,id),null)
 f.legal.moves.push(['end','hex'])
 auditorGuide(s,e,f)
 assert.ok(page7(s,'waive9'))
 assert.equal(page7(s,'accepted9'),null)
 f.last={move:['end','hex']}
 f.battle.hexUsed=true
 auditorGuide(s,{...e,outcome:'loss'},f)
 assert.ok(page7(s,'accepted9'))
})
import {close9,papers7} from './papers7.mjs'
test('KS80 · admission, trust and two separate records',()=>{
 const e={phase:'auditorOpening',from:'firewallDone',team:['nox','hex','volt']}
 let s={...journal('9'),phase:e.phase}
 enter9(s,e)
 const text=nextText(s).lines.map(l=>l.text).join(' ')
 assert.match(text,/Stačilo zdvihnúť hlavu.*Áno\..*pri ďalších dverách/)
 assert.doesNotMatch(text,/PRESKÚMANÝCH/)
 s=respond(respond(s,'offer'),'skip')
 e.phase=s.phase='auditorDone'
 close9(s,{...e,outcome:'win'})
 assert.equal(papers7(s),null)
 const t=nextText(s).lines
 assert.ok(t[1].text.startsWith('ZAZNAMENANÉ')&&t[4].text.startsWith('POČET'))
 assert.equal(t[2].speaker,'ember')
 assert.equal(t[5].speaker,'hex')
 assert.equal(papers7(respond(respond(s,'offer'),'skip')).sheets.length,2)
})
import {reserve7,view7,result7} from './flow7.mjs'
test('KS81 · no invented reserve or advance publication',()=>{
 const p={phase:'auditorDone'},s={...journal('9'),phase:p.phase}
 close9(s,{phase:p.phase,outcome:'win',team:['hex']})
 assert.equal(result7(s,P,p,cards),null)
 const fake={auditorVictory:()=>({team:['ember'],free:{hero:'ember',key:'h'}})}
 assert.equal(reserve7(fake,p,cards),null)
 assert.equal(view7(s,{speaking:true}).owner,'dialogue')
 assert.equal(view7(s,{reward:true}).owner,'story')
})
import {seal7,reopen7,token7,acknowledge7} from './restore7.mjs'
import {enter8 as start8} from './source7.mjs'
test('KS82 · all scene cursors before/after, skip, duplicate, import and foreign slot',async()=>{
 const team=['aegis','volt','hex'],ready={ready:()=>true}
 for(const [phase,from,make] of [
  ['firewallOpening','meetingDone',start8],['prize8','firewall',outcome8],
  ['auditorOpening','firewallDone',enter9],['auditorDone','auditor',close9]]){
  const p={campaignNo:1,phase,rescued:rescues('elixir')},before=structuredClone(p)
  let s={...journal('x'),campaign:1,phase,rescued:p.rescued}
  make(s,{phase,from,team,outcome:'win',turn:0},{choice:{active:[]},battle:{deck:[]}})
  const h={run:'x',slot:1,profile:'fixture',seq:0,revision:0}
  const id=nextText(s).id
  for(;;){
   const {box,stamp}=await seal7(s,h,p)
   const host={...h,stamp}
   assert.deepEqual(await reopen7(structuredClone(box),host,ready,p),s)
   for(const patch of [{slot:2},{revision:-1},{revision:h.revision+1},{profile:'x'},{seq:4}])
    assert.equal(await reopen7(box,{...host,...patch},ready,p),null)
   assert.equal(await reopen7(null,host,ready,p),null)
   assert.equal(await reopen7({...box,raw:box.raw.replace('"epoch":0','"epoch":2')},host,ready,p),null)
   if(!nextText(s))break
   const token=token7(s,h)
   assert.equal(token7(s,h,{speaking:true}),null)
   const action=token.status==='available'?'offer':'next'
   if(action==='next')assert.equal(acknowledge7(s,h,token,'skip').done[id],'skipped')
   const n=acknowledge7(s,h,token,action)
   assert.notEqual(n,s)
   assert.equal(acknowledge7(n,h,token,action),n)
   s=n;h.revision++
  }
  assert.equal(s.done[id],'read')
  assert.deepEqual(p,before)
 }
})
