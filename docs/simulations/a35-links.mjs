// Inputs are stable hero IDs, never a screen slot or an index in the art atlas.
// Only the four lab IDs below have assigned numeric keys in K2.
import assert from 'node:assert/strict'
export const labIds=['aegis','chronos','ember','elixir']
// Existing A3.5 colours first. Other tints are proposals for the connector only.
// A new source needs a world-space point on its own animated pose.
const palette={
 aegis:['5,156,255','#99ffff','#073798','#00ceff','#49adff','#04d1fa','#0c90ff','#99efff'],
 ember:['255,125,5','#ffde72','#c32508','#ff9208','#ff7313','#ffdd22','#ff7706','#ffc65a'],
 elixir:['40,216,122','#9dffbd','#056450','#28d87a'],
 oracle:['158,106,247','#efcbff','#55268d','#a266ec'],
 hex:['193,73,239','#ffd5fe','#85205c','#dc64fa'],
 aurora:['241,197,72','#b6fffa','#9a6314','#ffd568'],
 volt:['167,211,255','#ffffca','#5e91cb','#e2f6ff'],
 nexus:['38,219,218','#a3ffff','#105c82','#2addda'],
 nox:['119,47,197','#cdacff','#260a49','#852bc9']
}
export const companions=Object.keys(palette)
function validate(ids){
 assert.equal(ids.length,3)
 assert.equal(new Set(ids).size,3)
 assert(ids.includes('chronos')&&ids.every(id=>id==='chronos'||Object.hasOwn(palette,id)))
}
export function contributions(team,marks){
 validate(team)
 assert(Number.isInteger(marks)&&marks>=0&&marks<8)
 return team.filter((id,i)=>id!=='chronos'&&Boolean(marks&(1<<i)))
}
// Called once at confirmation. Reading order must be independent of the team's turn order.
export function connect(team,marks,formation){
 const played=contributions(team,marks)
 validate(formation)
 assert(formation.every(id=>team.includes(id)))
 const ordered=formation.filter(id=>played.includes(id))
 return ordered.map((id,i)=>{
  // Two contributors on the same side take separate inputs on the clock.
  const side=ordered.length===2?(i===0?-1:1):Math.sign(formation.indexOf(id)-formation.indexOf('chronos'))
  const [glow,edge,shadow,light,top=edge,bottom=light,trail=light,spark=edge]=palette[id]
  return {id,side,gem:id==='aegis'?'9,143,255':glow,tip:id==='ember'?'#ffd571':edge,glow,edge,shadow,light,top,bottom,trail,spark}
 })
}
// Coordinates are sampled every frame, after mirroring and the world transform.
// A missing pose must never send a ray from a different hero.
export function source(poses,id){
 if(!Object.hasOwn(palette,id))return null
 const pose=poses[id]
 const point=pose?.channel??(id==='aegis'?pose?.palmR:id==='ember'?pose?.palmL:null)
 return Array.isArray(point)&&point.length===2&&point.every(Number.isFinite)?point:null
}
