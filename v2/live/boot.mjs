// Startup is independent of audio unlock, autoplay and animation timing.
export function within(promise,ms,message){
 let timer
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms)})
 return Promise.race([promise,deadline]).finally(()=>clearTimeout(timer))
}

import {sheet} from './fire-plates.mjs'
export const bossFiles={keeper:'keeper16.webp',room:'room16.webp',
 down0:'aegis-fallen.webp',down1:'chronos-fallen.webp',down2:'ember-fallen.webp',down3:'elixir-fallen.webp'}
export async function fullBoard(frames=false){
 const files=frames?{...artwork.images,room:bossFiles.room,keeper:bossFiles.keeper}:{...artwork.canvas,...bossFiles}
 // Loss of an optional sheet must never cost us the entire live renderer.
 const [art,parts]=await Promise.all([battleImages(Image,files),frames?null:
  battleImages(Image,{fire:sheet},4500).catch(()=>null)])
 if(!frames){
  art.down=[art.down0,art.down1,art.down2,art.down3]
  if(parts)art.fire=parts.fire
 }
 return art
}
export const artwork={
 canvas:{office:'office.webp',arena:'arena.webp',elixir:'elixir.webp',floor:'floor-142.webp',rig:'rig-142.png',cards:'cards-15.webp',victory:'victory.webp',ulti:'ulti.webp'},
 images:{floor:'floor-16.webp',figures:'figures-16.webp',cards:'deck-15.webp',victory:'victory.webp'}
}
export async function battleImages(ImageCtor=Image,files=artwork.canvas,timeout=15000){
 const images={}
 await Promise.all(Object.entries(files).map(async ([name,file])=>{
  const img=new ImageCtor()
  try{
   await within(new Promise((resolve,reject)=>{
    img.onload=resolve;img.onerror=reject
    img.src='./combat14/'+file
   }),timeout,'timeout')
   if(!img.naturalWidth||!img.naturalHeight)throw Error('empty')
   // onload can precede pixel decoding. Move this work out of the first
   // attack, but keep WebViews with absent/rejecting decode() usable.
   if((files===artwork.canvas||files.keeper||files.fire)&&img.decode)try{await within(img.decode(),800,'decode')}catch{}
   images[name]=img
  }catch{
   img.removeAttribute('src')
   throw Error('Nepodarilo sa načítať grafiku ('+file+'). Skontroluj pripojenie.')
  }finally{img.onerror=img.onload=null}
 }))
 return images
}

// The prologue calls us from its own frame. Hand off once, on the host's queue,
// so no loading, resizing or drawing runs inside an iframe being destroyed.
export function exitStory(cleanup,next,fail,schedule=cb=>window.setTimeout(cb,0)){
 let leaving=false
 return fight=>{
  if(leaving)return
  leaving=true
  schedule(()=>{
   try{cleanup();next(fight)}catch(e){fail(e)}
  })
 }
}

export function checkFrame(g,rows=[.25,.5,.88]){
 if(g.isContextLost?.())throw Error('Prehliadač prerušil vykresľovanie.')
 const {width:w,height:h}=g.canvas
 for(const y of rows){
  const data=g.getImageData(Math.floor(w*.4),Math.floor(h*y),Math.floor(w*.2),1).data
  for(let i=0;i<data.length;i+=4)if(data[i+3]&&Math.max(data[i],data[i+1],data[i+2])>48)return
 }
 throw Error('Bojisko sa nevykreslilo.')
}

// Prefer an opaque, buffered DOM canvas. Retain the previous two live
// renderers for devices that fail the first frame or lose a drawing surface.
export function initialMode(query){
 if(query.has('basic'))return 'frames'
 return query.has('direct')?'direct':'buffer'
}
export const nextMode=mode=>mode==='buffer'?'transfer':mode==='transfer'?'direct':'frames'
export async function presentWithFallback(mode,attempt,discard){
 for(;;){
  try{await attempt(mode);return mode}
  catch(e){
   if(mode==='frames')throw e
   discard(e,mode)
   mode=nextMode(mode)
  }
 }
}
