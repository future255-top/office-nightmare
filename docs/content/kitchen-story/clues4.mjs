import {chapters} from './campaign.mjs'
import {testimony} from './architect.mjs'
import {lastError,monday} from './ending.mjs'
import {available} from './bonuses.mjs'

// Optional recap. The host supplies the restored KS20 story, never a forecast.
const trail=[
 'Tri hlavy, rovnaký výsledok. Na počítadle sa pohla jedna číslica.',
 'Dvere som zatvoril ja. Na zázname sa Ember vracia. Chýba mi dôvod.',
 'Druhá kamera ukázala navijak. Ember sa vrátila po Aegis.',
 'V izolácii sa nikto nezranil. V kolónke s dátumom prepustenia je prázdno.',
 'Príkaz umožňoval prácu pozastaviť. Kto rozhodol, že tu zostaneme?',
 'Keby sme obnovili starú verziu, zabudli by sme, prečo bolo treba niečo zmeniť.',
 'Deväť ľudí sa k hlasovaniu nedostalo. Desiaty namietal. V zápisnici hlasovali všetci za.',
 'Podľa protokolu sme porušili pravidlo ešte pred jeho vydaním.',
 'Dve hodnoty pri tom istom ukazovateli. Obe prešli kontrolou.',
 'Kto nesplnil cieľ, zmizol z výpočtu. Teraz už vieme, prečo výsledok vyzeral tak dobre.',
 'Na oboch origináloch je ten istý čas. Jeden sa mení spolu s nami.',
 'Právo prečítať si pôvodný záznam má iba Architekt.',
 'O chybe rozhoduje ten, koho by sme mali preveriť.',
 'Záver vyšetrovania bol hotový minútu pred naším príchodom.',
 'Na tomto poschodí mal kedysi aj on vlastný stôl. Cestou domov si nacvičoval, ako ráno prizná omyl.'
]
export function notebook(story,profile={}){
 const seen=new Set(story.seen),notes=[]
 for(const {stage,win} of chapters){
  const key=stage===15?testimony.id:win.id
  if(stage>story.stage||!seen.has(key))return notes
  notes.push({id:'Clue-'+stage,source:key,speaker:'chronos',text:trail[stage-1]})
 }
 if(!seen.has(lastError.id))return notes
 notes.push({id:'Repeat',source:lastError.id,speaker:'chronos',text:'Sedem výpočtov. Zakaždým tá istá chyba. Kontroloval ich sám a znovu hľadal vinníka medzi nami.'})
 if(seen.has(monday.id))notes.push({id:'Morning',source:monday.id,speaker:'chronos',text:'V pondelok ráno som opravil posledný riadok. Ember si prisunula stoličku. Na noc sa ma nespýtala.'})
 if(story.credits&&available(profile).some(x=>x.id==='ORIGIN'))notes.push({id:'Origin',source:'ORIGIN',speaker:'record',text:'V archíve je sprístupnený pôvodný výkaz nočnej služby.'})
 return notes
}
// Preserve entitlement in MP37. A pickup is not consent to read an optional dossier.
export function documentNotice(story,profile,id){
 if(!/^DOC-(0[1-9]|1[0-5])$/.test(id)||!profile.documents?.includes(id)||
  !story.documents?.includes(id)&&!story.credits)return null
 if(id==='DOC-15'&&!story.credits)return null
 return {id,label:'Dokument uložený v osobnom spise.',
  spoilerWarning:!story.seen.includes(testimony.id),autoOpen:false}
}
