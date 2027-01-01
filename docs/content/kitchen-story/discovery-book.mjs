// Public IDs match MP24 and synergy.mjs. The two pair tables number their rows differently.
const themes=`
Požičaná chvíľa pod štítom.|Odpočet do poslednej iskry.|Nádych na konci zmeny.|Čas na druhý pohľad.|Dátum za okrajom spisu.|Ráno dlhé ako sekunda.|Iskra navyše medzi tiknutiami.|Dlh počká na ďalší zvonček.|Ticho medzi údermi hodín.
Oheň na bezpečnej strane múru.|Zdravie uložené v ochrane.|Hviezda dopadá na kov.|Na pečati ostal odtlačok štítu.|Odraz slnka na okraji štítu.|Búrka našla cestu do zeme.|Každý drží svoj kúsok línie.|Tieň za druhým ramenom.
Pod viečkom to vrie.|Aj predpoveď môže vyhorieť.|Zaklínadlo napísané uhlíkom.|Svetlo spod popola.|Iskry v rozvodnej skrini.|Signál prešiel aj cez dym.|V žiare sa ukryl tieň.
Správny výsledok vyšetrenia.|Odmerka proti kliatbe.|Pomoc prichádza na krídlach.|Prúd prešiel cez kvapku.|Sieť bez jedinej trhliny.|Obväz uviazaný potichu.
Čo bolo napísané, to sa stalo.|Prvý lúč na prázdnej strane.|Oblak pred prvým hrmením.|Viditeľné spojnice hviezd.|Druhý pohľad za roh.
Slnečný lúč v okovách.|Podpis sprevádza hrom.|Jedno pravidlo pre všetkých.|Konečne posledná bodka.
Na oblohe sa prekrývajú dve žiary.|Svetlo v každom uzle.|Tieň prešiel cez kotúč.|Zásuvky na jednej vetve.|Stopa po blesku na hrane čepele.|Vzadu ostali pootvorené dvere.
Posledné tiknutie podrží celý tím.|Keď dohorí aj ciferník.|Predpoveď pod drobnohľadom.|Búrka si vybrala prostredníka.|V pravidelnom vzore sa pohol tieň.|Niekto ešte ostal pri dverách.|Záblesk bez svetla.|Kým sa rozvidnie, všetci sú pod strechou.|Ostré body na nočnej oblohe.|Káva dnes nestačila.
Prúd sa vrátil k zdroju.|Včerajšok vrhá druhý tieň.|Ráno na druhý pokus.|Hrom trafí náhradníka.|Niekto prebral aj tvoju zmenu.|Služba zapísaná pod iným menom.|Na rozhodnutie ostal kúsok knôtu.|Plameň prešiel po okraji skúmavky.|Na papieri zostal žeravý podpis.
Srdce opäť drží rytmus.|Oddych po náročnej zmene.|Pomoc bez zaklopania.|V kalendári sa uvoľnilo okno.|Tlačivo pre jednu malú katastrofu.|Druhý pár očí nad výkazom.|Dodatok na samom spodku strany.|Posledný deň na námietku.|Pod výkazom je viac podpisov.
Záložná cesta z tmavej miestnosti.|Hviezda nad prvou električkou.|Na verdikte pribudla čiara.|Kontrolka náhle zhasla.|Prúd v kovových putách.|Zásoba pre prípad výpadku.|Dve mená v jednej predpovedi.|Pomoc putuje od stola k stolu.|Dve miesta v tom istom lúči.|Za posledným kolegom zhaslo svetlo.|Ani záložný monitor nesvieti.|Posledná značka pred tmou.
`.trim().split(/\||\n/)
export function recipesFrom({cards,base,reward,secret}){
  const byName=new Map(cards.map(c=>[c.name,c])),rows=[]
  if(byName.size!==40)throw Error('Ambiguous card names')
  for(const [kind,source,offset,size] of [['base',base,0,45],['secret',secret,45,10],['reward',reward,10,30]]){
    const lines=source.split('\n').filter(l=>/^\| \d+ /.test(l))
    if(lines.length!==size)throw Error(kind)
    for(const line of lines){
      const f=line.split('|').slice(1,-1).map(s=>s.trim())
      const id=Number(f[0])+offset,seq=f[3].split(' → ').map(n=>byName.get(n))
      if(id!==rows.length+1||!themes[id-1]||!f[5]||seq.some(c=>!c)||
        seq.length!==(kind==='secret'?3:2)||new Set(seq.map(c=>c.heroId)).size!==seq.length||
        seq.filter(c=>c.kind==='additional').length!==Number(kind==='reward'))throw Error('Recipe '+id)
      rows.push({id,kind,name:f[kind==='secret'?1:2],cards:seq.map(c=>c.id),
        heroes:seq.map(c=>c.heroId),order:seq.map(c=>c.name),theme:themes[id-1],
        condition:'V uvedenom poradí počas jedného ťahu. Medzi kartami môžu byť iné.',
        rule:f[5],limit:kind==='secret'?'Osobitný účinok najviac raz za boj. Bez ďalšej energie.':
          'Vrátenie raz za dvojicu a najviac dvakrát za ťah. Osobitný účinok má vlastnú podmienku.'})
    }
  }
  if(new Set(rows.map(r=>r.cards.join('/'))).size!==85||themes.length!==85)throw Error('Recipe index '+themes.length)
  return rows
}
// A transcript covers ONE confirmed turn, ordered by host. Neither hand nor future draws are accepted.
export function discover(rows,book,turn){
  const {source,battle,number,plays,results}=turn
  if(source!=='commit'||typeof battle!=='string'||!battle||!Number.isSafeInteger(number)||number<1||
    !Array.isArray(plays)||!Array.isArray(results))throw Error('Expected committed turn')
  const known=new Map(rows.flatMap(r=>r.cards.map((id,i)=>[id,r.heroes[i]])))
  if(plays.some(p=>p.battle!==battle||p.turn!==number||!known.has(p.id)||known.get(p.id)!==p.hero||p.confirmed!==true))throw Error('Invalid play')
  const next=structuredClone(book),seen=new Set()
  for(const event of results){
    const row=rows.find(r=>r.id===event.id)
    if(!row||seen.has(row.id)||typeof event.triggered!=='boolean'||typeof event.refunded!=='boolean'||
      (row.kind==='secret'&&event.refunded)||event.triggered&&!(typeof event.actual==='string'&&event.actual.trim()))throw Error('Invalid resolution')
    let j=0
    for(const p of plays)if(p.id===row.cards[j])j++
    if(j!==row.cards.length)throw Error('Sequence not confirmed')
    seen.add(row.id)
    const old=next[row.id]
    next[row.id]={discovered:true,triggered:!!old?.triggered||event.triggered,
      refunded:!!old?.refunded||event.refunded,actual:event.triggered?event.actual:old?.actual??null}
  }
  return next
}
export function knownRecipes(rows,book,{inCombat=false}={}){
  if(inCombat)return []
  return rows.filter(r=>book[r.id]?.discovered===true).map(r=>structuredClone({...r,...book[r.id]}))
}
