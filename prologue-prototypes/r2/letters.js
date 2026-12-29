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
 if(k){for(let side of [-1,1]){c.save();path(c,side<0?[[-4,-size],[g+4,-size],[g+4,.26*size],[-4,.62*size]]:[[-4,.62*size],[g+4,.26*size],[g+4,size*1.35],[-4,size*1.35]]);c.clip();c.fillText(ch,side*size*.028,side*size*.012);c.restore()}}
 else c.fillText(ch,0,0);
 if(fire){c.shadowBlur=0;flare(c,g*.5,size*.35,size*.93,[255,79,6],.33+.14*Math.sin(age*7+j));c.globalCompositeOperation='screen';
 for(let n=0;n<10;n++){let id=17*j+n,f=(age*(1.04+rand(id)*.64)+rand(id+57))%1,px=g*(.12+rand(id+43)*.74),py=size*.22,ht=size*(.20+.40*rand(id+34))*(.54+.46*Math.sin(Math.PI*f)),r=5+rand(id+13)*9,dx=Math.sin(age*7+id)*11;
 fill(c,[[px-r,py],[px-r*.6+dx,py-ht*.45],[px+dx*1.7+6*Math.cos(id+age*6),py-ht],[px+dx+r,py-ht*.35],[px+r,py]],rgba([255,74,7],.68*Math.sin(f*Math.PI)));fill(c,[[px-r*.6,py],[px+dx,py-ht*.54],[px+r*.5,py]],rgba([255,190,38],.74*Math.sin(f*Math.PI)));if(n%2===0)streak(c,px+dx*2,py-size*(.13+f*.87),dx*.02,-1,6,1.4,[255,159,44],Math.sin(Math.PI*f));}}
 c.restore()}off+=g+size*.015;
 }c.restore()
 }}
