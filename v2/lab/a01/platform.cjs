// Node render harness, isolated from the game's dependencies.
const {createCanvas:make,loadImage,Path2D:Path}=require('@napi-rs/canvas')
const fs=require('node:fs')
const reference='../../../docs/visuals/bojisko-R2.1.png'
async function load(){
 const {stage}=await import('./stage.js')
 const art=await loadImage(reference),office=await loadImage('office.webp')
 const layers=stage({art,office,make,Path})
 const surface=make(1672,941)
 return {layers,surface,c:surface.getContext('2d')}
}
module.exports={load,reference}
if(require.main===module)load().then(({layers,surface,c})=>{
 layers.still(c);fs.writeFileSync(process.argv[2]||'A0.png',surface.toBuffer('image/png'))
})
