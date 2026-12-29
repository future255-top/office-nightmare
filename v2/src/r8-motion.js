// Registered frame coordinates in the approved 312px drawings.
export const sheets={
  aegis:new URL('./art/r8/aegis.webp',import.meta.url).href,
  ember:new URL('./art/r8/ember.webp',import.meta.url).href,
  chronos:new URL('./art/r8/chronos.webp',import.meta.url).href
};
const marks={
  aegis:[117,292,271,207,110],
  chronos:[109,291,264,194,122],
  ember:[197,309,270,115,131]
};
export function drawSequence(ctx,img,id,x,y,h,p){
  const [foot,base,height,u,v]=marks[id],s=h/height,f=Math.min(15,Math.floor(p*16));
  ctx.drawImage(img,f%4*312,(f>>2)*312,312,312,x-foot*s,y-base*s,312*s,312*s);
  return {x:x+(u-foot)*s,y:y+(v-base)*s,h,f};
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fff8cd');g.addColorStop(.24,color+'cc');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
export function connectSpell(c,id,a,targets,p){
  const {x,y,h}=a,fire=id==='ember',shield=id==='aegis';
  const color=shield?'#36cdff':fire?'#ff710f':'#ff2937';
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=.22*Math.sin(Math.PI*p);glow(c,x,y,h*.36,color);
  if(shield){
    for(const t of targets){
      const q=Math.max(0,Math.min(1,(p-.45)/.45));
      if(!q||t.id===id)continue;
      c.globalAlpha=Math.sin(q*Math.PI)*.82;
      const tx=t.cx,ty=t.cy;
      for(let j=0;j<10;j++){
        const z=Math.max(0,q-j*.015);
        glow(c,x+(tx-x)*z,y+(ty-y)*z-h*.34*Math.sin(z*Math.PI),h*(.07-.005*j),color);
      }
    }
  }else if(targets[0]&&p>=9/16&&p<14/16){
    const t=targets[0],dx=t.cx-x,dy=t.cy-y,d=Math.hypot(dx,dy),q=(16*p-9)/5;
    c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    const head=d*Math.min(1,q/(fire?.70:.33)),tail=fire?Math.max(0,head-h*.68):0;
    c.globalAlpha=Math.min(1,q*14,(1-q)*6);
    for(let i=0;i<11;i++){
      const side=i%2?1:-1,w=h*(fire?.16:.092)*(1-i/13);
      const bend=side*w*(.7+.3*Math.sin(q*15+i));
      c.fillStyle=i<4?color+'77':i<9?'#ff993299':'#fffbd9';
      c.beginPath();c.moveTo(tail,0);c.lineTo(tail+(head-tail)*.36,bend);
      c.lineTo(head,0);c.lineTo(tail+(head-tail)*.54,-bend*.22);c.fill();
    }
    glow(c,head,0,h*(fire?.26:.18),color);
    if(head===d)for(let i=0;i<12;i++){
      const r=h*q*(.12+i%4*.055);
      glow(c,d+Math.cos(i*2.4)*r,Math.sin(i*2.4)*r,h*.026,color);
    }
  }
  c.restore();
}
