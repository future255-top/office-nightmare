// Only effects that survived the confirmed transition can produce evidence.
export function details(r,step,add){
 const z=r.after.last.result
 if(z?.reflected>0)add('reflection',{amount:z.reflected})
}
