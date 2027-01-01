# BD30 · Čo dokazuje klient po kroku

Zdroj [d8b87ad0](https://github.com/future255-top/office-nightmare/tree/d8b87ad0c7073d55166387aa1cd4c12b87b10a69/v2). Izolované načítanie bez úprav. 61 kontrol v deviatich súboroch kampane prešlo. `action` aj `context` sú exporty `v2/live/combat.mjs`. V porovnaní s BD29 je dostupný podrobný klientský prechod pre dva súboje. Model D5 naďalej poskytuje zvyšok kampane.

| Zdroj | Dôkaz | Použitie a hranica |
|---|---|---|
| `path.startCampaign/choose/next` | `campaignNo,route,edition,difficulty,run.seed,run.attempt,phase` | D5, V3 a mastery. Pokus je číslovaný od nuly. Identitu profilu, poradové číslo potvrdenia a číslo prehratia po remíze musí dodať hostiteľ. Samotný seed nestačí. |
| `context(run).a` | `slots,life,active(key),owner(key),intent(s)` | Sloty mapujú 0 Aegis, 1 Chronos, 2 Ember, 3 Elixir. `life` sú maximá. Cieľ a sila sú avízo. `forecast` nemá právo odoslať udalosť. |
| `action(ctx,s,key,aim)` | `null` alebo `before,after,id,owner,hero,aim,intent,hits,resolved,combinations?` | `before` odkazuje na vstup. `owner` je miestny index, `hero` trvalý. `id` je aktívna karta, pri ulti výkričník a trvalý index. Návrat objektu ani jeho pole `events` nedokazujú uloženie. `events` sú pokyny prehrávania. |
| `before/after` | `turn,b,t,boss,before,ward,life,sh,e,charge,hand,pile,discard,rng,fire,gains,late,tactics,combos` | `b=0/1` vyberá Hydru/Keepera. Strop HP z `run.entry.boss`. `late` platí od nového avíza pri hranici 68. `f.turn` môže byť čas efektu. Používať `f.before.turn`. |
| `opening-tactics` | `variant,redirected,blocked`, aktuálny `target` a `forces` | Obmena 1a/2a, jednorazová zmena cieľa. `redirected` označí rozhodnutie pri avíze. Cieľ po zahraní obrany sa porovnáva v rámci rovnakého ťahu. Samotný rozdiel dvoch kôl nič nedokazuje. |
| `action(...,'end')` a `cues.response` | `strike.target/forces/tick/fortify/echo/reflected,stop,loss,lethal,gains` | Sila po modifikátoroch. `stop` je pohltenie, `loss` je čistá zmena na kópii po zásahu vrátane odložených účinkov. Počiatočný zásah ohraničiť HP. `gains` je až obnova pri ďalšom rozdaní. Pri smrti ohňom chýba útok. Pri opevnení nemusí prežiť príznak prerušenia do ďalšieho kola. |
| `opening-combos` | `combinations[].id,energy,pending,damage,blocked,healing,shields` | Dvojica môže vrátiť energiu bez ďalšieho výsledku. 10, 11, 46, 60 sa vyhodnotia až po údere. Pri `end` sa dvojica druhý raz nespúšťa. Kniha `discoveries` sa číta až po zápise. |
| `opening-recovery` | `run.aid,attempt,entry,max` | Po prehre sa pomoc počíta z pôvodnej zostavy. Zmena životov pri opakovaní alebo odmene nepatrí liečiteľovi. `openingHand/confirmOpening` pri prvom Keeperovi potvrdí index alebo `null`. |
| `saveTurn/writeSave/readSave` | `outcome(f.after)`, nové `03b/04b`, porážka v boji, `retry:'draw'` | Výhru vyhodnotiť pred filmom. Remíza obnoví `entry` bez zvýšenia `attempt`. Dôkazom je pôvodné 0/0 a úspešný prechod s príznakom. Neúspešný primárny zápis je ticho. |
| `inbox-opening` | po `confirmInbox` je uložená zostava a výbava, `inboxEntry` odvodí `battle,announcement` | `run.s` stále patrí Keeperovi. V tejto revízii chýba potvrdený bojový krok Inboxu. Jeho modelové útoky sa neposielajú do klientského mostíka. |

BD18 očakáva normovaný tím a potvrdenú dávku. Do dialógovej snímky nikdy neposielať zásobu, ruku ani RNG. Identifikátor udalosti prideľuje hostiteľ po úspešnom zápise. V klientovi samostatný verejný denník potvrdených krokov zatiaľ chýba.

## BD31 · Hranica zápisu

`clientConfig(p,ctx,{profile,draws,seed,timing})` vyžaduje začatú kampaň a pri prvom Keeperovi aj voľbu úvodnej ruky. `clientBridge` prijíma `kind:'start'` so zhodným počiatočným stavom alebo `kind:'action'` s pôvodným `frame`. Obe vyžadujú `source:'commit', written:true, battleId, seq, ctx, prior, current`. Potvrdenie vydáva dôveryhodný hostiteľ až po zápise. Adaptér kontroluje zhodu vstupu a výsledku so stavom kampane. Nezastupuje transakciu úložiska. Po remíze zvýšiť `draws` pred ďalším vstupom.

Výstup `facts` zahŕňa aj čiastočné blokovanie, zmenu cieľa, pasívne liečenie a odložený výsledok. Tieto pozorovania samy nespúšťajú tvrdenie o plnom bloku či osobnom vyliečení. Do mostíka vstupuje len `packet`. Hra doplní pred každým `next` čerstvé hodnoty `view` a pri odchode zo scény zavolá `skip`.

## BD32 · Skutočné klientské prechody bez zobrazenia

[Výsledky](client-results.json). Nad čistou kópiou B11 voláme `startCampaign`, `choose`, `action`, `saveTurn`, `writeSave` a `readSave`. Zmena zostavy, potvrdenie ruky, odmeny aj pomoc prechádzajú verejnými funkciami. Kontrolný beh zvolí ťahy a druhý ich zopakuje. Každý pár porovnáva odtlačok usporiadaného záznamu celého uloženého stavu aj vstupu, výsledku, avíza a účinkov každého kroku. Zahŕňa životy, balík, energiu, ruku aj stav RNG. Pri rozdiele sa spracovanie zastaví.

|Obťažnosť|Páry pokusov|Akcie na stranu|Výmeny ruky|Po druhej odmene|
|---|---:|---:|---:|---:|
|Home Office|166|4 278|60|72/72|
|Pracovný deň|168|5 240|60|72/72|
|Nadčasy|184|5 942|60|70/72|

Zhodných 518 párov, 15 460 krokov na stranu. V zapnutej vetve 11 257 náhľadov bez doručenia, 276 dokončených postupov vrátane 125 odložených a 125 samostatných vyhodnotení. Štyri zostavy v každom režime. 86 odviet. Kontrolný hráč skúša okamžitý účinok legálnych ťahov, každú siedmu trasu začína zámerne pasívne kvôli odvetám. Dva behy na Nadčasoch dosiahli päť pokusov u Keepera. Strop určuje meranie. Vzorka neodhaduje úspešnosť ľudí. Neobsahuje prirodzenú remízu.

## BD40 · Prerušenia a hraničné stavy

V režime `salient` s osobnými reakciami sme prehrali 15 978 potvrdených balíkov z 518 klientskych pokusov (3 až 33 ťahov, 86 odviet). V 5 206 prípadoch vzniklo viac udalostí naraz, najviac sedem. Po každej z 2 335 replík a po každom kroku najkratšieho aj najdlhšieho boja sme obnovili stav z JSON. Všetkých 2 473 obnovení zachovalo výsledok vrátane 324 uprostred výmeny. Zmena živých aktérov ruší odpoveď. `resume-client.mjs` navyše vyžaduje rovnaký identifikátor potvrdeného zápisu a aktuálny pohľad na boj. Ak hostiteľ nemá hodnoverný identifikátor, po návrate neprehrávať starý dialóg.

Osobitný nastavený vstup Hydra 47, HP 1/0/0, štít 2/0/0, odraz a boss s jedným HP vyvolal skutočnou funkciou `action` čiastočný blok, vyradenie aj remízu. Otestované zlyhanie zápisu, obnovenie prehrateľného vstupu, nový identifikátor odvety a ignorovanie predošlého kroku. Príprava HP je testovacia skratka mimo bežných ciest.

Elixir 50003, štvrtý pokus proti Architektovi. Pri nezmenenom limite D5 sa meranie skončí na 120. ťahu. Samostatná diagnostika so zvýšenou poistkou dosiahla 193 ťahov. `salient` prehovoril v ťahoch 1, 3, 96 a 180. Najdlhšie ticho trvalo 92 celých ťahov. Pri celej diagnostickej ceste prešlo 145 obnov. Zvýšenie poistky ani počtu replík neodporúčame preniesť bez rozhodnutia o slučke.
