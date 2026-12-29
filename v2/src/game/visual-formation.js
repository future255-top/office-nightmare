/** Visual order only: never sort the engine's team, turn order, RNG or saved
 * attempts. Left/right facing is baked into the approved 2D illustrations.
 * Each MVP trio is thus inward-facing regardless of selection sequence. */
const ORDER=['aegis','chronos','ember','elixir'];
export function visualFormation(heroes=[]){
  const rank=h=>{const i=ORDER.indexOf(h.id);return i<0?ORDER.length:i;};
  return [...heroes].sort((a,b)=>rank(a)-rank(b));
}
