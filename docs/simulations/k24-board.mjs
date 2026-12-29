import {cards} from './k24-cards.mjs'
import {renderBoard} from './k2-board.mjs'
await renderBoard({cards,title:'ELIXIR',theme:'emerald',
 artPath:process.argv[2]||'../visuals/elixir-k24.webp',
 output:'Elixir_K2_4.png',scale:Number(process.argv[3]||1.5)})
