import {storyChoice} from './story-choice.mjs'
import {plateSheet} from './plates.mjs'
import {bakePlates} from './bake-plates.mjs'
import {glowSheet} from './ambient.mjs'
import {bakeAmbient} from './bake-ambient.mjs'
import {artwork,bossFiles} from './boot.mjs'
// Run from v2 after npm ci. Supply the PWA distribution with its existing manifest and icons.
import {build} from 'vite'
import {bake} from './bake.mjs'
import {bakeFire} from './bake-fire.mjs'
import {sheet} from './fire-plates.mjs'
import {bakeSpells} from './bake-spells.mjs'
import {resolve,relative} from 'node:path'
import {readFileSync,writeFileSync,readdirSync,copyFileSync,cpSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const dest=resolve(process.argv[2]||'dist-pwa')
const core=resolve('dist')
if(dest===core)throw Error('Use a separate PWA directory')
mkdirSync(dest,{recursive:true})
if(!process.env.KEEP_ART||!existsSync(resolve(dest,'combat14/arena.webp')))execFileSync(process.execPath,['live/assets.mjs',dest])
else execFileSync(process.execPath,['live/assets.mjs',dest,'--cards-only'])
copyFileSync(resolve('src/art/heroes/elixir-idle.webp'),resolve(dest,'combat14/elixir.webp'))
for(const [id,file] of Object.entries(bossFiles)){
 const source=id.startsWith('down')?'src/art/heroes/'+file:'lab/a43/'+id+'.webp'
 copyFileSync(resolve(source),resolve(dest,'combat14',file))
}
bakeFire(resolve(dest,'combat14'))
bakeAmbient(resolve(dest,'combat14'))
const packed=await bake(resolve(dest,'combat14'))
packed.cuts=await bakePlates(resolve(dest,'combat14'))
writeFileSync(resolve(dest,'combat14/rig-142.json'),JSON.stringify(packed))
const spells=resolve(dest,'combat14/spells-16')
mkdirSync(spells,{recursive:true})
const book=await bakeSpells(resolve(dest,'combat14'),packed)
const live={
 name:'combat14',enforce:'pre',
 resolveId(id){
  if(['node:url','node:path','node:module','node:assert/strict','node:fs'].includes(id))return resolve('live/platform.mjs')
 },
 transform(src,id){
  if(id===resolve('src/story-menu.js'))return src.replace('story02/index.html','story02/pick-18.html')
  if(id.endsWith('/k2-board.mjs')){
   // Text has an explicit maxWidth on Chrome. Font metrics differ from the offline type specimen.
   return src.replace(/ assert\(\(small\?g.measureText[^\n]+/,'').replace(/ assert\(size>=25[^\n]+/,'')
     .replace("'Noto Sans')+'\"'","'Noto Sans')+'\",sans-serif'")
  }
  if(id===resolve('src/battle-ui.js'))return src
   // Live battles stream only their existing music. Do not decode the
   // unused legacy effects and voices on the first input.
   .replace('audio=createGameAudio({storage,','audio=createGameAudio({storage,preload:!liveMode,')
   .replace('renderer=mountIllustratedRenderer(', "renderer=liveMode?{dispose(){}}:mountIllustratedRenderer(")
   .replace('function render(){', 'const liveMode=!new URLSearchParams(location.search).has("classic");\nfunction render(){if(liveMode)return;')+`
import {install} from '../live/controller.mjs'
import '../live/style.css'
install({packed:${JSON.stringify(packed)},book:${JSON.stringify(book)},audio,full:()=>fullscreenButton.onclick(),restore:restoreFull,
 story:active=>{inStory=active;audio.visibility(active||document.hidden);return audio.settings().master*audio.settings().music}})
`
 }
}
await build({plugins:[live],logLevel:'warn'})
for(const p of ['assets','audio','story02'])cpSync(resolve(core,p),resolve(dest,p),{recursive:true})
const storyPath=resolve(dest,'story02/index.html')
writeFileSync(storyPath,storyChoice(readFileSync(storyPath,'utf8'))
 .replace(/const g=sheet\.getContext\('2d'\);(?!if\(!g\)return;)/,"const g=sheet.getContext('2d');if(!g)return;")
 .replace(/function effects\(t,z=1\)\{(?!if\(!c\)return;)/,'function effects(t,z=1){if(!c)return;'))
copyFileSync(storyPath,resolve(dest,'story02/pick-18.html'))
const files=['hra-20.html','boj-20.html','hra-19.html','boj-19.html','hra-18.html','boj-18.html','hra-17.html','boj-17.html','hra-16.html','boj-16.html','hra-15.html','boj-15.html','hra-145.html','boj-145.html','hra-144.html','boj-144.html','hra-143.html','boj-143.html','hra-142.html','boj-142.html','index.html','battle.html','playtest.html','hra-141.html','boj.html']
const manifest=existsSync(resolve(dest,'manifest.webmanifest'))
for(const path of files){
 const page=readFileSync(resolve(core,'playtest.html'),'utf8')
 writeFileSync(resolve(dest,path),manifest?page.replace('<head>','<head>\n  <link rel="manifest" href="./manifest.webmanifest" crossorigin="use-credentials"><link rel="icon" href="./icon-192.png">'):page)
}

const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[relative(dir.startsWith(core)?core:dest,resolve(dir,e.name))])
for(const dir of ['assets','audio','story02'])files.push(...walk(resolve(core,dir)).map(f=>f==='story02/index.html'?'story02/pick-18.html':f))
// Keep previous online assets available to existing tabs, but never download
// obsolete atlases or intermediate output into a fresh release's offline cache.
const runtime=new Set([plateSheet,glowSheet,sheet,'rig-142.json',...Object.values(bossFiles),...Object.values(artwork.canvas),...Object.values(artwork.images),
 ...Object.values(book.clips).flatMap(c=>c.files)])
files.push(...Array.from(runtime,f=>'combat14/'+f))
if(manifest)files.push('manifest.webmanifest','icon-192.png','icon-512.png')
const hash=createHash('sha256')
const worker=readFileSync('src/offline-worker.js','utf8')
hash.update(worker)
for(const file of files.sort())hash.update(file+'\0').update(readFileSync(resolve(dest,file)))
const release='v20.0-'+hash.digest('hex').slice(0,14)
writeFileSync(resolve(dest,'sw.js'),worker.replace('__RELEASE__',JSON.stringify(release)).replace('__FILES__',JSON.stringify(files)))
console.log(release,files.length)
