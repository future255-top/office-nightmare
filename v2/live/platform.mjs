// HUD, dial and card layers must also work if OffscreenCanvas is broken.
export function make(width,height){
 const c=Object.assign(document.createElement('canvas'),{width:Math.ceil(width),height:Math.ceil(height)})
 if(!c.getContext('2d',{willReadFrequently:true}))throw Error('Chýba vrstva plátna.')
 return c
}
export const createRequire=()=>()=>({createCanvas:make,Path2D:globalThis.Path2D})
export const writeFileSync=()=>{throw Error('Offline renderer only')}
function check(v,msg='Neplatný stav súboja'){if(!v)throw Error(msg)}
check.equal=check.strictEqual=(x,y)=>check(x===y)
check.deepEqual=check.deepStrictEqual=(x,y)=>check(JSON.stringify(x)===JSON.stringify(y))
check.ok=check
export default check
export const resolve=()=>{throw Error('Offline path only')}
export const fileURLToPath=resolve
export const readFileSync=()=>{throw Error('Offline assets only')}
