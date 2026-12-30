export function make(width,height){if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(Math.ceil(width),Math.ceil(height));const c=Object.assign(document.createElement("canvas"),{width:Math.ceil(width),height:Math.ceil(height)});c.getContext("2d",{willReadFrequently:true});return c}
export const createRequire=()=>()=>({createCanvas:make,Path2D:globalThis.Path2D})
export const writeFileSync=()=>{throw Error('Offline renderer only')}
function check(v,msg='Neplatný stav súboja'){if(!v)throw Error(msg)}
check.equal=check.strictEqual=(x,y)=>check(x===y)
check.deepEqual=check.deepStrictEqual=(x,y)=>check(JSON.stringify(x)===JSON.stringify(y))
check.ok=check
export default check
