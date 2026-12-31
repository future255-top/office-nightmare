import {groupFor,feetAt,bossShift} from './space.mjs'
import {layout,W,H} from '../../docs/simulations/k25-hand.mjs'
import {goal,over,usable} from './combat.mjs'
import {visibleState} from './presentation.mjs'
import {onNotice} from './forecast.mjs'
import {gauge} from '../../docs/simulations/k26-ulti.mjs'

// Cards and ultimates use the same arena coordinates in every renderer.
export function memberAt(ctx,x,y){
 const group=groupFor(ctx)
 // The HUD remains in fixed columns. In the actual arena pick the closest
 // body, including a member who has fallen (never hit a neighbour through it).
 if(!group.field?.party||y>=586)
  return y>312&&y<693&&x>270&&x<1420?group.order[x<620?0:x<1037?1:2]:null
 let best=Infinity,slot=null
 for(const i of group.order){
  const [u,v]=feetAt(group,i)
  if(Math.abs(x-u)>168||y<v-268||y>v+28)continue
  const d=(x-u)**2+(y-v+112)**2
  if(d<best){best=d;slot=i}
 }
 return slot
}
function aimAt(target,s,x,y,ctx){
 if(target==='boss'){
  const [dx,dy]=bossShift(ctx,s.b)
  return y>=79&&y<586&&y-dy>75&&y-dy<426&&x-dx>350&&x-dx<1343?0:null
 }
 const slot=memberAt(ctx,x,y)
 return s.life[slot]?slot:null
}

const onGuide=(x,y)=>x>=1344&&x<=1659&&y>=133&&y<=422
export function ultiTap(ui,x,y,cast){
 if(ui.fx||ui.run.reward)return
 const {ctx:{a},run:{s}}=ui
 const m=gauge(a,s)
 if(y>=555&&y<703&&x<295){
  ui.key=ui.info=null
  if(m.mode==='ready')ui.ult=ui.ult===null?-1:null
  else ui.info=['Ulti  ·  '+m.points+' / '+m.cap,s.fired?'Už bola použitá.':'Za minutú energiu získaš bod. Na zoslanie potrebuješ ešte 2 energie.']
  return
 }
 if(ui.ult===null||m.mode!=='ready'){ui.ult=null;return}
 if(y>=693){
  if(x<240){ui.ult=null;return}
  const i=x<624?0:x<1032?1:x<1410?2:-1
  const slot=groupFor(ui.ctx).order[i]
  if(m.choices.includes(slot))ui.ult=slot
  return
 }
 if(!m.choices.includes(ui.ult)||onGuide(x,y)||onNotice(ui.ctx,s,x,y))return
 const key='!'+ui.ult
 if(aimAt(goal(a,key),s,x,y,ui.ctx)!==null)cast(key)
}

// Resolve by the hand actually on screen. Loan and turn-end keep the old
// hand for part of their animation even though the next state is already paid.
export function cardAt(ui,t,x,y){
 if(ui.ult!==null||ui.run.reward||y<693||x<284||x>1379)return
 const {state}=visibleState(ui.run,ui.fx,t)
 const slots=layout(state.hand)
 const slot=slots.find(p=>x>=p.x-77.5&&x<p.x+77.5)
 return slot?.key??null
}

// Never spend energy before the current animation ends. At most one explicit
// card + target can be pending. Merely selecting a card never auto-casts it.
export function handTap(ui,slot,x,y,cast){
 const {ctx,run:{s}}=ui
 if(slot!==undefined){
  ui.next=null
  ui.info=null
  const selected=slot&&slot!==ui.key&&usable(ctx,s,slot)?slot:null
  ui.key=selected
  // Team cards have no visible target. Commit them from the card tap, or
  // queue them behind the current animation exactly once.
  if(selected&&goal(ctx.a,selected)==='team'){
   if(ui.fx)ui.next={key:selected,aim:0}
   else if(!cast(selected,0))ui.key=null
   return true
  }
  if(slot&&s.hand.includes(slot)&&ctx.a.cost(slot)>s.e)
   ui.info=['Chýba energia','Potrebuješ '+ctx.a.cost(slot)+' energie.',slot]
  return true
 }
 if(!ui.key||y>=693)return false
 // The guide overlaps the edge of the rightmost ally's generous touch area.
 // Reading or touching it must never commit a paid action behind the text.
 if(onGuide(x,y)||onNotice(ctx,s,x,y)||ui.fx?.before&&onNotice(ctx,ui.fx.before,x,y))return true
 const key=ui.key,aim=aimAt(goal(ctx.a,key),s,x,y,ctx)
 if(aim===null){ui.key=ui.next=null;return true}
 if(ui.fx)ui.next={key,aim}
 else cast(key,aim)
 return true
}

export function takePending(ui,cast){
 const next=ui.next
 ui.next=null
 if(!next||ui.fx||ui.run.reward||over(ui.run.s)||(next.key!=='end'&&ui.key!==next.key))return
 if(!cast(next.key,next.aim))ui.key=null
}

// End-turn is a real action, so a tap during an effect must wait for the
// effect to settle. Repeating the tap toggles the same pending action instead
// of committing two turns.
export function queueEnd(ui){
 if(!ui.fx||ui.run.reward||over(ui.run.s))return false
 ui.key=null;ui.ult=null;ui.info=null
 ui.next=ui.next?.key==='end'?null:{key:'end',aim:0}
 return true
}

// A small drift of a finger must not change the selected slot. Use the same
// board coordinates for canvas and images. Keep click for mouse and assistive
// activation, ignoring the synthetic click following a touch or pen release.
export function bindBoard(node,read,activate){
 let contact=null,up=null
 function sample(e){
  const r=node.getBoundingClientRect()
  if(!r.width||!r.height)return
  const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height
  const view=read()
  if(!view)return
  return {x,y,slot:cardAt(view.ui,view.t,x,y),run:view.ui.run,reward:view.ui.run.reward}
 }
 function send(p){
  const now=read()
  if(p&&now&&p.run===now.ui.run&&p.reward===now.ui.run.reward)activate(p.x,p.y,p.slot)
 }
 node.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'){up=null;return}
  if(!e.isPrimary||e.button!==0)return
  contact={id:e.pointerId,x:e.clientX,y:e.clientY,point:sample(e)}
  if(node.setPointerCapture)try{node.setPointerCapture(e.pointerId)}catch{}
 })
 function abort(e){
  if(contact?.id===e.pointerId)contact=null
 }
 node.addEventListener('pointercancel',abort)
 node.addEventListener('lostpointercapture',abort)
 node.addEventListener('pointerup',e=>{
  if(e.pointerType==='mouse'||!e.isPrimary)return
  const start=contact
  contact=null
  up={x:e.clientX,y:e.clientY,at:e.timeStamp}
  if(start?.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>20)return
  send(start.point)
 })
 node.addEventListener('click',e=>{
  if(e.detail!==0&&up&&e.timeStamp-up.at<850&&Math.hypot(e.clientX-up.x,e.clientY-up.y)<25){
   up=null
   return
  }
  send(sample(e))
 })
}
