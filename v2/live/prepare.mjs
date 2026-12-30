import {action,context,over} from './combat.mjs'
import {motif} from './motifs.mjs'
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
 const label=key=>motif({id:key.startsWith('!')?key:ctx.a.active(key)})
 const keys=s.hand.slice().sort((x,y)=>Number(label(y).family==='time')-Number(label(x).family==='time'))
 if(first)keys.unshift(first)
 for(const key of keys){
  const style=label(key),kind=actors||style.family==='time'?style.name:'burst'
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
   if(fx.motif==='loan')streams(g,fx,t)
   numerals(g,fx,t)
   g.restore()
  }
 }
 return seen.size
}
