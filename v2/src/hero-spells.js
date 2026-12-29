// I4.V4 – layered spell effects. Source points are measured in the existing
// transparent character illustrations; all magic stays independently targetable.
const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const anchors={
 chronos:{idle:[.94,.39],cast:[.94,.13],charge:[.82,.30],signature:[.89,.33],release:[.94,.13]},
 aegis:{idle:[.85,.49],cast:[.95,.19],charge:[.82,.29],signature:[.94,.17],release:[.95,.18]},
 ember:{idle:[.91,.46],cast:[.94,.15],charge:[.54,.48],signature:[.87,.05],release:[.94,.18]},
 elixir:{idle:[.11,.36],cast:[.12,.17],charge:[.2,.30],signature:[.91,.06],release:[.9,.12]}
};
export const spellAnchor=(id,pose,mirror=false)=>{
 const [u,v]=anchors[id]?.[pose]??anchors[id]?.idle??[.75,.45];
 return [mirror?1-u:u,v];
};
export const spellMirror=(id,index,pose)=>id==='ember'&&index===2&&['idle','cast','charge','signature','release'].includes(pose);
const palettes={
 chronos:['#ff234d','#ff8c77','#fff5dc'],
 aegis:['#16a6ff','#71e7ff','#eaffff'],
 ember:['#ff4a12','#ffbf28','#fff7a4'],
 elixir:['#28d87a','#9dff9d','#efffc8']
};
function poly(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
function shine(ctx,x,y,r,colors,a){
 const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));
 g.addColorStop(0,colors[2]+'a8');g.addColorStop(.24,colors[1]+'55');g.addColorStop(.62,colors[0]+'27');g.addColorStop(1,colors[0]+'00');
 ctx.save();ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
}
function jewel(ctx,x,y,r,p,c,alpha=1){
 const phi=p*TAU*.55,top=[0,-r*1.14],bot=[0,r*1.14],width=r*(.54+.28*Math.abs(Math.cos(phi))),span=Math.cos(phi)*r*.23;
 const l=[-width,0],m=[span,0],q=[width,0];
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;ctx.lineJoin='round';
 const facets=[[top,l,m],[top,m,q],[bot,l,m],[bot,m,q]];
 for(let i=0;i<4;i++){const f=facets[i],g=ctx.createLinearGradient(0,-r,0,r);
  g.addColorStop(0,[c[2]+'b8',c[1]+'b8',c[0]+'45',c[1]+'64'][i]);
  g.addColorStop(1,[c[0]+'45',c[0]+'86',c[1]+'b0',c[2]+'b4'][i]);
  poly(ctx,f);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=c[1]+'c9';ctx.lineWidth=Math.max(.6,r*.039);ctx.stroke();}
 ctx.shadowColor=c[0];ctx.shadowBlur=r*.27;poly(ctx,[top,q,bot,l]);ctx.strokeStyle=c[2];ctx.lineWidth=Math.max(.8,r*.045);ctx.stroke();ctx.restore();
}
function matrix(ctx,x,y,r,p,c){
 ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
 const angle=p*1.8-.35,vertices=[];
 // Icosahedron-like wire globe: projected equatorial and upper/lower vertices,
 // faceted translucent red surfaces with mathematically labelled nodes.
 for(let k=0;k<8;k++){const a=angle+k*TAU/8;vertices.push([Math.cos(a)*r,Math.sin(a)*r*.75]);}
 const top=[0,-r*.94],bottom=[0,r*.94];
 for(let k=0;k<8;k++){const b=vertices[k],n=vertices[(k+1)%8];poly(ctx,[k%2?top:bottom,b,n]);ctx.fillStyle=k%2?'#ff3e5627':'#ffb48c15';ctx.fill();ctx.strokeStyle=c[1]+'b0';ctx.lineWidth=Math.max(.7,r*.034);ctx.stroke();}
 ctx.shadowColor=c[0];ctx.shadowBlur=r*.24;ctx.strokeStyle=c[2];ctx.lineWidth=Math.max(1,r*.044);
 ctx.beginPath();ctx.ellipse(0,0,r,r*.86,-.25,0,TAU);ctx.stroke();
 const marks=['Σ','6','3','+2','8','−4','2','5'];ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 '+Math.max(8,r*.37)+'px Georgia, serif';
 for(let i=0;i<8;i++){const a=angle+i*TAU/8;ctx.fillStyle=i===0?c[2]:c[1];ctx.fillText(marks[i],Math.cos(a)*r*.70,Math.sin(a)*r*.57);}
 ctx.font='900 '+Math.max(10,r*.52)+'px Georgia, serif';ctx.fillStyle=c[2];ctx.fillText('Σ',0,0);
 ctx.restore();
}
function flame(ctx,x,y,r,p,c){
 ctx.save();ctx.translate(x,y);
 for(let i=0;i<5;i++){
  const a=p*5.2+i*TAU/5;ctx.save();ctx.rotate(a);
  const g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,c[0]+'05');g.addColorStop(.38,c[0]+'c9');g.addColorStop(.72,c[1]);g.addColorStop(.98,c[2]);
  ctx.beginPath();ctx.moveTo(r*.12,r*.12);ctx.bezierCurveTo(-r*.64,r*.54,-r*1.08,-r*.08,-r*.75,-r*.74);
  ctx.bezierCurveTo(-r*.24,-r*1.31,r*.72,-r*.92,r*.92,-r*.2);
  ctx.bezierCurveTo(r*.29,-r*.62,-r*.26,-r*.52,-r*.21,-r*.12);ctx.quadraticCurveTo(-r*.12,r*.1,r*.12,r*.12);
  ctx.fillStyle=g;ctx.shadowColor=c[0];ctx.shadowBlur=r*.18;ctx.fill();
  ctx.strokeStyle=c[2]+'bf';ctx.lineWidth=Math.max(.7,r*.032);
  ctx.beginPath();ctx.moveTo(-r*.65,-r*.65);ctx.quadraticCurveTo(r*.04,-r*1.04,r*.8,-r*.24);ctx.stroke();ctx.restore();
 }
 shine(ctx,0,0,r*.72,c,.9);ctx.restore();
}
export function drawHandSpell(ctx,{id,x,y,h,p=0,power=1,opacity=1}){
 if(!(h>0&&Number.isFinite(x)&&Number.isFinite(y)&&opacity>0))return;
 const c=palettes[id]??palettes.chronos,r=h*(.105+.065*clamp(power));
 ctx.save();ctx.globalAlpha*=clamp(opacity);shine(ctx,x,y,r*1.9,c,.84);
 if(id==='chronos')matrix(ctx,x,y,r,p,c);
 else if(id==='ember')flame(ctx,x,y,r,p,c);
 else if(id==='aegis'){
  jewel(ctx,x,y,r*.92,p,c);for(let i=0;i<4;i++){const a=i*TAU/4+p*3;const k=r*1.22;jewel(ctx,x+Math.cos(a)*k,y+Math.sin(a)*k*.63,r*.19,p+i,c,.9);}
 }else{
  jewel(ctx,x,y,r*.72,p,c);ctx.shadowColor=c[0];ctx.shadowBlur=r*.2;ctx.strokeStyle=c[2];ctx.lineWidth=r*.11;ctx.beginPath();ctx.moveTo(x-r*.32,y);ctx.lineTo(x+r*.32,y);ctx.moveTo(x,y-r*.32);ctx.lineTo(x,y+r*.32);ctx.stroke();
 }
 for(let i=0;i<9;i++){
  const a=i*2.399+p*2.1,d=r*(1.08+(i%4)*.13),sz=r*(.027+i%3*.011);
  ctx.fillStyle=i%3?c[1]:c[2];ctx.shadowColor=c[0];ctx.shadowBlur=r*.09;
  ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.79,Math.max(.7,sz),0,TAU);ctx.fill();
 }
 ctx.restore();
}
// The release origin is the palm, not the chest or wrist. Travel follows the
// actual eligible target, so mirrored art is still correctly aimed.
export function drawSpellTravel(ctx,{id,source,target,progress,H,ultimate=false}){
 if(!source||!target)return;const s=clamp(progress),x=source.anchorX,y=source.anchorY,tx=target.cx,ty=target.cy;
 if(s<=0||s>=1||!([x,y,tx,ty].every(Number.isFinite)))return;
 const c=palettes[id]??palettes.chronos,h=source.spriteH,dx=tx-x,dy=ty-y;
 const k=1-(1-s)**2,curve=t=>[x+dx*t,y+dy*t-Math.sin(Math.PI*t)*H*(id==='chronos'?.018:.075)];
 const [px,py]=curve(k),tail=ultimate&&id==='chronos'?0:Math.max(0,k-(ultimate?.42:.22));
 const [sx,sy]=curve(tail),[mx,my]=curve((tail+k)/2);
 const a=Math.sin(s*Math.PI),width=h*(ultimate?.088:.032)*(id==='chronos'?1.1:.7);
 ctx.save();ctx.globalAlpha=clamp(.24+a);ctx.lineCap='round';
 ctx.shadowColor=c[0];ctx.shadowBlur=h*.14;
 const g=ctx.createLinearGradient(sx,sy,px,py);g.addColorStop(0,c[0]+'45');g.addColorStop(.55,c[0]);g.addColorStop(1,c[2]);
 const path=()=>{ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(mx,my,px,py);};
 ctx.strokeStyle=g;ctx.lineWidth=width;path();ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle=c[1];ctx.lineWidth=width*.45;ctx.stroke();ctx.strokeStyle=c[2];ctx.lineWidth=Math.max(.8,width*.12);ctx.stroke();
 ctx.restore();
 if(id==='chronos'){
  ctx.save();ctx.textAlign='center';ctx.font='bold '+Math.max(9,h*.07)+'px Georgia';ctx.shadowColor=c[0];ctx.shadowBlur=h*.06;
  for(let i=0;i<9;i++){const f=Math.max(tail,k-i*.048),[bx,by]=curve(f);ctx.globalAlpha=(1-i/12)*a;ctx.fillStyle=c[2];ctx.fillText(['Σ','6','8','+','3','−4'][i%6],bx+Math.cos(i*2.4+s*9)*h*.06,by+Math.sin(i*2.4+s*9)*h*.08);}
  ctx.restore();
 }
 drawHandSpell(ctx,{id,x:px,y:py,h:h*(ultimate?1.12:.64),p:s,power:ultimate?1:.4,opacity:1-s*.35});
}
