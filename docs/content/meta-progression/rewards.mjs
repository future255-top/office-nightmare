import {check,code} from './catalog.mjs'
import {achievements} from './achievements.mjs'

export const rewards=[
 [5,'stamp','Vybavené','Okrúhla pečiatka s polmesiacom.','Krátky odtlačok v rohu spisu so zvukom papiera.'],
 [10,'menu','Po daždi','Okno s mokrým sklom a svetlami Bratislavy.','Pokojný variant pozadia pod pôvodnými tlačidlami.'],
 [15,'note','Na druhej strane','Na rube výkazu ktosi ceruzkou pripísal „Dnes som sa trikrát pomýlil. Dvakrát som na to prišiel sám. Tretí raz si ku mne niekto prisadol. Ten tretí raz som sa naučil najviac.“','List sa otočí na popísanú stranu.'],
 [20,'cards','Uhlový papier','Tmavomodrá kópia s medeným okrajom na rube kariet.','Náhľad otočením bez zásahu do čela a čitateľnosti.'],
 [25,'energy','Nočná linka','Obrys mosta s rozsvietenými poľami podľa dostupnej energie.','Zachovať pôvodné číslo aj kontrast prázdnych polí.'],
 [30,'scene','Obed pre desať ľudí','Nexus nesie k stolu desiatu stoličku. Aegis jej ide oproti, ale tentoraz ju nechá chytiť druhý koniec. „Kam ju dáme?“ Nexus ukáže na miesto vedľa seba. „Tam sedíš ty.“ Za oknom sa pohnú električky. Kým príde posledný kolega, z desiatich stoličiek vznikne jeden krivý kruh.','Tri zábery z bežného dňa, ruch ulice a šuchot nôh stoličky.'],
 [40,'arena','Modrá hodina','Výhľad na Dunaj krátko pred úsvitom vo voľnom súboji.','Meniť iba vzdialené pozadie za oknami arény.'],
 [50,'file','Zlatý osobný spis','Zlatá razba na doskách so siluetou mesta.','Lesk pri otvorení, statická verzia pri obmedzení pohybu.'],
 [60,'scene','Posledný odchádza','Chronos pri dverách zbadá svetlo. Za stolom sedí vyčerpaný Architekt v ľudskej podobe. V dokumente je stále tá istá chyba. Chronos si prečíta riadok. „Dokončíme to spolu. Zajtra.“ Architekt sa nepozrie hore. „Je to moja chyba.“ Chronos odpovie „Viem.“ Z operadla vezme bundu, podá mu ju. „Poď.“ Strih pred rozhodnutím. „Aj človek, ktorý nedokáže priznať svoju chybu, môže dostať ďalšiu šancu.“','Samostatná scéna v menu po titulkoch, bez ďalšej voľby.']
].map(([threshold,slot,name,content,preview])=>({
 id:code('RWD',threshold),threshold,slot,name,content,preview,
 action:['note','scene'].includes(slot)?'open/close':'equip/reset',
 restore:['note','scene'].includes(slot)?'closed':'ifPreviouslyEquipped'
}))
export function unlocked(ids){
 const owned=new Set(ids)
 const n=achievements.filter(a=>owned.has(a.id)).length
 return rewards.filter(r=>n>=r.threshold).map(r=>r.id)
}
export function equipment(ids,selected=[]){
 const available=unlocked(ids)
 return rewards.filter(r=>r.action==='equip/reset'&&available.includes(r.id)&&selected.includes(r.id)).map(r=>r.id)
}
export function toggle(ids,selected,id,on){
 check(typeof on==='boolean'&&equipment(ids,[id]).includes(id))
 return equipment(ids,on?[...selected,id]:selected.filter(x=>x!==id))
}
