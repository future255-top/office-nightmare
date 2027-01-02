import test from 'node:test'
import assert from 'node:assert/strict'
import {map,topics,sections} from './learning-map.mjs'
import {manual,entries,lookup} from './handbook.mjs'
import {signals,suggestions} from './hydra-guide.mjs'
import {keeperSignals,exchange,phaseChange} from './keeper-guide.mjs'
import {checkpointTopics} from './inbox-guide.mjs';import {create,step,previewReturn} from './kitchen.mjs';import {startStory} from './story-flow.mjs'
import {order} from './campaign.mjs'
import {bossBook} from './boss-guide.mjs'
import {afterLoss,diagnoses} from './loss-guide.mjs'
import {createTutor,bridge,modeFor,tick,dismiss,reread,restoreTutor} from './tutor.mjs'
import {cast} from './room.mjs'
import {contracts} from './kitchen.mjs'
import {roster} from './rescues.mjs'
import {required} from './campaign.mjs'
import {ability} from './advanced-guide.mjs'

test('110 hesiel a acyklické predpoklady',()=>{
 assert.equal(map.length,110);assert.equal(topics.size,map.length);assert.equal(sections.length,20)
 function visit(id,path=[]){let t=topics.get(id);assert.ok(t?.short&&t.long&&t.when&&t.unlock.stage&&!path.includes(id));for(let n of t.needs)visit(n,[...path,id])}
 for(let t of map)visit(t.id)
})
test('20 kapitol, filtrované odkazy',()=>{
 let s={stage:1,wins:0,unlocked:['hand','goal','ultimate','energy','support','daily']}
 assert.equal(manual(s).length,4);assert.equal(manual(s,'energia').length>0,true)
 assert.equal(lookup(s,'support'),null)
 assert.ok(manual(s).every(t=>t.related.every(id=>lookup(s,id))))
 assert.equal(new Set(entries.map(t=>t.chapter)).size,20);assert.equal(new Set(entries.map(t=>t.title)).size,110)
})
test('Hydra a zvládnutie bez výzvy',()=>{
 let ctx={stage:1,wins:0},l={taught:[],mastered:[],skipped:[],repeated:[]}
 const ask=(...f)=>suggestions(ctx,l,signals(f))[0]
 assert.equal(ask("opening","priceVisible").id,"hand")
 assert.equal(ask("priceVisible","cardPaid"),undefined)
 l.mastered=["intent","hand","energy"];assert.equal(ask("exposed").id,"defend")
 l.skipped=['defend'];assert.equal(ask('exposed'),undefined)
 assert.equal(ask("insufficient").reminder,true)
 assert.equal(ask("chargePaid").id,"charge")
 l.taught=['charge'];assert.equal(ask("ultLegal").id,'ultimate')
})
test('Voliteľná ponuka a zmena fázy',()=>{
 let c={stage:2,wins:1,features:{}},e={type:'openingOption',offered:true,decided:false,beforePlay:true}
 assert.equal(exchange(c,e),null);c.features.keeperSwap=true;assert.equal(exchange(c,e).choices.length,2)
 assert.equal(exchange(c,{...e,decided:true}),null);assert.equal(exchange({...c,stage:3},e),null)
 assert.equal(phaseChange(2,1,1),null);assert.equal(phaseChange(2,1,2).id,"phase")
 assert.deepEqual(keeperSignals(c,{type:'pairRules'}).observed,[])
})
test('Časovanie C2 a návrat',()=>{
 const rescued=['elixir','oracle','hex'],s={...startStory("t","elixir"),stage:3,phase:'kitchen',rescued}
 let k=step(create('t'),{type:'enter',win:3,team:['chronos','aegis','ember'],rescued})
 const blocked=id=>checkpointTopics(s,k,id).blocked
 assert.ok(blocked('kitchen'));k=step(k,{type:"skip"})
 assert.equal(blocked("personal"),false);assert.equal(blocked("respec"),true)
 assert.ok(checkpointTopics({...s,queue:[{id:'X',lines:[{}]}]},k,'pan').blocked)
 k=step(k,{type:'leave'});assert.equal(checkpointTopics(s,k,'rollback',{returnPreview:previewReturn(k,'Rozbehnutý súboj')}).blocked,false)
})
test('15 záznamov bez budúcich fáz',()=>{
 const kinds='scope overtime duplicates crystal join records consent protocol finding quota seal copy lock mirror prediction'.split(' ')
 for(const {stage,id:boss} of order){
  const a={boss,stage,source:'commit',type:'met'},m={...a,type:'mechanic',kind:kinds[stage-1],phase:1},f={...a,type:'phase',phase:2},t={...a,type:'attack',name:'Zásah',phase:1,effects:[{target:'hex',type:'lost',value:1}]}
  assert.deepEqual(bossBook([{...a,source:'preview'}]),[])
  const [page]=bossBook([a]);assert.deepEqual(page.phases,[1]);assert.equal(page.story,undefined);assert.equal(page.mechanic,undefined)
  assert.throws(()=>bossBook([a,{...a,type:'exit'}]))
  assert.throws(()=>bossBook([a,{...t,phase:2}]))
  if(stage>1)assert.deepEqual(bossBook([a,f])[0].phases,[1,2])
  else assert.throws(()=>bossBook([a,f]))
  const [done]=bossBook([a,m,t,t,{...a,type:'won'},{...a,type:'exit'}])
  assert.equal(done.attacks.length,1);assert.ok(done.win&&done.story&&done.mechanic)
 }
})
test('75 rád iba pre doložené situácie',()=>{
 const unique=new Set()
 for(const [boss,list] of Object.entries(diagnoses)){
  assert.equal(Object.keys(list).length,5)
  for(const code of Object.keys(list)){
  const data={boss,battle:'run',source:'commit',outcome:'loss',evidence:[{boss,battle:'run',code,confirmed:true,turnsWithoutDamage:3}]}
  unique.add(afterLoss(data).text)
  for(const change of [{battle:'else'},{source:'forecast'},{outcome:'win'},{evidence:[]}])assert.equal(afterLoss({...data,...change}),null)
  }
 }
 assert.equal(unique.size,75)
})
test('Režimy, jedna téma, obnovenie a súbeh',()=>{
 const first=createTutor('run')
 let c={run:'run',stage:1,wins:0,battle:'try',turn:1,seq:1,window:1,source:'commit',facts:['opening','priceVisible']}
 const seen=tick(first,c)
 assert.equal(bridge(seen,c).hint.id,'hand')
 assert.deepEqual(restoreTutor(JSON.stringify(seen),'run'),seen)
 assert.throws(()=>restoreTutor(JSON.stringify(seen),'another'))
 const skip=dismiss(seen,true)
 assert.ok(reread(skip,c,'hand'))
 assert.equal(tick(skip,{...c,seq:2,facts:['intentVisible']}).active,null)
 assert.throws(()=>tick(skip,{...c,seq:2,window:2}))
 for(const k of ['dialogueBusy','storyBusy','spokenLesson','lossAdvice'])assert.equal(tick(first,{...c,[k]:true}).active,null)
 assert.equal(tick(first,{...c,story:{queue:[{}]}}).active,null)
 for(const mode of ['repeat','off'])assert.equal(tick(modeFor(first,mode),c).active,null)
 let z=tick(first,{...c,facts:['cardPaid']})
 for(let i=2;i<=101;i++){
  z=tick(z,{...c,seq:i,window:i,turn:i,facts:['insufficient']})
  assert.equal(!!z.active,i===2)
  z=restoreTutor(JSON.stringify(z),'run')
 }
 assert.equal(z.repeated.length,1)
 assert.ok(!tick(first,{...c,revealed:['support','secret','phase','mulligan','power']}).unlocked.includes('secret'))
 assert.equal(tick(seen,c),seen)
})
test('7 trás × 3 zmluvy × 15 vstupov vrátane povinnej účasti a obnovy',()=>{
 let total=0
 for(const first of cast.slice(3))for(const difficulty of contracts){
  const run='route_'+first
  let s=createTutor(run)
  for(const {stage,id} of order){
   const wins=stage-1,present=roster(first,wins),k=create(run,difficulty)
   assert.equal(k.difficulty,difficulty)
   assert.equal(present.length,Math.min(10,3+wins))
   const hero=required[stage]
   const team=[...present.slice(0,2),hero??'ember']
   assert.ok(team.every(h=>present.includes(h)))
   const c={run,stage,wins,mode:'campaign',difficulty,team,present,source:'commit',seq:stage,window:stage,
    battle:id,turn:1,facts:['opening','cardPaid'],revealed:['power','support','secret','branch','phase','mulligan']}
   s=restoreTutor(JSON.stringify(tick(s,c)),run)
   for(const topic of ['power','support','secret','branch','phase','mulligan'])assert.ok(!s.unlocked.includes(topic))
   assert.equal(ability(stage,c,{}),null)
   if(hero){
    const live={...c,revealed:['power','story-'+hero]}
    assert.equal(ability(stage,live,{[hero]:'Test'}).hero,hero)
    assert.equal(ability(stage,{...live,team:cast.slice(0,3)},{}),null)
    assert.ok(tick(s,{...live,seq:stage+1}).unlocked.includes('power'))
   }
   assert.equal(tick(s,c),s)
   total++
  }
 }
 assert.equal(total,315)
})
test('Vyhľadávanie a séria zámkov bez úniku budúcich textov',()=>{
 for(let stage=1;stage<=15;stage++){
  const ctx={stage,wins:stage-1,unlocked:map.map(t=>t.id)}
  const shown=manual(ctx)
  for(const e of shown){
   assert.ok(topics.get(e.id).unlock.stage<=stage)
   assert.ok(e.related.every(i=>shown.some(x=>x.id===i)))
   assert.ok(!['archive','daily','free','mulligan'].includes(e.id))
   if(stage<15)assert.ok(!['support','protocol'].includes(e.id))
  }
 }
 const c={run:'z',stage:2,wins:1,source:'commit',seq:1,window:1,features:{pairs:true},revealed:['secret']}
 for(const id of [1,45,46,55,56,85]){
  const s=tick(createTutor('z'),{...c,discoveries:{[id]:{discovered:true}}})
  assert.equal(s.unlocked.includes('secret'),id>=46&&id<=55)
 }
})
test('Bez falošných dôvodov a neplatných výsledkov',()=>{
 const e={source:'commit',type:'met',stage:1,boss:'hydra'}
 assert.throws(()=>bossBook([e,{...e,type:'attack',name:'A',phase:1,effects:[{target:'ember',type:'lost',value:-1}]}]))
 const d={boss:'inbox',battle:'a',source:'commit',outcome:'loss'}
 assert.equal(afterLoss({...d,evidence:[{...d,confirmed:true,code:'stalled',turnsWithoutDamage:2}]}),null)
 const ctx={run:'t',stage:1,wins:0,source:'commit',seq:1,window:1,facts:['opening']}
 const modern=tick(createTutor('t'),ctx)
 assert.throws(()=>restoreTutor(JSON.stringify({...modern,unlocked:['inexistent']}),'t'))
 assert.throws(()=>restoreTutor(JSON.stringify({...modern,active:{...modern.active,text:'Nox'}}),'t'))
})
test('Prvá výhra, ponuka výmeny a rýchla voľba bez pretrvávajúcej výzvy',()=>{
 let c={run:'a',window:1,seq:1,stage:1,wins:0,source:'commit',facts:['cardPaid']}
 let s=tick(createTutor('a'),c)
 c={...c,seq:2,window:2,wins:1,events:[{type:'rewardOffered'}],facts:[]}
 s=tick(s,c)
 assert.equal(s.active.id,'reward')
 c={...c,stage:2,window:3,seq:3,battle:'keeper',turn:1,features:{keeperSwap:true},
    events:[{type:'openingOption',offered:true,beforePlay:true,decided:false}]}
 s=tick(s,c)
 assert.equal(s.active.id,'mulligan')
 s=tick(s,{...c,seq:4,events:[{...c.events[0],decided:true}]})
 assert.equal(s.active,null)
 assert.equal(s.used,true)
 assert.equal(tick(s,{...c,seq:5,events:[{type:'keeperPhase',phase:2}]}).active,null)
})
test('Po potvrdení kuchynky nehovorí výučba cez vstupnú scénu',()=>{
 const rescued=['oracle','elixir','hex'],story={...startStory('k','oracle'),stage:3,phase:'kitchen',rescued}
 const kitchen=step(create('k'),{type:'enter',win:3,team:cast.slice(0,3),rescued})
 const c={story,kitchen,stage:3,wins:3,window:1,seq:1,source:'commit',run:'k',revealed:['kitchen']}
 const opened=tick(createTutor('k'),c)
 assert.equal(opened.active,null)
 const free=tick(opened,{...c,seq:2,kitchen:step(kitchen,{type:'skip'})})
 assert.equal(free.active.id,'kitchen')
 assert.deepEqual(restoreTutor(JSON.stringify(free),'k'),free)
})
test('Opakovaná kampaň, vypnutie a pripomienka bez príkazu',()=>{
 const c={run:'a',stage:1,wins:0,window:1,seq:1,source:'commit',facts:['cardPaid']}
 const s=tick(createTutor('a','repeat'),c)
 const d={...c,window:2,seq:2,facts:['insufficient']}
 assert.equal(tick(s,d).active.id,'energy')
 const quiet=tick(modeFor(s,'off'),d)
 assert.equal(quiet.active,null)
 assert.ok(reread(quiet,d,'energy'))
 assert.equal(bridge(quiet,d).tutorial,false)
 assert.equal(reread(quiet,{...d,storyBusy:true},'energy'),null)
})
