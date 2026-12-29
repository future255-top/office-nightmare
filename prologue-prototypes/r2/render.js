const W=1672,H=941,DURATION=27,CUTS=[0,5,9,14,19,23,27];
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

// Crystal prisons: authored facet coordinates projected into the matching plates.
const cages=[
 [[450,465,156,407],[860,472,100,283]],
 [[332,457,133,358],[685,483,105,275],[1088,490,106,267],[1452,465,138,368]],
 [[534,455,194,438]],
 [[1280,461,180,422]],
 [],
 [[760,346,75,143],[1055,329,32,85],[1183,326,15,51]]
];
function cageLight(c,t,i){
 screen(c,()=>{
  for(let k=0;k<cages[i].length;k++){
   let [x,y,rx,ry]=cages[i][k],p=.52+.48*Math.sin(t*1.65+k*1.7)**2;
   flare(c,x,y,rx*1.45,VIOLET,.11*p);softReflection(c,x,y+ry*.95,rx*1.03,ry*.08,MAGENTA,.24*p);
   // Highlights crawl along irregular, faceted edges, not a floating outline.
   const edge=[[x,y-ry],[x-rx*.82,y-ry*.59],[x-rx*.91,y+ry*.13],[x-rx*.45,y+ry*.67],[x,y+ry],[x+rx*.60,y+ry*.51],[x+rx*.94,y-ry*.14],[x+rx*.64,y-ry*.68],[x,y-ry]];
   for(let j=0;j<edge.length-1;j++){
    const q=(t*.57+k*.19+j*.138)%1, a=Math.pow(Math.sin(Math.PI*q),9)*(.52+.45*p);
    let [ax,ay]=edge[j],[bx,by]=edge[j+1],m=.35+.44*q;
    const px=mix(ax,bx,m),py=mix(ay,by,m),dx=(bx-ax),dy=(by-ay);
    filament(c,[[px-dx*.09,py-dy*.09],[px,py],[px+dx*.22,py+dy*.22]],1.25,MAGENTA,a);flare(c,px,py,rx*.26,MAGENTA,.12*a);
   }
  }
  for(let j=0;j<20;j++){let q=(t*.17+rand(j+18))%1,x=(rand(j+21+i*17)*W+t*(2+rand(j+11)*9))%W,y=(rand(j+57)*H-q*110+H)%H;streak(c,x,y,.28,-1,3+rand(j+12)*7,.55,MAGENTA,.10*Math.sin(q*Math.PI));}
 });
}
function clock(c){
 // 09:55; preserve the baked circular frame while correcting its hands.
 c.save();c.translate(1287,205);c.scale(.87,1);c.beginPath();c.arc(0,0,45,0,TAU);c.fillStyle='#b8a7ae';c.fill();
 for(let j=0;j<12;j++){let a=j*TAU/12-Math.PI/2;stroke(c,[[Math.cos(a)*39,Math.sin(a)*39],[Math.cos(a)*43,Math.sin(a)*43]],'#554651',1.8);}
 const a=9.9167/12*TAU-Math.PI/2,b=55/60*TAU-Math.PI/2;stroke(c,[[0,0],[Math.cos(a)*27,Math.sin(a)*27]],'#322933',3.2);stroke(c,[[0,0],[Math.cos(b)*37,Math.sin(b)*37]],'#392c39',2.2);c.restore();
}
function impact(c,t){
 const x=1131,y=466,age=Math.max(0,t-.65),e=Math.exp(-age*3.2),hit=e*ease((t-.49)/.14);
 screen(c,()=>{flare(c,x,y,135,MAGENTA,.92*hit);flare(c,x,y,44,HOT,.84*hit);
 for(let j=0;j<12;j++){let a=rand(j+71)*TAU,r=(24+rand(j+81)*155)*age,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.9;streak(c,px,py,Math.cos(a),Math.sin(a),5+rand(j+13)*22,1.3,HOT,hit*.9);}
 });
 for(let j=0;j<10;j++){let a=rand(j+400)*TAU,r=(30+rand(j+500)*160)*age;shard3(c,x+Math.cos(a)*r,y+Math.sin(a)*r+55*age*age,40+rand(j)*40,4+rand(j+50)*10,age*3,j+43,hit*.75,VIOLET)}
}
function monitor(c,t){
 c.save();path(c,[[318,164],[1350,136],[1350,606],[318,616]]);c.clip();c.transform(1,-.027,0,.92,345,165);
 c.font='600 35px PrologMono';c.fillStyle='#cc9bff';c.globalAlpha=ease(t/.48);c.fillText('> EXECUTION STATUS',30,65);
 stroke(c,[[30,90],[925,90]],'#704697',2);
 const rows=[['HUMAN VARIABLES:','10'],['CONTAINED:','7'],['UNRESOLVED:','3']];
 for(let i=0;i<3;i++){let p=ease((t-.4-i*.64)/.2),y=166+i*99;c.globalAlpha=p;c.fillStyle='#e2d4ff';c.font='500 43px PrologMono';c.fillText(rows[i][0],30,y);c.font='600 67px PrologMono';c.fillStyle=i===2?'#ffd3c6':'#d69bff';c.fillText(rows[i][1],747,y+6);}
 c.globalAlpha=.72*ease((t-2.2)/.4);c.font='30px PrologMono';c.fillStyle='#ba85e3';c.fillText('> CONTAINMENT ACTIVE',30,459);c.restore();
}
const words=[
 [9.18,11.27,'POMÔŽTE NÁM!',7,10,74,'ember',-2,false],
 [11.4,13.85,'CHYŤ SA',57,11,65,'aegis',-2,false],
 [12.1,13.85,'MA!',65,19,86,'aegis',-2,false]
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.23*(1-ease(age/.58));const color=actor==='boss'?'#eec8ff':actor==='ember'?'#ffe9c9':actor==='aegis'?'#d4f8ff':'#ffe3e4';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.06,z*1.06);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}



function render(c,imgs,t){
 t=clamp(t,0,DURATION);let i=0;while(i<CUTS.length-2&&t>=CUTS[i+1])i++;
 const l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);
 c.save();let impulse=i===3&&l>.58?Math.sin((l-.58)*33)*Math.exp(-(l-.58)*5)*7:0;
 const z=1.02+.075*ease(p);c.translate(W/2+(i%2?-1:1)*9*ease(p)+impulse,H/2+impulse*.36);c.scale(z,z);c.translate(-W/2,-H/2);
 c.drawImage(imgs[i],0,0,W,H);if(i===1)clock(c);if(i!==4){cageLight(c,l,i);for(let j=0;j<16;j++){let q=(rand(j+3)+l*.14)%1,xx=rand(j+77)*W+Math.sin(j+l)*19,yy=H*(1-q);if(xx<230||xx>1460||yy>750)shard3(c,xx,yy,j*9,4+rand(j+9)*12,l*.9,j+91,.54*Math.sin(q*Math.PI),VIOLET)}}if(i===3)impact(c,l);if(i===4)monitor(c,l);
 if(i===5)screen(c,()=>{const f=ease(l/1.5);flare(c,1057,337,80,VIOLET,.13*f);flare(c,1175,326,42,VIOLET,.13*f);});
 c.restore();drawText(c,t);
}
