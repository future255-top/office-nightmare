import {cards} from './k22-cards.mjs'
import {renderBoard} from './k2-board.mjs'
await renderBoard({cards,title:'AEGIS',theme:'sapphire',
 artPath:process.argv[2]||'../visuals/aegis-k22.webp',
 output:'Aegis_K2_2.png',scale:Number(process.argv[3]||1.5)})
