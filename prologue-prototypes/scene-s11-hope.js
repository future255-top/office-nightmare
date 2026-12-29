const W=1672,H=941,DURATION=19,CUTS=[0,4.6,8.2,13.4,19];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const path=(c,p,close=true)=>{c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));if(close)c.closePath()};
function stroke(c,p,col,width,close=false){path(c,p,close);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function fill(c,p,col){path(c,p);c.fillStyle=col;c.fill()}
const rgba=(rgb,a)=>'rgba('+rgb.join(',')+','+clamp(a)+')';
// Cinematic VFX primitives. All positions are in the art's 1672×941 coordinate space.
function screen(c,fn){c.save();c.globalCompositeOperation='screen';fn();c.restore()}
function flare(c,x,y,r,col,a){
 if(r<.1||a<.002)return;
 c.save();const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,rgba(col,a*.73));g.addColorStop(.045,rgba(col,a*.64));g.addColorStop(.14,rgba(col,a*.31));g.addColorStop(.37,rgba(col,a*.12));g.addColorStop(.72,rgba(col,a*.025));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function streak(c,x,y,dx,dy,len,width,col,a){if(a<.003)return;let q=Math.hypot(dx,dy)||1,ux=dx/q,uy=dy/q;let p=[[x-ux*len,y-uy*len],[x-uy*width,y+ux*width],[x+ux*width*2,y+uy*width*2],[x+uy*width,y-ux*width]];fill(c,p,rgba(col,a));if(width>1.3)fill(c,[[x-ux*len*.46,y-uy*len*.46],[x-uy*width*.4,y+ux*width*.4],[x+ux*width,y+uy*width]],rgba(HOT,a*.72))}
// S11, seven separate living signals inside one fragment. Coordinates in 1672×941
// canvas units, set from the matched artwork; not portraits or a selection menu.
const signals=[
 {center:[490,550], points:[[21,-93],[-10,-55],[40,-43],[-47,8],[10,2],[46,31],[-9,71]],radius:14},
 {center:[905,587], points:[[65,-143],[36,-82],[65,-32],[-23,-22],[15,33],[-55,69],[-40,129]],radius:17}
];
const gold=[255,199,119],core=[255,242,209],violet=[172,111,255],warmwhite=[224,222,255];
function air(c,t,i){
 screen(c,()=>{for(let k=0;k<19;k++){const x=(rand(k+3+i*42)*W+t*(2+rand(k+22)*10))%W,y=(rand(k+17+i*28)*H-t*(3+rand(k+12)*12)+H)%H,al=(.04+rand(k+6)*.1)*(.75+.25*Math.sin(t*1.6+k));if(i<2||Math.hypot(x-signals[i-2].center[0],y-signals[i-2].center[1])>240)streak(c,x,y,.3,-1,1+rand(k+2)*2.5,.4+rand(k+10)*.4,k%5?violet:gold,al)}});
}
function signalLights(c,t,i){
 const shot=signals[i-2], [cx,cy]=shot.center,R=shot.radius;
 const overall=i===2?ease((t-.35)/1.4):1;
 screen(c,()=>{
  flare(c,cx,cy,R*11,violet,.085*overall);flare(c,cx,cy,R*7,gold,.045*overall);
  for(let k=0;k<7;k++){
   const [dx,dy]=shot.points[k], x=cx+dx+Math.sin(t*1.0+k*1.3)*2.4,y=cy+dy+Math.cos(t*1.3+k*1.9)*2.1;
   const enter=i===2?ease((t-.35-k*.28)/.55):1,pulse=.84+.16*Math.sin(t*2.7+k*1.23),a=enter*pulse,sz=R*(.68+.13*Math.sin(k*2.2));
   flare(c,x,y,sz*5.2,gold,.36*a);flare(c,x,y,sz*2.2,core,.82*a);
   c.save();c.translate(x,y);let s=sz*.55;fill(c,[[0,-s],[s*.8,-s*.05],[0,s],[-s*.75,.05*s]],rgba(core,.96*a));
   fill(c,[[0,-s],[s*.8,-s*.05],[0,s*.14]],rgba([255,254,232],a));c.restore();
  }
 });
}
const words=[
 [.26,2.50,'EŠTE PRED',38,10,56,'ember',-2,false],
 [1.32,2.78,'CHVÍĽOU',42,19,68,'ember',-2,false],
 [2.78,4.40,'SME TU BOLI',36,11,53,'ember',-1,false],
 [3.42,4.40,'VŠETCI...',42,20,74,'ember',-3,false],
 [4.85,6.65,'NEMOHLI SME',25,8,56,'aegis',-2,false],
 [5.78,7.99,'ICH ZACHRÁNIŤ.',20,17,60,'aegis',-2,false],
 [8.52,10.22,'POČKAJTE.',18,9,71,'chrono',-2,false],
 [10.26,12.98,'STÁLE ICH',18,12,53,'chrono',-2,false],
 [11.0,12.98,'CÍTIM.',23,22,82,'chrono',-3,false],
 [13.66,15.95,'SÚ NAŽIVE?',59,5,63,'ember',-2,false],
 [16.12,18.75,'VŠETCI',5,52,68,'chrono',-2,false],
 [16.90,18.75,'SIEDMI.',7,62,94,'chrono',-3,false],
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.23*(1-ease(age/.58));const color=actor==='boss'?'#eec8ff':actor==='ember'?'#ffe9c9':actor==='aegis'?'#d4f8ff':'#ffe3e4';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.06,z*1.06);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}


function render(c,imgs,t){
 t=clamp(t,0,DURATION);let i=0;while(i<CUTS.length-2&&t>=CUTS[i+1])i++;
 const l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);
 c.save();const zoom=1.018+.034*ease(p);c.translate(W/2+(i%2?-1:1)*8*ease(p),H/2);c.scale(zoom,zoom);c.translate(-W/2,-H/2);
 c.drawImage(imgs[i],0,0,W,H);air(c,l,i);
 if(i>=2)signalLights(c,l,i);
 c.restore();drawText(c,t);
 const fade=t<.18?1-t/.18:t>18.68?(t-18.68)/.32:0;if(fade>0){c.fillStyle='rgba(0,0,0,'+clamp(fade)+')';c.fillRect(0,0,W,H)}
}
