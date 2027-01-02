import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {api} from './reference4.mjs'
import {attach7,legacy7} from './host7.mjs'
import {journal,respond,nextText} from './journal5.mjs'
import {route} from './rescues.mjs'
import {enter9} from './hex7.mjs'
import {close9} from './papers7.mjs'
import {enter8,teach} from './source7.mjs'
import {outcome8} from './result7.mjs'
import {firewallGuide,page7} from './firewall7.mjs'
import {auditorGuide} from './auditor7.mjs'
const rescued=route('elixir'),present=['chronos','aegis','ember',...rescued],team=['aegis','hex','volt']
const s0=()=>({...journal('import'),rescued,present,campaign:1,phase:'meetingDone'})
const p={phase:'meetingDone',campaignNo:1,rescued,secondKitchen:{events:[]}}
const fake={path:{ready:()=>true,auditorNotice:()=>({stage:9,required:'hex'})}}
const host=attach7(fake,[],{enabled:true})

test('KS84 · actual text against 8A, without old chapter index or advance disclosure',()=>{
 const script=readFileSync(resolve(process.env.KS_MAIN,'docs/8A_SCENAR_KAMPANE.md'),'utf8')
 for(const [id,fn,from,phase] of [['13a',enter9,'firewallDone','auditorOpening'],['13b',close9,'auditor','auditorDone']]){
  const body=script.split('*[Réžia '+id+']')[1].split(/\n##/)[0]
  const official=[...body.matchAll(/\*\*(.+?)\*\* „(.*?)“/g)].map(([,s,text])=>({speaker:s==='Grand Auditor'?'auditor':s.toLowerCase(),text}))
  const s=s0()
  fn(s,{phase,from,team,outcome:'win'})
  const lines=nextText(s).lines
  assert.deepEqual(lines.filter(t=>t.speaker!=='record'),official)
  assert.ok(lines.every(t=>t.text.length<=150))
  if(id==='13a')assert.ok(!lines.some(t=>/PRESKÚMANÝCH|výpisy/.test(t.text)))
 }
})
test('KS84 · optional anchor fields survive the actual JSON boundary',async()=>{
 const raw=s0()
 raw.anchor={heard:undefined,mute:undefined,changed:undefined,room:{visit:2}}
 raw.done['ALL-07']='read'
 const b=legacy7({project:()=>raw}).project(fake,null,{p})
 assert.equal(b.anchor.changed,null)
 const h={profile:'host',slot:1,revision:35,run:b.run,seq:b.seq}
 const {stamp,box}=await host.seal(b,h,p)
 assert.deepEqual(await host.reopen(JSON.parse(JSON.stringify(box)),{...h,stamp},p),b)
 assert.equal(await host.reopen(box,{...h,stamp},{...p,campaignNo:2}),null)
 assert.match(host.inspect(b,p).text,/Hex/)
 assert.equal(host.inspect(b,{...p,rescued:route('nox')}).owner,'quiet')
 assert.equal(attach7(api,[]),null)
})
test('KS84 · reading never dispatches combat or a second automatic lesson',()=>{
 const s={...s0(),phase:'firewallOpening',window:'8/0/1'},e={phase:s.phase,from:'meetingDone',outcome:'active',turn:1}
 const frame={choice:{active:[]},battle:{deck:[]},announcement:{protocol:'shield',phase:1}}
 enter8(s,e,frame,{})
 firewallGuide(s,e,frame)
 const h={profile:'host',slot:1,revision:1,run:s.run,seq:s.seq}
 const state={...p,phase:s.phase}
 assert.equal(host.inspect(s,state).id,'12.1a')
 assert.equal(host.token(s,h,{speaking:true}),null)
 assert.ok(!JSON.stringify(s).includes('účinnosti'))
 const n=respond(respond(s,'offer'),'skip')
 assert.ok(host.inspect(n,state).id==='protocol8-shield')
 const after=respond(respond(n,'offer'),'next')
 teach(after,e,'more','Ďalší záznam.')
 assert.equal(nextText(after),null)
 assert.equal(page7(after,'more'),'Ďalší záznam.')
 const draw={...e,draw:true}
 outcome8(after,draw)
 assert.match(after.result7,/Remíza/)
 firewallGuide(after,draw,{announcement:{protocol:'repair'}})
 assert.equal(page7(after,'protocol8-repair'),null)
})
test('KS84 · rejected, silent and interrupted actions do not create false records',()=>{
 const s=s0(),e={turn:3,phase:'auditor',outcome:'active'}
 s.mode='off'
 auditorGuide(s,e,{last:{move:['end']},battle:{hexUsed:true},legal:{moves:[]},announcement:{name:'Záverečná správa'}})
 assert.equal(page7(s,'accepted9'),null)
 assert.ok(page7(s,'report9'))
 assert.equal(nextText(s),null)
 firewallGuide(s,{...e,phase:'firewall'},{last:{announcement:{protocol:'repair'},result:{tick:4,interrupted:false}}})
 assert.equal(page7(s,'burn8'),null)
 assert.equal(page7(s,'stop8'),null)
})
test('KS83 · actual paid B08 vs history in room2, no hidden tenth colleague',async()=>{
 const {main}=await import('./reference4.mjs')
 const {eighthWin}=await main('v2/campaign/auditor-fixtures.mjs')
 const {memory}=await main('v2/campaign/inbox-fixtures.mjs')
 const P=api.path,p=eighthWin(0),db=memory(p)
 const ks=attach7(api,[],{enabled:true})
 const state=q=>({...s0(),phase:q.phase,campaign:q.campaignNo,rescued:q.rescued.map(x=>x.toLowerCase()),pages7:{phase8:'seen'}})
 const initial=ks.overview(state(p),p,'chronos')
 assert.equal(initial.activeClaims,6)
 assert.ok(initial.equipped.some(c=>c.key==='a'&&c.branch==='B'))
 const room=P.confirmKitchenReturn(db,P.previewKitchenReturn(db),true)
 const now=ks.overview(state(room),room,'chronos')
 assert.equal(now.activeClaims,4)
 assert.deepEqual(now.prior[0].map(t=>t.stage),[7,8])
 assert.equal(now.prior[0][0].choice.branch,'B')
 assert.ok(now.equipped.every(c=>!c.branch))
 assert.deepEqual(now.learned,['phase8'])
 assert.equal(ks.overview(state(room),room,p.rescued.at(-1).toLowerCase()),null)
 assert.equal(ks.overview(state(p),room,'chronos'),null)
})
