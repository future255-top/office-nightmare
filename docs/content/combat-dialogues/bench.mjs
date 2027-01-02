// Node-only observer for ff5d6e79 and d8b87ad0. Each contract gets a separate process.
// No edits to the source repository. Refuse ambiguous anchors.
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {modelBoss} from './adapter.mjs'
const sum=a=>a.reduce((x,y)=>x+y,0)
const targets=f=>f.flatMap((v,i)=>v>0?[i]:[])
export async function bench(root,contract='day',experiment={}){
 assert.ok(['home','day','extra2'].includes(contract))
 const base=pathToFileURL(resolve(root,'docs/simulations/b8-campaign')+'/').href
 let rows=[],fixtures=[],row,now,offer,initial,expected,final,context
 const bd={
  begin(args){
   const [,model,team,,rng,style]=args
   row={boss:modelBoss(model),model,team:[...team],rng,style,actions:[],changes:0}
   if(experiment.capture)fixtures.push(structuredClone(Array.from(args)))
   now=offer=initial=expected=null;final=0
   context=experiment.begin?.(model,rng)??{}
  },
  pick(pool,chance,base,last,r){
   const options=pool.filter(x=>x&&x!==last)
   if(options.length)offer=last===base?'forced':chance===1?'fixed':'roll'
   return experiment.rate?.(context,options,chance,base,last,r)??chance
  },
  window(s,p,actor,prior,legal,test,repeat,cards){
   if(now?.turn===s.heroes.turn)return
   const h=s.heroes
   const current=actor.current
   const name=current.id||current.base
   const choices=legal.map(([k])=>cards.find(c=>c.key===k)?.effect??(k.startsWith('!')?'ulti':k))
   now={turn:h.turn,phase:p.phase??1,id:name,base:current.base,option:offer??'cycle',
     redirected:s.redirect!=null,afterBlock:!!row.actions.at(-1)?.full,test:test??null,again:repeat!=null,
     boss:h.boss,hp:h.team.map(t=>t.hp),max:h.team.map(t=>t.max),
     noMove:!p.pending&&!legal.length,noGuard:!p.pending&&!choices.some(k=>/shield|heal|redirect|regen|weaken|counter|cover|ulti|serum|split|loan|scry|redraw|overflow/i.test(k)),
     locked:!!p.pending}
   if(!initial)initial=JSON.stringify([h.team.map(t=>[t.id,t.hp]),h.hand,h.pile,s.rng,h.energy,h.boss])
   offer=null
   row.actions.push(now)
   if(experiment.fair)now.announcement=p.pending?null:[...(p.target??[])]
   experiment.window?.(context,now)
  },
  pre(plan,miss,test,again){
   expected=plan.forces
   if(experiment.fair)now.finalTarget=[...(plan.target??[])]
   if(test!=null&&row.model===15)Object.assign(now,{miss:!!miss,test})
  },
  post(h,z,n,count){
   const strike=z?.strike
   if(!strike)return
   const f=strike.forces
   Object.assign(now,{f,targets:targets(f),full:z.fullBlocks>0,blocked:sum(z.blocked),loss:sum(z.loss),out:n.heroes.team.map(t=>t.hp),
    mismatch:JSON.stringify(expected)!==JSON.stringify(f),combos:count.pairs+count.triples})
   if(experiment.fair){
    now.aimMismatch=JSON.stringify(now.finalTarget)!==JSON.stringify(strike.target??[])
    now.covered=!!h.team.some(t=>t.shield>0)
   }
   experiment.settle?.(context,now)
  },
  protocol(h,r,f){
   const z=r.result
   if(!z.strike)return
   const forces=z.strike.forces
   row.actions.push({turn:++final,phase:3,id:f.left===1&&!f.broken&&!f.pause?'Posledný protokol':'príprava',
    option:'fixed',f:forces,targets:targets(forces),blocked:sum(z.blocked),loss:sum(z.loss),boss:h.boss,
    hp:h.team.map(t=>t.hp),max:h.team.map(t=>t.max),out:r.heroes.team.map(t=>t.hp)})
  },
  end(s,stats,c){
   row.outcome=s.outcome;row.turns=stats.turns;row.redirect=stats.redirect
   row.opening=initial;row.changes=context.changes??0
   row.pairs=c.pairs;row.triples=c.triples;row.ult=c.ult
   rows.push(row)
  },
  decide:(normal,...args)=>experiment.decide?.(normal,...args)??normal(...args)
 }
 globalThis.__bossLab=bd
 registerHooks({load(url,ctx,next){
  const out=next(url,ctx)
  if(!url.startsWith(base))return out
  const file=url.slice(base.length)
  let src='const lab=globalThis.__bossLab\n'+out.source.toString()
  function sub(a,b){assert.equal(src.split(a).length,2,a);src=src.replace(a,()=>b)}
  if(file==='b10-difficulty.mjs'){
   sub("await import('./b10-run.mjs')","export const engine=await import('./campaign15.mjs')")
  }else if(file==='personality.mjs'){
   // Preserve the exact eligibility filter.
   // B10 multiplies chance at this anchor. Sample the resulting branch before its actual draw.
   sub('   if(eligible.length&&','   chance=lab.pick(eligible,chance,base,last,r)\n   if(eligible.length&&')
  }else if(file==='campaign15.mjs'){
   sub(' let [m,s]=start(', ' lab.begin(arguments)\n let [m,s]=start(')
   sub('  const move=decision(m,s,style,','  lab.window(s,m.intent(s),actor,prior,legal,test,repeat,cards)\n  const move=lab.decide(decision,m,s,style,')
   sub('  const step=skill.play(s,move)',"  if(k==='end')lab.pre(m.intent(s),actor.current.miss,test,repeat!==null)\n  const step=skill.play(s,move)")
   sub("  s=step.state","  if(k==='end')lab.post(h,step.result,step.state,skill.count)\n  s=step.state")
   sub(' const c=skill.count',' lab.end(s,stats,skill.count)\n const c=skill.count')
   if(experiment.extended)sub('s.heroes.turn>120||action>=1024','s.heroes.turn>600||action>=5120')
  }else if(file==='architect-last.mjs'){
   sub('  if(trace){settle(h,r.heroes,r.result,trace);','  lab.protocol(h,r,f)\n  if(trace){settle(h,r.heroes,r.result,trace);')
  }else return out
  return {...out,source:src}
 }})
 const argv=[...process.argv]
 process.argv.splice(2,Infinity,contract,'steady','40000')
 const {engine}=await import(base+'b10-difficulty.mjs')
 process.argv.splice(0,Infinity,...argv)
 const {FIRST_RESCUES}=await import(base+'../b1-routes.mjs')
 return {
  run(index,j){
   rows=[];fixtures=[]
   const i=index%12,rotate=index%24>=12,policy=rotate?'rotate':'steady'
   const seed=(index<24?40000:60000)+(i<6?i+1:9995+i),rescue=FIRST_RESCUES[j]
   const x=engine.campaign(seed,rescue,rotate,['none','hydra','keeper'][(i+j)%3],.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
    rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy,powers:true,shield:12,sweep:false}})
   assert.equal(x.rows.length,rows.length)
   rows.forEach((r,k)=>{
    const source=x.rows[k]
    assert.equal(r.model,source.boss)
    r.attempt=source.attempt+1
    r.stage=source.stage
    assert.equal(r.outcome==='win',source.win)
   })
   return {id:[seed,rescue,policy].join('/'),index,j,rows,fixtures}
  },
  replay(args){rows=[];fixtures=[];engine.duel(...structuredClone(args));return rows[0]}
 }
}
