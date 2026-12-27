(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"));
  else root.NightmareHeroes=factory(root.OfficeBattle);
})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const statKeys=[["max","Max. HP","♥"],["atk","Sila","⚔"],["def","Obrana","⬡"],["int","Inteligencia","✦"],["speed","Rýchlosť","↯"],["crit","Kritický zásah","◈"]];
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
  return {id,hero,stats,item,stage,owned,team:team.slice(),hpBonus:E.permanentHp(profile),cards,combos,availableCards:cards.filter(c=>c.rank>0).length};
}
function roster(p,id,team){
  const owned=E.unlockedHeroes(p);
  return E.HEROES.map(h=>{
    const open=owned.includes(h.id),selected=id===h.id,inTeam=team.includes(h.id),level=E.LEVELS.find(l=>l.rescue===h.id);
    const status=open?(inTeam?"V tíme":"Rezerva"):"Level "+level.id;
    return '<button class="hero-roster-tile'+(selected?' active':'')+(!open?' unowned':'')+'" data-detail-hero="'+h.id+'" aria-label="'+esc(h.name)+', '+esc(open?status:"zamknutý, "+status)+'" aria-pressed="'+selected+'" '+(!open?'disabled':'')+' style="--hero-accent:'+h.color+'"><span class="portrait '+h.id+'" aria-hidden="true"></span><strong>'+esc(h.name)+'</strong><small>'+(open?'':'🔒 ')+esc(status)+'</small></button>';
  }).join("");
}
function overview(d){
  const statTiles=statKeys.map(([key,label,icon])=>{
    const bonus=d.stats[key]-d.hero[key],suffix=key==="crit"?" %":"";
    return '<div class="hero-stat" data-stat="'+key+'"><span>'+icon+' '+label+'</span><strong>'+d.stats[key]+suffix+'</strong>'+(bonus?'<small>Základ '+d.hero[key]+suffix+' · +'+bonus+(key==="crit"?" p. b.":"")+'</small>':'<small>Základ</small>')+'</div>';
  }).join("");
  return '<h3>Štatistiky</h3><div class="hero-stats">'+statTiles+'</div>'+
    (d.hpBonus?'<p class="hero-hp-reward">♥ +'+d.hpBonus+' trvalých HP z kampane (už započítané)</p>':'')+
    '<section class="hero-info-box hero-passive"><h3>Pasívna schopnosť</h3><p>'+esc(d.hero.passive)+'</p></section>'+
    '<section class="hero-info-box hero-equipment"><h3>Výbava</h3>'+(d.item?'<div class="hero-equipped"><span aria-hidden="true">'+d.item.icon+'</span><div><strong>'+esc(d.item.name)+'</strong><p>'+esc(d.item.desc)+'</p></div></div>':'<p>Bez nasadeného predmetu.</p>')+
    '<button data-hero-action="gear" class="menu-secondary hero-action">Otvoriť výbavu</button></section>';
}
function abilities(d){
  return '<div class="hero-content-intro"><h3>Schopnosti · '+d.availableCards+' / '+d.cards.length+'</h3><p>Odomknuté karty sa pridávajú do balíka pri výbere hrdinu. Hodnoty zahŕňajú aktuálne štatistiky a rank, bez dočasných bojových bonusov.</p></div>'+
    '<div class="hero-abilities">'+d.cards.map(c=>{
      const status=c.rank?"Rank "+"I".repeat(c.rank)+(c.rank===3?" · MAX":""):c.locked?chapter(c.stage):c.price?"Kúpiť za "+c.price+" ◉":"Neodomknuté";
      return '<article class="hero-ability'+(c.rank?'':' unavailable')+'" data-ability="'+c.id+'"><span class="hero-ability-icon" aria-hidden="true">'+c.icon+'</span><div><div class="hero-ability-head"><strong>'+esc(c.name)+'</strong><span>◆ '+c.cost+'</span></div><small class="hero-ability-status">'+esc(status)+(c.rank?' · Odomknuté':c.locked?' · Zamknuté':' · Dostupné v obchode')+'</small><p>'+(!c.rank?'<span class="hero-preview">Náhľad rank I: </span>':'')+esc(c.description)+'</p></div></article>';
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
return {snapshot,roster,content,escape:esc};
});
