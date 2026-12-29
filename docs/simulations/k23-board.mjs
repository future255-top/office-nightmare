import {cards} from './k23-cards.mjs'
import {renderBoard} from './k2-board.mjs'
await renderBoard({cards,title:'EMBER',theme:'amber',
 artPath:process.argv[2]||'../visuals/ember-k23.webp',
 output:'Ember_K2_3.png',scale:Number(process.argv[3]||1.5)})
