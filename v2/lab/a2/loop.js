import {duration,timeAt} from './tracks.js'
// Use the same lifecycle for the lab and a future battle controller.
export function clock({paint,request,cancel,playing=true}){
 let play=playing,visible=true,inView=true,paused=false,rate=1,now=0,stamp=null,token=null,disposed=false
 function advance(){
   return play && visible && inView && !paused && !disposed
 }
 function run(){
   if(token==null && advance()) token=request(tick)
 }
 function tick(t){
   token=null
   if(!advance())return
   if(stamp!==null) now=timeAt(now+Math.max(0,Math.min(100,t-stamp))*.001*rate)
   stamp=t
   paint(now,play);run()
 }
 function sync(){
   if(token!=null)cancel(token)
   token=null;stamp=null
   if(visible && inView && !disposed)paint(now,play)
   run()
 }
 return {
   get time(){return now}, get playing(){return play},
   toggle(){play=!play;sync()},
   seek(s){now=Math.max(0,Math.min(duration,s));play=false;sync()},
   step(dir){now=timeAt((Math.round(now*30)+dir)/30);play=false;sync()},
   speed(r){rate=r;sync()},
   visible(v){visible=v;sync()},
   inView(v){inView=v;sync()},
   pause(v){paused=v;sync()},
   refresh:sync,
   dispose(){disposed=true;sync()}
 }
}
