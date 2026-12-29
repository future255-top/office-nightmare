const W=1672,H=941,DURATION=36,CUTS=[0,5,12,14.6,18,22,26,32,36];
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
function chargeR2(c,t,hero){
 const palm=[775,338],cx=710,cy=205;const grow=ease((t-.05)/2.65),pressure=ease((t-2.95)/.8),r=15+86*grow;
 const energy=.35+.58*grow+.07*Math.sin(t*7);
 const texture=ease((t-.35)/2.0);revealArt(c,hero,cx,cy,32+255*grow,35+244*grow,texture*.99);
 if(hero){ // Local animated rotation of the actual textured inner vortex, blended only inside the black core.
   for(const [rad,al] of [[53,.21],[41,.46],[28,.78]]){
    c.save();c.beginPath();c.arc(cx,cy,rad,0,TAU);c.clip();c.globalAlpha=al*texture;
    c.translate(cx,cy);c.rotate(-t*1.12);c.drawImage(hero,-cx,-cy,W,H);c.restore();
   }
   c.save();c.globalAlpha=.78*ease((t-2.6)/.7);c.drawImage(hero,0,0,W,H);c.restore();
 }
 // Projection on the palm and neighbouring finger facets, not a flat floating icon.
 screen(c,()=>{flare(c,palm[0]-9,palm[1]-5,115,VIOLET,grow*.36);flare(c,cx,cy,175+65*grow,VIOLET,energy*.39);softReflection(c,cx,cy+105,154,47,MAGENTA,grow*.15)});
 // Converging strands have distinct inclination, depth, and a direction of flow.
 for(let k=0;k<5;k++){let a=t*.78+k*TAU/5,phase=(t*.57+k*.179)%1,rad=228-90*grow;
 const pts=Array.from({length:34},(_,i)=>{let f=i/33,ang=a+f*2.35,dist=mix(rad, r*.8,ease(f));return[cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist*.64+(1-f)*Math.sin(a*.52)*35]});
 screen(c,()=>{filament(c,traceRange(pts,Math.max(0,phase-.31),Math.min(1,phase+.20)),1.6+grow*1.9,MAGENTA,(.24+.34*grow)*(1-.18*pressure)*(1-.33*texture));});
 }
 // Dense, irregular core: dark, refractive shell pieces instead of the previous bright rhombus.
 const particles=[];
 for(let k=0;k<20;k++){let a=k*2.399963+t*(.74+rand(k+8)*.21),inc=(rand(k+89)-.5)*1.6,rr=r*(.85+rand(k+34)*.36)*(1-pressure*.16);
 let z=Math.sin(a)*rr*Math.cos(inc),xx=cx+Math.cos(a)*rr,yy=cy+Math.sin(a)*rr*Math.sin(inc)*.83;
 particles.push({x:xx,y:yy,z,s:(5+rand(k+27)*18)*(.5+.5*grow),id:k,alpha:ease((t-.2-rand(k+18)*.9)/.65)*(.67+.33*grow)});}
 for(let o of particles.filter(o=>o.z<0).sort((a,b)=>a.z-b.z))shard3(c,o.x,o.y,o.z,o.s*.85,t,o.id,o.alpha*.82);
 c.save();const coreR=r*.63;c.globalAlpha=1-.98*texture;const core=c.createRadialGradient(cx-9,cy-12,0,cx,cy,coreR);core.addColorStop(0,'rgba(249,202,255,.92)');core.addColorStop(.14,'rgba(199,99,255,.96)');core.addColorStop(.38,'rgba(83,18,151,.9)');core.addColorStop(.68,'rgba(30,8,66,.94)');core.addColorStop(.91,'rgba(146,42,235,.73)');core.addColorStop(1,'rgba(164,78,246,0)');c.fillStyle=core;c.fillRect(cx-coreR,cy-coreR,2*coreR,2*coreR);c.restore();
 screen(c,()=>{for(let k=0;k<5;k++){let a=t*1.35+k*1.26,pts=Array.from({length:18},(_,j)=>{let b=a+j*.12;return[cx+Math.cos(b)*r*(.60+.09*Math.sin(j+k)),cy+Math.sin(b)*r*.46]});filament(c,pts,1.3,MAGENTA,.44*grow*(1-.82*texture))}flare(c,cx-7,cy-10,32,HOT,.45*grow)});
 for(let o of particles.filter(o=>o.z>=0).sort((a,b)=>a.z-b.z))shard3(c,o.x,o.y,o.z,o.s*.85,t,o.id,o.alpha*.86);
 // Thin electrical filaments contact the palm; most energy is above the hand.
 screen(c,()=>{for(let k=0;k<4;k++){let a=t*3+k*1.7,f=rand(k+8),p0=[palm[0]-19+k*10,palm[1]-5+Math.sin(a)*2],p3=[cx+Math.cos(a)*coreR*.68,cy+Math.sin(a)*coreR*.45];let pts=sampled(p0,[p0[0]+Math.sin(a)*22,p0[1]-21],[p3[0]+Math.cos(a)*21,p3[1]+21],p3,12);filament(c,pts,1.2+f*.9,MAGENTA,.3*grow)}});
 // Inward motes accelerate and disappear into the core in a controlled funnel.
 screen(c,()=>{for(let k=0;k<80;k++){let q=(t*(.33+rand(k+17)*.2)+rand(k+24))%1,a=rand(k+70)*TAU+t*.55+q*2.7,R=(240+rand(k+10)*60)*Math.pow(1-q,1.35)+coreR,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R*.68;let alpha=Math.sin(Math.PI*q)*(.12+.48*grow)*(.35+rand(k+57)*.65);streak(c,x,y,-Math.cos(a),-Math.sin(a)*.68,5+q*17, .50+rand(k+99)*1.3,MAGENTA,alpha)}})
}
function waveR2(c,t,fromX,fromY,endX,scale,strength=1){
 const p=ease(t),front=mix(fromX,endX,p),cy=mix(fromY,445,p),rad=mix(45,scale,p),amp=clamp(strength);
 const curve=(u,k=0)=>{let a=u*1.52;return [front-(1-Math.cos(a))*rad*.83-k*(19+37*p)+Math.sin(a*7+t*11)*4,cy+Math.sin(a)*rad]};
 screen(c,()=>{
 // Broad, light-diffracting sheets. The front is tessellated with irregular facets rather than a set of rings.
 for(let k=3;k>=0;k--){
  let n=17,pts=Array.from({length:n+1},(_,i)=>{let a=i/n*2-1;let pt=curve(a,k*.82);pt[0]+=(rand(i*17+k*26)-.5)*(8+13*p);pt[1]+=(rand(i*13+k*18)-.5)*12*p;return pt});
  let tails=pts.map(([x,y],i)=>[x-(38+100*p)*(0.55+.72*rand(i*81+k*15)),y+(rand(i*53+k*16)-.5)*(22+50*p)]);
  for(let n=0;n<pts.length-1;n++){
   const a=pts[n],b=pts[n+1],d=tails[n],e=tails[n+1],phase=.5+.5*Math.sin(n*.74-t*10+k*1.7),g=c.createLinearGradient(d[0],d[1],a[0]+.01,a[1]+.01);
   g.addColorStop(0,rgba(VIOLET,0));g.addColorStop(.21,rgba(VIOLET,.014*amp));g.addColorStop(.73,rgba(VIOLET,(.057+.066*phase)*amp));g.addColorStop(1,rgba(MAGENTA,(.14+.24*phase)*amp*(1-k*.13)));
   fill(c,[d,a,b],g);fill(c,[d,b,e],rgba(VIOLET,.044*phase*amp));
   if(phase>.56){const ps=[a,b,d];strip(c,ps,4.4, MAGENTA,.11*phase*amp);stroke(c,[a,b],rgba(MAGENTA,.31*phase*amp),1.8+p*1.4)}
  }
  if(k===0){strip(c,pts,31+22*p,VIOLET,.075*amp);strip(c,pts,13+6*p,MAGENTA,.15*amp);
  for(let n=0;n<5;n++){let q=(t*.77+n*.22)%1;filament(c,traceRange(pts,q-.13,q+.10),2.9+3.4*p,MAGENTA,Math.sin(Math.PI*q)*amp*.79)}}
 }
 // Fast asymmetric wisps along pressure gradient, glowing shard silhouettes, and debris with inertia.
 for(let k=0;k<16;k++){let a=rand(k+410)*2-1,span=.18+rand(k+99)*.35,p0=[front-(100+rand(k+21)*170)*p,cy+a*rad*.61],p3=curve(clamp((a+1)*.5+span)*2-1,rand(k+8)*2);const ps=sampled(p0,[p0[0]+35,p0[1]+18*Math.sin(t*7+k)],[p3[0]-45,p3[1]+25*Math.cos(k)],p3,20);filament(c,ps,.8+rand(k+9)*2.1,VIOLET,amp*(.10+.28*Math.sin(t*4+k)**2))}
 for(let k=0;k<76;k++){let q=(t*(1.07+rand(k+9)*.8)+rand(k+66))%1,u=rand(k+12)*2-1,[x,y]=curve(u, q*5);x-=q*100;y+=(rand(k+37)-.5)*(30+rad*.12);let a=Math.sin(Math.PI*q)*amp;streak(c,x,y,1,u*.30,8+rand(k+75)*37,.45+rand(k+91)*1.8,k%4?VIOLET:HOT,a*(.14+rand(k+109)*.57));}
 flare(c,front,cy,116+80*p,VIOLET,amp*.14);softReflection(c,front-80,850,210,25,MAGENTA,amp*.12);
 });
 for(let k=0;k<11;k++){let q=(t*1.08+rand(k+32))%1,u=rand(k+4)*2-1,[x,y]=curve(u,q*1.8);x+=q*34;y+=u*q*32;shard3(c,x,y,rand(k+12)*80-40,4+rand(k+5)*9,t*8,k+177,Math.sin(Math.PI*q)*amp*.58,VIOLET);}
}
const shieldMesh=(origin,growth,t)=>{
 // Convex cap with asymmetric perspective, all projected geometry lies in front of the palm.
 const [x,y]=origin,rows=12,cols=6,grid=[];
 for(let j=0;j<=rows;j++){
  const h=-1+2*j/rows,arc=Math.sqrt(Math.max(0,1-h*h));let row=[];
  for(let k=0;k<=cols;k++){
   let u=k/cols,dh=(j===0||j===rows||k===0||k===cols)?0:(rand(j*17+k*13)-.5)*.064;
   let px=x-growth*(22+arc*(56+u*204))+(k&&k<cols?growth*(rand(k*18+j*7)-.5)*13:0),py=y+growth*((h+dh)*365+(h*h)*21+17*u);
   row.push([px,py]);
  }grid.push(row)
 }
 return grid
};
function shieldR2(c,t,palm=[738,382],hero){
 let p=ease((t-.18)/2.38),start=ease(t/.45);if(start<.01)return;
 const texture=ease((t-.50)/2.36);
 if(hero){
  revealArt(c,hero,palm[0]-106*p,palm[1]+41*p,32+385*p,28+523*p,texture,W);
  c.save();c.globalAlpha=ease((t-2.75)/.85);c.drawImage(hero,0,0,W,H);c.restore();
  // Caustic energy appears on the actual curved painted shield, not on a duplicate wireframe.
  if(p>.45)screen(c,()=>{
   let e=ease((p-.45)/.55);
   const upper=sampled([445,465],[452,223],[646,51],[849,31],38),lower=sampled([445,465],[425,616],[519,774],[647,861],32);
   for(let j=0;j<3;j++){let q=((t-.6)*.52+j*.31+1)%1,amt=Math.sin(q*Math.PI)*e;
    filament(c,traceRange(upper,q-.17,q+.07),3.7,ICE,.6*amt);
    filament(c,traceRange(lower,q-.16,q+.10),3.3,ICE,.64*amt);
   }
   const beam=sampled([727,387],[638,379],[550,436],[459,465],27);
   let v=(t*.63)%1;filament(c,traceRange(beam,v-.19,v+.17),2.6,ICE,.6*e);
   flare(c,445,465,134,ICE,.29*e);softReflection(c,610,856,213,23,ICE,.16*e);
  });
 }
 // The focal node is at the centre of the open palm; forearm is outside the clip.
 c.save();c.beginPath();c.rect(0,0,palm[0]+11,H);c.clip();screen(c,()=>{
  flare(c,palm[0]-3,palm[1],46+28*p,ICE,.33*start);flare(c,palm[0]-4,palm[1],20+14*p,HOT,.93*start*(.75+.25*Math.sin(t*4)**2));
  for(let k=0;k<8;k++){let a=(k/(7)-.5)*2.1,phase=(t*.71+k*.16)%1,reach=18+70*p,ps=sampled([palm[0]-4,palm[1]+(k-3.5)*1.2],[palm[0]-reach*.3,palm[1]+22*Math.sin(a)],[palm[0]-reach*.71,palm[1]+Math.sin(a)*68*p],[palm[0]-reach,palm[1]+Math.sin(a)*110*p],18);filament(c,traceRange(ps,0,Math.min(1,phase+.2)),1.0+1.1*p,ICE,(.18+.26*p)*start)}
 });
 if(p>.015){
  const grid=shieldMesh(palm,p,t),edge=grid.map(row=>row[6]),back=grid.map(row=>row[0]);
  const outline=edge.concat(back.slice().reverse());
  c.save();path(c,outline);c.clip();c.globalAlpha=hero?Math.pow(1-texture,2):1;
  const base=c.createLinearGradient(palm[0]-280*p,palm[1],palm[0],palm[1]);base.addColorStop(0,rgba([39,170,231],.21*p));base.addColorStop(.43,rgba([39,110,178],.12*p));base.addColorStop(.85,rgba(ICE,.035*p));base.addColorStop(1,rgba(ICE,0));c.fillStyle=base;c.fillRect(0,0,W,H);
  for(let j=0;j<12;j++)for(let k=0;k<6;k++){
   const a=grid[j][k],b=grid[j][k+1],d=grid[j+1][k],e=grid[j+1][k+1],id=j*7+k;
   const distance=Math.abs(j-5.8)/6.0+k*.075,activation=ease((p-distance*.17)/.54),pulse=smoothpulse((t*.8-distance+.84)%1,.4,.15),a1=(.018+rand(id+5)*.105+.095*pulse)*p*activation;
   // Facets have individual material gradients and intermittent refractive highlights, no persistent dense wireframe.
   const grad=c.createLinearGradient(a[0],a[1],e[0]+.01,e[1]+.01);grad.addColorStop(0,rgba(ICE,a1*.23));grad.addColorStop(.53,rgba([66,157,221],a1*.68));grad.addColorStop(1,rgba(ICE,a1*1.25));fill(c,[a,b,e],grad);fill(c,[a,e,d],rgba([45,130,198],a1*.55));
   if(rand(id+54)>.52||pulse>.4){let lit=(.04+.43*pulse)*p*activation;stroke(c,[a,e,d],rgba(ICE,lit),.85+p*.65);if(pulse>.7)stroke(c,[a,e],rgba(HOT,.17*pulse*p),.85);}
  }
  screen(c,()=>{let pulse=(t*.42)%1;for(let j=0;j<4;j++){let v=(pulse+j*.22)%1,q=smoothpulse(v,.55,.31),ix=Math.floor(v*6);let col=grid.map(row=>row[ix]);filament(c,col,1.1+p*1.4,ICE,q*.22*p)}});
  c.restore();
  screen(c,()=>{if(!hero||texture<.53)filament(c,edge,2.1+3.1*p,ICE,.81*p*Math.pow(1-texture,2));flare(c,palm[0]-p*269,palm[1],145,ICE,.20*p);softReflection(c,palm[0]-108*p,palm[1]+365*p,137,19,ICE,.22*p);
   for(let k=0;k<38;k++){let q=(t*.43+rand(k+45))%1,h=rand(k+71)*2-1,arc=Math.sqrt(1-h*h),x=palm[0]-p*(22+arc*260)-q*34,y=palm[1]+h*365*p+Math.sign(h)*q*95;streak(c,x,y,-.4,Math.sign(h),3+q*15,.45+rand(k+88)*1.4,ICE,Math.sin(Math.PI*q)*p*.42)}
  });
 }
 c.restore()
}
const upperEdge=sampled([883,441],[925,255],[1250,95],[1605,117],43),lowerEdge=sampled([883,441],[801,563],[767,750],[798,789],30);
const violetUpper=sampled([875,445],[955,204],[697,51],[385,11],40),violetLower=sampled([875,445],[858,619],[662,761],[386,843],40);
function impactR2(c,t){
 const decay=Math.exp(-t*.46),kick=smoothpulse(t,.12,.19)+.34*smoothpulse(t,1.7,.3)+.19*smoothpulse(t,3.8,.45);
 const pulse=.50+.5*Math.sin(t*3.4)**2;
 screen(c,()=>{
  flare(c,882,438,258,ICE,.38*decay+.17*pulse);flare(c,880,438,140,MAGENTA,.48*decay+.13*pulse);flare(c,878,437,58,HOT,.83*decay+.20*pulse);
  // Only surface-aligned energy streams. No stray orbital circles or duplicate shield geometry.
  for(let j=0;j<3;j++){
   let q=(t*.33+j*.333)%1,len=.17;
   let a=(.17+.54*Math.sin(Math.PI*q))*(.64+.36*decay);
   let u=traceRange(upperEdge,q-len,q+.12),v=traceRange(lowerEdge,q-len,q+.12);
   strip(c,u,28,ICE,a*.13);strip(c,v,24,ICE,a*.12);filament(c,u,5.6,ICE,a);filament(c,v,4.3,ICE,a);
 }
 for(let i=0;i<6;i++){
   const q=(t*(.41+rand(i+3)*.10)+i*.17)%1,a=Math.sin(Math.PI*q)*(.45+.28*decay),len=.06+.12*rand(i+2);
   filament(c,traceRange(upperEdge,q-len,q+.07),2.2+rand(i)*2.2,ICE,a);
   filament(c,traceRange(lowerEdge,q-len,q+.10),1.6+rand(i+12)*1.2,ICE,a*.88);
   filament(c,traceRange(violetUpper,q-len,q+.08),2.4+rand(i+18)*1.6,MAGENTA,a*.9);
   filament(c,traceRange(violetLower,q-len,q+.08),2.2+rand(i+83)*1.4,MAGENTA,a*.64);
  }
  // Light travels from the real palm to the shield surface, left of the hand.
  const a=[1029,492],b=[930,495],ps=sampled(a,[1001,497],[958,475],b,20);
  let u=(t*.88)%1;filament(c,traceRange(ps,Math.max(0,u-.4),Math.min(1,u+.3)),2.3,ICE,.53);flare(c,a[0]-5,a[1],34,ICE,.32);
  // Ballistic trajectories diverted tangentially along the curved barrier; a few close bright ones and many faint background sparks.
  for(let k=0;k<106;k++){let speed=.4+rand(k+80)*.59,q=(t*speed+rand(k+24))%1,side=k%2?-1:1,dist=q*(210+rand(k+51)*280);
   let x=880-25+q*(side<0?140: -95)+(rand(k+54)-.5)*q*100,y=438+side*dist+Math.sin(q*2.4+k)*q*35;
   const a=Math.sin(Math.PI*q)*(1-q*.36)*(.26+.38*decay)*( .55+rand(k+7)*.45);
   streak(c,x,y,side<0?.55:-.45,side,7+rand(k+61)*22,.5+rand(k+11)*1.45,k%3?ICE:MAGENTA,a);
  }
  softReflection(c,811,811,215,36,ICE,.20*decay+.07*pulse);
 for(let k=0;k<14;k++){let q=(t*(.45+rand(k+9)*.30)+rand(k+78))%1,side=k%2?-1:1,dist=q*(180+rand(k+11)*370),x=877+(side<0?150:-85)*q+(rand(k+72)-.5)*50*q,y=439+side*dist;
  let a=Math.sin(Math.PI*q)*(.25+.32*decay);shard3(c,x,y,rand(k+11)*120-60,4+rand(k+81)*9,t*2,k+269,a,k%3?ICE:VIOLET);
 }
 });
 // Brief lighting kick follows the collision instead of an unrelated repeated flash.
 if(kick>.025)screen(c,()=>{flare(c,878,439,530,ICE,kick*.11);softReflection(c,1181,565,225,199,ICE,kick*.08)});
}
function afterR2(c,t){
 const decay=Math.exp(-t*.36);
 screen(c,()=>{
  const edge=sampled([365,-30],[131,185],[87,651],[176,941],40);
  for(let k=0;k<6;k++){let u=(t*.38+k*.18)%1;filament(c,traceRange(edge,u-.11,u+.14),1.8,ICE,Math.sin(u*Math.PI)*(.23+.25*decay))}
  // From each actual open palm to the barrier. No wrist effects.
  for(const [x,y] of [[345,315],[558,440]]){
   c.save();c.beginPath();c.rect(0,0,x+7,H);c.clip();flare(c,x-4,y,31,ICE,.17+.18*decay);
   let ps=sampled([x-6,y],[x-28,y+3],[x-58,y-13],[x-125,y-10],22);
   filament(c,traceRange(ps,0,Math.min(1,.42+decay*.52)),1.2,ICE,.16+.15*decay);c.restore()
  }
  for(let k=0;k<44;k++){let q=(t*.24+rand(k+42))%1,y=rand(k+36)*880,x=156+rand(k+81)*76+q*65;streak(c,x,y,-.3,-1,3+rand(k+12)*14,.45+rand(k+77)*1.0,ICE,Math.sin(Math.PI*q)*.35*decay)}
 });
}

function assemblyR2(c,imgs,t){
 const a=imgs[0],plate=imgs[8],reveal=ease((t-.18)/1.95);
 c.drawImage(plate,0,0,W,H);
 const poly=[[977,14],[1092,18],[1119,128],[1226,137],[1289,177],[1245,211],[1315,299],[1340,402],[1349,546],[1310,578],[1276,565],[1250,520],[1202,475],[1173,538],[1111,619],[1034,701],[986,656],[928,565],[872,501],[843,467],[824,517],[791,565],[754,574],[744,540],[768,460],[782,348],[828,242],[911,188],[952,146]];
 // Build the projection from the ground up in overlapping angled sections.
 c.save();path(c,poly);c.clip();c.globalAlpha=.16*reveal;c.drawImage(a,0,0,W,H);c.restore();
 c.save();path(c,poly);c.clip();let y=735-760*reveal;path(c,[[625,735],[1410,735],[1410,y+35],[1250,y-18],[1100,y+22],[965,y-28],[826,y+15],[625,y-20]]);c.clip();c.globalAlpha=ease((t-.2)/.75);c.drawImage(a,0,0,W,H);c.restore();
 c.save();c.globalAlpha=ease((t-1.42)/.76);c.drawImage(a,0,0,W,H);c.restore();
 const glowAlpha=Math.sin(Math.PI*clamp((t+.1)/2.45));
 for(let k=0;k<37;k++){
  const a=k*2.399963,prog=ease((t-rand(k+7)*.7)/1.63),bx=1037+(rand(k+5)-.5)*435,by=100+rand(k+59)*555;
  const dx=Math.cos(a)*(1-prog)*(150+rand(k+65)*290),dy=Math.sin(a)*(1-prog)*(100+rand(k+16)*240),sz=(6+rand(k+66)*22)*(1-.6*prog);
  let alpha=glowAlpha*(1-ease((prog-.85)/.15))*.88;
  shard3(c,bx+dx,by+dy,Math.sin(a)*110,sz,t,k+120,alpha);
  if(alpha>.025)screen(c,()=>streak(c,bx+dx,by+dy,-dx,-dy,23+sz*1.1,.7,VIOLET,alpha*.5));
 }
 screen(c,()=>{flare(c,1033,697,174,VIOLET,.30*reveal);flare(c,1033,253,118,MAGENTA,.18*reveal*(.75+.25*Math.sin(t*5)));});
}
const words=[
 [0.35,2.4,'NEKONEČNÉ',29,12,46,'boss',-3],[.85,2.4,'CHYBY.',34,19,65,'boss',2],
 [2.54,4.92,'PROTICHODNÉ',29,12,36,'boss',-3],[3.1,4.92,'ROZHODNUTIA.',28,19,40,'boss',2],
 [5.15,7.6,'NEPREDVÍDATEĽNÉ',7,11,45,'boss',-2],[5.8,7.6,'SPRÁVANIE.',10,18,63,'boss',2],
 [7.65,9.53,'ANALYZOVAL',9,23,54,'boss',-2],[8.04,9.53,'SOM VÁS.',12,32,61,'boss',2],
 [12.91,14.56,'ČO SI',25,9,52,'chronos',-4],[13.15,14.56,'ZAČ?',25,16,79,'chronos',2],
 [14.62,16.01,'OPRAVA.',5,13,72,'boss',-3],
 [16.03,17.97,'PROCES BUDE',5,46,46,'boss',1],[16.35,17.97,'DOKONČENÝ.',6,53,60,'boss',-3],
 [32.12,35.9,'AKO SOM TO',54,5,45,'aegis',-2],[32.94,35.9,'DOKÁZALA?',55,12,56,'aegis',-2],
 [22.12,24.25,'ZA',55,8,69,'aegis',-4],[22.36,24.25,'MŇA!',55,16,112,'aegis',1,true]
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.38*(1-ease(age/.48));const color=actor==='boss'?'#eec8ff':actor==='aegis'?'#d4f8ff':'#e9f5ff';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.17,z*1.17);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}
function render(c,imgs,t){
 t=clamp(t,0,36);let i=0;while(i<7&&t>=CUTS[i+1])i++;
 let l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);c.save();
 let shake=i===4?4.7*ease(l/.28)*Math.sin(l*22)*Math.exp(-l*.26):i===6?8.2*Math.exp(-l*1.4)*Math.sin(l*27)+2*Math.sin(l*17)*smoothpulse(l,1.7,.3):0;
 let zoom=1.019+(i===1?.085:.026)*ease(p);c.translate(W/2+shake,H/2+shake*.45);c.scale(zoom,zoom);c.translate(-W/2,-H/2);
 if(i===0)assemblyR2(c,imgs,l);
 else if(i===4){
  c.drawImage(imgs[9],0,0,W,H);
  let u=ease(l/3.45),front=mix(746,1170,u),cy=mix(277,445,u),rad=mix(45,420,u);
  // Progressively reveal rich painted wave material behind the true moving leading edge.
  for(let [d,al] of [[19,.15],[0,.32],[-22,.86]]){
    let curve=Array.from({length:25},(_,j)=>{let a=-1.52+3.04*j/24;return[front-(1-Math.cos(a))*rad*.83+d,cy+Math.sin(a)*rad]});
    c.save();path(c,[[0,0],[Math.max(0,front-rad),0],...curve,[Math.max(0,front-rad),H],[0,H]]);c.clip();c.globalAlpha=al*ease(l/.85);c.drawImage(imgs[4],0,0,W,H);c.restore();
  }
  waveR2(c,l/3.45,746,277,1170,385,.85);
  // Blend to the approved detailed final shockwave art as it reaches the heroes.
  c.save();c.globalAlpha=ease((l-2.6)/1.26);c.drawImage(imgs[4],0,0,W,H);c.restore();
  if(l>2.65)screen(c,()=>{let q=(l-2.5)/1.5;flare(c,1120,440,120,VIOLET,.12*ease(q));});
 }else{
  c.drawImage(imgs[i],0,0,W,H);
  if(i===1)screen(c,()=>{flare(c,1150,177,152,VIOLET,.10+.035*Math.sin(l*4));flare(c,1158,720,126,VIOLET,.10+.04*Math.sin(l*3))});
  if(i===3)chargeR2(c,l*4/3.4,imgs[10]);
  if(i===5){shieldR2(c,l,[733,387],imgs[11]); // near-side palm only; no effects originate from her forearm
     // A narrow moving highlight follows the already-painted incoming wave.
     screen(c,()=>{let arc=sampled([418,113],[638,330],[518,605],[263,729],36),q=(l*.47)%1;filament(c,traceRange(arc,q-.20,q+.10),2.5,MAGENTA,.43);flare(c,532,437,123,VIOLET,.13*ease(l/2));});
  }
  if(i===6)impactR2(c,l);
  if(i===7)afterR2(c,l);
 }
 // Sparse slow drifting background dust, no confetti-like large repeated diamonds.
 screen(c,()=>{for(let k=0;k<20;k++){let x=(rand(k+5+i*30)*W+l*(7+rand(k+10)*16))%W,y=(rand(k+220)*H-l*(4+rand(k+1)*11)+H*2)%H;streak(c,x,y,.2,-1,1.5+rand(k+17)*4,.35+rand(k+10)*.6,purple,.07+rand(k+20)*.20)}});
 c.restore();drawText(c,t);verdict(c,t);
 const fade=t<.18?1-t/.18:t>35.65?(t-35.65)/.35:0;if(fade>0){c.fillStyle='rgba(0,0,0,'+clamp(fade)+')';c.fillRect(0,0,W,H)}
}

function verdict(c,t){
 let a=t-9.68;if(a<0||t>=12)return;
 let strike=a-.5, fade=ease((12-t)/.24),hit=Math.exp(-Math.max(0,strike)*6)*ease(strike/.08);
 c.save();c.globalAlpha=fade;
 c.translate(447,360);c.rotate(-.048);
 c.save();c.globalAlpha*=ease(a/.16);c.font='700 92px OfficeObsidianFacets';c.textAlign='center';c.shadowColor='#080210';c.shadowBlur=15;c.fillStyle='#ebd8ff';c.fillText('VY STE',0,-55);c.restore();
 if(strike>0){
 let q=ease(strike/.19);c.globalAlpha*=q;
 c.translate(0,39+hit*7);c.scale(1+.26*(1-q),1+.26*(1-q));
 flare(c,0,0,465,[201,30,255],.42+.5*hit);
 for(let k=0;k<26;k++){let ang=rand(k+25)*TAU,r=1-Math.exp(-strike*(1.9+rand(k)*2)),x=Math.cos(ang)*(253+rand(k)*165)*r,y=Math.sin(ang)*(70+rand(k+7)*111)*r;shard3(c,x,y,44,4+rand(k+7)*11,strike*1.6,k+88,.8*(1-ease(strike/1.76)),MAGENTA)}
 c.font='700 184px OfficeObsidianFacets';c.textBaseline='middle';c.textAlign='center';
 let s='CHYBA!',w=c.measureText(s).width;c.scale(704/w,1);
 c.shadowColor='#420870';c.shadowBlur=22;c.fillStyle='#8c37ac';c.fillText(s,0,9);c.shadowBlur=0;
 c.fillStyle='#ffeaff';c.fillText(s,0,0);
 c.save();path(c,[[-w*.53,29],[-w*.15,8],[w*.07,14],[w*.52,-25],[w*.52,-19],[w*.07,21],[-w*.15,14],[-w*.53,37]]);c.clip();c.fillStyle='#6b1a96';c.fillText(s,0,0);c.restore();
 }
 c.restore()
}
