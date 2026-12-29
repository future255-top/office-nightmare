export function portal(c,glow,ease,t,reduce,mode,shot){
 if(shot==='hall'&&mode==='outro'){
  // Hall 1672×941. The latch-side seam runs from (872,250) to (872,672).
  // effects() already applies the same centre zoom as the illustration.
  const k=Math.max(1440/1672,810/941),x=720+(872-836)*k;
  const top=405+(250-470.5)*k,foot=405+(672-470.5)*k;
  const p=reduce?0.65:ease((t-4.9)/2.3);
  if(p>0){
   c.save();
   const w=1.6*p;
   c.globalAlpha=p;c.fillStyle='#fff9dc';c.shadowColor='#ffbf64';
   for(const radius of [34,9,2]){
    c.shadowBlur=radius*p;
    c.fillRect(x-w,top,2*w,foot-top);
   }
   c.restore();
   glow(x,(top+foot)/2,170*p,'#ffb951',.68*p);
   glow(x,foot,54*p,'#ffdfa0',p);
   c.save();c.translate(x,foot);c.transform(1,.13,-.45,.12,0,0);
   glow(0,0,108*p,'#ffc471',.86*p);c.restore();
  }
 }
}
