// Priority order. The observer never consumes combat RNG or selects a card.
export const bank={
 triple:['Tri podpisy. Kto je autor?','Tri zdroje. Jeden výsledok. Ktorý mám skopírovať?','Tretí vstup v zázname chýba.'],
 pair:['Tieto dve kópie sa vylučujú.','Dva správne záznamy. Chybný výsledok.','Každého zvlášť som prečítal správne.'],
 defeat:['Kópia bola presná. Prečo nestačila?','Prečo sa rozpadám ja?','Veď som to urobil presne ako vy.'],
 victory:['Originály môžete vyradiť.','Kópie postačia.','Pôvodné verzie už nepotrebujem.'],
 phase:['Zdvojnásobujem kapacitu.','Spúšťam druhý snímač.','Jeden záznam nestačí. Otváram druhý.'],
 open:['Kto z vás je originál?','Ukážte mi, čo viete. Raz stačí.','Začneme krátkou ukážkou.'],
 fallen:['O jeden zdroj menej.','Jeden signál zhasol.','Jeden záznam sa uzavrel.'],
 empty:['Žiadna vzorka? Použijem predvolenú.','Tak teda záložný postup.','Bez predlohy. Spúšťam náhradný útok.'],
 shield:['Aj váš štít má šablónu.','Ochrana skopírovaná.','Ten štít si nechám.'],
 heal:['Získal som váš postup obnovy.','Liečenie sa dá zdieľať.','Aj opravy sa dajú kopírovať.'],
 weak:['Uberiem vám trochu sily.','Ďalší úder utlmím.','Váš útok čaká malá úprava.'],
 energy:['Váš zdroj poháňa môj útok.','Ďakujem za prísun energie.','Energiu som presmeroval k sebe.'],
 attack:['Poznávate ten úder?','Vraciam vám ukážku.','Váš útok. Moja verzia.'],
 low:['Poškodenie je iba povrchové.','Stále som v norme.','Straty sú v rámci tolerancie.'],
 double:['Dve predlohy naraz.','Sledujem vás oboch.','Tentoraz si vezmem dve vzorky.'],
 scan:['Vyberám ďalšiu predlohu.','Ďalšia vzorka, prosím.','Nový záznam otvorený.'],
 copy:['Kópia uložená.','Postup zaznamenaný.','Vzorku mám.']
}
const replies={
 triple:{chronos:'Skús nás zrátať ešte raz.',nexus:'Do kolónky „autor“ napíš „tím“.',oracle:'Ten tretí ti vždy ujde.'},
 pair:{aegis:'Spolu nám to ide lepšie.',ember:'Tak nás nabudúce posaď od seba.',nox:'Zvlášť sme sem neprišli.',hex:'Vynechal si spojku „a“.',volt:'Asi skrat medzi oddeleniami.'},
 open:{chronos:['Všetci. To ti asi skomplikuje výpočet.','Len raz? To si zapamätám.','Spúšťam stopky.'],nox:['Skús hádať.','Pozeraj pozorne.','Nežmurkaj.'],oracle:['Na to prídeš neskoro.','Už viem, ako sa to skončí.','Koniec už poznám.']},
 phase:{ember:'Dvakrát toľko práce za rovnaký plat?',chronos:'Druhá zmena už začala?',volt:'A ističe si skontroloval?'},
 empty:{nox:'Ťažko sa kopíruje ticho.',hex:'Prázdne políčko ťa rozhodilo?'},
 shield:{aegis:'Záruka platí len na originál.',nox:'Nájdem šev.'},
 heal:{elixir:'Nabudúce ti pošlem faktúru.',aurora:'To ti dlho nevydrží.'},
 weak:{ember:'Ešte stále pálim.'},
 energy:{volt:'To pôjde na tvoje nákladové stredisko.'},
 attack:{aegis:'Viem, kam mieri.',ember:'Môj sa mi páčil viac.'},
 low:{elixir:'Radšej si vypýtaj druhý posudok.',chronos:'Chceš to aj v percentách?'},
 double:{nexus:'Držme sa spolu.',oracle:'Viem, koho sleduje.'},
 scan:{hex:'Prečítaj si aj malé písmo.',nox:'Tak sa pozeraj.'},
 copy:{aurora:'Ulož si aj zálohu.'}
}
export function dialogue(seed,history=new Map(),catalog=bank,answers=replies){
 let rng=seed>>>0
 const pick=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>8)%n}
 const limit=3+pick(2),lines=[],spoken=new Set()
 function say(turn,events,team){
  if(lines.length>=limit||turn-(lines.at(-1)?.turn??-1)<2)return
  const event=Object.keys(catalog).find(k=>events.includes(k)&&!lines.some(l=>l.event===k))
  if(!event)return
  const variants=catalog[event],last=history.get(event)
  const choices=variants.filter(t=>t!==last)
  const text=choices[pick(choices.length)]??variants[0]
  history.set(event,text)
  const line={turn,event,text}
  const eligible=team.filter(t=>t.hp>0&&!spoken.has(t.id)&&answers[event]?.[t.id])
  if(eligible.length&&spoken.size<2&&(spoken.size===0||pick(4)!==0)){
   const id=eligible[pick(eligible.length)].id
   spoken.add(id)
   const answer=answers[event][id]
   line.hero=id;line.reply=Array.isArray(answer)?answer[variants.indexOf(text)]:answer
  }
  lines.push(line)
  return line
 }
 return {lines,say}
}
