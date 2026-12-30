// A3.9. Only post-rescue trials against the Keeper. Preserve the rules' ordering
// for targeting and regeneration even when the visual formation is different.
import {action,cards,byKey,heroes} from '../../v2/live/combat.mjs'
import {game,light} from './k212c-spells.mjs'
import {keeperSeed} from './k16-match.mjs'
import {visualFormation} from '../../v2/src/game/visual-formation.js'
import {sample} from '../../v2/lab/a2/tracks.js'
import {add,spin} from '../../v2/lab/a01/pose.js'
import {S,W} from './a37-jewels.mjs'

const settings={echoCap:5,serumShift:1,bashBonus:3,aimCover:true,
 emberReaction(a,s,caster,target){
  if(a.intent(s).target.length<2)return false
  s.sh[target]+=4;return true
 }}
export const clock=[1.6,4.2,7.9,9.3,1.08,3.8,5.6,7.2,4.7,1.55,9.3]
export const times={l:[.46,1.446],t:[.52,1.539],x:[.38,1.39],E:[.4,1.282],ult:[2.48,3.956]}
export const feet=[433,816,1232]
export const nameAt=(a,i)=>heroes[a.slots[i]].name
export const plan=(team,level,prize,demo)=>game(team,level,prize,demo,light,settings)
export function prepare(team,level,prize,seed,prior,key,aim=0,demo=false,advance=false,entry=null){
 cards()
 const ctx=plan(team,level,prize,demo)
 const slots=ctx.a.slots.slice(),caster=slots.indexOf(3)
 const order=visualFormation(slots.map((n,i)=>({id:heroes[n].name.toLowerCase(),i}))).map(h=>h.i)
 const pos=slots.map((_,i)=>order.indexOf(i))
 let s=entry?{...ctx.a.begin(1,keeperSeed(seed),entry),loan:0}:ctx.begin(seed)
 for(const k of prior)s=action(ctx,s,k).after
 if(key==='ult')key='!'+caster
 const raw=action(ctx,s,key,aim)
 if(!raw||raw.owner!==caster)throw Error('Missing Elixir slot '+seed+' '+key)
 const {before,after}=raw,id=key.startsWith('!')?'ult':raw.id
 const [hit,duration]=times[id]
 const title=id==='ult'?heroes[3].title:byKey.get(id).name
 const rank=demo?2:raw.rank
 const paid={...after,life:before.life.slice(),sh:before.sh.slice(),boss:before.boss,ward:before.ward,
  recover:before.recover.slice(),mended:before.mended}
 const delta=after.life.map((hp,i)=>hp-before.life[i]),guard=after.sh.map((n,i)=>n-before.sh[i])
 const power=before.boss-after.boss,absorb=before.ward-after.ward
 const patient=before.mended<0?after.mended:-1
 const a={ctx,slots,caster,order,pos,team,level,prize,seed,prior,key,aim,demo,before,after,paid,id,
  hit,duration,title,rank,delta,guard,power,absorb,patient,burning:before.burn>0}
 const events=[[-Infinity,before],[0,paid]]
 // The card resolves once. The additional visual states just separate
 // the HP readout from a shield or the open half of the two-part serum.
 if(id==='l'||id==='ult'){
  a.shieldAt=hit+(id==='l'?.224:.213)
  events.push([hit,{...after,sh:before.sh.slice()}],[a.shieldAt,after])
 }else if(id==='x'&&patient>=0){
  a.mendAt=.683
  events.push([hit,{...paid,boss:after.boss,ward:after.ward}],[a.mendAt,after])
 }else events.push([hit,after])
 if(advance){
  // Separate the end-of-turn strike from the later recovery at the start
  // of the next turn. No second cast or direct heal is injected.
  const strike=ctx.a.resolve(structuredClone(after))
  const next=action(ctx,after,'end').after
  const stop=strike.forces.map((n,i)=>Math.min(n,after.sh[i]))
  const loss=strike.forces.map((n,i)=>Math.min(after.life[i],n-stop[i]))
  const struck={...after,sh:after.sh.map((n,i)=>n-stop[i]),life:after.life.map((n,i)=>n-loss[i])}
  const start={...next,life:struck.life.slice()}
  const impact=id==='t'?1.968:1.817
  const turn=impact+.576,release=turn+.468
  Object.assign(a,{strike,stop,loss,struck,start,next,impact,turn,release,duration:release+1.025})
  events.push([impact,struck],[turn,start],[release,next])
 }
 a.events=events
 return a
}
export function examples(){
 return [
  prepare(3,'normal','',1,[],'l',1,false,false,[40,29,34]),
  prepare(3,'normal','+l',1,[],'l',2),
  prepare(3,'normal','',1,['end','end','end'],'t',1,false,true),
  prepare(2,'normal','+t',2,['end','end','end'],'t',2),
  prepare(3,'low','',1,[],'x'),
  prepare(1,'low','+x',2,[],'x'),
  prepare(2,'normal','',3,['h'],'x'),
  prepare(1,'normal','+x',2,['h'],'x'),
  prepare(3,'normal','*t',1,[],'t',0,false,true),
  prepare(2,'low','*t',1,[],'t',2,true,true),
  prepare(3,'normal','',6,['g','a','d','end','u','end'],'ult')
 ]
}
export const state=(a,t)=>a.events.findLast(e=>e[0]<=t)[1]
// Native coordinates in elixir-idle.webp, in the same R2.1 camera as A2.
export const body={hip:[239,279],neck:[205,149],shoulder:[176,181],elbow:[131,258],palm:[53,235],strap:[291,297]}
export const scale=.414
const lift=([x,y])=>[1232+(x-239)*scale,574+(y-604)*scale]
export const project=lift
const carry=(v,from,to,angle)=>spin(add(to,[v[0]-from[0],v[1]-from[1]]),to,angle)
export const source=p=>add(lift(p.elixir.palm),[-6,-21.5+1.5*Math.sin(3.14*p.t)])
export const boss=p=>add(p.hydra.crest,[0,-38])
export const place=(a,i)=>feet[a.pos[i]]
export const offset=(a,i)=>place(a,i)-[433,816,1232,1232][a.slots[i]]
export function target(a,p,i){
 const id=a.slots[i]
 const [x,y]=id===3?lift(p.elixir.head):[p.aegis.head,p.chronos.head,p.ember.head][id]
 return [x+offset(a,i)+[24,3,-23][a.pos[i]],y-85]
}
export function pose(a,t,time,red=false){
 const p=sample(red?1.6:time),u=red?0:t
 const wave=Math.sin(p.t*2.094+.472),breathe=Math.sin(p.t*1.571+.788)
 const w=(s,z,h,e)=>W(u,s,z,h,e)
 let v=[0,0,0,0,0,0]
 if(!red&&t>0&&t<a.duration){
  if(a.id==='l'){
   const pull=w(0,.098,.118,.24),tip=w(.078,.27,.39,.799),fall=w(.373,.534,.566,.828)
   v=[.064*pull-.091*tip+.041*fall,-1.65*tip+1.06*fall,
    .516*tip-.116*pull-.151*fall,.49*tip-.142*pull-.339*fall,-.095*tip+.077*fall,.146*tip]
  }else if(a.id==='t'){
   const scoop=w(0,.128,.15,.307),up=w(.129,.398,.477,.907),roll=w(.36,.516,.522,.898)
   v=[-.079*scoop+.081*up-.102*roll,3*scoop-1.6*up+1.47*roll,
    .066*scoop+.528*up+.307*roll,-.233*scoop+.767*up-.276*roll,-.103*up+.116*roll,.168*up-.065*roll]
  }else if(a.id==='x'){
   const prep=w(0,.09,.11,.223),cast=w(.063,.233,.251,.517),snap=w(.213,.348,.377,.712)
   v=[.088*prep-.135*cast+.115*snap,2*prep+2.6*snap,
    -.181*prep+.887*cast-.293*snap,.206*prep+.238*cast-.113*snap,-.137*cast+.099*snap,.239*cast-.136*snap]
  }else if(a.id==='E'){
   const up=w(0,.17,.221,.416),split=w(.147,.307,.395,.752),wave=w(.292,.416,.463,.733)
   v=[.066*up-.14*split+.061*wave,1.1*up-1.57*split,.255*up+.628*split-.185*wave,
    .63*up-.168*split+.246*wave,-.089*up+.024*wave,.189*split]
  }else{
   const down=w(0,.514,.636,1.152),raise=w(.485,1.438,1.925,2.52)
   const arc=w(1.678,2.326,2.415,2.821),push=w(2.346,2.542,2.569,3.2)
   v=[-.112*down+.113*raise-.176*arc+.142*push,3.43*down-3.68*raise+3.01*push,
    .058*down+.836*raise+.796*arc-.304*push,-.244*down+1.142*raise-.163*arc+.371*push,
    .135*down-.253*raise+.048*arc+.176*push,.137*raise+.179*arc-.227*push]
  }
 }
 const [bend,dip,up,roll,pitch,whip]=v
 const lean=.015*wave-.01*breathe+bend
 const hip=add(body.hip,[wave*1.74+lean*19,(-1.29*breathe+dip)/scale])
 const trunk=q=>carry(q,body.hip,hip,lean)
 const shoulder=trunk(body.shoulder),head=trunk(body.neck)
 const arm=.033*wave-.024*breathe+up+lean*.3,fore=.037*wave+.061*breathe+roll
 const elbow=carry(body.elbow,body.shoulder,shoulder,arm),palm=carry(body.palm,body.elbow,elbow,fore)
 p.elixir={hip,head,shoulder,elbow,palm,lean,arm,fore,strap:trunk(body.strap),
   tilt:.034*wave+pitch+lean*.58,hair:.041*Math.sin(p.t*2.094-1)+whip*.71,bag:-.024*wave-.215*bend}
 return p
}
