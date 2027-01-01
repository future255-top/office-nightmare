# B8.2i · Čo zmení odmena v najbližšom boji

**Najviac záležalo na oddychu pred Meetingom.** Hlavné tímy po oddychu vyhrali všetkých 70 prvých pokusov. Pri voľbe vylepšenia II prehrali 51 zo 144 porovnateľných bojov. Pred finále sa výsledok nezmenil ani raz, no v 32 pároch s II tím potreboval priemerne o 6,56 ťahu viac.

## Ako čítať páry

[Kontrolné priechody](paths.mjs) začínajú Hydrou a Keeperom. Zo vzoriek 1–50 a 10 001–10 050 sme vopred vzali prvých päť rozdaní z každej a všetkých sedem prvých záchran. Po prehre môže kontrolný postup zmeniť taktiku aj zostavu. Dokončil 17 a 21 z 35 ciest. [Kontrola odomykania](ODOMYKANIE.md) na rozdaní 47 pridáva samostatne 454 skúšok na siedmich cestách. Tabuľky ju vynechávajú.

Na 507 dosiahnutých zastávkach sme zahrali každú voľbu hlavnej zostavy, spolu 2 808 bojov. Porovnávame vždy prvý pokus s rovnakou trojicou, poradím hrdinov, stratégiou `average`, stavom generátora a rozdaním podľa miesta karty. Východiskom je skutočná voľba kontrolného priechodu, pri bežnej odmene II a v kuchynke oddych. Každú alternatívu hráme od tej istej predchádzajúcej výhry len po koniec najbližšieho boja. Zhodu základného výsledku, ťahov, HP, zdravia bossa a počtu akcií kontroluje [skript](reward-probe.mjs).

| Nasledujúci boss | Zastávky | Jediná voľba | Páry | Prehra → výhra | Výhra → prehra | Obe výhry | Rozdiel HP pri oboch výhrach |
|---|---:|---:|---:|---:|---:|---:|---:|
| 3 · Inbox | 70 | 0 | 224 | 48 | 0 | 146 | +665 |
| 4 · Dashboard | 70 | 7 | 147 | 16 | 26 | 51 | −59 |
| 5 · Query | 70 | 0 | 623 | 42 | 56 | 385 | +1 076 |
| 6 · SAS | 70 | 14 | 273 | 7 | 21 | 112 | +350 |
| 7 · Meeting | 70 | 27 | 144 | 0 | 51 | 93 | −2 608 |
| 8 · Auditor | 70 | 0 | 712 | 61 | 92 | 198 | −134 |
| 9 · Hallucination | 49 | 13 | 146 | 4 | 21 | 69 | +6 |
| 10 · Corporate Nightmare | 38 | 25 | 32 | 0 | 0 | 32 | −121 |

HP sú súčty rozdielov zostávajúceho zdravia trojice, alternatíva mínus základ. Každá ďalšia ponuka vytvorí pár s rovnakým základom. Rozsiahle ponuky preto majú väčšiu váhu a sedem trás môže zdieľať rovnaký boj. Frekvencie nepredpovedajú úspešnosť ľudí ani dohranie kampane. V meraní nebola remíza ani nedokončený pár.

## Kedy pomohla zmena

| Alternatíva voči základu | Páry | Získané / stratené výhry v prvej vzorke | V druhej | Spolu |
|---|---:|---:|---:|---:|
| Iná II pri bežnej odmene | 1 027 | 30 / 16 | 57 / 47 | 87 / 63 |
| Výmena NEW pri bežnej odmene | 951 | 39 / 73 | 36 / 54 | 75 / 127 |
| NEW voči II na tom istom mieste | 812 | 46 / 55 | 36 / 60 | 82 / 115 |
| Kuchynka II voči oddychu | 323 | 13 / 37 | 3 / 40 | 16 / 77 |

Tretí riadok je samostatné porovnanie. Pri ďalších 139 výmenách nebolo možné zvoliť II na tom istom mieste. V 317 dvojiciach výhier ostalo po NEW spolu o 530 HP viac. V kuchynke tímy pri II začínali priemerne o 43,46 HP nižšie a v 176 dvojiciach výhier končili o 15,84 HP nižšie.

Proti Dashboardu tím Aegis, Ember a Chronos na rozdaní 1 s prvou záchranou Nexus po oddychu vyhral s 5 HP. S Validáciou dát II začínal so 63 namiesto 108 HP a prehral v ôsmom ťahu. Na rozdaní 3 s prvou záchranou Hex tá istá karta zachránila výhru s 5 HP aj pri štarte so 68 HP.

V hlavnej zostave ostalo nezahraných 178 z 1 356 bežných II, 103 z 951 výmen a 37 z 323 kuchynkových II. Dve z nich sa pri rozhodovaní vôbec neukázali v ruke. Režim B5 `choice` nepovoľuje III. Jej účinok tu nemožno vyčísliť.

## Kedy sa karta ani neponúkla

Počty zahŕňajú **všetky povolené trojice** na daných zastávkach. Pri kuchynke má prednosť dôvod vyradenia hrdinu, ktorý môže nastúpiť až po oddychu. Potom skúmame účasť vo víťaznom tíme a napokon vyčerpanie jeho oprávnených kariet I bez dostupnej výmeny. V kuchynke vo všetkých troch prípadoch ostáva len oddych.

| Po výhre | Trojice | Nutný oddych | Nik z víťazov | Bez ďalšej karty I | S ponukou karty |
|---|---:|---:|---:|---:|---:|
| 2 | 112 | 0 | 0 | 0 | 112 |
| 3 · kuchynka | 1 400 | 518 | 70 | 0 | 812 |
| 4 | 1 820 | 0 | 280 | 0 | 1 540 |
| 5 | 2 534 | 0 | 700 | 0 | 1 834 |
| 6 · kuchynka | 5 880 | 1 911 | 1 400 | 210 | 2 359 |
| 7 | 7 284 | 0 | 2 450 | 147 | 4 687 |
| 8 | 3 524 | 0 | 1 715 | 147 | 1 662 |
| 9 · kuchynka | 4 560 | 956 | 1 330 | 420 | 1 854 |

**Posily.** Ak najnovšia záchrana chýbala v hlavnej zostave, osobitne sme vzali prvú povolenú trojicu s touto posilou a čo najviac pokračujúcimi víťazmi. Základom zostala pôvodná voľba, pri nedostupnosti prvá povolená. V 1 888 bojoch týchto tímov priniesla II oproti oddychu 55 získaných a 11 stratených výhier v 332 pároch. NEW oproti II rovnakého miesta získala 26 a stratila 13 výhier v 513 pároch. Výber tímov aj dostupných zastávok sa líši. Samotný prínos posily z toho nevieme určiť.

## Reprodukcia

Z koreňa repozitára spustíme [meranie](rewards.mjs) a [testy](rewards.test.mjs).

```sh
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8-campaign/rewards.mjs | cmp - docs/simulations/b8-campaign/rewards.json
node --test docs/simulations/b8-campaign/rewards.test.mjs
```

[Výsledky](rewards.json) rozlišujú hlavný tím `primary` a doplnkový `reserve`. V `byReward` a `kitchen` sú aj súhrny po kartách `cards` a `newHeroCards`. Kód `+v` označuje II, `*a>B` výmenu a `heal` oddych. Voľba `--records` vypíše na každý riadok jednu cestu so všetkými rozhodnutiami skúšaných bojov a nakoniec súhrn.
