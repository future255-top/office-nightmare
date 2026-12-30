// Display only the active caster/trajectories, at the exact action time.
// A paused tab cannot run ahead of the campaign or finish a CSS animation.
import {battleImages,within} from './boot.mjs'
import {tracks} from './presentation.mjs'

async function load(files){
 const images=await battleImages(Image,Object.fromEntries(files.map(f=>[f,f])),5000)
 // Some WebViews have decode() but reject it for an already loaded WebP.
 await Promise.all(Object.values(images).map(async img=>{
  if(img.decode)try{await within(img.decode(),1200,'decode')}catch{}
 }))
 return images
}

export function player(book,fx,root,hero,fetchSheets=load){
 const layers=tracks(fx).map(({key,start})=>({key,start,...book.clips[key],index:-1}))
 const files=[...new Set(layers.flatMap(l=>l.files))]
 const pct=(n,total)=>100*n/total+'%'
 const xUnit=n=>pct(n,book.scale*1672)
 const yUnit=n=>pct(n,book.scale*941)
 let sheets,failed=false,shown=false
 const ready=fetchSheets(files).then(art=>{sheets=art},e=>{
  failed=true
  console.warn('Snímky kúzla nie sú dostupné',e.message)
 })
 function show(t){
  if(!sheets)return
  if(!shown){
   shown=true
   for(const l of layers){
    const n=document.createElement('div')
    n.className='frame143'
    n.setAttribute('data-spell',l.key)
    root.append(n)
    l.node=n
   }
  }
  let moving=false
  for(const layer of layers){
   const {node,frames,start}=layer
   const index=Math.floor((t-start)*book.fps)
   const frame=frames[index]
   if(layer===layers[0])moving=!!frame
   if(layer.index===index)continue
   layer.index=index
   node.style.display=frame?'block':'none'
   if(!frame)continue
   const [page,x,y,w,h,u,v]=frame
   const image=sheets[layer.files[page]]
   const {naturalWidth:sw,naturalHeight:sh}=image
   // Display the very same decoded image. A second CSS URL request can
   // briefly hide a caster on a cold cache or at a sheet boundary.
   if(page!==layer.page){
    node.replaceChildren(image)
    layer.page=page
   }
   Object.assign(node.style,{left:xUnit(x),top:yUnit(y),width:xUnit(w),height:yUnit(h)})
   Object.assign(image.style,{width:pct(sw,w),height:pct(sh,h),left:pct(-u,w),top:pct(-v,h)})
  }
  hero.style.visibility=moving?'hidden':''
 }
 return {show,ready,waiting:()=>!sheets&&!failed,failed:()=>failed}
}

// Some browsers throttle rAF on an otherwise static, canvas-free page to 1 Hz.
// Clock the WebP sequence at its own rate, aligned to the next tile boundary.
// Live canvas draws still follow the screen. Hidden and paused games never
// advance their action clock, and switching modes cancels the previous tick.
export function playbackClock(tick,host=window){
 let cancel
 function stop(){cancel?.();cancel=null}
 function schedule(fps=0,seconds=0,watch=false,started=0){
  stop()
  if(!fps){
   // A visible canvas can also stall on mobile. Let the first callback
   // win, never advance twice, and use one time origin for both sources.
   let pending=true,timer
   const fire=(assisted,stamp)=>{
    if(!pending)return
    stop()
    tick(host.performance.now(),assisted,stamp)
   }
   const id=host.requestAnimationFrame(stamp=>fire(false,stamp))
   if(watch){
    // Include composition in the watchdog deadline. Do not add a full frame
    // of delay after doing the work, or spin if a heavy effect overruns it.
    const spent=started?host.performance.now()-started:0
    timer=host.setTimeout(()=>fire(true),Math.max(4,Math.ceil((typeof watch==='number'?watch:1000/30)-spent)))
   }
   cancel=()=>{
    pending=false
    host.cancelAnimationFrame(id)
    if(timer!==undefined)host.clearTimeout(timer)
   }
   return
  }
  const position=seconds*fps
  const delay=Math.ceil((Math.floor(position)+1-position)*1000/fps)
  const id=host.setTimeout(()=>tick(host.performance.now()),delay)
  cancel=()=>host.clearTimeout(id)
 }
 return {schedule,stop}
}
