/** One uniform projection for the painted arena: crop spare floor, never
 * independently scale the horizontal/vertical axes. No gameplay positions. */
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function arenaCrop(W,H,iw,ih){
  const scale=Math.max(W/iw,H/ih),sw=W/scale,sh=H/scale;
  const sx=(iw-sw)/2,sy=Math.min(Math.max(0,ih-sh),ih*.055);
  return {sx,sy,sw,sh,scale};
}
export function bossFormation(W,H,iw,ih,crop){
  // The boss stands deeper in the room than the three foreground heroes.
  const depth=crop?(.425*ih-crop.sy)/crop.sh:.59;
  return {cx:W*.5,floor:H*clamp(depth,.59,.63),heroFloor:H*.884};
}
export function hydraFrame({W,H,floor,cx,idleWidth,idleHeight,width,height,p=0,pose='idle'}){
  const size=Math.min(H*.565,(floor-H*.045),W*.52*idleHeight/idleWidth)/idleHeight;
  const attack=pose==='attack',hit=pose==='hit';
  const pulse=attack?Math.sin(p*Math.PI)*.035:0,dx=hit?Math.sin(p*Math.PI*5)*W*.004:0;
  const scale=size*(1+pulse),w=width*scale,h=height*scale;
  const footY=floor+(attack?Math.sin(p*Math.PI)*H*.026:0);
  return {x:cx-w*.5+dx,y:footY-h,w,h};
}
export function bakedHydraFrame(W,H,iw,ih,crop){
  if(!crop)return {x:W*.28,y:H*.06,w:W*.44,h:H*.53};
  // Immutable fallback illustration includes one boss at these source bounds.
  return {x:(iw*.252-crop.sx)*crop.scale,y:(ih*.06-crop.sy)*crop.scale,w:iw*.502*crop.scale,h:ih*.419*crop.scale};
}
export function bossHitBox(frame,id,alive){
  return {...frame,id,cx:frame.x+frame.w*.53,cy:frame.y+frame.h*.42,alive};
}
