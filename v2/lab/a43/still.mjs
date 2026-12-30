import {make,loadImage} from '../a41/scene.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {W,H} from '../../live/display.mjs'
import {assets,stage} from './scene.mjs'

// Retain the antialiased fight but render the lettering directly at
// native resolution. Reuse the exact sample from the full-size recording.
const [dir,out]=process.argv.slice(2)
const art=await assets(dir),paint=stage(art)
const c=make(W,H),g=c.getContext('2d')
paint(g,99/60)
const scene=await loadImage(resolve(out,'board-aa.png'))
g.drawImage(scene,0,79,W,496,0,79,W,496)
writeFileSync(resolve(out,'board.png'),c.toBuffer('image/png'))
writeFileSync(new URL('battle.webp',import.meta.url),c.toBuffer('image/webp',94))
