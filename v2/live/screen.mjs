// The visible surface has one owner and a fixed pixel size for the whole fight.
// Compose off the page. A failed layer cannot clear the last presented image.
export function bufferedScreen(front,create){
 const back=create()
 back.width=front.width;back.height=front.height
 const options={alpha:false,desynchronized:false,willReadFrequently:true}
 const draw=back.getContext('2d',options)
 const view=front.getContext('2d',options)
 if(!draw||!view)throw Error('Chýba podpora grafiky Canvas 2D.')
 const w=back.width,h=back.height
 const y=Math.floor(h*79/941),band=Math.ceil(h*586/941)-y
 let full=true
 function submit(complete){
  if(draw.isContextLost?.()||view.isContextLost?.())throw Error('Prehliadač prerušil vykresľovanie.')
  if(full||complete)view.drawImage(back,0,0)
  else view.drawImage(back,0,y,w,band,0,y,w,band)
  full=false
 }
 return {draw,view,submit}
}
