// Compatibility boundary for the existing art. Only this registry associates
// game keys with motifs. New actions can refer to an existing motif by name.
// "code" is the original drawing vocabulary of the approved A3 layers.
const motifs=new Map(),defaults=new Map()
function register(family,rig,rows){
 for(const [code,name,reach='boss',at,duration] of rows){
  motifs.set(name,{name,family,rig,code,reach,at,duration})
  defaults.set(code,name)
 }
}
register('shield',0,[
 ['v','barrier','ally',.42,1.08],['d','bash','boss',.56,1.33],
 ['g','domes','team',.56,1.48],['A','intercept','self',.515,1.43],
 ['!0','canopy','team',2.48,3.54]
])
register('time',1,[
 ['a','pillars','boss',.525,1.17],['r','loan','self',1.505,2.26],
 ['u','sum','boss',.875,1.65],['B','echo','boss',1.145,1.93],
 ['!1','seal','boss',2.48,3.2]
])
register('fire',2,[
 ['w','flare','boss',.38,1.25],['h','embers','boss',.48,1.46],
 ['p','fuse','boss',.31,1.37],['C','cover','cover',.457,1.52],
 ['!2','eruption','boss',2.48,3.73]
])
register('water',3,[
 ['l','transfer','ally',.46,1.446],['t','share','team',.52,1.539],
 ['x','serum','serum',.38,1.39],['E','renew','ally',.4,1.282],
 ['!3','garden','team',2.48,3.956]
])
register('response',-1,[['end','response','strike']])
// This is the build-time catalogue, independent of how many cards use it.
export const artworkMotifs=()=>Array.from(motifs.values()).filter(v=>v.rig>=0)
export function motif(f){
 const name=f.motif??defaults.get(f.id)
 return motifs.get(name)??{name:'projectile',family:'free',code:'free',reach:f.reach??'boss'}
}
export function recipe(f,choice){
 const style=motif({...f,...choice})
 const {name,reach,family,rig,code}=style
 return {motif:name,reach:choice?.reach??reach,family,rig,code}
}
