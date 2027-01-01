import test from 'node:test'
import assert from 'node:assert/strict'
import {cast} from './room.mjs'
import {create,save,step,nextChapter} from './kitchen.mjs'
import {chapters,required,reunion,order} from './campaign.mjs'
import {route,roster,release,describeRescue,rescues} from './rescues.mjs'
import {variants,eligible,checkTeam,reaction} from './continuity.mjs'
import {witnesses,upcoming} from './witnesses.mjs'
import {bridges} from './bridges.mjs'
import {doors,testimony,support,protocol,threshold,reference} from './architect.mjs'
import * as end from './ending.mjs'
import {extras,available,replay} from './bonuses.mjs'
import {core,pool,whole,pages} from './pace.mjs'
import {advanceStory,startStory,current,saveStory,restoreStory,commitStory} from './story-flow.mjs'

const list=cast.slice(3)
const start=first=>startStory('run',first)
const act=(s,type,fields={})=>advanceStory(s,{revision:s.log.length,type,...fields})
const signal=(s,type,fields={})=>act(s,type,{battle:current(s).battle,...fields})
const skip=s=>act(s,'skip',{id:current(s).scene.id})
function finish(s,read=false){
  while(current(s).scene)s=read?act(s,'next',{id:current(s).scene.id}):skip(s)
  return s
}
const round=s=>{
  const r=restoreStory(saveStory(s))
  assert.deepEqual(current(r),current(s))
  assert.deepEqual(r.events,[])
  return r
}
const trios=[]
for(const a of cast)for(const b of cast)for(const c of cast)if(a<b&&b<c)trios.push([a,b,c])
const teamAt=stage=>['chronos','aegis',required[stage]??'ember']
function visit(k,s,complete){
  const n=s.stage
  k=step(k,{type:'enter',win:n,team:s.team,rescued:s.rescued,salt:2,
    wins:Object.fromEntries(cast.map(h=>[h,Math.min(n,2)]))})
  k=step(k,{type:'skip'})
  if(complete){
    for(const h of k.present)while(nextChapter(k,h)){
      k=step(k,{type:'chapter',id:nextChapter(k,h).id})
      while(k.active)k=step(k,{type:'next'})
    }
  }
  k=step(k,{type:'team',team:teamAt(n+1)})
  return step(k,{type:'leave'})
}
function campaign(first,{powers=true,personal=false,read=false,retry=false}={}){
  let s=start(first),k=create('run')
  const pauses=[]
  for(let n=1;n<=15;n++){
    s=finish(s,read)
    assert.equal(s.stage,n)
    assert.equal(current(s).mode,'select')
    assert.deepEqual(current(s).notice,upcoming(n))
    if(required[n+1])assert.ok(s.seen.includes('W-'+required[n+1]+'-notice'))
    const team=teamAt(n)
    s=finish(act(s,'select',{team}),read)
    if(retry&&required[n]){
      const old=current(s).battle
      s=finish(signal(s,'power',{hero:required[n],alive:team}))
      s=signal(s,'loss')
      assert.equal(s.used,false)
      assert.throws(()=>act(s,'select',{team:cast.slice(0,3)}))
      s=act(s,'select',{team})
      assert.throws(()=>act(s,'win',{battle:old}))
    }
    if(n>1&&n<15)s=finish(signal(s,'phase'),read)
    if(required[n]){
      assert.throws(()=>signal(s,'power',{hero:required[n],alive:team.slice(0,2)}))
      if(powers){
        s=finish(signal(s,'power',{hero:required[n],alive:team}),read)
        assert.throws(()=>signal(s,'power',{hero:required[n],alive:team}))
      }
    }
    if(n===15){
      assert.throws(()=>signal(s,'support',{pair:['hex','volt'],passive:'nox'}))
      s=finish(signal(s,'doors',{unavailable:retry?['ember']:[]}),read)
      s=finish(signal(s,'support',{pair:['hex','volt'],passive:'nox'}),read)
      s=finish(signal(s,'protocol',{outcome:retry?'resolved':'interrupted'}),read)
    }
    const victory=n<=7?{freed:route(first)[n-1]}:{}
    if(n<=7)assert.throws(()=>signal(s,'win',{freed:'chronos'}))
    s=signal(s,'win',victory)
    assert.throws(()=>signal(s,'win',victory))
    s=finish(s,read)
    if(n===15)break
    assert.deepEqual(s.rescued,roster(first,n).slice(3))
    const option=current(s).reactions[0]
    s=act(s,'continue',option?{reaction:option}:{})
    if(n%3===0){
      s=finish(s,read)
      assert.equal(current(s).kitchen,n/3)
      assert.throws(()=>act(s,'exit',{snapshot:save(k)}))
      k=visit(k,s,personal)
      s=act(s,'exit',{snapshot:save(k),echoes:true})
      s=round(s)
      pauses.push(n)
    }
  }
  assert.deepEqual(pauses,[3,6,9,12])
  assert.deepEqual(s.powersUsed,powers?[9,10,12,13]:[])
  assert.deepEqual(s.notes.length,personal?10:0)
  return s
}
test('seven complete routes through C2, including every power, skipped scenes and a single end',()=>{
  for(const first of list){
    let s=campaign(first)
    assert.equal(s.rescued[0],first)
    assert.ok(s.seen.includes(reunion.id))
    assert.equal(s.credits,false)
    s=finish(act(s,'answer',{value:'allow'}))
    s=finish(act(s,'answer',{value:'confirm'}))
    assert.equal(s.phase,'complete')
    assert.equal(s.events.length,1)
    assert.equal(s.events[0].repeats,6)
    assert.equal(s.seen.filter(id=>id.endsWith('-base')).length,10)
    assert.throws(()=>act(round(s),'answer',{value:'confirm'}))
  }
})
test('all four retries, earlier power does not leak, preview is reversible, all chapters by reading',()=>{
  let s=campaign('nox',{powers:false,retry:true,personal:true,read:true})
  for(const w of witnesses)assert.ok(s.seen.includes(w.unused.id))
  assert.ok(s.seen.includes('ARCH-doors-record'))
  const original=structuredClone(s.notes)
  s=act(s,'answer',{value:'preview'})
  s=round(act(s,'next',{id:end.preview.id}))
  assert.equal(current(s).scene.index,1)
  s=finish(s,true)
  assert.deepEqual(current(s).decisions,['back'])
  assert.throws(()=>act(s,'answer',{value:'confirm'}))
  s=finish(act(s,'answer',{value:'back'}))
  assert.deepEqual(s.notes,original)
  for(const value of ['allow','back','allow','confirm'])s=finish(act(s,'answer',{value,echoes:true}),true)
  assert.equal(s.phase,'complete')
  assert.equal(s.seen.filter(id=>id.endsWith('-extended')).length,10)
  assert.equal(s.events.length,1)
  round(s)
})
test('all 120 triples at all stages on all routes, 5838 allowed, every reaction can be selected',()=>{
  assert.equal(trios.length,120)
  let valid=0,invalid=0
  const hits=new Set()
  for(const first of list)for(let stage=1;stage<=15;stage++){
    let count=0
    const before=[...cast.slice(0,3),...route(first).slice(0,stage-1)]
    for(const team of trios){
      const lock={9:'hex',10:'aurora',12:'nox',13:'nexus'}[stage]
      if(team.some(h=>!before.includes(h))||(lock&&!team.includes(lock))){
        assert.throws(()=>checkTeam(first,stage,team))
        invalid++
        continue
      }
      checkTeam(first,stage,team)
      valid++
      count++
      if(stage===15)continue
      const rescued=route(first).slice(0,stage)
      const context={first,stage,team,rescued,powersUsed:[9,10,12,13].filter(n=>n<=stage),
        documents:Array.from({length:3*Math.floor((stage-1)/3)},(_,i)=>'DOC-'+String(i+1).padStart(2,'0')),
        read:cast.flatMap(h=>Array.from({length:Math.floor((stage-1)/3)},(_,i)=>'P-'+h+'-'+(i+1)))}
      for(const r of eligible(context)){
        assert.ok([...cast.slice(0,3),...rescued].includes(r.when.hero))
        if(!hits.has(r.id))assert.equal(reaction(context,r.id),r)
        hits.add(r.id)
      }
    }
    assert.equal(count,[1,4,10,20,35,56,84,120,36,36,120,36,36,120,120][stage-1])
  }
  assert.equal(valid,5838)
  assert.equal(invalid,6762)
  assert.equal(hits.size,60)
})
test('confirmed rescue order and B2/B3 references remain dynamic',()=>{
  for(const first of list)for(let n=1;n<=7;n++){
    const r=route(first).slice(0,n)
    assert.equal(release(first,r).hero,r.at(-1))
    assert.throws(()=>release(first,[...r,first]))
  }
  const r=rescues[0],abilities={elixir:{id:r.hero,title:'T',passive:'P'}}
  const byId=new Map(r.cardIds.map(id=>[id,{id,name:id,heroId:r.hero,tiers:{I:{value:8,text:'A'}}}]))
  const show=()=>describeRescue(r.hero,{abilities,byId,rank:()=> 'I'})
  assert.equal(show().deck[0].value,8)
  byId.get(r.cardIds[0]).tiers.I.value=12
  abilities.elixir.title='U'
  assert.equal(show().ultimate,'U')
  assert.equal(show().deck[0].value,12)
  byId.clear()
  assert.throws(show)
})
test('D support has no overlaps and never changes the three on the field',()=>{
  assert.deepEqual(reference,{boss:'corporate',stage:15,hp:240,doors:144,support:96})
  let configs=0
  for(const team of trios){
    const others=cast.filter(h=>!team.includes(h))
    for(const a of others)for(const b of others)if(a<b)for(const c of others)if(c!==a&&c!==b){
      const r=support(team,[a,b],c)
      assert.deepEqual(r.team,team)
      assert.equal(new Set([...r.team,...r.cards,r.passive,...r.offstage.map(x=>x.hero)]).size,10)
      configs++
    }
    assert.throws(()=>support(team,others.slice(0,2),team[0]))
    for(const down of team)assert.ok(!doors([down]).participants.includes(down))
  }
  assert.equal(configs,12600)
})
import {gallery} from './story-flow.mjs'
import {talks} from './talks.mjs'
import {ambient} from './ambient.mjs'
import {scenes} from './scenes.mjs'
import {interactions} from './objects.mjs'

test('resume in full scene, skip only the current scene and replay closed scenes without side effects',async()=>{
  let s=act(start('hex'),'select',{team:teamAt(1)})
  const id=current(s).scene.id
  s=round(act(s,'next',{id}))
  assert.equal(current(s).scene.index,1)
  assert.deepEqual(gallery(saveStory(s)),[])
  assert.throws(()=>act(s,'skip',{id:'B15-entry'}))
  assert.throws(()=>signal(s,'win',{freed:'hex'}))
  assert.throws(()=>act(s,'next',{id,revision:0}))
  const before=saveStory(s)
  await assert.rejects(commitStory(s,{type:'skip',id,revision:s.log.length},async()=>{throw Error('full')}))
  assert.equal(saveStory(s),before)
  assert.throws(()=>restoreStory(before.replace('hex','nox')))
  assert.throws(()=>restoreStory(before.slice(0,-2)))
  let packet
  s=await commitStory(s,{type:'skip',id,revision:s.log.length},async p=>{packet=p})
  assert.equal(packet.expected+1,packet.revision)
  assert.deepEqual(current(restoreStory(packet.snapshot)),current(s))
  const a=gallery(packet.snapshot)
  assert.deepEqual(a.map(x=>x.id),[id])
  a[0].lines[0].text='edit'
  assert.notEqual(gallery(packet.snapshot)[0].lines[0].text,'edit')
  assert.equal(current(s).mode,'fight')
})
test('mandatory notices, boss identity, dialogue ownership and early cast',()=>{
  assert.deepEqual(order.map(x=>x.id),['hydra','keeper','inbox','dashboard','query','sas','meeting','Firewall','auditor','KPI','Archivist','Replicator','Admin','hallucination','corporate'])
  for(const w of witnesses){
    assert.equal(w.notice.when.stage,w.stage-1)
    assert.equal(w.notice.when.boss,order[w.stage-2].id)
    assert.ok(w.face.participants.includes(w.hero))
  }
  for(const first of list)for(const c of chapters)for(const x of [c.entry,c.phase,c.win]){
    assert.equal(x.when.boss,c.id)
    for(const l of x.lines){
      if(cast.includes(l.speaker)){
        assert.ok(roster(first,c.stage-1).includes(l.speaker))
        if(c.stage<=7)assert.ok(cast.slice(0,3).includes(l.speaker))
      }else assert.ok([c.id,'record','corporate'].includes(l.speaker))
    }
  }
  assert.deepEqual(new Set(reunion.participants.filter(x=>cast.includes(x))),new Set(cast))
})
test('reveal gates for evidence, forgeries, hidden menu and future companions',()=>{
  const text=x=>x.lines.map(l=>l.text).join(' ')
  const seen=[]
  for(const c of chapters){
    const before=[...seen,text(c.entry),text(c.phase)].join(' ')
    if(c.stage<=3)assert.doesNotMatch(before,/navijak|zachránila Aegis/i)
    if(c.stage<=4)assert.doesNotMatch(seen.join(' '),/počet zranení|počas ich izolácie/i)
    if(c.stage<=8)assert.doesNotMatch(before,/pravidlo, ktoré ešte len/i)
    if(c.stage<=14)assert.doesNotMatch(before,/čas zápisu je o minútu/i)
    seen.push(text(c.entry),text(c.phase),text(c.win))
  }
  assert.match(text(chapters[2].win),/navijak/)
  assert.match(text(chapters[13].win),/Čas zápisu/)
  const publicLines=[...seen,...variants.map(text),...rescues.map(text),...scenes.map(text),
    ...talks.flatMap(q=>[q.question,q.text]),...ambient.map(text),
    ...interactions.flatMap(o=>[o.text,o.again,o.reaction.text]),
    ...bridges.map(b=>text(b.approach)),text(testimony),text(end.offer)]
  for(const l of publicLines)assert.doesNotMatch(l,/Nová zodpovedná osoba|Spôsob zmeny — MANUÁLNE|Dokončíme to spolu\. Zajtra\.|tajná trojica/i)
  assert.equal(available({}).length,0)
  const c={first:'hex',stage:1,team:teamAt(1),rescued:['hex']}
  for(const v of variants.filter(x=>x.when.at>1))assert.throws(()=>reaction(c,v.id))
  assert.throws(()=>eligible({...c,rescued:['nox']}))
  assert.equal(eligible({...c,stage:14,rescued:route('hex')}).some(r=>['chapter','power','doc'].includes(r.when.kind)),false)
})
test('bonus unlocks after credits without rerunning the boss, no duplicate or mutable rewards',()=>{
  const p={credits:true,scenes:[],rewards:[],achievements:[],documents:[]}
  const add=(prefix,n)=>prefix+'-'+String(n).padStart(2,'0')
  for(let n=1;n<=60;n++){
    p.achievements.push(add('ACH',n))
    if(n<=15)p.documents.push(add('DOC',n))
    if([15,30,60].includes(n))p.rewards.push(add('RWD',n))
    if(n===15)p.scenes.push('ORIGIN')
    if(n===30||n===60)p.scenes.push(add('RWD',n))
    assert.equal(available(p).length,Number(n>=15)*2+Number(n>=30)+Number(n>=60))
  }
  const old=structuredClone(p)
  for(const b of extras){
    const copy=replay(p,b.id)
    copy.lines.length=0
    assert.deepEqual(replay(p,b.id),b)
  }
  assert.deepEqual(p,old)
  assert.equal(available({...p,credits:false}).length,2)
  assert.throws(()=>replay({...p,documents:Array(15).fill('DOC-01')},'ORIGIN'))
  assert.throws(()=>replay({...p,achievements:Array(60).fill('ACH-01')},'RWD-60'))
  assert.throws(()=>replay(p,'B15-win'))
})
test('one end, exact key lines and all 1024 combinations of epilogues',()=>{
  assert.equal(end.preview.lines.length,10)
  assert.deepEqual(end.preview.lines.map(l=>l.hero),cast)
  assert.throws(()=>end.decide(end.choice.id,'confirm'))
  assert.throws(()=>end.decide(end.preview.id,'allow'))
  const words=[end.lastError,end.offer,end.accepted,end.monday,...extras].flatMap(x=>x.lines.map(l=>l.text))
  for(const line of ['Áno. Tvoja.','Áno. My robíme chyby. Ale dokážeme sa z nich poučiť.','Robíte chybu!','Veď práve.',
    'Dokonalosť nebola nikdy našou najväčšou silou. Bola ňou schopnosť skúsiť to znova.',
    'Viem.','Poď.','Aj človek, ktorý nedokáže priznať svoju chybu, môže dostať ďalšiu šancu.'])assert.ok(words.includes(line))
  for(let bits=0;bits<1024;bits++){
    const names=cast.filter((_,i)=>bits&(1<<i))
    const result=end.selectCredits(names)
    assert.equal(result.length,10)
    result.forEach((s,i)=>assert.equal(s.id.endsWith('-extended'),names.includes(cast[i])))
  }
})
test('unique ids, resolvable speakers, contractions and reading report',()=>{
  const all=[...chapters.flatMap(c=>[c.entry,c.phase,c.win]),reunion,...rescues,
    ...witnesses.flatMap(w=>[w.notice,w.face,w.used,w.unused,w.won,w.echo]),
    ...variants,...bridges.map(b=>b.approach),doors([]),doors(['chronos']),testimony,threshold,
    support(teamAt(15),['hex','nox'],'volt'),...Object.values(protocol),
    end.lastError,end.offer,end.choice,end.preview,end.question,end.accepted,end.monday,end.after,
    ...end.selectCredits([]),...end.selectCredits(cast),...extras]
  assert.equal(new Set(all.map(s=>s.id)).size,all.length)
  const names=[...cast,...order.map(b=>b.id),'record']
  for(const s of all){
    assert.ok(s.direction&&s.when.event&&s.lines.length,s.id)
    assert.ok(s.participants.every(h=>names.includes(h)))
    for(const l of s.lines)assert.ok(s.participants.includes(l.speaker)&&l.text.trim()===l.text&&l.text.length,s.id)
  }
  assert.equal(whole.length,1370)
  assert.equal(pool,8499)
  assert.equal(core,2705)
  for(const t of whole){
    assert.equal(pages(t).join(' '),t)
    assert.ok(pages(t).every(x=>x.length<=96))
  }
  assert.deepEqual([...new Set(whole.filter((v,i)=>whole.indexOf(v)!==i))].sort(),['Áno.','Nie.','Ty prvý.','Chyba používateľa.'].sort())
})
import {combatLink,profileStory,endingEvents} from './story-flow.mjs'
test('combat handoff, stored profile projection and keyed ending across slots',()=>{
  let s=start('nexus')
  assert.equal(combatLink(s),null)
  s=act(s,'select',{team:teamAt(1)})
  assert.equal(combatLink(s),null)
  s=finish(s)
  assert.equal(combatLink(s).boss,'hydra')
  const ids='hydra keeper inbox dashboard query sas meeting firewall auditor kpi archivist replica admin hallucination architect'.split(' ')
  for(const [i,id] of ids.entries())assert.equal(combatLink({...s,stage:i+1}).boss,id)
  assert.equal(combatLink(signal(s,'loss')),null)
  s=finish(act(campaign('volt'),'answer',{value:'allow'}))
  s=finish(act(s,'answer',{value:'confirm'}))
  for(const slot of [1,2,3]){
    assert.deepEqual(endingEvents(s,slot),[{type:'ending',key:'run/ending',mode:'campaign',run:'run',repeats:6,slot}])
    assert.deepEqual(endingEvents(round(s),slot),[])
  }
  assert.throws(()=>endingEvents(s,4))
  assert.deepEqual(Object.keys(profileStory(s)),['phase','seen','notes'])
})
