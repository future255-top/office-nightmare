# K2.2 · Aegis

29. 12. 2026 · [Chronos K2.1](K2_1_CHRONOS.md) je schválený. Používateľ schválil štyri karty Aegis aj návrh Zastupovania 11 → 13. Pravidlá sú overené v samostatnej simulácii. Klient, uložené súboje, zvuk aj nasadenie ostávajú bez zmeny.

![Aegis, tri štartovné karty, odmena a postup na II](visuals/aegis-k22-board.webp)

## Čo hráč rieši

Aegis sleduje, koho chce boss zasiahnuť. Štít si zvolí podľa počtu cieľov. Na výber spojenca slúži iba jasnejší modrý kruh pod postavou. Náhľad pred potvrdením ukáže zmenený cieľ, stratu HP každého hrdinu a prípadnú aktiváciu pasívky. Stačí si zapamätať rozdiel medzi štítom pre jedného, kupolou pre všetkých a prevzatím útoku.

| ID v hre | Karta | Získanie | Cena | Cieľ | Základ → II |
|---|---|---|---:|---|---|
| `aegis-validacia` | Validácia dát | štart | 1 | ľubovoľný živý hrdina vrátane Aegis | štít 8 → 10 |
| `aegis-duplicity` | Kontrola duplicít | štart | 1 | boss | útok 6 → 8 |
| `aegis-zaloha` | Záložná kópia | štart | 2 | každý živý hrdina | štít 5 → 6 každému |
| `aegis-sklad` | Zastupovanie | odmena NEW | 1 | Aegis, bez voľby cieľa | vlastný štít 11 → 13 |

1. **Validácia dát** zostáva lacnou presnou obranou. Pridá štít vybranému cieľu. Hráč ním môže vykryť celý bežný Trojitý výdych na jednej postave.
2. **Kontrola duplicít** zostáva samostatným útokom. Jeden rez medzi dvoma kockami znamená jediný zásah. Najprv uberie štít, potom HP. Vylepšenie nemení počet zásahov. Zachovať aspoň jeden útok, preto sa táto karta nedá vymeniť za Zastupovanie.
3. **Záložná kópia** zostáva spoločnou obranou. Každý živý člen dostane vlastný štít v plnej hodnote, zvyšok sa medzi hrdinami nepresúva. Pri dvoch živých vzniknú iba dva kryštály.
4. **Zastupovanie** vychádza z [K1.5](K1_5_ULTI_A_ODMENY.md). Pracovné meno Ochrana dátového skladu a štít 5 z klienta nahrádza názov vystihujúci prevzatie útoku a štít 11. V tomto ťahu preberie úder na jediný cieľ. Plošný útok sa nerozdelí inak, Aegis si ponechá vlastný štít. Ak útok už smeroval na ňu, nič sa nezdvojí. Pri výhre si hráč vyberá výmenu za Validáciu alebo Záložnú kópiu. Nová karta a jej II sú dve samostatné odmeny v rôznych bojoch.

Štíty sa sčítajú do skončenia ťahu. Prebytok zaniká. **Pamäť kryštálu** dá živej Aegis na začiatku ďalšieho ťahu štít 1, ak tím úplne vykryl aspoň jeden kladný zásah. Aj pri troch blokoch získa iba 1. **Nedobytný archív** po nabití 6 stojí 2 energie a spotrebuje jedinú tímovú ulti. Pridá každému živému štít 8 a vráti polovicu skutočne pohlteného poškodenia zaokrúhlenú nadol, najviac 8. Ak boss padne na horenie, nevznikne blok ani odraz.

## Tri situácie overené simuláciou

- **Hydra, Trojitý výdych.** Chybná formula, Záložná kópia a Tepelná poistka stoja spolu 4. Útok 8 klesne na 5, štíty vykryjú všetky tri zásahy. Hydra bez ochrany stratí 3 priamo a 12 za bloky. Poradie týchto troch kariet je voľné.
- **Keeper, Nadčas B.** Pri dvoch zostávajúcich energiách Aegis zahrá Zastupovanie. Prevezme útok za 9 a vykryje ho. Ak potom minie poslednú energiu na Kontrolu duplicít, dostane každý útok za 5. Bez ďalšej ochrany stratí tím 0, 5 a 5 HP. Náhľad sa musí zmeniť už pri výbere poslednej karty.
- **Keeper, Posledný podpis vo fáze I.** Chybná formula a potom Zastupovanie presunú značku na Aegis. Dostane 16 − 3 = 13, ostatní po 5. Základný štít nechá prejsť 2. Navrhovaná II vykryje všetkých 13. Pri opačnom poradí dostane 13 Ember. Rozhoduje posledný zosielateľ, plošný útok sa nepresmeruje.

Opravené aj pravidlo z [K1.3](K1_3_UTOKY_BOSSOV.md). Ak Tlak termínu smeroval na Chronosa a prevzala ho Aegis, Nadčas vynechá Aegis, pokiaľ je iný živý cieľ. Simulátor predtým vynechával pôvodne označeného hrdinu. K2.2 používa voľbu `rememberRedirect:true` aj pri páde Aegis. Pri jedinom živom zostane cieľom posledný hrdina. Staršie štúdie zachovávajú pôvodný výpočet kvôli reprodukcii. V ďalších súbojoch K2 s touto odmenou zapnúť opravu.

## Námety pre A3

Každá schopnosť sa začne v kryštáli priamo pri dlani Aegis. Vychádzať z kontaktu ruky v A2, zachovať ukotvené chodidlá a mierny prenos váhy. Čas je návrh od potvrdenia karty. Účinok sa počíta raz. Pri obmedzenom pohybe zobraziť kontakt a výsledok.

| Animácia | Príprava a pohyb | Kontakt a návrat | II |
|---|---|---|---|
| `aegis-validate` | Dlaň sa otvorí smerom k cieľu. Lietajúce dieliky uzatvoria tvar štítu. | V 0,42 s sa rozsvieti zelená značka. Pri ochrane seba sa štít rozloží priamo od ruky. V 0,78 s sa dlaň uvoľní. | Druhá linka na hrane štítu. |
| `aegis-split` | Malý záklon, krátky švih. Z tenkej hrany kryštálu vyletí zvislá čepeľ. | V 0,36 s jediný rez rozdelí dvojicu kociek pri znaku bossa. Do 0,70 s sa rameno vráti. | Širšia fazeta čepele, rovnaký okamih zásahu. |
| `aegis-dome` | Dlaň sa zdvihne. Svetlo sa rozdelí na jeden lúč ku každému živému členovi. | V 0,56 s sa nad kryštálmi uzatvorí kupola. Do 0,95 s sa stiahne ku kruhom pod nohami a ruka klesne. | Druhý prstenec pri základni. |
| `aegis-intercept` | Aegis presunie váhu na prednú nohu a nakloní kryštál do dráhy ohláseného útoku. | V 0,38 s sa ukáže bariéra, do 0,76 s obnoví postoj. Až pri skutočnom údere nasleduje krátke zapretie a návrat. Pri plošnom útoku bariéra ostáva pred ňou. | Dvojitý lom svetla pri kontakte, bez ďalšieho odrazu poškodenia. |

## Kontrola náročnosti

Po oprave cieľov prebehlo 900 bojov s Hydrou a 27 000 s Keeperom. Rovnakých 200 miešaní a 100 ďalších kontrolných miešaní pre každú stratégiu. Hydra 80 HP, Keeper 136 HP s hranicou 68 HP, päť kariet, štyri energie, deväť kariet v balíku. Každý hrdina si po výhre doplní polovicu straty zaokrúhlenú nahor. Skúšané tri zostavy s Aegis, vrátane dvoch s odomknutou Elixir. Všetky tri stratégie zvládli výučbovú Hydru vo všetkých prípadoch.

Počet výhier nad Keeperom z 300 pre pôvodnú trojicu. Prvý postup vezme prvú zaplatiteľnú kartu, druhý hodnotí po jednej, tretí plánuje celý aktuálny ťah. Posledný stĺpec počíta iba výhry plánovania s tromi živými.

| Voľba | Prvá dostupná | Po jednej | Celý ťah | Všetci prežili |
|---|---:|---:|---:|---:|
| Bez odmeny | 4 | 130 | 298 | 231 |
| Validácia II | 14 | 191 | 300 | 262 |
| Kontrola II | 21 | 178 | 300 | 256 |
| Záložná kópia II | 6 | 164 | 300 | 255 |
| Zastupovanie namiesto Validácie, 11 | 76 | 209 | 300 | 258 |
| Zastupovanie namiesto Zálohy, 11 | 153 | 241 | 300 | 262 |
| Namiesto Zálohy, skúška 12 | 164 | 257 | 300 | 277 |
| Namiesto Zálohy, skúška 13 | 175 | 267 | 300 | 284 |

Odporúčanie je ponechať 11 pri získaní. Výmena za Záložnú kópiu uľahčuje neplánovanú hru, ale pôvodná kupola má význam proti plošným útokom. Bez Ember po tejto výmene prežili pri plánovaní všetci len 234-krát, po vylepšení kupoly 276-krát. Hodnoty 12 a 13 sú samostatné skúšky budúcej II pri rovnakom bossovi. Navrhujeme 13 pre interakciu s oslabeným Podpisom. Pred sprístupnením II preveriť ďalšieho bossa a riziko príliš silnej lacnej obrany. Výsledky automatických stratégií nepredpovedajú úspešnosť ľudí.

## Stav a reprodukcia

30. 12. 2026 · Vyššie je zachovaný pôvodný návrh K2.2. V aktuálnom balíku nahradil Kontrolu duplicít [Úder štítom](K2_12D_LADENIE.md). V stĺpci klient sledujeme zapojenie vlastných animácií. [A3.7](A3_7_AEGIS.md) zahŕňa aj Pamäť kryštálu a Nedobytný archív.

| Karta | Ilustrácia | Pravidlá v simulácii | Vizuálne schválenie | Animácia A3 | Klient |
|---|---|---|---|---|---|
| Validácia dát | hotová | prešli | schválené | [A3.6 R1 schválená](A3_6_VALIDACIA_DAT.md) | [v15.0](PWA_V15.md) |
| Úder štítom | hotová | prešli | schválené | [A3.7 R1 schválená](A3_7_AEGIS.md) | [v15.0](PWA_V15.md) |
| Záložná kópia | hotová | prešli | schválené | [A3.7 R1 schválená](A3_7_AEGIS.md) | [v15.0](PWA_V15.md) |
| Zastupovanie | hotová | prešli | schválené | [A3.7 R1 schválená](A3_7_AEGIS.md) | [v15.0](PWA_V15.md) |

[Štyri ilustrácie](visuals/aegis-k22.webp) sú pôvodný generovaný návrh pre projekt podľa [schválenej grafiky Chronosa](visuals/chronos-k21.webp). Bez importu externých assetov. Zdrojový atlas PNG 1536 × 1024 má SHA-256 `47324bf008564aba87ab024aeff11c79c9ecfbdac6d1935361f672cf0510e04f`. Konverzia FFmpeg na WebP s kvalitou 96 bez zmeny veľkosti. Čítať po riadkoch v poradí tabuľky. Rámy a texty vykresľuje spoločná šablóna. Chronosov výstup PNG je po úprave zhodný po bajtoch. Zachovať existujúce ID v uloženiach. Simulačné kľúče v, d, g, A patria iba do testov.

```sh
cd docs/simulations
node k15-check.mjs
node k16-check.mjs
node k161-check.mjs
node k21-check.mjs
node k22-check.mjs
node k22-study.mjs 200 0
node k22-study.mjs 100 31000
```

Skontrolovaných 756 kombinácií náhľadu a zahrania, osobitne súhra s ohňom, odrazom, ultimátkou, zmenou cieľa a pádom hrdinu. Vykreslenie cez `node k22-board.mjs` používa @napi-rs/canvas, Liberation Serif a Noto Sans. Skontrolovaný zmenšený aj plný obraz. Test na telefóne a začlenenie do živého klienta sú ďalšie kroky.
