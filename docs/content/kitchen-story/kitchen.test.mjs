import test from 'node:test'
import assert from 'node:assert/strict'
import {cast,visits,objects,layout} from './room.mjs'
import {scenes} from './scenes.mjs'
import {stories} from './stories.mjs'
import {talks} from './talks.mjs'
import {ambient} from './ambient.mjs'
import {interactions,documents} from './objects.mjs'
import {create,view,step,save,restore,confirm,previewReturn,cards,maxHP,nextChapter} from './kitchen.mjs'

const route=cast.slice(3)
const send=(s,type,fields={})=>step(s,{type,...fields})
const next=s=>send(s,'next')
function input(n,r=route) {
  const v=visits[n-1]
  return {type:'enter',win:v.win,rescued:r.slice(0,v.count-3),
    team:['chronos','aegis',n<3?'ember':n===3?'hex':'nox'],
    salt:13,wins:Object.fromEntries(cast.map(h=>[h,2]))}
}
function leave(s){
  const h=visits[s.visit-1].required
  if(h) s=send(s,'team',{team:[h,'aegis','ember']})
  return send(s,'leave')
}
function arrive(n,r=route){
  let s=create('slot-1')
  for(let i=1;i<=n;i++) {
    s=send(step(s,input(i,r)),'skip')
    if(i<n) s=leave(s)
  }
  return s
}
function* permutations(ids) {
  if(!ids.length) yield []
  for(const id of ids)for(const tail of permutations(ids.filter(x=>x!==id)))yield [id,...tail]
}
function finish(s){
  while(s.active)s=next(s)
  return s
}
function roundtrip(s) {
  const reloaded=restore(save(s))
  assert.deepEqual(reloaded,{...s,events:[]})
  return reloaded
}

test('all 5040 rescue orders, including the seven B1 routes, preserve presence and chapter access',()=>{
  let routes=0
  const offered=new Set(),heard=new Set()
  for(const r of permutations(route)){
    routes++
    let s=create('order-'+routes)
    for(const v of visits) {
      s=step(s,input(v.visit,r))
      const here=new Set([...cast.slice(0,3),...r.slice(0,v.count-3)])
      assert.deepEqual(new Set(s.present),here)
      assert.equal(s.present.length,v.count)
      assert.ok(scenes[v.visit-1].lines.every(l=>here.has(l.speaker)))
      assert.equal(view(s).people.length,v.count)
      s=send(s,'skip')
      const options=view(s)
      assert.equal(options.objects.length,15)
      assert.equal(options.talks.length,3*v.count)
      for(const q of options.talks){assert.ok(here.has(q.speaker));offered.add(q.id)}
      assert.equal(options.chapters.length,v.count)
      for(const h of cast)assert.equal(!!nextChapter(s,h),here.has(h))
      const choices=ambient.filter(a=>a.visit===v.visit&&a.requires.every(h=>here.has(h)))
      assert.ok(choices.length>=2)
      for(const a of choices)heard.add(a.id)
      s=leave(s)
    }
    assert.equal(s.bonuses.length,2)
  }
  assert.equal(routes,5040)
  assert.equal(offered.size,120)
  assert.equal(heard.size,52)
})

test('incomplete, duplicated, reordered, foreign rescues and skipped visits fail closed',()=>{
  const fresh=create('bad')
  for(const rescued of [[],['hex','hex','volt'],['nox','other','hex'],['chronos','oracle','hex']]){
    assert.throws(()=>step(fresh,{...input(1),rescued}))
  }
  assert.throws(()=>step(fresh,input(2)))
  const s=leave(arrive(1))
  assert.throws(()=>step(s,input(2,route.toReversed())))
  assert.throws(()=>step(s,input(1)))
  assert.throws(()=>step(s,{...input(2),team:['aegis','nexus','ember']}))
})

test('missing actors cannot speak, including a third inspection, and no chapter skips',()=>{
  let s=arrive(1)
  assert.throws(()=>send(s,'talk',{id:'Q-1-nox-humor'}))
  assert.throws(()=>send(s,'chapter',{id:'P-nox-1'}))
  assert.throws(()=>send(s,'chapter',{id:'P-ember-2'}))
  for(let i=0;i<3;i++)s=send(s,'inspect',{object:'cupboard'})
  assert.equal(s.panel.line.speaker,null)
  assert.throws(()=>send(s,'team',{team:['nox','aegis','ember']}))
})

test('every hero can finish four parts even when rescued last, with one note and one illustration',()=>{
  for(const hero of cast){
    const r=route.includes(hero)?[...route.filter(h=>h!==hero),hero]:route
    let s=arrive(3,r)
    for(let i=1;i<=4;i++){
      if(i===4) s=send(step(leave(s),input(4,r)),'skip')
      const id='P-'+hero+'-'+i
      assert.equal(nextChapter(s,hero).id,id)
      if(i===1)assert.throws(()=>send(s,'chapter',{id:'P-'+hero+'-3'}))
      s=next(send(s,'chapter',{id}))
      const line=view(s).active
      s=roundtrip(send(s,'pause'))
      s=send(s,'chapter',{id})
      assert.deepEqual(view(s).active,line)
      s=finish(s)
      assert.equal(s.notes.length,Number(i===4))
    }
    assert.equal(s.events[0].illustration,'portrait-'+hero)
    assert.equal(nextChapter(s,hero),null)
    s=finish(send(roundtrip(s),'chapter',{id:'P-'+hero+'-4'}))
    assert.deepEqual(s.notes,[hero])
    assert.deepEqual(s.events,[])
  }
})

test('scene and conversation resume on the correct line, not in the next visit',()=>{
  let s=next(step(create('read'),input(1)))
  assert.equal(view(roundtrip(s)).active.text,scenes[0].lines[1].text)
  assert.throws(()=>send(s,'leave'))
  s=finish(s)
  const id=view(s).talks[0].id
  s=send(s,'talk',{id})
  assert.equal(roundtrip(s).panel.line.text,talks[0].text)
  s=send(s,'talk',{id})
  assert.equal(s.read.filter(k=>k===id).length,1)
  assert.throws(()=>send(s,'ambient',{idle:40}))
  s=send(step(leave(s),input(2)),'skip')
  assert.throws(()=>send(s,'talk',{id}))
})

test('idle thresholds, mute, no overlap, no absent speakers and a persistent two-conversation cap',()=>{
  let s=create('quiet')
  for(const v of visits){
    s=send(step(s,input(v.visit)),'skip')
    assert.throws(()=>send(s,'ambient',{idle:11}))
    assert.throws(()=>send(send(s,'mute',{value:true}),'ambient',{idle:100}))
    for(const idle of [12,30]){
      s=send(s,'ambient',{idle})
      assert.ok(ambient.find(x=>x.id===s.active).lines.every(l=>s.present.includes(l.speaker)))
      assert.throws(()=>send(s,'ambient',{idle:100}))
      s=finish(roundtrip(next(s)))
      assert.throws(()=>send(s,'ambient',{idle:29}))
    }
    assert.throws(()=>send(s,'ambient',{idle:100}))
    s=leave(s)
    s=send(s,'return',{...previewReturn(s,'Skúška'),confirm:true})
    assert.equal(view(s).canChat,false)
    s=leave(s)
  }
  assert.equal(new Set(s.heard).size,8)
})
test('all sixty objects reveal their second and conditional third responses, attachment once',()=>{
  let found=0
  for(const x of interactions){
    const hero=x.reaction.speaker
    const r=route.includes(hero)?[hero,...route.filter(h=>h!==hero)]:route
    let s=arrive(x.visit,r)
    const touch=()=>s=send(s,'inspect',{object:x.object})
    const doc=()=>s=send(s,'document',{object:x.object})
    assert.throws(doc)
    touch()
    assert.equal(s.panel.line.text,x.text)
    touch()
    assert.equal(s.panel.line.text,x.again)
    s=roundtrip(s)
    touch()
    assert.deepEqual(s.panel.line,x.reaction)
    touch()
    assert.equal(s.panel.line.text,x.again)
    if(!x.doc){assert.throws(doc);continue}
    doc()
    assert.equal(s.events[0].doc,x.doc)
    assert.equal(s.events[0].source,'kitchen')
    found++
    s=roundtrip(s)
    doc()
    assert.deepEqual(s.events,[])
  }
  assert.equal(found,12)
  assert.throws(()=>send(arrive(1),'inspect',{object:'unknown'}))
})

test('camera stops at both edges, retains a pan and handles wide screens',()=>{
  let s=arrive(1)
  for(const [center,width,expected] of [[-5,900,450],[2800,800,2000],[934,1080,934],[100,2600,1200]]) {
    s=send(s,'pan',{center,width})
    assert.equal(roundtrip(s).center,expected)
  }
  assert.throws(()=>send(s,'pan',{center:NaN,width:1}))
  assert.throws(()=>send(s,'pan',{center:12,width:-2}))
})

test('D4 entry and departure gates, full HP and return for everyone',()=>{
  let s=create('gates')
  for(const v of visits) {
    if(v.required)assert.throws(()=>step(s,{...input(v.visit),team:cast.slice(0,3)}))
    s=send(step(s,input(v.visit)),'skip')
    for(const hero of s.present)assert.deepEqual(s.health[hero],
      {hp:maxHP[hero],max:maxHP[hero],down:false,injured:false})
    if(v.required){
      assert.throws(()=>send(s,'leave'))
      assert.throws(()=>send(s,'team',{team:cast.slice(0,3)}))
      for(let i=0;i<3;i++){
        const team=cast.slice(0,3)
        team[i]=v.required
        assert.equal(view(send(s,'team',{team})).canLeave,true)
      }
    }
    s=leave(s)
    assert.equal(s.events[0].next,v.next)
  }
})

test('only permanent III can change branch, including reserve, and minimum difficulty persists',()=>{
  let s=leave(arrive(2))
  const id=cards.volt[0],fourth=cards.volt[3]
  const c={...input(3),updates:{[id]:{tier:'III',branch:'A'},[fourth]:{tier:'I'}}}
  assert.throws(()=>send(s,'difficulty',{value:'Home Office'}))
  assert.throws(()=>step(s,{...c,updates:{[id]:{tier:'III',branch:'X'}}}))
  s=step(s,c)
  assert.throws(()=>send(s,'branch',{id,value:'B'}))
  s=send(s,'skip')
  assert.throws(()=>send(s,'branch',{id:fourth,value:'A'}))
  assert.throws(()=>send(s,'branch',{id,value:'X'}))
  s=send(s,'branch',{id,value:'B'})
  s=send(s,'equip',{hero:'volt',cards:[id,fourth,cards.volt[1]]})
  assert.throws(()=>send(s,'equip',{hero:'volt',cards:[id,fourth,cards.ember[1]]}))
  assert.throws(()=>send(s,'difficulty',{value:'Training'}))
  for(const value of ['Home Office','Nadčasy'])s=send(s,'difficulty',{value})
  s=roundtrip(leave(s))
  assert.equal(s.difficulty,'Nadčasy')
  assert.equal(s.lowest,'Home Office')
  assert.equal(s.owned[id].branch,'B')
  assert.throws(()=>send(s,'branch',{id,value:'A'}))
  assert.throws(()=>send(s,'equip',{hero:'volt',cards:cards.volt.slice(0,3)}))
})

test('two automatic reserve upgrades, no replay on load or confirmed rollback',()=>{
  let s=leave(arrive(2))
  assert.equal(s.bonuses.length,0)
  for(const i of [3,4]){
    const c=input(i)
    c.wins.volt=0
    s=step(s,c)
    const x=s.bonuses.at(-1)
    assert.equal(x.hero,'volt')
    assert.ok(!c.team.includes(x.hero)&&cards.volt.slice(0,3).includes(x.id))
    assert.deepEqual(s.owned[x.id],{tier:'II'})
    assert.equal(s.events.filter(e=>e.type==='reserve').length,1)
    assert.throws(()=>step(s,c))
    s=leave(send(roundtrip(s),'skip'))
    const p=previewReturn(s,'Rozbehnutý súboj a jeho akcie')
    assert.throws(()=>send(s,'return',p))
    assert.throws(()=>send(s,'return',{...p,revision:0,confirm:true}))
    s=send(s,'return',{...p,confirm:true})
    assert.equal(s.events.length,0)
    s=leave(s)
    assert.throws(()=>step(s,c))
  }
  assert.equal(new Set(s.bonuses.map(x=>x.id)).size,2)
})

test('failed save leaves the caller untouched, retries are deterministic, damaged saves fail',async()=>{
  const s=create('slot3')
  const before=save(s)
  await assert.rejects(confirm(s,input(1),async()=>{throw Error('storage full')}))
  assert.equal(save(s),before)
  let packet
  const next=await confirm(s,input(1),async p=>{packet=p})
  assert.equal(packet.expected,0)
  assert.equal(packet.revision,1)
  assert.equal(packet.checkpoint,true)
  assert.deepEqual(step(s,input(1)),next)
  assert.deepEqual(restore(packet.snapshot),{...next,events:[]})
  assert.throws(()=>restore(packet.snapshot.replace('slot3','slot4')))
  assert.throws(()=>restore(packet.snapshot.slice(0,-2)))
  assert.throws(()=>send(next,'unknown'))
})
function validate({questions=talks,items=interactions,links=documents,background=ambient}={}){
  const unique=(rows,count)=>{
    assert.equal(rows.length,count)
    assert.equal(new Set(rows.map(x=>x.id)).size,count)
  }
  unique(objects,15)
  unique(scenes,4)
  unique(questions,120)
  unique(items,60)
  unique(background,52)
  assert.deepEqual(stories.map(s=>s.hero),cast)
  unique(stories.flatMap(s=>s.chapters),40)
  assert.equal(new Set(Object.values(cards).flat()).size,40)
  const texts=new Set()
  function line(text){
    assert.ok(text&&text.trim()===text&&text.length<=96)
    assert.ok(!texts.has(text),text)
    texts.add(text)
  }
  for(const [i,s] of scenes.entries()){
    assert.equal(s.visit,i+1)
    assert.ok(s.lines.length>=8&&s.lines.length<=15&&s.opening&&s.exit)
    for(const [j,l] of s.lines.entries()){
      assert.ok(l.direction&&l.at>(s.lines[j-1]?.at??0))
      assert.ok(cast.slice(0,i<2?3:10).includes(l.speaker))
      line(l.text)
    }
    const anchors=[...objects,...layout(i+1,cast)]
    assert.equal(anchors.length,25)
    for(const a of anchors)assert.ok(a.x>=0&&a.x<=2400&&a.y>=0&&a.y<=900)
    for(const hero of cast){
      const menu=questions.filter(q=>q.speaker===hero&&q.visit===s.visit)
      assert.deepEqual(menu.map(q=>q.topic).sort(),['humor','personal','strategy'])
    }
    for(const obj of objects)assert.equal(items.filter(x=>x.visit===s.visit&&x.object===obj.id).length,1)
  }
  for(const s of stories){
    assert.ok(s.note&&s.illustration&&s.epilogue)
    assert.deepEqual(s.chapters.map(c=>c.visit),[1,2,3,4])
    for(const c of s.chapters){
      assert.equal(c.hero,s.hero)
      assert.equal(c.lines.length,5)
      for(const l of c.lines){
        assert.ok([...cast.slice(0,3),s.hero].includes(l.speaker))
        line(l.text)
      }
    }
  }
  for(const q of questions){
    assert.deepEqual(q.requires,[q.speaker])
    assert.equal(q.next,'read:'+q.id)
    assert.equal(q.repeat,'reread')
    line(q.question)
    line(q.text)
  }
  for(const a of background){
    assert.ok(a.lines.length>=2&&a.lines.length<=5)
    assert.deepEqual(new Set(a.requires),new Set(a.lines.map(l=>l.speaker)))
    assert.ok([2,3].includes(a.requires.length)&&a.requires.every(h=>cast.includes(h)))
    for(const l of a.lines)line(l.text)
  }
  for(const x of items){
    assert.ok(cast.includes(x.reaction.speaker))
    line(x.text);line(x.again);line(x.reaction.text)
    if(x.doc)assert.ok(links.some(d=>d.doc===x.doc&&d.visit===x.visit&&d.object===x.object))
  }
  const sources=['board','cupboard','manual','table','laptop','door','board','bin','laptop','manual','cupboard','table']
  assert.equal(links.length,15)
  links.forEach((d,i)=>{
    assert.equal(d.doc,'DOC-'+String(i+1).padStart(2,'0'))
    assert.equal(d.source,i<12?'kitchen':'archive')
    assert.equal(d.visit,i<12?1+Math.floor(i/3):null)
    assert.equal(d.object,sources[i]??null)
    assert.equal(items.filter(x=>x.doc===d.doc).length,i<12?1:0)
  })
  assert.equal(texts.size,823)
}
test('content counts, mobile lengths, unique wording, speakers, anchors and meta references',()=>validate())
test('validator catches duplicate ids, bad links and ghost actors',()=>{
  assert.throws(()=>validate({questions:[talks[1],...talks.slice(1)]}))
  assert.throws(()=>validate({items:[{...interactions[0],doc:'DOC-99'},...interactions.slice(1)]}))
  assert.throws(()=>validate({links:[{...documents[0],object:'missing'},...documents.slice(1)]}))
  assert.throws(()=>validate({background:[{...ambient[0],requires:['unknown']},...ambient.slice(1)]}))
})
test('all spontaneous scripts can be selected by the scheduler on legal B1 routes',()=>{
  const seen=new Set()
  for(const first of route) {
    const r=[first,...route.filter(x=>x!==first)]
    const bases=visits.map(v=>arrive(v.visit,r))
    for(let i=0;i<100;i++){
      for(const base of bases){
        // Recreate each visit under a different campaign id, with no combat RNG.
        const s=send({...base,id:'story-'+i},'ambient',{idle:12})
        seen.add(s.active)
      }
    }
  }
  assert.equal(seen.size,52)
})

test('outbox matches the meta adapter and ignores repeated collection',async()=>{
  let s=create('demo')
  const packets=[]
  const act=async command=>s=await confirm(s,command,async p=>packets.push(p))
  await act(input(1))
  assert.equal(packets[0].events[0].key,'demo/1/recover/3')
  await act({type:'skip'})
  await act({type:'inspect',object:'board'})
  assert.throws(()=>send(s,'document',{object:'board',doc:'DOC-15'}))
  await act({type:'document',object:'board'})
  const doc=packets.at(-1)
  assert.equal(doc.visit,1)
  assert.deepEqual(doc.events,[{key:'demo/1/document/DOC-01',type:'document',mode:'campaign',
    source:'kitchen',object:'board',visit:1,doc:'DOC-01'}])
  await act({type:'document',object:'board'})
  assert.deepEqual(packets.at(-1).events,[])
  await act({type:'difficulty',value:'Nadčasy'})
  assert.equal(packets.at(-1).events[0].at,3)
  assert.equal(packets.at(-1).events[0].difficulty,'Nadčasy')
  await act({type:'difficulty',value:'Nadčasy'})
  assert.deepEqual(packets.at(-1).events,[])
})

test('one continuous saved campaign reaches ten extended credits without duplicate notes',()=>{
  let s=create('all')
  for(const v of visits) {
    s=step(s,input(v.visit))
    s=finish(s)
    for(const h of s.present){
      while(nextChapter(s,h)){
        s=finish(send(s,'chapter',{id:nextChapter(s,h).id}))
      }
    }
    s=roundtrip(leave(s))
  }
  assert.deepEqual(new Set(s.notes),new Set(cast))
  assert.equal(s.notes.length,10)
  assert.equal(s.read.filter(id=>id.startsWith('P-')).length,40)
  assert.equal(s.read.filter(id=>id.startsWith('IN-')).length,4)
})
test('each B1 route can read 105 questions across saves and all 120 are reachable',()=>{
  const all=new Set()
  for(const first of route) {
    const r=[first,...route.filter(x=>x!==first)]
    let s=create('questions-'+first)
    for(const v of visits) {
      s=send(step(s,input(v.visit,r)),'skip')
      for(const q of view(s).talks) {
        s=send(s,'talk',{id:q.id})
        assert.deepEqual(view(s).panel.line,{speaker:q.speaker,text:q.text})
        assert.ok(s.present.includes(q.speaker))
        all.add(q.id)
      }
      s=roundtrip(leave(s))
    }
    assert.equal(s.read.filter(id=>id.startsWith('Q-')).length,105)
    assert.equal(s.notes.length,0)
    assert.equal(s.bonuses.length,2)
  }
  assert.equal(all.size,120)
})
