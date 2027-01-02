# Integrácia variantu C · KS21–KS33

Čisté ES moduly v tomto priečinku. Priame závislosti mimo priečinka má iba kontrolný skript. Klient, ukladanie, priebeh boja a voľba karty zostávajú v réžii hostiteľa. Prvé pripojenie urobiť v izolovanej testovacej pozícii po prvé avízo Inboxu. Ďalšie kapitoly sú obsah pre budúce zapojenie.

## 1. Zdroj údajov

- Importuj heroes z docs/simulations/b1-heroes.mjs, cards z b2-cards.mjs, abilities a limits z b3-abilities.mjs. Pre pracovné dáta načítaj UTF-8 tabuľky z docs/simulations/b8-campaign. Priprav ich pri zostavení. Pri zapojení klienta porovnaj jeho katalóg s projektovanou úrovňou. Nesúlad zastaví publikovanie. Katalógy nepočítajú dôsledky akcií.
- Funkcii encyclopedia odovzdaj objekt s heroes, cards, abilities, limits, mastery (obsah SPECIALIZACIE.md) a powers (export z docs/content/combat-dialogues/story.mjs na 471edb6f). Vrátenú funkciu volaj s údajmi stage, wins, mode, present, team, owned, offered, revealed a features. V present sú ID úvodnej trojice a už zachránených. V owned sú iba skutočne vlastnené ID s tier I, II alebo III a pri III aj branch A alebo B. V offered sú iba aktuálne ponuky III. Pre III je effect podklad II a active.detail určuje zmenu. Neprezentovať ich ako dva súčasné zásahy. Pri Požičanom čase zobraziť dlh bez predpokladu stáleho rozpočtu. Pri Tepelnej poistke sa počítajú len skutočné úplné bloky.
- KS20 order[stage-1].id je aj ID pre MP24. Pre BD18 použi combatLink(story).boss podľa [KS20](INTEGRATION_2.md). Nenahrádzaj mapovanie prevodom na malé písmená. Napríklad Replicator má v BD18 ID replica.
- Posielaj len verejné potvrdené pozorovania aktuálneho priechodu. Výber schopnosti, budúca karta, interný plán bossa, počet budúcich fáz a surové autorské tabuľky nepatria do dát pre čitateľa. Pri neznámej udalosti vynechaj výklad.

## 2. Priebeh

```js
import {createTutor,tick,bridge,dismiss,restoreTutor,reread} from './tutor.mjs'
let state = createTutor('run_01','first')
const c = {
  source:'commit',run:'run_01',mode:'campaign',stage:1,wins:0,
  battle:'run_01:1:1',turn:1,seq:1,window:1,
  facts:['opening','priceVisible'],features:{keeperSwap:false,pairs:false}
}
state = tick(state,c)
const {hint,scene,tutorial} = bridge(state,c)
state = restoreTutor(JSON.stringify(state),c.run)
state = dismiss(state,true)
const entry = reread(state,c,'hand')
```

1. Inicializuj first, repeat alebo off. Pri ďalšej kampani repeat obmedzí výklad na potvrdené ťažkosti. Zmena cez modeFor zavrie aktuálnu pomoc. Off nechá ručné čítanie, záznamy a príbehové upozornenia. Vypni aj automatické rady po prehre. Povinná dvojica loadingových tipov je samostatná.
2. Všetky potvrdené pakety toho istého run majú rastúce seq od 1. Poradie rozhodnutia označuje celočíselné pole `window` od 1, zvyšuje sa o jeden iba pri novom ťahu alebo novom rozhodnutí mimo boja. Každý pokus má nové battle a turn od 1. V rámci ťahu zachovaj rovnaké battle, turn aj window vrátane prekrytí, pauzy a návratu. Mimo boja battle=null a turn=0. Stav pred potvrdením neposielaj. Pri starom seq sa stav nemení.
3. Na vstupe do tick uveď stage 1–15, wins po vyhodnotení a credits až po titulkoch. `facts` sú názvy z hydra-guide.mjs. Napríklad cardPaid znamená potvrdenú platbu, exposed skutočný zásah cez nechránený cieľ. Neodvodzuj chybu iba z nevyčerpanej energie. V ďalšom ťahu znovu pošli iba stále aktuálne príležitosti. Najvyššiu prioritu má doložený problém. Pri úspechu sa téma uloží ako zvládnutá. Pozorované heslá zostávajú v príručke vrátane tých, na ktoré nevyšiel priestor.
4. V `events` pošli objekty s type z keeper-guide.mjs. Pre openingOption treba výslovne zapnúť features.keeperSwap a poslať offered=true, decided=false, beforePlay=true iba počas skutočnej ponuky. Po rozhodnutí ju už neposielaj. Uloženie a vykonanie voľby patrí hostiteľovi. V B11.6a použi len skutočnú ponuku openingHand pred prvým pokusom. Pre dvojice vyžaduj features.pairs, potvrdenie pairDone, pairEnergy či pairMiss odlišuj od ponuky. Fáza 2 Keepera používa keeperPhase s phase=2. Neskôr použi phaseChanged=true a potvrdenú phase. Neodhaduj ju zo zdravia.
5. Pre ostatné témy pošli `revealed` s ID práve sprístupnených pravidiel z learning-map.mjs. Odovzdaj aj aktuálne story a kitchen z KS20 a C2. Na návrat vyžaduj returnPreview z previewReturn. Dodatočné brány v advanced-guide.mjs vyžadujú fragment, aidOffered, arenaSeen, pressureSeen, supportArrived, protocolSeen, room, reserveGranted, temporary alebo ponuku II s features.mastery podľa príslušnej témy. Napríklad pri Hex použi revealed=['power','story-hex'] pri jej účasti v 9. súboji. Povinnú účasť oznámi KS20 už pri vstupe do predchádzajúceho boja. Výučba tento oznam nesmie nahradiť.
6. Pred výberom oznám storyBusy pri scéne, dialogueBusy pri bežiacej replike, spokenLesson pri už vyslovenej výučbe a lossAdvice pri zobrazenej rade. Pri kolízii vyhráva scéna alebo rozbehnutá replika. Po jej skončení opäť predlož platné udalosti s vyšším seq. Výstup bridge.hint je nehovorený text. Pred otvorením dialógového mosta nastav v BD18 tutorial podľa režimu na začiatku pokusu, počas pokusu limity nezvyšuj. Pri každom accept(packet) použi pôvodné scene logicky spojené s bridge.scene cez OR. BD18 tak ponechá ticho aj nasledujúci ťah. V režime tutorial má BD18 strop dve vety bossa a jednu vetu tímu. Nevkladaj ďalšie hlasy mimo BD18.
7. Funkcia dismiss s true uloží preskočenie, bez parametra uzavrie prečítaný text. Nikdy automaticky nevynucuj akciu. Na čítanie použi reread alebo manual({...c,unlocked:state.unlocked},query). Počas repliky neotváraj čítanie. Celé map, entries a návrhy odkazov sú interné.

## 3. Záznamy a diagnostika

- recipesFrom prijíma cards a texty base=KOMBA.md, reward=ODMENOVE_KOMBA.md, secret=TAJNE.md. Vytvor ich raz. Pred zobrazením vždy zavolaj knownRecipes(rows,book,{inCombat}). V boji dostaneš prázdny zoznam. Po zatvorení ťahu volaj discover(rows,book,turn) s turn v tvare `{source:'commit',battle,number,plays,results}`. Pole plays obsahuje v poradí iba potvrdené karty `{battle,turn:number,id,hero,confirmed:true}`. Pole results má jediné vyhodnotenie na dokončené ID za daný ťah, vrátane postupu bez účinku. Použi `{id,triggered,refunded,actual}`. Pole actual je krátky verejný opis aktivovaného účinku z enginu, povinný pri triggered=true. Tabuľková podmienka je referenčná, pri experimente B10.3 ju zosúlaď s danou verziou ešte pred sprístupnením. Opakované výsledky rovnakej dvojice v jednom ťahu zjednoť pred odovzdaním. Knihu prilož k tick ako discoveries. MP24 dostane iba skutočne novú identitu podľa svojho kontraktu. Ani jeden modul tu neprideľuje energiu.
- bossBook prechádza verejný denník jednej kampane v poradí. Každá položka má source='commit', boss, stage, type. Začni met. Udalosť phase nesie nové číslo phase pri potvrdenom prechode, attack nesie phase, verejný name a effects s položkami `{target,type,value}`. Pole target je zobrazené meno a value potvrdené nezáporné celé číslo aj pri plnom bloku. Typy sú lost, blocked, shield, healed, removed a extraCost. Pre mechanic pridaj phase a príslušný kind v poradí D4 podľa tabuľky nižšie. Udalosť won nasleduje po potvrdení výhry, exit až po spracovaní záverečnej scény kapitoly. Znovu odohraný útok rovnakého mena v tej istej fáze zobrazuje posledný výsledok. Neukladaj tajné plány.
- afterLoss prijíma `{boss,battle,source:'commit',outcome:'loss',evidence}` a pole ID predošlých rád. Každý dôkaz nesie zhodné boss, battle, confirmed=true a code podľa diagnoses[boss]. Pridaj fatal len pri preukázanom rozhodujúcom následku. Stalled vyžaduje turnsWithoutDamage aspoň 3. Unused znamená skutočnú legálnu a zaplatiteľnú možnosť. Zlyhanie vetvy sa nesmie hádať z HP alebo samotného počtu ťahov. Vyber najviac jednu radu na pokus, výsledok vrátane null ulož pod battle. Pri opakovanom načítaní ju znovu nežrebuj.
- Loading použije api s catalog, pick, titles z docs/loading/tips.mjs. Odovzdaj bank=loadingBank(api,game,work) z herne.md a pracovne.md, potom loading(api,bank,{...c,screen,unlocked:state.unlocked,present,seenMechanics},prior). Čísluj screen od 1 v rámci run. Pred návratom použitej dvojice ulož celý výsledok ako prior. Pre 50 zapni features.book len pri dostupnej knihe. Pre pôvodné 96–100 potvrď overtime, attendance, finding, sealPeace alebo keyLimit po pozorovaní. [Audit](LOADING_AUDIT.md) oddeľuje návrhy od nezmeneného originálu.

| D4 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| kind | scope | overtime | duplicates | crystal | join | records | consent | protocol |
| D4 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | |
| kind | finding | quota | seal | copy | lock | mirror | prediction | |

## 4. Obnova a hranica zodpovednosti

Vlastný sprievodný záznam viaž na slot, run a revíziu prijatého kroku. Obsahuje JSON stavu tútora, knihu objavov, verejné fakty denníka, výsledok rady podľa pokusu a históriu tipov. Nepíš nové kľúče do prísnej schémy MP24. Publikuj spolu s potvrdeným krokom pod kontrolou očakávanej revízie, až potom zobraz výklad. Pri prerušení obnov rovnakú revíziu, zavolaj restoreTutor(json,run) a bridge pre zhodný kontext. Pri nesúlade načítaj posledný konzistentný pár. Pri starom uložení bez výučby použi nový tichý stav alebo nastavenie hráča, bez spätnej odmeny. Kontrolu pôvodu a integrity vykoná úložisko. Výučba neoveruje pravosť cudzieho záznamu. Toto je kontrakt budúcej integrácie, žiadny súbor klienta ani úložiska sa nemení.
