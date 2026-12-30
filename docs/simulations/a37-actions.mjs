// A3.7: private visual review, one rule resolution per cast. No client entry point.
import {action,cards,rules,byKey} from '../../v2/live/combat.mjs'
import {game,light} from './k212c-spells.mjs'
import {sample,aegis as body,anchor} from '../../v2/lab/a2/tracks.js'
import {add,spin,smooth as S} from '../../v2/lab/a01/pose.js'
import {windowAt as W} from './a32-watch.mjs'
import {pose as validate} from './a36-action.mjs'
export const at={v:.42,d:.56,g:.56,A:.515,'!0':2.48}
export const rest={v:.78,d:.961,g:.95,A:1.04,'!0':3.2}
export const memoryLength=1.09
export function prepare(seed,prize,prior,key,aim=0,rewardII=false){
 cards()
 // Only the study of the second reward uses K2.12's isolated reward II profile.
 const ctx=rewardII?game(0,'normal',prize,true,light,{bashBonus:3,echoCap:5,serumShift:1,aimCover:true}):rules(prize)
 let s=ctx.begin(seed)
 for(const k of prior)s=action(ctx,s,k,0).after
 const raw=action(ctx,s,key,aim)
 if(!raw||!(raw.id in at))throw Error('Missing Aegis slot '+seed+' '+key)
 const {id,before,after}=raw
 const gain=after.sh.map((n,i)=>n-before.sh[i])
 const paid={...after,sh:before.sh.slice(),boss:before.boss,ward:before.ward,guard:before.guard,reflect:before.reflect}
 const name=id==='!0'?'Nedobytný archív':byKey.get(id).name
 const amount=id==='d'?before.boss-after.boss+before.ward-after.ward:Math.max(...gain)
 const a={...raw,at:at[id],rank:rewardII?2:raw.rank,seed,key,ctx,paid,prize,name,amount,gain,rewardII}
 if(id==='A'||id==='!0'){
  // The boss action starts only after End turn. The return is never a second cast.
  const strike=ctx.a.resolve(structuredClone(after))
  const next=action(ctx,after,'end').after
  const stop=strike.forces.map((n,i)=>Math.min(n,after.sh[i]))
  const blocked={...after,sh:after.sh.map((n,i)=>n-stop[i]),life:next.life}
  const returned={...blocked,boss:next.boss,ward:next.ward}
  const start={...next,sh:next.sh.slice()}
  if(next.remembered)start.sh[0]-=1
  const last=id==='A'?1.72:4.06
  const back=last+(strike.reflected?.566:0)
  const memory=back+.454
  Object.assign(a,{strike,stop,blocked,returned,start,next,last,back,memory,
   duration:memory+(next.remembered?memoryLength:.18)})
 }else a.duration={v:1.07,d:1.31,g:1.48}[id]
 return a
}
export function examples(){
 const specs=[
  [5,'',[],'v'],[5,'',['v'],'d'],[2,'+d',['v'],'d'],
  [2,'',[],'g'],[2,'+g',[],'g'],
  [1,'*v',['end'],'v'],[1,'*v',['end'],'v',0,true],
  [15,'',['g','a','d','end','u'],'!0'],
  [5,'+v',['end','end'],'v',2],[5,'',[],'d']
 ]
 return specs.map(s=>prepare(...s))
}
export function state(a,t){
 if(t<0)return a.before
 if(t<a.at)return a.paid
 if(!a.next||t<a.last)return a.after
 if(t<a.back)return a.blocked
 if(t<a.memory)return a.returned
 if(a.next.remembered&&t<a.memory+.322)return a.start
 return a.next
}
export const feet=[433,814,1230]
export function targets(p){
 return (p.points?.heads??[p.aegis.head,p.chronos.head,p.ember.head]).map(([x,y],i)=>[x+[0,5,0][i],y-97])
}
export const source=p=>p.points?.source??add(p.aegis.palmR,[0,-26.5-.8*Math.sin(p.t*Math.PI*2/3+.5)])
const pivot=(from,point,to,r)=>spin(add(to,[point[0]-from[0],point[1]-from[1]]),to,r)
function upper(m,lean,drop,raise,curl,left,tilt,tail){
 m.waist=add(m.waist,[lean*14,drop]);m.lean+=lean
 m.head=anchor(m,body,body.neck);m.tilt+=tilt
 m.hair=pivot(body.neck,body.hair,m.head,m.tilt)
 m.tail+=tail
 m.ru+=raise;m.rl+=curl;m.lu+=left;m.ll+=left*.69-lean*.4
 for(const [side,key,hi,lo] of [['L','left',m.lu,m.ll],['R','right',m.ru,m.rl]]){
  const elbow='elbow'+side,hand='palm'+side
  m[key]=anchor(m,body,body[key])
  m[elbow]=pivot(body[key],body[elbow],m[key],hi)
  m[hand]=pivot(body[elbow],body[hand],m[elbow],lo)
 }
}
export function pose(a,t,time,red=false){
 if(a.id==='v')return validate(a,t,time,red)
 const p=sample(red?1.6:time),m=p.aegis
 if(red||t<=0||t>=a.duration)return p
 if(a.id==='d'){
  // Settle into a low brace, drive through the shoulder, damp the recoil.
  const pull=W(t,0,.159,.16,.313),push=W(t,.136,.343,.411,.814)
  const r=W(t,.327,.465,.485,.651),lag=W(t,.2,.39,.39,.774)
  upper(m,-.102*pull+.171*push-.09*r,3*pull-1.6*push+2*r,.31*pull-1.027*push+.301*r,
    -.516*pull-.269*push+.19*r,-.22*pull+.37*push,.096*pull-.071*push,.34*lag-.095*W(t,.52,.685,.69,.961))
 }else if(a.id==='g'){
  // Lift the crystal, then roll the forearm outward to let the three copies go.
  const dip=W(t,0,.097,.097,.208),arm=W(t,.073,.288,.436,.843)
  const open=W(t,.248,.456,.471,.882)
  upper(m,-.061*arm+.119*open,1.8*dip-2.1*arm,.1*dip-.65*arm-.19*open,
    .08*dip-.726*arm+.58*open,.27*arm-.106*open,-.186*arm+.077*open,.147*open-.092*W(t,.61,.8,.82,.95))
 }else if(a.id==='A'){
  // A second brace happens at the intercepted blow, not on casting the card.
  const guard=W(t,0,.266,.669,1.04),turn=W(t,.225,.438,.625,1)
  const brace=W(t,a.last-.34,a.last-.093,a.last+.14,a.last+.458)
  const hit=W(t,a.last,a.last+.096,a.last+.109,a.last+.393)
  upper(m,.066*turn+.123*brace-.169*hit,guard*2+brace*3+hit,
   -.527*guard-.263*turn-.907*brace+.51*hit,-.716*guard+.273*turn-.478*brace-.166*hit,
   .128*guard+.249*brace-.25*hit,-.093*guard+.048*brace-.12*hit,.147*turn-.242*hit)
 }else if(a.id==='!0'){
  const gather=W(t,0,.545,.697,1.138),rise=W(t,.568,1.371,1.84,2.52)
  const wide=W(t,.87,1.59,2.12,2.73),cast=W(t,1.89,2.357,2.483,3.151)
  const recoil=W(t,2.363,2.53,2.58,2.997),wave=W(t,2.175,2.482,2.552,3.2)
  const buff=W(t,a.last-.235,a.last+.023,a.last+.12,a.last+.447)
  upper(m,-.091*gather-.083*rise+.168*cast-.108*recoil-.056*buff,3*gather-3*rise+2.7*recoil+buff,
    .173*gather-.859*rise-1.05*cast+.516*recoil-.19*buff,
    -.605*gather-.707*rise-.18*cast+.178*recoil,-.134*gather+.621*wide+.35*cast-.175*recoil,
    .096*gather-.215*rise+.041*cast+.089*recoil,.134*wide+.257*wave-.059*buff)
 }
 if(a.next?.remembered){
  const catchGem=W(t,a.memory+.024,a.memory+.32,a.memory+.445,a.memory+.866)
  upper(m,.024*catchGem,-catchGem,-.208*catchGem,-.25*catchGem,.052*catchGem,-.057*catchGem,.061*catchGem)
 }
 if(!a.before.b){
  const impact=a.id==='d'?a.at:a.strike?.reflected?a.back:Infinity
  const dt=t-impact,hit=W(dt,0,.076,.094,.385)
  const breath=a.id==='!0'?W(t,a.last-.721,a.last-.36,a.last-.179,a.last+.278):0
  const shift=[6*hit,-6*hit+2*breath],h=p.hydra
  h.crest=add(h.crest,shift);h.chest=add(h.chest,shift)
  h.wings=h.wings.map((w,i)=>w+(i?1:-1)*(.042*hit+.037*breath))
  h.heads=h.heads.map((o,i)=>{
   const d=dt-[.045,0,.082][i],v=W(d,0,.086,.092,.424)
   const z=[-.102,.063,.13][i]*v+[.068,0,-.066][i]*breath
   const move=[v*5,-v*7+6*breath]
   const shiftPt=q=>add(spin(q,o.dst,z),move)
   return {...o,angle:o.angle+z,dst:add(o.dst,move),jaw:shiftPt(o.jaw),eye:shiftPt(o.eye)}
  })
 }
 return p
}
