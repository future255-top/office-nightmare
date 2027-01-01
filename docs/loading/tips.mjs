export const titles=['Herný tip','Tip, ktorý ti v hre nijak nepomôže']
const heroes={Elixir:'elixir',Oracle:'oracle',Hex:'hex',Aurora:'aurora',Volt:'volt',Nexus:'nexus',Nox:'nox'}
const gates={'Základy':0,'Po Hydre':1,'Po vysvetlení kombinácií':'pairs','Po prvej kuchynke':3,'Po siedmom víťazstve':7}
export function catalog(game,work){
 return [game,work].map((src,i)=>{
  if(!src.startsWith('# '+titles[i]+'\n'))throw Error('Nadpis')
  let section,boss=0
  return src.split('\n').flatMap(line=>{
   if(line.startsWith('## '))section=line.slice(3)
   if(!line.startsWith('- '))return []
   const gate=i?0:section==='Po stretnutí s bossom'?[2,7,9,11,13][boss++]:heroes[section]??gates[section]
   if(gate===undefined)throw Error(section)
   return [{text:line.slice(2),gate}]
  })
 })
}
export function pick(bank,progress,history=[[],[]],random=Math.random){
 const next=[],texts=bank.map((list,i)=>{
  const candidates=list.filter(({gate})=>typeof gate==='number'?(!gate||gate<=progress.wins):
   gate==='pairs'?progress.pairs:progress.heroes?.includes(gate))
  const old=history[i]??[]
  const fresh=candidates.filter(t=>!old.includes(t.text))
  const text=fresh.length?fresh[Math.floor(random()*fresh.length)].text:old.find(s=>candidates.some(t=>t.text===s))
  next.push([...old.filter(s=>s!==text),text])
  return text
 })
 return {texts,history:next}
}
// The caller persists history when the screen opens. Loading completion only enables the button.
export function screen(root,selection,ready,proceed){
 const button=root.querySelector('button')
 button.disabled=true
 titles.forEach((title,i)=>{
  const section=root.querySelectorAll('section')[i]
  section.querySelector('h2').textContent=title
  section.querySelector('p').textContent=selection.texts[i]
 })
 let active=true
 const go=()=>{
  if(!active||button.disabled)return
  close()
  proceed()
 }
 function close(){active=false;button.disabled=true;button.removeEventListener('click',go)}
 button.addEventListener('click',go)
 ready.then(()=>{if(active)button.disabled=false},()=>{if(active)close()})
 return close
}
