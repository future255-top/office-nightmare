// I4.V3: target selection belongs to the floor, not the ally sprite.
// Everything is canvas-scaled and the state is supplied by the battle engine.
const TAU=Math.PI*2;
function ellipse(ctx,x,y,r,ratio){ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,0,0,TAU);}
export function drawEligibleRing(ctx,{x,y,r,H,boss=false}){
  if(!(r>0&&H>0))return;
  const bright=boss?'#ffd27c':'#d7ffff',color=boss?'#ff8b23':'#00d7ff',ratio=boss ? .115 : .18;
  ctx.save();
  // Floor reflection uses a flattened radial gradient, no body overlay.
  ctx.save();ctx.translate(x,y);ctx.scale(1,ratio);
  const g=ctx.createRadialGradient(0,0,r*.12,0,0,r*1.35);
  g.addColorStop(0,boss?'#ffb6420a':'#00bbff1a');g.addColorStop(.66,boss?'#ffae3824':'#00bfff38');
  g.addColorStop(.85,boss?'#ff9b423b':'#00ddff80');g.addColorStop(1,'#00000000');
  ctx.fillStyle=g;ctx.fillRect(-r*1.35,-r*1.35,r*2.7,r*2.7);ctx.restore();
  ctx.shadowColor=color;ctx.shadowBlur=H*.025;ctx.strokeStyle=color;
  ctx.lineWidth=Math.max(2,H*.007);
  ellipse(ctx,x,y,r*1.06,ratio);ctx.stroke();ellipse(ctx,x,y,r*.92,ratio);ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle=bright;ctx.lineWidth=Math.max(1,H*.0027);
  ellipse(ctx,x,y,r*1.06,ratio);ctx.stroke();ellipse(ctx,x,y,r*.92,ratio);ctx.stroke();
  if(boss){
    // Wide segmented gold outer ring, aligned to the same floor horizon.
    ctx.shadowColor=color;ctx.shadowBlur=H*.02;ctx.lineWidth=Math.max(3,H*.011);ctx.strokeStyle='#ffab40';ctx.lineCap='butt';
    for(let i=0;i<14;i++){const a=i*TAU/14+.06;ctx.beginPath();ctx.ellipse(x,y,r*1.18,r*1.18*ratio,0,a,a+TAU/14-.13);ctx.stroke();}
  }
  ctx.restore();
}
export function drawBossCorners(ctx,frame,H){
  const inset=frame.w*.018,x=frame.x+inset,y=frame.y+H*.009,w=frame.w-2*inset,h=frame.h-H*.013;
  const len=H*.045;
  ctx.save();ctx.strokeStyle='#ffbc52';ctx.lineWidth=Math.max(2,H*.006);ctx.shadowColor='#ff7e20';ctx.shadowBlur=H*.022;ctx.lineCap='round';ctx.lineJoin='round';
  for(const [a,b,s,t] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){
    ctx.beginPath();ctx.moveTo(a+s*len,b);ctx.lineTo(a,b);ctx.lineTo(a,b+t*len);ctx.stroke();
  }
  ctx.restore();
}
