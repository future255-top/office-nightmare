import {createRequire} from 'node:module'
import {chdir} from 'node:process'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
import {byKey,cards} from './combat.mjs'
import {painter} from '../../docs/simulations/k2-board.mjs'
import {rankMarker,sets} from '../../docs/simulations/k25-collection.mjs'
import {badgeArt} from '../../docs/simulations/a32-watch.mjs'
import {cardArt,bashArt} from '../../docs/simulations/a34-glass.mjs'
import {ribbon} from '../../docs/simulations/k27-cards.mjs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=resolve(process.argv[2]||'../dist','combat14')
mkdirSync(out,{recursive:true})
chdir(new URL('../../docs/simulations',import.meta.url).pathname)
const save=(name,c,q=95)=>writeFileSync(out+'/'+name+'.webp',c.toBuffer('image/webp',q))
cards()
const sheet=createCanvas(8*280,6*394),brush=sheet.getContext('2d')
let i=0
for(const [n,set] of sets.entries()){
 const atlas=await loadImage('../visuals/'+set.cards[0].heroId+'-k2'+(n+1)+'.webp')
 for(const original of set.cards){
  const key=original.key,c=byKey.get(key)
  for(const mode of [0,1,2]){
   const rank=1+Number(mode===1||c.starter&&mode===2)
   let art=atlas, tile=c.tile
   const special={r:badgeArt,B:cardArt,d:bashArt}[key]
   if(special){art=createCanvas(768,512);special(art.getContext('2d'),rank);tile=0}
   const f=createCanvas(336,473),g=f.getContext('2d')
   // The live renderer draws the cost, title and values once at display resolution.
   painter(g,set.theme,art,{small:true}).card({...c,tile,face:' ',name:' ',cost:''},0,0)
   if(rank===2)rankMarker(g)
   if(mode===2&&!c.starter)ribbon(g,'new')
   brush.drawImage(f,i%8*280,(Math.floor(i/8)+mode*2)*394,280,394)
  }
  i++
 }
}
// The third row is the reward preview. Reuse rank I/II and add the
// NEW ribbon to the four non-starters only when displaying the reward.
const compact=createCanvas(sheet.width,4*394)
compact.getContext('2d').drawImage(sheet,0,0)
save('cards-19',compact,96)
save('cards-15',sheet,96)
if(process.argv[3]==='--cards-only')process.exit(0)
for(const [name,file] of [['arena','bojisko-R2.1'],['victory','vitazstvo-R2.2']]){
 const pic=await loadImage('../visuals/'+file+'.png'),c=createCanvas(pic.width,pic.height)
 c.getContext('2d').drawImage(pic,0,0);save(name,c,98)
}
copyFileSync('../../v2/lab/a01/office.webp',out+'/office.webp')
copyFileSync('../visuals/k26-atlas.webp',out+'/ulti.webp')
