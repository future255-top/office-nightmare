const {createCanvas:make,loadImage,Path2D:Path}=require('@napi-rs/canvas')
const original='../../../docs/visuals/bojisko-R2.1.png'
const clean='../a01/office.webp'
async function load(){
 const {prepare}=await import('./layers.js')
 const art=await loadImage(original),office=await loadImage(clean)
 const layers=prepare({art,office,make,Path}),surface=make(1672,941)
 return {surface,layers,c:surface.getContext('2d')}
}
module.exports={load,original,clean}
