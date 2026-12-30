import {layout,W,H} from '../../docs/simulations/k25-hand.mjs'
import {goal,over,usable} from './combat.mjs'
import {visibleState} from './presentation.mjs'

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
  ui.key=slot&&slot!==ui.key&&usable(ctx,s,slot)?slot:null
  if(slot&&s.hand.includes(slot)&&ctx.a.cost(slot)>s.e)
   ui.info=['Chýba energia','Potrebuješ '+ctx.a.cost(slot)+' energie.']
  return true
 }
 if(!ui.key||y>=693)return false
 const key=ui.key,i=x<620?0:x<1037?1:2
 const target=goal(ctx.a,key)
 const valid=target==='boss'?y>75&&y<426&&x>350&&x<1343:
  y>312&&x>270&&x<1420&&(target==='team'||s.life[i])
 if(!valid){ui.key=ui.next=null;return true}
 const aim=target==='boss'?0:i
 if(ui.fx)ui.next={key,aim}
 else cast(key,aim)
 return true
}

export function takePending(ui,cast){
 const next=ui.next
 ui.next=null
 if(!next||ui.fx||ui.run.reward||over(ui.run.s)||ui.key!==next.key)return
 if(!cast(next.key,next.aim))ui.key=null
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
