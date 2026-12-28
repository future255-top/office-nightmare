// Canvas effects layered independently of the original boss illustration.
// All recipients come from the authoritative battle event.
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const GREEN='#9eff68';
export function hydraContactShadow(ctx,frame,H){
  ctx.save();
  ctx.translate(frame.x+frame.w*.52,frame.y+frame.h*.983);
  ctx.scale(1,.16);
  const r=frame.w*.43,g=ctx.createRadialGradient(0,0,r*.18,0,0,r);
  g.addColorStop(0,'rgba(2,7,18,.70)');g.addColorStop(.64,'rgba(2,7,18,.43)');g.addColorStop(1,'rgba(2,7,18,0)');
  ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
}
export function hydraGuard(ctx,frame,H,intensity){
  if(intensity<=0)return;
  const x=frame.x+frame.w*.54,y=frame.y+frame.h*.61,rx=frame.w*.42,ry=frame.h*.55;
  ctx.save();ctx.globalAlpha=intensity;ctx.lineWidth=Math.max(1.2,H*.004);
  ctx.shadowColor='#69ff47';ctx.shadowBlur=H*.018;ctx.strokeStyle='#9bff75';
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;ctx.clip();
  const g=ctx.createRadialGradient(x,y,0,x,y,rx);g.addColorStop(0,'#52ff3610');g.addColorStop(.8,'#52ff3617');g.addColorStop(1,'#52ff3670');
  ctx.fillStyle=g;ctx.fillRect(x-rx,y-ry,rx*2,ry*2);
  // A sparse spreadsheet grid on the protective field.
  ctx.strokeStyle='#a1ff7355';ctx.lineWidth=Math.max(.6,H*.0015);
  for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(x+i*rx/4,y-ry);ctx.lineTo(x+i*rx/4,y+ry);ctx.stroke();}
  for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(x-rx,y+i*ry/4);ctx.lineTo(x+rx,y+i*ry/4);ctx.stroke();}
  ctx.restore();
}
export function hydraImpact(ctx,{frame,H,p,color,blocked}){
  const t=clamp(p),fade=Math.sin(t*Math.PI);
  if(blocked){hydraGuard(ctx,frame,H,.35+fade*.45);return;}
  const x=frame.x+frame.w*.57,y=frame.y+frame.h*.60;
  ctx.save();ctx.globalAlpha=.88*fade;ctx.strokeStyle=color||'#ff8667';ctx.fillStyle='#ffecb4';ctx.lineWidth=Math.max(1,H*.003);
  ctx.shadowColor=color||'#ff8667';ctx.shadowBlur=H*.018;
  for(let i=0;i<13;i++){
    const a=i*2.399963,reach=H*(.032+t*.14)*(i%3*.14+.7);
    const dx=Math.cos(a),dy=Math.sin(a)*.75;
    ctx.beginPath();ctx.moveTo(x+dx*reach*.66,y+dy*reach*.66);ctx.lineTo(x+dx*reach,y+dy*reach);ctx.stroke();
    if(i%3===0){ctx.beginPath();ctx.arc(x+dx*reach,y+dy*reach,H*.0028,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}
function energy(ctx,x,y,r,alpha=1){
  ctx.save();ctx.globalAlpha=alpha;const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#f1ffd4');g.addColorStop(.23,'#bbff58');g.addColorStop(.55,'#54e42d80');g.addColorStop(1,'#42ff2400');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawHydraAttack(ctx,{frame,H,targets,p}){
  if(!targets?.length||p<.12||p>=.96)return;
  // Normalized mouth anchors of the attack pose, left/centre/right.
  const mouths=[[.40,.43],[.72,.27],[.91,.54]].map(([u,v])=>({x:frame.x+frame.w*u,y:frame.y+frame.h*v}));
  const sorted=[...targets].sort((a,b)=>a.cx-b.cx),used=new Set();
  for(let i=0;i<sorted.length;i++){
    const target=sorted[i],m=sorted.length===1?mouths.reduce((best,a)=>Math.abs(a.x-target.cx)<Math.abs(best.x-target.cx)?a:best):mouths[Math.min(i,2)];
    const tx=target.cx,ty=target.cy-H*.025,charge=clamp((p-.12)/.22),travel=clamp((p-.32)/.52);
    if(!used.has(m)){
      energy(ctx,m.x,m.y,H*(.032+.034*charge),p<.34?charge:1-clamp((p-.72)/.22));used.add(m);
    }
    if(p<.32)continue;
    const point=t=>({x:m.x+(tx-m.x)*t,y:m.y+(ty-m.y)*t-Math.sin(t*Math.PI)*H*.07});
    const tip=point(travel),tail=point(Math.max(0,travel-.27)),alpha=1-clamp((p-.84)/.12);
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#5cf733';ctx.lineCap='round';ctx.lineWidth=H*.016;
    ctx.shadowColor='#66ff22';ctx.shadowBlur=H*.025;
    ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(tip.x,tip.y);ctx.stroke();
    ctx.strokeStyle='#e7ffab';ctx.lineWidth=H*.0045;ctx.stroke();
    ctx.font='900 '+Math.max(9,H*.028)+'px system-ui';ctx.textAlign='center';ctx.fillStyle=GREEN;ctx.shadowBlur=H*.014;
    for(let n=0;n<6;n++){
      const s=point(Math.max(0,travel-n*.042)),o=Math.sin(p*15+n*2.4)*H*.018;
      ctx.fillText(['#','Σ','+','×'][n%4],s.x+o,s.y+Math.cos(n*2)*H*.017);
    }
    ctx.restore();energy(ctx,tip.x,tip.y,H*.075,alpha);
  }
}
