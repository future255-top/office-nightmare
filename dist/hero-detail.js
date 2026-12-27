(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"));
  else root.NightmareHeroes=factory(root.OfficeBattle);
})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const statKeys=[["max","Max. HP","♥"],["atk","Sila","⚔"],["def","Obrana","⬡"],["int","Inteligencia","✦"],["speed","Rýchlosť","↯"],["crit","Kritický zásah","◈"]];
const badge=on=>on?'<span class="new-badge">NEW</span>':"";
const chapter=stage=>stage===7?"Po kampani":"Kapitola "+stage;

// Read-only projection of the current profile; no save or combat mutations.
function snapshot(profile,id,team=profile.team){
  const owned=E.unlockedHeroes(profile);
  if(!owned.includes(id))return null;
  const hero=E.HERO[id],stats=E.heroStats(profile,id),item=E.GEAR_BY[stats.item]||null,stage=E.stageOf(profile);
  const cards=E.CARDS.filter(c=>c.hero===id).map(c=>{
    const a=E.availability(profile,c);
    const card=E.getCard({heroes:[stats],ranks:{[c.id]:Math.max(1,a.rank)}},c.id);
    return {id:c.id,name:c.name,icon:c.icon,kind:c.kind,cost:c.cost,rank:a.rank,stage:a.stage,locked:a.locked,
      price:E.upgradeCost(c,a.rank),upgradeLocked:a.upgradeLocked,description:E.describe(card)};
  });
  const active=E.activeCombos(team,stage);
  const combos=E.COMBOS.filter(c=>c.ids.includes(id)).map(c=>{
    const partner=c.ids.find(x=>x!==id);
    return {...c,partner,partnerName:E.HERO[partner].name,partnerOwned:owned.includes(partner),
      available:owned.includes(partner)&&stage>=c.stage,active:active.includes(c)};
  });
  const unread=E.normalizeUnread(profile);
  return {id,hero,stats,item,stage,unreadHero:unread.heroes.includes(id),unreadCards:unread.cards.filter(c=>E.BY_ID[c].hero===id),unreadItems:unread.items,owned,team:team.slice(),hpBonus:E.permanentHp(profile),cards,combos,availableCards:cards.filter(c=>c.rank>0).length};
}
function roster(p,id,team){
  const owned=E.unlockedHeroes(p),unread=E.normalizeUnread(p);
  return E.HEROES.map(h=>{
    const open=owned.includes(h.id),selected=id===h.id,inTeam=team.includes(h.id),level=E.LEVELS.find(l=>l.rescue===h.id);
    const isNew=unread.heroes.includes(h.id)||unread.cards.some(c=>E.BY_ID[c].hero===h.id);
    const status=open?(inTeam?"V tíme":"Rezerva"):"Level "+level.id;
    return '<button class="hero-roster-tile'+(selected?' active':'')+(!open?' unowned':'')+'" data-detail-hero="'+h.id+'" aria-label="'+esc(h.name)+', '+esc(open?status:"zamknutý, "+status)+(isNew?", nové":"")+'" aria-pressed="'+selected+'" '+(!open?'disabled':'')+' style="--hero-accent:'+h.color+'"><span class="portrait '+h.id+'" aria-hidden="true"></span><strong>'+esc(h.name)+'</strong>'+badge(isNew)+'<small>'+(open?'':'🔒 ')+esc(status)+'</small></button>';
  }).join("");
}
// Compute a prospective assignment with the same engine as the real battle.
// Only the equipment map is cloned. Nothing is saved or mutated by a preview.
function equipmentPlan(profile,id,itemId){
  if(!E.unlockedHeroes(profile).includes(id)||typeof itemId!=="string"||
    (itemId!==""&&(!Object.hasOwn(E.GEAR_BY,itemId)||!profile.inventory.includes(itemId))))return null;
  const previous=E.GEAR_BY[profile.equipment[id]]||null,candidate=itemId?E.GEAR_BY[itemId]:null;
  if((previous?.id||"")===itemId)return null;
  const from=itemId?Object.keys(profile.equipment).find(h=>h!==id&&profile.equipment[h]===itemId):null;
  const nextProfile={...profile,equipment:{...profile.equipment}};
  if(!E.equip(nextProfile,id,itemId||null))return null;
  const differences=(heroId)=>{
    const before=E.heroStats(profile,heroId),after=E.heroStats(nextProfile,heroId);
    return statKeys.map(([key,label,icon])=>({key,label,icon,before:before[key],after:after[key],delta:after[key]-before[key]}));
  };
  return {id,itemId,previous,candidate,from:from||null,differences:differences(id),sourceDifferences:from?differences(from):[],nextProfile};
}
function itemSummary(item){
  return item?'<div class="hero-equipped"><span aria-hidden="true">'+item.icon+'</span><div><strong>'+esc(item.name)+'</strong><p>'+esc(item.desc)+'</p></div></div>':'<p>Bez nasadeného predmetu.</p>';
}
function deltaText(change){
  const n=change.delta;
  return n===0?"0":(n>0?"+":"−")+Math.abs(n)+(change.key==="crit"?" p. b.":"");
}
function equipmentList(d,profile,message){
  const inventory=profile.inventory.map(id=>E.GEAR_BY[id]).filter(Boolean);
  return '<div class="hero-content-intro"><h3>Výbava hrdinu</h3><p>Jeden predmet na hrdinu. Zvoľ predmet a pred potvrdením porovnaj výsledné štatistiky.</p></div>'+
    (message?'<p class="hero-gear-message" role="status">'+esc(message)+'</p>':'')+
    '<section class="hero-info-box hero-current-gear"><h3>Nasadený predmet</h3>'+itemSummary(d.item)+
    (d.item?'<button class="menu-secondary hero-action hero-remove-item" data-equipment-item="">Odobrať predmet</button>':'')+'</section>'+
    '<h3>Inventár · '+inventory.length+' predmetov</h3>'+
    (d.unreadItems.length?'<button class="notice-action" data-hero-action="ack-items">Označiť predmety prezreté ('+d.unreadItems.length+')</button>':'')+
    (inventory.length?'<div class="hero-inventory">'+inventory.map(item=>{
      const holder=Object.keys(profile.equipment).find(h=>profile.equipment[h]===item.id),current=holder===d.id;
      const status=current?"Nasadený":holder?"Má ho: "+E.HERO[holder].name:"Voľný v inventári";
      return '<button class="hero-inventory-item'+(current?' current':'')+'" data-equipment-item="'+item.id+'" '+(current?'disabled':'')+' aria-label="'+esc(item.name+', '+status)+'"><span class="hero-item-icon" aria-hidden="true">'+item.icon+'</span><span class="hero-item-copy"><strong>'+esc(item.name)+badge(d.unreadItems.includes(item.id))+'</strong><small>'+esc(item.desc)+'</small><span class="hero-item-status'+(current?' current':holder?' assigned':' free')+'">'+esc(status)+'</span></span><span class="hero-item-action">'+(current?'✓':'Porovnať')+'</span></button>';
    }).join("")+'</div>':'<div class="hero-info-box"><p>Inventár je zatiaľ prázdny. Predmety získaš porážaním bossov a z udalostí.</p></div>')+
    '<button data-hero-action="gear" class="menu-secondary hero-action">Inventár všetkých hrdinov</button>';
}
function equipmentComparison(d,plan,message){
  const currentName=plan.previous?.name||"Bez predmetu",nextName=plan.candidate?.name||"Bez predmetu";
  const row=change=>{
    const unit=change.key==="crit"?" %":"",kind=change.delta>0?"gain":change.delta<0?"loss":"same";
    return '<tr data-compare-stat="'+change.key+'"><th scope="row">'+change.icon+' '+esc(change.label)+'</th><td>'+change.before+unit+'</td><td>'+change.after+unit+'</td><td class="gear-delta '+kind+'">'+deltaText(change)+'</td></tr>';
  };
  const replaced=plan.previous?'Pôvodný predmet '+plan.previous.name+' zostane voľný v inventári.':"";
  const transferred=plan.from?'<div class="hero-transfer-note"><strong>Presun od '+esc(E.HERO[plan.from].name)+'</strong><p>'+esc(E.HERO[plan.from].name)+' zostane bez predmetu. Zmena štatistík:</p><ul>'+plan.sourceDifferences.filter(s=>s.delta!==0).map(s=>'<li>'+esc(s.label)+': <span class="gear-delta loss">'+deltaText(s)+'</span> ('+s.before+(s.key==="crit"?" %":"")+' → '+s.after+(s.key==="crit"?" %":"")+')</li>').join("")+'</ul></div>':'';
  return '<section class="hero-gear-compare"><h3 tabindex="-1" class="hero-compare-heading">Porovnanie výbavy · '+esc(d.hero.name)+'</h3>'+
    '<div class="gear-compare-items"><div><small>Aktuálne</small><strong>'+esc(currentName)+'</strong></div><div><small>Po zmene</small><strong>'+esc(nextName)+'</strong></div></div>'+
    '<table class="hero-compare-table" aria-label="Porovnanie výsledných štatistík"><thead><tr><th scope="col">Štatistika</th><th scope="col">Teraz</th><th scope="col">Potom</th><th scope="col">Rozdiel</th></tr></thead><tbody>'+plan.differences.map(row).join("")+'</tbody></table>'+
    (d.hpBonus?'<p class="hero-compare-hp">Trvalý bonus +'+d.hpBonus+' HP je zahrnutý v oboch hodnotách.</p>':'')+
    (replaced?'<p class="hero-replace-note">'+esc(replaced)+'</p>':'')+transferred+
    (message?'<p role="alert" class="hero-gear-message error">'+esc(message)+'</p>':'')+
    '<div class="hero-compare-actions"><button data-hero-action="cancel-equipment" class="menu-secondary">Zrušiť</button><button data-hero-action="confirm-equipment" class="menu-play">'+(plan.from?"Presunúť":plan.candidate?(plan.previous?"Vymeniť":"Nasadiť"):"Odobrať")+'</button></div></section>';
}
function equipmentContent(d,profile,choice=null,message=""){
  const plan=choice===null?null:equipmentPlan(profile,d.id,choice);
  return plan?equipmentComparison(d,plan,message):equipmentList(d,profile,message);
}
function overview(d){
  const statTiles=statKeys.map(([key,label,icon])=>{
    const bonus=d.stats[key]-d.hero[key],suffix=key==="crit"?" %":"";
    return '<div class="hero-stat" data-stat="'+key+'"><span>'+icon+' '+label+'</span><strong>'+d.stats[key]+suffix+'</strong>'+(bonus?'<small>Základ '+d.hero[key]+suffix+' · +'+bonus+(key==="crit"?" p. b.":"")+'</small>':'<small>Základ</small>')+'</div>';
  }).join("");
  return '<h3>Štatistiky</h3><div class="hero-stats">'+statTiles+'</div>'+
    (d.hpBonus?'<p class="hero-hp-reward">♥ +'+d.hpBonus+' trvalých HP z kampane (už započítané)</p>':'')+
    '<section class="hero-info-box hero-passive"><h3>Pasívna schopnosť</h3><p>'+esc(d.hero.passive)+'</p></section>'+
    '<section class="hero-info-box hero-equipment"><h3>Výbava</h3>'+(d.item?'<div class="hero-equipped"><span aria-hidden="true">'+d.item.icon+'</span><div><strong>'+esc(d.item.name)+badge(d.unreadItems.includes(d.item.id))+'</strong><p>'+esc(d.item.desc)+'</p></div></div>':'<p>Bez nasadeného predmetu.</p>')+
    '<button data-hero-action="equipment" class="menu-secondary hero-action">Spravovať výbavu</button></section>';
}
function abilities(d){
  return '<div class="hero-content-intro"><h3>Schopnosti · '+d.availableCards+' / '+d.cards.length+'</h3><p>Odomknuté karty sa pridávajú do balíka pri výbere hrdinu. Hodnoty zahŕňajú aktuálne štatistiky a rank, bez dočasných bojových bonusov.</p></div>'+
    (d.unreadCards.length?'<button class="notice-action" data-hero-action="ack-cards">Označiť kúzla prezreté ('+d.unreadCards.length+')</button>':'')+
    '<div class="hero-abilities">'+d.cards.map(c=>{
      const status=c.rank?"Rank "+"I".repeat(c.rank)+(c.rank===3?" · MAX":""):c.locked?chapter(c.stage):c.price?"Kúpiť za "+c.price+" ◉":"Neodomknuté";
      return '<article class="hero-ability'+(c.rank?'':' unavailable')+'" data-ability="'+c.id+'"><span class="hero-ability-icon" aria-hidden="true">'+c.icon+'</span><div><div class="hero-ability-head"><strong>'+esc(c.name)+badge(d.unreadCards.includes(c.id))+'</strong><span>◆ '+c.cost+'</span></div><small class="hero-ability-status">'+esc(status)+(c.rank?' · Odomknuté':c.locked?' · Zamknuté':' · Dostupné v obchode')+'</small><p>'+(!c.rank?'<span class="hero-preview">Náhľad rank I: </span>':'')+esc(c.description)+'</p></div></article>';
    }).join("")+'</div><button data-hero-action="shop" class="menu-secondary hero-action">Otvoriť obchod schopností</button>';
}
function combos(d){
  return '<div class="hero-content-intro"><h3>Kombá · '+d.combos.filter(c=>c.active).length+' v zostave</h3><p>Kombo sa aktivuje, keď sú obaja hrdinovia v zostave a dosiahneš potrebnú kapitolu. Schopnosti zahraj v správnom poradí.</p></div>'+
    (d.combos.length?d.combos.map(c=>{
      const status=c.active?"Aktívne v zostave":c.available?"Dostupné · mimo zostavy":!c.partnerOwned?"Partner ešte neodomknutý":"Odomkne sa: "+chapter(c.stage);
      return '<article class="hero-combo'+(c.active?' active':'')+'" data-combo="'+esc(c.name)+'"><span class="portrait '+c.partner+'" aria-hidden="true"></span><div><strong>'+esc(c.name)+'</strong><small>Partner: '+esc(c.partnerName)+'</small><p>'+esc(c.desc)+'</p><span class="hero-combo-status">'+esc(status)+'</span></div></article>';
    }).join(""):'<div class="hero-info-box"><p>Tento hrdina zatiaľ nemá vlastné kombo.</p></div>');
}
function content(d,tab){return tab==="abilities"?abilities(d):tab==="combos"?combos(d):overview(d)}
return {snapshot,roster,content,equipmentPlan,equipmentContent,badge,escape:esc};
});
