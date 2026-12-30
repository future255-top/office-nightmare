import {action,context,over} from './combat.mjs'
import {impact,launch,magic} from './effects.mjs'
import {numerals} from '../../docs/simulations/a33-scene.mjs'
import {streams} from '../../docs/simulations/a32-spell.mjs'

// Warm the effects actually present in the opening hand. Only the tiny
// scratch surface sees them. No cast is sent to the controller or saved.
export function warmHand(make,face,run,now=()=>performance.now(),actors=null,first=null){
 if(run.reward||over(run.s))return 0
 const start=now(),s=structuredClone(run.s),ctx=context(run)
 const scratch=make(224,126),g=scratch.getContext('2d')
 g.scale(224/1672,126/941)
 const seen=new Set(),aim=ctx.a.indices(s)[0]
 const keys=s.hand.slice().sort((x,y)=>Number(ctx.a.owner(y)===1)-Number(ctx.a.owner(x)===1))
 if(first)keys.unshift(first)
 for(const key of keys){
  const kind=key.startsWith('!')?key:(actors||ctx.a.owner(key)===1)?ctx.a.active(key):'burst'
  if(seen.has(kind))continue
  if(seen.size&&now()-start>=24)break
  const fx=action(ctx,s,key,aim)
  if(!fx)continue
  seen.add(kind)
  for(const t of [fx.at*.74,fx.at+.08]){
   g.save()
   if(actors){actors(g,s,fx,t,1.6+t,false,null,true,ctx);g.restore();continue}
   const p=launch(fx,t,1.6+t)
   impact(g,p,fx,t)
   magic(g,p,fx,t,face)
   if(fx.id==='r')streams(g,fx,t)
   numerals(g,fx,t)
   g.restore()
  }
 }
 return seen.size
}
