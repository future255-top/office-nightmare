function wordsFree(i){
 lines.length=0;palette.free='#fff1da';palette.title=rgba(shades[i],1);
 let phrase=[
  'DRUHÁ KVAPKA/DOPADNE O ÚDER/SRDCA NESKÔR.',
  'V JEDINOM ČREPE/VIDÍ NIEKOĽKO/BUDÚCNOSTÍ.',
  'NA PRÁZDNEJ STRANE/SA OBJAVÍ PRVÁ/RUNA.',
  'V MIESTNOSTI BEZ/OKIEN SA ROZODNÍ.',
  'JEDNA ISKRA./A ZRAZU SVETLÁ/NA CELOM POSCHODÍ.',
  'PRERUŠENÉ SPOJENIA/ZNOVU OŽÍVAJÚ.',
  'OSTRIE SA ZALESKNE./TIEŇ SA POHNE/AŽ PO ŇOM.'
 ][i]
 say(2.07,8.05,'free',126,274,636,[[0,cast21[i].toUpperCase(),104]],'left',0)
 say(2.53,8.05,'title',130,415,654,[[0,role21[i],38]],'left',0)
 say(3.21,8.04,'free',131,538,649,phrase.split('/').map((s,k)=>[k*.3,s,45]),'left',0)
}
function freed21(c,A,t,i){
 const color=shades[i],open=ease((t-.53)/1.15),name=cast21[i],im=A.hero;
 c.save()
 if(t<1.53)draw(c,A,129.875+t)
 else base(c,A.empty)
 const rise=ease((t-.41)/2.05),glowTime=.9+Math.sin(t*2)*.1
 if(t>.47){
  c.save();c.globalAlpha=ease((t-.47)/1.03)
  base(c,A.empty)
  let zoom=.93+.034*rise+.025*ease((t-2.23)/6),h=H*zoom,w=h*im.width/im.height,x=1168-w/2-24*rise,y=H-h+28*(1-rise)
  c.drawImage(A.cut,x,y,w,h)
  screen(c,()=>{
   vapor(c,1150,804,w*.68,112,color,.19*glowTime)
   softReflection(c,1139,889,w*.77,42,color,.55*glowTime);
  })
  let x0=x+w*[.824,.790,.76,.77,.39,.713,.42][i],y0=y+h*[.195,.191,.179,.19,.3,.147,.62][i]
  const at=d=>ease((t-d)/.47)*ease((d+1.23-t)/.55)
  screen(c,()=>{
    flare(c,x0,y0,166,color,.237+.12*Math.sin(3*t+i))
    if(i===0){
     for(let q of [2.41,3.54,5.48,6.61]){
       let p=ease((t-q)/.85),a=Math.sin(Math.PI*p)
       shard(c,x0,y0-112+110*p,12,a,color,0);flare(c,x0,y0-112+110*p,37,color,a*.7)
       flare(c,x0,y0,87,color,smoothpulse(t,q+.8,.16)*.79)
     }
    }else if(i===1||i===2||i===3){
     for(let j=0;j<2;j++)ring(c,x0,y0,69+j*20,62+j*18,color,.41*at(2.21+j*.83)+.39*at(5.3+j*.8),t*(j?1:-1)*.52,i===1?4:i===2?6:8)
     if(i===3)vapor(c,x0,y0,490,7,gold,at(2.72)*.67+at(5.89)*.62)
    }else if(i===4){
     for(let q of [2.34,2.54,4.52,6.34]){
       let a=smoothpulse(t,q,.1)
       for(let d of [-1,1])if(a>.008)filament(c,knotted([[1145+d*146,278],[1145+d*207,173],[1145+d*244,221],[1145+d*314,86]],q*4,32),4.3,d<0?ICE:gold,a)
     }
    }else if(i===5){
     let prev=null
     for(let j=0;j<=7;j++){
      let a=j/7*TAU+.53*t,l=[x0+Math.cos(a)*121,y0+Math.sin(a)*110]
      if(prev)stroke(c,[prev,l],rgba(color,.45*glowTime),1.9)
      flare(c,...l,18,color,.77*life(t,j));prev=l
     }
    }else{
     for(let j of [-1,1]){
      const head=1145+j*127,shine=at(2.26+(j>0?1:0))+at(5.04+(j>0?1:0))
      vapor(c,head+j*41,552,144,6,color,.89*shine,j*.92);flare(c,head+j*42,558,106,color,.74*shine)
     }
    }
  })
  c.restore()
 }
 for(let k=0;k<57;k++){
  const a=TAU*rand(5+k),f=clamp((t-.33-rand(k+23)*.38)/2.8),r=99+(1-(1-f)**2)*(110+rand(k+200)*740);
  let u=1167+r*Math.cos(a),v=444+r*Math.sin(a)-166*f+820*f*f
  shard(c,u,v,(12+rand(4+k)*37)*(1-f),.96*Math.sin(Math.PI*f)**.4,k%5?LILAC:color,k+f*7.9);
 }
 if(t>1.3){
  let a=ease((t-1.3)/.72)
  vapor(c,324,491,692,588,night,.79*a)
  c.save();c.globalAlpha=a;let L=496*ease((t-1.94)/.61)
  stroke(c,[[127,394],[127+L,394]],rgba(color,.68),2)
  if(L>1)shard(c,127+L,394,9,1,color,0)
  c.restore()
  typeset(c,t)
 }
 dust(c,t,i)
 dim(c,1-ease((8.5-t)/.67))
 c.restore()
}
