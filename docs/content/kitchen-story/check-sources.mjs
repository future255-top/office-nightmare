import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {maxHP,contracts} from './kitchen.mjs'
import {topics} from './learning-map.mjs'
import {cast} from './room.mjs'
import {roster} from './rescues.mjs'
import {specializationRows,branchesFor,ability,advanced} from './advanced-guide.mjs'
import {encyclopedia} from './card-guide.mjs'
import {recipesFrom,knownRecipes,discover} from './discovery-book.mjs'
import {loadingBank,loading} from './loading-guide.mjs'
import {map} from './learning-map.mjs'
import {gameplay} from './more-tips.mjs'

export function sourceChecks({heroes,cards,byId,limits,abilities,mastery,recipesSource,profileRecipes,tips,game,work,
 powers={hex:'Hex',aurora:'Aurora',nox:'Nox',nexus:'Nexus'}}){
{
  const rows=specializationRows(cards,mastery)
  assert.equal(rows.length,80)
  for(const card of cards){const c={present:[card.heroId],owned:{[card.id]:{tier:'II'}},wins:7,offered:[card.id],features:{mastery:true}}
  assert.equal(branchesFor(rows,card.id,c).length,2);assert.equal(branchesFor(rows,card.id,{...c,wins:6}).length,0)}
  for(const [stage,h] of [[9,"hex"],[10,"aurora"],[12,"nox"],[13,"nexus"]]){
   const state={stage,mode:"campaign",present:[h],team:[h],revealed:["story-"+h]};assert.equal(ability(stage,state,powers).hero,h);assert.equal(ability(stage,{...state,revealed:[]},powers),null)}
  assert.equal(advanced({stage:15,wins:14,revealed:['support']},'support'),null)
}
{
  let book=encyclopedia({heroes,cards,abilities,limits,mastery,powers})
  const ctx={stage:9,wins:8,present:heroes.map(h=>h.id),owned:Object.fromEntries(cards.map(c=>[c.id,{tier:'III',branch:'A'}])),features:{mastery:true}}
  const a=book(ctx)
  assert.equal(a.people.length,10);assert.equal(a.cards.length,40);assert.equal(a.cards.flatMap(c=>c.branches).length,80)
  for(const c of a.cards){assert.ok(c.condition&&c.example&&c.miss&&c.effect);assert.equal(c.cost,byId.get(c.id).cost)}
  assert.equal(book({...ctx,present:['hex']}).cards.length,4)
  assert.throws(()=>encyclopedia({heroes,cards:cards.slice(1),abilities,limits,mastery,powers}))
}
{
  const rows=recipesFrom(recipesSource)
  if(profileRecipes)assert.deepEqual(rows.map(({id,name,cards})=>({id,name,cards})),profileRecipes)
  assert.deepEqual(knownRecipes(rows,{}),[])
  let b={}
  for(const row of rows){
   const t={source:'commit',battle:'a',number:1,plays:row.cards.map((id,i)=>({id,confirmed:true,battle:'a',turn:1,hero:row.heroes[i]})),results:[{id:row.id,triggered:false,refunded:false}]}
   assert.throws(()=>discover(rows,b,{...t,plays:t.plays.slice(1)}))
   b=discover(rows,b,t);assert.equal(b[row.id].triggered,false);assert.equal(b[row.id].discovered,true)
  }
  assert.equal(knownRecipes(rows,b).length,85)
}
{
  const bank=loadingBank(tips,game,work)
  assert.ok(gameplay.every(([id])=>id==='-'||map.some(t=>t.id===id)))
  const ctx={run:'a',stage:1,wins:0,unlocked:[],screen:1}
  let saved=loading(tips,bank,ctx,{},()=>0)
  assert.equal(loading(tips,bank,ctx,saved,()=>{throw Error('reroll')}),saved)
  for(let i=2;i<=175;i++){
   saved=loading(tips,bank,{...ctx,screen:i},saved,()=>0)
   assert.equal(saved.texts.length,2)
   assert.doesNotMatch(saved.texts[0],/Nox|Hex|Oracle|Nexus|Aurora|Keeper|špecializ|dvojic|ulti|Archivár|Tepelná/)
  }
  assert.equal(saved.history[1].length,150)
  const full={...ctx,stage:15,wins:15,credits:true,present:'elixir oracle hex aurora volt nexus nox'.split(' '),features:{keeperSwap:true,book:true,mastery:true,pairs:true},seenMechanics:['overtime','finding','attendance','sealPeace','keyLimit'],unlocked:map.map(t=>t.id)}
  saved={}
  for(let i=1;i<=150;i++)saved=loading(tips,bank,{...full,screen:i},saved,()=>0)
  assert.equal(saved.history[0].length,150)
}
 const input={heroes,cards,abilities,limits,mastery,powers}
 const rows=recipesFrom(recipesSource)
 assert.deepEqual(['base','reward','secret'].map(k=>rows.filter(r=>r.kind===k).length),[45,30,10])
 const project=encyclopedia(input)
 for(const tier of ['I','II']){
  const owned=Object.fromEntries(cards.map(c=>[c.id,{tier}]))
  for(const first of cast.slice(3))for(const difficulty of contracts)for(let stage=1;stage<=15;stage++){
   const present=roster(first,stage-1)
   const result=project({stage,wins:stage-1,present,owned,difficulty})
   assert.equal(result.cards.length,present.length*4)
   for(const p of result.people){
    assert.equal(p.maxHp,maxHP[p.id])
    assert.equal(p.ultimate.charge,limits.charge)
    assert.equal(p.ultimate.cost,limits.cost)
    assert.equal(p.passive.text,abilities[p.id].trigger)
    assert.equal(p.ultimate.text,abilities[p.id].effect)
   }
   for(const v of result.cards){
    const c=byId.get(v.id),r=c.tiers[tier]
    assert.equal(v.cost,c.cost)
    assert.equal(v.name,c.name)
    assert.equal(v.target,c.target)
    assert.ok(present.includes(v.hero))
    assert.equal(v.branches.length,0)
    if(v.id==='chrono-posun'){
     assert.ok(v.effect.includes('získaš '+r.value+' energie'))
     assert.ok(v.effect.endsWith('je '+r.params.debt+'.'))
    }else assert.equal(v.effect,r.text)
   }
  }
 }
 for(const change of [{cost:-1},{id:'missing'},{tiers:{I:{text:'A',value:NaN}}}])
  assert.throws(()=>encyclopedia({...input,cards:[{...cards[0],...change},...cards.slice(1)]}))
 assert.throws(()=>recipesFrom({...recipesSource,base:recipesSource.base.replace('Požičaný čas → Úder štítom','X → Úder štítom')}))
 const secrets=rows.filter(x=>x.kind==='secret')
 for(const row of secrets){
  const t={source:'commit',battle:'b',number:5,plays:row.cards.map((id,i)=>({id,hero:row.heroes[i],battle:'b',turn:5,confirmed:true})),
    results:[{id:row.id,triggered:true,refunded:false,actual:'Účinok potvrdený'}]}
  for(const plays of [[...t.plays].reverse(),t.plays.map((p,i)=>i?p:{...p,turn:4}),t.plays.map(p=>({...p,confirmed:false}))])
    assert.throws(()=>discover(rows,{}, {...t,plays}))
  assert.throws(()=>discover(rows,{}, {...t,source:'forecast'}))
  assert.throws(()=>discover(rows,{}, {...t,results:[{...t.results[0],refunded:true}]}))
  const known=discover(rows,{},t)
  assert.deepEqual(discover(rows,known,t),known)
  assert.deepEqual(knownRecipes(rows,known,{inCombat:true}),[])
  assert.equal(knownRecipes(rows,known).length,1)
  assert.equal(knownRecipes(rows,known)[0].actual,t.results[0].actual)
  for(const line of [...topics.values()].flatMap(x=>[x.title,x.short,x.long]).concat(loadingBank(tips,game,work).flat().map(x=>x.text)))
    assert.ok(!line.includes(row.name)&&!line.includes(row.order.join(' → ')))
 }
 const projection=JSON.stringify({cards:cards.map(c=>[c.id,c.cost,c.target,c.tiers.I,c.tiers.II]),
  heroes:heroes.map(h=>[h.id,h.maxHp]),abilities,limits,branches:specializationRows(cards,mastery),
  rows:rows.map(r=>[r.id,r.name,r.cards,r.rule]),originalTips:tips.catalog(game,work)})
 const digest=createHash('sha256').update(projection).digest('hex')
 assert.equal(digest,'e27b9e816b0f94452ed89a297f274eb7478689cb8cfcaec7847b671dacbcedd7','Changed inputs require editorial review: '+digest)
 console.log('OK · B1–B3, 630 zostáv, 80 vetiev, 85 kombinácií, 300 tipov'+(profileRecipes?', MP24':''))
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8')
 const table=name=>read('simulations/b8-campaign/'+name+'.md')
 const {cards,byId}=await import('../../simulations/b2-cards.mjs')
 const {heroes}=await import('../../simulations/b1-heroes.mjs')
 const {limits,abilities}=await import('../../simulations/b3-abilities.mjs')
 const tips=await import('../../loading/tips.mjs')
 const external=process.argv.slice(2)
 if(external.length!==0&&external.length!==2)throw Error('Use two optional ES module paths')
 const extra=external.length?{
   profileRecipes:(await import(pathToFileURL(external[0]))).recipes.map(({id,name,cards})=>({id,name,cards})),
   powers:(await import(pathToFileURL(external[1]))).powers
 }:{}
 sourceChecks({cards,byId,heroes,limits,abilities,tips,...extra,game:read('loading/herne.md'),work:read('loading/pracovne.md'),
  mastery:table('SPECIALIZACIE'),recipesSource:{cards,base:table('KOMBA'),reward:table('ODMENOVE_KOMBA'),secret:table('TAJNE')}})
}
