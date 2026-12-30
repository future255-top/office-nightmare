// Applied to the approved, self-contained introduction at release time.
// Keep the original media, nameplates, host bridge and keyboard navigation.
export function storyChoice(page){
 const update="for(let b of $('list').children)b.setAttribute('aria-pressed',String(b.getAttribute('aria-label')===name));"
 if(!page.includes(update)||!page.includes('frameImage.onload=')||!page.includes('</style>'))throw Error('Unexpected story choice markup')
 return page.replace(update,`for(const b of $('list').children){
  const value=String(b.getAttribute('aria-label')===name)
  if(b.getAttribute('aria-pressed')!==value)b.setAttribute('aria-pressed',value)
 };`)
 .replace('frameImage.onload=','const labelArt=[];frameImage.onload=')
 .replace("stage.style.setProperty('--menu-'+state,'url('+sheet.toDataURL()+')');",`const graphic=new Image();labelArt.push(graphic);graphic.src=sheet.toDataURL();
  graphic.decode?.().catch(()=>{});
  stage.style.setProperty('--menu-'+state,'url('+graphic.src+')');`)
 .replace('()=>parent.storyBridge.restore()','()=>parent.storyBridge?.restore?.()')
 .replace('.hero:hover,.hero:focus-visible{','.hero:focus-visible{')
 .replace(',.hero:hover strong,',',')
 .replace('</style>',`
/* Mobile feedback must follow the crystal and the octagonal nameplate. */
#pick,#pick button,#pick button *{-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
#stage #pick .hero{appearance:none;-webkit-appearance:none;outline:0;background:transparent;box-shadow:none;border:0;filter:none;isolation:isolate}
#stage #pick .hero *{pointer-events:none}
#stage #pick .gem,#stage #pick .face{overflow:hidden}
#stage #pick .face{filter:none}
#stage #pick .hero:focus-visible .gem:before{background:#fffae1}
#stage #pick .hero:focus-visible .gem{background:#ffd450}
#stage #pick .hero strong{clip-path:polygon(7% 0,93% 0,100% 30%,100% 70%,93% 100%,7% 100%,0 70%,0 30%);filter:none;transition:none}
@media (hover:hover) and (pointer:fine){
 #stage #pick .hero:hover:not([aria-pressed=true]){transform:translateY(-.55cqw)}
 #stage #pick .hero:hover strong{background-image:var(--menu-hot);color:#fff1bc}
}
</style>`)
}
