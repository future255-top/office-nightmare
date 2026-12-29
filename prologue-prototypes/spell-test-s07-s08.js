const W=1672,H=941,DURATION=36,CUTS=[0,5,10,14,18,22,26,32,36];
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
function assembly(c,imgs,t){const p=ease((t-.10)/2.05),a=imgs[0],plate=imgs[8];
 c.drawImage(plate,0,0,W,H);
 // Silhouette only during assembly; the final frame retains the approved painting.
 const poly=[[977,14],[1092,18],[1119,128],[1226,137],[1289,177],[1245,211],[1315,299],[1340,402],[1349,546],[1310,578],[1276,565],[1250,520],[1202,475],[1173,538],[1111,619],[1034,701],[986,656],[928,565],[872,501],[843,467],[824,517],[791,565],[754,574],[744,540],[768,460],[782,348],[828,242],[911,188],[952,146]];
 c.save();path(c,poly);c.clip();c.globalAlpha=ease((t-.55)/1.35);c.drawImage(a,0,0,W,H);c.restore();
 c.save();c.globalAlpha=ease((t-1.6)/.65);c.drawImage(a,0,0,W,H);c.restore();
 for(let k=0;k<55;k++){const x=820+rand(k+22)*460,y=90+rand(k+53)*555,s=30+rand(k+87)*38,prog=ease((t-rand(k+7)*.65)/1.45),ang=rand(k+333)*TAU;const dx=Math.cos(ang)*(1-prog)*(220+rand(k+121)*450),dy=Math.sin(ang)*(1-prog)*(220+rand(k+127)*270);const opacity=Math.sin(Math.PI*clamp((t+.20)/2.16))*.92;
 c.save();c.translate(dx,dy);path(c,[[x-s,y-s*.48],[x+s*.7,y-s*.3],[x+s*.1,y+s]]);c.clip();c.globalAlpha=clamp(opacity);c.drawImage(a,0,0,W,H);c.restore();shard(c,x+dx,y+dy,s*.15,opacity*.7,purple,ang)}
 glow(c,1033,253,90,purple,p*.16*(1+.35*Math.sin(t*5)));glow(c,1033,697,150,purple,.25*p);
}
function charge(c,t){const x=735,y=305,p=ease((t-.05)/3.0);glow(c,x,y,60+150*p,purple,.24+.26*p);
 for(let j=0;j<3;j++){ring(c,x,y,(46+105*p)*(1-j*.17),(42+81*p)*(1-j*.17),purple,(.18+.3*p)*(1-j*.15),t*(1+j*.35)+j,9+j*2)}
 for(let k=0;k<34;k++){const phase=(t*.73+rand(k+15))%1,a=rand(k+25)*TAU+t*(1.9+rand(k+54)),r=(190+rand(k+2)*105)*(1-phase)+13;let xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.72;stroke(c,[[xx+Math.cos(a)*18,yy+Math.sin(a)*16],[xx,yy]],rgba(purple,.23*p),1.9);shard(c,xx,yy,3+8*rand(k+53),(.20+.55*Math.sin(phase*Math.PI))*p,purple,a+t)}
 fill(c,[[x,y-12-22*p],[x+10+15*p,y],[x,y+12+22*p],[x-10-15*p,y]],rgba(white,.4+.5*p));
}
function wave(c,t,x0,y0,xLast,rLast,strength=1){let p=ease(t),x=mix(x0,xLast,p),y=mix(y0,446,p),r=mix(65,rLast,p);
 for(let j=3;j>=0;j--){let d=j*(34+25*p),pts=[];for(let k=0;k<=18;k++){let a=-1.24+2.48*k/18;pts.push([x-d-((1-Math.cos(a))*r*.58)+Math.sin(k*1.7+t*16)*4,y+Math.sin(a)*r])}
 c.save();c.shadowColor=rgba(purple,.66*strength);c.shadowBlur=18;stroke(c,pts,rgba(purple,(.30+.17*(3-j))*strength),5+(3-j)*2.1);c.restore();
 if(j===0){const back=pts.map(([xx,yy])=>[xx-63-22*p,yy]);for(let k=0;k<18;k++){const a=pts[k],b=pts[k+1],d=back[k],e=back[k+1];fill(c,[a,b,d],rgba(purple,(.08+.18*rand(k+11))*strength));fill(c,[d,b,e],rgba(purple,.05*strength));stroke(c,[a,b,d],rgba(purple,.18*strength),1.2)}}}
 for(let k=0;k<45;k++){const ph=(t*2.7+rand(k+72))%1,a=-1.35+2.7*rand(k+87),xx=x-(1-Math.cos(a))*r*.58-ph*180,yy=y+Math.sin(a)*r+(rand(k+35)-.5)*75;shard(c,xx,yy,(4+rand(k+44)*14)*(.4+p),(.4+.5*Math.sin(ph*Math.PI))*strength,purple,a+1.6)}
 glow(c,x,y,105,purple,.22*strength);
}
function shield(c,x,y,rx,ry,progress,t,alpha=1){if(progress<=.01)return;rx*=progress;ry*=progress;let rows=[];const N=12,M=5;
 // Geodesic mesh on a convex bowed shield, visible on the incoming side.
 for(let j=0;j<=M;j++){let row=[];for(let k=0;k<=N;k++){let a=-Math.PI*.48+Math.PI*.96*k/N,b=j/M;row.push([x-Math.cos(a)*rx*(1-b*.75)+b*rx*.30,y+Math.sin(a)*ry*(1-b*.11)])}rows.push(row)}
 for(let j=0;j<M;j++)for(let k=0;k<N;k++){const a=rows[j][k],b=rows[j][k+1],d=rows[j+1][k],e=rows[j+1][k+1],pulse=.5+.5*Math.sin(k*.95+j*1.4-t*5);fill(c,[a,b,d],rgba(blue,(.025+.10*pulse)*alpha));fill(c,[b,e,d],rgba(blue,(.019+.045*pulse)*alpha));stroke(c,[a,b,d,a],rgba(blue,(.10+.23*pulse)*alpha),1.6)}
 c.save();c.shadowBlur=18;c.shadowColor=rgba(blue,.80*alpha);stroke(c,rows[0],rgba(blue,.85*alpha),5);stroke(c,rows[0],rgba(white,.77*alpha),1.9);c.restore();glow(c,x-rx,y,155*progress,blue,.16*alpha)
}
function collision(c,t,x=875,y=445){const a=Math.exp(-t*.52),pulse=.4+.6*Math.pow(Math.sin(t*3.5),2);glow(c,x,y,190,blue,.28*pulse);glow(c,x,y,98,white,.43*a+.18*pulse);
 for(let k=0;k<12;k++){const ph=(t*.46+k*.143)%1,sign=k%2?1:-1;const len=ph*420,xx=x+len*.48,yy=y+sign*len;const a=(.15+.45*Math.sin(ph*Math.PI))*pulse;const p1=[xx-40,yy-sign*68],p2=[xx-18,yy-sign*34],p3=[xx,yy];stroke(c,[p1,p2,p3],rgba(k%3?blue:purple,a),3.6);stroke(c,[p2,p3],rgba(white,a*.7),1.2)}
 for(let i=0;i<4;i++){const p=(t*.65+i*.23)%1;ring(c,x+38*p,y,18+158*p,28+256*p,blue,(1-p)*(.2+.25*pulse),0,13)}
 for(let k=0;k<65;k++){const p=(t*(.53+rand(k+17)*.7)+rand(k+24))%1,side=k%2?-1:1,theta=rand(k+1)*1.45,xx=x+side*(45+rand(k+33)*200)*p-70*p,yy=y+(k%4<2?-1:1)*(120+rand(k+2)*410)*p;const col=k%3?blue:purple;stroke(c,[[xx-side*18*p,yy-(yy-y)*.06],[xx,yy]],rgba(col,(1-p)*.65),1.7);shard(c,xx,yy,4+rand(k+12)*11,(1-p)*.9,col,theta+side*p*3)}
}
function dissipate(c,t){const x=287,y=425;for(let k=0;k<28;k++){const p=(t*.41+rand(k+57))%1,theta=rand(k+11)*TAU;shard(c,x+Math.cos(theta)*(60+p*220),y+Math.sin(theta)*(120+p*310),3+rand(k+6)*8,(1-p)*.66,blue,theta+p*4)}glow(c,390,350,112,blue,.15+.06*Math.sin(t*3));glow(c,660,486,100,blue,.14+.05*Math.sin(t*4))}
const words=[
 [0.35,2.4,'NEKONEČNÉ',29,12,46,'boss',-3],[.85,2.4,'CHYBY.',34,19,65,'boss',2],
 [2.54,4.92,'PROTICHODNÉ',29,12,36,'boss',-3],[3.1,4.92,'ROZHODNUTIA.',28,19,40,'boss',2],
 [5.15,7.6,'NEPREDVÍDATEĽNÉ',7,11,45,'boss',-2],[5.8,7.6,'SPRÁVANIE.',10,18,63,'boss',2],
 [7.78,9.92,'ANALYZOVAL',9,23,54,'boss',-2],[8.29,9.92,'SOM VÁS.',12,32,61,'boss',2],
 [10.06,11.86,'VY STE',63,9,46,'boss',-3],[10.42,11.86,'CHYBA.',58,17,88,'boss',2,true],
 [12.10,13.89,'ČO SI',25,9,52,'chronos',-4],[12.52,13.89,'ZAČ?',25,16,79,'chronos',2],
 [14.1,15.55,'OPRAVA.',5,13,72,'boss',-3],
 [15.65,17.90,'PROCES BUDE',5,46,46,'boss',1],[16.27,17.90,'DOKONČENÝ.',6,53,60,'boss',-3],
 [22.12,24.25,'ZA',55,8,69,'aegis',-4],[22.36,24.25,'MŇA!',55,16,112,'aegis',1,true]
];
function drawText(c,t){for(const [start,end,txt,x,y,size,actor,rot,fract] of words){if(t<start||t>=end)continue;const age=t-start,left=end-t,enter=ease(age/.30),leave=ease(left/.25),z=1+.38*(1-ease(age/.48));const color=actor==='boss'?'#eec8ff':actor==='aegis'?'#d4f8ff':'#e9f5ff';
 c.save();c.globalAlpha=enter*leave;c.translate(W*x/100+(1-enter)*25,H*y/100-(1-enter)*12);c.rotate(rot*Math.PI/180);c.scale(z*1.17,z*1.17);c.font='700 '+size+'px OfficeObsidianFacets';c.textBaseline='top';c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=7;c.shadowOffsetX=4;c.shadowOffsetY=6;
 if(fract){let off=0;for(let g=0;g<txt.length;g++){const ch=txt[g],w=c.measureText(ch).width;if(g===1||g===3){let s=3.0*ease(age/.15);c.save();path(c,[[off-1,0],[off+w+1,0],[off+w*.55,size*.45],[off-1,size*.64]]);c.clip();c.fillText(ch,off-s,-s);c.restore();c.save();path(c,[[off-1,size*.64],[off+w*.55,size*.45],[off+w+1,0],[off+w+1,size*1.3],[off-1,size*1.3]]);c.clip();c.fillText(ch,off+s,s);c.restore()}else c.fillText(ch,off,0);off+=w+size*.018}}else c.fillText(txt,0,0);c.restore()}}
function render(c,imgs,t){t=clamp(t,0,36);let i=0;while(i<7&&t>=CUTS[i+1])i++;let l=t-CUTS[i],p=l/(CUTS[i+1]-CUTS[i]);c.clearRect(0,0,W,H);c.fillStyle='#080916';c.fillRect(0,0,W,H);c.save();
 let shake=i===4?8*ease(l/.6)*Math.sin(l*22):i===6?8*Math.exp(-l*.55)*Math.sin(l*30):0;
 let zoom=1.018+.026*ease(p);c.translate(W/2+shake,H/2+shake*.45);c.scale(zoom,zoom);c.translate(-W/2,-H/2);
 if(i===0)assembly(c,imgs,l);
 else if(i===4){c.drawImage(imgs[9],0,0,W,H);wave(c,l/3.5,746,277,1250,385,1);c.save();c.globalAlpha=.88*ease((l-3.1)/.8);c.drawImage(imgs[4],0,0,W,H);c.restore()}
 else{c.drawImage(imgs[i],0,0,W,H);
 if(i===1){glow(c,1150,177,170,purple,.12+.07*Math.sin(l*4));glow(c,1158,720,148,purple,.17+.08*Math.sin(l*3))}
 if(i===3)charge(c,l);
 if(i===5){const p=ease((l-.25)/2.55);wave(c,.62+.35*ease(l/4),150,420,710,290,.57*(1-.65*p));shield(c,842,408,135,355,p,l,.87);glow(c,745,390,105,blue,.28*p)}
 if(i===6){collision(c,l);shield(c,1140,470,270,383,1,l,.37+.12*Math.sin(l*2));}
 if(i===7)dissipate(c,l);
 }dust(c,l,i);c.restore();
 // Cinematic controlled exposure pulse, not a full-screen strobe.
 if(i===6&&l<.27){c.fillStyle=rgba(blue,.17*(1-l/.27));c.fillRect(0,0,W,H)}
 drawText(c,t);
 const fade=t<.18?1-t/.18:t>35.65?(t-35.65)/.35:0;if(fade>0){c.fillStyle='rgba(0,0,0,'+clamp(fade)+')';c.fillRect(0,0,W,H)}
}
