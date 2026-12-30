# K2.6 · Pasívky a výber ulti

Stav štyroch ulti po nasadení a pravidlá potvrdenia nájdeš v [A3.10](PWA_V15.md). Nižšie je pôvodný návrh K2.6.

29. 12. 2026 · [Karty K2.5](K2_5_KARTY_NA_BOJISKU.md) sú schválené. Používateľ schválil K2.6 pri prechode na [K2.7](K2_7_ODMENY.md). Hra aj uložené kampane ostávajú bez zmeny.

![Výber Aegis pod jej postavou a výsledok ťahu](visuals/k26-picker.webp)

## Čo vidí hráč

1. Vľavo nad energiou pribudne šesť dielikov. Každá energia minutá na bežnú kartu rozsvieti jeden. Nabitie je spoločné a prechádza medzi ťahmi.
2. Pri [plnom nabití a aspoň dvoch energiách](visuals/k26-charge.webp) sa rozžiari tlačidlo. Ak energia chýba, hráč uvidí [koľko mu ešte treba](visuals/k26-low.webp). Žiadna ulti nezaberá miesto medzi piatimi štartovnými kartami.
3. Po otvorení sa v priestore kariet ukážu schopnosti živých hrdinov. Každá je priamo pod svojím hrdinom. Návrat cez Späť a prezeranie možností sú zadarmo. Vybranú schopnosť označuje rám aj zaškrtnutie. Vpravo vidno zostávajúce HP Hydry a zmenu HP tímu pri ukončení ťahu po použití danej ulti.
4. Až Potvrdiť minie dve energie aj nabitie. Samo o sebe neukončí ťah. V jednom súboji má tím jedinú ulti. Po jej použití sa vráti pôvodná ruka. Tlačidlo ukončenia ťahu sa počas voľby skryje.
5. Pasívky fungujú od začiatku bez stláčania. Pri aktivácii sa rozsvieti znak pri mene. [Pamäť kryštálu](visuals/k26-memory.webp) v ukážke vysvetľuje pôvod štítu v nasledujúcom ťahu.

![Štyri pasívky a štyri ultimátne schopnosti](visuals/k26-heroes.webp)

## Prečo si v tomto ťahu zvoliť Aegis

Druhé kolo rozdania 53 z [K1.5](K1_5_ULTI_A_ODMENY.md). Prvý ťah minul štyri energie. Po Tepelnej poistke a Kontrole duplicít klesli HP Hydry zo 60 na 51. Tím má dve energie, nabitie 6/6 a čaká ho Trojitý výdych za 8 na každého. Čísla nižšie platia od otvorenia výberu po vyhodnotenie ťahu.

| Hrdina | Výsledok po potvrdení a ukončení ťahu | Zostane Hydre | Strata tímu |
|---|---|---:|---:|
| Aegis | Tri plné bloky spustia Poistku za 12 a odraz za 8. Pamäť kryštálu pridá Aegis jediný štít na začiatku ďalšieho ťahu. | 31 HP | 0 HP |
| Chronos | Obaja spojenci už hrali. Uzávierka zasiahne za 14 + 4 + 4. | 29 HP | 24 HP |
| Ember | Kolaps zasiahne za 12, prvá dávka ohňa s pasívkou za 5. Zostáva jedna dávka za 4. | 34 HP | 24 HP |

Predpoveď používa kópiu stavu bez doberania ďalších kariet. Ak sa po ulti zahrajú ešte ďalšie karty, výsledok sa môže zmeniť. Pri Keeperovi posledná energia ovplyvní Nadčas B a posledný hrajúci hrdina vrátane ulti ovplyvní Posledný podpis. Elixir sa overuje až po záchrane. Jej Druhá dávka pri hromadnom liečení sleduje prvého skutočne liečeného podľa poradia tímu.

## Rozsah a kontrola

- Základom sú [R2.1](visuals/bojisko-R2.1.png), [A2](../v2/lab/a2) a už schválená ruka K2.5. [Nové ilustrácie ulti](visuals/k26-atlas.webp) vznikli pre tento projekt generovaním podľa štýlu K2.5. Poradie v mriežke 2 × 2 je Aegis, Chronos, Ember, Elixir. Prevod do WebP pri rozmere 1536 × 1024. Písmo, znaky, rámy a rozhodovacie prvky kreslí samostatný skript. Bez prevzatých cudzích assetov.
- Samostatný model výberu a režírovaná ukážka rozhrania pre Hydru. Ovládanie v klientovi, súboj s Keeperom na obrazovke, vlastné bojové animácie kúziel A3, zvuk a nasadenie nie sú súčasťou K2.6.
- Prešli kontroly K1.5 až K2.6 aj 120 testov klienta. Overené tri možnosti proti Hydre, všetky tri zostavy s Elixir proti Keeperovi, prenos nabitia, chýbajúca energia, vyradený hrdina, potvrdenie, zrušenie, horná hranica dávok ohňa aj zákaz druhej ulti. Zostavenie hry a pôvodné zdroje zostali zhodné so zálohou.
- Preverené rozloženie 570 snímok a zhoda vybraných oblastí s A2 v ôsmich časoch. Presah svetla z pasívky do HP a do scény bol pri kontrole opravený. V Chromium sa celý obrázok zmestil pri 640 × 360, 740 × 360, 844 × 390, 915 × 412, 1280 × 720, 1920 × 1080 a 2340 × 1080. Text výsledku je pri malom zobrazení drobný. Pri integrácii preveriť dotyk, čitateľnosť a výkon na fyzickom telefóne.
- Export má 19 sekúnd, 30 snímok/s a 1672 × 942 bodov vrátane spodného riadka pre 4:2:0. Bez zvuku. FFmpeg dekódoval všetkých 570 snímok bez chyby. Pri dvoch prehratiach videa v Chromium pri 844 × 390 bolo vynechaných 11 a 2 snímky z 570. Ide o meranie prehrávania videa, výkon hry ostáva otvorený.

## Reprodukcia mimo hry

S rovnakými závislosťami ako K2.5 vrátane Node.js 24, @napi-rs/canvas, Liberation Serif, Noto Sans a FFmpeg s libx264.

```sh
cd docs/simulations
out="$(mktemp -d)"
node k26-check.mjs
node k26-stills.mjs "$out"
bash k26-film.sh "$out/Ulti_K2_6.mp4"
```

Ďalší návrh po schválení K2.6 je K2.7 pre odmeny, výmeny a vylepšovanie kariet podľa [víťazstva R2.2](visuals/vitazstvo-R2.2.png). Zachovať rozmery bojiska, ukázať pôvodnú aj novú hodnotu a odlíšiť novú kartu označením NEW.
