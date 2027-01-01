// Test-only Node 24 hooks. BD18 and ff5d6e7. Patches live only for this process.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export function instrument(root,observer,extended=false){
 const base=pathToFileURL(resolve(root,'docs/simulations/b8-campaign')+'/').href
 globalThis.__dialogueProbe=observer
 const seen=new Set()
 registerHooks({load(url,ctx,next){
  const out=next(url,ctx)
  if(![base+'campaign15.mjs',base+'architect-last.mjs'].includes(url))return out
  seen.add(url)
  let src='const bd=globalThis.__dialogueProbe\n'+out.source.toString()
  function inject(anchor,change,mode='after'){
   assert.equal(src.split(anchor).length,2,anchor)
   src=src.replace(anchor,()=>mode==='replace'?change:mode==='before'?change+'\n'+anchor:anchor+'\n'+change)
  }
  if(url.endsWith('campaign15.mjs')){
   if(observer.enrich)inject('  const step=skill.play(s,move)','  bd.before(s)','before')
   if(extended)inject('s.heroes.turn>120||action>=1024','s.heroes.turn>600||action>=5120','replace')
   inject('const r=duel(entry,boss,team,gear.slots,rng,style,loadout,accuracy,previous,focus,mode,probe?.trial?', 'bd.open(seed,rescue,rotate,stage,boss,attempt,team,rng)','before')
   inject('const h=s.heroes,plan=m.intent(s)','  bd.start(s,plan.phase)')
   inject('if(k===\'end\'&&final&&test!=null){','   bd.forecast([guard,!h.energy,plays>=3][test],repeat!==null)')
   inject("if(!h.boss){s.outcome='win';break}","if(!h.boss){s.outcome='win';bd.commit(s,{move,stats,count:skill.count});break}",'replace')
   inject('  const step=skill.play(s,move)','  const bdActor=k.startsWith("!")?h.team[Number(k.slice(1))]?.id:cards.find(c=>c.key===k)?.heroId','before')
   inject("   if(final&&door&&s.heroes.boss<=48&&s.outcome==='active'){","   bd.commit(s,{move,stats,count:skill.count,result:step.result})",'before')
   inject("  s=step.state","  if(k!=='end')bd.commit(s,{move,stats,count:skill.count,actor:bdActor,result:step.result})")
   inject(' const c=skill.count',' bd.end(s,p,stats,trace)','before')
   inject('   p.book=victory(p.book,stage,team,changes)','   bd.digest(p.book)')
  }else{
   if(observer.enrich){
    inject('    if(move)match(h,f,move[0],true)','    bd.finalActor(ult?.id??byKey.get(move[0])?.heroId,!!ult)','before')
    inject('    if(f.trace&&ordinary&&f.real.includes(a))pair(h,f.deck,[a,k],f.trace)','    if(ordinary&&f.real.includes(a))bd.pair(id)')
   }
   inject('  passive(s,f,turn)','  bd.finalStart(s,f,turn)')
   inject('   if(!h.boss)return result(\'win\')','   bd.finalMove(s,f,id)','before')
   inject('if(i>=0){r.after.life[i]=1;','bd.saved(i);','after')
   inject('  if(trace){settle(h,r.heroes,r.result,trace);','  bd.finalStrike(s,f,r)','before')
  }
  return {...out,source:src}
 }})
 return async()=>{
  const {campaign}=await import(base+'campaign15.mjs')
  const {FIRST_RESCUES}=await import(base+'../b1-routes.mjs')
  assert.equal(seen.size,2)
  return {campaign,FIRST_RESCUES}
 }
}

import {createHash} from 'node:crypto'
import {confirmedFrame,modelBoss} from './adapter.mjs'
function snapshot(h){
 return {team:h.team.map(({id,hp,max,shield})=>({id,hp,max,shield})),boss:h.boss,maxBoss:h.maxBoss,ward:h.ward}
}
import {receipt} from './events.mjs'
export function recorder(onFrame,enrich=false){
 let before={},actorInfo={},pairs=[]
 let config,previousPhase,previous,steps,turn,phase,seq,power,used,rescues,broken,forecast,final,saveSlot,interrupted,firstPhase
 let hash,actions=0
 const digest=value=>hash.update(JSON.stringify(value,(_,v)=>v instanceof Set?[...v]:v)+'\n')
 function flush(outcome='active'){
  if(!steps.length)return
  const p={battleId:config.battleId,source:'commit',seq:++seq,turn,phase,previousPhase,model:config.model,steps,outcome}
  const f=onFrame?confirmedFrame(config,p):true
  if(!f)throw Error(JSON.stringify(p).slice(0,800))
  onFrame?.(config,f,p)
  previousPhase=phase
  steps=[]
 }
 function push(s,extra){
  const after=snapshot(s.heroes)
  steps.push({...extra,confirmed:true,before:previous,after})
  previous=after
  actions++
 }
 return {
  enrich,
  before(s){
   before={seal:!!s.seal,locks:s.locks?.length,findings:s.opening?.findings,
    copy:s.scan?.left===1&&!s.scan.broken&&!s.replaceCopy&&Object.keys(s.scan.copies).length>0}
  },
  finalActor(actor,ult){actorInfo={actor,action:ult?'ultimate':'card'}},
  pair(id){pairs.push(id)},
  reset(){hash=createHash('sha256');actions=0},
  summary(){return {hash:hash.digest('hex'),actions}},
  digest,
  open(seed,rescue,rotate,stage,model,index,team,rng){
   const campaignId=[seed,rescue,rotate].join('/')
   config={campaignId,model,battleId:[campaignId,stage,index].join('/'),boss:modelBoss(model),
    party:[...team],seed:rng,attempt:index+1,mode:'story'}
   previous=null;steps=[];seq=turn=used=rescues=broken=0
   phase=previousPhase=1;power=forecast=final=saveSlot=null
   digest([seed,rescue,rotate,stage,model,index,team,rng])
  },
  start(s,current){
   if(turn!==s.heroes.turn){flush();turn=s.heroes.turn}
   if(current===2&&config.model!==1)phase=2
   previous??=snapshot(s.heroes)
   digest(s)
  },
  forecast(ok,again){forecast={effect:ok?'mechanic':'denied',mechanic:'prediction',secondMiss:again&&!ok}},
  commit(s,{move,actor,count,result={},stats}){
   digest([move,s,result,count])
   result??={}
   const action=move[0]==='end'?'end':move[0].startsWith('!')?'ultimate':'card'
   const extra={actor,action,recipes:count.used.slice(used),direct:actor!=null&&used===count.used.length,
    forces:result.strike?.forces,blocked:result.blocked,loss:result.loss,...forecast}
   if(enrich){
    Object.assign(extra,receipt(config.model,before,s,result,move[0],stats.power&&!power))
    if(config.model===13&&stats.power&&!power)Object.assign(extra,{mechanic:'lock',effect:'denied'})
   }
   if(stats.power&&!power){power=stats.power;extra.power=power}
   if(count.rescues>rescues){
    const t=s.heroes.team.filter((x,i)=>x.hp===1&&previous.team[i].hp>0&&result.strike?.forces[i]>0)
    if(t.length===1)extra.saved=t[0].id
   }
   if(config.model===11&&action==='end'&&['failed','interrupted','success'].includes(s.event))
    Object.assign(extra,{mechanic:'goal',effect:s.event==='success'?'mechanic':'denied'})
   if(config.model===12&&s.scan?.broken>broken)Object.assign(extra,{mechanic:'copy',effect:'denied'})
   if(config.model===10&&stats.broken>broken)Object.assign(extra,{mechanic:'seal',effect:'denied'})
   if(config.model===8&&result.interrupted===true)Object.assign(extra,{mechanic:'protocol',effect:'denied'})
   broken=s.scan?.broken??stats.broken??0
   forecast=null;used=count.used.length;rescues=count.rescues
   push(s,extra)
  },
  finalStart(s,f,t){
   flush()
   if(t===1){firstPhase=turn;interrupted=0}
   turn=firstPhase+t;phase=3;previous=snapshot(s.heroes)
   digest([s,f,t])
  },
  saved(i){saveSlot=i},
  finalMove(s,f,id){
   digest([s,f,id])
   push(s,{ally:id,interrupted:f.interrupts>interrupted,...(enrich?{...actorInfo,recipes:pairs}:{})})
   pairs=[];actorInfo={}
   interrupted=f.interrupts
   if(!s.heroes.boss)final='win'
  },
  finalStrike(s,f,r){
   digest([s,f,r])
   const z=r.result
   push({heroes:r.heroes},{forces:z.strike?.forces,blocked:z.blocked,loss:z.loss,saved:r.heroes.team[saveSlot]?.id})
   saveSlot=null
   if(!r.heroes.boss)final='win'
   else if(z.outcome!=='active')final=z.outcome
  },
  end(s,p,stats,trace){
   digest([s,p,stats,trace])
   flush(final??s.outcome)
  }
 }
}
