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
// Three separate faceted spreadsheet wards fan out across the Hydra's forelegs.
// Small gaps and transparent glass preserve the illustration behind them.
export const HYDRA_WARD_PANELS=[
  {pts:[[.06,.40],[.38,.54],[.43,.93],[.20,.86]],hub:[.27,.68],grid:[.27,.66]},
  {pts:[[.62,.54],[.94,.37],[.81,.87],[.57,.94]],hub:[.73,.67],grid:[.74,.65]},
  {pts:[[.37,.37],[.67,.31],[.62,.84],[.50,.98],[.31,.84]],hub:[.50,.63],grid:[.48,.57]}
];
function path(ctx,points){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
}
export function hydraGuard(ctx,frame,H,intensity,impact=0){
  if(intensity<=0)return;
  const alpha=clamp(intensity),flash=clamp(impact),P=([u,v])=>[frame.x+u*frame.w,frame.y+v*frame.h];
  ctx.save();ctx.globalAlpha=alpha;ctx.lineJoin='round';
  // Shallow emerald reflection placed at the actual boss floor.
  ctx.save();ctx.translate(frame.x+frame.w*.50,frame.y+frame.h*.99);ctx.scale(1,.12);
  const radius=frame.w*.48,ref=ctx.createRadialGradient(0,0,0,0,0,radius);
  ref.addColorStop(0,'#83ff671e');ref.addColorStop(.65,'#71ff4b80');ref.addColorStop(1,'#35ff2800');
  ctx.fillStyle=ref;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();
  for(let n=0;n<HYDRA_WARD_PANELS.length;n++){
    const {pts,hub,grid}=HYDRA_WARD_PANELS[n],points=pts.map(P),center=P(hub),[gx,gy]=P(grid);
    const g=ctx.createLinearGradient(...points[0],...points[2]);
    g.addColorStop(0,'#a4ff9d73');g.addColorStop(.35,'#0edb3b37');g.addColorStop(.70,'#096d402a');g.addColorStop(1,'#80ff5c8c');
    path(ctx,points);ctx.fillStyle=g;ctx.fill();
    for(let i=0;i<points.length;i++){
      path(ctx,[center,points[i],points[(i+1)%points.length]]);
      ctx.fillStyle=['#a9ffb32f','#25d9631f','#77eaa118','#c4ff7f45','#176d4030'][i%5];ctx.fill();
      ctx.strokeStyle='#bdffaa43';ctx.lineWidth=Math.max(.6,H*.0015);ctx.stroke();
    }
    ctx.lineWidth=Math.max(1.7,H*.005);ctx.strokeStyle=flash?'#f0ffd7':'#afff90';ctx.shadowColor='#60ff35';ctx.shadowBlur=H*(.022+flash*.024);path(ctx,points);ctx.stroke();
    ctx.shadowBlur=0;ctx.lineWidth=Math.max(.8,H*.0018);ctx.strokeStyle='#e2ffc5cc';
    path(ctx,points.map(([x,y])=>[center[0]+(x-center[0])*.94,center[1]+(y-center[1])*.94]));ctx.stroke();
    // Spreadsheet insignia embedded into the glass, skewed with each panel.
    ctx.save();ctx.translate(gx,gy);ctx.transform(1,n===0?.12:n===1?-.22:-.03,n===0?.30:-.30,1,0,0);
    const w=frame.w*(n===2?.087:.064),h=frame.h*.09;
    ctx.fillStyle='#86ff5f25';ctx.fillRect(-w/2,-h/2,w,h);
    ctx.strokeStyle='#d5ff9b';ctx.shadowColor='#8eff4f';ctx.shadowBlur=H*.009;ctx.lineWidth=Math.max(.7,H*.0018);
    ctx.strokeRect(-w/2,-h/2,w,h);
    for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(w*(i/4-.5),-h/2);ctx.lineTo(w*(i/4-.5),h/2);ctx.stroke();}
    for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(-w/2,h*(i/3-.5));ctx.lineTo(w/2,h*(i/3-.5));ctx.stroke();}
    ctx.restore();
    // Small star-like energy nodes at the upper outer edges.
    for(const [x,y] of [points[0],points[1]]){
      const size=H*(.007+flash*.008);ctx.shadowColor='#71ff36';ctx.shadowBlur=H*.025;ctx.fillStyle='#e1ffb8';
      path(ctx,[[x,y-size],[x+size*.46,y],[x,y+size],[x-size*.46,y]]);ctx.fill();ctx.shadowBlur=0;
    }
  }
  ctx.restore();
}
export function hydraImpact(ctx,{frame,H,p,color,blocked}){
  const t=clamp(p),fade=Math.sin(t*Math.PI);
  if(blocked){hydraGuard(ctx,frame,H,.78+fade*.22,fade);return;}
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
