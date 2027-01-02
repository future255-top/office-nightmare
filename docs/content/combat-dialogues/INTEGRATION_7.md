# Zapojenie bojových hlasov po porade

## Hranica modulu

Verzia BD79 nad B11.14e. Pripojenie je voliteľné. Hra pokračuje aj pri chybe načítania. Preber z tohto adresára nasledujúce súbory so zachovanými relatívnymi importmi.

| Úloha | Súbory |
|---|---|
| Jediný vstup hostiteľa pre B08 a B09 | `bridge7.mjs` |
| Overenie potvrdenia a obsluha okna | `receipt7.mjs`, `session7.mjs` |
| Pravidlá výberu, rečníci a katalógy | `selector7.mjs`, `team7.mjs`, `firewall7.mjs`, `gate7.mjs`, `auditor7.mjs`, `audit7.mjs` |
| B07 nad pôvodným BD67 | `meeting-input7.mjs` a pôvodný graf závislostí `encounter5.mjs` a `session5.mjs` podľa [INTEGRATION_6.md](INTEGRATION_6.md) |

Prvé tri riadky sú samostatné moduly ES bez závislosti od Node. Nekopíruj do klienta testy, generátory, merania ani izolované stromy závislostí. Staré vstupné body a katalógy sa nemenia. Mapa dôkazov je v [EVENTS_7.md](EVENTS_7.md).

## Postup pre Path

1. Vytvor jeden objekt na kombináciu behu, slotu a súboja. `run` je stabilný neprázdny identifikátor hostiteľa, `slot` je 1 až 3, `stage` je 8 alebo 9. `seed` je nezáporné číslo pre texty. Zvoľ ho raz mimo bojového RNG. Pri novej návšteve po návrate založ nový objekt. Výsledok importu si priprav vopred.
2. Jadro samo vykoná príkaz. Počkaj na úspešný zápis a uvoľnenie transakcie. Pri chybe, duplikáte alebo náhľade nevolaj výber. Nemiešaj starý snapshot s aktuálnym slotom. Pre Path použi skutočné primárne úložisko a dvojicu stavov získanú pri jedinom potvrdení. Pri obnove samotného zápisu nenapodobňuj novú akciu.
3. Najprv spracuj KS, príbeh, odmenu a povinné okná. Hostiteľ smie označiť okno `owner: 'free'` až vtedy, keď ho skutočne nikto nedrží. Pri neznámej priorite ho rezervuj. Nevystavuj dve rozprávania cez seba. Reč je jednosmerný výstup, nikdy neaktivuje kartu, úder ani námietku.
4. Odovzdaj úspešný vstup `confirmFirewall` alebo `confirmAuditor` bez `move`. Potom použi presné pole príkazu z `commitFirewall` alebo `commitAuditor` vrátane `retry`. Vnútorné `draw` už pridal Path. Samostatná odmena, vstup do kuchynky ani náhľad nie sú bojové kroky. Pri `prize8`, `firewallDone` a `auditorDone` má prednosť ďalší postup. Neotváraj B10.
5. Pre každý potvrdený krok dodaj rastúcu číselnú `revision` a jedinečné reťazcové `eventId` hostiteľa. Path ich nevydáva. Hostiteľ si ich musí spravovať mimo uloženia hry. Pre každé čítanie znovu skontroluj aktuálny slot, beh, revíziu, udalosť a živé postavy v poradí tímu. Ak sa niečo zmenilo, zruš rozčítanú výmenu.
6. Na jeden pokyn si vypýtaj jedinú vetu. Pri `count === 2` si druhú vyžiadaj až po dočítaní prvej, s indexom 1 a čerstvým zobrazením stavu. Každý výsledok má `id`, `speaker` a `text`. ID hrdinu sa berie z vlastníka karty alebo zo skutočného vykonávateľa ulti. Odpovedať môže len živý kolega. Výmena zaberie obe miesta tímu. Zlyhanie alebo preskočenie miesta nevracia.

```js
import {connectDialogue7} from './bridge7.mjs'

const cfg = {enabled: true, run, slot, stage, seed: 47}
const voice = await connectDialogue7(cfg)
// Až po úspešnom potvrdení v Path. Hostiteľ dodáva prioritu aj identitu.
const meta = {run, slot, stage, revision, eventId, owner,
  scene, mandatory, reward, tutorial, paused, confession}
const offer = voice?.committed(Path, storage,
  {source: 'commit', stage, prior, state, move}, meta)

// Pri každom samostatnom pokyne na čítanie, index od nuly.
function takeLine(index, currentWindow, currentTeam) {
  if (!offer || index >= offer.count) return null
  return voice?.next({...currentWindow, index,
    alive: currentTeam.filter(h => h.hp > 0).map(h => h.id)}) ?? null
}
```

`committed` vráti `null` pri chybnom vstupe. Platné ticho je objekt s `count: 0`, príčinou `reason` a faktmi `event`. Výber na základe udalostí z pravidiel bez zápisu patrí len do merania. Neodovzdávaj holý výsledok `choose7` z náhľadu hráčovi.

## Prerušenie a vypnutie

- `voice?.skip()` pri zmene scény, prekrytí, výmene slotu alebo pauze. Ak sa objaví povinná replika, nedoručuj odložený zvyšok. Priority pokrývajú aj 12.1a, 12.1b, 13a, 13b a vážne priznanie.
- `voice?.save()` vracia oddelenú snímku verzie 1 bez rozčítaného textu. Uchovaj ju spolu s identitou hostiteľa mimo oficiálneho save. Po reštarte použi `connectDialogue7({...cfg, saved, current})`, kde `current` obsahuje rovnaké `run, slot, stage, revision, eventId`. Ponuku nezopakuj. Pri nesúlade alebo pri chýbajúcej snímke v polovici súboja nechaj hlasy vypnuté do ďalšieho platného vstupu. Snímka nie je ochrana pred úmyselnou manipuláciou.
- Úplné vypnutie cez `enabled: false` nevyžaduje načítanie obsahu. Pri dočasnom stlmení zavolaj `setMuted(true)`, ďalej posielaj potvrdené kroky a zapni cez `setMuted(false)`. Po vynechaní krokov nikdy nedoháňaj staré repliky. Nepoužívaj dynamické načítanie počas zámku zápisu.
- Spustiteľný príklad s obomi režimami je v `example7.mjs`. Používa miestne testovacie identifikátory a úložisko v pamäti.

## B07 a storySlots

`meetingInput7(Path, prior, state, [op, ...args])` patrí za úspešné potvrdenie toho istého slotu. Prijíma `confirmMeeting` a `commitMeeting`. Rekonštruuje čítací pohľad z potvrdenej dvojice. Potvrdenie hostiteľa nemôže nahradiť. Pri poslednom údere priamo do `meetingDone` musí predošlý platný nárok zodpovedať obnovenému. Na `commitMeetingReward`, samostatnú obnovu a opakovaný callback bez predchádzajúceho kroku vráti `null`. Pre platný začiatok vytvor `BD.config5(item, {run, seed: 17})` a reláciu BD67, ďalej dodrž pravidlá okna BD67. Nikdy nezapni súčasne pozorovateľa aj natívny hlas na tom istom výstupe.

Reprodukcia obmedzenia MP79 je `node joint7.mjs 1` s cestami podľa správy. Od `confirmMeeting` po posledný útok sa očakáva relácia `voice` s `cfg.stage === 7`. MP79 ponecháva `voice` prázdny. V `content6.mjs` sa voľba končí regulárnym výrazom pre Inbox až SAS a free3 až free6. Pozorovateľ po zápise vie vstupy spracovať. Hlavný agent musí pri novšom hostiteľovi vyriešiť aj zámok príbehu a vyčistenie relácie po priamej obnove odmeny. Prepni `MP_ROOT`, prípadne `KS_ROOT` a `BD_ROOT` na kompatibilné novšie stromy a spusti `node joint7.mjs 1 --require-native`. Striktná skúška vyžaduje uloženú reláciu B07, sama nepotvrdzuje prehratie reči klientom. Verziu rozhrania starostlivo odlíš od referenčnej vzorky.

Pre B08 a B09 chýba v tejto verzii spoločný zápis ON/1. Výber predpokladá overený primárny Path. Keď ďalšia verzia hostiteľa zavedie uloženie súbojov, musí odovzdať potvrdený pohľad konkrétneho slotu, platnú revíziu, identitu udalosti a všetky priority KS. Najprv zopakovať párové porovnanie s hostiteľom. Nenasadzovať nad reálne pozície iba podľa skúšky v pamäti.
