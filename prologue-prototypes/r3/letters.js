function kinetic(c,t,list){
 for(let [a,b,str,x,y,size,who,rot,fract] of list){
 if(t<a||t>=b)continue;let age=t-a,tail=b-t;
 const cold=who==='aegis',bad=who==='boss',warm=who==='ember',fire=who==='fire';
 c.save();c.translate(x*16.72,y*9.41);c.rotate(rot*.01745);c.textBaseline='top';c.font='700 '+size+'px OfficeObsidianFacets';
 let w=c.measureText(str).width,sc=Math.min(1.055,(W-x*16.72-45)/(w+str.length*size*.024));
 c.scale(sc,sc);let off=0;
 for(let [j,ch] of [...str].entries()){
 let g=c.measureText(ch).width,h=age-j*.012,show=ease(h/.18)*ease(tail/.19),u=1-ease(h/.41),q=Math.sin(Math.PI*ease(h/.44)),k=fract&&(j===1||j===3);
 if(show>0&&ch!==' '){c.save();c.globalAlpha=show;c.translate(off+g/2,size*.4+(cold?1:-1)*u*size*.22+Math.sin(j*.77+age*3)*size*.017);c.rotate((j%2?1:-1)*(.18*u+.025*q));let z=1+u*(bad?.36:.23)+q*.065;c.scale(z,z);c.translate(-g/2,-size*.4);
 c.fillStyle=fire?'#ffcd56':cold?'#d3faff':warm?'#ffe6c4':bad?'#ebc4ff':'#ffe6e3';c.shadowColor=fire?'#ff4600':'#070511';c.shadowBlur=fire?17:8;c.shadowOffsetY=fire?0:5;
 if(fire&&ch!==".")burn(c,ch,size,g,j,age);
 if(k){for(let side of [-1,1]){c.save();path(c,side<0?[[-4,-size],[g+4,-size],[g+4,.26*size],[-4,.62*size]]:[[-4,.62*size],[g+4,.26*size],[g+4,size*1.35],[-4,size*1.35]]);c.clip();c.fillText(ch,side*size*.028,side*size*.012);c.restore()}}
 else c.fillText(ch,0,0);
 c.restore()}off+=g+size*.015;
 }c.restore()
 }}
const profiles=new Map();
function burn(c,ch,size,w,j,age){
 const key=ch+size;
 if(!profiles.has(key)){
  const width=Math.ceil(w+12),height=Math.ceil(size*1.6),tex=createCanvas(width,height),m=tex.getContext('2d');
  m.font=c.font;m.textBaseline='top';m.fillStyle='#fff';m.fillText(ch,5,0);
  const a=m.getImageData(0,0,width,height).data,edge=[];
  for(let x=0;x<width;x+=2)for(let y=0;y<height;y++)if(a[(y*width+x)*4+3]>140){edge.push([x-5,y]);break}
  profiles.set(key,edge)
 }
 let edge=profiles.get(key);c.save();c.shadowBlur=0;c.globalCompositeOperation='screen';
 let power=ease((age-j*.055)/.39);
 flare(c,w*.5,size*.35,size*.93,[255,57,3],.38*power);
 for(let k=1;k<edge.length-1;k+=2){
  let [x,y]=edge[k],id=k+j*49,phase=age*6+id*.35;
  let f=.46+.22*Math.sin(phase)+.15*Math.sin(2.2*phase-k*.25)+.17*rand(id+80);
  let h=(11+69*f)*power,dx=10*Math.sin(age*5-j*.4)+6*Math.sin(phase),r=4+rand(id)*5;
  if(h<1)continue;
  for(let layer=0;layer<3;layer++){
   let H=h*[1,.73,.38][layer],R=r*[1.45,.95,.58][layer],d=dx*(H/h),Y=y+8;
   let gr=c.createLinearGradient(x,Y,x,Y-H);gr.addColorStop(0,['#f82706cc','#ff7806df','#fff3a7ff'][layer]);gr.addColorStop(.58,['#ef260875','#ff8409b5','#ffd360d0'][layer]);gr.addColorStop(1,'#ff630000');
   c.beginPath();c.moveTo(x-R,Y);c.bezierCurveTo(x-R-d*.38,Y-H*.52,x+d-R*.38,Y-H*.53,x+d*1.5,Y-H);c.bezierCurveTo(x+d*.45+R,Y-H*.56,x+R-d*.55,Y-H*.33,x+R,Y);c.closePath();c.fillStyle=gr;c.fill()
  }
  if(k%6===1){let u=(age*.83+rand(id+110))%1;streak(c,x+u*dx*2,y-u*91,dx*.026,-1,4+rand(id)*5,1.3,[255,182,43],power*Math.sin(Math.PI*u))}
 }
 c.restore()
}
