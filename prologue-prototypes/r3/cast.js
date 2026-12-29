const W=1672,H=941,DURATION=28,CUTS=[0,4,10,14,18,23,28];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const path=(c,p,close=true)=>{c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));if(close)c.closePath()};
function stroke(c,p,col,width,close=false){path(c,p,close);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function fill(c,p,col){path(c,p);c.fillStyle=col;c.fill()}
const purple=[197,95,255],blue=[77,224,255],white=[229,250,255];
const rgba=(rgb,a)=>'rgba('+rgb.join(',')+','+clamp(a)+')';
function glow(c,x,y,r,col,a){if(r<1||a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.24,rgba(col,a*.5));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function shard(c,x,y,s,a,col,angle){if(a<=0||s<.5)return;c.save();c.translate(x,y);c.rotate(angle);fill(c,[[0,-s],[s*.55,0],[0,s*.7],[-s*.4,0]],rgba(col,a));fill(c,[[0,-s],[s*.55,0],[0,s*.1]],rgba(white,a*.8));c.restore()}
function ring(c,x,y,rx,ry,col,a,angle=0,n=12){const pts=[];for(let i=0;i<n;i++){let p=i/n*TAU+angle;pts.push([x+Math.cos(p)*rx,y+Math.sin(p)*ry])}stroke(c,pts,rgba(col,a),2.6,true);stroke(c,pts,rgba(col,a*.16),13,true)}
function dust(c,t,i){for(let k=0;k<27;k++){let x=(rand(k+5+i*30)*W+t*(15+rand(k+10)*60))%W,y=(rand(k+220)*H-t*(10+rand(k+1)*25)+H*2)%H;shard(c,x,y,1.3+rand(k+17)*4, .11+rand(k+20)*.20,purple,t*.8+k)}}
// S07/S08 cinematic VFX R2. All positions are in the art's 1672×941 coordinate space.
const VIOLET=[178,76,255],MAGENTA=[238,117,255],ICE=[97,219,255],HOT=[238,244,255];
const expFall=(x,k)=>Math.exp(-x*x*k),smoothpulse=(x,center,width)=>expFall((x-center)/width,1);
function screen(c,fn){c.save();c.globalCompositeOperation='screen';fn();c.restore()}
function flare(c,x,y,r,col,a){
 if(r<.1||a<.002)return;
 c.save();const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,rgba(col,a*.73));g.addColorStop(.045,rgba(col,a*.64));g.addColorStop(.14,rgba(col,a*.31));g.addColorStop(.37,rgba(col,a*.12));g.addColorStop(.72,rgba(col,a*.025));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function cubic(p0,p1,p2,p3,t){let u=1-t;return [u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]}
function sampled(a,b,c,d,n=28){return Array.from({length:n+1},(_,i)=>cubic(a,b,c,d,i/n))}
function strip(c,pts,width,col,alpha,fall=true){
 // Tapered flexible plasma ribbon, smooth curved contour rather than a stroked polygon.
 if(alpha<.005||width<.1||pts.length<2)return;let L=[],R=[];
 for(let i=0;i<pts.length;i++){let p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],norm=Math.hypot(dx,dy)||1;
 const f=i/(pts.length-1),w=width*(fall?(.09+.91*Math.pow(Math.sin(Math.PI*f),.62)):1)*.5;L.push([p[0]-dy/norm*w,p[1]+dx/norm*w]);R.push([p[0]+dy/norm*w,p[1]-dx/norm*w])}
 fill(c,L.concat(R.reverse()),rgba(col,alpha));
}
function filament(c,pts,width,col,a){if(a<=.003)return;strip(c,pts,width*7,col,a*.035);strip(c,pts,width*3.2,col,a*.09);strip(c,pts,width*1.35,col,a*.34);strip(c,pts,width,col,a*.65);strip(c,pts,Math.max(.7,width*.22),HOT,a*.55)}
function traceRange(pts,u,v){let a=clamp(u),b=clamp(v);if(b<=a)return[];let n=pts.length-1;let lo=Math.floor(a*n),hi=Math.min(n,Math.ceil(b*n));return pts.slice(lo,hi+1)}
function streak(c,x,y,dx,dy,len,width,col,a){if(a<.003)return;let q=Math.hypot(dx,dy)||1,ux=dx/q,uy=dy/q;let p=[[x-ux*len,y-uy*len],[x-uy*width,y+ux*width],[x+ux*width*2,y+uy*width*2],[x+uy*width,y-ux*width]];fill(c,p,rgba(col,a));if(width>1.3)fill(c,[[x-ux*len*.46,y-uy*len*.46],[x-uy*width*.4,y+ux*width*.4],[x+ux*width,y+uy*width]],rgba(HOT,a*.72))}
function softReflection(c,x,y,rx,ry,col,a){
 c.save();c.translate(x,y);c.scale(1,ry/rx);flare(c,0,0,rx,col,a);c.restore()
}
const prismFaces=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[1,4,3],[1,3,2]];
function rot3(p,ax,ay,az){let [x,y,z]=p,c=Math.cos(ax),s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ay);s=Math.sin(ay);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(az);s=Math.sin(az);return[x*c-y*s,x*s+y*c,z]}
function shard3(c,x,y,z,s,t,id,alpha=1,col=VIOLET){
 if(alpha<.01)return;
 let ps=[[0,-s*1.5,0],[-s*.52,s*.38,-s*.34],[s*.46,s*.25,-s*.2],[s*.21,s*.6,s*.38],[-s*.32,s*.45,s*.28]].map(p=>rot3(p,t*(.7+rand(id+40))+.9*id,t*.91+id*.43,t*.66+id*1.19));
 let proj=ps.map(([a,b,d])=>{let k=1+(z+d)/410;return[x+a*k,y+b*k]});
 let fs=prismFaces.map((f,i)=>({f,i,z:f.reduce((v,k)=>v+ps[k][2],0)/3})).sort((a,b)=>a.z-b.z);
 for(let {f,i,z:zz} of fs){let pp=f.map(k=>proj[k]);let light=clamp(.19+(zz/s)*.38+rand(id*12+i)*.37),g=c.createLinearGradient(pp[0][0],pp[0][1],pp[1][0]+.01,pp[1][1]+.01);
 g.addColorStop(0,rgba([Math.round(col[0]*(.26+light*.50)),Math.round(col[1]*(.15+light*.47)),Math.round(col[2]*(.25+light*.64))],alpha*.93));
 g.addColorStop(1,rgba([12+Math.round(col[0]*light*.12),6+Math.round(col[1]*light*.15),27+Math.round(col[2]*light*.2)],alpha*.96));fill(c,pp,g);
 if(light>.38)stroke(c,[pp[0],pp[1]],rgba(col,alpha*light*.68),Math.max(.6,s*.042));
 if(light>.66)stroke(c,[pp[0],pp[2]],rgba(HOT,alpha*.29),Math.max(.5,s*.022));}
}
function revealArt(c,img,x,y,rx,ry,alpha,clipMax=W){
 if(!img||alpha<.004||rx<1||ry<1)return;
 c.save();c.beginPath();c.rect(0,0,clipMax,H);c.clip();
 for(let [scale,weight] of [[1.14,.12],[1.04,.25],[.96,.79]]){
   c.save();c.beginPath();c.ellipse(x,y,rx*scale,ry*scale,0,0,TAU);c.clip();c.globalAlpha=clamp(weight*alpha);c.drawImage(img,0,0,W,H);c.restore();
 }c.restore()
}
// S09/S10 VFX. Match-moving key plates supply the detailed material; moving lights,
// particles, geometry, and masks are independently time-driven.
const RED=[255,54,67],SCARLET=[255,92,102],COAL=[237,54,10],AMBER=[255,133,30],GOLD=[255,202,86],WHITEGOLD=[255,246,196];
const MATH=['Σ','Δt','∂','+','0','1','≠','x','∫','π','−','λ','∇','2','7','∞'];
// Coordinates of the illustrated palms, eyes and impact points (adjust per approved asset).
const A={lens:[1194,350],chron:[580,441],breachPalm:[910,474],breachHit:[482,387],emberClose:[450,829],emberPalm:[1108,515],flameTarget:[410,418],dissolve:[350,410]};
function mGlyph(c,s,x,y,sz,angle,a,col=RED,flip=false){
 if(a<.006||sz<2)return;c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
 c.font='600 '+sz+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=rgba(col,a);c.shadowBlur=sz*.26;c.shadowColor=rgba(col,a*.5);c.fillText(s,0,0);
 c.shadowBlur=0;c.fillStyle=rgba([255,207,204],a*.48);c.fillText(s,0,0);c.restore();
}
function sparkField(c,t,x,y,count,col,extent=100,dir=-1,power=1){
 for(let k=0;k<count;k++){let q=(t*(.33+rand(k+41)*.8)+rand(k+74))%1,d=(extent*.28+rand(k+88)*extent*.72)*q;
 let xx=x+dir*d+Math.sin(k*2.7+t*2)*q*22,yy=y+(rand(k+12)-.5)*d*.61-q*q*24;
 let a=Math.sin(Math.PI*q)*(.25+.75*rand(k+99))*power;
 streak(c,xx,yy,dir,(yy-y)/(d+10),4+q*(12+rand(k+22)*17),.47+rand(k+58)*1.32,col,a)
 }
}
function mathInsight(c,t){
 const [x,y]=A.lens,p=ease((t-.35)/2.3),f=.75+.25*Math.sin(t*3)**2;
 screen(c,()=>{
  flare(c,x,y,45,RED,.17*p*f);flare(c,x,y,15,SCARLET,.27*p);
  // Tiny inverted signs drift within the lens reflection; stay off skin and eye.
  c.save();c.beginPath();c.ellipse(x,y,31,20,-.06,0,TAU);c.clip();
  for(let k=0;k<8;k++){let q=(t*.32+rand(k+12))%1,xx=x-29+q*58,yy=y-16+rand(k+23)*31;
   mGlyph(c,MATH[k],xx,yy,7+rand(k+8)*5,.04,.48*p*Math.sin(Math.PI*q),SCARLET,true)}
  c.restore();
  // Numbers enter the field of vision rather than overlaying the hero's face.
  for(let k=0;k<13;k++){let q=(t*.22+rand(k+8))%1,xx=x-115-q*(130+rand(k+2)*120),yy=y+(rand(k+4)-.5)*(68+q*180);
   mGlyph(c,MATH[(k+3)%MATH.length],xx,yy,10+q*13,(rand(k+9)-.5)*.11,.16*p*Math.sin(Math.PI*q),RED);}
 })
}
function redPlanes(c,t,x,y,p){
 const planes=[];
 for(let k=0;k<7;k++){
  const q=(t*.37+k/7)%1,d=40+q*220*p,xx=x-d,yy=y+(rand(k+21)-.5)*88*p;
  const sz=(28+q*65)*p,z=Math.sin(k*1.6+t*.9)*100;
  const ps=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]].map(([u,v,w])=>rot3([u*sz,v*sz*.72,w],.35+k*.13,t*.75+k*.66,.17*Math.sin(k+t)));
  let pts=ps.map(([a,b,dz])=>[xx+a*(1+(dz+z)/550),yy+b*(1+(dz+z)/550)]);planes.push({pts,z,q,k});
 }
 for(const {pts,q,k} of planes.sort((a,b)=>a.z-b.z)){
  const a=Math.sin(Math.PI*q)*p,grad=c.createLinearGradient(pts[0][0],pts[0][1],pts[2][0]+.01,pts[2][1]+.01);
  grad.addColorStop(0,rgba(SCARLET,.09*a));grad.addColorStop(.7,rgba(RED,.025*a));grad.addColorStop(1,rgba(RED,.16*a));fill(c,pts,grad);
  for(let j=0;j<4;j++){let v=pts[j],w=pts[(j+1)%4];if(j===k%4||j===(k+1)%4)stroke(c,[v,w],rgba(SCARLET,.45*a),1.2)}
  mGlyph(c,MATH[(k+5)%MATH.length],pts[0][0]+5,pts[0][1]+5,12+q*12,0,.7*a,SCARLET)
 }
}
function mathCharge(c,t,key){
 const [x,y]=A.chron,p=ease(t/3.2),tex=ease((t-.45)/2.7),g=ease(t/.45);
 // Broad localized reveal of the painted red data geometry, leaving the matched model pose intact.
 revealArt(c,key,x-118*p,y+8*p,25+335*p,26+235*p,tex);
 c.save();c.globalAlpha=ease((t-3.7)/1.3);c.drawImage(key,0,0,W,H);c.restore();
 screen(c,()=>{
   flare(c,x-4,y,31+39*p,RED,.47*g);flare(c,x-12,y,17,WHITEGOLD,.33*p);
   const cx=x-105*p,cy=y-11*p;
   flare(c,cx,cy,160,RED,.11*p);redPlanes(c,t,x,y,.65*p);
   // Coherent streams in distinct depth layers: symbols accelerate out from palm.
   for(let k=0;k<32;k++){
    let q=(t*(.23+rand(k+22)*.33)+rand(k+44))%1,reach= 70+rand(k+88)*275;
    let xx=x-6-q*reach*p,yy=y+(rand(k+55)-.5)*(40+q*228)*p+Math.sin(q*5+k*.7)*9;
    let a=Math.sin(Math.PI*q)*g*(.28+rand(k+11)*.48);
    mGlyph(c,MATH[k%MATH.length],xx,yy,(9+rand(k+2)*21)*(.6+.4*q),.12*Math.sin(q*3+k),a,SCARLET);
    if(k%3===0)streak(c,xx+9,yy,-1,(yy-y)/(q*reach+25),8+q*13,.65,SCARLET,a*.42)
   }
   for(let k=0;k<5;k++){let q=(t*.55+k*.2)%1,ps=sampled([x-3,y],[x-75*p,y+(k-2)*12*p],[x-170*p,y+(k-2)*47*p],[x-280*p,y+(k-2)*70*p],25);filament(c,traceRange(ps,q-.23,q+.12),1.4+rand(k+2)*1.25,RED,.38*g*Math.sin(q*Math.PI))}
 });
}
function mathBreach(c,t){
 const [x,y]=A.breachPalm,[hx,hy]=A.breachHit,p=ease((t+.05)/.72),decay=Math.exp(-t*.46);
 screen(c,()=>{
  flare(c,hx,hy,210,RED,.24+decay*.22);flare(c,hx,hy,61,WHITEGOLD,.35*decay);flare(c,x-6,y,42,RED,.30*decay+.13);
  for(let i=0;i<6;i++){
   let q=(t*.6+i*.166)%1,ps=sampled([x-3,y],[mix(x,hx,.34),y+(i-3)*20],[mix(x,hx,.71),hy+(i-3)*22],[hx,hy],32);
   filament(c,traceRange(ps,q-.22,q+.16),1.9+rand(i+21)*2.9,RED,.62*Math.sin(Math.PI*q))
  }
  for(let k=0;k<31;k++){let q=(t*.75+rand(k+3))%1,xx=mix(x,hx,q),yy=mix(y,hy,q)+(rand(k+99)-.5)*36*Math.sin(Math.PI*q);
   mGlyph(c,MATH[k%MATH.length],xx,yy,10+rand(k+6)*18,.11*(rand(k+40)-.5),Math.sin(Math.PI*q)*.55,SCARLET)
  }
  // Cracks travel along the altered violet geometry, not through the blue shield.
  for(let k=0;k<10;k++){let a=rand(k+8)*TAU,len=p*(70+rand(k+56)*180),pts=[[hx,hy]];
    for(let j=1;j<=6;j++){let r=len*j/6;pts.push([hx+Math.cos(a+j*.19*Math.sin(k))*r,hy+Math.sin(a+j*.11)*r*.8])}
    let q=(t*.50+k*.117)%1;filament(c,traceRange(pts,q-.18,q+.17),1.3+2.6*rand(k+24),RED,Math.sin(Math.PI*q)*(.25+.37*decay))
  }
 });
 for(let k=0;k<32;k++){let q=(t*.56+rand(k+81))%1,a=rand(k+12)*TAU,d=q*(70+rand(k+93)*230),xx=hx+Math.cos(a)*d,yy=hy+Math.sin(a)*d*.78;shard3(c,xx,yy,rand(k+43)*100-50,3+rand(k+8)*11,t*2,k+300,Math.sin(Math.PI*q)*(.30+.35*decay),k%3?VIOLET:RED)}
}
function emberAwake(c,t){
 const [x,y]=A.emberClose,p=ease((t-.25)/2.1);
 screen(c,()=>{
 flare(c,x,y-5,104,AMBER,.20*p);flare(c,x,y-5,26,WHITEGOLD,.35*p);
 // Heat gathers above the palm in tiny rising embers, not across the forearm.
 for(let k=0;k<29;k++){let q=(t*.45+rand(k+52))%1,xx=x+(rand(k+33)-.5)*(15+q*70)+Math.sin(q*3+k)*7,yy=y-5-q*(25+rand(k+9)*80);
 streak(c,xx,yy,.12,-1,2+q*9,.4+rand(k+17)*.72,k%3?AMBER:GOLD,Math.sin(Math.PI*q)*p*.72)
 }
 })
}
function flameTongue(c,pts,width,col,a,seed,t){
 if(pts.length<2||width<1||a<.01)return;
 let L=[],R=[];for(let i=0;i<pts.length;i++){const f=i/(pts.length-1),p=pts[i],aa=pts[Math.max(0,i-1)],bb=pts[Math.min(pts.length-1,i+1)],dx=bb[0]-aa[0],dy=bb[1]-aa[1],n=Math.hypot(dx,dy)||1;
  let w=width*Math.pow(Math.sin(Math.PI*f),.78)*(.76+.24*Math.sin(f*12-t*9+seed))*.5;
  L.push([p[0]-dy/n*w,p[1]+dx/n*w]);R.push([p[0]+dy/n*w,p[1]-dx/n*w])
 }
 let a0=pts[0],a1=pts[pts.length-1],g=c.createLinearGradient(a0[0],a0[1],a1[0]+.01,a1[1]+.01);
 g.addColorStop(0,rgba(WHITEGOLD,a*.35));g.addColorStop(.24,rgba(GOLD,a*.65));g.addColorStop(.63,rgba(col,a*.35));g.addColorStop(1,rgba(COAL,0));fill(c,L.concat(R.reverse()),g);
}
function hotFlame(c,t,x,y,reach,p,alpha=1){
 if(reach<10||p<.01)return;
 screen(c,()=>{
  // Localized overlapping flame bodies, broad translucent motion, not wire circles.
  for(let k=0;k<11;k++){let ph=(t*(.58+rand(k+51)*.65)+rand(k+4))%1,a=(k-5)*.16,span=(60+reach*(.45+.50*ph))*p,spread=span*a*.65;
   let ps=sampled([x-4,y],[x-span*.28,y+Math.sin(t*6+k)*18*p],[x-span*.67,y+spread-span*.09+Math.sin(t*7+k*1.5)*50*p],[x-span,y+spread-span*.13-25-38*ph],19);
   flameTongue(c,ps,(20+rand(k+19)*70)*p,k%4?AMBER:COAL,(.14+.26*Math.sin(ph*Math.PI))*alpha,k,t);
   // moving inner heat highlights accent the textured flame, not replace it.
   let q=(ph+.12)%1;filament(c,traceRange(ps,q-.13,q+.10),1.4+rand(k+9)*2.7,GOLD,Math.sin(Math.PI*q)*(.18+.19*p)*alpha)
  }
  for(let k=0;k<118;k++){let q=(t*(.52+rand(k+91)*.85)+rand(k+82))%1,xx=x-5-q*reach*p*(.45+.55*rand(k+8)),yy=y-q*reach*p*.09+(rand(k+37)-.5)*q*reach*p*.61-q*q*(25+rand(k+4)*70);
   let a=Math.sin(Math.PI*q)*(.18+.67*rand(k+21))*alpha*p;
   streak(c,xx,yy,-1,-.38,4+q*(10+rand(k+61)*35),.45+rand(k+49)*1.46,k%4?AMBER:WHITEGOLD,a)
  }
  flare(c,x-10,y,95+p*45,AMBER,.38*p*alpha);flare(c,x-8,y,31+p*16,WHITEGOLD,.68*p*alpha);
  softReflection(c,x-reach*.45,851,190,38,AMBER,.12*p*alpha)
 })
}
function fireChargeCast(c,t,key){
 const[x,y]=A.emberPalm,[tx,ty]=A.flameTarget;
 const charge=ease((t+.03)/1.35),launch=ease((t-1.10)/2.75),reach=Math.abs(x-tx)+180;
 // At first the texture is revealed only near the palm, then the advancing mask expands leftward with the flame front.
 // Paint a warm halo at source and separate rising embers while the spell gathers.
 screen(c,()=>{flare(c,x-5,y,82,AMBER,.30*charge);flare(c,x-7,y,22+10*charge,WHITEGOLD,.73*charge);sparkField(c,t,x-8,y,33,GOLD,72+40*charge,-1,charge*.77)});
 const q=ease((t-.22)/3.62);
 revealArt(c,key,x-(reach*.45)*launch,y-20*launch,24+reach*.75*launch+57*charge,35+285*launch,ease((t-.3)/1.5),W);
 c.save();c.globalAlpha=ease((t-3.72)/.83);c.drawImage(key,0,0,W,H);c.restore();
 hotFlame(c,t,x,y,reach,Math.max(.15*charge,launch),.9);
 if(launch>.25)screen(c,()=>{flare(c,tx,ty,195,AMBER,.21*launch);softReflection(c,tx+90,830,260,34,COAL,.20*launch);});
}
function dissolveProjection(c,t,base,after){
 const[x,y]=A.dissolve,vanish=ease((t-1.2)/2.85),kick=Math.exp(-t*1.1),afterStrength=ease((t-2.85)/1.85);
 // Cut to the authored aftermath, moving the fading projection's silhouette and light instead of leaving a static boss.
 c.drawImage(base,0,0,W,H);
 revealArt(c,after,x,y,180+540*vanish,200+510*vanish,vanish,W);
 c.save();c.globalAlpha=afterStrength;c.drawImage(after,0,0,W,H);c.restore();
 screen(c,()=>{
  flare(c,x,y,470,AMBER,.40*kick);flare(c,x,y,125,WHITEGOLD,.47*kick);flare(c,x,y,240,MAGENTA,.19*(1-vanish));
  // Hot gases curl away after the impact; force declines, embers rise.
  for(let k=0;k<11;k++){let ph=(t*.66+k*.16)%1,side=k%2?-1:1,span=ph*(110+rand(k+33)*375),xx=x-span,yy=y+side*span*.42-ph*80;
    const ps=sampled([xx+40,yy+22],[xx+12,yy],[xx-18,yy-28],[xx-span*.16,yy-38],15);
    flameTongue(c,ps,10+rand(k+8)*27,AMBER,Math.sin(ph*Math.PI)*(.16+.27*kick)*(1-vanish*.7),k,t)
  }
  for(let k=0;k<105;k++){let q=(t*(.32+rand(k+8)*.46)+rand(k+9))%1,a=rand(k+12)*TAU,rr=q*(120+rand(k+44)*465),xx=x+Math.cos(a)*rr*.74-q*35,yy=y+Math.sin(a)*rr*.66-q*q*145;
   let al=Math.sin(Math.PI*q)*( .42+.5*kick)*(1-vanish*.74);streak(c,xx,yy,Math.cos(a),Math.sin(a)-.45,7+rand(k+23)*34,.4+rand(k+65)*1.5,k%4?AMBER:MAGENTA,al)
  }
 });
 // Angular dark violet facets physically fly from the projection and vanish into embers.
 for(let k=0;k<40;k++){let start=.10+rand(k+62)*1.1,age=t-start;if(age<0)continue;let q=age/3.3;if(q>=1)continue;let xx=x+(rand(k+68)-.5)*260+q*(rand(k+77)-.68)*510,yy=y+(rand(k+17)-.5)*510-q*(80+rand(k+41)*170)+q*q*120;
   shard3(c,xx,yy,rand(k+91)*180-90,(6+rand(k+11)*23)*(1-.6*q),age*2.4,k+460,ease(q/.09)*(1-ease((q-.58)/.42))*.91,k%4?VIOLET:AMBER);
 }
}

const words=[
 [.04,3.95,'VIDÍM',14,12,70,'chrono',-3,false],
 [.64,3.95,'JEHO',17,23,52,'chrono',-2,false],
 [.99,3.95,'PRAVIDLÁ...',12,30,66,'chrono',-2,false],
 [4.08,9.76,'A DOKÁŽEM',34,5,50,'chrono',-2,false],
 [4.86,9.76,'ICH',34,13,50,'chrono',-3,false],
 [5.45,9.76,'ZMENIŤ.',41,12,62,'chrono',-3,true],
 [14.32,17.78,'VRÁŤ',17,16,86,'ember',-4,false],
 [15.55,17.78,'ICH.',23,30,72,'ember',-3,false],
 [18.2,21.13,'VRÁŤ',56,12,84,'ember',-4,true],
 [19.25,21.13,'ICH!',61,25,116,'ember',-3,true],
 [23.16,25.25,'NEOČAKÁVANÁ',8,8,54,'boss',-3,false],
 [23.82,25.25,'ODCHÝLKA.',10,18,69,'boss',-3,true],
 [25.43,27.75,'BUDE',10,10,57,'boss',-2,false],
 [26.04,27.75,'ODSTRÁNENÁ.',8,20,69,'boss',-2,true],
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.38*(1-ease(age/.48));const color=actor==='boss'?'#eec8ff':actor==='ember'?'#ffe9c9':'#ffe3e4';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.06,z*1.06);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}

function render(c,imgs,t){
 t=clamp(t,0,DURATION);let i=0;while(i<CUTS.length-2&&t>=CUTS[i+1])i++;
 let l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);c.save();
 let shake=i===2?7.2*Math.exp(-l*1.7)*Math.sin(l*29):i===4?4.7*smoothpulse(l,1.3,.65)*Math.sin(l*29):i===5?9.5*Math.exp(-l*1.75)*Math.sin(l*28):0;
 let zoom=1.023+.058*ease(p);c.translate(W/2+shake,H/2+shake*.45);c.scale(zoom,zoom);c.translate(-W/2,-H/2);
 if(i===0){c.drawImage(imgs[0],0,0,W,H);mathInsight(c,l)}
 if(i===1){c.drawImage(imgs[6],0,0,W,H);mathCharge(c,l,imgs[1])}
 if(i===2){c.drawImage(imgs[2],0,0,W,H);mathBreach(c,l)}
 if(i===3){c.drawImage(imgs[3],0,0,W,H);emberAwake(c,l)}
 if(i===4){c.drawImage(imgs[7],0,0,W,H);fireChargeCast(c,l,imgs[4])}
 if(i===5){dissolveProjection(c,l,imgs[5],imgs[8])}
 screen(c,()=>{for(let k=0;k<16;k++){let x=(rand(k+5+i*30)*W+l*(7+rand(k+10)*16))%W,y=(rand(k+220)*H-l*(4+rand(k+1)*11)+H*2)%H;streak(c,x,y,.2,-1,1.5+rand(k+17)*4,.35+rand(k+10)*.6,purple,.07+rand(k+20)*.20)}});
 c.restore();drawText(c,t);
 const fade=t<.18?1-t/.18:t>27.65?(t-27.65)/.35:0;if(fade>0){c.fillStyle='rgba(0,0,0,'+clamp(fade)+')';c.fillRect(0,0,W,H)}
}
