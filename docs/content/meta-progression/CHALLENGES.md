# Špeciálne výzvy

Všetky sú návrhy čakajúce na simuláciu. Funkcia prepare odmieta nekompatibilný štart. Každý riadok vyžaduje výhru nad zvoleným alebo uvedeným bossom v jednom pokuse. Remíza, prehra alebo nesplnený výraz znamenajú neúspech. Neplatný vstup odmietni bez zápisu. Všetky zostavy musia spĺňať pravidlá Archívu, stĺpec zostavy uvádza povinného člena. Odporúčanie je voľné okrem extrémnych výziev, ktoré vyžadujú Nadčasy.

| ID | Názov | Podmienka | Zostava | Úprava | Kontrola | Odporúčanie |
| --- | --- | --- | --- | --- | --- | --- |
| CH-01 | Tri hlavy, tri podpisy | Vyhraj proti súperovi Excel Hydra. Zahraj aspoň jednu kartu každého hrdinu. | ľubovoľná | standard | actors >= 3 | Pracovný deň |
| CH-02 | Beží čas | Vyhraj proti súperovi Deadline Keeper. Skonči najneskôr v desiatom ťahu. | ľubovoľná | standard | turns <= 10 | Pracovný deň |
| CH-03 | Odoslané spoločne | Vyhraj proti súperovi Inbox Overlord. Zapoj troch hrdinov kartami v jednom ťahu. | ľubovoľná | standard | peakActors >= 3 | Pracovný deň |
| CH-04 | Farebný prehľad | Vyhraj proti súperovi Dashboard Colossus. Zahraj šesť rôznych kariet. | ľubovoľná | standard | types >= 6 | Pracovný deň |
| CH-05 | Spojenie tabuliek | Vyhraj proti súperovi Query Architect. Aktivuj aspoň jednu kombináciu. | ľubovoľná | standard | combos >= 1 | Pracovný deň |
| CH-06 | Bez makra | Vyhraj proti súperovi SAS Necromancer. Použi najviac jednu ulti. | ľubovoľná | standard | ultCount <= 1 | Pracovný deň |
| CH-07 | Jednomyseľne | Vyhraj proti súperovi Meeting Puppeteer. Všetci traja musia zostať na nohách. | ľubovoľná | standard | alive >= 3 | Pracovný deň |
| CH-08 | Otvorený port | Vyhraj proti súperovi Firewall Guardian. Preruš aspoň jeden protokol. | ľubovoľná | standard | breaks >= 1 | Pracovný deň |
| CH-09 | Interný audit | Vyhraj proti súperovi Grand Auditor. Nedostaň jediný trest od Auditora. | ľubovoľná | standard | penalties <= 0 | Pracovný deň |
| CH-10 | Merateľný cieľ | Vyhraj proti súperovi KPI Devourer. Zahraj v jednom ťahu štyri karty. | ľubovoľná | standard | peakCards >= 4 | Pracovný deň |
| CH-11 | Doplnený fond | Vyhraj proti súperovi Archivár. Zahraj aspoň jednu odmenovú kartu. | ľubovoľná | standard | extra >= 1 | Pracovný deň |
| CH-12 | Vlastný rukopis | Vyhraj proti súperovi Replikátor. Použi ulti dvoch rôznych hrdinov. | ľubovoľná | standard | casters >= 2 | Pracovný deň |
| CH-13 | Obnovený prístup | Vyhraj proti súperovi Administrátor. Prelom aspoň jeden zámok. | ľubovoľná | standard | breaks >= 1 | Pracovný deň |
| CH-14 | Spoľahlivá vzorka | Vyhraj proti súperovi Hallucination Engine. Zahraj sedem rôznych kariet. | ľubovoľná | standard | types >= 7 | Pracovný deň |
| CH-15 | Spoločná oprava | Vyhraj proti súperovi Architekt. Dokonči dve rôzne kombinácie. | ľubovoľná | standard | combos >= 2 | Pracovný deň |
| CH-16 | Čas pre tím | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Chronos. | chronos | standard | played.chronos >= 3 | Home Office |
| CH-17 | Pevný bod | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Aegis. | aegis | standard | played.aegis >= 3 | Home Office |
| CH-18 | Zápal pre vec | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Ember. | ember | standard | played.ember >= 3 | Home Office |
| CH-19 | Prvá pomoc | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Elixir. | elixir | standard | played.elixir >= 3 | Home Office |
| CH-20 | Predpoveď | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Oracle. | oracle | standard | played.oracle >= 3 | Home Office |
| CH-21 | Malé písmo | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Hex. | hex | standard | played.hex >= 3 | Home Office |
| CH-22 | Prvé lúče | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Aurora. | aurora | standard | played.aurora >= 3 | Home Office |
| CH-23 | Elektrická pošta | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Volt. | volt | standard | played.volt >= 3 | Home Office |
| CH-24 | Spojené pracoviská | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Nexus. | nexus | standard | played.nexus >= 3 | Home Office |
| CH-25 | Nočná hliadka | Vyhraj jeden súboj. Zahraj aspoň tri karty postavy Nox. | nox | standard | played.nox >= 3 | Home Office |
| CH-26 | Bez prestávky | Vyhraj jeden súboj. Neobnov počas boja ani jeden bod HP. | ľubovoľná | standard | healing <= 0 | Home Office |
| CH-27 | Úsporný režim | Vyhraj jeden súboj. Každý ťah začni presne s tromi energiami. | ľubovoľná | energy3 | energy3 >= 1 | Home Office |
| CH-28 | Tímová práca | Vyhraj jeden súboj. Aktivuj päť rôznych kombinácií. | ľubovoľná | standard | combos >= 5 | Home Office |
| CH-29 | Bez nadčasov | Vyhraj jeden súboj. Ukonči súboj najneskôr v ôsmom ťahu. | ľubovoľná | standard | turns <= 8 | Home Office |
| CH-30 | Krízový manažment | Vyhraj jeden súboj. Začni s polovicou HP každého hrdinu, zaokrúhli nahor. | ľubovoľná | half | half >= 1 | Home Office |
| CH-31 | Bez kompetencií | Vyhraj jeden súboj. Nepouži ulti. | ľubovoľná | standard | ultCount <= 0 | Home Office |
| CH-32 | Bez príloh | Vyhraj jeden súboj. Vybav iba základné karty. | ľubovoľná | base | extra <= 0 | Home Office |
| CH-33 | Otvorená diskusia | Vyhraj jeden súboj. Zahraj osem rôznych kariet. | ľubovoľná | standard | types >= 8 | Home Office |
| CH-34 | Špecialisti | Vyhraj jeden súboj. Zahraj tri karty s úrovňou III aj s opakovaním. | ľubovoľná | standard | mastery >= 3 | Home Office |
| CH-35 | Všetci za jedného | Vyhraj jeden súboj. Zapoj aspoň raz ulti každého hrdinu. | ľubovoľná | standard | casters >= 3 | Home Office |
| CH-36 | Pred obedom | Vyhraj jeden súboj. Na Nadčasoch vyhraj do piatich ťahov. | ľubovoľná | standard | turns <= 5 | Nadčasy |
| CH-37 | Krehké prímerie | Vyhraj jeden súboj. Na Nadčasoch začni s polovicou HP a nikoho nestrať. | ľubovoľná | half | alive >= 3 | Nadčasy |
| CH-38 | Bez záložného plánu | Vyhraj jeden súboj. Na Nadčasoch nevyuži liečenie ani ulti. | ľubovoľná | standard | support <= 0 | Nadčasy |
| CH-39 | Celá registratúra | Vyhraj jeden súboj. Na Nadčasoch zahraj všetkých deväť rôznych kariet. | ľubovoľná | standard | types >= 9 | Nadčasy |
| CH-40 | Pod tlakom | Vyhraj jeden súboj. Na Nadčasoch začínaj s tromi energiami a použi tri rôzne kombinácie. | ľubovoľná | energy3 | combos >= 3 | Nadčasy |

## Adaptér

- standard používa plné HP, bežnú energiu a zvolenú výbavu. half nastaví každému polovicu maxima nahor. energy3 nastaví presne tri po všetkých úpravách na začiatku každého ťahu. Neskoršie zisky a výdavky počas ťahu ostávajú. base odmietne odmenové karty.
- CH-11 potrebuje odmenovú kartu, CH-34 aspoň jednu III. Pri počte kombinácií musí výbava obsahovať aspoň požadovaný počet rôznych receptov. Berú sa unikátne ID vrátane odmenových dvojíc a objavených trojíc. Pri voľbe tímu neprezrádzaj tajné recepty.
- CH-28 má konkrétny príklad v meta.test.mjs. Chronos s kľúčmi a, u, B, Ember s h, p, C a Hex s 0, 2, 3 majú dostupné recepty 2, 5, 20, 47, 62, 64, 72. Aj bez trojice zostane šesť dvojíc. Nezaručuje to dobratie kariet v správnom poradí.
- CH-09 ráta skutočne uložené tresty z opakovania, odobratia štítu a nálezov. Bežný útok bez trestu sa neráta. CH-26 a CH-38 rátajú iba skutočne obnovené HP vrátane pasívnych schopností, bez štítu a bez povýhernej regenerácie.
- Všetkých 40 výrazov má pozitívny aj negatívny formálny test. Testovacie záznamy nenahrádzajú prechod súbojom ani simuláciu RNG.
