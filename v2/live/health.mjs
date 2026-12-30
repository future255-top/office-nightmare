// The combat model resolves the action once. Derive a purely visual tween
// from the approved hit times. It must survive pause, seeking and dropped frames.
const cache=new WeakMap()
const seconds=(fx,t)=>fx.tempo?.real(t)??t
function compile(fx){
 const tracks=[[],[],[],[]],current=[...fx.before.life,fx.before.boss]
 function add(i,n,at){
  const from=current[i]
  if(n===from||!Number.isFinite(n))return
  const list=tracks[i],previous=list.at(-1),start=seconds(fx,at)
  if(previous&&previous.start===start){
   previous.to=n
   if(previous.from===n)list.pop()
  }else{
   if(previous)previous.duration=Math.min(previous.duration,start-previous.start)
   const end=seconds(fx,fx.until??fx.duration)
   list.push({start,from,to:n,duration:Math.min(.46,Math.max(0,end-start))})
  }
  current[i]=n
 }
 if(fx.events){
  for(const [at,s] of fx.events){
   if(!Number.isFinite(at))continue
   for(let i=0;i<3;i++)add(i,s.life[i],at)
   add(3,s.boss,at)
  }
 }else for(const hit of fx.hits)add(3,hit.hp,hit.at)
 cache.set(fx,tracks)
 return tracks
}
export function healthFrame(fx,t,reduced=false){
 if(!fx||reduced||!fx.before)return null
 const tracks=cache.get(fx)??compile(fx),now=seconds(fx,t)
 let moving=null
 for(let i=0;i<4;i++){
  const list=tracks[i]
  for(let j=list.length-1;j>=0;j--){
   const {start,duration,from,to}=list[j]
   if(now<start)continue
   if(now<start+duration){
    const u=(now-start)/duration,curve=u*(2-u)
    const value=from+(to-from)*curve
    moving??={}
    moving[i]={value,from,to,progress:u}
   }
   break
  }
 }
 return moving
}
const palette=[
 ['#a5eaff','#00a4fa','#064282','#004e91'],
 ['#ff8971','#eb113d','#7d0318','#ad0110'],
 ['#fff394','#ff9811','#a55306','#d57904'],
 ['#b2ffb6','#17d785','#075944','#039673'],
 ['#5cff4e','#09c82e','#017b17','#026d0e','#043609','#1ace14']
]
export const columns=[426,820,1244]
export function vitality(g,x,y,hp,max,id,pulse){
 const boss=id===4,w=boss?319.5:113,h=boss?13:14,cut=13
 const value=pulse?.value??hp,edge=2*w*value/max-w
 g.save();g.translate(x,y)
 g.beginPath()
 g.moveTo(-w,0);g.lineTo(cut-w,-h);g.lineTo(w-cut,-h)
 g.lineTo(w,0);g.lineTo(w-cut,h);g.lineTo(cut-w,h);g.closePath();g.clip()
 g.fillStyle=boss?'#171427':'#130e1b';g.fillRect(-w,-h,2*w,2*h)
 const fill=g.createLinearGradient(0,-h,0,h)
 const stops=palette[id]
 for(let i=0;i<stops.length;i++)fill.addColorStop(i/(stops.length-1),stops[i])
 g.fillStyle=fill;g.fillRect(-w,-h,edge+w,2*h)
 if(pulse){
  const loss=pulse.from>pulse.to,a=1-pulse.progress
  const tail=2*w*pulse.from/max-w
  g.save()
  g.globalAlpha=a*.78
  g.fillStyle=loss?'#ff8b38':'#9affdc'
  g.fillRect(edge,-h,tail-edge,2*h)
  g.fillStyle=loss?'#ffedab':'#dbfff9'
  g.globalAlpha=Math.min(1,3*a)
  g.fillRect(edge-1.6,-h,3.2,2*h)
  g.restore()
 }
 g.shadowColor='#080210';g.shadowBlur=boss?5:4
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+(boss?27:26)+'px "Liberation Serif",Georgia,serif'
 g.fillStyle='#fff5c9'
 const label=Math.round(value)+' / '+max
 g.fillText(label,boss?3:0,1,153)
 if(boss)g.fillText(label,3,1,153)
 g.restore()
}

// Low-profile nameplate. Keep its silhouette inside the original title band.
export function bossInsignia(g,s){
 const name=s.b?'DEADLINE KEEPER'+(s.late?'  II':''):'EXCEL HYDRA'
 const color=s.b?s.late?'#ff5930':'#ffb235':'#39f695'
 const width=s.b?s.late?196:179:143
 g.save();g.translate(831,0)
 const gold=g.createLinearGradient(0,3,0,31)
 for(const [u,c] of [[0,'#ffb945'],[.21,'#fffada'],[.51,'#ffec93'],[.56,'#efaa43'],[.96,'#fff0ab']])gold.addColorStop(u,c)
 const panel=g.createLinearGradient(0,0,0,33)
 panel.addColorStop(0,'#050d19');panel.addColorStop(.82,s.b?'#28192a':'#04302b');panel.addColorStop(1,'#041323')
 g.beginPath()
 g.moveTo(-width-31,0);g.lineTo(width+31,0);g.lineTo(width-1,33);g.lineTo(-width+1,33);g.closePath()
 g.fillStyle=panel;g.fill()
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1);g.translate(width,0)
  g.fillStyle=gold
  for(const [dx,y,length] of [[0,31,56],[17,22,55],[34,13,64]]){
   g.beginPath();g.moveTo(dx,y);g.lineTo(dx+9,y-7);g.lineTo(dx+length,y-7)
   g.lineTo(dx+13,y-4.5);g.lineTo(dx+6,y);g.fill()
  }
  g.translate(10,12);g.beginPath();g.moveTo(0,-9);g.lineTo(7,0);g.lineTo(0,9);g.lineTo(-7,0);g.closePath()
  g.strokeStyle=gold;g.lineWidth=1.6;g.stroke()
  g.shadowColor=color;g.shadowBlur=6;g.fillStyle=color;g.fill()
  g.shadowBlur=0;g.beginPath();g.moveTo(0,-6);g.lineTo(4,0);g.lineTo(0,3);g.closePath()
  g.fillStyle='#fffad4';g.fill();g.restore()
 }
 g.font='bold '+(s.b?30:33)+'px "Liberation Serif",Georgia,serif'
 g.textAlign='center';g.textBaseline='middle';g.letterSpacing='1.8px'
 g.lineWidth=2.6;g.strokeStyle='#130b07';g.strokeText(name,0,18,2*width-9)
 g.fillStyle='#88440d';g.fillText(name,0,19,2*width-9)
 g.fillStyle=gold;g.fillText(name,0,17,2*width-9)
 g.restore()
}
