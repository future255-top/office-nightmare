const W=1672,H=941,DURATION=25,CUTS=[0,4.0,9.0,13.2,17,25];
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

const words=[
 [.02,2.77,'PRI ÚTOKU',5,17,54,'chrono',-2],
 [.42,2.77,'SA JEHO KÓD',4,26,52,'chrono',-2],
 [1.12,2.77,'VPÍSAL DO NÁS.',4,35,48,'chrono',-2],
 [2.83,5.46,'TERAZ AJ MY',4,18,53,'chrono',-2],
 [3.38,5.46,'DOKÁŽEME MENIŤ',4,27,45,'chrono',-2],
 [4,5.46,'REALITU.',5,35,74,'chrono',-3,true]
];
const routes=[
 [[882,624],[751,435],[935,482],[898,363],[255,60,67]],
 [[882,624],[1104,339],[1175,445],[1259,337],[255,156,40]],
 [[882,624],[1190,513],[1184,734],[1393,711],[63,222,255]]
];
function render(c,imgs,t){
 c.save();let p=ease(t/5.5),z=1.094-.074*p;
 c.translate(836-16*(1-p),470-24*(1-p));c.scale(z,z);c.translate(-836,-470);
 c.drawImage(imgs[0],0,0,W,H);
 const g=c.createLinearGradient(0,0,685,0);g.addColorStop(0,'#08051477');g.addColorStop(.63,'#0a052a66');g.addColorStop(1,'#09061900');c.fillStyle=g;c.fillRect(0,0,690,H);
 screen(c,()=>{
 for(let [j,[a,b,d,e,col]] of routes.entries()){
 let path=sampled(a,b,d,e,65),q=(t*.58+.33*j)%1;
 filament(c,traceRange(path,q-.24,q),4,col,.83);
 let [x,y]=cubic(a,b,d,e,q);flare(c,x,y,98,col,.65*Math.sin(q*Math.PI));flare(c,...e,155,col,.2+.43*smoothpulse(q,.89,.16));
 }
 flare(c,882,624,290,MAGENTA,.28+.44*Math.sin(3*t)**2);
 for(let j=0;j<21;j++){let q=(rand(j)+t*.27)%1,a=j*2.39+t*.18,r=70+q*270;streak(c,882+r*Math.cos(a),624+Math.sin(a)*r*.77,Math.cos(a),Math.sin(a),11,1.3,HOT,.55*Math.sin(q*Math.PI))}
 });
 for(let n=0;n<12;n++){let a=n*2.4+t*.26,d=184+rand(n)*100;shard3(c,880+Math.cos(a)*d,625+Math.sin(a)*d*.68,n*10,5+rand(n+78)*9,t,n,.65,VIOLET)}
 c.restore();kinetic(c,t,words);
}
