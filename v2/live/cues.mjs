// Display times are attached only to the transient action. No playback path
// writes to the real hand, deck, campaign or turn random generator.
import {visualFormation} from '../src/game/visual-formation.js'
const heroes=['aegis','chronos','ember','elixir']
export function formation(slots){
 const order=visualFormation(slots.map((h,i)=>({id:heroes[h],i}))).map(h=>h.i)
 return {slots,order,pos:slots.map((_,i)=>order.indexOf(i)),caster:slots.indexOf(3)}
}
const spells={
 v:[.42,1.08],d:[.56,1.33],g:[.56,1.48],A:[.515,1.43],'!0':[2.48,3.54],
 w:[.38,1.25],h:[.48,1.46],p:[.31,1.37],C:[.457,1.52],'!2':[2.48,3.73],
 l:[.46,1.446],t:[.52,1.539],x:[.38,1.39],E:[.4,1.282],'!3':[2.48,3.956]
}
const diff=(a,b)=>a.map((v,i)=>v-b[i])
export function cue(f,ctx){
 const {a}=ctx,{id,before:b,after:x}=f
 const hero=a.slots[f.owner]??-1
 const group=ctx.group??=formation(a.slots)
 Object.assign(f,group,{hero})
 if(hero===1){
  f.wide=true;f.shift=group.pos[1]===0?-383:0
  return f
 }
 const events=[]
 f.events=events
 if(id==='end')return response(f,ctx)
 const [at,duration]=spells[id]
 const delta=diff(x.life,b.life),guard=diff(x.sh,b.sh)
 // A second serum still travels to the hero it healed, even after another
 // card has spent the once-per-turn passive on a different teammate.
 const patient=id==='x'?delta.findIndex(n=>n>0):b.mended<0?x.mended:-1
 const paid={...x,life:b.life,sh:b.sh,fire:b.fire,burn:b.burn,weak:b.weak,echo:b.echo,
  boss:b.boss,ward:b.ward,guard:b.guard,reflect:b.reflect,recover:b.recover,mended:b.mended}
 const burn=x.fire.slice(b.fire.length)
 const plan=a.intent(x)
 const finish=({'!2':2.842,h:.64,C:.682}[id]??at)
 Object.assign(f,{at,hit:at,finish,duration,amount:Math.max(...guard),gain:guard,delta,guard,patient,plan,
  burn,extra:guard,burning:b.burn>0,power:b.boss-x.boss,last:99,back:100})
 for(const hit of f.hits)hit.at=at
 events.push([0,paid])
 if(id==='l'||id==='!3'){
  f.shieldAt=at+(id==='l'?.224:.213)
  events.push([at,{...x,sh:b.sh}],[f.shieldAt,x])
 }else if(id==='x'&&patient>=0){
  f.mendAt=.683
  events.push([at,{...paid,boss:x.boss,ward:x.ward}],[f.mendAt,x])
 }else if(id==='!2'||id==='h'||id==='C'){
  if(id==='!2')events.push([at,{...paid,boss:x.boss,ward:x.ward}])
  const one=b.fire.concat(burn.slice(0,1))
  events.push([id==='!2'?2.676:at,{...x,sh:b.sh,fire:one,burn:one.length}],[finish,x])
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
  events.push([impact,struck],[back,resolved])
  if(strike.echo||strike.reflected)hits.push({at:back,kind:'direct',hp:resolved.boss,ward:resolved.ward,
   lost:lit.boss-resolved.boss,block:b.ward-resolved.ward})
  if(survived){
   const start={...x,sh:x.sh.slice(),life:resolved.life,gains:[0,0,0]}
   if(memory)start.sh[f.slots.indexOf(0)]--
   events.push([turn,start],[release,x])
  }
 }
 Object.assign(f,{strike,hits,at:impact,impact,last:impact,back,turn,memory:turn,stop,loss,lethal,block:stop,
  tick:tick||undefined,core:!!(tick&&!b.ignited&&b.life[f.slots.indexOf(2)]),patient:b.mended,
  counter:strike.echo?back:undefined,gains:survived?x.gains:[0,0,0],release,remember:memory,
  duration:lethal?tick+.78:memory||recovered?release+.831:Math.max(back+.795,turn+.21)})
 return f
}
