// Display times are attached only to the transient action. No playback path
// writes to the real hand, deck, campaign or turn random generator.
import {groupFor,shiftAt} from './space.mjs'
import {motif,recipe} from './motifs.mjs'
export {formation} from './space.mjs'
const diff=(a,b)=>a.map((v,i)=>v-b[i])
export function cue(f,ctx){
 const {a}=ctx,{before:b,after:x}=f
 const hero=a.slots[f.owner]??-1
 const group=groupFor(ctx)
 const style=recipe(f,ctx.animations?.[f.id])
 Object.assign(f,group,style,{hero})
 // Freeze only the display configuration at cast time, never the saved run.
 if(group.field)f.field=structuredClone(group.field)
 const name=style.motif
 const {at=f.at,duration=f.duration}=motif(f)
 if(style.family==='time'){
  // Keep the paid action and any later secondary impacts intact. A new
  // ability reusing this motif inherits its minimum charge and release.
  if(f.at!==at){
   const delta=at-f.at
   for(const hit of f.hits)hit.at+=delta
   if(f.echo!=null)f.echo+=delta
   f.at=at
  }
  f.duration=Math.max(f.duration,duration,(f.hits.at(-1)?.at??0)+.59)
  f.wide=true
  ;[f.shift,f.shiftY]=shiftAt(f,f.owner)
  return f
 }
 const events=f.events=[]
 if(style.family==='response')return response(f,ctx)
 const delta=diff(x.life,b.life),guard=diff(x.sh,b.sh)
 // A second serum still travels to the hero it healed, even after another
 // card has spent the once-per-turn passive on a different teammate.
 const patient=name==='serum'?delta.findIndex(n=>n>0):b.mended<0?x.mended:-1
 const paid={...x,life:b.life,sh:b.sh,fire:b.fire,burn:b.burn,weak:b.weak,echo:b.echo,
  boss:b.boss,ward:b.ward,guard:b.guard,reflect:b.reflect,recover:b.recover,mended:b.mended}
 const burn=x.fire.slice(b.fire.length)
 const plan=a.intent(x)
 const finish=({eruption:2.842,embers:.64,cover:.682}[name]??at)
 Object.assign(f,{at,hit:at,finish,duration,amount:Math.max(...guard),gain:guard,delta,guard,patient,plan,
  burn,extra:guard,burning:b.burn>0,power:b.boss-x.boss,last:99,back:100})
 for(const hit of f.hits)hit.at=at
 events.push([0,paid])
 if(name==='transfer'||name==='garden'){
  f.shieldAt=at+(name==='transfer'?.224:.213)
  events.push([at,{...x,sh:b.sh}],[f.shieldAt,x])
 }else if(name==='serum'&&patient>=0){
  f.mendAt=.683
  events.push([at,{...paid,boss:x.boss,ward:x.ward}],[f.mendAt,x])
 }else if(name==='eruption'||name==='embers'||name==='cover'){
  if(name==='eruption')events.push([at,{...paid,boss:x.boss,ward:x.ward}])
  const one=b.fire.concat(burn.slice(0,1))
  events.push([name==='eruption'?2.676:at,{...x,sh:b.sh,fire:one,burn:one.length}],[finish,x])
 }else events.push([at,x])
 return f
}
function response(f,ctx){
 // Resolve an isolated forecast for attribution of damage. The turn itself is
 // already committed in f.after, including the freshly dealt hand and passives.
 const {before:b,after:x,events}=f
 const resolved=structuredClone(b),strike=ctx.a.resolve(resolved)
 const tick=strike.tick?.49:0,impact=tick+.72
 const back=impact+(strike.reflected?.566:strike.echo?.485:0)
 const turn=back+.429,release=turn+.322
 const survived=x.turn!==b.turn
 const recovered=survived&&x.gains.some(Boolean),memory=survived&&x.remembered
 const stop=b.sh.map((n,i)=>Math.min(n,strike.forces?.[i]||0))
 const loss=diff(b.life,resolved.life)
 // The new hand has cleared the previous shields. Read the actual passive
 // recipient and fire trigger from the rules without guessing the roster.
 const rememberSlot=memory?x.sh.findIndex(n=>n>0):-1
 const core=!!(tick&&!b.ignited&&resolved.ignited)
 const lit={...b,boss:b.boss-strike.tick,fire:resolved.fire,burn:resolved.burn}
 // resolve() updates HP before end() removes a fallen owner's cards. The
 // HUD can render both impact and retaliation before the next deal. Keep
 // the original slots of survivors in place, including exchanged cards.
 if(resolved.life.some((hp,i)=>!hp&&b.life[i])){
  const keep=key=>resolved.life[ctx.a.owner(key)]>0
  for(const zone of ['hand','pile','discard'])resolved[zone]=resolved[zone].filter(keep)
 }
 const struck={...lit,life:resolved.life,sh:diff(b.sh,stop),ward:strike.fortify?resolved.ward:b.ward,
  hand:resolved.hand,pile:resolved.pile,discard:resolved.discard}
 const hits=[]
 if(tick){
  events.push([tick,lit])
  hits.push({at:tick,kind:'fire',lost:strike.tick,block:0,hp:lit.boss,ward:b.ward})
 }
 const lethal=!lit.boss
 if(lethal)events.push([tick,x])
 else{
  // resolve() leaves the original shields in place until the next deal.
  // Its display-only copy must retain the post-impact balance, even when
  // the hit and the end of the response have the same timestamp.
  resolved.sh=struck.sh
  // A terminal response never deals another hand. Clear its next-turn
  // notice at the final hit, just as advance() did on the committed state.
  if(!survived)resolved.loan=x.loan
  events.push([impact,struck],[back,resolved])
  if(strike.echo||strike.reflected)hits.push({at:back,kind:'direct',hp:resolved.boss,ward:resolved.ward,
   lost:lit.boss-resolved.boss,block:b.ward-resolved.ward})
  if(survived){
   const start={...x,sh:x.sh.slice(),life:resolved.life,gains:[0,0,0]}
   if(rememberSlot>=0)start.sh[rememberSlot]--
   events.push([turn,start],[release,x])
  }
 }
 Object.assign(f,{strike,hits,at:impact,impact,last:impact,back,turn,memory:turn,stop,loss,lethal,block:stop,
  tick:tick||undefined,core,rememberSlot,patient:b.mended,
  counter:strike.echo?back:undefined,gains:survived?x.gains:[0,0,0],release,remember:memory,
  duration:lethal?tick+.78:memory||recovered?release+.831:Math.max(back+.795,turn+.21)})
 return f
}
