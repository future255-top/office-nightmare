import {cards} from './k21-cards.mjs'
import {renderBoard} from './k2-board.mjs'
await renderBoard({cards,title:'CHRONOS',theme:'ruby',
 artPath:process.argv[2]||'../visuals/chronos-k21.webp',
 output:'Chronos_K2_1.png',scale:Number(process.argv[3]||1.5)})
