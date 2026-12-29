// A visual timeline only. K2.5 does not install input handlers or play combat effects.
import {layout,base} from './k25-hand.mjs'
import {box} from './k25-collection.mjs'
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const ramp=(t,a,b)=>smooth((t-a)/(b-a))
const windowAt=(t,start,end,edge=.2)=>ramp(t,start,start+edge)*(1-ramp(t,end-edge,end))
const events=[
 {key:'r',from:1.55,play:3.34},
 {key:'v',from:5.12,play:6.82},
 {key:'g',from:8.45,play:9.94}
]
export function timeline(t,turns){
 let index=0,style={},peek=null
 for(const [i,{key,from,play}] of events.entries()){
  if(t<from)break
  if(t>play+.78){index=i+1;continue}
  const dt=t-play
  const amount=windowAt(t,from,play+.19,.19)
  style={focus:key,amount}
  if(key==='r'&&dt<0)peek={key,alpha:windowAt(t,from+.28,play-.05)}
  if(key==='v'){
   const choose=ramp(t,from+.49,from+.78)
   const light=amount*(.84-.5*choose)
   style.lights=[amount,light,light]
  }
  if(key==='g')style.lights=[amount,amount,amount]
  if(dt<0)break
  const initial=layout(turns[i].keys),final=layout(turns[i+1].keys)
  // Remove the played card before closing the gap. No other card changes size.
  if(dt<.22){
   const f=ramp(dt,0,.22)
   style.ornaments=1-f
   style.slots=initial.map(s=>s.key===key?{...s,alpha:1-f,y:base-28*f}:s)
  }else{
   index=i+1
   const move=ramp(dt,.22,.59)
   let n=0
   style.slots=final.map(s=>{
    const old=initial.find(v=>v.key===s.key)
    if(old)return {...s,x:old.x+move*(s.x-old.x)}
    const begin=.41+.095*n++
    const enter=ramp(dt,begin,begin+.27)
    const slide=(initial[0].x-final[0].x)*(1-move)
    return {...s,x:s.x+slide,alpha:enter,y:base-22*(1-enter)}
   })
   style.ornaments=ramp(dt,.59,.78)
  }
  break
 }
 return {index,style,peek}
}
export function frame(view,t){
 const {index,style,peek}=timeline(t,view.turns)
 const field=view.draw(t,index,style)
 if(peek?.alpha>0){
  const g=field.getContext('2d')
  g.save()
  const w=276,h=w*box.height/box.width
  const x=22,y=200+(1-peek.alpha)*18
  g.globalAlpha=peek.alpha
  g.shadowColor='#030610';g.shadowBlur=23;g.shadowOffsetY=9
  const media=view.turns[index].upgraded.includes(peek.key)?view.set.upgraded:view.set.medium
  g.drawImage(media.get(peek.key),x,y,w,h)
  g.restore()
 }
 return field
}
