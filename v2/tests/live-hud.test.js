import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cards,byKey} from '../live/combat.mjs'
import {hudSize} from '../live/layers.mjs'
import {cardLines,paintLabels,imageLabels} from '../live/lettering.mjs'
import {artwork,battleImages} from '../live/boot.mjs'
cards()
test('HUD follows physical pixels independently of the 960–1120 px animated surface',()=>{
 assert.deepEqual(hudSize({width:768,height:432},2.5),{width:1920,height:1080})
 assert.deepEqual(hudSize({width:1260,height:709},1),{width:1260,height:709})
 assert.deepEqual(hudSize({width:3840,height:2160},2),{width:2304,height:1296})
 const {width,height}=hudSize({width:0,height:0},2.625)
 assert(width>=1672&&height>=941)
})
test('Every name, value and energy cost is typeset at output resolution in both renderers',t=>{
 const old=globalThis.document
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 const element=()=>({style:{},nodes:[],setAttribute(){},append(node){this.nodes.push(node)}})
 globalThis.document={createElementNS:element}
 for(const [key,c] of byKey)for(const row of [0,1,2]){
  const lines=cardLines(key,row),texts=lines.map(l=>l.str)
  assert.equal(texts[0],String(c.cost))
  assert.equal(texts.slice(1,1+c.name.split(' ').length).join(' '),c.name)
  if(row===2&&c.starter)assert(texts.at(-2).includes('→'))
  else assert.equal(texts.slice(1+c.name.split(' ').length).join('|'),row===1?c.rankII:c.face)
  const log=[],dom=element()
  paintLabels({save(){},restore(){},fillText(s,x,y,max){
   assert(x-max/2>0&&x+max/2<336&&y<430);log.push(s)
  }},lines)
  imageLabels(dom,key,row)
  assert.deepEqual(log,texts)
  assert.deepEqual(dom.nodes[0].nodes.map(n=>n.textContent),texts)
  assert(texts.every(s=>s&&s!=='undefined'))
 }
})
test('Cold-start images decode before use, while WebViews may reject decode()',async()=>{
 const decoded=[]
 class Image{
  set src(value){this.value=value;this.naturalWidth=32;this.naturalHeight=32;queueMicrotask(()=>this.onload())}
  async decode(){decoded.push(this.value);if(this.value.includes('cards'))throw Error('WebView')}
 }
 const art=await battleImages(Image)
 assert.deepEqual(decoded.sort(),Object.values(artwork.canvas).map(f=>"./combat14/"+f).sort())
 assert(art.rig&&art.cards)
})
