import {ULTIMATE_CHARGE_END,ULTIMATE_RELEASE_START} from './game/ultimate-timing.js';

const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>1-(1-clamp(t))**3;
const themes={
  chronos:{outer:'#ff435b',hot:'#ff9c99',core:'#fff1d2',symbols:['Σ','3','6','×','8','−4','2','5']},
  ember:{outer:'#ff722b',hot:'#ffcb49',core:'#fff3ae',symbols:[]},
  aegis:{outer:'#2aaaff',hot:'#80edff',core:'#e8ffff',symbols:[]},
  elixir:{outer:'#38d987',hot:'#aeff9b',core:'#fffbc0',symbols:['+','+','✦']},
};
const theme=id=>themes[id]??themes.chronos;
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);}
function orb(ctx,x,y,r,t,alpha=1){
  if(r<=0||alpha<=0)return;
  ctx.save();ctx.globalAlpha=clamp(alpha);
  const grad=ctx.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,t.core);grad.addColorStop(.21,t.hot);
  grad.addColorStop(.46,t.outer+'b0');grad.addColorStop(1,t.outer+'00');
  ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
}
function ellipse(ctx,x,y,rx,ry,line,t,alpha,rotation=0){
  ctx.save();ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=t.outer;ctx.lineWidth=line*2.7;
  ctx.shadowColor=t.outer;ctx.shadowBlur=line*5;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,TAU);ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle=t.hot;ctx.lineWidth=line;ctx.stroke();ctx.restore();
}
function polygon(ctx,cx,cy,r,n,angle=0,aspect=1){
  ctx.beginPath();
  for(let i=0;i<n;i++){const a=angle+i*TAU/n,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*aspect;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.closePath();
}
function symbol(ctx,x,y,r,i,t,id,alpha){
  ctx.save();ctx.globalAlpha=clamp(alpha);ctx.fillStyle=t.core;ctx.strokeStyle=t.hot;ctx.lineWidth=Math.max(.7,r*.09);
  ctx.shadowColor=t.outer;ctx.shadowBlur=r*.45;
  if(t.symbols.length){ctx.font='800 '+Math.max(8,r)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t.symbols[i%t.symbols.length],x,y);}
  else if(id==='aegis'){polygon(ctx,x,y,r*.45,6,Math.PI/6);ctx.stroke();}
  else{ctx.translate(x,y);ctx.rotate(i*2.4);ctx.beginPath();ctx.ellipse(0,0,r*.18,r*.53,0,0,TAU);ctx.fill();}
  ctx.restore();
}
/** The arena dims gently; a bright focus and energy circle remain underneath the caster. */
export function drawUltimateBackdrop(ctx,{W,H,x,y,h,id,p}){
  const t=theme(id),intensity=Math.sin(Math.PI*clamp(p))*.75+Math.min(p*8,1)*.18;
  ctx.save();
  const g=ctx.createRadialGradient(x,y-h*.52,h*.12,x,y-h*.52,Math.max(W*.66,H*.9));
  g.addColorStop(0,'#07112700');g.addColorStop(.42,'#071127'+Math.round(30*intensity).toString(16).padStart(2,'0'));g.addColorStop(1,'#060c1a'+Math.round(170*intensity).toString(16).padStart(2,'0'));
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  orb(ctx,x,y-h*.08,h*.85,t,intensity*.23);
  const radius=h*(.68+.17*ease(p/ULTIMATE_RELEASE_START));
  ellipse(ctx,x,y,radius,h*.12,H*.004,t,intensity);
  ellipse(ctx,x,y,radius*.78,h*.092,H*.002,t,intensity*.7);
  ctx.translate(x,y);ctx.scale(1,.18);ctx.rotate(p*TAU*.6);ctx.globalAlpha=intensity*.65;ctx.strokeStyle=t.hot;ctx.lineWidth=H*.004;
  polygon(ctx,0,0,radius*.91,6);ctx.stroke();
  ctx.restore();
}
function collect(ctx,{W,H,source,p,id,t}){
  const x=source.anchorX,y=source.anchorY,h=source.spriteH,f=clamp(p/ULTIMATE_RELEASE_START);
  const power=.25+.75*ease(f);
  // Long curved trajectories physically converge on the active hero rather
  // than emanating from arbitrary points on the screen.
  for(let i=0;i<32;i++){
    const a=i*2.399963,span=((p*1.35+i*.137)%1),inward=(1-span)**1.8;
    const rx=Math.min(W*.46,H*.95)*(.42+(i%5)*.11),ry=H*(.25+(i%4)*.09);
    const angle=a+span*1.9;
    const px=x+Math.cos(angle)*rx*inward,py=y+Math.sin(angle)*ry*inward;
    const b=Math.min(1,span+.11),tail=(1-Math.max(0,span-.075))**1.8;
    const tx=x+Math.cos(angle-.14)*rx*tail,ty=y+Math.sin(angle-.14)*ry*tail;
    const alpha=power*Math.sin(Math.PI*span)*.88;
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=t.hot;ctx.lineWidth=H*.0022*(1+b);ctx.shadowColor=t.outer;ctx.shadowBlur=H*.012;
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+px)*.5+(py-ty)*.14,(ty+py)*.5-(px-tx)*.14,px,py);ctx.stroke();ctx.restore();
    if(i%4===0)symbol(ctx,px,py,h*.062,i,t,id,alpha);else orb(ctx,px,py,h*.025*(1+b),t,alpha);
  }
  const r=h*(.075+.13*power);
  orb(ctx,x,y,r*1.9,t,power*.85);
  ellipse(ctx,x,y,r*.92,r*.92,H*.0025,t,power*.85);
  if(p>=ULTIMATE_CHARGE_END){
    const s=clamp((p-ULTIMATE_CHARGE_END)/(ULTIMATE_RELEASE_START-ULTIMATE_CHARGE_END));
    for(let i=0;i<3;i++)ellipse(ctx,x,y,r*(1.15+i*.45),r*(.48+i*.09),H*.002,t,.5+.3*s,s*1.5+i*1.03);
    for(let i=0;i<7;i++){
      const a=i*TAU/7+p*TAU*.75;
      symbol(ctx,x+Math.cos(a)*h*.38,y+Math.sin(a)*h*.27,h*.09,i,t,id,.85);
    }
    if(id==='chronos'){
      ctx.save();ctx.globalAlpha=.66;ctx.translate(x,y);ctx.rotate(-.08);ctx.strokeStyle=t.hot;ctx.lineWidth=H*.0018;
      const r=h*.24;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*r/2,-r);ctx.lineTo(i*r/2,r);ctx.moveTo(-r,i*r/2);ctx.lineTo(r,i*r/2);ctx.stroke();}ctx.restore();
    }
  }
}
function wave(ctx,x,y,r,t,alpha){
  if(r<=1||alpha<=0)return;
  ellipse(ctx,x,y,r,r*.75,Math.max(1,r*.025),t,alpha);
  orb(ctx,x,y,r*.9,t,alpha*.3);
}
function barrier(ctx,target,t,s,H){
  const x=target.cx,y=target.footY,h=target.spriteH,r=h*.6*ease(s*2.2);
  if(r<1)return;
  const opacity=clamp(s*5)*(1-clamp((s-.85)/.15)*.7);
  ctx.save();ctx.globalAlpha=opacity;ctx.shadowColor=t.outer;ctx.shadowBlur=H*.025;ctx.strokeStyle=t.hot;ctx.lineWidth=H*.004;
  ctx.beginPath();ctx.moveTo(x-r,y);ctx.bezierCurveTo(x-r*1.06,y-h*.92,x-r*.48,y-h*1.15,x,y-h*1.15);
  ctx.bezierCurveTo(x+r*.48,y-h*1.15,x+r*1.06,y-h*.92,x+r,y);ctx.closePath();
  const g=ctx.createRadialGradient(x,y-h*.65,0,x,y-h*.65,h*.83);
  g.addColorStop(0,'#179fff05');g.addColorStop(.7,'#25baff25');g.addColorStop(1,'#5deaff85');ctx.fillStyle=g;ctx.fill();ctx.stroke();ctx.clip();ctx.shadowBlur=0;ctx.lineWidth=H*.0017;
  for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){polygon(ctx,x+i*r*.45+(j%2)*r*.225,y-j*h*.29,r*.30,6,Math.PI/6);ctx.stroke();}
  ctx.restore();ellipse(ctx,x,y,r,h*.11,H*.003,t,opacity);
}
function heal(ctx,target,t,s,H){
  const x=target.cx,y=target.footY,h=target.spriteH,alpha=Math.sin(Math.PI*clamp(s))*.9;
  for(let i=0;i<3;i++){const z=(s+i*.24)%1;ellipse(ctx,x,y-z*h,h*(.45+.13*Math.sin(z*Math.PI)),h*.095,H*.003,t,alpha*(1-z*.6));}
  for(let i=0;i<6;i++){const a=i*TAU/6+s*2;symbol(ctx,x+Math.cos(a)*h*.43,y-h*(.25+((s+i*.16)%1)*.75),h*.13,i,t,'elixir',alpha);}
  orb(ctx,x,y-h*.55,h*.53,t,alpha*.35);
}
function release(ctx,{H,source,targets,p,id,t}){
  const s=clamp((p-ULTIMATE_RELEASE_START)/(1-ULTIMATE_RELEASE_START)),x=source.anchorX,y=source.anchorY,h=source.spriteH;
  orb(ctx,x,y,h*.36,t,(1-s)*.95);
  for(const target of targets){
    const ally=id==='aegis'||id==='elixir',tx=target.cx,ty=target.cy;
    if(ally&&(!Number.isFinite(target.footY)||!Number.isFinite(target.spriteH)))continue;
    const travel=ease(s*1.6),distance=Math.hypot(tx-x,ty-y);
    if(distance>H*.025){
      const vx=tx-x,vy=ty-y;
      const curve=k=>[x+vx*k,y+vy*k-Math.sin(Math.PI*k)*H*.09];
      const [px,py]=curve(travel);const [sx,sy]=curve(Math.max(0,travel-.36));
      const [mx,my]=curve(Math.max(0,travel-.18));
      const energy=Math.sin(Math.PI*clamp(s*.85))+.28;
      ctx.save();ctx.globalAlpha=clamp(energy*(1-s*.45));ctx.lineCap='round';ctx.shadowColor=t.outer;ctx.shadowBlur=H*.035;
      ctx.strokeStyle=t.outer;ctx.lineWidth=h*(ally?.055:.13)*(1-s*.48);ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(mx,my,px,py);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle=t.hot;ctx.lineWidth=h*.035;ctx.stroke();ctx.restore();
      orb(ctx,px,py,h*(ally?.14:.24),t,1-s*.35);
      for(let i=0;i<11;i++){const k=Math.max(0,travel-i*.028),[bx,by]=curve(k);const a=i*2.4+s*5;symbol(ctx,bx+Math.cos(a)*h*.065,by+Math.sin(a)*h*.09,h*.08,i,t,id,(1-i/13)*(1-s*.5));}
    }
    const impact=clamp((s-.30)/.70);
    if(impact>0){
      if(id==='aegis')barrier(ctx,target,t,impact,H);
      else if(id==='elixir')heal(ctx,target,t,impact,H);
      else{
        const a=Math.sin(Math.PI*impact);
        orb(ctx,tx,ty,H*(.15+.09*impact),t,a*.82);
        wave(ctx,tx,ty,H*(.045+.25*impact),t,a);
        for(let i=0;i<15;i++){const q=i*TAU/15+s*.7,r=H*(.04+impact*.24);symbol(ctx,tx+Math.cos(q)*r,ty+Math.sin(q)*r*.68,H*.035,i,t,id,a);}
        if(id==='chronos')symbol(ctx,tx,ty,H*.14,0,t,id,a);
      }
    }
  }
}
export function drawUltimateEffects(ctx,{W,H,source,targets,p,id}){
  if(!source)return;
  const t=theme(id);
  if(p<ULTIMATE_RELEASE_START)collect(ctx,{W,H,source,p,id,t});
  else release(ctx,{H,source,targets,p,id,t});
}
