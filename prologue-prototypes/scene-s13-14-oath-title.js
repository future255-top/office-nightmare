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

const RED=[255,95,87],GOLD=[255,154,56],BLUE=[77,213,255];
function magic(c,t,x,y,r,col,id){
 const p=.68+.32*Math.sin(t*2.7+id)**2;
 screen(c,()=>{
  flare(c,x,y,r*1.50,col,.19*p);
  flare(c,x,y,r*.54,col,.21*p);
  for(let k=0;k<12;k++){
   let q=(t*(.38+rand(k+id)*.19)+rand(k+id+40))%1,a=rand(k+id+3)*TAU+t*(id===2?-.5:.45),d=r*(.32+.8*q),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.67-q*14;
   let al=Math.sin(q*Math.PI)*(.16+.48*rand(k+8));streak(c,px,py,Math.cos(a)*.3,-1,3+rand(k+4)*8,.45+rand(k+13)*.75,col,al);
  }
  // Focused edge highlights follow the active palm geometry; no extra giant spell.
  for(let k=0;k<4;k++){let a=t*.95+k*TAU/4,px=x+Math.cos(a)*r*.68,py=y+Math.sin(a)*r*.62;flare(c,px,py,r*.29,col,.10*p);}
 });
 for(let k=0;k<5;k++){let a=rand(k+id*17)*TAU+t*.38,d=r*(.7+rand(k+2)*.49);shard3(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.68,25,3+rand(k+37)*5,t*.91,k+id*17,.47*p,col);}
}
function oath(c,t,i){
 if(i===0)magic(c,t,831,405,104,BLUE,5);
 if(i===1)magic(c,t,553,515,91,GOLD,11);
 if(i===2)magic(c,t,846,304,104,RED,17);
 if(i===3){magic(c,t,333,350,137,BLUE,21);magic(c,t,677,147,96,RED,25);magic(c,t,1340,255,75,GOLD,29);
 screen(c,()=>{softReflection(c,351,862,120,21,BLUE,.14);softReflection(c,805,880,146,21,RED,.10);softReflection(c,1350,870,108,18,GOLD,.14);});}
}
const words=[
 [.26,2.1,'NIKOHO',15,11,82,'aegis',-2,false],
 [1.32,3.8,'TU NENECHÁME.',12,23,74,'aegis',-2,false],
 [4.24,6.6,'ANI KEBY SME',8,10,59,'ember',-2,false],
 [5.24,7.04,'MUSELI PREJSŤ',8,19,66,'ember',-2,false],
 [7.03,8.85,'KAŽDOU',12,12,76,'ember',-2,false],
 [7.64,8.85,'MIESTNOSŤOU.',9,22,70,'ember',-2,false],
 [9.28,11.02,'TAK ICH',10,10,64,'chrono',-2,false],
 [10.26,12.97,'PRIVEDIEME',8,19,76,'chrono',-2,false],
 [11.46,12.97,'DOMOV.',10,30,102,'chrono',-3,false]
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.23*(1-ease(age/.58));const color=actor==='boss'?'#eec8ff':actor==='ember'?'#ffe9c9':actor==='aegis'?'#d4f8ff':'#ffe3e4';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.06,z*1.06);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}



function title(c,t){
 const a=ease((t-.35)/1.15),b=ease((t-1.10)/1.1),tag=ease((t-2.55)/.78),p=.64+.36*Math.sin(t*1.65)**2;
 screen(c,()=>{flare(c,W/2,H*.43,490,VIOLET,.075*a);softReflection(c,W/2,H*.70,480,24,MAGENTA,.09*b)});
 for(let j=0;j<20;j++){const q=(t*.10+rand(j+201))%1,s=rand(j+18)>.5?1:-1;const x=W/2+s*(440+rand(j+71)*380),y=H*.21+rand(j+33)*H*.59-65*q;
 shard3(c,x,y,40,4+rand(j+70)*10,t*.7,j+112,.23*Math.sin(Math.PI*q)*a,VIOLET);}
 function line(text,y,size,alpha,scale){
  c.save();c.globalAlpha=alpha;c.translate(W/2,y);c.scale(scale,scale);c.font='700 '+size+'px OfficeObsidianFacets';c.textAlign='center';c.textBaseline='middle';
  let gr=c.createLinearGradient(0,-size*.54,0,size*.58);gr.addColorStop(0,'#fff2e4');gr.addColorStop(.46,'#ded9f7');gr.addColorStop(1,'#9686ad');c.fillStyle='#eee4f9';c.shadowColor='#080310';c.shadowBlur=22;c.shadowOffsetX=4;c.shadowOffsetY=10;c.fillText(text,0,0);c.restore();
 }
 line('OFFICE',H*.34,155,a,1+.12*(1-a));line('NIGHTMARES',H*.49,169,b,1+.09*(1-b));
 c.save();c.globalAlpha=tag;const bar=470*ease((t-2.05)/1.0);stroke(c,[[W/2-bar,H*.62],[W/2+bar,H*.62]],rgba(MAGENTA,.55*p),1.4);
 c.font='700 41px OfficeObsidianFacets';c.textAlign='center';c.fillStyle='#efe2fa';c.shadowColor='#10071d';c.shadowBlur=8;c.fillText('NIKTO NEZOSTANE ZABUDNUTÝ.',W/2,H*.69);c.restore();
}
function render(c,imgs,t){
 t=clamp(t,0,DURATION);let i=0;while(i<CUTS.length-2&&t>=CUTS[i+1])i++;
 const l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);
 c.save();const z=i===3?1.06-.039*ease(p):i===4?1.014+.015*ease(p):1.012+.033*ease(p);c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);c.drawImage(imgs[i],0,0,W,H);if(i<4)oath(c,l,i);
 c.restore();if(i===4)title(c,l);else drawText(c,t);
 const fade=ease((t-24.25)/.75);if(fade>0){c.fillStyle='rgba(0,0,0,'+fade+')';c.fillRect(0,0,W,H)}
}
