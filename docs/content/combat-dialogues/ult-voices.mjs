import {line} from './lines.mjs'
// One optional actor response, independent of the amount actually recovered or dealt.
const voice={
 chronos:'Uzávierka. Teraz už zaokrúhľujem len nahor.',
 aegis:'Za mňa. Poštu vraciame odosielateľovi.',
 ember:'Tak predsa len vypnú kúrenie.',
 elixir:'Nádych. Prestávku vám dnes predpisujem ja.',
 oracle:'Ešte som nevidela všetky možnosti.',
 hex:'Aj drobné písmo má ostré hrany.',
 aurora:'Brieždi sa. Máme ešte trochu síl.',
 volt:'Kto zas zapojil celú kanceláriu do jednej zásuvky?',
 nexus:'Všetci pod jeden štít. Aj ty vzadu.',
 nox:'Podpis stačí jeden. Ostrý.'
}
export const ultVoices=Object.entries(voice).map(([id,text])=>
 line('ult.'+id,'hero',null,'ultimate',0,[id],[text],{personal:true}))
