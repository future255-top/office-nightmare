// First two columns depend on the fight. The third is a reply to a colleague's hit.
export const colleagues={
 chronos:['Medzi kontrolami je predsa len medzera.','Tento rozdiel si v zápisnici podčiarknem.','Načas. Nezvyk, však?'],
 aegis:['Brána povolila o kúsok. Držte sa za mnou.','Za týmto zásahom si stojím. Aj pred komisiou.','Kryjem vás. Aj pred otázkami.'],
 ember:['Nech si tú dieru zažehlí sám.','Zásah doložím. Papier trochu obhorel.','Mám to podpísať zápalkou?'],
 elixir:['Cez tú škáru už aspoň prúdi vzduch.','Zapíšte aj prestávku na nádych, prosím.','Dobre. A teraz dúšok vody.'],
 oracle:['Za touto trhlinou možno vedie cesta ďalej.','Stopa ostala aj mimo zápisnice.','Tuším, že toto pôjde do prílohy.'],
 hex:['V zákaze vstupu chýba jeden odsek.','K tomuto bodu pripájam vlastný dôkaz.','Na to máme dokonca aj odsek.'],
 aurora:['Vidíte tú štrbinu? Už presvitá svetlo.','Aspoň jeden jasný bod v tom spise.','Pekná práca. Už ju vidno aj odtiaľto.'],
 volt:['Prešlo to! Skúsim ešte jeden kontakt?','Máte to? Môžem už pokračovať?','To bolo rýchle! Zopakujeme?'],
 nexus:['Brána povoľuje. Držme sa spolu.','Toto podanie patrí celému tímu.','Takto rýchlo sme sa ešte nedohodli.'],
 nox:['Aj brána má slepý uhol.','Na okraji spisu ostal rez.','Bez porady. Výborne.']
}
export const alive7=(frame,id)=>Object.hasOwn(colleagues,id)&&frame.battle.heroes.team.some(h=>h.id===id&&h.hp>0)
export function hit7(r){
 const {before,after,move}=r
 if(!before||!move||move[0]==='end'||after.battle.outcome!=='active')return null
 const s=before.battle
 const id=/^![012]$/.test(move[0])?s.heroes.team[+move[0][1]].id:s.deck.find(c=>c.key===move[0])?.owner
 return alive7(before,id)&&alive7(after,id)&&after.battle.heroes.boss<s.heroes.boss?id:null
}
export function team7(r,partner=null){
 const id=hit7(r)
 if(!id||![8,9].includes(r.stage))return []
 const say=(speaker,k)=>({speaker,id:'bd7.'+speaker+'.'+k,text:colleagues[speaker][k]})
 const lines=[say(id,r.stage-8)]
 if(partner&&id!==partner&&alive7(r.before,partner)&&alive7(r.after,partner)&&
   r.after.battle.heroes.team.every(h=>h.hp>h.max*.4))lines.push(say(partner,2))
 return lines
}

// A second hit after a long stalemate. Each speaker still needs a living actor
// and actual damage from that actor's card.
export const persistence7={
 chronos:'Čas nám uteká. Jemu ubúda náskok.',
 aegis:'Stále stojím. Ešte sa o mňa oprite.',
 ember:'Tak dlho mi nevydržala ani ranná káva.',
 elixir:'Pomaly. Aj po kvapkách to ide.',
 oracle:'Tá istá cesta. Ďalšia stopa.',
 hex:'O tomto predĺžení som v pravidlách nič nenašla.',
 aurora:'Po všetkých tých pokusoch zas o kúsok bližšie.',
 volt:'Ešte je tu prúd! Cítite to?',
 nexus:'Ostávam na linke. Kým bude treba.',
 nox:'Pomaly sa drobí.'
}
