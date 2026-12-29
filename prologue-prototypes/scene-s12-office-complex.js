const W=1672,H=941,DURATION=18,CUTS=[0,2.7,5.4,8.1,12.4,18];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const path=(c,p,close=true)=>{c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));if(close)c.closePath()};
function stroke(c,p,col,width,close=false){path(c,p,close);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function fill(c,p,col){path(c,p);c.fillStyle=col;c.fill()}
const purple=[197,95,255],blue=[77,224,255],white=[229,250,255];
const rgba=(rgb,a)=>'rgba('+rgb.join(',')+','+clamp(a)+')';
function glow(c,x,y,r,col,a){if(r<1||a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.24,rgba(col,a*.5));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function shard(c,x,y,s,a,col,angle){if(a<=0||s<.5)return;c.save();c.translate(x,y);c.rotate(angle);fill(c,[[0,-s],[s*.55,0],[0,s*.7],[-s*.4,0]],rgba(col,a));fill(c,[[0,-s],[s*.55,0],[0,s*.1]],rgba(white,a*.8));c.restore()}
// Cinematic VFX primitives. All positions are in the art's 1672×941 coordinate space.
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

// S12 – corruption of the actual office rooms, Architect's return.
// Local anchor coordinates are in the original 1672x941 illustration space.
// Paths and glowing prison centers are adjusted to the finalized artwork.
const rooms=[
 {glows:[[1040,329,138],[1400,331,138],[560,695,110]],cracks:[[[0,915],[270,843],[327,793],[364,729],[491,723],[564,702],[565,660],[778,617],[798,594],[875,566],[939,565],[975,529],[1079,503]],[[700,16],[782,43],[863,44],[889,99],[947,121],[1015,143],[1055,163]]]},
 {glows:[[800,450,190],[107,445,115],[1190,848,125]],cracks:[[[0,879],[167,826],[287,808],[349,768],[529,720],[650,682],[752,665],[800,657]],[[340,331],[375,325],[400,301],[480,276],[519,246],[546,196],[574,176],[588,140],[600,111]],[[1665,925],[1285,868],[1180,845],[1017,805],[779,796],[736,756],[631,730]]]},
 {glows:[[841,505,158],[423,780,105],[1270,787,90]],cracks:[[[600,935],[690,910],[752,848],[960,786],[1030,779],[1129,745],[1070,718],[980,690],[935,671],[842,651]],[[242,304],[251,392],[345,459],[351,524],[410,560],[424,613],[460,650],[425,777]]]}
];
const bossAnchors={formation:[1110,407],formChest:[1109,377],face:[1160,218],chest:[1155,740]};
function samplePolyline(ps){let out=[];for(let i=0;i<ps.length-1;i++){let a=ps[i],b=ps[i+1],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/15));for(let j=0;j<n;j++)out.push([mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)])}return out.concat([ps[ps.length-1]])}
function roomVFX(c,t,i){
 const z=rooms[i];screen(c,()=>{
  for(let k=0;k<z.glows.length;k++){const[x,y,r]=z.glows[k],p=.5+.5*Math.sin(t*2.7+k*1.8);flare(c,x,y,r,VIOLET,.12+.055*p);}
  for(let k=0;k<z.cracks.length;k++){const ps=z.cracks[k],line=samplePolyline(ps);const u=(t*.33+k*.47)%1;filament(c,traceRange(line,u-.10,u+.075),2.6,VIOLET,.45*Math.sin(Math.PI*u));}
  if(i===2){for(const [k,[x,y]] of [[475,362],[495,505],[536,385],[536,514],[1253,404],[1217,523],[1233,476]].entries())flare(c,x,y,7,[85,207,255],.37*(.35+.65*Math.sin(t*(3+k*.8)+k)**8));}
  for(let k=0;k<26;k++){const x=(rand(k+5+i*30)*W+t*(2+rand(k+9)*12))%W,y=(rand(k+20+i*52)*H-t*(6+rand(k+4)*15)+H*2)%H;streak(c,x,y,.25,-1,1+rand(k+8)*5,.35+rand(k+7)*.7,MAGENTA,.065+rand(k+55)*.17);}
 });
 // A few suspended material facets, distinct from the captured people.
 for(let k=0;k<7;k++){const x=rand(k+45+i*11)*W,y=H*(.07+.19*rand(k+i*12))+Math.sin(t*1.05+k)*8;
  shard3(c,x,y,rand(k+69)*100-40,4+rand(k+7)*8,t*.55,k+51+i*15,.28,VIOLET);}
}
function reform(c,t,key){
 const [x,y]=bossAnchors.formation,[cx,cy]=bossAnchors.formChest,g=ease(t/2.75);
 const reveal=ease((t-.05)/2.45);revealArt(c,key,x,y-50*reveal,35+440*reveal,45+490*reveal,ease((t-.05)/1.20),W);
 c.save();c.globalAlpha=ease((t-2.10)/1.0);c.drawImage(key,0,0,W,H);c.restore();
 screen(c,()=>{
  flare(c,x,y,280,VIOLET,.07+.17*g);flare(c,cx,cy,150,MAGENTA,.11*g);
  for(let k=0;k<20;k++){let q=((t*.40+rand(k+38))%1),a=rand(k+24)*TAU,rad=(1-q)*(140+rand(k+78)*300);let xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad*.82;streak(c,xx,yy,-Math.cos(a),-Math.sin(a),5+q*18,.6+rand(k+21)*.65,VIOLET,Math.sin(Math.PI*q)*.47);}
  for(let k=0;k<5;k++){let a=rand(k+11)*TAU,rad=120+rand(k+15)*230;let ps=sampled([x+Math.cos(a)*rad,y+Math.sin(a)*rad*.8],[x+Math.cos(a+.48)*rad*.8,y+Math.sin(a+.48)*rad*.6],[x+Math.cos(a+.7)*rad*.4,y+Math.sin(a+.7)*rad*.3],[cx,cy],30);let q=(t*.47+k*.21)%1;filament(c,traceRange(ps,q-.17,q+.07),1.6,VIOLET,.39*Math.sin(Math.PI*q));}
 });
 for(let k=0;k<28;k++){
  const start=rand(k+20)*1.3,age=t-start;if(age<0)continue;const q=clamp(age/(1.35+rand(k+74)*1.9)),e=ease(q),a=rand(k+13)*TAU,rad=180+rand(k+72)*330;
  const xx=x+Math.cos(a+e*.72)*(rad*(1-e)+rad*.12),yy=y+Math.sin(a+e*.72)*(rad*(1-e)+rad*.12)*.76;
  const alpha=ease(age/.30)*(1-ease((q-.78)/.22))*.7;shard3(c,xx,yy,90*(1-e)-30,5+rand(k+8)*17,t*1.3,k+900,alpha,VIOLET);
 }
 screen(c,()=>{flare(c,cx,cy,100,MAGENTA,.20*g*(.85+.15*Math.sin(t*4)));softReflection(c,cx,830,225,38,VIOLET,.12*g);});
}
function bossPresence(c,t){
 const [x,y]=bossAnchors.face,[cx,cy]=bossAnchors.chest,f=.75+.25*Math.sin(t*2.1)**2;
 // Keep the familiar silhouette; subtle faceted, spatial debris and living light.
 screen(c,()=>{flare(c,x,y,125,VIOLET,.12*f);flare(c,cx,cy,156,MAGENTA,.21*f);for(let k=0;k<18;k++){let q=(t*.24+rand(k+3))%1,a=rand(k+16)*TAU,d=130+rand(k+72)*230+q*38;streak(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d*.75,.25,-1,4+rand(k+1)*9,.6,MAGENTA,Math.sin(Math.PI*q)*.27);}});
 for(let k=0;k<14;k++){let a=rand(k+5)*TAU+t*.10,d=135+rand(k+6)*240;shard3(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.73,rand(k+37)*120-60,4+rand(k+15)*9,t*.85,k+610,.34,VIOLET)}
}
const words=[
 [8.36,10.38,'TENTO PRIESTOR',8,12,56,'boss',-2,false],
 [9.58,12.12,'UŽ NEPATRÍ',8,22,66,'boss',-2,false],
 [10.55,12.12,'VÁM.',9,34,94,'boss',-3,true],
 [12.56,13.95,'KAŽDÁ MIESTNOSŤ.',7,12,65,'boss',-2,false],
 [13.96,15.10,'KAŽDÝ PROCES.',9,22,78,'boss',-2,false],
 [15.10,16.18,'KAŽDÉ PRAVIDLO.',7,31,70,'boss',-2,false],
 [16.18,17.80,'VŠETKO BUDE',7,12,66,'boss',-2,false],
 [16.73,17.80,'PREPÍSANÉ.',7,24,90,'boss',-3,true],
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.30*(1-ease(age/.42));const color=actor==='boss'?'#eec8ff':actor==='ember'?'#ffe9c9':actor==='aegis'?'#d4f8ff':'#ffe3e4';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.06,z*1.06);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}



function render(c,imgs,t){
 t=clamp(t,0,DURATION);let i=0;while(i<CUTS.length-2&&t>=CUTS[i+1])i++;
 const l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);c.save();
 const zoom=i<3?1.030+.076*ease(p):1.022+.046*ease(p),pan=i===0?13:i===1?-15:i===2?10:i===3?-6:4,shake=i===3?1.7*Math.sin(l*12)*Math.exp(-l):0;
 c.translate(W/2+pan*ease(p)+shake,H/2);c.scale(zoom,zoom);c.translate(-W/2,-H/2);c.drawImage(imgs[i===3?5:i],0,0,W,H);
 if(i<3)roomVFX(c,l,i);else if(i===3)reform(c,l,imgs[3]);else bossPresence(c,l);
 c.restore();drawText(c,t);
 const fade=t<.18?1-t/.18:t>17.72?(t-17.72)/.28:0;if(fade>0){c.fillStyle='rgba(0,0,0,'+clamp(fade)+')';c.fillRect(0,0,W,H)}
}
